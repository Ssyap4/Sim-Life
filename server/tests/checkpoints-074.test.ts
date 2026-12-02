import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,readdirSync,unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {checkpointHousehold,openServerFiles,recoverHouseholdBackup,resetHouseholdOffline} from '../storage';

function fixture(run:(dir:string)=>void){
 const dir=mkdtempSync(join(tmpdir(),'sim-checkpoints-074-'));
 try{run(dir);}finally{rmSync(dir,{recursive:true,force:true});}
}
test('automatic checkpoints are private state only, bounded, and same slot is stable',()=>fixture(dir=>{
 const files=openServerFiles(dir),state=files.load();state.money=100000;files.save(state);
 const root=join(dir,'household-checkpoints');
 assert.equal(readdirSync(root).length,2);
 for(let day=0;day<35;day++)for(let hour=0;hour<24;hour++){
  state.revision++;checkpointHousehold(dir,state,new Date(Date.UTC(2027,0,1+day,hour)));
 }
 const names=readdirSync(root);
 assert.equal(names.filter(n=>n.startsWith('hour-')).length,48);
 assert.equal(names.filter(n=>n.startsWith('day-')).length,30);
 const final=new Date(Date.UTC(2027,1,4,23)),name='hour-'+final.toISOString().slice(0,13)+'-legacy.json';
 const bytes=readFileSync(join(root,name));state.money=500;checkpointHousehold(dir,state,final);
 assert.deepEqual(readFileSync(join(root,name)),bytes);
 assert.ok(names.every(n=>n.endsWith('.json')));
 assert.equal(JSON.parse(bytes.toString()).money,100000);
}));
test('explicit checkpoint recovery ignores corrupted and old-generation entries',()=>fixture(dir=>{
 const files=openServerFiles(dir),state=files.load();state.money=90000;files.save(state);
 resetHouseholdOffline(dir);
 const fresh=files.load(),root=join(dir,'household-checkpoints');
 fresh.money=12000;fresh.revision=5;checkpointHousehold(dir,fresh,new Date('2027-01-01T10:00:00Z'));
 fresh.money=14000;fresh.revision=6;checkpointHousehold(dir,fresh,new Date('2027-01-01T11:00:00Z'));
 fresh.money=15000;fresh.revision=7;checkpointHousehold(dir,fresh,new Date('2027-01-01T12:00:00Z'));
 writeFileSync(join(root,'hour-2027-01-01T12-'+fresh.householdGeneration+'.json'),'{bad');
 assert.throws(()=>recoverHouseholdBackup(dir,'checkpoint'),/valid/);
 writeFileSync(join(dir,'household.json'),'{bad primary');
 writeFileSync(join(dir,'household.backup.json'),'{bad backup');
 const result=recoverHouseholdBackup(dir,'checkpoint');
 assert.equal(result.revision,6);assert.equal(files.load().money,14000);
 assert.equal(readFileSync(result.quarantine,'utf8'),'{bad primary');
}));

test('checkpoint recovery fails closed if every current generation copy is corrupt',()=>fixture(dir=>{
 const files=openServerFiles(dir),old=files.load();old.money=80000;files.save(old);
 resetHouseholdOffline(dir);const fresh=files.load(),root=join(dir,'household-checkpoints');
 for(const name of readdirSync(root))if(name.endsWith('-'+fresh.householdGeneration+'.json'))writeFileSync(join(root,name),'{bad');
 writeFileSync(join(dir,'household.json'),'{bad primary');
 assert.throws(()=>recoverHouseholdBackup(dir,'checkpoint'),/No valid checkpoint/);
 assert.equal(readFileSync(join(dir,'household.json'),'utf8'),'{bad primary');
}));

test('missing primary with only checkpoints never creates a fresh household',()=>fixture(dir=>{
 const files=openServerFiles(dir),state=files.load();state.money=54321;state.revision=7;files.save(state);
 checkpointHousehold(dir,state,new Date('2027-01-01T10:00:00Z'));
 unlinkSync(join(dir,'household.json'));unlinkSync(join(dir,'household.backup.json'));
 assert.throws(()=>openServerFiles(dir).load(),/refusing silent replacement/);
 assert.throws(()=>files.save(state),/refusing silent replacement/);
 const restored=recoverHouseholdBackup(dir,'checkpoint');
 assert.equal(restored.revision,7);assert.equal(files.load().money,54321);
}));
test('missing current-generation primary rejects old backups and restores only current checkpoints',()=>fixture(dir=>{
 const files=openServerFiles(dir),old=files.load();old.money=83000;files.save(old);
 const oldBytes=readFileSync(join(dir,'household.json'));
 resetHouseholdOffline(dir);const current=files.load();current.money=13000;current.revision=9;files.save(current);
 checkpointHousehold(dir,current,new Date('2027-01-01T11:00:00Z'));
 unlinkSync(join(dir,'household.json'));writeFileSync(join(dir,'household.backup.json'),oldBytes);
 assert.throws(()=>files.load(),/refusing silent replacement/);
 assert.throws(()=>recoverHouseholdBackup(dir),/generation mismatch/);
 const restored=recoverHouseholdBackup(dir,'checkpoint');
 assert.equal(restored.revision,9);assert.equal(files.load().money,13000);
 assert.equal(files.load().householdGeneration,current.householdGeneration);
 assert.deepEqual(readFileSync(join(dir,'household.backup.json')),oldBytes);
}));
