import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type CharacterId,type ServerPacket} from '../../src/shared/protocol';
import {GROCERIES} from '../../src/shared/food';
import {CIGARETTES,HOME_ALCOHOL,cigaretteCraving,consumableTarget,homeAlcoholCount} from '../../src/shared/homeConsumables';
import {gameMinutes,clockAt} from '../../src/shared/life';
import {resortTogetherTrip,validWorld,applyWorld,localActivity} from '../locations';
import {RESORT_PASSES,resortAccess,resortService} from '../../src/shared/resort';
import {approachFor,stationById,floorFor,placeObstacles} from '../../src/shared/locations';
import {pointIsClear,findRoute} from '../../src/game/navigation';
import {checkout} from '../market';
import {finishHomeConsumable} from '../homeConsumables';
import {planTask} from '../tasks';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
import {once} from 'node:events';

test('solo resort keeps the other resident in place, charges once, allows independent return',()=>{
 for(const r of ['vlad','alina'] as const){
  const s=initialState(),partner=r==='vlad'?'alina':'vlad';s.money=100000;
  const before=structuredClone(s.characters[partner]);
  const result=resortTogetherTrip(s,r,'night',false,true);assert.ok(result.ok);
  const a=result.state;assert.equal(a.money,100000-RESORT_PASSES.night.price);assert.deepEqual(a.world.resort!.guests,[r]);
  assert.equal(a.world.places[partner],'home');assert.deepEqual(a.characters[partner],before);
  assert.ok(validWorld(a.world));assert.ok(resortAccess(a,r));assert.equal(resortAccess(a,partner),false);
  assert.deepEqual(resortService(a)?.remaining,[r]);
  assert.equal(resortTogetherTrip(a,partner,'night',false,true).ok,false);
  const st=stationById('resort','resort-exit')!;Object.assign(a.characters[r],approachFor(st,r));
  const out=applyWorld(a,r,{type:'travel',place:'district',via:st.id});assert.ok(out.ok);assert.ok(validWorld(out.state.world));assert.equal(out.state.world.resort,undefined);
 }
});
test('all drinks and both cigarette packs enter supermarket inventory at exact pack quantities and prices',()=>{
 const s=initialState();s.money=100000;
 const items=[...Object.keys(HOME_ALCOHOL),...CIGARETTES] as (keyof typeof GROCERIES)[];
 const r=checkout(s,'vlad',items.map(id=>({id:'grocery:'+id,quantity:1})));assert.ok(r.ok);
 assert.deepEqual([GROCERIES.sobranieBlue.price,GROCERIES.chapmanBrown.price],[310,300]);
 for(const id of items)assert.equal(r.state.pantry[id],GROCERIES[id].quantity);
 assert.equal(r.state.money,s.money-items.reduce((n,id)=>n+GROCERIES[id].price,0));
});
test('both seated and standing points have clear routes from initial residents',()=>{
 const s=initialState(),obs=placeObstacles('home',s.furnishing),floor=floorFor('home');
 for(const role of ['vlad','alina'] as const)for(const seated of [true,false]){
  const target=consumableTarget(role,seated);assert.ok(pointIsClear(target,obs,floor),JSON.stringify({role,seated,target}));
  assert.ok(findRoute(s.characters[role],target,obs,floor));
 }
});
test('one cigarette per use, only Vlad, persistent craving, never negative; home alcohol only one serving and caps per resident',()=>{
 let s=initialState();s.pantry.sobranieBlue=20;s.pantry.homeRedWine=5;
 const c={type:'home_consumable' as const,item:'sobranieBlue' as const,seated:true};
 assert.equal(finishHomeConsumable(s,'alina',c).ok,false);
 const r=finishHomeConsumable(s,'vlad',c);assert.ok(r.ok);s=r.state;
 assert.equal(s.pantry.sobranieBlue,19);assert.equal(cigaretteCraving(s),0);
 s.clock=clockAt(gameMinutes(s.clock)+90);assert.equal(cigaretteCraving(s),50);
 s.pantry.sobranieBlue=0;assert.equal(finishHomeConsumable(s,'vlad',c).ok,false);
 for(let i=0;i<3;i++){const a=finishHomeConsumable(s,'alina',{type:'home_consumable',item:'homeRedWine',seated:false});assert.ok(a.ok);s=a.state;}
 assert.equal(s.pantry.homeRedWine,2);assert.equal(homeAlcoholCount(s,'alina'),3);assert.equal(homeAlcoholCount(s,'vlad'),0);
 assert.equal(finishHomeConsumable(s,'alina',{type:'home_consumable',item:'homeRedWine',seated:false}).ok,false);
 assert.equal(planTask({type:'home_consumable',item:'not-real',seated:true}),null);
 const dir=mkdtempSync(join(tmpdir(),'home-leisure-save-082-'));try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.equal(back.pantry.homeRedWine,2);assert.equal(cigaretteCraving(back),50);assert.equal(homeAlcoholCount(back,'alina'),3);}finally{rmSync(dir,{recursive:true,force:true});}
});
async function enter(port:number,role:CharacterId,code:string){
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/sync');const inbox:ServerPacket[]=[];
 ws.on('message',raw=>inbox.push(JSON.parse(raw.toString())));await once(ws,'open');
 const send=(p:object)=>ws.send(JSON.stringify(p));
 const next=async<T extends ServerPacket['type']>(type:T,filter:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true)=>{
  for(let i=0;i<500;i++){const n=inbox.findIndex(p=>p.type===type&&filter(p as Extract<ServerPacket,{type:T}>));if(n>=0)return inbox.splice(n,1)[0] as Extract<ServerPacket,{type:T}>;await new Promise(r=>setTimeout(r,10));}
  throw Error('Missing '+type);
 };
 send({type:'auth',role,code});await next('ready');return {ws,send,next};
}
test('real socket solo trip without partner online; consumable arrival and cancel cannot spend stock early',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'home-leisure-net-082-')),files=openServerFiles(dir),s=initialState();
 s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.pantry.chapmanBrown=20;s.pantry.homeBeer=1;files.save(s);
 const server=await startServer({port:0,dataDir:dir,requireSoloArrival:true,taskTimeScale:.02,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v.ws);
  const command={type:'home_consumable',item:'chapmanBrown',seated:true};
  v.send(command);const first=await v.next('task_started',p=>p.role==='vlad');assert.equal(first.arrivalGroup,-first.taskId);
  await new Promise(r=>setTimeout(r,800));assert.equal(files.load().pantry.chapmanBrown,20);
  v.send({type:'cancel_task',taskId:first.taskId});await v.next('task_ended',p=>p.taskId===first.taskId);
  v.send(command);const second=await v.next('task_started',p=>p.role==='vlad'&&p.taskId!==first.taskId);
  v.send({type:'pair_arrival',taskId:first.taskId,group:first.arrivalGroup});assert.equal(files.load().pantry.chapmanBrown,20);
  v.send({type:'pair_arrival',taskId:second.taskId,group:second.arrivalGroup});
  await v.next('task_ended',p=>p.taskId===second.taskId&&p.outcome==='completed');assert.equal(files.load().pantry.chapmanBrown,19);
  v.send({type:'resort_trip',pass:'night',solo:true});await v.next('snapshot',p=>p.state.world.places.vlad==='resort');
  assert.deepEqual(files.load().world.resort?.guests,['vlad']);assert.equal(files.load().world.places.alina,'home');
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('home and resort share one per-resident alcohol allowance even after returning',()=>{
 let s=initialState();s.money=100000;s.pantry.homeBeer=3;
 const first=finishHomeConsumable(s,'vlad',{type:'home_consumable',item:'homeBeer',seated:false});assert.ok(first.ok);s=first.state;
 const trip=resortTogetherTrip(s,'vlad','night',false,true);assert.ok(trip.ok);s=trip.state;
 const bar=stationById('resort','resort-bar')!;Object.assign(s.characters.vlad,approachFor(bar,'vlad'));
 for(let i=0;i<2;i++){const drink=localActivity(s,'vlad','resortDrink-beer',bar.id);assert.ok(drink.ok);s=drink.state;}
 assert.equal(homeAlcoholCount(s,'vlad'),3);assert.equal(localActivity(s,'vlad','resortDrink-beer',bar.id).ok,false);
 const exit=stationById('resort','resort-exit')!;Object.assign(s.characters.vlad,approachFor(exit,'vlad'));
 const out=applyWorld(s,'vlad',{type:'travel',place:'district',via:exit.id});assert.ok(out.ok);
 assert.equal(homeAlcoholCount(out.state,'vlad'),3);
 assert.equal(homeAlcoholCount(out.state,'alina'),0);
 out.state.clock=clockAt(gameMinutes(out.state.clock)+1440);assert.equal(homeAlcoholCount(out.state,'vlad'),0);
});

test('home alcohol supports indoor seats, cigarettes remain outdoors, sold furniture cannot be used',()=>{
 const s=initialState();s.pantry.homeBeer=3;s.pantry.sobranieBlue=20;
 for(const seat of ['table','sofa'] as const){
  const r=finishHomeConsumable(s,'vlad',{type:'home_consumable',item:'homeBeer',seated:true,seat});assert.ok(r.ok);
  assert.equal(finishHomeConsumable(s,'vlad',{type:'home_consumable',item:'sobranieBlue',seated:true,seat}).ok,false);
  const sold=structuredClone(s);sold.furnishing.soldFixtures=[seat];assert.equal(finishHomeConsumable(sold,'vlad',{type:'home_consumable',item:'homeBeer',seated:true,seat}).ok,false);
 }
});
