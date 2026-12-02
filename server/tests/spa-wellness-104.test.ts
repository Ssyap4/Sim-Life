import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {spaTogetherTrip,applyWorld,localActivity,validWorld} from '../locations';
import {stationById,approachFor,floorFor,placeObstacles,spawn} from '../../src/shared/locations';
import {findRoute} from '../../src/game/navigation';
import {initialFitness} from '../../src/shared/fitness';
import {spaProgress,validSpa,SPA_ACTIVITIES} from '../../src/shared/spa';
import {planTask} from '../tasks';
const roles=['vlad','alina'] as const;
test('new wellness rooms support both guests, routes, independent rewards and no duplicate fees',()=>{
 const initial=initialState();initial.world.fitness=initialFitness();initial.money=100000;
 const trip=spaTogetherTrip(initial,'vlad','package');assert.ok(trip.ok);let s=trip.state;
 for(const role of roles){
  s.world.fitness![role].fatigue=60;s.characters[role].energy=80;s.characters[role].hunger=80;
  for(const [id,action] of [['spa-hammam','spaHammam'],['spa-salt','spaSalt']] as const){
   const station=stationById('spa',id)!;assert.ok(station);
   assert.ok(findRoute(spawn('spa',role),approachFor(station,role),placeObstacles('spa'),floorFor('spa')),role+' '+id);
   const plan=planTask({type:'local_activity',station:id,action});assert.equal(plan?.durationMs,SPA_ACTIVITIES[action].seconds*1000);assert.equal(plan?.resource,null);
   const route=applyWorld(s,role,{type:'approach',place:'spa',station:id},true);assert.ok(route.ok);
   const done=localActivity(route.state,role,action,id);assert.ok(done.ok);s=done.state;
   assert.equal(localActivity(s,role,action,id).ok,false);
  }
  assert.equal(s.world.fitness![role].fatigue,40);
 }
 assert.equal(s.money,95100);assert.ok(validWorld(s.world));assert.ok(validSpa(s.world.spa));
});
test('partial recovery is monotonic, old visits remain valid and a tired guest cannot start hammam',()=>{
 const trip=spaTogetherTrip(initialState(),'vlad','pair');assert.ok(trip.ok);const s=trip.state;
 s.world.fitness=initialFitness();s.world.fitness.vlad.fatigue=50;
 spaProgress(s,'vlad','spaSalt',.5);assert.equal(s.world.fitness.vlad.fatigue,46);
 spaProgress(s,'vlad','spaSalt',.2);assert.equal(s.world.fitness.vlad.fatigue,46);
 assert.ok(validSpa(s.world.spa));assert.ok(validSpa({vlad:{pass:'single',used:['spaPool']}}));
 s.characters.vlad.energy=10;
 const route=applyWorld(s,'vlad',{type:'approach',place:'spa',station:'spa-hammam'},true);assert.ok(route.ok);
 assert.equal(localActivity(route.state,'vlad','spaHammam','spa-hammam').ok,false);
});

import {spaProgramSteps} from '../../src/shared/spa';
test('wellness program respects pass, locker, prior completion, energy and private stations',()=>{
 const trip=spaTogetherTrip(initialState(),'vlad','pair');assert.ok(trip.ok);const s=trip.state;
 s.world.spa!.vlad!.changed=false;s.world.spa!.vlad!.used=['spaJacuzzi'];
 s.characters.vlad.energy=80;s.characters.vlad.hunger=80;
 const steps=spaProgramSteps(s,'vlad','recovery');
 assert.deepEqual(steps.map(x=>x.action),['spaLocker','spaHammam','spaSalt','spaShower','spaTea','spaFruit']);
 assert.equal(steps[0].station,'spa-locker-v');assert.equal(steps.find(x=>x.action==='spaShower')?.station,'spa-shower-v');
 s.world.spa!.alina!.pass='package';s.characters.alina.energy=15;
 const other=spaProgramSteps(s,'alina','romance');
 assert.ok(!other.some(x=>x.action==='spaPool'));assert.ok(other.some(x=>x.action==='spaMassage'&&x.station==='spa-massage-a'));
 assert.ok(other.every(x=>!!planTask({type:'local_activity',...x})));
 s.world.places.alina='home';assert.deepEqual(spaProgramSteps(s,'alina','calm'),[]);
});
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';
test('server starts a full wellness program, gates every procedure on arrival and keeps price unchanged',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'spa-program-104-')),files=openServerFiles(dir),initial=initialState();
 initial.autonomy={vlad:'off',alina:'off'};initial.money=100000;
 const trip=spaTogetherTrip(initial,'vlad','package');assert.ok(trip.ok);const s=trip.state;
 s.world.spa!.vlad!.changed=false;
 Object.assign(s.characters.vlad,{energy:85,hunger:85});files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.015,requireSoloArrival:true,autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const inbox:ServerPacket[]=[];
 ws.on('message',m=>inbox.push(JSON.parse(m.toString())));
 const send=(o:object)=>ws.send(JSON.stringify(o));
 async function take<K extends ServerPacket['type']>(kind:K,where:(e:Extract<ServerPacket,{type:K}>)=>boolean=()=>true){
   const end=Date.now()+10000;
   while(Date.now()<end){const i=inbox.findIndex(e=>e.type===kind&&where(e as Extract<ServerPacket,{type:K}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:K}>;await new Promise(r=>setTimeout(r,10));}
   throw Error('Missing '+kind+'; '+JSON.stringify(inbox.filter(e=>e.type==='error'||e.type==='task_ended')));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'vlad',code:files.access.vlad});await take('ready');
  send({type:'spa_program',program:'recovery'});
  for(const action of ['spaLocker','spaHammam','spaJacuzzi','spaMassage','spaSalt','spaShower','spaTea','spaFruit']){
   const task=await take('task_started',p=>p.role==='vlad'&&p.command.type==='local_activity'&&p.command.action===action);
   if(task.arrivalGroup!==undefined)send({type:'pair_arrival',taskId:task.taskId,group:task.arrivalGroup});
   await take('task_ended',p=>p.taskId===task.taskId&&p.outcome==='completed');
  }
  const done=files.load();assert.equal(done.money,95100);assert.equal(done.world.spa!.vlad!.used.length,7);assert.ok(done.characters.vlad.hygiene>=99);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('tea and fruit are included once per guest and partial consumption cannot duplicate hunger recovery',()=>{
 const trip=spaTogetherTrip(initialState(),'vlad','pair');assert.ok(trip.ok);let s=trip.state;
 const money=s.money;
 for(const role of roles){
  s.characters[role].hunger=40;s.world.spa![role]!.changed=false;
  spaProgress(s,role,'spaTea',.5);assert.equal(s.characters[role].hunger,41.5);
  spaProgress(s,role,'spaTea',.3);assert.equal(s.characters[role].hunger,41.5);
  for(const [id,action] of [['spa-tea','spaTea'],['spa-fruit','spaFruit']] as const){
   const route=applyWorld(s,role,{type:'approach',place:'spa',station:id},true);assert.ok(route.ok);
   const done=localActivity(route.state,role,action,id);assert.ok(done.ok);s=done.state;
   assert.equal(localActivity(s,role,action,id).ok,false);
  }
  assert.equal(s.characters[role].hunger,61);assert.ok(validWorld(s.world));
 }
 assert.equal(s.money,money);
});

test('paired SPA requires matching consent, waits for both arrivals, and cancels both on request',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'spa-together-104-')),files=openServerFiles(dir),initial=initialState();
 initial.autonomy={vlad:'off',alina:'off'};initial.money=100000;
 const trip=spaTogetherTrip(initial,'vlad','package');assert.ok(trip.ok);const s=trip.state;
 for(const role of roles){s.world.spa![role]!.changed=true;Object.assign(s.characters[role],{energy:85,hunger:85});}files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const sockets:WebSocket[]=[],inbox:ServerPacket[]=[];
 async function connect(role:'vlad'|'alina'){const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);ws.on('message',m=>{if(role==='vlad')inbox.push(JSON.parse(m.toString()));});await once(ws,'open');ws.send(JSON.stringify({type:'auth',role,code:files.access[role]}));return ws;}
 const send=(ws:WebSocket,o:object)=>ws.send(JSON.stringify(o));
 async function take<K extends ServerPacket['type']>(kind:K,where:(e:Extract<ServerPacket,{type:K}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=inbox.findIndex(e=>e.type===kind&&where(e as Extract<ServerPacket,{type:K}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:K}>;await new Promise(r=>setTimeout(r,10));}throw Error('Missing '+kind+' '+JSON.stringify(inbox.filter(e=>e.type==='error')));}
 try{
  const v=await connect('vlad');await take('ready');let a=await connect('alina');await take('online',p=>p.online.length===2);
  send(v,{type:'spa_program',program:'recovery',together:true});await take('world_event',p=>p.role==='alina');
  assert.ok(!inbox.some(p=>p.type==='task_started'));
  send(a,{type:'spa_program',program:'recovery',together:true});
  const first=await take('task_started',p=>p.role==='vlad'),second=await take('task_started',p=>p.role==='alina');
  send(v,{type:'pair_arrival',taskId:first.taskId,group:first.arrivalGroup});await new Promise(r=>setTimeout(r,250));
  assert.ok(!inbox.some(p=>p.type==='task_active'));
  send(a,{type:'pair_arrival',taskId:second.taskId,group:second.arrivalGroup});
  await take('task_active',p=>p.role==='vlad');await take('task_active',p=>p.role==='alina');
  await take('task_ended',p=>p.role==='vlad'&&p.outcome==='completed');await take('task_ended',p=>p.role==='alina'&&p.outcome==='completed');
  const next=await take('task_started',p=>p.role==='vlad');await take('task_started',p=>p.role==='alina');
  assert.ok(next.command.type==='local_activity'&&next.command.action==='spaJacuzzi');
  send(a,{type:'spa_program_cancel'});await take('task_ended',p=>p.role==='vlad'&&p.outcome==='cancelled');await take('task_ended',p=>p.role==='alina'&&p.outcome==='cancelled');
  assert.equal(files.load().money,95100);assert.ok(roles.every(r=>files.load().world.spa![r]!.used.includes('spaHammam')));
  send(v,{type:'spa_program',program:'recovery',together:true});await take('world_event',p=>p.role==='alina'&&p.message.includes('предлагает SPA'));
  send(a,{type:'spa_program',program:'recovery',together:true});
  await take('task_started',p=>p.role==='vlad');await take('task_started',p=>p.role==='alina');
  a.terminate();await take('task_ended',p=>p.role==='vlad'&&p.outcome==='cancelled');
  await take('online',p=>p.online.length===1);a=await connect('alina');await take('online',p=>p.online.length===2);

  // A cancelled visit can restart the remaining stages without replaying rewards.
  send(v,{type:'spa_program',program:'recovery',together:true});await take('world_event',p=>p.role==='alina'&&p.message.includes('предлагает SPA'));
  send(a,{type:'spa_program',program:'recovery',together:true});
  for(const action of ['spaJacuzzi','spaMassage','spaSalt','spaShower','spaTea','spaFruit']){
   const x=await take('task_started',p=>p.role==='vlad'&&p.command.type==='local_activity'&&p.command.action===action);
   const y=await take('task_started',p=>p.role==='alina'&&p.command.type==='local_activity'&&p.command.action===action);
   send(v,{type:'pair_arrival',taskId:x.taskId,group:x.arrivalGroup});send(a,{type:'pair_arrival',taskId:y.taskId,group:y.arrivalGroup});
   await take('task_ended',p=>p.taskId===x.taskId&&p.outcome==='completed');await take('task_ended',p=>p.taskId===y.taskId&&p.outcome==='completed');
  }
  await take('world_event',p=>p.role==='vlad'&&p.message==='Совместная программа SPA завершена');
  const end=files.load();assert.equal(end.money,95100);for(const r of roles)assert.equal(end.world.spa![r]!.used.length,7);

 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {spaDryLook} from '../../src/shared/spa';
test('temporary SPA dry outfits do not change purchased clothes or wet procedures',()=>{
 const trip=spaTogetherTrip(initialState(),'vlad','pair');assert.ok(trip.ok);const s=trip.state;
 for(const role of roles){s.world.spa![role]!.changed=true;const owned=JSON.stringify(s.world.wardrobe);
 assert.equal(spaDryLook(s,role,'spa-tea'),role==='vlad'?'robeGrey':'pajamaCream');assert.equal(spaDryLook(s,role,'spa-massage-'+role[0]),undefined);assert.equal(spaDryLook(s,role,'spa-pool'),undefined);
 s.world.spa![role]!.changed=false;assert.equal(spaDryLook(s,role,'spa-tea'),undefined);assert.equal(JSON.stringify(s.world.wardrobe),owned);}
});

import {STATIONS} from '../../src/shared/locations';
test('every SPA station can be reached from every other station for either resident',()=>{
 const obstacles=placeObstacles('spa'),floor=floorFor('spa');
 for(const role of roles)for(const from of STATIONS.spa)for(const to of STATIONS.spa){
  const a=approachFor(from,role),b=approachFor(to,role);assert.ok(findRoute(a,b,obstacles,floor),role+' '+from.id+' -> '+to.id);
 }
 for(const id of ['spa-hammam','spa-salt']){const station=stationById('spa',id)!;assert.ok(station.approach.z>station.center.z+station.depth/2,id+' entrance is on the open front side');}
});
