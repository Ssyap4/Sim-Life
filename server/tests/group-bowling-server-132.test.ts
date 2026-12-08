import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applySocialPlan,advanceSocialPlan} from '../../src/shared/socialPlans130';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {guestOutings,advanceGuestOuting,applyGuestOuting,groupBowlingReady,startOutingHockey,finishOutingHockey,outingGroupBowling,groupBowlingGuestPose,outingSeat,GROUP_BOWLING_SECONDS} from '../../src/shared/guestOutings125';
import {validGuestVisits} from '../../src/shared/guestVisits125';
import {approachFor,stationById} from '../../src/shared/locations';
import {planTask,evaluateTask} from '../tasks';
const command={type:'local_activity',action:'guestVenueBowling',station:'venue-bowling',confirmedPrice:1200,groupBowling:true};
function company(){
 let s=initialState();s.clock.minute=900;s.money=100000;
 const p=applySocialPlan(s,'vlad',{type:'social_pub_plan',place:'venue',contacts:['kuzya','yura'],delay:30});assert.ok(p.ok);s=p.state;s.clock=clockAt(s.pubPlan!.startAt);s.world.places.vlad='venue';advanceSocialPlan(s,['vlad']);
 const advance=()=>{s.clock=clockAt(Math.max(...guestOutings(s).map(g=>g.arriveAt))+2);advanceGuestOuting(s,['vlad']);};advance();
 const first=s.guestVisits!.outing!,second=s.guestVisits!.secondOuting!;
 if(second.station==='venue-bowling'){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_switch',contact:second.contact});assert.ok(r.ok);s=r.state;}
 else if(first.station!=='venue-bowling'){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_move',contact:first.contact,station:'venue-bowling'});assert.ok(r.ok);s=r.state;advance();}
 Object.assign(s.characters.vlad,approachFor(stationById('venue','venue-bowling')!,'vlad'),{pose:'idle',energy:100});
 for(const o of guestOutings(s))o.endAt=o.arriveAt+90;
 // A real extension is needed if the company has less than 78 minutes left.
 const b=s.guestVisits!.secondOuting!;const a=s.guestVisits!.outing!;if(Math.min(a.endAt,b.endAt)-gameMinutes(s.clock)<=78){a.endAt+=30;a.extensionMinutes=30;b.endAt+=30;b.extensionMinutes=30;}
 assert.ok(validGuestVisits(s.guestVisits));return s;
}
test('group mode is explicit and uses the existing lane resource',()=>{
 const p=planTask(command)!;assert.ok(p);assert.equal(p.durationMs,GROUP_BOWLING_SECONDS*1000);assert.equal(p.resource,'venue:venueBowling');
 assert.equal(planTask({...command,confirmedPrice:1}),null);assert.equal(planTask({...command,action:'guestVenueUno',station:'venue-uno',confirmedPrice:450}),null);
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
