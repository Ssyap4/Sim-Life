import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import WebSocket, { type RawData } from 'ws';
import { findRoute, pointIsClear, segmentIsClear } from '../../src/game/navigation';
import { GROCERIES, RECIPES } from '../../src/shared/food';
import {
  advanceGarden, CROPS, CROP_IDS, GARDEN_BEDS, GARDEN_DAY, GARDEN_ENTRY, GARDEN_WATER,
  gardenStage, growthMinutes, initialGarden, parseGardenWork, validGarden,
  type GardenWork,
} from '../../src/shared/garden';
import { gameMinutes } from '../../src/shared/life';
import { floorFor, placeObstacles, spawn, stationById } from '../../src/shared/locations';
import { initialState, type CharacterId, type ServerPacket } from '../../src/shared/protocol';
import { storageCanFit } from '../../src/shared/storageSpace';
import { gardenBatch, gardenCheckout, finishGardenWork, gardenSetup } from '../garden';
import { applyWorld } from '../locations';
import { evaluateTask } from '../tasks';
import { startServer } from '../server';
import { openServerFiles } from '../storage';

function greenhouse() {
  const state = initialState();
  const garden = state.garden!;
  garden.equipment = { kit: true, can: true };
  garden.installed = true;
  return {state, garden};
}
function ok<T extends {ok:boolean}>(result:T):Extract<T,{ok:true}> {
  assert.ok(result.ok, 'reason' in result ? String(result.reason) : 'Expected a successful result');
  return result as Extract<T,{ok:true}>;
}

test('All nine crops have original pantry IDs, existing recipes and plausible seed costs', ()=>{
  for(const id of CROP_IDS){
    assert.ok(Object.values(RECIPES).some(recipe=>Object.hasOwn(recipe.ingredients,id)),id);
    assert.ok(CROPS[id].price < GROCERIES[id].price/GROCERIES[id].quantity*CROPS[id].yield,id);
  }
});

test('Two vehicles reach the same shop and independently return without changing local walking', ()=>{
  let state=initialState();
  assert.equal(applyWorld(state,'vlad',{type:'travel',place:'garden-shop'},false).ok,false);
  for(const [role,id,car] of [['vlad','family-car',undefined],['alina','alina-car','mini']] as const){
    Object.assign(state.characters[role],stationById('home',id)!.approach);
    state=ok(applyWorld(state,role,{type:'car_travel',place:'garden-shop',car},true)).state;
    assert.equal(state.world.places[role],'garden-shop');
  }
  assert.equal(state.world.carDriver,'vlad');
  assert.equal(state.world.miniDriver,'alina');
  for(const role of ['vlad','alina'] as const){
    state=ok(applyWorld(state,role,{type:'approach',place:'garden-shop',station:'garden-shop-exit'},true)).state;
    state=ok(applyWorld(state,role,{type:'travel',place:'district',via:'garden-shop-exit'},true)).state;
    assert.equal(state.world.places[role],'home');
  }
  assert.equal(state.world.carDriver,undefined);
  assert.equal(state.world.miniDriver,undefined);
});

test('Checkout is atomic, station-bound, validates quantities and charges once against a shared version', ()=>{
  const state=initialState();
  state.money=22000;
  const cart={version:0,lines:[{item:'kit',quantity:1},{item:'tomato',quantity:4},{item:'can',quantity:1}]};
  assert.equal(gardenCheckout(state,'vlad',cart).ok,false);
  for(const role of ['vlad','alina'] as const){
    state.world.places[role]='garden-shop';
    Object.assign(state.characters[role],stationById('garden-shop','garden-checkout')!.approach);
  }
  assert.equal(gardenCheckout(state,'vlad',{...cart,lines:[...cart.lines,{item:'drip',quantity:2}]}).ok,false);
  assert.equal(gardenCheckout(state,'vlad',{...cart,lines:[...cart.lines,{item:'kit',quantity:1}]}).ok,false);
  assert.equal(gardenCheckout({...state,money:15500},'vlad',cart).ok,false);
  assert.equal(state.money,22000);
  const next=ok(gardenCheckout(state,'vlad',cart)).state;
  assert.equal(next.money,22000-14900-480-450);
  assert.equal(next.garden?.seeds.tomato,4);
  assert.equal(next.garden?.shopVersion,1);
  assert.equal(next.garden?.installed,false);
  assert.equal(next.ledger.length,3);
  assert.equal(gardenCheckout(next,'alina',cart).ok,false);
  assert.equal(gardenCheckout(next,'alina',{lines:[{item:'kit',quantity:1}],version:1}).ok,false);
});

test('Kit and drip require a clear site, purchase, and distinct installation approaches', ()=>{
  const state=initialState();
  Object.assign(state.characters.vlad,GARDEN_ENTRY);
  assert.equal(gardenSetup(state,'vlad','kit').ok,false);
  state.garden!.equipment={kit:true,drip:true};
  const blocked=structuredClone(state);
  Object.assign(blocked.characters.alina,GARDEN_BEDS[0]);
  assert.equal(gardenSetup(blocked,'vlad','kit').ok,false);
  Object.assign(blocked.characters.alina,spawn('home','alina'));
  blocked.pets.verdell.position={x:GARDEN_BEDS[0].x,z:GARDEN_BEDS[0].z};
  assert.equal(gardenSetup(blocked,'vlad','kit').ok,false);
  const built=ok(gardenSetup(state,'vlad','kit')).state;
  assert.equal(built.garden?.beds.length,8);
  assert.equal(built.money,state.money);
  assert.equal(gardenSetup(built,'vlad','kit').ok,false);
  assert.equal(gardenSetup(built,'vlad','drip').ok,false);
  Object.assign(built.characters.vlad,GARDEN_WATER);
  const drip=ok(gardenSetup(built,'vlad','drip')).state;
  assert.equal(drip.garden?.drip,true);
  assert.equal(gardenSetup(drip,'vlad','drip').ok,false);
});

test('Both spawns reach each installed bed through the aisle, and the empty yard has no shell collision', ()=>{
  const {state}=greenhouse();
  const solid=placeObstacles('home',state.furnishing,undefined,true);
  const empty=placeObstacles('home',state.furnishing);
  const floor=floorFor('home');
  assert.ok(pointIsClear(GARDEN_BEDS[0],empty,floor));
  assert.equal(pointIsClear(GARDEN_BEDS[0],solid,floor),false);
  assert.equal(segmentIsClear({x:-6.9,z:8.32},GARDEN_BEDS[1].approach,solid,floor),false);
  for(const role of ['vlad','alina'] as const){
    assert.ok(findRoute(spawn('home',role),GARDEN_ENTRY,solid,floor));
    for(const point of [...GARDEN_BEDS.map(b=>b.approach),GARDEN_WATER]){
      const route=findRoute(GARDEN_ENTRY,point,solid,floor);
      assert.ok(route);
      assert.deepEqual(route.at(-1),point);
    }
  }
});

test('Bed versions protect shared seeds, confirmable removal and bounded batch expansion', ()=>{
  const {state,garden}=greenhouse();
  garden.seeds.carrot=3;
  const jobs=gardenBatch(state,{action:'plant',crop:'carrot'});
  assert.equal(jobs.length,3);
  const planted=ok(finishGardenWork(state,'vlad',jobs[0])).state;
  assert.equal(planted.garden?.seeds.carrot,2);
  assert.equal(planted.garden?.beds[0].plant?.crop,'carrot');
  assert.equal(gardenStage(planted.garden?.beds[0].plant),1);
  assert.equal(finishGardenWork(planted,'alina',jobs[0]).ok,false);
  const removed=ok(finishGardenWork(planted,'alina',{type:'garden_work',action:'remove',bed:0,version:1})).state;
  assert.equal(removed.garden?.beds[0].plant,undefined);
  assert.equal(removed.garden?.seeds.carrot,2);
  assert.equal(parseGardenWork({action:'plant',crop:'wheat',bed:0,version:1}),undefined);
  assert.equal(parseGardenWork({action:'harvest',bed:8,version:0}),undefined);
});

test('Manual watering has exact 24-hour overlap and deterministic growth after dry time, pause or a long tick', ()=>{
  const {state,garden}=greenhouse();
  const now=gameMinutes(state.clock);
  garden.beds[0].plant={crop:'tomato',grown:0};
  assert.deepEqual(advanceGarden(garden,now,now),{ripe:0,dry:false});
  assert.deepEqual(advanceGarden(garden,now,now+2500),{ripe:0,dry:false});
  assert.equal(garden.beds[0].plant!.grown,0);
  const water={type:'garden_work',action:'water',version:0} as const;
  const watered=ok(finishGardenWork(state,'alina',water)).state;
  assert.equal(finishGardenWork(watered,'vlad',water).ok,false);
  const growing=watered.garden!;
  assert.equal(growing.wetUntil,now+GARDEN_DAY);
  assert.deepEqual(advanceGarden(growing,now,now+2*GARDEN_DAY),{ripe:0,dry:true});
  assert.equal(growing.beds[0].plant!.grown,GARDEN_DAY);
  assert.deepEqual(advanceGarden(growing,now+2*GARDEN_DAY,now+3*GARDEN_DAY),{ripe:0,dry:false});
  assert.equal(growing.beds[0].plant!.grown,GARDEN_DAY);
  watered.clock.day+=3;
  const more=ok(finishGardenWork(watered,'vlad',{...water,version:1})).state;
  const resumed=more.garden!;
  advanceGarden(resumed,now+3*GARDEN_DAY,now+4*GARDEN_DAY);
  assert.equal(resumed.beds[0].plant!.grown,2*GARDEN_DAY);
});

test('Autopilot growth and two optional fertilizer bonuses settle harvest once, grouped across beds', ()=>{
  const {state,garden}=greenhouse();
  garden.equipment.drip=true;garden.drip=true;
  garden.beds[0].plant={crop:'tomato',grown:0};
  garden.beds[1].plant={crop:'cucumber',grown:0};
  garden.fertilizer={universal:8,organic:8};
  const one=ok(finishGardenWork(state,'vlad',{type:'garden_work',action:'fertilize',fertilizer:'universal',bed:0,version:0})).state;
  assert.equal(finishGardenWork(one,'alina',{type:'garden_work',action:'fertilize',fertilizer:'organic',bed:0,version:1}).ok,false);
  const two=ok(finishGardenWork(one,'alina',{type:'garden_work',action:'fertilize',fertilizer:'organic',bed:1,version:0})).state.garden!;
  assert.deepEqual(two.fertilizer,{universal:7,organic:7});
  assert.deepEqual(advanceGarden(two,30*GARDEN_DAY,34*GARDEN_DAY),{ripe:2,dry:false});
  assert.equal(two.beds[0].plant!.remaining,10);
  assert.equal(two.beds[1].plant!.remaining,8);
  assert.deepEqual(advanceGarden(two,34*GARDEN_DAY,35*GARDEN_DAY),{ripe:0,dry:false});
});

test('Harvest uses the real pantry, partially harvests a full fridge, and preserves everything on rejection', ()=>{
  const {state,garden}=greenhouse();
  const crop='tomato';
  garden.beds[0].plant={crop,grown:growthMinutes(crop),remaining:8};
  // Locate the actual capacity boundary without copying the storage packing rules.
  while(storageCanFit(state,{...state,pantry:{...state.pantry,[crop]:state.pantry[crop]+1}}).ok)state.pantry[crop]++;
  const work={type:'garden_work',action:'harvest',bed:0,version:0} as const;
  assert.equal(finishGardenWork(state,'alina',work).ok,false);
  assert.equal(garden.beds[0].plant!.remaining,8);
  state.pantry[crop]-=3;
  const before=state.pantry[crop];
  const next=ok(finishGardenWork(state,'alina',work)).state;
  assert.equal(next.pantry[crop],before+3);
  assert.equal(next.garden?.beds[0].plant?.remaining,5);
  assert.equal(finishGardenWork(next,'vlad',work).ok,false);
  next.pantry[crop]-=14;
  const final=ok(finishGardenWork(next,'vlad',{...work,version:1})).state;
  assert.equal(final.pantry[crop],next.pantry[crop]+5);
  assert.equal(final.garden?.beds[0].plant,undefined);
});

test('The existing salad recipe cooks directly from harvested tomatoes, carrots and cucumbers',()=>{
  let {state}=greenhouse();
  for(const [bed,crop] of (['tomato','carrot','cucumber'] as const).entries()){
    state.garden!.beds[bed].plant={crop,grown:growthMinutes(crop),remaining:CROPS[crop].yield};
    state=ok(finishGardenWork(state,'vlad',{type:'garden_work',action:'harvest',bed,version:0})).state;
  }
  const cooked=ok(evaluateTask(state,'alina',{type:'cook',recipe:'salad'})).state;
  assert.equal(cooked.pantry.tomato,6);
  assert.equal(cooked.pantry.carrot,7);
  assert.equal(cooked.pantry.cucumber,5);
  assert.ok(cooked.meals.salad>0||cooked.readyFood.some(batch=>batch.item==='salad'));
});

test('Old files migrate with money, positions and stock intact and garden restores with no real-time catch-up', ()=>{
  const dir=mkdtempSync(join(tmpdir(),'simourhome-garden-'));
  try{
    const old=initialState();
    delete old.garden;
    old.money=62200;old.pantry.cucumber=3;
    writeFileSync(join(dir,'household.json'),JSON.stringify(old));
    const files=openServerFiles(dir);
    const migrated=files.load();
    assert.equal(migrated.money,62200);
    assert.equal(migrated.pantry.cucumber,3);
    assert.deepEqual(migrated.garden,initialGarden());
    const {garden}=greenhouse();
    garden.beds[0].plant={crop:'mint',grown:432};
    garden.wetUntil=1629;
    migrated.garden=garden;
    files.save(migrated);
    assert.deepEqual(openServerFiles(dir).load().garden,garden);
    assert.equal(validGarden(garden),true);
    assert.equal(validGarden({...garden,beds:[]}),false);
    assert.equal(validGarden({...garden,seeds:1 as never}),false);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

function inbox(socket:WebSocket){
  const messages:ServerPacket[]=[];
  socket.on('message',(event:RawData)=>messages.push(JSON.parse(event.toString())));
  return async <T extends ServerPacket['type']>(type:T,
    pick:(m:Extract<ServerPacket,{type:T}>)=>boolean=()=>true)=>{
    for(let ticks=0;ticks<500;ticks++){
      const index=messages.findIndex(p=>p.type===type&&pick(p as Extract<ServerPacket,{type:T}>));
      if(index>=0)return messages.splice(index,1)[0] as Extract<ServerPacket,{type:T}>;
      await new Promise(resolve=>setTimeout(resolve,16));
    }
    assert.fail('Garden packet not received: '+type+' '+JSON.stringify(messages.slice(-4)));
  };
}

test('Two WebSocket clients reserve separate beds, reject a competing action, and cancel without consuming seeds',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'simourhome-garden-network-'));
  const files=openServerFiles(dir);
  const {state,garden}=greenhouse();
  garden.seeds.tomato=4;
  Object.assign(state.characters.vlad,GARDEN_BEDS[0].approach);
  Object.assign(state.characters.alina,GARDEN_BEDS[1].approach);
  files.save(state);
  const server=await startServer({port:0,dataDir:dir,requireSoloArrival:true,taskTimeScale:.04});
  const sockets:WebSocket[]=[];
  async function connect(role:CharacterId){
    const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
    sockets.push(ws);
    const next=inbox(ws);
    await once(ws,'open');
    const send=(packet:object)=>ws.send(JSON.stringify(packet));
    send({type:'auth',role,code:files.access[role]});
    await next('ready');
    return {send,next,ws};
  }
  const work=(bed:number):GardenWork=>({type:'garden_work',action:'plant',crop:'tomato',bed,version:0});
  try {
    const v=await connect('vlad'),a=await connect('alina');
    v.send(work(0));
    const left=await v.next('task_started',p=>p.role==='vlad');
    a.send(work(0));
    assert.match((await a.next('error')).reason,/занято/);
    a.send(work(1));
    const right=await a.next('task_started',p=>p.role==='alina');
    assert.equal(files.load().garden?.seeds.tomato,4);
    v.send({type:'pair_arrival',taskId:left.taskId,group:left.arrivalGroup});
    await v.next('task_active',p=>p.taskId===left.taskId);
    a.send({type:'cancel_task',taskId:right.taskId});
    assert.equal((await a.next('task_ended',p=>p.taskId===right.taskId)).outcome,'cancelled');
    assert.equal((await v.next('task_ended',p=>p.taskId===left.taskId)).outcome,'completed');
    const snapshot=await a.next('snapshot',p=>p.state.garden?.beds[0].plant?.crop==='tomato');
    assert.equal(snapshot.state.garden?.beds[1].plant,undefined);
    assert.equal(snapshot.state.garden?.seeds.tomato,3);
    a.send(work(0));
    assert.match((await a.next('error')).reason,/изменилось/);
    a.send(work(1));
    const disconnected=await v.next('task_started',p=>p.role==='alina'&&p.taskId!==right.taskId);
    a.ws.terminate();
    assert.equal((await v.next('task_ended',p=>p.taskId===disconnected.taskId)).outcome,'cancelled');
    assert.equal(files.load().garden?.seeds.tomato,3);
    const returned=await connect('alina');
    returned.send(work(1));
    const retry=await returned.next('task_started',p=>p.role==='alina');
    returned.send({type:'pair_arrival',taskId:retry.taskId,group:retry.arrivalGroup});
    assert.equal((await v.next('task_ended',p=>p.taskId===retry.taskId)).outcome,'completed');
    assert.equal(files.load().garden?.seeds.tomato,2);
    v.send({type:'garden_batch',action:'plant',crop:'tomato'});
    const batch=await v.next('task_started',p=>p.role==='vlad'&&p.taskId!==left.taskId);
    v.send({type:'cancel_task',taskId:batch.taskId});
    await v.next('task_ended',p=>p.taskId===batch.taskId&&p.outcome==='cancelled');
    await v.next('task_queue',p=>p.role==='vlad'&&p.tasks.length===0);
    assert.equal(files.load().garden?.seeds.tomato,2);
  }finally{
    for(const ws of sockets)ws.terminate();
    await server.close();
    rmSync(dir,{recursive:true,force:true});
  }
});

test('Server pause freezes garden progress and restart resumes from the exact game minute',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'simourhome-garden-clock-'));
  const files=openServerFiles(dir);
  const {state,garden}=greenhouse();
  garden.equipment.drip=true;garden.drip=true;
  garden.beds[0].plant={crop:'mint',grown:0};
  files.save(state);
  let now=0;
  let server=await startServer({port:0,dataDir:dir,lifeClock:{now:()=>now,tickMs:600000}});
  let socket:WebSocket|undefined;
  async function connect(){
    const ws=socket=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
    const next=inbox(ws);
    await once(ws,'open');
    const send=(packet:object)=>ws.send(JSON.stringify(packet));
    send({type:'auth',role:'vlad',code:files.access.vlad});
    return {send,next,first:await next('ready')};
  }
  try{
    const first=await connect();
    now=20000;
    first.send({type:'pause_toggle'});
    await first.next('time_status',p=>p.status.paused===true);
    assert.equal(files.load().garden?.beds[0].plant?.grown,10);
    now+=240000;
    first.send({type:'pause_toggle'});
    await first.next('time_status',p=>!p.status.paused);
    assert.equal(files.load().garden?.beds[0].plant?.grown,10);
    socket?.terminate();
    await server.close();
    now+=1200000;
    server=await startServer({port:0,dataDir:dir,lifeClock:{now:()=>now,tickMs:600000}});
    const restarted=await connect();
    assert.equal(restarted.first.state.garden?.beds[0].plant?.grown,10);
    now+=8000;
    restarted.send({type:'pause_toggle'});
    await restarted.next('time_status',p=>p.status.paused===true);
    assert.equal(files.load().garden?.beds[0].plant?.grown,14);
  }finally{
    socket?.terminate();
    await server.close();
    rmSync(dir,{recursive:true,force:true});
  }
});
