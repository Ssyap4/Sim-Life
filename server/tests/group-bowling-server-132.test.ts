import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applySocialPlan,advanceSocialPlan} from '../../src/shared/socialPlans130';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {guestOutings,advanceGuestOuting,applyGuestOuting,groupBowlingReady,startOutingHockey,finishOutingHockey,outingGroupBowling,outingTeamPool,outingGroupTable,groupBowlingGuestPose,outingSeat,GROUP_BOWLING_SECONDS} from '../../src/shared/guestOutings125';
import {validGuestVisits} from '../../src/shared/guestVisits125';
import {approachFor,stationById} from '../../src/shared/locations';
import {planTask,evaluateTask} from '../tasks';
const command={type:'local_activity',action:'guestVenueBowling',station:'venue-bowling',confirmedPrice:1200,groupBowling:true};
function company(station:'venue-bowling'|'venue-billiards'|'venue-uno'|'venue-jenga'='venue-bowling'){
 let s=initialState();s.clock.minute=900;s.money=100000;
 const p=applySocialPlan(s,'vlad',{type:'social_pub_plan',place:'venue',contacts:['kuzya','yura'],delay:30});assert.ok(p.ok);s=p.state;s.clock=clockAt(s.pubPlan!.startAt);s.world.places.vlad='venue';advanceSocialPlan(s,['vlad']);
 const advance=()=>{s.clock=clockAt(Math.max(...guestOutings(s).map(g=>g.arriveAt))+2);advanceGuestOuting(s,['vlad']);};advance();
 const first=s.guestVisits!.outing!,second=s.guestVisits!.secondOuting!;
 if(second.station===station){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_switch',contact:second.contact});assert.ok(r.ok);s=r.state;}
 else if(first.station!==station){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_move',contact:first.contact,station});assert.ok(r.ok);s=r.state;advance();}
 Object.assign(s.characters.vlad,approachFor(stationById('venue',station)!,'vlad'),{pose:'idle',energy:100});
 for(const o of guestOutings(s))o.endAt=o.arriveAt+90;
 // A real extension is needed if the company has less than 78 minutes left.
 const b=s.guestVisits!.secondOuting!;const a=s.guestVisits!.outing!;if(Math.min(a.endAt,b.endAt)-gameMinutes(s.clock)<=78){a.endAt+=30;a.extensionMinutes=30;b.endAt+=30;b.extensionMinutes=30;}
 assert.ok(validGuestVisits(s.guestVisits));return s;
}
test('group mode is explicit and uses the existing lane resource',()=>{
 const p=planTask(command)!;assert.ok(p);assert.equal(p.durationMs,GROUP_BOWLING_SECONDS*1000);assert.equal(p.resource,'venue:venueBowling');
 assert.equal(planTask({...command,confirmedPrice:1}),null);assert.equal(planTask({...command,action:'guestVenueUno',station:'venue-uno',confirmedPrice:450})?.resource,'venue:venueUno');
 assert.equal(planTask({...command,groupBowling:undefined})?.durationMs,75000);
});
test('group bowling uses three distinct participants and settles once, with one fee and both memories',()=>{
 const s=company();assert.ok(groupBowlingReady(s,'vlad'));assert.equal(groupBowlingReady(s,'alina'),false);assert.ok(startOutingHockey(s,'vlad',42,true));assert.ok(validGuestVisits(s.guestVisits));
 const m=outingGroupBowling(s)!;assert.equal(m.players.length,3);assert.equal(new Set(m.players).size,3);
 assert.equal(startOutingHockey(s,'vlad',43,true),false);
 s.clock=clockAt(gameMinutes(s.clock)+75);const p=planTask(command)!;const old=s.money;
 const r=evaluateTask(s,'vlad',p.command);assert.ok(r.ok);assert.equal(r.state.money,old-1200);
 const names=guestOutings(r.state).map(g=>g.contact);const result=finishOutingHockey(r.state,'vlad',42,true);assert.ok(result);assert.equal(finishOutingHockey(r.state,'vlad',42,true),undefined);
 for(const id of names)assert.equal(r.state.closeContacts!.bonds[id].vlad.memories?.filter(m=>m.detail?.startsWith('Боулинг компанией')).length,1);
 assert.ok(validGuestVisits(r.state.guestVisits));
});
test('leaving second guest cancels group session and does not settle fee',()=>{
 const s=company();assert.ok(startOutingHockey(s,'vlad',42,true));const old=s.money;const r=applyGuestOuting(s,'vlad',{type:'guest_outing_end',contact:s.guestVisits!.secondOuting!.contact});assert.ok(r.ok);assert.equal(r.state.guestVisits!.outing!.venueMatch,undefined);assert.equal(r.state.money,old);
 assert.equal(finishOutingHockey(r.state,'vlad',42,true),undefined);assert.equal(groupBowlingReady(r.state,'vlad'),false);
});

import {pointIsClear} from '../../src/game/navigation';
import {floorFor,placeObstacles} from '../../src/shared/locations';

test('both guests walk to distinct clear bowling slots and return to their meeting positions',()=>{
 const s=company();assert.ok(startOutingHockey(s,'vlad',42,true));const a=s.guestVisits!.outing!,guests=guestOutings(s),start=a.venueMatch!.startedAt;
 for(let t=0;t<=75;t+=.5){const poses=guests.map(g=>groupBowlingGuestPose(s,g,start+t)!);assert.ok(poses.every(p=>p&&pointIsClear(p,placeObstacles('venue'),floorFor('venue'))));if(t>=10&&t<=65)assert.ok(Math.hypot(poses[0].x-poses[1].x,poses[0].z-poses[1].z)>.9);}
 for(const g of guests){const p=groupBowlingGuestPose(s,g,start+75)!;const target=outingSeat(g).approach;assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.03);}
});

import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {openServerFiles} from '../storage';
import {startServer} from '../server';
import type {ServerPacket} from '../../src/shared/protocol';
test('real websocket group session starts on arrival, saves once and reports all three scores',async()=>{
 const s=company();s.autonomy={vlad:'off',alina:'off'};
 const dir=mkdtempSync(join(tmpdir(),'bowling132-')),files=openServerFiles(dir);files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+15000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}throw Error('Missing '+type);
 }
 try{await once(ws,'open');send({type:'auth',role:'vlad',code:files.access.vlad});await take('ready');
  send(command);const task=await take('task_started',p=>p.role==='vlad');assert.equal(task.arrivalGroup,-task.taskId);
  send({type:'pair_arrival',taskId:task.taskId,group:-task.taskId});await take('task_active',p=>p.taskId===task.taskId);
  assert.equal(files.load().money,100000);assert.ok(files.load().guestVisits!.outing!.venueMatch?.groupGuest);
  const completed=await take('task_ended',p=>p.taskId===task.taskId);assert.equal(completed.outcome,'completed',completed.message);assert.match(completed.message,/Влад \d+/);assert.match(completed.message,/Кузя \d+/);assert.match(completed.message,/Юра \d+/);
  const final=files.load();assert.equal(final.money,98800);assert.equal(final.guestVisits!.outing!.venueMatch,undefined);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {makeBowlingCompanyOffer,bowlingCompanyConsent,validBowlingCompanyOffer} from '../../src/shared/bowlingCompanyConsent132';
function fourCompany(station:'venue-bowling'|'venue-billiards'|'venue-uno'|'venue-jenga'='venue-bowling'){const s=company(station);s.world.places.alina='venue';Object.assign(s.characters.alina,approachFor(stationById('venue',station)!,'alina'),{pose:'idle',energy:100,fun:20,social:20});s.autonomy={vlad:'off',alina:'off'};return s;}
test('four-person offer binds both guests, both player sequences and explicit partner consent',()=>{
 const s=fourCompany(),offer=makeBowlingCompanyOffer(s,'vlad',1000);assert.ok(offer&&validBowlingCompanyOffer(offer));
 assert.ok(bowlingCompanyConsent(s,offer,'alina',1000,2000));assert.equal(bowlingCompanyConsent(s,offer,'vlad',1000,2000),false);
 assert.equal(bowlingCompanyConsent(s,offer,'alina',1000,61000),false);
 assert.equal(bowlingCompanyConsent(s,offer,'alina',999,2000),false);
 const stale=structuredClone(s);stale.world.sequence.alina++;assert.equal(bowlingCompanyConsent(stale,offer,'alina',1000,2000),false);
 const moved=structuredClone(s);moved.world.places.alina='home';assert.equal(bowlingCompanyConsent(moved,offer,'alina',1000,2000),false);
});
test('second friend can extend a bowling meeting without swapping stations',()=>{
 const s=company(),o=s.guestVisits!.secondOuting!,old=o.endAt,oldPrimary=s.guestVisits!.outing!.endAt;
 const r=applyGuestOuting(s,'vlad',{type:'guest_outing_extend',contact:o.contact});assert.ok(r.ok);
 assert.equal(r.state.guestVisits!.secondOuting!.endAt,old+30);assert.equal(r.state.guestVisits!.outing!.endAt,oldPrimary);assert.equal(r.state.guestVisits!.secondOuting!.station,o.station);assert.ok(validGuestVisits(r.state.guestVisits));
 assert.equal(applyGuestOuting(s,'alina',{type:'guest_outing_extend',contact:o.contact}).ok,false);
});
test('four-person bowling result credits both residents, only host pays and both guests remember',()=>{
 const s=fourCompany();assert.ok(startOutingHockey(s,'vlad',42,true,'alina'));assert.ok(validGuestVisits(s.guestVisits));assert.equal(outingGroupBowling(s)!.players.length,4);
 s.clock=clockAt(gameMinutes(s.clock)+75);const r=evaluateTask(s,'vlad',planTask(command)!.command);assert.ok(r.ok);
 const result=finishOutingHockey(r.state,'vlad',42,true);assert.match(result??'',/Алина \d+/);assert.equal(r.state.money,98800);assert.equal(r.state.characters.alina.fun,70);assert.equal(r.state.characters.alina.social,25);assert.equal(finishOutingHockey(r.state,'vlad',42,true),undefined);
 for(const g of guestOutings(r.state))for(const role of ['vlad','alina'] as const)assert.ok(r.state.closeContacts!.bonds[g.contact][role].memories?.some(m=>m.detail?.startsWith('Боулинг компанией')));
});
test('two actual clients consent to one four-person game, can cancel and settle once',async()=>{
 const s=fourCompany();Object.assign(s.characters.alina,{x:.44,z:5.35});const dir=mkdtempSync(join(tmpdir(),'bowling4-')),files=openServerFiles(dir);files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const qs={vlad:[] as ServerPacket[],alina:[] as ServerPacket[]},clients={vlad:new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),alina:new WebSocket('ws://127.0.0.1:'+server.port+'/sync')};
 for(const role of ['vlad','alina'] as const)clients[role].on('message',m=>qs[role].push(JSON.parse(m.toString())));
 const send=(role:'vlad'|'alina',v:object)=>clients[role].send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(role:'vlad'|'alina',type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const q=qs[role],end=Date.now()+15000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;const err=q.find(p=>p.type==='error');if(err)throw Error(role+': '+JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}throw Error('Missing '+role+' '+type);
 }
 try{await Promise.all(Object.values(clients).map(ws=>once(ws,'open')));for(const role of ['vlad','alina'] as const){send(role,{type:'auth',role,code:files.access[role]});await take(role,'ready');}
  async function begin(){
   send('vlad',{type:'group_bowling_offer',confirmedPrice:1200});const offer=(await take('alina','snapshot',p=>!!p.state.guestVisits?.bowlingOffer)).state.guestVisits!.bowlingOffer!;
   assert.equal(files.load().money,100000);send('alina',{type:'group_bowling_answer',createdAt:offer.createdAt,accept:true});
   const host=await take('vlad','task_started',p=>p.role==='vlad'),partner=await take('alina','task_started',p=>p.role==='alina');send('vlad',{type:'pair_arrival',taskId:host.taskId,group:-host.taskId});await new Promise(r=>setTimeout(r,150));assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);send('alina',{type:'pair_arrival',taskId:partner.taskId,group:-partner.taskId});await take('vlad','task_active',p=>p.taskId===host.taskId);await take('alina','task_active',p=>p.taskId===partner.taskId);assert.equal(files.load().guestVisits!.outing!.venueMatch!.groupPartner,'alina');assert.equal(outingGroupBowling(files.load())!.players.length,4);return {host,partner};
  }
  const first=await begin();send('alina',{type:'cancel_task',taskId:first.partner.taskId});assert.equal((await take('vlad','task_ended',p=>p.taskId===first.host.taskId)).outcome,'cancelled');assert.equal((await take('alina','task_ended',p=>p.taskId===first.partner.taskId)).outcome,'cancelled');assert.equal(files.load().money,100000);
  for(const q of Object.values(qs))q.length=0;
  const second=await begin();const h=await take('vlad','task_ended',p=>p.taskId===second.host.taskId),a=await take('alina','task_ended',p=>p.taskId===second.partner.taskId);assert.equal(h.outcome,'completed',h.message);assert.equal(a.outcome,'completed',a.message);assert.match(h.message,/Алина \d+/);assert.equal(files.load().money,98800);
 }finally{for(const ws of Object.values(clients))ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('two actual clients consent to doubles pool, can cancel and settle once',async()=>{
 const s=fourCompany('venue-billiards');Object.assign(s.characters.alina,{x:.44,z:5.35});const dir=mkdtempSync(join(tmpdir(),'pool4-')),files=openServerFiles(dir);files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const qs={vlad:[] as ServerPacket[],alina:[] as ServerPacket[]},clients={vlad:new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),alina:new WebSocket('ws://127.0.0.1:'+server.port+'/sync')};
 for(const role of ['vlad','alina'] as const)clients[role].on('message',m=>qs[role].push(JSON.parse(m.toString())));
 const send=(role:'vlad'|'alina',v:object)=>clients[role].send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(role:'vlad'|'alina',type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const q=qs[role],end=Date.now()+15000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;const err=q.find(p=>p.type==='error');if(err)throw Error(role+': '+JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}throw Error('Missing '+role+' '+type);
 }
 try{await Promise.all(Object.values(clients).map(ws=>once(ws,'open')));for(const role of ['vlad','alina'] as const){send(role,{type:'auth',role,code:files.access[role]});await take(role,'ready');}
  async function begin(){
   send('vlad',{type:'group_bowling_offer',confirmedPrice:850});const offer=(await take('alina','snapshot',p=>!!p.state.guestVisits?.bowlingOffer)).state.guestVisits!.bowlingOffer!;
   assert.equal(files.load().money,100000);send('alina',{type:'group_bowling_answer',createdAt:offer.createdAt,accept:true});
   const host=await take('vlad','task_started',p=>p.role==='vlad'),partner=await take('alina','task_started',p=>p.role==='alina');send('vlad',{type:'pair_arrival',taskId:host.taskId,group:-host.taskId});await new Promise(r=>setTimeout(r,150));assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);send('alina',{type:'pair_arrival',taskId:partner.taskId,group:-partner.taskId});await take('vlad','task_active',p=>p.taskId===host.taskId);await take('alina','task_active',p=>p.taskId===partner.taskId);assert.equal(files.load().guestVisits!.outing!.venueMatch!.groupPartner,'alina');assert.equal(outingTeamPool(files.load())!.teams.flat().length,4);return {host,partner};
  }
  const first=await begin();send('alina',{type:'cancel_task',taskId:first.partner.taskId});assert.equal((await take('vlad','task_ended',p=>p.taskId===first.host.taskId)).outcome,'cancelled');assert.equal((await take('alina','task_ended',p=>p.taskId===first.partner.taskId)).outcome,'cancelled');assert.equal(files.load().money,100000);
  for(const q of Object.values(qs))q.length=0;
  const second=await begin();const h=await take('vlad','task_ended',p=>p.taskId===second.host.taskId),a=await take('alina','task_ended',p=>p.taskId===second.partner.taskId);assert.equal(h.outcome,'completed',h.message);assert.equal(a.outcome,'completed',a.message);assert.match(h.message,/Алина/);assert.match(h.message,/Кузя|Юра/);assert.equal(files.load().money,99150);
 }finally{for(const ws of Object.values(clients))ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});


test('team pool requires two residents and confirms the existing table price',()=>{
 const s=fourCompany('venue-billiards'),cmd={...command,action:'guestVenueBilliards',station:'venue-billiards',confirmedPrice:850};
 assert.equal(planTask({...cmd,confirmedPrice:1200}),null);assert.equal(groupBowlingReady(s,'vlad'),false);
 assert.ok(groupBowlingReady(s,'vlad',false,'alina'));const offer=makeBowlingCompanyOffer(s,'vlad',1000);assert.equal(offer?.station,'venue-billiards');
 assert.ok(startOutingHockey(s,'vlad',42,true,'alina'));assert.ok(validGuestVisits(s.guestVisits));assert.equal(outingGroupBowling(s),undefined);
 const pool=outingTeamPool(s)!;assert.ok(pool);const r=evaluateTask(s,'vlad',planTask(cmd)!.command);assert.ok(r.ok);const detail=finishOutingHockey(r.state,'vlad',42,true);assert.ok(detail?.includes('Алина'));assert.equal(r.state.money,99150);assert.equal(r.state.characters.alina.fun,62);
 for(const g of guestOutings(r.state))for(const role of ['vlad','alina'] as const)assert.ok(r.state.closeContacts!.bonds[g.contact][role].memories?.some(m=>m.detail?.startsWith('Командный бильярд')));
});

test('team pool guest routes reach separate unobstructed positions and return',()=>{
 const s=fourCompany('venue-billiards');assert.ok(startOutingHockey(s,'vlad',42,true,'alina'));const a=s.guestVisits!.outing!,guests=guestOutings(s),start=a.venueMatch!.startedAt;
 for(let t=0;t<=75;t+=.5){const poses=guests.map(g=>groupBowlingGuestPose(s,g,start+t)!);assert.ok(poses.every(p=>p&&pointIsClear(p,placeObstacles('venue'),floorFor('venue'))));if(t>=10&&t<=67)assert.ok(Math.hypot(poses[0].x-poses[1].x,poses[0].z-poses[1].z)>.85);}
 for(const g of guests){const p=groupBowlingGuestPose(s,g,start+75)!;const target=outingSeat(g).approach;assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.03);}
 assert.equal(outingTeamPool(s),outingTeamPool(structuredClone(s)));
});

for(const station of ['venue-uno','venue-jenga'] as const){test(station+' group party settles once with 3 and 4 players',()=>{for(const joined of [false,true]){const s=joined?fourCompany(station):company(station);assert.ok(groupBowlingReady(s,'vlad',false,joined?'alina':undefined));const offer=joined?makeBowlingCompanyOffer(s,'vlad',1000):undefined;if(joined)assert.equal(offer?.station,station);assert.ok(startOutingHockey(s,'vlad',42,true,joined?'alina':undefined));assert.ok(validGuestVisits(s.guestVisits));const table=outingGroupTable(s)!;assert.equal(table.players.length,joined?4:3);assert.equal(table,outingGroupTable(structuredClone(s)));s.clock=clockAt(gameMinutes(s.clock)+75);const p=planTask({...command,station,action:station==='venue-uno'?'guestVenueUno':'guestVenueJenga',confirmedPrice:450})!;assert.equal(p.durationMs,150000);const r=evaluateTask(s,'vlad',p.command);assert.ok(r.ok);assert.equal(r.state.money,99550);assert.ok(finishOutingHockey(r.state,'vlad',42,true));assert.equal(finishOutingHockey(r.state,'vlad',42,true),undefined);for(const g of guestOutings(r.state))for(const role of joined?['vlad','alina'] as const:['vlad'] as const)assert.ok(r.state.closeContacts!.bonds[g.contact][role].memories?.some(m=>m.detail?.includes('компанией')));assert.ok(validGuestVisits(r.state.guestVisits));}});}


for(const station of ['venue-uno','venue-jenga'] as const)test('two actual clients can cancel and complete '+station+' once',async()=>{
 const s=fourCompany(station);const dir=mkdtempSync(join(tmpdir(),'table4-')),files=openServerFiles(dir);files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,taskTimeScale:.03,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const qs={vlad:[] as ServerPacket[],alina:[] as ServerPacket[]},clients={vlad:new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),alina:new WebSocket('ws://127.0.0.1:'+server.port+'/sync')};
 for(const role of ['vlad','alina'] as const)clients[role].on('message',m=>qs[role].push(JSON.parse(m.toString())));
 const send=(role:'vlad'|'alina',v:object)=>clients[role].send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(role:'vlad'|'alina',type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const q=qs[role],end=Date.now()+15000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;const err=q.find(p=>p.type==='error');if(err)throw Error(role+': '+JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}throw Error('Missing '+role+' '+type);
 }
 try{await Promise.all(Object.values(clients).map(ws=>once(ws,'open')));for(const role of ['vlad','alina'] as const){send(role,{type:'auth',role,code:files.access[role]});await take(role,'ready');}
  send('vlad',{type:'venue_cup_start',size:4});await take('alina','snapshot',p=>p.state.guestVisits?.venueCup?.players.length===4);assert.equal(files.load().guestVisits!.venueCup!.rounds.length,0);
  async function begin(){
   send('vlad',{type:'group_bowling_offer',confirmedPrice:450});const offer=(await take('alina','snapshot',p=>!!p.state.guestVisits?.bowlingOffer)).state.guestVisits!.bowlingOffer!;
   assert.equal(offer.station,station);assert.equal(files.load().money,100000);send('alina',{type:'group_bowling_answer',createdAt:offer.createdAt,accept:true});
   const host=await take('vlad','task_started',p=>p.role==='vlad'),partner=await take('alina','task_started',p=>p.role==='alina');send('vlad',{type:'pair_arrival',taskId:host.taskId,group:-host.taskId});await new Promise(r=>setTimeout(r,150));assert.equal(files.load().guestVisits!.outing!.venueMatch,undefined);send('alina',{type:'pair_arrival',taskId:partner.taskId,group:-partner.taskId});await take('vlad','task_active',p=>p.taskId===host.taskId);await take('alina','task_active',p=>p.taskId===partner.taskId);assert.equal(files.load().guestVisits!.outing!.venueMatch!.groupPartner,'alina');assert.equal(outingGroupTable(files.load())!.players.length,4);return {host,partner};
  }
  const first=await begin();send('alina',{type:'cancel_task',taskId:first.partner.taskId});assert.equal((await take('vlad','task_ended',p=>p.taskId===first.host.taskId)).outcome,'cancelled');assert.equal((await take('alina','task_ended',p=>p.taskId===first.partner.taskId)).outcome,'cancelled');assert.equal(files.load().money,100000);assert.equal(files.load().guestVisits!.venueCup!.rounds.length,0);
  for(const q of Object.values(qs))q.length=0;
  const second=await begin();const h=await take('vlad','task_ended',p=>p.taskId===second.host.taskId),a=await take('alina','task_ended',p=>p.taskId===second.partner.taskId);assert.equal(h.outcome,'completed',h.message);assert.equal(a.outcome,'completed',a.message);assert.match(h.message,/компанией/);const final=files.load();assert.equal(final.money,99550);assert.equal(final.guestVisits!.venueCup!.rounds.length,1);assert.equal(final.guestVisits!.venueCup!.rounds[0].game,station);assert.equal(final.guestVisits!.outing!.venueMatch,undefined);for(const g of guestOutings(final))for(const role of ['vlad','alina'] as const)assert.equal(final.closeContacts!.bonds[g.contact][role].memories?.filter(m=>m.detail?.includes('компанией')).length,1);assert.ok(validGuestVisits(final.guestVisits));
 }finally{for(const ws of Object.values(clients))ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {applyVenueCup,cupComplete,cupStandings,validVenueCup,recordCupRound} from '../../src/shared/venueCup132';
import {makeGroupBowling} from '../../src/shared/groupBowling132';
import {makeTeamPool} from '../../src/shared/teamPool132';
import {makeGroupUno,makeGroupJenga} from '../../src/shared/groupTable132';
test('company cup persists across meetings, counts completed real matches once and handles tied ranks',()=>{
 const s=fourCompany();const old=s.money;assert.ok(applyVenueCup(s,'vlad',{type:'venue_cup_start',size:4}).ok);const cup=s.guestVisits!.venueCup!,p=cup.players;
 assert.ok(validVenueCup(cup));assert.equal(s.money,old);assert.equal(applyVenueCup(s,'alina',{type:'venue_cup_cancel'}).ok,false);
 assert.equal(applyVenueCup(s,'vlad',{type:'venue_cup_start',size:3}).ok,false);
 assert.ok(startOutingHockey(s,'vlad',42,true,'alina'));finishOutingHockey(s,'vlad',42,false);assert.equal(cup.rounds.length,0);
 assert.ok(startOutingHockey(s,'vlad',43,true,'alina'));const result=finishOutingHockey(s,'vlad',43,true);assert.ok(result?.includes('Кубок · 1/4'));assert.equal(cup.rounds.length,1);
 assert.equal(recordCupRound(s,'vlad','venue-bowling',makeGroupBowling(p,7)),undefined);
 assert.equal(recordCupRound(s,'vlad','venue-uno',makeGroupUno(['vlad','alina','guest:vanya','guest:yura'],7)),undefined);
 delete s.guestVisits!.outing;delete s.guestVisits!.secondOuting;const restored=structuredClone(s);assert.ok(validGuestVisits(restored.guestVisits));
 assert.ok(recordCupRound(restored,'vlad','venue-uno',makeGroupUno(p,17)));const j=makeGroupJenga(p,17);assert.ok(recordCupRound(restored,'vlad','venue-jenga',j));const jr=restored.guestVisits!.venueCup!.rounds[2];assert.ok(p.every((id,i)=>jr.points[i]===(id===j.collapsed?1:4)));
 const pool=makeTeamPool(p,42);pool.score=[3,3];pool.winner=null;assert.match(recordCupRound(restored,'vlad','venue-billiards',pool)??'',/Кубок компании/);const final=restored.guestVisits!.venueCup!;assert.ok(cupComplete(final));assert.deepEqual(final.rounds[3].points,[4,4,4,4]);assert.ok(validGuestVisits(restored.guestVisits));assert.equal(restored.money,old);assert.equal(recordCupRound(restored,'vlad','venue-uno',makeGroupUno(p,99)),undefined);
 const rows=cupStandings(final);assert.ok(rows.every((r,i)=>i===0||rows[i-1].points>=r.points));for(const id of ['kuzya','yura'] as const)for(const role of ['vlad','alina'] as const)assert.equal(restored.closeContacts!.bonds[id][role].memories?.filter(m=>m.detail?.startsWith('Кубок компании')).length,1);
 const invalid=structuredClone(final);invalid.rounds[1].game=invalid.rounds[0].game;assert.equal(validVenueCup(invalid),false);
});
test('three-person cup has no pool round and can be cancelled without fees',()=>{const s=company();assert.ok(applyVenueCup(s,'vlad',{type:'venue_cup_start',size:3}).ok);const c=s.guestVisits!.venueCup!;assert.equal(c.players.length,3);assert.ok(validVenueCup(c));assert.ok(applyVenueCup(s,'vlad',{type:'venue_cup_cancel'}).ok);assert.equal(s.guestVisits!.venueCup,undefined);assert.equal(s.money,100000);});
