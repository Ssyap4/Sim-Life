import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {initialState,type ServerPacket} from '../../src/shared/protocol';
import {applyGuestVisit,advanceGuestVisits} from '../../src/shared/guestVisits125';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {homeSeat} from '../../src/shared/home';
import {createHomeSessions,usesHomeSession} from '../homeSessions';
import {planTask,evaluateTask} from '../tasks';

test('greeting is a routed home session with an authenticated arrival gate and one completion reward',()=>{
 for(const [role,id] of [['vlad','kuzya'],['alina','alisa']] as const){
  let state=initialState(),now=0,seq=0;state.clock.minute=600;
  const invited=applyGuestVisit(state,role,{type:'guest_invite',contact:id});assert.ok(invited.ok);state=invited.state;state.clock=clockAt(state.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(state,[role]);Object.assign(state.characters[role],homeSeat('pergola',role).approach);
  const sockets={vlad:{readyState:WebSocket.OPEN} as WebSocket,alina:{readyState:WebSocket.OPEN} as WebSocket};
  const packets:ServerPacket[]=[],timers=new Map<ReturnType<typeof setTimeout>,{at:number;cb:()=>void}>();
  const sessions=createHomeSessions({state:()=>state,save:s=>{state=s;},all:p=>packets.push(p),send:(_,p)=>packets.push(p),socket:r=>sockets[r],busy:()=>false,prepare:()=>{},nextId:()=>++seq,timeScale:1,gameTime:()=>gameMinutes(state.clock),now:()=>now,resourceBusy:()=>false,schedule:(cb,ms)=>{const h=++seq as unknown as ReturnType<typeof setTimeout>;timers.set(h,{at:now+ms,cb});return h;},clearTimer:h=>{timers.delete(h);}});
  const advance=(ms:number)=>{const end=now+ms;while(true){const next=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);now=next[1].at;next[1].cb();}now=end;};
  const plan=planTask({type:'guest_greet',contact:id})!;
  const before=structuredClone(state),other=role==='vlad'?'alina':'vlad';
  try{
   assert.ok(usesHomeSession(plan.command));assert.equal(evaluateTask(state,role,plan.command).ok,false);
   assert.equal(sessions.start([other],plan,sockets[other]),undefined);
   assert.ok(sessions.start([role],plan,sockets[role]));
   const p=[...packets].reverse().find(p=>p.type==='task_started');assert.ok(p?.type==='task_started'&&p.home?.greeting&&p.arrivalGroup!==undefined);
   assert.equal(state.guestVisits!.items[0].greeting,undefined);assert.deepEqual(state.closeContacts,before.closeContacts);
   sessions.confirmArrival(role,sockets[other],p.taskId,p.arrivalGroup);assert.equal(state.guestVisits!.items[0].greeting,undefined);
   sessions.confirmArrival(role,sockets[role],p.taskId,p.arrivalGroup);
   const g:import('../../src/shared/guestGreeting128').GuestGreetingRun|undefined=structuredClone(state.guestVisits!.items[0]).greeting;assert.ok(g);assert.equal(g.taskId,p.taskId);
   assert.ok(packets.some(p=>p.type==='task_active'));assert.deepEqual(state.closeContacts,before.closeContacts);
   state.clock=clockAt(g.endAt);advanceGuestVisits(state,[role]);
   advance(p.durationMs+10);
   assert.equal(state.guestVisits!.items[0].greeted,true);assert.equal(state.guestVisits!.items[0].greeting,undefined);
   assert.equal(state.closeContacts!.bonds[id][role].closeness,Math.min(100,before.closeContacts!.bonds[id][role].closeness+2));
   assert.ok(packets.some(p=>p.type==='task_ended'&&p.outcome==='completed'));
   assert.equal(sessions.start([role],plan,sockets[role]),undefined);
   assert.deepEqual(state.relationship,before.relationship);assert.equal(state.money,before.money);
  }finally{sessions.dispose();}
 }
});
