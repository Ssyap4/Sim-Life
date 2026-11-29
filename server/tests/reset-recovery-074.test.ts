import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles,recoverHouseholdBackup,resetHouseholdOffline} from '../storage';
import {initialState} from '../../src/shared/protocol';

function fixture(run:(dir:string)=>void){
 const dir=mkdtempSync(join(tmpdir(),'sim-reset-recovery-074-'));
 try{run(dir);}finally{rmSync(dir,{recursive:true,force:true});}
}

for(const interrupted of ['journal-only','backup-replaced','primary-replaced','fence-replaced']){
 test('confirmed reset resumes after '+interrupted,()=>fixture(dir=>{
  const files=openServerFiles(dir),old=files.load();old.money=83000;files.save(old);
  const fresh=initialState();fresh.householdGeneration='a'.repeat(32);
  const bytes=JSON.stringify(fresh);
  writeFileSync(join(dir,'household.reset-pending.json'),bytes);
  if(interrupted!=='journal-only')writeFileSync(join(dir,'household.backup.json'),bytes);
  if(interrupted==='primary-replaced'||interrupted==='fence-replaced')writeFileSync(join(dir,'household.json'),bytes);
  if(interrupted==='fence-replaced')writeFileSync(join(dir,'household.generation'),fresh.householdGeneration);
  assert.throws(()=>files.save(old),/Pending household reset/);
  assert.throws(()=>recoverHouseholdBackup(dir),/Pending household reset/);
  const reopened=openServerFiles(dir),state=reopened.load();
  assert.equal(state.money,10000);
  assert.equal(state.householdGeneration,fresh.householdGeneration);
  assert.equal(existsSync(join(dir,'household.reset-pending.json')),false);
  assert.equal(JSON.parse(readFileSync(join(dir,'household.backup.json'),'utf8')).householdGeneration,fresh.householdGeneration);
  assert.throws(()=>files.save(old),/generation mismatch/);
  state.money=12000;reopened.save(state);
  assert.equal(openServerFiles(dir).load().money,12000);
 }));
}

test('completed reset rejects previous generation backup and allows current backup',()=>fixture(dir=>{
 const files=openServerFiles(dir),old=files.load();old.money=83000;files.save(old);
 const oldBytes=readFileSync(join(dir,'household.json'));
 resetHouseholdOffline(dir);
 const fresh=files.load();
 const currentBackup=readFileSync(join(dir,'household.backup.json'));
 writeFileSync(join(dir,'household.json'),'{broken');
 writeFileSync(join(dir,'household.backup.json'),oldBytes);
 assert.throws(()=>recoverHouseholdBackup(dir),/generation mismatch/);
 assert.equal(readFileSync(join(dir,'household.json'),'utf8'),'{broken');
 writeFileSync(join(dir,'household.backup.json'),currentBackup);
 recoverHouseholdBackup(dir);
 assert.equal(files.load().householdGeneration,fresh.householdGeneration);
 assert.equal(files.load().money,10000);
}));
