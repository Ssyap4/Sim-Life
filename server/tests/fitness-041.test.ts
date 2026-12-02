import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {STATIONS,approachFor,placeObstacles,floorFor,doorwayArrival,stationById,clockMinutes} from '../../src/shared/locations';
import {findRoute,pointIsClear} from '../../src/game/navigation';
import {createLocation} from '../../src/game/LocationScene';
import {applyWorld,validWorld,localActivity} from '../locations';
import {fitnessAccess,fitnessBookingSlots,fitnessProfile,SAUNA_PRICE} from '../../src/shared/fitness';
import {planTask} from '../tasks';
test('PULSE has navigable entrance, each station and return route for both residents',()=>{
 const obstacles=placeObstacles('fitness'),floor=floorFor('fitness');
 for(const role of ['vlad','alina'] as const){
  const origin=doorwayArrival('fitness','district',role);
  assert.ok(pointIsClear(origin,obstacles,floor));
  for(const station of STATIONS.fitness){
   const target=approachFor(station,role);
   assert.ok(pointIsClear(target,obstacles,floor),station.id+' approach');
   assert.ok(findRoute(origin,target,obstacles,floor),station.id+' outbound');
   assert.ok(findRoute(target,origin,obstacles,floor),station.id+' return');
  }
 }
 const scene=createLocation('fitness');
 try{assert.equal(scene.stations.size,STATIONS.fitness.length);assert.ok(scene.root.children.length>10);}
 finally{scene.dispose();}
});
test('PULSE car trip, bookings, membership and sauna are persisted and server checked',()=>{
 let s=initialState();s.money=100000;
 const send=(cmd:Record<string,unknown>)=>{const r=applyWorld(s,'vlad',cmd);if(!r.ok)assert.fail(r.reason);s=r.state;};
 const at=fitnessBookingSlots(clockMinutes(s.clock))[0];
 assert.equal(applyWorld(s,'vlad',{type:'fitness_book',at:-1}).ok,false);
 send({type:'fitness_book',at});assert.equal(fitnessProfile(s,'vlad').booking,at);
 send({type:'fitness_pass',pass:'family'});assert.equal(s.money,80100);assert.ok(fitnessAccess(s,'vlad'));assert.ok(fitnessAccess(s,'alina'));assert.ok(validWorld(s.world));
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
 send({type:'car_travel',place:'fitness'});assert.equal(s.world.places.vlad,'fitness');
 assert.ok(validWorld(s.world));
 assert.equal(localActivity(s,'vlad','fitnessSauna','fitness-sauna').ok,false);
 send({type:'approach',place:'fitness',station:'fitness-sauna'});
 s.world.fitness!.vlad.fatigue=70;s.characters.vlad.energy=80;s.characters.vlad.hunger=80;
 assert.equal(planTask({type:'local_activity',action:'fitnessSauna',station:'fitness-sauna'})?.durationMs,40000);
 const sauna=localActivity(s,'vlad','fitnessSauna','fitness-sauna');assert.ok(sauna.ok);s=sauna.state;
 assert.equal(s.money,80100-SAUNA_PRICE);assert.equal(fitnessProfile(s,'vlad').fatigue,35);
 assert.equal(localActivity(s,'vlad','fitnessSauna','fitness-sauna').ok,false);
 send({type:'approach',place:'fitness',station:'fitness-exit'});send({type:'travel',place:'district',via:'fitness-exit'});assert.equal(s.world.places.vlad,'home');assert.equal(s.world.carDriver,undefined);
});

test('A prepaid single ticket is consumed once on arrival, never becomes a day pass',()=>{
 let s=initialState();s.money=10000;
 const send=(cmd:Record<string,unknown>)=>{const r=applyWorld(s,'vlad',cmd);if(!r.ok)assert.fail(r.reason);s=r.state;};
 send({type:'fitness_pass',pass:'single'});
 assert.equal(fitnessProfile(s,'vlad').ticket,true);assert.equal(fitnessAccess(s,'vlad'),false);
 assert.equal(applyWorld(s,'vlad',{type:'fitness_pass',pass:'single'}).ok,false);
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
 send({type:'car_travel',place:'fitness'});assert.equal(fitnessProfile(s,'vlad').ticket,undefined);assert.ok(fitnessAccess(s,'vlad'));
 send({type:'approach',place:'fitness',station:'fitness-exit'});send({type:'travel',place:'district',via:'fitness-exit'});
 assert.equal(fitnessAccess(s,'vlad'),false);assert.equal(s.money,9200);
});

import {fitnessStats,fitnessBonuses,fitnessTaskSpeed,fitnessExercise,initialFitness} from '../../src/shared/fitness';
import {levelXP} from '../../src/shared/education';
import {advanceLife} from '../life';
import {recoverSleep} from '../timeControl';
import {awardActivity} from '../education';

test('every exercise has a real timed action, server validation and progression for both residents',()=>{
 for(const role of ['vlad','alina'] as const)for(const station of STATIONS.fitness){
  const e=station.action.kind==='fitness'?fitnessExercise(station.action.facility):undefined;
  if(!e)continue;
  const s=initialState();
  s.world.places[role]='fitness';
  Object.assign(s.characters[role],approachFor(station,role),{energy:100,hunger:100,hygiene:100});
  const cmd={type:'local_activity',station:station.id,action:'fitnessTrain'} as const;
  assert.equal(planTask(cmd)?.durationMs,e.minutes*2000);
  assert.equal(localActivity(s,role,'fitnessTrain',station.id).ok,false);
  s.world.fitness=initialFitness();s.world.fitness[role].until=clockMinutes(s.clock)+1440;
  s.education.characters[role].xp.fitness=levelXP(2);
  const r=localActivity(s,role,'fitnessTrain',station.id);assert.ok(r.ok,station.id);
  assert.ok(fitnessStats(r.state,role)[e.axis]>0);
  assert.equal(fitnessProfile(r.state,role).fatigue,e.fatigue);
  assert.ok(r.state.characters[role].energy<100);
  assert.ok(r.state.characters[role].hygiene<100);
  assert.equal(fitnessProfile(s,role).fatigue,0);
  awardActivity(r.state,role,cmd,e.name);
  assert.ok(r.state.education.characters[role].xp.fitness>s.education.characters[role].xp.fitness);
  assert.ok(validWorld(r.state.world));
 }
});
test('fatigue, daily gain limits, rest and sauna prevent unlimited workout farming',()=>{
 let s=initialState();s.money=100000;s.world.places.vlad='fitness';
 s.world.fitness=initialFitness();s.world.fitness.vlad.until=clockMinutes(s.clock)+14400;
 // Choose by facility rather than depending on station IDs.
 const treadmill=STATIONS.fitness.find(st=>st.action.kind==='fitness'&&st.action.facility==='treadmill')!;
 assert.ok(treadmill);
 Object.assign(s.characters.vlad,approachFor(treadmill,'vlad'));
 for(let i=0;i<5;i++){
  Object.assign(s.characters.vlad,{energy:100,hunger:100,hygiene:100});
  const r=localActivity(s,'vlad','fitnessTrain',treadmill.id);assert.ok(r.ok);s=r.state;
 }
 assert.equal(fitnessStats(s,'vlad').endurance,8);assert.equal(fitnessProfile(s,'vlad').fatigue,70);
 s.world.fitness!.vlad.fatigue=85;
 assert.equal(localActivity(s,'vlad','fitnessTrain',treadmill.id).ok,false);
 const after=advanceLife(s,60,['vlad']);assert.equal(fitnessProfile(after,'vlad').fatigue,83);
 const sauna=STATIONS.fitness.find(st=>st.action.kind==='fitness'&&st.action.facility==='sauna')!;
 Object.assign(after.characters.vlad,approachFor(sauna,'vlad'),{energy:100,hunger:100});
 const r=localActivity(after,'vlad','fitnessSauna',sauna.id);assert.ok(r.ok);assert.equal(fitnessProfile(r.state,'vlad').fatigue,48);
});
test('maximal fitness improves passive needs, sleeping and household work; inactivity decays form only',()=>{
 const s=initialState();s.world.fitness=initialFitness();
 s.world.fitness.vlad.stats={strength:100,endurance:100,flexibility:100,recovery:100};
 s.world.fitness.vlad.lastTrainingDay=s.clock.day;
 Object.assign(s.characters.vlad,{energy:50,comfort:50,hunger:50});
 Object.assign(s.characters.alina,{energy:50,comfort:50,hunger:50});
 const bonus=fitnessBonuses(s,'vlad');
 assert.deepEqual(bonus,{energyDrain:.75,comfortDrain:.75,moodDrain:.8,sleepGain:1.3,physicalSpeed:1.2});
 assert.equal(fitnessTaskSpeed(s,'vlad',{type:'clean_room',room:'living'} as any),1.2);
 const next=advanceLife(s,60,['vlad','alina']);
 assert.ok(next.characters.vlad.energy>next.characters.alina.energy);
 assert.ok(next.characters.vlad.comfort>next.characters.alina.comfort);
 recoverSleep(next,10,new Map([['vlad','full'],['alina','full']]));
 assert.ok(next.characters.vlad.energy>next.characters.alina.energy);
 let aged=s;for(let i=0;i<6;i++)aged=advanceLife(aged,1440,['vlad']);
 assert.equal(fitnessStats(aged,'vlad').strength,99);
 assert.equal(aged.education.characters.vlad.xp.fitness,s.education.characters.vlad.xp.fitness);
});

import {FITNESS_PROGRAMS,FITNESS_COACH_PASSES,activeFitnessCoach,fitnessCoachReady,fitnessCoachStations,fitnessCoachExerciseBudget,fitnessSaunaPrice,fitnessCoachSaunaReady,type FitnessCoachId} from '../../src/shared/fitness';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';

test('all compact programs contain only valid beginner-friendly stations',()=>{
 for(const p of Object.values(FITNESS_PROGRAMS)){
  assert.ok(p.stations.length>=2&&p.stations.length<=3);
  for(const id of p.stations){
   const s=stationById('fitness',id);
   assert.ok(s?.action.kind==='fitness'&&fitnessExercise(s.action.facility)?.minLevel===0);
   assert.ok(planTask({type:'local_activity',station:id,action:'fitnessTrain'}));
  }
 }
});
async function gymClient(fn:(send:(o:object)=>void,take:<K extends ServerPacket['type']>(kind:K,where?:(e:Extract<ServerPacket,{type:K}>)=>boolean)=>Promise<Extract<ServerPacket,{type:K}>>)=>Promise<void>,paid=true,coached?:FitnessCoachId,alreadySauna=false){
 const dir=mkdtempSync(join(tmpdir(),'pulse-program-'));const files=openServerFiles(dir);
 const s=initialState();s.world.places.vlad='fitness';s.world.carDriver='vlad';s.world.fitness=initialFitness();
 if(paid)s.world.fitness.vlad.until=clockMinutes(s.clock)+1440;
 if(coached){s.money=100000;const bought=applyWorld(s,'vlad',{type:'fitness_coach_pass',focus:coached});if(!bought.ok)assert.fail(bought.reason);Object.assign(s,bought.state);}
 Object.assign(s.characters.vlad,doorwayArrival('fitness','district','vlad'),{energy:100,hunger:100,hygiene:100});
 if(alreadySauna)s.world.fitness!.vlad.saunaDay=s.clock.day;
 files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.015,...(coached?{lifeClock:{now:()=>0,tickMs:80}}:{}),autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
 const inbox:ServerPacket[]=[];ws.on('message',m=>inbox.push(JSON.parse(m.toString())));
 const send=(o:object)=>ws.send(JSON.stringify(o));
 async function take<K extends ServerPacket['type']>(kind:K,where:(e:Extract<ServerPacket,{type:K}>)=>boolean=()=>true){
  const end=Date.now()+7000;
  while(Date.now()<end){const i=inbox.findIndex(e=>e.type===kind&&where(e as Extract<ServerPacket,{type:K}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:K}>;await new Promise(r=>setTimeout(r,10));}
  throw Error('Missing '+kind+'; '+inbox.map(e=>e.type).join(','));
 }
 try{await once(ws,'open');send({type:'auth',role:'vlad',code:files.access.vlad});await take('ready');await fn(send,take);}
 finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
}
test('one click runs every program station in order through the actual server',async()=>{
 await gymClient(async(send,take)=>{
  send({type:'fitness_program',program:'cardio'});
  for(const id of FITNESS_PROGRAMS.cardio.stations){
   const started=await take('task_started',p=>p.command.type==='local_activity'&&p.command.station===id);
   await take('task_ended',p=>p.taskId===started.taskId&&p.outcome==='completed');
  }
  const final=await take('snapshot',p=>fitnessProfile(p.state,'vlad').workouts===3);
  assert.equal(fitnessProfile(final.state,'vlad').history?.length,3);
  assert.equal(fitnessProfile(final.state,'vlad').history?.[0].facility,'elliptical');
  assert.deepEqual({x:final.state.characters.vlad.x,z:final.state.characters.vlad.z},approachFor(stationById('fitness','fitness-elliptical')!,'vlad'));
 });
});
test('cancelling a running program removes its remaining queued steps',async()=>{
 await gymClient(async(send,take)=>{
  send({type:'fitness_program',program:'cardio'});
  const first=await take('task_started');
  await take('task_queue',p=>p.tasks.length===2);
  send({type:'cancel_task',taskId:first.taskId});
  await take('task_queue',p=>p.tasks.length===0);
  await take('task_ended',p=>p.taskId===first.taskId&&p.outcome==='cancelled');
 });
});
test('program cannot start without paid access',async()=>{
 await gymClient(async(send,take)=>{send({type:'fitness_program',program:'cardio'});await take('error');},false);
});

import {FITNESS_BAR} from '../../src/shared/fitness';
test('locker rooms, showers and toilets validate membership and character; bar charges once on completion',()=>{
 let s=initialState();s.money=10000;s.world.places.vlad='fitness';
 s.world.fitness=initialFitness();s.world.fitness.vlad.until=clockMinutes(s.clock)+1440;
 const perform=(station:string,action:import('../../src/shared/locations').LocalActivity)=>{
  Object.assign(s.characters.vlad,approachFor(stationById('fitness',station)!,'vlad'));
  return localActivity(s,'vlad',action,station);
 };
 s.characters.vlad.hygiene=20;s.characters.vlad.bladder=12;
 assert.equal(perform('fitness-shower-a','fitnessShower').ok,false);
 let r=perform('fitness-shower-v','fitnessShower');assert.ok(r.ok);s=r.state;assert.equal(s.characters.vlad.hygiene,100);
 r=perform('fitness-toilet-v','fitnessToilet');assert.ok(r.ok);s=r.state;assert.equal(s.characters.vlad.bladder,100);
 s.characters.vlad.hunger=20;s.world.fitness!.vlad.fatigue=50;
 r=perform('fitness-bar','fitnessShake');assert.ok(r.ok);s=r.state;
 assert.equal(s.money,10000-FITNESS_BAR.fitnessShake.price);assert.equal(s.characters.vlad.hunger,45);assert.equal(fitnessProfile(s,'vlad').fatigue,42);
 assert.equal(perform('fitness-bar','fitnessShower').ok,false);
 s.money=0;assert.equal(perform('fitness-bar','fitnessShake').ok,false);
});
test('both live players consent to a club trip, exercise concurrently and return independently',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'pulse-pair-')),files=openServerFiles(dir);
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 for(const r of ['vlad','alina'] as const)Object.assign(s.characters[r],{energy:100,hunger:100});
 files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.025,autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const sockets:WebSocket[]=[];
 async function connect(role:'vlad'|'alina'){
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);
  const inbox:ServerPacket[]=[];ws.on('message',m=>inbox.push(JSON.parse(m.toString())));
  const send=(o:object)=>ws.send(JSON.stringify(o));
  async function take<K extends ServerPacket['type']>(kind:K,where:(e:Extract<ServerPacket,{type:K}>)=>boolean=()=>true){
   const end=Date.now()+8000;
   while(Date.now()<end){const i=inbox.findIndex(e=>e.type===kind&&where(e as Extract<ServerPacket,{type:K}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:K}>;await new Promise(r=>setTimeout(r,10));}
   throw Error('Missing '+kind+'; '+inbox.map(e=>e.type).join(','));
  }
  await once(ws,'open');send({type:'auth',role,code:files.access[role]});await take('ready');return {send,take};
 }
 try{
  const v=await connect('vlad'),a=await connect('alina');
  v.send({type:'fitness_pass',pass:'family'});
  await a.take('snapshot',p=>fitnessAccess(p.state,'vlad')&&fitnessAccess(p.state,'alina'));
  v.send({type:'fitness_trip'});await a.take('world_event',p=>p.role==='alina');
  const before=files.load();assert.equal(before.world.places.alina,'home');assert.equal(before.world.places.vlad,'home');
  a.send({type:'fitness_trip'});
  const arrived=await v.take('snapshot',p=>p.state.world.places.vlad==='fitness'&&p.state.world.places.alina==='fitness');
  assert.equal(arrived.state.world.carDriver,'vlad');
  v.send({type:'local_activity',action:'fitnessTrain',station:'fitness-treadmill-a'});
  a.send({type:'local_activity',action:'fitnessTrain',station:'fitness-treadmill-b'});
  const x=await v.take('task_started',p=>p.role==='vlad'),y=await v.take('task_started',p=>p.role==='alina');
  await v.take('task_ended',p=>p.taskId===x.taskId&&p.outcome==='completed');
  await v.take('task_ended',p=>p.taskId===y.taskId&&p.outcome==='completed');
  await v.take('snapshot',p=>fitnessProfile(p.state,'vlad').workouts===1&&fitnessProfile(p.state,'alina').workouts===1);
  a.send({type:'approach',place:'fitness',station:'fitness-exit'});
  await a.take('world_path',p=>p.role==='alina'&&p.station==='fitness-exit');
  a.send({type:'travel',place:'district',via:'fitness-exit'});
  await v.take('snapshot',p=>p.state.world.places.alina==='home'&&p.state.world.places.vlad==='fitness');
  v.send({type:'approach',place:'fitness',station:'fitness-exit'});
  await v.take('world_path',p=>p.role==='vlad'&&p.station==='fitness-exit');
  v.send({type:'travel',place:'district',via:'fitness-exit'});
  const final=await a.take('snapshot',p=>p.state.world.places.vlad==='home'&&p.state.world.places.alina==='home');
  assert.equal(final.state.world.carDriver,undefined);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('personal memberships are paid once, persist per resident and include club admission',()=>{
 let s=initialState();s.money=100000;
 const result=applyWorld(s,'vlad',{type:'fitness_coach_pass',focus:'strength'});if(!result.ok)assert.fail(result.reason);s=result.state;
 assert.equal(s.money,100000-FITNESS_COACH_PASSES.strength.price);assert.ok(fitnessAccess(s,'vlad'));assert.equal(activeFitnessCoach(s,'vlad')?.focus,'strength');assert.equal(activeFitnessCoach(s,'alina'),undefined);assert.ok(validWorld(s.world));
 assert.equal(applyWorld(s,'vlad',{type:'fitness_coach_pass',focus:'endurance'}).ok,false);
 assert.equal(applyWorld(s,'alina',{type:'fitness_coach_pass',focus:'__proto__'}).ok,false);
 assert.equal(fitnessCoachReady(s,'vlad'),false);
 s.world.places.vlad='fitness';s.characters.vlad.energy=100;s.characters.vlad.hunger=100;assert.ok(fitnessCoachReady(s,'vlad'));
 s.world.fitness!.vlad.coach!.startedDay=s.clock.day;assert.equal(fitnessCoachReady(s,'vlad'),false);
 let next=s;for(let i=0;i<11;i++)next=advanceLife(next,1440,['vlad']);assert.equal(activeFitnessCoach(next,'vlad'),undefined);
});
test('all coached programs use real beginner exercises and assign different equipment to two clients',()=>{
 for(const id of Object.keys(FITNESS_COACH_PASSES) as FitnessCoachId[]){
  const a=fitnessCoachStations(id,'vlad'),b=fitnessCoachStations(id,'alina',new Set(a));assert.equal(a.length,3);assert.equal(b.length,3);assert.ok(b.every(x=>!a.includes(x)));
  for(const key of [...a,...b]){const station=stationById('fitness',key);assert.ok(station?.action.kind==='fitness'&&fitnessExercise(station.action.facility)?.minLevel===0);}
 }
});
test('paid coaching automatically runs the full eight-stage visit with arrival acknowledgements and no extra charge',async()=>{
 await gymClient(async(send,take)=>{
  const ids=fitnessCoachStations('strength','vlad'),stages=['fitnessWarmup','fitnessTrain','fitnessCoachWater','fitnessTrain','fitnessTrain','fitnessCooldown','fitnessSauna','fitnessShower'];
  const stations=['fitness-mat-a',ids[0],ids[0],ids[1],ids[2],'fitness-mat-a','fitness-sauna','fitness-shower-v'];
  for(const [i,action] of stages.entries()){
   const task=await take('task_started',p=>p.command.type==='local_activity'&&p.command.action===action&&p.command.station===stations[i]);
   assert.ok(task.label.includes('Тренер'));assert.equal(task.arrivalGroup,-task.taskId);
   send({type:'pair_arrival',taskId:task.taskId,group:task.arrivalGroup});
   await take('task_active',p=>p.taskId===task.taskId);
   await take('task_ended',p=>p.taskId===task.taskId&&p.outcome==='completed');
  }
  const final=await take('snapshot',p=>fitnessProfile(p.state,'vlad').workouts===3&&p.state.characters.vlad.hygiene===100);
  assert.equal(final.state.money,100000-FITNESS_COACH_PASSES.strength.price);
  assert.equal(fitnessProfile(final.state,'vlad').coach?.startedDay,final.state.clock.day);
  assert.ok(final.state.education.characters.vlad.xp.fitness>0);assert.equal(fitnessProfile(final.state,'vlad').saunaDay,final.state.clock.day);
  const report=fitnessProfile(final.state,'vlad').coachReport!;assert.equal(report.complete,true);assert.equal(report.sauna,true);assert.equal(report.exercises.length,3);assert.ok(report.xp>0);assert.ok(report.formGain>0);assert.ok(validWorld(final.state.world));
 },true,'strength');
});
test('coached load adapts to needs without selecting too much fatigue',()=>{
 const s=initialState(),ids=fitnessCoachStations('strength','vlad'),facility=(id:string)=>{const station=stationById('fitness',id);return station?.action.kind==='fitness'?station.action.facility:undefined;};
 Object.assign(s.characters.vlad,{energy:100,hunger:100});assert.equal(fitnessCoachExerciseBudget(s,'vlad',ids,facility).length,3);
 Object.assign(s.characters.vlad,{energy:45,hunger:40});s.world.fitness=initialFitness();s.world.fitness.vlad.fatigue=55;
 const shorter=fitnessCoachExerciseBudget(s,'vlad',ids,facility);assert.ok(shorter.length>0&&shorter.length<3);
 s.characters.vlad.energy=20;assert.equal(fitnessCoachExerciseBudget(s,'vlad',ids,facility).length,0);
});
test('cancelling coached training clears the queue and does not restart the same day',async()=>{
 await gymClient(async(send,take)=>{const first=await take('task_started');assert.equal(first.arrivalGroup,-first.taskId);await take('task_queue',p=>p.tasks.length===7);send({type:'cancel_task',taskId:first.taskId});await take('task_ended',p=>p.taskId===first.taskId&&p.outcome==='cancelled');await take('task_queue',p=>p.tasks.length===0);const snapshot=await take('snapshot',p=>fitnessProfile(p.state,'vlad').coach?.startedDay===p.state.clock.day);assert.equal(fitnessCoachReady(snapshot.state,'vlad'),false);assert.equal(fitnessProfile(snapshot.state,'vlad').coachReport?.complete,false);},true,'endurance');
});

test('sauna is included for all personal passes, once per day; ordinary passes still cost 500',()=>{for(const focus of Object.keys(FITNESS_COACH_PASSES) as FitnessCoachId[]){let s=initialState();s.money=100000;const bought=applyWorld(s,'vlad',{type:'fitness_coach_pass',focus});if(!bought.ok)assert.fail(bought.reason);s=bought.state;s.world.places.vlad='fitness';Object.assign(s.characters.vlad,approachFor(stationById('fitness','fitness-sauna')!,'vlad'),{energy:80,hunger:80});const before=s.money;s.world.fitness!.vlad.fatigue=50;assert.equal(fitnessSaunaPrice(s,'vlad'),0);assert.equal(fitnessSaunaPrice(s,'alina'),500);assert.ok(fitnessCoachSaunaReady(s,'vlad'));const done=localActivity(s,'vlad','fitnessSauna','fitness-sauna');if(!done.ok)assert.fail(done.reason);assert.equal(done.state.money,before);assert.equal(done.state.world.fitness!.vlad.fatigue,15);assert.equal(fitnessCoachSaunaReady(done.state,'vlad'),false);assert.equal(localActivity(done.state,'vlad','fitnessSauna','fitness-sauna').ok,false);s.characters.vlad.energy=25;assert.equal(fitnessCoachSaunaReady(s,'vlad'),false);}});
test('coach rotates machines and unlocks advanced crossover only at the configured skill',()=>{const beginner=fitnessCoachStations('strength','vlad',new Set(),2,0),advanced=fitnessCoachStations('strength','vlad',new Set(),2,4);assert.notDeepEqual(beginner,fitnessCoachStations('strength','vlad'));assert.ok(!beginner.includes('fitness-crossover'));assert.ok(advanced.includes('fitness-crossover'));});

test('already used sauna is skipped and coached shower still completes',async()=>{await gymClient(async(send,take)=>{const expected=['fitnessWarmup','fitnessTrain','fitnessCoachWater','fitnessTrain','fitnessTrain','fitnessCooldown','fitnessShower'];for(const action of expected){const t=await take('task_started',p=>p.command.type==='local_activity'&&p.command.action===action);send({type:'pair_arrival',taskId:t.taskId,group:t.arrivalGroup});await take('task_active',p=>p.taskId===t.taskId);await take('task_ended',p=>p.taskId===t.taskId&&p.outcome==='completed');}await take('world_event',p=>p.message.includes('Сауна пропущена'));const final=await take('snapshot',p=>fitnessProfile(p.state,'vlad').workouts===3&&p.state.characters.vlad.hygiene===100);assert.equal(final.state.money,100000-FITNESS_COACH_PASSES.strength.price);},true,'strength',true);});

test('two personal strength programs run concurrently on distinct equipment and both finish sauna and shower',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'pulse-coach-pair-')),files=openServerFiles(dir);let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 for(const r of ['vlad','alina'] as const){const paid=applyWorld(s,r,{type:'fitness_coach_pass',focus:'strength'});if(!paid.ok)assert.fail(paid.reason);s=paid.state;s.world.places[r]='fitness';Object.assign(s.characters[r],doorwayArrival('fitness','district',r),{energy:100,hunger:100,hygiene:90});}
 files.save(s);const server=await startServer({port:0,dataDir:dir,taskTimeScale:.02,lifeClock:{now:()=>0,tickMs:80},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const sockets:WebSocket[]=[],seen=new Map<string,string[]>(),errors:string[]=[];
 async function connect(role:'vlad'|'alina'){const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);const inbox:ServerPacket[]=[];ws.on('message',m=>{const p=JSON.parse(m.toString()) as ServerPacket;inbox.push(p);if(p.type==='task_started'&&p.role===role&&p.command.type==='local_activity'){const a=seen.get(role)??[];a.push(p.command.station);seen.set(role,a);ws.send(JSON.stringify({type:'pair_arrival',taskId:p.taskId,group:p.arrivalGroup}));}if(p.type==='error')errors.push(p.reason);});
 await once(ws,'open');ws.send(JSON.stringify({type:'auth',role,code:files.access[role]}));return ws;}
 try{await Promise.all([connect('vlad'),connect('alina')]);let final=files.load();const end=Date.now()+15000;while(Date.now()<end){final=files.load();if(['vlad','alina'].every(r=>fitnessProfile(final,r as 'vlad'|'alina').coachReport?.complete))break;await new Promise(r=>setTimeout(r,40));}
 for(const role of ['vlad','alina'] as const){const report=fitnessProfile(final,role).coachReport;assert.ok(report?.complete,role+' '+JSON.stringify(report)+' errors '+errors.join(';'));assert.equal(report.exercises.length,3);assert.equal(report.sauna,true);assert.equal(final.characters[role].hygiene,100);}
 assert.equal(final.money,100000-2*FITNESS_COACH_PASSES.strength.price);assert.deepEqual(errors,[]);
 const reserved=(r:string)=>new Set((seen.get(r)??[]).filter(id=>id!=='fitness-sauna'));assert.ok([...reserved('vlad')].every(id=>!reserved('alina').has(id)));assert.ok(validWorld(final.world));
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});
