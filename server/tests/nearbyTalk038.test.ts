import {teaBreakCommand} from '../../src/shared/recipeAvailability';
import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import { initialState,type ServerPacket } from '../../src/shared/protocol';
import { nearbyTalkDenial,seatedTalkPoint } from '../../src/shared/nearbyTalk';
import { NEARBY_TALK_TOPICS } from '../../src/shared/socialLife';
import { gameMinutes } from '../../src/shared/life';
import { homeSeat } from '../../src/shared/home';
import { createHomeSessions } from '../homeSessions';
import { planTask,evaluateTask } from '../tasks';

const residents=['vlad','alina'] as const;
function fixture(){
 const s=initialState();
 for(const r of residents){Object.assign(s.characters[r],{x:r==='vlad'?0:1,z:0,pose:'sit',social:40,mood:50,energy:90,bladder:90});}
 return s;
}
test('nearby dialogue excludes separation, solid walls and sleeping residents',()=>{
 const s=fixture();
 assert.equal(nearbyTalkDenial(s,'vlad',s.characters),undefined);
 s.characters.alina.x=6;assert.ok(nearbyTalkDenial(s,'vlad',s.characters));
 Object.assign(s.characters.vlad,{x:-5,z:1.6});Object.assign(s.characters.alina,{x:-4,z:1.6});
 assert.ok(nearbyTalkDenial(s,'vlad',s.characters));
 s.world.places.alina='park';assert.ok(nearbyTalkDenial(s,'vlad',s.characters));
 s.world.places.alina='home';Object.assign(s.characters.vlad,{x:0,z:0});Object.assign(s.characters.alina,{x:1,z:0,pose:'sleep'});
 assert.ok(nearbyTalkDenial(s,'vlad',s.characters));
 assert.ok(NEARBY_TALK_TOPICS.length>=15);
 assert.ok(NEARBY_TALK_TOPICS.some(t=>t.group==='romance'));
 assert.ok(NEARBY_TALK_TOPICS.every(t=>t.seconds>=20&&t.seconds<=60));
});
function rig(state=fixture()){
 let clock=1000,id=0,prepares=0;
 const packets:ServerPacket[]=[];
 const timers=new Map<ReturnType<typeof setTimeout>,{at:number;cb:()=>void}>();
 const sockets={vlad:{readyState:WebSocket.OPEN} as WebSocket,alina:{readyState:WebSocket.OPEN} as WebSocket};
 const s=createHomeSessions({state:()=>state,save:next=>{state=next;},all:p=>packets.push(p),send:(_,p)=>packets.push(p),
  socket:r=>sockets[r],busy:()=>false,prepare:()=>{prepares++;},nextId:()=>++id,timeScale:1,
  gameTime:()=>gameMinutes(state.clock),now:()=>clock,resourceBusy:()=>false,
  conversationPosition:r=>seatedTalkPoint(state,r),
  schedule:(cb,ms)=>{const handle=++id as unknown as ReturnType<typeof setTimeout>;timers.set(handle,{at:clock+ms,cb});return handle;},
  clearTimer:h=>{timers.delete(h);}
 });
 function advance(ms:number){const end=clock+ms;while(true){const next=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);clock=next[1].at;next[1].cb();}clock=end;}
 function propose(){s.social('vlad',sockets.vlad,{type:'social_propose',action:'nearTalk:day'});const p=packets.filter((p):p is Extract<ServerPacket,{type:'social_pending'}>=>p.type==='social_pending').at(-1);assert.ok(p);return p.offer.id;}
 function reply(inviteId:number,choice:number|null){s.social('alina',sockets.alina,{type:'social_reply',inviteId,choice});}
 return {s,sockets,packets,advance,propose,reply,state:()=>state,prepares:()=>prepares};
}
test('accepted talk starts independently, awards only on completion, and never changes poses or inventory',()=>{
 const r=rig();try{
  const before=structuredClone(r.state());r.reply(r.propose(),0);
  assert.equal(r.prepares(),0);
  assert.ok(r.packets.some(p=>p.type==='conversation'&&p.remainingMs>0));
  assert.ok(!r.packets.some(p=>p.type==='task_started'));
  assert.deepEqual(r.state(),before);
  r.advance(31_000);
  assert.equal(r.state().relationship.recent.at(-1)?.action,'nearTalk:day');
  assert.ok(r.state().characters.vlad.social>before.characters.vlad.social);
  assert.equal(r.state().money,before.money);assert.deepEqual(r.state().pantry,before.pantry);
  for(const id of residents)for(const key of ['x','z','pose'] as const)assert.equal(r.state().characters[id][key],before.characters[id][key]);
  assert.ok(r.packets.some(p=>p.type==='conversation'&&p.remainingMs===0));
 }finally{r.s.dispose();}
});
test('declined or interrupted conversation never earns relationship effects',()=>{
 const r=rig();try{
  const before=structuredClone(r.state());r.reply(r.propose(),null);r.advance(1000);
  assert.deepEqual(r.state(),before);r.reply(r.propose(),0);
  r.state().characters.alina.x=8;r.s.recheckAccess();r.advance(50_000);
  assert.equal(r.state().relationship.recent.length,0);assert.equal(r.state().characters.vlad.social,before.characters.vlad.social);
  assert.ok(r.packets.some(p=>p.type==='conversation'&&p.remainingMs===0));
 }finally{r.s.dispose();}
});
test('a real seated home session stays running when a nearby conversation is accepted',()=>{
 const r=rig();try{
  const seat=homeSeat('sofa','vlad').approach;
  Object.assign(r.state().characters.vlad,seat,{pose:'idle'});
  Object.assign(r.state().characters.alina,{x:seat.x+.5,z:seat.z,pose:'idle'});
  const plan=planTask({type:'act',actionId:'sofaRest'});assert.ok(plan);
  const task=r.s.start(['vlad'],{...plan,durationMs:80_000},r.sockets.vlad);
  assert.ok(task);r.advance(5000);assert.ok(r.s.busy('vlad'));
  const invite=r.propose();r.reply(invite,0);
  assert.ok(r.packets.some(p=>p.type==='conversation'&&p.remainingMs>0));
  assert.ok(r.s.busy('vlad'));assert.equal(r.prepares(),1);
  r.advance(31_000);assert.ok(r.s.busy('vlad'));
  assert.ok(!r.packets.some(p=>p.type==='task_ended'));
  assert.equal(r.state().relationship.recent.at(-1)?.action,'nearTalk:day');
 }finally{r.s.dispose();}
});
test('automatic conversation obeys opt-in, mode cancellation, cooldown and never earns wish points',()=>{
 const r=rig();try{
  assert.equal(r.s.autoConversation('vlad'),false);
  r.state().autonomy={vlad:'full',alina:'full'};
  for(const role of residents)Object.assign(r.state().characters[role],{hunger:90,energy:90,bladder:90,hygiene:90});
  const before=structuredClone(r.state());
  assert.equal(r.s.autoConversation('vlad'),true);assert.equal(r.prepares(),0);
  r.state().autonomy.alina='needs';r.s.recheckAccess();r.advance(41000);
  assert.equal(r.state().relationship.recent.length,0);
  r.state().autonomy.alina='full';assert.equal(r.s.autoConversation('vlad'),false);
  r.advance(20000);assert.equal(r.s.autoConversation('vlad'),true);r.advance(41000);
  assert.ok(r.state().relationship.recent.length===1);
  assert.deepEqual(r.state().happiness,before.happiness);assert.equal(r.state().money,before.money);assert.deepEqual(r.state().pantry,before.pantry);
  assert.equal(r.s.autoConversation('vlad'),false);
 }finally{r.s.dispose();}
});
test('opposite dining chairs use actual sitting positions, not walking approaches',()=>{
 const s=fixture();
 for(const role of residents)Object.assign(s.characters[role],homeSeat('table',role).approach,{pose:'sit'});
 assert.ok(nearbyTalkDenial(s,'vlad',s.characters));
 const positions={vlad:seatedTalkPoint(s,'vlad'),alina:seatedTalkPoint(s,'alina')};
 assert.equal(nearbyTalkDenial(s,'vlad',positions),undefined);
 s.characters.alina.pose='sleep';
 assert.ok(nearbyTalkDenial(s,'vlad',positions));
});

test('legacy tea action uses a real portion and refuses empty stock',()=>{
 const s=initialState();s.pantry.tea=1;s.characters.vlad.fun=20;
 const command=teaBreakCommand(s,'vlad');assert.ok(command);
 const plan=planTask({type:'act',actionId:'kitchenTea'});assert.deepEqual(plan?.command,command);
 const r=evaluateTask(s,'vlad',command);assert.ok(r.ok);
 assert.equal(r.state.pantry.tea,0);assert.equal(r.state.meals.blackTeaCup,s.meals.blackTeaCup);
 assert.equal(r.state.dirtyDishes.table,s.dirtyDishes.table+1);
 assert.ok(r.state.characters.vlad.fun>20);
 assert.equal(teaBreakCommand(r.state,'vlad'),undefined);
 assert.equal(evaluateTask(r.state,'vlad',command).ok,false);
 s.furnishing.soldFixtures=['table'];assert.equal(teaBreakCommand(s,'vlad')?.drinkSeat,'yardTable');
});

import {applyWorld} from '../locations';
import {coffeehouseResidentSeat} from '../../src/shared/coffeehouseService136';
import {pubResidentSeat} from '../../src/shared/pubService129';
import {clockAt} from '../../src/shared/life';
for(const venue of ['coffeehouse','pub'] as const)test(venue+' nearby talk uses actual seats and preserves active drinks and purchases',()=>{
 let s=fixture();s.clock.minute=900;s.money=100000;
 const coffee=venue==='coffeehouse',table=coffee?'coffeehouse-company':'pub-pair-left';
 const send=(role:typeof residents[number],c:Record<string,unknown>)=>{const r=applyWorld(s,role,{...c,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
 for(const role of residents){s.world.places[role]=venue;Object.assign(s.characters[role],coffee?coffeehouseResidentSeat('coffeehouse-company',role).approach:pubResidentSeat('pub-pair-left',role).approach,{pose:'idle'});send(role,{type:venue+'_sit',table});}
 assert.ok(nearbyTalkDenial(s,'vlad',s.characters));
 assert.equal(nearbyTalkDenial(s,'vlad',{vlad:seatedTalkPoint(s,'vlad'),alina:seatedTalkPoint(s,'alina')}),undefined);
 send('vlad',{type:venue+'_order',item:coffee?'cappuccino':'zero',confirmedPrice:coffee?260:350});
 const order=(coffee?s.coffeehouse:s.pub)!.seats.vlad!.orders[0];
 s.clock=clockAt(order.readyAt);send('vlad',{type:venue+'_consume',id:order.id});
 const r=rig(s);try{
 const before=structuredClone(r.state());r.reply(r.propose(),0);
 assert.equal(r.prepares(),0);assert.ok(r.packets.some(p=>p.type==='conversation'&&p.remainingMs>0));
 assert.deepEqual(r.state(),before);r.advance(31000);
 const after=r.state();assert.equal(after.relationship.recent.at(-1)?.action,'nearTalk:day');
 assert.deepEqual(after.coffeehouse,before.coffeehouse);assert.deepEqual(after.pub,before.pub);assert.equal(after.money,before.money);
 for(const role of residents)for(const key of ['x','z','pose'] as const)assert.equal(after.characters[role][key],before.characters[role][key]);
 }finally{r.s.dispose();}
});
