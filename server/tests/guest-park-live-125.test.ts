import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialState,type ServerPacket} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {approachFor,stationById} from '../../src/shared/locations';
import {applyGuestOuting,advanceGuestOuting,outingHostSeated} from '../../src/shared/guestOutings125';
import {openServerFiles} from '../storage';
import {startServer} from '../server';

test('park meeting host can join swings from the previous bench through the real arrival-gated server action',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'park'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 s.world.places.alina='park';const bench=approachFor(stationById('park',s.guestVisits!.outing!.station)!,'alina');Object.assign(s.characters.alina,bench,{pose:'sit'});
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'park-swing'});assert.ok(moved.ok);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);files.save(s);
 const target=approachFor(stationById('park','park-swing')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'swing',station:'park-swing'});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>outingHostSeated(p.state,'alina','alisa'));
  assert.ok(outingHostSeated(files.load(),'alina','alisa'));
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('guest badminton starts only after arrival and rewards a real completed session',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'park'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 s.world.places.alina='park';const bench=approachFor(stationById('park',s.guestVisits!.outing!.station)!,'alina');Object.assign(s.characters.alina,bench,{pose:'sit'});
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'park-badminton'});assert.ok(moved.ok);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);files.save(s);
 const target=approachFor(stationById('park','park-badminton')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'badminton',station:'park-badminton'});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.badminton);assert.ok(completed.message.includes('бадминтон')||completed.message.includes('матч'));
  assert.equal(files.load().guestVisits!.outing!.badminton,undefined);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('friend hockey uses the real arrival-gated session and charges exactly once on completion',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-hockey')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueHockey',station:'venue-hockey',confirmedPrice:650});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.venueMatch);assert.ok(completed.message.includes('аэрохоккее')||completed.message.includes('выигрывает'));
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,99350);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('friend billiards transfers to a new table and charges exactly once on real completion',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'venue-billiards'});assert.ok(moved.ok,moved.ok?'':moved.reason);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-billiards')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueBilliards',station:'venue-billiards',confirmedPrice:850});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.venueMatch);assert.ok(completed.message.includes('бильярде')||completed.message.includes('выигрывает'));
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,99150);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('venue-bowling real server match charges once',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'venue-bowling'});assert.ok(moved.ok,moved.ok?'':moved.reason);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-bowling')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueBowling',station:'venue-bowling',confirmedPrice:1200});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.venueMatch);assert.ok(completed.message.includes('Победа')||completed.message.includes('выигрывает'));
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,98800);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('venue-uno real server match charges once',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'venue-uno'});assert.ok(moved.ok,moved.ok?'':moved.reason);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-uno')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueUno',station:'venue-uno',confirmedPrice:450});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.venueMatch);assert.ok(completed.message.includes('Победа')||completed.message.includes('выигрывает'));
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,99550);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('venue-jenga real server match charges once',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'venue-jenga'});assert.ok(moved.ok,moved.ok?'':moved.reason);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-jenga')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueJenga',station:'venue-jenga',confirmedPrice:450});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.venueMatch);assert.ok(completed.message.includes('Победа')||completed.message.includes('выигрывает'));
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,99550);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('venue-ufc real server match charges once',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const moved=applyGuestOuting(s,'alina',{type:'guest_outing_move',contact:'alisa',station:'venue-ufc'});assert.ok(moved.ok,moved.ok?'':moved.reason);s=moved.state;s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-ufc')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueUfc',station:'venue-ufc',confirmedPrice:1000});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);
  await take('snapshot',p=>!!p.state.guestVisits?.outing?.venueMatch);assert.ok(completed.message.includes('Победа')||completed.message.includes('выигрывает'));
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,99000);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('ending a live arena visit cancels its task immediately without a charge',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-park-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(s.guestVisits!.outing!.arriveAt+2);advanceGuestOuting(s,['alina']);
 const bench={...s.characters.alina};
 files.save(s);
 const target=approachFor(stationById('venue','venue-hockey')!,'alina');assert.ok(Math.hypot(target.x-bench.x,target.z-bench.z)>.64);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+10000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  send({type:'local_activity',action:'guestVenueHockey',station:'venue-hockey',confirmedPrice:650});const task=await take('task_started',p=>p.role==='alina');
  assert.equal(task.arrivalGroup,-task.taskId);assert.ok(Math.hypot(files.load().characters.alina.x-target.x,files.load().characters.alina.z-target.z)>.64);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);send({type:'guest_outing_end',contact:'alisa'});const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'cancelled',completed.message);
  await take('snapshot',p=>p.state.guestVisits?.outing?.phase==='leaving');
  assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);assert.equal(files.load().money,100000);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});
