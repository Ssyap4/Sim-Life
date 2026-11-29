import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync,readFileSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
import {startServer,type RunningServer} from '../server';
import {openServerFiles,resetHouseholdOffline} from '../storage';
import {initialState,type CharacterId,type ClientPacket,type ServerPacket} from '../../src/shared/protocol';
import {advanceLife} from '../life';
import {runPetRoutines} from '../pets';
import {protectNeeds} from '../../src/shared/happiness';
import {VITAL_NEEDS} from '../../src/shared/life';

test('needs cheat freezes both humans and pets without freezing game time; disabling restores decay',()=>{
 const s=initialState();s.needsFrozen=true;protectNeeds(s);
 const n=advanceLife(s,120,['vlad','alina']);
 assert.notEqual(n.clock.minute,s.clock.minute);
 runPetRoutines(n,120,(n.clock.day-1)*1440+n.clock.minute,new Set(['simba','verdell']));
 protectNeeds(n);
 for(const role of ['vlad','alina'] as const)for(const need of VITAL_NEEDS)assert.equal(n.characters[role][need],100);
 for(const id of ['verdell','simba'] as const){assert.equal(n.pets[id].satiety,100);assert.equal(n.pets[id].energy,100);assert.equal(n.pets[id].bladder,100);}
 n.needsFrozen=false;
 const normal=advanceLife(n,120,['vlad','alina']);
 assert.ok(normal.characters.vlad.hunger<100);
 runPetRoutines(normal,120,(normal.clock.day-1)*1440+normal.clock.minute,new Set(['simba','verdell']));
 assert.ok(normal.pets.verdell.satiety<100);
});
test('shared settings: persistent cheats, role-bound reset consent, archived progress, fresh reconnect',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-game-settings-074-'));
 const files=openServerFiles(dir),seed=initialState();seed.money=23750;seed.characters.vlad.skill=25;seed.revision=7;files.save(seed);
 mkdirSync(join(dir,'family-photos'));writeFileSync(join(dir,'family-photos','synthetic.jpg'),'test photo');
 const sockets:WebSocket[]=[];
 let server:RunningServer|undefined,archive:string|undefined,resetCount=0,resetWork:Promise<void>|undefined;
 const launch=()=>startServer({port:0,host:'127.0.0.1',dataDir:dir,testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000},onResetHousehold:()=>{
   resetCount++;
   return resetWork=(async()=>{await server!.close();archive=resetHouseholdOffline(dir);server=await launch();})();
 }});
 async function connect(role:CharacterId){
  const ws=new WebSocket('ws://127.0.0.1:'+server!.port+'/sync');sockets.push(ws);
  const packets:ServerPacket[]=[];ws.on('message',raw=>packets.push(JSON.parse(raw.toString())));
  await once(ws,'open');
  const send=(c:ClientPacket)=>ws.send(JSON.stringify(c));
  const take=async<T extends ServerPacket['type']>(type:T,predicate:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true)=>{
   for(let i=0;i<200;i++){const index=packets.findIndex(p=>p.type===type&&predicate(p as Extract<ServerPacket,{type:T}>));if(index>=0)return packets.splice(index,1)[0] as Extract<ServerPacket,{type:T}>;await new Promise(r=>setTimeout(r,10));}
   throw Error('Missing '+type);
  };
  send({type:'auth',role,code:'TEST-LOCAL-NO-CODES'});
  const ready=await take('ready');await take('game_settings');
  return {ws,send,take,ready};
 }
 try{
  server=await launch();
  const v=await connect('vlad');
  v.send({type:'game_reset_request'});const solo=await v.take('game_settings',p=>!!p.reset);assert.equal(solo.reset?.solo,true);assert.equal(resetCount,0);
  const a=await connect('alina');await v.take('online',p=>p.online.length===2);await v.take('game_settings',p=>!p.reset);v.send({type:'game_reset_reply',id:solo.reset!.id,accept:true});assert.equal(resetCount,0);
  v.send({type:'game_cheat_money'});
  const m=await a.take('snapshot',p=>p.state.money===123750);
  assert.equal(m.state.ledger.at(-1)?.category,'test');assert.equal(files.load().money,123750);
  a.send({type:'game_cheat_needs',enabled:true});
  await v.take('snapshot',p=>p.state.needsFrozen===true);
  assert.equal(files.load().characters.alina.hunger,100);
  v.send({type:'game_reset_request'});
  const vote=await a.take('game_settings',p=>!!p.reset);assert.ok(vote.reset);
  v.send({type:'game_reset_reply',id:vote.reset.id,accept:true});
  a.send({type:'game_reset_reply',id:vote.reset.id+1,accept:true});
  a.send({type:'game_reset_reply',id:vote.reset.id,accept:false});
  await v.take('game_settings',p=>!p.reset);assert.equal(resetCount,0);
  v.send({type:'game_reset_request'});
  const again=await a.take('game_settings',p=>!!p.reset&&p.reset.id!==vote.reset!.id);
  a.send({type:'game_reset_reply',id:again.reset!.id,accept:true});
  for(let i=0;i<200&&!resetWork;i++)await new Promise(r=>setTimeout(r,10));
  assert.ok(resetWork);await resetWork;
  assert.equal(resetCount,1);assert.ok(archive);
  const old=JSON.parse(readFileSync(join(archive,'household.json'),'utf8'));
  assert.equal(old.money,123750);assert.equal(old.needsFrozen,true);
  assert.equal(readFileSync(join(archive,'family-photos','synthetic.jpg'),'utf8'),'test photo');
  const fresh=openServerFiles(dir).load();
  assert.equal(fresh.money,10000);assert.equal(fresh.characters.vlad.skill,0);assert.equal(fresh.needsFrozen,undefined);
  assert.ok(fresh.householdGeneration);assert.deepEqual(fresh.ledger,[]);
  assert.deepEqual(openServerFiles(dir).access,files.access);
  assert.equal(JSON.parse(readFileSync(join(dir,'household.backup.json'),'utf8')).householdGeneration,fresh.householdGeneration);
  const v2=await connect('vlad'),a2=await connect('alina');
  assert.equal(v2.ready.state.householdGeneration,fresh.householdGeneration);
  assert.equal(a2.ready.state.money,10000);
  await v2.take('online',p=>p.online.length===1);await v2.take('online',p=>p.online.length===2); // drain initial presence before closing
  a2.ws.close();await v2.take('online',p=>p.online.length===1);
  v2.send({type:'game_cheat_money'});await v2.take('snapshot',p=>p.state.money===110000);
  v2.send({type:'game_reset_request'});const solo2=await v2.take('game_settings',p=>p.reset?.solo===true);
  v2.send({type:'game_reset_reply',id:solo2.reset!.id,accept:false});await v2.take('game_settings',p=>!p.reset);assert.equal(resetCount,1);
  v2.send({type:'game_reset_request'});const solo3=await v2.take('game_settings',p=>p.reset?.solo===true);resetWork=undefined;
  v2.send({type:'game_reset_reply',id:solo3.reset!.id,accept:true});
  for(let i=0;i<200&&!resetWork;i++)await new Promise(r=>setTimeout(r,10));assert.ok(resetWork);await resetWork;
  assert.equal(resetCount,2);assert.equal(JSON.parse(readFileSync(join(archive!,'household.json'),'utf8')).money,110000);
  const v3=await connect('vlad');assert.equal(v3.ready.state.money,10000);assert.notEqual(v3.ready.state.householdGeneration,fresh.householdGeneration);
 }finally{for(const socket of sockets)socket.terminate();await server?.close();rmSync(dir,{recursive:true,force:true});}
});
