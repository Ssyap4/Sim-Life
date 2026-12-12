import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';
import { initialState, type CharacterId, type ServerPacket } from '../../src/shared/protocol';
import { DOG_LEASHES } from '../../src/shared/petShop';
import { DOG_WALK_ROUTES, dogWalkDuration, dogWalkFrame, walkLength } from '../../src/shared/districtDogWalk';
import { DISTRICT_OFFSET_Z, DISTRICT_PATHS, DISTRICT_PLAZA } from '../../src/shared/district';
import { RESIDENTIAL_LOTS, RESIDENTIAL_WING } from '../../src/shared/residentialHomes';
import { PetActor } from '../../src/game/PetActor';
import { approachFor, floorFor, placeObstacles, stationById } from '../../src/shared/locations';
import { segmentIsClear } from '../../src/game/navigation';
import { applyWorld, validWorld } from '../locations';
import { advanceDistrictDogWalk, detourDistrictDogWalk, districtRouteLegs, returnDistrictDogWalk, selectDistrictDogLeash, startDistrictDogWalk } from '../districtDogWalk';
import { openServerFiles } from '../storage';
import { startServer } from '../server';

function household() {
  const state=initialState();
  state.autonomy={vlad:'off',alina:'off'};
  state.money=100000;
  return state;
}

function geared(){
  const state=household();
  state.world.dogWalkInventory={owned:DOG_LEASHES.map(p=>p.id),selected:{}};
  return state;
}

test('existing shared pet-shop checkout buys each leash once and saves all three',()=>{
  let state=household();
  const cash=stationById('petshop','pet-cash')!;
  state.world.places={vlad:'petshop',alina:'petshop'};
  for(const role of ['vlad','alina'] as const)Object.assign(state.characters[role],approachFor(cash,role));
  for(const product of DOG_LEASHES){
    const command={type:'pet_cart_pay',lines:[{id:product.id,quantity:1}],
      sequence:state.world.sequence.vlad,expectedMoney:state.money,expectedTotal:product.price};
    const tooLittle={...state,money:1};
    assert.equal(applyWorld(tooLittle,'vlad',{...command,expectedMoney:1}).ok,false);
    assert.equal(applyWorld(state,'vlad',{...command,lines:[{id:product.id,quantity:2}],expectedTotal:product.price*2}).ok,false);
    const purchase=applyWorld(state,'vlad',command);
    assert.ok(purchase.ok);
    assert.equal(purchase.state.money,state.money-product.price);
    state=purchase.state;
    assert.equal(applyWorld(state,'alina',{...command,sequence:state.world.sequence.alina,expectedMoney:state.money}).ok,false);
    assert.ok(selectDistrictDogLeash(state,'alina',product.id));
  }
  assert.equal(state.world.dogWalkInventory?.selected.alina,'hunter-premium');
  assert.equal(selectDistrictDogLeash(state,'vlad','other'),false);
  assert.ok(validWorld(state.world));
  const folder=mkdtempSync(join(tmpdir(),'dog143-inventory-'));
  try{
    const files=openServerFiles(folder);
    files.save(household());
    assert.equal(files.load().world.dogWalkInventory,undefined);
    files.save(state);
    assert.deepEqual(files.load().world.dogWalkInventory,state.world.dogWalkInventory);
  }finally{rmSync(folder,{recursive:true,force:true});}
});

test('three distinct 120–180 second circuits use clear continuous routes and three varied grass stops',()=>{
  const ends=new Set<string>();
  for(const [index,route] of DOG_WALK_ROUTES.entries()){
    const legs=districtRouteLegs(route,0)??districtRouteLegs(route,1);
    assert.ok(legs,route);
    assert.ok(legs.reduce((sum,leg)=>sum+walkLength(leg.owner),0)>102);
    const points=legs.filter(leg=>leg.phase==='mark').map(leg=>leg.dog!.from);
    assert.equal(new Set(points.map(p=>JSON.stringify(p))).size,3);
    ends.add(JSON.stringify(points));
    for(const variation of [0,1]){
      const plan=districtRouteLegs(route,variation);
      assert.ok(plan,route+' variation '+variation);
      for(const stop of plan.filter(leg=>leg.phase==='mark')){
        const {x,z:worldZ}=stop.dog!.from;
        const z=worldZ-DISTRICT_OFFSET_Z;
        assert.ok(![...DISTRICT_PATHS,DISTRICT_PLAZA].some(p=>Math.abs(p.x-x)<p.w/2+.10&&Math.abs(p.z-z)<p.d/2+.10));
        assert.ok(!RESIDENTIAL_LOTS.some(lot=>Math.abs(lot.bayX-x)<1.17&&Math.abs(z-(RESIDENTIAL_WING.walkZ-.09))<1.8));
      }
    }
    const state=geared();
    let called=0;
    const walk=startDistrictDogWalk(state,'vlad',()=>called++===0?0:(index+.15)/3);
    assert.ok(typeof walk!=='string',String(walk));
    assert.equal(walk.route,route);
    const duration=dogWalkDuration(walk);
    assert.ok(duration>=120000&&duration<=180000,String(duration));
    const obstacles=placeObstacles('district'),floor=floorFor('district');
    for(const leg of walk.legs.filter(leg=>leg.place==='district')){
      for(const path of [leg.owner,leg.dog!])for(const [i,p] of path.path.entries()){
        assert.ok(segmentIsClear(path.path[i-1]??path.from,p,obstacles,floor),route+' '+leg.phase);
      }
    }
    for(let ms=0;ms<duration;ms+=90){
      const f=dogWalkFrame(walk,ms),next=dogWalkFrame(walk,ms+90);
      if(f.place!=='district'||next.place!=='district')continue;
      assert.ok(Math.hypot(f.owner.point.x-f.dog.point.x,f.owner.point.z-f.dog.point.z)<1.32);
      assert.ok(segmentIsClear(f.owner.point,f.dog.point,obstacles,floor),route+' tether @'+ms);
    }
  }
  assert.equal(ends.size,3);
});

test('no leash, locked dog, two owners, no replay benefits and three actual toilet stops',()=>{
  assert.match(String(startDistrictDogWalk(household(),'vlad')),/купи поводок/);
  const state=geared();
  state.world.dogWalker='alina';
  assert.match(String(startDistrictDogWalk(state,'vlad')),/занят/);
  state.world.dogWalker=null;
  const walk=startDistrictDogWalk(state,'alina',()=>.5);
  assert.ok(typeof walk!=='string',String(walk));
  assert.equal(walk.owner,'alina');
  assert.match(String(startDistrictDogWalk(state,'vlad')),/занят/);
  assert.equal(selectDistrictDogLeash(state,'alina','hunter-premium'),false);
  assert.equal(returnDistrictDogWalk(state,'vlad',walk.id),false);
  state.pets.verdell.bladder=28;
  let time=0;
  let checks=0;
  const balance=state.money, happiness=state.pets.verdell.happiness;
  for(const leg of walk.legs){
    time+=leg.ms;
    advanceDistrictDogWalk(state,time-walk.elapsed);
    if(leg.phase==='mark'){
      assert.equal(walk.completedStops,++checks);
      assert.equal(state.pets.verdell.bladder,checks===1?100:64);
      state.pets.verdell.bladder=64;
    }
  }
  assert.equal(checks,3);
  assert.equal(state.world.places.alina,'home');
  assert.equal(state.world.dogWalker,null);
  assert.equal(state.money,balance);
  assert.equal(state.pets.verdell.happiness,happiness+9);
  assert.equal(advanceDistrictDogWalk(state,300000),false);
  assert.equal(state.pets.verdell.happiness,happiness+9);
  const again=startDistrictDogWalk(state,'alina',()=>.5);
  assert.ok(typeof again!=='string');
  assert.notEqual(again.route,walk.route);
});

test('return follows a real route from the sampled position and reloads in either scene',()=>{
  const state=geared(),walk=startDistrictDogWalk(state,'vlad',()=>.5);
  assert.ok(typeof walk!=='string');
  const folder=mkdtempSync(join(tmpdir(),'dog143-active-'));
  try{
    const files=openServerFiles(folder);
    files.save(state);
    assert.deepEqual(files.load().world.districtDogWalk,walk);
    advanceDistrictDogWalk(state,36000);
    assert.equal(state.world.places.vlad,'district');
    files.save(state);
    assert.deepEqual(files.load().world.districtDogWalk,walk);
    const from=dogWalkFrame(walk).owner.point;
    assert.ok(returnDistrictDogWalk(state,'vlad',walk.id));
    assert.deepEqual(dogWalkFrame(walk).owner.point,from);
    assert.ok(walk.legs[0].owner.path.length);
    assert.ok(returnDistrictDogWalk(state,'vlad',walk.id));
    assert.equal(walk.elapsed,0);
    advanceDistrictDogWalk(state,dogWalkDuration(walk));
    assert.equal(state.world.places.vlad,'home');
    assert.equal(state.world.districtDogWalk,undefined);
    assert.equal(state.pets.verdell.parkPosition,undefined);
    assert.ok(validWorld(state.world));
  }finally{rmSync(folder,{recursive:true,force:true});}
});

test('a standing pedestrian can be bypassed without moving the pair when replanning',()=>{
  const state=geared();
  const walk=startDistrictDogWalk(state,'vlad',()=>.05);
  assert.ok(typeof walk!=='string');
  const first=walk.legs.findIndex(leg=>leg.place==='district');
  const entry=walk.legs.slice(0,first).reduce((total,leg)=>total+leg.ms,0);
  let replanned=false;
  for(let elapsed=entry+2900;elapsed<entry+8000;elapsed+=450){
    const fixture=structuredClone(walk);
    fixture.elapsed=elapsed;
    const before=dogWalkFrame(fixture);
    const blocker=dogWalkFrame(fixture,elapsed+900).owner.point;
    if(!detourDistrictDogWalk(fixture,blocker))continue;
    const after=dogWalkFrame(fixture);
    assert.deepEqual(after.owner.point,before.owner.point);
    assert.deepEqual(after.dog.point,before.dog.point);
    assert.equal(fixture.elapsed,elapsed);
    assert.equal(fixture.completedStops,0);
    replanned=true;
    break;
  }
  assert.ok(replanned);
});

test('both WebSocket clients receive one active walk, respect pause and recover after reconnect',async()=>{
  const folder=mkdtempSync(join(tmpdir(),'dog143-coop-')),files=openServerFiles(folder);
  files.save(geared());
  const server=await startServer({port:0,dataDir:folder,testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000},
    autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
  const sockets:WebSocket[]=[];
  async function connect(role:CharacterId){
    const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
    sockets.push(ws);
    const inbox:ServerPacket[]=[];
    ws.on('message',message=>inbox.push(JSON.parse(message.toString())));
    const send=(packet:object)=>ws.send(JSON.stringify(packet));
    async function take<T extends ServerPacket['type']>(type:T,predicate:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
      const until=Date.now()+6500;
      while(Date.now()<until){
        const index=inbox.findIndex(p=>p.type===type&&predicate(p as Extract<ServerPacket,{type:T}>));
        if(index!==-1)return inbox.splice(index,1)[0] as Extract<ServerPacket,{type:T}>;
        await new Promise(resolve=>setTimeout(resolve,10));
      }
      throw new Error('Missing '+type);
    }
    await once(ws,'open');
    send({type:'auth',role,code:'TEST-LOCAL-NO-CODES'});
    return {ws,send,take,ready:await take('ready')};
  }
  try{
    const vlad=await connect('vlad'),alina=await connect('alina');
    vlad.send({type:'district_dog_start'});
    const frame=await vlad.take('snapshot',p=>!!p.state.world.districtDogWalk);
    const walk=frame.state.world.districtDogWalk!;
    await alina.take('snapshot',p=>p.state.world.districtDogWalk?.id===walk.id);
    alina.send({type:'district_dog_start'});
    await alina.take('error');
    vlad.send({type:'district_dog_start'});
    await vlad.take('error');
    const tick=await vlad.take('district_dog_clock',p=>p.elapsed>500);
    await alina.take('district_dog_clock',p=>p.id===tick.id&&p.elapsed===tick.elapsed);
    // The other resident is free to prepare their own leash. This must not
    // change the running walk, its selected product or elapsed time.
    alina.send({type:'district_dog_select',leash:'hunter-premium'});
    const selected=await vlad.take('snapshot',p=>p.state.world.dogWalkInventory?.selected.alina==='hunter-premium');
    assert.equal(selected.state.world.districtDogWalk?.id,walk.id);
    assert.equal(selected.state.world.districtDogWalk?.leash,walk.leash);
    assert.ok(selected.state.world.districtDogWalk!.elapsed>=tick.elapsed);
    await vlad.take('district_dog_clock',p=>p.id===walk.id&&p.elapsed>=tick.elapsed);
    vlad.send({type:'pause_toggle'});
    await alina.take('time_status',p=>!!p.status.pauseRequestedBy);
    alina.send({type:'pause_reply',accept:true});
    const held=await vlad.take('district_dog_clock',p=>!p.running);
    await new Promise(resolve=>setTimeout(resolve,250));
    vlad.send({type:'pause_toggle'});
    await vlad.take('district_dog_clock',p=>p.running&&p.elapsed===held.elapsed);
    vlad.ws.close();
    await once(vlad.ws,'close');
    const returned=await connect('vlad');
    assert.equal(returned.ready.state.world.districtDogWalk?.id,walk.id);
    assert.ok(returned.ready.state.world.districtDogWalk!.elapsed>=held.elapsed);
  }finally{
    sockets.forEach(socket=>socket.terminate());
    await server.close();
    rmSync(folder,{recursive:true,force:true});
  }
});

test('Verdell lowers his muzzle and shifts his weight, alternates hind legs and sprays only after paw contact',async()=>{
  const {districtDogMotion}=await import('../../src/game/DistrictDogMotion');
  const sniff=districtDogMotion('sniff',.95,1,0);
  assert.ok(sniff.headHeight>.30&&sniff.headPitch>.57);
  assert.equal(districtDogMotion('sniff',2.4,1,0).headHeight,0);
  const left=districtDogMotion('mark',1.8,-1,0),right=districtDogMotion('mark',1.8,1,0);
  assert.equal(left.hipShift,-right.hipShift);
  assert.ok(left.mark>.99&&left.hipRoll>0&&right.hipRoll<0);
  assert.equal(districtDogMotion('mark',4.45,1,0).mark,0);
  const first=districtDogMotion('scratch',.40,1,0);
  const second=districtDogMotion('scratch',.86,1,0);
  assert.equal(first.strikeSide,1);
  assert.equal(second.strikeSide,-1);
  assert.ok(first.sprayTime>=0&&first.sprayTime<.23);
  assert.ok(districtDogMotion('scratch',.25,1,0).sprayTime<0);
  assert.ok(districtDogMotion('clip',.64,1,.5).tailWeight>.25);
  assert.ok(districtDogMotion('resume',.50,1,.5).headYaw>.35);
});

test('the actual Verdell rig supports his weight on three paws for either marked side',()=>{
  for(const side of [-1,1]){
    const dog=new PetActor('verdell');
    for(let i=0;i<60;i++){
      dog.root.position.y=0;
      dog.setDistrictWalkMotion('mark',i*30,side);
      dog.update(.03);
      dog.groundDistrictPaws();
    }
    const heights=dog.districtPawHeights();
    assert.equal(heights.length,4);
    const raised=side>0?3:1;
    assert.ok(heights[raised]>.14);
    for(const [i,y] of heights.entries())if(i!==raised)assert.ok(y>=.005&&y<=.035,String(y));
  }
});

test('walk collar has a real moving attachment ring and hides after removal',async()=>{
  const {Vector3}=await import('three');
  const dog=new PetActor('verdell');
  dog.setDistrictCollar('flexi-new-classic');
  const collar=dog.root.getObjectByName('Verdell walk collar')!;
  const ring=dog.root.getObjectByName('Verdell leash ring')!;
  assert.ok(collar.visible&&ring);
  for(const [x,z,yaw] of [[1,2,0],[4,-3,Math.PI/2]]){
    dog.root.position.set(x,0,z);
    dog.root.rotation.y=yaw;
    dog.update(.03);
    const anchor=dog.districtCollar(new Vector3());
    assert.ok(anchor.distanceTo(ring.getWorldPosition(new Vector3()))<1e-6);
    assert.ok(anchor.y>.35&&anchor.y<.8);
  }
  dog.setDistrictCollar(undefined);
  assert.equal(collar.visible,false);
  dog.setDistrictCollar('hunter-premium');
  assert.equal(collar.visible,true);
  assert.equal(dog.root.getObjectByName('Verdell walk collar'),collar);
});