import {approachFor,stationById} from '../../src/shared/locations';
import assert from 'node:assert/strict';
import test from 'node:test';
import WebSocket from 'ws';
import {initialState,type ServerPacket} from '../../src/shared/protocol';
import {homeSeat,HOME_FLOOR,HOME_YARD} from '../../src/shared/home';
import {gameMinutes} from '../../src/shared/life';
import {furnitureUseLocation} from '../../src/shared/furnitureUse';
import {createHomeSessions} from '../homeSessions';
import {planTask,evaluateTask} from '../tasks';
import {bedPose} from '../../src/shared/bedSleep';
import {points} from '../../src/shared/protocol';

function rig(fixed=false){
 let state=initialState(),now=1000,id=0;
 const packets:ServerPacket[]=[];
 const timers=new Map<ReturnType<typeof setTimeout>,{at:number;cb:()=>void}>();
 const sockets={vlad:{readyState:WebSocket.OPEN} as WebSocket,alina:{readyState:WebSocket.OPEN} as WebSocket};
 if(!fixed)state.furnishing.placed=[{id:1,sku:'oasis-terrace',finish:'sage',x:9.5,z:10.2,rotation:2}];state.furnishing.nextId=2;
 for(const role of ['vlad','alina'] as const){
  const route=fixed?null:furnitureUseLocation(state,role,1,'terraceRest')!.route;
  Object.assign(state.characters[role],route?(route.path.at(-1)??route.from):homeSeat('yardTable',role).approach,{energy:40,fun:20,mood:20,comfort:20,social:20});
 }
 const s=createHomeSessions({state:()=>state,save:next=>{state=next;},all:p=>packets.push(p),send:(_,p)=>packets.push(p),socket:r=>sockets[r],busy:()=>false,prepare:()=>{},nextId:()=>++id,timeScale:1,gameTime:()=>gameMinutes(state.clock),now:()=>now,resourceBusy:()=>false,conversationPosition:r=>state.characters[r],
 schedule:(cb,ms)=>{const h=++id as unknown as ReturnType<typeof setTimeout>;timers.set(h,{at:now+ms,cb});return h;},clearTimer:h=>{timers.delete(h);}});
 const advance=(ms:number)=>{const end=now+ms;while(true){const next=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);now=next[1].at;next[1].cb();}now=end;};
 const invite=(action:string,item?:string)=>{s.social('vlad',sockets.vlad,{type:'social_propose',action,item});const p=[...packets].reverse().find(p=>p.type==='social_pending');assert.ok(p?.type==='social_pending');s.social('alina',sockets.alina,{type:'social_reply',inviteId:p.offer.id,choice:0});if(action==='nearTalk:day'||action==='nearTalk:plans'){const second=[...packets].reverse().find(p=>p.type==='social_pending');assert.ok(second?.type==='social_pending'&&second.offer.coupleRound===2&&second.offer.id!==p.offer.id);s.social('vlad',sockets.vlad,{type:'social_reply',inviteId:second.offer.id,choice:0});}};
 const started=(r:'vlad'|'alina')=>{const p=[...packets].reverse().find(p=>p.type==='task_started'&&p.role===r);assert.ok(p?.type==='task_started');return p.taskId;};
 const finish=(r:'vlad'|'alina')=>s.social(r,sockets[r],{type:'social_finish',taskId:started(r)});
 return {s,sockets,packets,advance,invite,finish,started,state:()=>state};
}
test('solo terrace never times out, early voluntary exit earns proportional reward',()=>{
 const r=rig();try{
  const cmd={type:'furniture_use' as const,furnitureId:1,action:'terraceRest' as const};
  assert.ok(r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));r.advance(15_000);
  const earned=r.state().characters.vlad.comfort;assert.ok(earned>20&&earned<50);
  r.finish('vlad');assert.equal(r.s.busy('vlad'),false);
  assert.ok(r.state().characters.vlad.comfort>20&&r.state().characters.vlad.comfort<50);
  assert.equal(r.state().characters.vlad.pose,'idle');
  assert.ok(r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));r.advance(600_000);
  assert.ok(r.s.busy('vlad'));
  const before=r.state().characters.vlad.comfort;r.finish('vlad');
  assert.ok(Math.abs(r.state().characters.vlad.comfort-before)<1e-8);
  r.finish('vlad');assert.ok(Math.abs(r.state().characters.vlad.comfort-before)<1e-8);
 }finally{r.s.dispose();}
});
test('paired terrace stays seated through multiple conversations, permits independent departure',()=>{
 const r=rig();try{
  r.invite('leisureTogether','1');r.advance(2000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  for(const action of ['nearTalk:day','nearTalk:plans']){
   r.invite(action);assert.ok(r.packets.some(p=>p.type==='conversation'&&p.remainingMs>0));
   r.advance(45_000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  }
  r.advance(600_000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:plans'));
  const money=r.state().money;r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.state().world.places.vlad='park';r.s.recheckAccess();assert.ok(r.s.busy('alina'));
  r.finish('alina');assert.ok(!r.s.busy('alina'));assert.equal(r.state().money,money);
  assert.equal(r.state().characters.alina.pose,'idle');
 }finally{r.s.dispose();}
});
test('moving an occupied terrace releases both participants without granting rewards',()=>{
 const r=rig();try{
  r.invite('leisureTogether','1');r.advance(60_000);assert.ok(r.s.busy('vlad'));
  const before=r.state().characters.vlad.comfort;
  r.s.interruptLayout(undefined,1,undefined);
  assert.ok(!r.s.busy('vlad')&&!r.s.busy('alina'));
  assert.equal(r.state().characters.vlad.comfort,before);
 }finally{r.s.dispose();}
});
test('built-in lounge is free and permits independent solo or shared unlimited rest',()=>{
 const r=rig(true);try{
  assert.equal(r.state().furnishing.placed.length,0);
  assert.equal(HOME_FLOOR.maxZ,16.7);assert.equal(HOME_YARD.gate.z,17.06);
  const money=r.state().money;
  assert.ok(r.s.start(['vlad'],planTask({type:'act',actionId:'yardLounge'})!,r.sockets.vlad));
  r.advance(10_000);assert.ok(r.state().characters.vlad.comfort>20&&r.state().characters.vlad.comfort<50);
  r.advance(600000);assert.ok(r.s.busy('vlad'));assert.ok(Math.abs(r.state().characters.vlad.comfort-50)<1e-8);r.finish('vlad');assert.ok(Math.abs(r.state().characters.vlad.comfort-50)<1e-8);assert.ok(!r.s.busy('vlad'));assert.equal(r.state().characters.vlad.pose,'idle');
  r.invite('yardRest');r.advance(600000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.invite('nearTalk:day');r.advance(45000);assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.s.recheckAccess();assert.ok(r.s.busy('alina'));
  r.finish('alina');assert.ok(!r.s.busy('alina'));assert.equal(r.state().money,money);
 }finally{r.s.dispose();}
});

test('pergola has two independent routed seats, unlimited rest and safe individual exit',()=>{
 const r=rig(true);try{
  const cmd={type:'act' as const,actionId:'pergolaRest' as const};
  const money=r.state().money;
  for(const role of ['vlad','alina'] as const){
   assert.ok(r.s.start([role],planTask(cmd)!,r.sockets[role]));
   const p=[...r.packets].reverse().find(p=>p.type==='task_started'&&p.role===role);
   assert.ok(p?.type==='task_started'&&p.home?.station==='pergola');
   assert.deepEqual(p.home.route.path.at(-1),homeSeat('pergola',role).approach);
  }
  r.advance(600000);
  assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.s.recheckAccess();assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.finish('alina');assert.ok(!r.s.busy('alina'));
  assert.equal(r.state().money,money);
 }finally{r.s.dispose();}
});
test('paired pergola reserves distinct seats, permits seated conversation and independent exit',()=>{
 const r=rig(true);try{
  const money=r.state().money;
  r.invite('pergolaTogether');
  for(const role of ['vlad','alina'] as const){
    const p=[...r.packets].reverse().find(p=>p.type==='task_started'&&p.role===role);
    assert.ok(p?.type==='task_started'&&p.home?.station==='pergola'&&p.home.pair?.seat==='pergola');
    assert.deepEqual(p.home.route.path.at(-1),homeSeat('pergola',role).approach);
  }
  r.advance(600000);
  assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.invite('nearTalk:day');r.advance(45000);
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.s.recheckAccess();assert.ok(r.s.busy('alina'));
  r.finish('alina');assert.ok(!r.s.busy('alina'));
  assert.ok(r.state().relationship.recent.some(e=>e.action==='pergolaTogether'));
  assert.equal(r.state().money,money);
 }finally{r.s.dispose();}
});
test('optional hookah grants bounded recreational rest, preserves energy and permits independent exit',()=>{
 const r=rig(true);try{
  const before=structuredClone(r.state().characters),money=r.state().money;
  assert.ok(r.s.start(['vlad'],planTask({type:'act',actionId:'yardHookahSolo'})!,r.sockets.vlad));
  r.advance(15_000);assert.ok(r.state().characters.vlad.fun>before.vlad.fun&&r.state().characters.vlad.fun<before.vlad.fun+15);
  r.advance(600000);assert.ok(r.s.busy('vlad'));r.finish('vlad');
  for(const [key,value] of Object.entries({fun:15,comfort:15,mood:8,energy:0}))assert.ok(Math.abs(r.state().characters.vlad[key as 'fun']-before.vlad[key as 'fun']-value)<1e-8);
  r.invite('yardHookah');r.advance(3000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.invite('nearTalk:day');r.advance(600000);assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  const afterTalk=structuredClone(r.state().characters);r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.finish('alina');for(const role of ['vlad','alina'] as const)for(const key of ['fun','energy','comfort','mood'] as const)assert.ok(Math.abs(r.state().characters[role][key]-afterTalk[role][key])<1e-8);
  assert.equal(r.state().money,money);
 }finally{r.s.dispose();}
});

test('weekend hookah step is credited by actual paired rest, not solo or premature exit',()=>{
 const r=rig(true);try{
  r.state().weekends={version:1,plan:{version:1,author:'vlad',preset:'custom',items:['hookah'],done:[],approved:['vlad','alina'],finishVotes:[],createdAt:gameMinutes(r.state().clock)}};
  assert.ok(r.s.start(['vlad'],planTask({type:'act',actionId:'yardHookahSolo'})!,r.sockets.vlad));
  r.advance(600000);r.finish('vlad');assert.deepEqual(r.state().weekends?.plan?.done,[]);
  r.invite('yardHookah');r.advance(3000);r.finish('vlad');r.finish('alina');assert.deepEqual(r.state().weekends?.plan?.done,[]);
  r.invite('yardHookah');r.advance(600000);r.finish('vlad');assert.deepEqual(r.state().weekends?.plan?.done,['hookah']);r.finish('alina');
 }finally{r.s.dispose();}
});

test('short departure preserves only elapsed reward and never pays again',()=>{
 const r=rig(true);try{
  assert.ok(r.s.start(['vlad'],planTask({type:'act',actionId:'yardLounge'})!,r.sockets.vlad));
  r.advance(7500);r.finish('vlad');const paid=r.state().characters.vlad.comfort;
  assert.ok(paid>23&&paid<26);r.advance(600000);assert.equal(r.state().characters.vlad.comfort,paid);
 }finally{r.s.dispose();}
});

test('manual table rest stays seated for conversations and pays the existing reward only once',()=>{
 const r=rig(true);try{
  const cmd={type:'act' as const,actionId:'tableRest' as const};
  for(const role of ['vlad','alina'] as const)Object.assign(r.state().characters[role],homeSeat('table',role).approach);
  assert.ok(r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));
  assert.ok(r.s.start(['alina'],planTask(cmd)!,r.sockets.alina));
  r.advance(10000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.invite('nearTalk:day');r.advance(600000);
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  const paid=r.state().characters.vlad.comfort;assert.ok(Math.abs(paid-25)<1e-8);
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  assert.equal(r.state().characters.vlad.comfort,paid);
  r.finish('alina');
 }finally{r.s.dispose();}
});

test('manual sofa rest keeps both residents seated and never grants endless bonuses',()=>{
 const r=rig(true);try{
  const cmd={type:'act' as const,actionId:'sofaRest' as const};
  for(const role of ['vlad','alina'] as const)Object.assign(r.state().characters[role],homeSeat('sofa',role).approach);
  for(const role of ['vlad','alina'] as const)assert.ok(r.s.start([role],planTask(cmd)!,r.sockets[role]));
  r.advance(10000);r.invite('nearTalk:day');r.advance(600000);
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  const paid=r.state().characters.vlad.comfort;assert.ok(Math.abs(paid-32)<1e-8);
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));assert.equal(r.state().characters.vlad.comfort,paid);
  r.finish('alina');
 }finally{r.s.dispose();}
});

test('two solo rests share a purchased wide sofa without reserving the same seat',()=>{
 const r=rig(true);try{
  const s=r.state();s.furnishing.soldFixtures=['sofa'];s.furnishing.placed=[{id:1,sku:'sofa-luna',finish:'oak',x:-2.36,z:2.02,rotation:0}];
  const cmd={type:'furniture_use' as const,furnitureId:1,action:'sofaRest' as const};
  for(const role of ['vlad','alina'] as const){const loc=furnitureUseLocation(s,role,1,'sofaRest')!;Object.assign(s.characters[role],loc.route.path.at(-1)??loc.route.from);assert.ok(r.s.start([role],planTask(cmd)!,r.sockets[role]));}
  r.advance(60000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.invite('nearTalk:day');r.advance(40000);
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  r.finish('vlad');assert.ok(r.s.busy('alina'));r.finish('alina');
 }finally{r.s.dispose();}
});


test('resort tub stays active after the reward cap, conversation and independent exit, until checkout',()=>{
 const r=rig(true);try{
  const state=r.state();state.world.resort={pass:'night',from:0,until:1440,guests:['vlad','alina'],eaten:{}};
  state.world.carDriver='vlad';const st=stationById('resort','resort-tub')!;
  for(const role of ['vlad','alina'] as const){state.world.places[role]='resort';Object.assign(state.characters[role],approachFor(st,role));}
  r.invite('resortTubTogether');r.advance(600000);r.s.recheckAccess();assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  assert.ok(Math.abs(r.state().characters.vlad.comfort-50)<1e-8);
  r.invite('nearTalk:day');r.advance(45000);assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.s.recheckAccess();assert.ok(r.s.busy('alina'));
  r.state().clock.day=2;r.s.recheckAccess();assert.ok(!r.s.busy('alina'));
 }finally{r.s.dispose();}
});
test('solo resort rest uses the shared unlimited session, correct seat and independent bounded reward',()=>{
 const r=rig(true);try{
  const state=r.state();state.world.resort={pass:'night',from:0,until:1440,guests:['vlad','alina'],eaten:{}};state.world.carDriver='vlad';
  const st=stationById('resort','resort-jacuzzi')!,cmd={type:'local_activity' as const,action:'resortJacuzzi' as const,station:st.id};
  assert.ok(!r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));
  for(const role of ['vlad','alina'] as const){state.world.places[role]='resort';Object.assign(state.characters[role],approachFor(st,role),{energy:80,hunger:80,hygiene:80,bladder:80,fun:80,social:80});}
  const money=state.money,points=state.happiness.alina.points;
  for(const role of ['vlad','alina'] as const)assert.ok(r.s.start([role],planTask(cmd)!,r.sockets[role]));
  const starts=r.packets.filter(p=>p.type==='task_started');
  assert.equal(starts.length,2);
  assert.ok(starts.every(p=>p.type==='task_started'&&p.durationMs===45000&&p.home?.pair?.item==='resortJacuzzi'));
  const v=starts[0],a=starts[1];assert.ok(v.type==='task_started'&&a.type==='task_started'&&v.home?.furniturePose&&a.home?.furniturePose);assert.notEqual(v.home.furniturePose.x,a.home.furniturePose.x);
  r.advance(15000);const earned=r.state().characters.vlad.comfort;assert.ok(earned>20&&earned<50);
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));
  r.advance(600000);r.s.recheckAccess();assert.ok(r.s.busy('alina'));assert.ok(Math.abs(r.state().characters.alina.comfort-50)<1e-8);
  r.finish('alina');assert.ok(!r.s.busy('alina'));assert.ok(Math.abs(r.state().characters.alina.comfort-50)<1e-8);assert.ok(r.state().happiness.alina.points>points);
  const rewarded=r.state().happiness.alina.points;r.finish('alina');assert.equal(r.state().happiness.alina.points,rewarded);assert.equal(r.state().money,money);
 }finally{r.s.dispose();}
});

test('solo tub, swing and dining rest survive the reward cap and release on checkout',()=>{
 for(const [action,station] of [['resortTub','resort-tub'],['resortSwing','resort-swing'],['resortDining','resort-dining'],['resortLounger','resort-loungers']] as const){
  const r=rig(true);try{
   const state=r.state();state.world.resort={pass:'night',from:0,until:1440,guests:['vlad'],eaten:{}};state.world.carDriver='vlad';state.world.places.vlad='resort';
   const st=stationById('resort',station)!;Object.assign(state.characters.vlad,approachFor(st,'vlad'));
   const cmd={type:'local_activity' as const,action,station};
   assert.ok(r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));r.advance(600000);r.s.recheckAccess();assert.ok(r.s.busy('vlad'),action);
   const paid=r.state().characters.vlad.comfort;r.advance(600000);assert.equal(r.state().characters.vlad.comfort,paid);
   r.state().clock.day=2;r.s.recheckAccess();assert.ok(!r.s.busy('vlad'),action);
  }finally{r.s.dispose();}
 }
});

test('resort drinks share the existing price and duration without interrupting paired rest',()=>{
 const r=rig(true);try{
  const state=r.state();state.money=100000;state.world.resort={pass:'night',from:0,until:1440,guests:['vlad','alina'],eaten:{}};state.world.carDriver='vlad';
  const st=stationById('resort','resort-tub')!;
  for(const role of ['vlad','alina'] as const){state.world.places[role]='resort';Object.assign(state.characters[role],approachFor(st,role));}
  r.invite('resortTubTogether');r.advance(2000);
  const order=(role:'vlad'|'alina',drink:string,taskId=r.started(role))=>r.s.social(role,r.sockets[role],{type:'resort_rest_drink',taskId,drink});
  const started=()=>r.packets.filter(p=>p.type==='resort_rest_drink'&&p.remainingMs>0).length;
  order('vlad','beer',99999);order('vlad','invalid');assert.equal(started(),0);
  order('vlad','beer');order('vlad','beer');order('alina','water');assert.equal(started(),2);
  assert.equal(r.state().money,100000);r.advance(44000);assert.equal(r.state().money,100000);
  r.advance(1000);assert.equal(r.state().money,99550);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));assert.equal(r.packets.filter(p=>p.type==='resort_rest_drink'&&p.remainingMs===0).length,2);
  for(let i=0;i<2;i++){order('vlad','beer');r.advance(45000);}
  assert.equal(r.state().money,98650);order('vlad','beer');assert.equal(started(),4);
  order('alina','coffee');r.finish('alina');r.advance(45000);assert.equal(r.state().money,98650);assert.ok(r.s.busy('vlad')&&!r.s.busy('alina'));
  order('vlad','water');r.state().clock.day=2;r.s.recheckAccess();r.advance(45000);assert.ok(!r.s.busy('vlad'));assert.equal(r.state().money,98650);
 }finally{r.s.dispose();}
});
test('solo jacuzzi can order drinks while seated and does not allow stale orders',()=>{
 const r=rig(true);try{
  const state=r.state();state.money=100000;state.world.resort={pass:'night',from:0,until:1440,guests:['vlad'],eaten:{}};state.world.carDriver='vlad';state.world.places.vlad='resort';
  const st=stationById('resort','resort-jacuzzi')!;Object.assign(state.characters.vlad,approachFor(st,'vlad'));
  const cmd={type:'local_activity' as const,action:'resortJacuzzi' as const,station:st.id};
  assert.ok(r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));r.advance(1000);
  const taskId=r.started('vlad'),order=()=>r.s.social('vlad',r.sockets.vlad,{type:'resort_rest_drink',taskId,drink:'lemonade'});
  order();r.advance(45000);assert.equal(r.state().money,99650);assert.equal(r.started('vlad'),taskId);assert.ok(r.s.busy('vlad'));
  r.finish('vlad');order();r.advance(45000);assert.equal(r.state().money,99650);
 }finally{r.s.dispose();}
});

test('routed resort rest validates the destination before starting from elsewhere',()=>{
 const r=rig(true);try{
  const state=r.state();state.money=100000;state.world.resort={pass:'night',from:0,until:1440,guests:['vlad'],eaten:{}};state.world.carDriver='vlad';state.world.places.vlad='resort';
  const start=stationById('resort','resort-reception')!,st=stationById('resort','resort-jacuzzi')!;Object.assign(state.characters.vlad,approachFor(start,'vlad'));
  const cmd={type:'local_activity' as const,action:'resortJacuzzi' as const,station:st.id};
  assert.ok(r.s.start(['vlad'],planTask(cmd)!,r.sockets.vlad));
  const packet=r.packets.find(p=>p.type==='task_started');assert.ok(packet?.type==='task_started'&&packet.home);
  assert.deepEqual(packet.home.route.path.at(-1),approachFor(st,'vlad'));assert.ok(packet.home.route.path.length>0);
  r.advance(120000);assert.ok(r.s.busy('vlad'));r.finish('vlad');assert.ok(!r.s.busy('vlad'));
 }finally{r.s.dispose();}
});

test('resort terrace breakfast, conversation, another serving and coffee retain the same seat',()=>{
 const r=rig(true);try{
  const state=r.state();state.money=100000;state.clock.minute=490;state.world.resort={pass:'night',from:480,until:1920,guests:['vlad','alina'],eaten:{},cooked:{pork:2}};state.world.carDriver='vlad';const st=stationById('resort','resort-terrace')!;
  for(const role of ['vlad','alina'] as const){state.world.places[role]='resort';Object.assign(state.characters[role],approachFor(st,role),{hunger:10,energy:40});assert.ok(r.s.start([role],planTask({type:'local_activity',action:'resortBreakfast',station:st.id})!,r.sockets[role]));}
  r.advance(2000);assert.ok(r.packets.some(p=>p.type==='resort_rest_drink'&&p.drink==='resortBreakfast'&&p.remainingMs===40000));
  r.invite('nearTalk:day');r.advance(41000);assert.equal(r.state().money,100000);assert.equal(r.state().characters.vlad.hunger,100);assert.equal(r.state().characters.alina.hunger,100);
  assert.deepEqual(r.state().world.resort?.eaten,{vlad:['0:breakfast'],alina:['0:breakfast']});
  const order=(role:'vlad'|'alina',drink:string)=>r.s.social(role,r.sockets[role],{type:'resort_rest_drink',taskId:r.started(role),drink});
  order('vlad','resortEat-pork');order('alina','resortEat-pork');r.advance(40000);assert.equal(r.state().world.resort?.cooked?.pork,0);
  order('vlad','coffee');order('vlad','coffee');order('alina','water');r.advance(45000);assert.equal(r.state().money,99680);assert.equal(r.state().characters.vlad.energy,52);
  order('vlad','resortBreakfast');order('vlad','resortIndoorEat-pork');r.advance(600000);
  assert.equal(r.state().money,99680);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));r.finish('alina');
 }finally{r.s.dispose();}
});
test('paired terrace and indoor dining accept drinks without moving or extra food charges',()=>{
 const r=rig(true);try{
  const state=r.state();state.money=100000;state.world.resort={pass:'night',from:0,until:1440,guests:['vlad','alina'],eaten:{},cooked:{steak:1}};state.world.carDriver='vlad';
  const st=stationById('resort','resort-terrace')!;for(const role of ['vlad','alina'] as const){state.world.places[role]='resort';Object.assign(state.characters[role],approachFor(st,role));}
  r.invite('resortTerraceTogether');r.advance(2000);r.s.social('vlad',r.sockets.vlad,{type:'resort_rest_drink',taskId:r.started('vlad'),drink:'coffee'});r.advance(45000);assert.equal(r.state().money,99680);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));r.finish('vlad');r.finish('alina');
  const dining=stationById('resort','resort-dining')!;Object.assign(r.state().characters.vlad,approachFor(dining,'vlad'));
  assert.ok(r.s.start(['vlad'],planTask({type:'local_activity',action:'resortIndoorEat-steak',station:dining.id})!,r.sockets.vlad));r.advance(42000);assert.equal(r.state().world.resort?.cooked?.steak,0);assert.ok(r.s.busy('vlad'));
  r.state().clock.day=2;r.s.recheckAccess();assert.ok(!r.s.busy('vlad'));assert.equal(r.state().money,99680);
 }finally{r.s.dispose();}
});

test('cabana pair shares food, drink orders, nearby conversation and independent exit',()=>{
 const r=rig(true);try{
  const state=r.state();state.money=100000;state.world.resort={pass:'night',from:0,until:1440,guests:['vlad','alina'],eaten:{},cooked:{salmon:2}};state.world.carDriver='vlad';const st=stationById('resort','resort-cabana')!;
  for(const role of ['vlad','alina'] as const){state.world.places[role]='resort';Object.assign(state.characters[role],approachFor(st,role),{hunger:5});}
  r.invite('resortCabanaTogether');r.advance(2000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  const order=(role:'vlad'|'alina',drink:string)=>r.s.social(role,r.sockets[role],{type:'resort_rest_drink',taskId:r.started(role),drink});
  order('vlad','resortCabanaEat-salmon');order('alina','resortCabanaEat-salmon');r.invite('nearTalk:day');r.advance(41000);
  assert.equal(r.state().world.resort?.cooked?.salmon,0);assert.equal(r.state().characters.vlad.hunger,100);assert.equal(r.state().characters.alina.hunger,100);
  order('vlad','coffee');order('vlad','coffee');order('alina','water');r.advance(45000);assert.equal(r.state().money,99680);
  r.advance(600000);assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));r.finish('alina');
 }finally{r.s.dispose();}
});


test('garden bench provides two routed seats, unlimited solo or shared rest and independent exit',()=>{
 const r=rig(true);try{
  const money=r.state().money;
  const cmd={type:'act' as const,actionId:'gardenBenchRest' as const};
  for(const role of ['vlad','alina'] as const){
   assert.ok(r.s.start([role],planTask(cmd)!,r.sockets[role]));
   const p=[...r.packets].reverse().find(p=>p.type==='task_started'&&p.role===role);
   assert.ok(p?.type==='task_started'&&p.home?.station==='gardenBench');
   assert.deepEqual(p.home.route.path.at(-1),homeSeat('gardenBench',role).approach);
  }
  r.advance(600000);r.s.recheckAccess();assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));r.finish('alina');
  r.invite('gardenBenchTogether144');r.advance(600000);
  assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));r.s.recheckAccess();
  r.invite('nearTalk:day');r.advance(45000);
  assert.ok(r.state().relationship.recent.some(e=>e.action==='nearTalk:day'));
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));r.finish('alina');
  assert.ok(r.state().relationship.recent.some(e=>e.action==='gardenBenchTogether144'));
  assert.equal(r.state().money,money);
 }finally{r.s.dispose();}
});

test('home swing holds both residents until independent exit, without charging money',()=>{
 const r=rig(true);try{
  const before=r.state().money;
  r.invite('gardenSwingTogether144');r.advance(600000);
  assert.ok(r.s.busy('vlad')&&r.s.busy('alina'));
  for(const role of ['vlad','alina'] as const){const p=[...r.packets].reverse().find(p=>p.type==='task_started'&&p.role===role);assert.ok(p?.type==='task_started'&&p.home?.pair?.seat==='gardenSwing');assert.deepEqual(p.home.route.path.at(-1),homeSeat('gardenSwing',role).approach);}
  r.s.recheckAccess();r.invite('nearTalk:day');r.advance(45000);
  r.finish('vlad');assert.ok(!r.s.busy('vlad')&&r.s.busy('alina'));r.finish('alina');
  assert.equal(r.state().money,before);
  assert.ok(r.state().relationship.recent.some(e=>e.action==='gardenSwingTogether144'));
 }finally{r.s.dispose();}
});

test('bed phone uses the actual bed anchor and resource, rejects a sleeping partner and returns awake without changing money',()=>{
 const r=rig(true);try{
  const cmd={type:'act' as const,actionId:'bedPhone144' as const},plan=planTask(cmd)!;
  assert.equal(plan.resource,'bed');assert.equal(plan.durationMs,40000);
  const sleeping=structuredClone(r.state());sleeping.characters.alina.pose='sleep';sleeping.characters.alina.sleepingOn='starter';
  assert.equal(evaluateTask(sleeping,'vlad',cmd).ok,false);
  const sold=structuredClone(r.state());sold.furnishing.soldFixtures=['bed'];assert.equal(evaluateTask(sold,'vlad',cmd).ok,false);
  const away=structuredClone(r.state());away.world.places.vlad='park';assert.equal(evaluateTask(away,'vlad',cmd).ok,false);
  const before=structuredClone(r.state());assert.ok(r.s.start(['vlad'],plan,r.sockets.vlad));
  const packet=r.packets.find(p=>p.type==='task_started'&&p.role==='vlad');assert.ok(packet?.type==='task_started'&&packet.home);
  assert.deepEqual(packet.home.furniturePose,bedPose(before,'vlad','starter'));assert.deepEqual(packet.home.route.path.at(-1),points.bed);
  assert.equal(r.s.start(['alina'],plan,r.sockets.alina),undefined);
  r.advance(600000);assert.equal(r.s.busy('vlad'),false);
  assert.equal(r.state().characters.vlad.pose,'idle');assert.equal(r.state().characters.vlad.sleepingOn,undefined);
  assert.ok(r.state().characters.vlad.fun>before.characters.vlad.fun);assert.equal(r.state().money,before.money);
 }finally{r.s.dispose();}
});
