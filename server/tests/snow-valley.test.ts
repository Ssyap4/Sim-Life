import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync,rmSync } from 'node:fs';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import WebSocket from 'ws';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { initialState,type CharacterId,type GameState,type ServerPacket } from '../../src/shared/protocol';
import { approachFor,clockMinutes,doorwayArrival,floorFor,placeObstacles,stationById,STATIONS } from '../../src/shared/locations';
import { snowAccess,snowMeal,snowNextMeal,snowSkateFrame,snowTubeFrame,snowTubeStage,snowSkateActive,snowInnerHand,snowSkateScale,SNOW_SKATE_CONTACT,snowBallFrame,snowBuildStage,SNOW_PET_IDLE,snowDogWalkFrame,snowWalkClearance,SNOW_BED_CONTACT,newSnowTubeRun,snowTubeRaceSummary,snowActivity,snowGameAction,SNOW_PS5_GAMES,snowPair,snowResource,snowScore,snowWeather,SNOW_PASSES,SNOW_PETS } from '../../src/shared/snowValley';
import { findRoute,pointIsClear,segmentIsClear } from '../../src/game/navigation';
import { applyWorld,validWorld } from '../locations';
import { leaveSnowValley,snowCheckout,snowLocalActivity,snowTransaction,snowTrip } from '../snowValley';
import { runPetRoutines } from '../pets';
import {CONSOLE_GAMES,consoleGames} from '../../src/shared/consoleCatalog';
import {planTask} from '../tasks';
import { startServer } from '../server';
import { openServerFiles } from '../storage';

const roles=['vlad','alina'] as const;
function household(){const state=initialState();state.money=100_000;return state;}
function booking(s=household(),withPets=true,solo=false){
  const result=snowTrip(s,'vlad','day',withPets,solo);
  assert.ok(result.ok);return result.state;
}

test('every station is reachable from the entrance and within the snow-valley floor',()=>{
  const floor=floorFor('snow-valley'),blocks=placeObstacles('snow-valley');
  for(const role of roles){
    const from=doorwayArrival('snow-valley','district',role);
    const points=STATIONS['snow-valley'].map(station=>({id:station.id,...approachFor(station,role)}));
    for(const to of points){
      assert.ok(pointIsClear(to,blocks,floor),role+' approach blocked at '+to.id);
      const path=findRoute(from,to,blocks,floor);
      assert.ok(path,role+' path missing to '+to.id);
      assert.ok(path.every((p,i)=>segmentIsClear(i?path[i-1]:from,p,blocks,floor)));
    }
  }
});

test('one household charge per stay, independent persistent state and single-player support',()=>{
  const source=household(),state=booking(source);
  assert.equal(state.money,source.money-SNOW_PASSES.day.price);
  assert.deepEqual(state.world.snowValley?.guests,roles);
  assert.equal(state.world.resort,undefined);
  assert.ok(validWorld(state.world));
  assert.equal(snowTrip(state,'alina','day',false).ok,false);
  assert.equal(snowTrip({...source,money:22_899},'vlad','day').ok,false);
  const solo=booking(source,false,true);
  assert.equal(solo.world.places.alina,'home');
  assert.equal(solo.world.snowValley?.pets,undefined);
});

test('extension retries are idempotent and preserve history and animals',()=>{
  const state=booking(),until=state.world.snowValley!.until;
  const command={type:'snow_extend',pass:'day',previousUntil:until};
  const extended=snowTransaction(state,'vlad',command,true);
  assert.ok(extended.ok);
  assert.equal(extended.state.world.snowValley?.until,until+1440);
  assert.deepEqual(extended.state.world.snowValley?.pets,state.world.snowValley?.pets);
  const retry=snowTransaction(extended.state,'vlad',command,true);
  assert.ok(retry.ok);
  assert.equal(retry.state.money,extended.state.money);
  assert.equal(snowTransaction(extended.state,'alina',command,true).ok,false);
  assert.equal(snowTransaction(state,'alina',command,false).ok,false);
});

test('three scheduled meals wait for staff and can be collected once per role',()=>{
  let state=household();
  state.clock.minute=460;
  state=booking(state);
  for(const [minute,meal,action] of [[480,'breakfast','snowBreakfast'],[780,'lunch','snowLunch'],[1140,'dinner','snowDinner']] as const){
    state.clock.minute=minute;
    assert.equal(snowMeal(state)?.served,false);
    assert.equal(snowLocalActivity(state,'vlad',action,'snow-dining',true).ok,false);
    state.clock.minute+=6;
    assert.equal(snowMeal(state)?.meal,meal);
    assert.equal(snowLocalActivity(state,'vlad',action,'snow-dining',false).ok,false);
    for(const role of roles){
      const eaten=snowLocalActivity(state,role,action,'snow-dining',true);
      assert.ok(eaten.ok);state=eaten.state;
      assert.equal(snowLocalActivity(state,role,action,'snow-dining',true).ok,false);
    }
  }
  assert.ok(validWorld(state.world));
});

test('paid drinks have one outstanding order per guest, target and delay',()=>{
  const state=booking(),order={type:'snow_order',item:'chocolate',target:'tub'};
  const result=snowTransaction(state,'vlad',order,true);
  assert.ok(result.ok);
  assert.equal(result.state.money,state.money-390);
  assert.equal(snowTransaction(result.state,'vlad',order,true).ok,false);
  assert.equal(snowLocalActivity(result.state,'vlad','snowTubOrder','snow-tub',true).ok,false);
  result.state.clock.minute+=7;
  const consumed=snowLocalActivity(result.state,'vlad','snowTubOrder','snow-tub',true);
  assert.ok(consumed.ok);
  assert.equal(consumed.state.money,result.state.money);
  assert.equal(consumed.state.world.snowValley?.orders.vlad,undefined);
});

test('solo return transfers the car and last checkout returns pets after activity',()=>{
  const state=booking();
  Object.assign(state.characters.vlad,approachFor(stationById('snow-valley','snow-valley-exit')!,'vlad'));
  const returned=applyWorld(state,'vlad',{type:'travel',place:'district',via:'snow-valley-exit'},true);
  assert.ok(returned.ok);
  assert.equal(returned.state.world.carDriver,'alina');
  assert.deepEqual(returned.state.world.snowValley!.guests,['alina']);
  assert.equal(returned.state.world.snowValley!.pets?.length,2);
  assert.ok(validWorld(returned.state.world));
  const later=returned.state;later.clock.day+=1;
  assert.equal(snowAccess(later,'alina'),false);
  assert.deepEqual(snowCheckout(later,()=>true),[]);
  assert.deepEqual(snowCheckout(later,()=>false),['alina']);
  assert.equal(later.world.snowValley,undefined);
  assert.equal(later.world.carDriver,undefined);
  leaveSnowValley(later,'alina');
  assert.ok(validWorld(later.world));
});

test('legacy saves and a saved winter visit preserve old systems across a reopen',()=>{
  const dir=mkdtempSync(join(tmpdir(),'snow-valley-test-'));
  try{
    const files=openServerFiles(dir),old=household();
    old.garden!.installed=true;old.garden!.equipment.kit=true;old.garden!.seeds.tomato=9;
    files.save(old);
    const reloaded=openServerFiles(dir).load();
    assert.equal(reloaded.world.snowValley,undefined);
    assert.deepEqual(reloaded.garden,old.garden);
    const state=booking(reloaded);
    files.save(state);
    const reopened=openServerFiles(dir).load();
    assert.deepEqual(reopened.world.snowValley,state.world.snowValley);
    assert.deepEqual(reopened.garden,old.garden);
    assert.deepEqual(reopened.flagship,old.flagship);
    assert.deepEqual(reopened.careers,old.careers);
    assert.equal(clockMinutes(reopened.clock),clockMinutes(old.clock));
    assert.deepEqual(reopened.furnishing,old.furnishing);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('the two winter sports lanes remain separated during paired animation',()=>{
  for(let t=0;t<=48;t+=.25){
    const v=snowTubeFrame('vlad',t),a=snowTubeFrame('alina',t);
    assert.ok(a.x-v.x>2.2);assert.equal(v.z,a.z);
    const vs=snowSkateFrame('vlad',t,true),as=snowSkateFrame('alina',t,true);
    assert.ok(Math.hypot(vs.x-as.x,vs.z-as.z)>.72);
  }
});


test('winter pet care uses independent supplies and clear paths while the household stays unchanged',()=>{
  const state=booking(),original=structuredClone(state.petFood),now=clockMinutes(state.clock);
  state.pets.simba.satiety=21;state.pets.simba.bladder=95;
  runPetRoutines(state,1,now,new Set());
  assert.equal(state.world.snowValley?.petCare?.simba?.kind,'eat');
  runPetRoutines(state,7,now+7,new Set());
  assert.equal(state.world.snowValley?.petSupplies?.simba,11);
  assert.deepEqual(state.petFood,original);
  for(const pet of Object.values(SNOW_PETS)){
    assert.ok(findRoute(pet.feed,pet.toilet,placeObstacles('snow-valley'),floorFor('snow-valley')));
  }
  assert.equal(snowWeather({day:97,minute:800}).kind,'snow');
  assert.equal(snowWeather({day:98,minute:800}).kind,'overcast');
  assert.equal(snowWeather({day:99,minute:800}).kind,'clear');
});

test('sports cues are limited to the active timing window and counted once',()=>{
  const hits=new Set<number>();
  assert.equal(snowScore('snowTube',1,0,hits),false);
  assert.equal(snowScore('snowTube',12,0,hits),true);
  assert.equal(snowScore('snowTube',12,0,hits),false);
  assert.equal(snowScore('snowTogetherTube',22,1,hits),true);
  assert.equal(snowScore('snowTogetherSkate',48,2,hits),false);
  assert.deepEqual([...hits],[0,1]);
});

test('winter pet rest restores energy on the clock and dog treats share the daily limit',()=>{
  let state=booking();
  state.pets.simba.energy=50;
  const rest=snowLocalActivity(state,'vlad','snowPetRest','snow-pets',true);
  assert.ok(rest.ok);state=rest.state;
  assert.equal(state.pets.simba.energy,50);
  assert.equal(state.world.snowValley?.petCare?.simba?.kind,'sleep');
  runPetRoutines(state,13,clockMinutes(state.clock)+13,new Set());
  assert.ok(state.pets.simba.energy>90);
  state.pets.verdell.treats={day:state.clock.day,used:2};
  const treat=snowLocalActivity(state,'vlad','snowPetTreat','snow-pets',true);
  assert.ok(treat.ok);
  assert.equal(treat.state.pets.verdell.treats?.used,3);
  assert.equal(snowLocalActivity(treat.state,'alina','snowPetTreat','snow-pets',true).ok,false);
  assert.equal(snowLocalActivity(booking(household(),false,true),'vlad','snowDogSnow','snow-walk',true).ok,false);
});

async function winterLive(initial:GameState){
  const dir=mkdtempSync(join(tmpdir(),'snow-valley-live-'));
  const save=openServerFiles(dir);
  initial.autonomy={vlad:'off',alina:'off'};
  save.save(initial);
  const options={port:0,host:'127.0.0.1',dataDir:dir,testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}};
  let server=await startServer(options);
  const clients=new Set<WebSocket>();
  async function connect(role:CharacterId){
    const sock=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
    clients.add(sock);
    sock.on('close',()=>clients.delete(sock));
    const packets:ServerPacket[]=[];
    sock.on('message',raw=>packets.push(JSON.parse(String(raw))));
    await once(sock,'open');
    const send=(message:object)=>sock.send(JSON.stringify(message));
    const find=async <T extends ServerPacket['type']>(type:T,predicate:(message:Extract<ServerPacket,{type:T}>)=>boolean=()=>true)=>{
      const end=Date.now()+3200;
      do{
        const index=packets.findIndex(packet=>packet.type===type&&predicate(packet as Extract<ServerPacket,{type:T}>));
        if(index!==-1)return packets.splice(0,index+1).at(-1) as Extract<ServerPacket,{type:T}>;
        await delay(20);
      }while(Date.now()<end);
      throw new Error('Packet missing: '+type);
    };
    send({type:'auth',role,code:'TEST-LOCAL-NO-CODES'});
    const ready=await find('ready');
    return {send,find,sock,ready};
  }
  async function stop(){clients.forEach(socket=>socket.terminate());await server.close();}
  return {save,connect,async restart(){await stop();server=await startServer(options);},
    async close(){await stop();rmSync(dir,{recursive:true,force:true});}};
}

test('two actual sockets must confirm matching tariffs before charging or recording a car ride',async()=>{
  const {save,connect,close}=await winterLive(household());
  try{
    const v=await connect('vlad'),a=await connect('alina');
    v.send({type:'snow_trip',pass:'day',pets:true});
    await a.find('world_event',p=>p.message.includes('предлагает поехать'));
    assert.equal(save.load().money,100_000);
    a.send({type:'snow_trip',pass:'weekend',pets:true});
    await v.find('world_event',p=>p.message.includes('предлагает поехать'));
    assert.equal(save.load().money,100_000);
    v.send({type:'snow_trip',pass:'weekend',pets:true});
    const arrived=await a.find('snapshot',p=>p.state.world.places.alina==='snow-valley');
    assert.equal(arrived.state.money,58_100);
    assert.deepEqual(arrived.state.world.snowValley?.guests,roles);
    for(const role of roles)assert.equal(arrived.state.world.carRides?.[role]?.to,'snow-valley');
    assert.equal(save.load().world.snowValley?.guests.length,2);
  }finally{await close();}
});

test('pausing and cancelling a winter activity preserve the stay for reconnect and server restart',async()=>{
  const state=booking(household(),true,true);
  Object.assign(state.characters.vlad,approachFor(stationById('snow-valley','snow-snow')!,'vlad'));
  const live=await winterLive(state);
  try{
    const player=await live.connect('vlad');
    player.send({type:'local_activity',station:'snow-snow',action:'snowBuild'});
    const task=await player.find('task_started',p=>p.role==='vlad');
    player.send({type:'pause_toggle'});
    await player.find('time_status',p=>p.status.paused===true);
    player.send({type:'pause_toggle'});
    await player.find('time_status',p=>!p.status.paused);
    player.send({type:'cancel_task',taskId:task.taskId});
    await player.find('task_ended',p=>p.taskId===task.taskId&&p.outcome==='cancelled');
    assert.equal(live.save.load().world.snowValley?.snowman,false);
    const closed=once(player.sock,'close');player.sock.close();await closed;
    const reconnected=await live.connect('vlad');
    assert.deepEqual(reconnected.ready.state.world.snowValley,state.world.snowValley);
    await live.restart();
    const restarted=await live.connect('vlad');
    assert.equal(restarted.ready.state.world.places.alina,'home');
    assert.deepEqual(restarted.ready.state.world.snowValley,state.world.snowValley);
  }finally{await live.close();}
});

test('reception shows the imminent meal during the staff preparation window',()=>{
  const state=booking();
  state.clock.minute=481;
  assert.equal(snowMeal(state)?.served,false);
  assert.deepEqual(snowNextMeal(state),{meal:'breakfast',at:clockMinutes(state.clock)+5});
  state.clock.minute=486;
  assert.equal(snowMeal(state)?.served,true);
  assert.equal(snowNextMeal(state)?.meal,'lunch');
  state.clock.day+=1;
  assert.equal(snowNextMeal(state),undefined);
});

test('repeated winter sports spend energy even while positive rewards cool down',()=>{
  let state=booking();
  state.characters.vlad.energy=80;
  state.characters.vlad.fun=20;
  const first=snowLocalActivity(state,'vlad','snowTube','snow-tubing',true);
  assert.ok(first.ok);state=first.state;
  assert.equal(state.characters.vlad.energy,75);
  assert.equal(state.characters.vlad.fun,48);
  const second=snowLocalActivity(state,'vlad','snowTube','snow-tubing',true);
  assert.ok(second.ok);
  assert.equal(second.state.characters.vlad.energy,70);
  assert.equal(second.state.characters.vlad.fun,48);
});
test('tube pose follows slope and releases both grip and seated pose at the end',()=>{
  assert.equal(snowTubeStage(0).seated,0);
  assert.equal(snowTubeStage(0).walking,true);
  assert.equal(snowTubeStage(5).seated,1);
  assert.equal(snowTubeStage(26).walking,false);
  assert.equal(snowTubeStage(42).seated,0);
  assert.equal(snowTubeStage(42).walking,true);
  for(let t=0;t<=42;t+=.25){
    const f=snowTubeFrame('vlad',t);
    assert.ok(f.pitch>=0&&f.pitch<.4);
    assert.ok(snowTubeStage(t).seated>=0&&snowTubeStage(t).seated<=1);
  }
  assert.ok(snowTubeFrame('vlad',5).pitch>snowTubeFrame('vlad',36).pitch);
});

test('winter skate props are active only on ice and pair uses the two inner hands',()=>{
  assert.equal(snowSkateActive(3.99),false);
  assert.equal(snowSkateActive(4),true);
  assert.equal(snowSkateActive(42.99),true);
  assert.equal(snowSkateActive(43),false);
  for(let t=4;t<43;t+=.25){
    const v=snowSkateFrame('vlad',t,true),a=snowSkateFrame('alina',t,true);
    assert.equal(snowInnerHand(v,a),0);
    assert.equal(snowInnerHand(a,v),1);
  }
  assert.ok(snowSkateScale('alina')<snowSkateScale('vlad'));
  assert.ok(SNOW_SKATE_CONTACT.ankle>SNOW_SKATE_CONTACT.blade);
});

test('snowball play alternates actual owners and preserves solo Alina throws',()=>{
  for(let t=0;t<32;t+=.05){
    const v=snowBallFrame('vlad',t,true),a=snowBallFrame('alina',t,true);
    assert.ok(!(v.held&&a.held));assert.ok(!(v.flight&&a.flight));
    assert.ok(v.progress>=0&&v.progress<=1&&a.progress>=0&&a.progress<=1);
  }
  assert.equal(snowBallFrame('vlad',1,true).flight,true);
  assert.equal(snowBallFrame('alina',5,true).flight,true);
  assert.equal(snowBallFrame('alina',1,false).flight,true);
  assert.equal(snowBallFrame('vlad',5,true).reacting,true);
});
test('completed snowman remains visible during repeat play and pet idle targets stay inside chalet',()=>{
  assert.equal(snowBuildStage(0,38,false),0);
  assert.equal(snowBuildStage(38,38,false),4);
  assert.equal(snowBuildStage(0,38,true),4);
  const blocks=placeObstacles('snow-valley'),floor=floorFor('snow-valley');
  for(const id of ['verdell','simba'] as const)for(const p of SNOW_PET_IDLE[id]){
    assert.ok(p.x>-13.6&&p.x<-3.2&&p.z>-10.9&&p.z<.4);
    assert.ok(findRoute(SNOW_PETS[id].feed,p,blocks,floor),id+JSON.stringify(p));
  }
});

test('dog walk follows the same clear trail for the resident and dog and returns to the actual station',()=>{
  const floor=floorFor('snow-valley'),blocks=placeObstacles('snow-valley');
  for(const role of ['vlad','alina'] as const){
    const station=approachFor(stationById('snow-valley','snow-walk')!,role);
    const start=snowDogWalkFrame(role,0),end=snowDogWalkFrame(role,78);
    assert.ok(Math.hypot(start.x-station.x,start.z-station.z)<.001);
    assert.ok(Math.hypot(start.x-end.x,start.z-end.z)<.001);
    assert.ok(snowDogWalkFrame(role,9).z<start.z-4);
    for(let t=0;t<=78;t+=.25){
      const f=snowDogWalkFrame(role,t),dog={x:f.dogX,z:f.dogZ};
      assert.ok(pointIsClear(f,blocks,floor),role+' resident '+JSON.stringify(f));
      assert.ok(pointIsClear(dog,blocks,floor),role+' dog '+JSON.stringify(dog));
      assert.ok(Math.hypot(f.x-dog.x,f.z-dog.z)>.6);
      if(t>0){const prev=snowDogWalkFrame(role,t-.25);
        assert.ok(segmentIsClear(prev,f,blocks,floor));
        assert.ok(segmentIsClear({x:prev.dogX,z:prev.dogZ},dog,blocks,floor));
      }
    }
  }
});

test('cafe counter accepts actual paid orders while a distant visitor cannot buy',()=>{
  const state=booking(),counter=stationById('snow-valley','snow-cafe-counter')!;
  const command={type:'snow_order',target:'cafe',item:'chocolate'};
  assert.equal(applyWorld(state,'vlad',command,true).ok,false);
  Object.assign(state.characters.vlad,approachFor(counter,'vlad'));
  const paid=applyWorld(state,'vlad',command,true);
  assert.ok(paid.ok);assert.equal(paid.state.money,state.money-390);
  assert.equal(paid.state.world.snowValley?.orders.vlad?.target,'cafe');
  assert.equal(applyWorld(paid.state,'vlad',command,true).ok,false);
  paid.state.clock.minute+=4;
  const eaten=snowLocalActivity(paid.state,'vlad','snowCafeOrder','snow-cafe',true);
  assert.ok(eaten.ok);assert.equal(eaten.state.world.snowValley?.orders.vlad,undefined);
  assert.equal(eaten.state.money,paid.state.money);
});

test('all PS5 titles are included in chalet, with correct multiplayer modes and one screen lease',()=>{
  const s=booking(),seat=stationById('snow-valley','snow-media')!;
  Object.assign(s.characters.vlad,approachFor(seat,'vlad'));
  assert.deepEqual(SNOW_PS5_GAMES,consoleGames('console-ps5'));
  assert.equal(SNOW_PS5_GAMES.length,6);
  assert.equal(stationById('snow-valley','snow-kitchen'),undefined);
  for(const game of SNOW_PS5_GAMES){
    const action=snowGameAction(game),d=CONSOLE_GAMES[game],plan=planTask({type:'local_activity',station:seat.id,action});
    assert.equal(snowActivity(action).game,game);
    assert.equal(snowResource(action),'snow-media');assert.equal(plan?.resource,'snow-media');
    assert.equal(!!snowPair('snowTogetherGame-'+game),d.mode!=='solo');
    const play=snowLocalActivity(s,'vlad',action,seat.id,true,true);
    assert.equal(play.ok,d.mode!=='coop');
    if(play.ok){assert.equal(play.state.money,s.money);assert.deepEqual(play.state.consoleLibrary,s.consoleLibrary);}
  }
  assert.equal(snowPair('snowTogetherGame-marioKart'),undefined);
  assert.equal(planTask({type:'local_activity',station:seat.id,action:'snowGame-marioKart'}),null);
});

test('five randomized tube styles finish on their own time, stay in lanes and report the faster rider',()=>{
  const runs=[.1,.35,.6,.78,.96].map((roll,i)=>{
    const draws=[roll,i*.2,.2];return newSnowTubeRun(()=>draws.shift()!);
  });
  assert.deepEqual(runs.map(r=>r.style),['smooth','drift','spin','doubleSpin','spill']);
  for(const run of runs){
    assert.equal(snowTubeFrame('vlad',5+run.seconds-.02,run).finished,false);
    assert.equal(snowTubeFrame('vlad',5+run.seconds,run).finished,true);
    assert.equal(snowTubeStage(42,run).seated,0);
    for(let t=5;t<=5+run.seconds;t+=.1){
      const v=snowTubeFrame('vlad',t,run),a=snowTubeFrame('alina',t,run);
      assert.ok(v.x<a.x-2);assert.ok(v.tubeX<a.tubeX-1.6);
      assert.ok(v.y>=.06&&a.y>=.06&&v.tubeY>=.06);
      assert.ok(v.progress>=0&&v.progress<=1);
      const bend=.55*Math.sin(v.progress*Math.PI*2);
      assert.ok(Math.abs(v.x-11.2-bend)<1.4);
      if(run.style==='spill'&&v.spill>.99)assert.ok(v.tubeZ-v.z>1.2);
    }
  }
  const clean=runs[0],spin=runs[2],double=runs[3];
  assert.ok(Math.abs(snowTubeFrame('vlad',5+spin.seconds,spin).yaw-snowTubeFrame('vlad',5,spin).yaw+2*Math.PI)<1e-8);
  assert.ok(Math.abs(snowTubeFrame('vlad',5+double.seconds,double).yaw-snowTubeFrame('vlad',5,double).yaw+4*Math.PI)<1e-8);
  assert.match(snowTubeRaceSummary([{role:'alina',run:runs[4]},{role:'vlad',run:clean}]),/Победитель: Влад/);
  assert.match(snowTubeRaceSummary([{role:'vlad',run:clean},{role:'alina',run:clean}]),/Ничья/);
});

test('walking corridor excludes the old interfering tree positions and bed anchor clears the duvet',()=>{
  assert.ok(snowWalkClearance({x:-16,z:4.2})<1.45);
  assert.ok(snowWalkClearance({x:-18.1,z:4.2})>1.45);
  assert.ok(snowWalkClearance({x:-9,z:-13.1})<1.45);
  assert.ok(snowWalkClearance({x:-9,z:-16.5})>1.45);
  assert.ok(SNOW_BED_CONTACT.anchorY>SNOW_BED_CONTACT.duvetTop+.12);
  assert.ok(SNOW_BED_CONTACT.footZ<=1.04);
});

test('winter dog walk excludes other care at the pet station until cancellation',async()=>{
 const state=booking();
 for(const role of roles)Object.assign(state.characters[role],approachFor(stationById('snow-valley',role==='vlad'?'snow-walk':'snow-pets')!,role));
 for(const action of ['snowPetPlay','snowPetRest','snowPetFeed','snowPetStroke','snowPetTreat'] as const)assert.equal(snowResource(action),snowResource('snowDogWalk'));
 const live=await winterLive(state);
 try{
  const v=await live.connect('vlad'),a=await live.connect('alina');
  v.send({type:'local_activity',station:'snow-walk',action:'snowDogWalk'});
  const walk=await v.find('task_started',p=>p.role==='vlad');
  a.send({type:'local_activity',station:'snow-pets',action:'snowPetPlay'});
  await a.find('error',p=>p.reason.includes('занят'));
  v.send({type:'cancel_task',taskId:walk.taskId});await v.find('task_ended',p=>p.taskId===walk.taskId&&p.outcome==='cancelled');
  a.send({type:'local_activity',station:'snow-pets',action:'snowPetPlay'});
  const play=await a.find('task_started',p=>p.role==='alina');
  a.send({type:'cancel_task',taskId:play.taskId});await a.find('task_ended',p=>p.taskId===play.taskId&&p.outcome==='cancelled');
  assert.equal(live.save.load().pets.verdell.happiness,state.pets.verdell.happiness);
 }finally{await live.close();}
});
