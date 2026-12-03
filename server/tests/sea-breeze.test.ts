import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import WebSocket from 'ws';
import {findRoute} from '../../src/game/navigation';
import {approachFor,clockMinutes,doorwayArrival,floorFor,placeObstacles,stationById,STATIONS} from '../../src/shared/locations';
import {initialState,type CharacterId,type GameState,type ServerPacket} from '../../src/shared/protocol';
import {SEA_ACTIONS,SEA_COTTAGE_PRICE,SEA_PAIRS,SEA_PLACE,seaAction,seaGuest,seaPrice,seaStation,seaTan,type SeaAction} from '../../src/shared/seaBreeze';
import {seaMotion,seaSurface,seaCraftPoint} from '../../src/shared/seaMotion';
import {applyWorld,validWorld} from '../locations';
import {seaTrip,seaRent,seaLocalActivity} from '../seaBreeze';
import {completeTogether,pairScenes} from '../society';
import {runPetRoutines} from '../pets';
import {planTask} from '../tasks';
import {openServerFiles} from '../storage';
import {startServer} from '../server';

const roles=['vlad','alina'] as const;
function household(){
  const state=initialState();
  state.money=100_000;state.autonomy={vlad:'off',alina:'off'};
  state.clock.minute=740;
  return state;
}
function stay(solo=false,withPets=true){
  const result=seaTrip(household(),'vlad',withPets,solo);
  assert.ok(result.ok);
  return result.state;
}
function at(state:GameState,role:CharacterId,station:string){
  Object.assign(state.characters[role],approachFor(stationById(SEA_PLACE,station)!,role));
}
function action(state:GameState,role:CharacterId,id:SeaAction,seed=50) {
  return seaLocalActivity(state,role,id,seaStation(seaAction(id).facility),false,seed);
}

test('beach entrances, cottage rooms and activity stations have separate reachable points',()=>{
  const walls=placeObstacles(SEA_PLACE),floor=floorFor(SEA_PLACE);
  for(const station of STATIONS[SEA_PLACE]){
    const v=approachFor(station,'vlad'),a=approachFor(station,'alina');
    if(station.action.kind==='sea-breeze')assert.notDeepEqual(v,a);
    for(const role of roles)assert.ok(findRoute(doorwayArrival(SEA_PLACE,'district',role),approachFor(station,role),walls,floor),role+' '+station.id);
  }
  assert.ok(findRoute(approachFor(stationById(SEA_PLACE,'sea-kitchen')!,'vlad'),
    approachFor(stationById(SEA_PLACE,'sea-terrace')!,'vlad'),walls,floor));
});

test('one entry charge, separate cottage lease, stale rent rejected and old saves remain valid',()=>{
  const original=household(),main=stay();
  assert.ok(validWorld(original.world));assert.ok(validWorld(main.world));
  assert.equal(main.money,98_200);
  assert.deepEqual(main.world.seaVisit?.pets,['verdell','simba']);
  assert.equal(seaTrip(main,'vlad',true,true).ok,false);
  assert.equal(seaTrip({...original,money:1700},'vlad',false,false).ok,false);
  const extend={type:'sea_rent',days:1,previousUntil:0};
  assert.equal(seaRent(main,'vlad',extend,false).ok,false);
  assert.equal(seaLocalActivity(main,'vlad','seaSleep','sea-bed',true).ok,false);
  const rent=seaRent(main,'vlad',extend,true);assert.ok(rent.ok);
  assert.equal(rent.state.money,main.money-SEA_COTTAGE_PRICE);
  assert.equal(seaRent(rent.state,'alina',extend,true).ok,false);
  assert.equal(seaLocalActivity(rent.state,'alina','seaSleep','sea-bed',true).ok,true);
  rent.state.clock.day+=1;
  assert.equal(seaLocalActivity(rent.state,'alina','seaSleep','sea-bed',true).ok,false);
  assert.ok(seaGuest(rent.state,'alina'));
});

test('paid services require the quoted price, validate budget again at completion and use one ledger charge',()=>{
  const state=stay();
  assert.equal(planTask({type:'local_activity',action:'seaSkiFast',station:'sea-ski'}),null);
  assert.equal(planTask({type:'local_activity',action:'seaSkiFast',station:'sea-ski',confirmedPrice:500}),null);
  assert.ok(planTask({type:'local_activity',action:'seaSkiFast',station:'sea-ski',confirmedPrice:2800}));
  assert.equal(seaLocalActivity(state,'vlad','seaSkiFast','sea-ski',true).ok,true);
  assert.equal(state.money,98_200);
  assert.equal(action({...state,money:500},'vlad','seaSkiFast').ok,false);
  const result=action(state,'vlad','seaSkiFast');
  assert.ok(result.ok);assert.equal(result.state.money,95_400);
  assert.equal(action(state,'vlad','seaSkiDouble').ok,false);
});

test('paired surf and boats share persistent expenses with independent arrival routes',()=>{
  const state=stay();
  for(const id of Object.keys(SEA_PAIRS)){
    const command={type:'together' as const,action:id};
    const scenes=pairScenes(state,'vlad',command);
    assert.ok(scenes,id);
    assert.notDeepEqual(scenes.vlad.route.path.at(-1),scenes.alina.route.path.at(-1),id);
  }
  const offer={type:'together' as const,action:'seaTogetherSurf'};
  const homes=pairScenes(state,'alina',offer);
  assert.ok(homes);
  const result=completeTogether(state,'alina',offer,[...roles],0,homes);
  assert.ok(result.ok);
  assert.equal(result.state.money,state.money-seaPrice('seaSurf',true));
});

test('independent return leaves the remaining player with the pets and does not lose tan or collections',()=>{
  let state=stay();
  const tan=action(state,'vlad','seaSun',60);assert.ok(tan.ok);
  const found=action(tan.state,'vlad','seaShell',21);assert.ok(found.ok);state=found.state;
  const before=seaTan(state,'vlad');assert.ok(before>7);
  at(state,'vlad','sea-breeze-exit');
  const first=applyWorld(state,'vlad',{type:'travel',place:'district',via:'sea-breeze-exit'},true);
  assert.ok(first.ok);
  assert.equal(first.state.world.carDriver,'alina');
  assert.equal(first.state.world.seaVisit?.pets?.length,2);
  at(first.state,'alina','sea-breeze-exit');
  const last=applyWorld(first.state,'alina',{type:'travel',place:'district',via:'sea-breeze-exit'},true);
  assert.ok(last.ok);
  assert.equal(last.state.world.seaVisit,undefined);
  assert.deepEqual(last.state.world.seaProfile?.vlad?.shells,[1]);
  last.state.clock.day++;
  assert.ok(seaTan(last.state,'vlad')<before);
  assert.ok(validWorld(last.state.world));
});

test('save reload preserves visit, cottage and regular household systems with independent pet supplies',()=>{
  const dir=mkdtempSync(join(tmpdir(),'sea-breeze-save-'));
  try{
    const files=openServerFiles(dir),old=household();
    files.save(old);assert.equal(files.load().world.seaVisit,undefined);
    let state=stay();
    const rent=seaRent(state,'vlad',{days:2,previousUntil:0},true);assert.ok(rent.ok);state=rent.state;
    const supplies=structuredClone(state.petFood),now=clockMinutes(state.clock);
    state.pets.simba.satiety=31;
    runPetRoutines(state,1,now,new Set());runPetRoutines(state,8,now+8,new Set());
    assert.equal(state.world.seaVisit?.petSupplies?.simba,11);
    assert.deepEqual(state.petFood,supplies);
    files.save(state);
    const reloaded=openServerFiles(dir).load();
    assert.deepEqual(reloaded.world.seaVisit,state.world.seaVisit);
    assert.deepEqual(reloaded.furnishing,old.furnishing);
    assert.deepEqual(reloaded.careers,old.careers);
    assert.deepEqual(reloaded.garden,old.garden);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('marine trajectories enter and leave water, differentiate styles and keep a shared craft aligned',()=>{
  for(const action of Object.keys(SEA_ACTIONS) as SeaAction[]){
    const d=seaAction(action);
    for(const role of roles)for(let i=0;i<=100;i++){
      const frame=seaMotion(action,role,i/100,i,59,true);
      if(!frame)continue;
      assert.ok([frame.x,frame.y,frame.z,frame.pitch,frame.bank].every(Number.isFinite),action);
      if(frame.prop?.kind==='ski'||frame.prop?.kind==='yacht')assert.equal(frame.prop.y,seaSurface(frame.prop.x,frame.prop.z,i));
    }
    const a=seaMotion(action,'vlad',0,10,75),b=seaMotion(action,'vlad',1,12,75);
    if(a&&b&&['breast','surf','dive','ski','yacht','jump'].includes(d.mode))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1.9,action);
  }
  const v=seaMotion('seaSkiDouble','vlad',.48,10,36,true),a=seaMotion('seaSkiDouble','alina',.48,10,84,true);
  assert.deepEqual(v?.prop,a?.prop);assert.equal(v?.pose,'driver');assert.equal(a?.pose,'passenger');
  assert.notEqual(seaMotion('seaJumpFlip','vlad',.5,15)?.pitch,seaMotion('seaJumpBack','vlad',.5,15)?.pitch);
  assert.ok(seaMotion('seaDive','vlad',.49,31)?.underwater);
  const cove=seaMotion('seaYachtLong','vlad',.48,30)!,anchored=seaMotion('seaYachtLong','vlad',.6,42)!;
  assert.equal(cove.prop?.x,anchored.prop?.x);
  assert.equal(cove.prop?.z,anchored.prop?.z);
  assert.equal(anchored.wake,0);
  assert.notEqual(seaMotion('seaYachtLong','vlad',.72,50)?.prop?.z,anchored.prop?.z);
});

test('real sockets consent to a boat trip, wait for both arrivals and only charge the completed session',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'sea-breeze-live-'));
  const storage=openServerFiles(dir),state=stay();
  for(const role of roles)at(state,role,'sea-ski');
  storage.save(state);
  const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,testNoCodes:true,taskTimeScale:.03,
    lifeClock:{now:()=>0,tickMs:600000}});
  const clients:WebSocket[]=[];
  async function connect(role:CharacterId){
    const sock=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');clients.push(sock);
    const messages:ServerPacket[]=[];
    sock.on('message',raw=>messages.push(JSON.parse(String(raw))));
    await once(sock,'open');
    const send=(packet:object)=>sock.send(JSON.stringify(packet));
    async function read<T extends ServerPacket['type']>(type:T,where:(packet:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
      const end=Date.now()+7000;
      while(Date.now()<end){
        const i=messages.findIndex(p=>p.type===type&&where(p as Extract<ServerPacket,{type:T}>));
        if(i>=0)return messages.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
        await delay(15);
      }
      throw new Error('Expected '+type+', received '+messages.map(p=>p.type).join(','));
    }
    send({type:'auth',role,code:'TEST-LOCAL-NO-CODES'});await read('ready');
    return {send,read,messages};
  }
  try{
    const v=await connect('vlad'),a=await connect('alina');
    v.send({type:'social_propose',action:'seaTogetherSki'});
    const {offer}=await a.read('social_pending');
    assert.equal(storage.load().money,state.money);
    a.send({type:'social_reply',inviteId:offer.id,choice:0});
    const vTask=await v.read('task_started',p=>p.role==='vlad');
    const aTask=await a.read('task_started',p=>p.role==='alina');
    v.send({type:'pair_arrival',taskId:vTask.taskId,group:vTask.arrivalGroup});
    await delay(130);
    assert.equal(v.messages.some(p=>p.type==='task_active'),false);
    a.send({type:'pair_arrival',taskId:aTask.taskId,group:aTask.arrivalGroup});
    await v.read('task_active',p=>p.role==='vlad');
    assert.equal(storage.load().money,state.money);
    const end=await a.read('task_ended',p=>p.role==='alina');
    assert.equal(end.outcome,'completed',end.message);
    assert.equal(storage.load().money,state.money-3500);
    v.send({type:'local_activity',station:'sea-ski',action:'seaSki',confirmedPrice:2800});
    const rental=await v.read('task_started',p=>p.role==='vlad');
    v.send({type:'cancel_task',taskId:rental.taskId});
    assert.equal((await v.read('task_ended',p=>p.taskId===rental.taskId)).outcome,'cancelled');
    assert.equal(storage.load().money,state.money-3500);
  }finally{clients.forEach(socket=>socket.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('both riders stay on their vessel-local seat through wave pitch and roll',()=>{
 for(const leader of ['vlad','alina'] as const)for(const role of ['vlad','alina'] as const)for(let i=15;i<84;i++){
  const f=seaMotion('seaSkiDouble',role,i/100,i,59,true,leader)!;
  const seat=seaCraftPoint(f.prop!,0,.50,role===leader?.05:-.57);
  assert.ok(Math.hypot(f.x-seat.x,f.y-seat.y,f.z-seat.z)<1e-8);
  assert.equal(f.pitch,f.prop!.pitch);
 }
});

test('surfboard follows real sea height, pop-up precedes riding and wipeout separates the board',()=>{
 const run=(seed:number)=>Array.from({length:1001},(_,i)=>seaMotion('seaSurf','vlad',i/1000,i*.05,seed)!);
 const success=run(85),failed=run(8);
 const phases=[...new Set(success.map(f=>f.pose))];assert.deepEqual(phases,['walk','paddle','popUp','surf','breast']);
 assert.ok(failed.some(f=>f.pose==='wipeout'));
 assert.ok(!success.some(f=>f.pose==='wipeout'));
 for(const f of [...success,...failed]){
   const b=f.prop!;if(!b.carried)assert.ok(Number.isFinite(b.pitch)&&Math.abs(b.bank)<.5);
 }
 for(const [i,f] of success.entries())if(!f.prop!.carried)assert.ok(Math.abs(f.prop!.y-seaSurface(f.prop!.x,f.prop!.z,i*.05)-.025)<1e-8);
 assert.ok(failed.some(f=>f.pose==='wipeout'&&Math.hypot(f.x-f.prop!.x,f.z-f.prop!.z)>.3));
 assert.ok(Math.abs(success[525].yaw-success[525].prop!.yaw-Math.PI/2)<.0001);
});
test('cliff has prep, brief ballistic flight, recovery and six distinct jump motions',()=>{
 const names=['seaJumpStraight','seaJumpDive','seaJumpTuck','seaJumpFlip','seaJumpBack','seaJumpRun'] as const;
 const angles=new Set<number>();
 for(const action of names){
   const frames=Array.from({length:1001},(_,i)=>seaMotion(action,'vlad',i/1000,10,80)!);
   const prep=frames.find(f=>f.pose==='jumpPrep');assert.ok(prep);
   const fly=frames.filter(f=>f.pose==='jump');assert.ok(fly.length*seaAction(action).seconds/1000>1.18&&fly.length*seaAction(action).seconds/1000<1.30);
   assert.ok(frames.some(f=>f.pose==='jumpRecover'));assert.ok(frames.some(f=>f.pose==='breast'));
   angles.add(Math.round(fly[Math.floor(fly.length/2)].pitch*100));
   assert.ok(Math.hypot(frames[0].x-frames[1000].x,frames[0].z-frames[1000].z)<.001);
   const landing=.47+1.24/seaAction(action).seconds;
   const before=seaMotion(action,'vlad',landing-1e-7,10,80)!,after=seaMotion(action,'vlad',landing+1e-7,10,80)!;
   assert.ok(Math.hypot(before.x-after.x,before.y-after.y,before.z-after.z)<.001,'continuous position at impact');
   assert.ok(Math.abs(before.yaw-after.yaw)<.001,'continuous heading at impact');
 }
 assert.ok(angles.size>=5);
 const ok=seaMotion('seaJumpFlip','vlad',.49,10,80)!,bad=seaMotion('seaJumpFlip','vlad',.49,10,8)!;
 assert.equal(bad.failed,true);assert.notEqual(ok.pitch,bad.pitch);assert.ok(Math.abs(bad.bank)>Math.abs(ok.bank));
});

test('yacht programs have distinct phases, drinks stay on the lounge and swimming occurs only at anchor',()=>{
 for(const action of ['seaYacht','seaYachtLong','seaYachtSunset'] as const){
  const frames=Array.from({length:1001},(_,i)=>seaMotion(action,'vlad',i/1000,i/10,70,true)!);
  assert.ok(frames.some(f=>f.yachtPhase==='view'&&f.pose==='yachtView'));
  assert.ok(frames.some(f=>f.yachtPhase==='drink'&&f.pose==='yachtDrink'));
  for(const f of frames.filter(f=>f.pose==='yachtDrink')){
   const p=seaCraftPoint(f.prop!,-.61,1.055,-1.28);
   assert.ok(Math.hypot(p.x-f.x,p.y-f.y,p.z-f.z)<1e-8);
  }
  const swimmers=frames.filter(f=>f.yachtPhase==='swim');
  if(action==='seaYachtLong'){
   assert.ok(swimmers.length>80);
   for(const f of swimmers){assert.equal(f.wake,0);assert.equal(f.pose,'breast');}
   const position=swimmers[0].prop!;
   for(const f of swimmers){assert.equal(f.prop!.x,position.x);assert.equal(f.prop!.z,position.z);}
   assert.ok(frames.some(f=>f.pose==='yachtLadder'));
  }else assert.equal(swimmers.length,0);
 }
});
