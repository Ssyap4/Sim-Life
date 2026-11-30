import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
import {initialState,type ServerPacket,type CharacterId} from '../../src/shared/protocol';
import {commandSkill} from '../../src/shared/dogTraining';
import {manualDogBedPlan,chooseDogBed} from '../../src/shared/dogBed';
import {gameMinutes} from '../../src/shared/life';
import {initialDust,advanceDust} from '../../src/shared/homeDust';
import {applyPetAction,confirmDogTrainingArrival,runPetRoutines,assistedDogBedResult} from '../pets';
import {openServerFiles} from '../storage';
import {startServer} from '../server';

test('pending lesson cannot earn XP from estimated travel or expiry; only matching arrival unlocks completion',()=>{
 const s=initialState(),r=applyPetAction(s,'alina','verdell','train-sit',undefined,()=>0,true);
 assert.ok(r.ok);const p=r.state.pets.verdell,lesson=p.routine!;
 assert.ok(lesson.training?.awaitingArrival);
 const now=lesson.until-10;
 runPetRoutines(r.state,0,now,new Set(['simba']),()=>.99);
 assert.equal(commandSkill(p,'sit').attempts,0);assert.ok(p.routine?.training?.awaitingArrival);
 assert.equal(confirmDogTrainingArrival(r.state,'vlad',lesson.startedAt,'sit',lesson.goal,now),false);
 assert.equal(confirmDogTrainingArrival(r.state,'alina',lesson.startedAt,'sit',{x:999,z:999},now),false);
 assert.equal(confirmDogTrainingArrival(r.state,'alina',lesson.startedAt,'sit',lesson.goal,now),true);
 assert.equal(confirmDogTrainingArrival(r.state,'alina',lesson.startedAt,'sit',lesson.goal,now),false);
 runPetRoutines(r.state,0,now+13,new Set(['simba']),()=>.99);
 assert.equal(commandSkill(p,'sit').attempts,0);
 runPetRoutines(r.state,0,now+14,new Set(['simba']),()=>.99);
 assert.equal(commandSkill(p,'sit').xp,10);
 const expired=applyPetAction(s,'alina','verdell','train-paw',undefined,()=>0,true);assert.ok(expired.ok);
 runPetRoutines(expired.state,0,expired.state.pets.verdell.routine!.until,new Set(['simba']),()=>.99);
 assert.equal(commandSkill(expired.state.pets.verdell,'paw').attempts,0);
});

test('Alina can assist without stairs; independent sleeping requires reachable installed stairs',()=>{
 const s=initialState();s.money=100000;
 const p=manualDogBedPlan(s,'alina');assert.ok(p);assert.equal(p.site.bed,'starter');
 assert.equal(manualDogBedPlan(s,'vlad'),null);
 assert.ok(p.route.path.length);assert.ok(p.ownerRoute.path.length);
 const r=assistedDogBedResult(s,'alina',p.placement);assert.ok(r.ok);
 assert.equal(r.state.pets.verdell.routine?.dogBed?.assisted,true);
 assert.equal(r.state.pets.verdell.routine?.equipment,undefined);
 assert.equal(r.state.money,s.money);
 const now=gameMinutes(s.clock);
 s.pets.verdell.energy=40;s.pets.verdell.bladder=95;s.pets.verdell.satiety=95;
 Object.assign(s.characters.vlad,{pose:'sleep',sleepingOn:'starter'});
 const noStairs=structuredClone(s);
 runPetRoutines(noStairs,0,now,new Set(['simba']),()=>.5);
 assert.notEqual(noStairs.pets.verdell.routine?.kind,'bedTogether');
 s.furnishing.placed.push({id:999,sku:'pet-bed-stairs',finish:'sage',x:-6.10,z:-3.87,rotation:0});s.furnishing.nextId=1000;
 assert.ok(chooseDogBed(s,'vlad'));
 runPetRoutines(s,0,now,new Set(['simba']),()=>.5);
 assert.equal(s.pets.verdell.routine?.kind,'bedTogether');
 assert.equal(s.pets.verdell.routine?.equipment?.id,999);
 assert.equal(s.pets.verdell.routine?.dogBed?.assisted,undefined);
});

async function isolated(role:CharacterId,run:(ws:WebSocket,packets:ServerPacket[],send:(p:unknown)=>void,wait:(predicate:(p:ServerPacket)=>boolean)=>Promise<ServerPacket>)=>Promise<void>){
 const dir=mkdtempSync(join(tmpdir(),'household-fix-')),files=openServerFiles(dir),s=initialState();
 s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.homeDust=advanceDust(initialDust(),2880);files.save(s);
 const server=await startServer({port:0,dataDir:dir,requireSoloArrival:true,taskTimeScale:.04,lifeClock:{now:()=>0,tickMs:600000}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),packets:ServerPacket[]=[];
 ws.on('message',raw=>packets.push(JSON.parse(raw.toString())));
 const send=(p:unknown)=>ws.send(JSON.stringify(p));
 const wait=async(pred:(p:ServerPacket)=>boolean)=>{const end=Date.now()+7000;while(Date.now()<end){const p=packets.find(pred);if(p)return p;await new Promise(r=>setTimeout(r,15));}throw Error('packet timeout '+JSON.stringify(packets.slice(-3)));};
 try{await once(ws,'open');send({type:'auth',role,code:files.access[role]});await wait(p=>p.type==='ready');await run(ws,packets,send,wait);}
 finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
}

test('three room cleaning actions queue, fourth rejected, each waits for its own arrival',async()=>{
 await isolated('vlad',async(_ws,packets,send,wait)=>{
  const rooms=['wingSouth','bedroom','living'];
  send({type:'clean_room',room:rooms[0]});
  let first=await wait(p=>p.type==='task_started');assert.equal(first.type,'task_started');
  send({type:'clean_room',room:rooms[1]});await wait(p=>p.type==='task_queue'&&p.tasks.length===1);
  send({type:'clean_room',room:rooms[2]});await wait(p=>p.type==='task_queue'&&p.tasks.length===2);
  send({type:'clean_room',room:'kitchen'});await wait(p=>p.type==='error');
  for(let i=0;i<rooms.length;i++){
   const started=await wait(p=>p.type==='task_started'&&p.command.type==='clean_room'&&p.command.room===rooms[i]);assert.equal(started.type,'task_started');
   assert.equal(started.arrivalGroup,-started.taskId);
   assert.ok(!packets.some(p=>p.type==='task_active'&&p.taskId===started.taskId));
   send({type:'pair_arrival',group:-started.taskId,taskId:started.taskId});
   await wait(p=>p.type==='task_ended'&&p.taskId===started.taskId&&p.outcome==='completed');
  }
  const done=await wait(p=>p.type==='snapshot'&&rooms.every(room=>p.state.homeDust?.[room as keyof typeof p.state.homeDust]===0));
  assert.equal(done.type,'snapshot');assert.equal(done.state.homeDust?.kitchen,2880);
 });
});

test('assisted bed task holds at approach until arrival, then persists completed placement',async()=>{
 await isolated('alina',async(_ws,packets,send,wait)=>{
  send({type:'pet_action',pet:'verdell',action:'bedTogether'});
  const started=await wait(p=>p.type==='task_started');assert.equal(started.type,'task_started');assert.equal(started.arrivalGroup,-started.taskId);
  await wait(p=>p.type==='snapshot'&&p.state.pets.verdell.routine?.dogBed?.awaitingPlacement===true);
  await new Promise(r=>setTimeout(r,350));
  assert.ok(!packets.some(p=>p.type==='task_active'&&p.taskId===started.taskId));
  send({type:'pair_arrival',group:-started.taskId,taskId:started.taskId});
  await wait(p=>p.type==='task_active'&&p.taskId===started.taskId);
  await wait(p=>p.type==='task_ended'&&p.taskId===started.taskId&&p.outcome==='completed');
  const end=await wait(p=>p.type==='snapshot'&&p.state.pets.verdell.routine?.dogBed?.assisted===true&&p.state.pets.verdell.routine?.dogBed?.awaitingPlacement===false);
  assert.equal(end.type,'snapshot');assert.equal(end.state.pets.verdell.routine?.equipment,undefined);
 });
});
