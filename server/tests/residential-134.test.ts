import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as THREE from 'three';
import {CLOSE_CONTACT_IDS,residentialHomeOccupied} from '../../src/shared/closeContacts125';
import {applyContactExchange,topicsForContact} from '../../src/shared/contactPhone125';
import {applyGuestVisit} from '../../src/shared/guestVisits125';
import {outingCanInvite} from '../../src/shared/guestOutings125';
import {pubPlanBusy} from '../../src/shared/socialPlans130';
import {DISTRICT_SITES, districtPoint} from '../../src/shared/district';
import {NEIGHBOR_HOMES, homeStops} from '../../src/shared/neighborHomes';
import {RESIDENTIAL_PLACES,RESIDENTIAL_LOTS,RESIDENTIAL_EXIT,residentialGate,residentialPlan,residentialPlace,residentialSpawn,itemBounds,residentialRoute} from '../../src/shared/residentialHomes';
import {approachFor,doorwayArrival,floorFor,placeObstacles,stationById} from '../../src/shared/locations';
import {findRoute,pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {createHomeDistrict,createLocation} from '../../src/game/LocationScene';
import {initialState} from '../../src/shared/protocol';
import {applyWorld,validWorld} from '../locations';
import {residentialDaySteps,residentialOwnerPose,residentialOwnerStatus,residentialRoutine,residentialVisitDenial,residentialTalkReady,joinResidentialGathering,residentialCompany,creditResidentialCompany,validResidentialGatherings,residentialSeatBesidePartner,residentialTv,setResidentialTv,creditResidentialTv} from '../../src/shared/residentialLife134';
import {openServerFiles} from '../storage';

import {residentialVisitorSeats,residentialVisitorSeat} from '../../src/shared/residentialHomes';
import {planTask} from '../tasks';
import {createHomeSessions,usesHomeSession} from '../homeSessions';
import WebSocket from 'ws';
import type {ServerPacket} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
const roles=['vlad','alina'] as const;

test('residential visitor seats use exclusive house-qualified resources and reserve host seats',()=>{
 const keys=new Set<string>();
 for(const place of RESIDENTIAL_PLACES){
  const seats=residentialVisitorSeats(place);
  for(const id of ['sofa-1','dining-1','terrace-1'])assert.equal(residentialVisitorSeat(place+'/'+id),undefined);
  for(const room of ['living','kitchen','yard'])assert.ok(seats.filter(s=>s.room===room).length>=2);
  for(const s of seats){assert.ok(!keys.has(s.reservationKey));keys.add(s.reservationKey);const p=planTask({type:'local_activity',action:'rest',station:s.reservationKey});assert.ok(p&&p.resource===s.reservationKey&&usesHomeSession(p.command));}
  assert.equal(planTask({type:'local_activity',action:'rest',station:place+'/sofa-1'}),null);
  assert.equal(planTask({type:'local_activity',action:'dine',station:seats[0].reservationKey}),null);
 }
 assert.equal(planTask({type:'local_activity',action:'rest',station:'residence-fake/sofa-2'}),null);
});

test('residential seat sessions reserve, authenticate arrival, enable seated dialogue and release',()=>{
 let state=initialState(),now=0,seq=0;const place='residence-kuzya',seat=residentialVisitorSeat(place+'/sofa-2')!.seat;
 state.clock=clockAt(1290);state.world.places.vlad=place;state.world.places.alina=place;
 Object.assign(state.characters.vlad,seat.approach,{pose:'idle'});Object.assign(state.characters.alina,seat.approach,{pose:'idle'});
 const sockets={vlad:{readyState:WebSocket.OPEN} as WebSocket,alina:{readyState:WebSocket.OPEN} as WebSocket};
 const packets:ServerPacket[]=[],timers=new Map<ReturnType<typeof setTimeout>,()=>void>();
 const sessions=createHomeSessions({state:()=>state,save:s=>{state=s;},all:p=>packets.push(p),send:(_,p)=>packets.push(p),socket:r=>sockets[r],busy:()=>false,prepare:()=>{},nextId:()=>++seq,timeScale:1,gameTime:()=>gameMinutes(state.clock),now:()=>now,resourceBusy:()=>false,schedule:(cb)=>{const h=++seq as unknown as ReturnType<typeof setTimeout>;timers.set(h,cb);return h;},clearTimer:h=>{timers.delete(h);}});
 const plan=planTask({type:'local_activity',action:'rest',station:seat.reservationKey})!;
 try{
  assert.ok(sessions.start(['vlad'],plan,sockets.vlad));
  const started=packets.find(p=>p.type==='task_started');assert.ok(started?.type==='task_started'&&started.arrivalGroup!==undefined);
  assert.equal(sessions.residentialSeated('vlad'),false);assert.equal(sessions.start(['alina'],plan,sockets.alina),undefined);
  sessions.confirmArrival('vlad',sockets.alina,started.taskId,started.arrivalGroup);assert.equal(sessions.residentialSeated('vlad'),false);
  now=10000;sessions.confirmArrival('vlad',sockets.vlad,started.taskId,started.arrivalGroup);
  assert.equal(sessions.residentialSeated('vlad'),true);assert.equal(state.characters.vlad.pose,'sit');assert.equal(residentialTalkReady(state,'vlad','kuzya'),true);
  const topic=topicsForContact('kuzya','visit')[0];const reply=applyContactExchange(state,'vlad',{type:'contact_exchange',contact:'kuzya',channel:'visit',topic:topic.id},false,false,sessions.residentialSeated('vlad'));assert.ok(reply.ok);
  const second=residentialSeatBesidePartner(state,'alina');assert.ok(second&&second.id!=='sofa-2'&&second.room==='living');
  Object.assign(state.characters.alina,second.approach,{pose:'idle'});
  assert.ok(sessions.start(['alina'],planTask({type:'local_activity',action:'rest',station:second.reservationKey})!,sockets.alina));
  const secondTask=packets.filter(p=>p.type==='task_started'&&p.role==='alina').at(-1);assert.ok(secondTask?.type==='task_started'&&secondTask.arrivalGroup!==undefined);
  now+=10000;sessions.confirmArrival('alina',sockets.alina,secondTask.taskId,secondTask.arrivalGroup);
  assert.equal(sessions.residentialSeated('alina'),true);assert.equal(residentialCompany(state,'vlad')?.together,true);
  sessions.recheckAccess();assert.equal(sessions.residentialSeated('vlad'),true);assert.equal(sessions.residentialSeated('alina'),true);
  sessions.social('vlad',sockets.alina,{type:'residential_tv',taskId:started.taskId,program:'tech'});assert.equal(residentialTv(state,'kuzya'),undefined);
  sessions.social('vlad',sockets.vlad,{type:'residential_tv',taskId:started.taskId,program:'tech'});assert.equal(residentialTv(state,'kuzya')?.program,'tech');
  assert.equal(setResidentialTv(state,'vlad','travel'),false);assert.equal(validResidentialGatherings(state.world.residentialGatherings),true);
  state.clock=clockAt(1321);state.characters.vlad.fun=20;assert.equal(creditResidentialTv(state,'vlad'),true);assert.equal(creditResidentialTv(state,'vlad'),false);assert.equal(state.characters.vlad.fun,30);
  sessions.social('vlad',sockets.vlad,{type:'residential_tv',taskId:started.taskId,program:'off'});assert.equal(residentialTv(state,'kuzya'),undefined);
  const money=state.money,energy=state.characters.vlad.energy=30;
  sessions.social('vlad',sockets.alina,{type:'resort_rest_drink',taskId:started.taskId,drink:'coffee'});assert.equal(packets.filter(p=>p.type==='resort_rest_drink').length,0);
  sessions.social('vlad',sockets.vlad,{type:'resort_rest_drink',taskId:started.taskId,drink:'beer'});assert.equal(packets.filter(p=>p.type==='resort_rest_drink').length,0);
  sessions.social('vlad',sockets.vlad,{type:'resort_rest_drink',taskId:started.taskId,drink:'coffee'});const prep=state.world.residentialGatherings!.kuzya!.preparation;assert.ok(prep);assert.equal(packets.filter(p=>p.type==='resort_rest_drink').length,0);assert.equal(state.characters.vlad.energy,energy);
  const prepare=[...timers.values()].at(-1)!;state.clock=clockAt(prep.serveAt-1);now+=60000;prepare();assert.equal(packets.filter(p=>p.type==='resort_rest_drink').length,0);assert.equal(state.characters.vlad.energy,energy);assert.ok(state.world.residentialGatherings!.kuzya!.preparation);const retry=[...timers.values()].at(-1)!;state.clock=clockAt(prep.serveAt);retry();const drink=packets.filter(p=>p.type==='resort_rest_drink').at(-1);assert.ok(drink?.type==='resort_rest_drink'&&drink.remainingMs===50000);
  const drinkTimer=[...timers.values()].at(-1)!;sessions.social('vlad',sockets.vlad,{type:'resort_rest_drink',taskId:started.taskId,drink:'tea'});assert.equal([...timers.values()].at(-1),drinkTimer);
  now+=50000;drinkTimer();assert.equal(state.money,money);assert.equal(state.characters.vlad.energy,energy+8);assert.equal(state.characters.vlad.pose,'sit');
  sessions.social('vlad',sockets.vlad,{type:'social_finish',taskId:started.taskId});assert.equal(state.characters.vlad.pose,'idle');assert.equal(sessions.residentialSeated('vlad'),false);assert.equal(sessions.residentialSeated('alina'),true);assert.equal(state.characters.alina.pose,'sit');
  assert.ok(sessions.start(['vlad'],plan,sockets.vlad));
  assert.ok(sessions.cancel('alina','Встать'));assert.equal(state.characters.alina.pose,'idle');
 }finally{sessions.dispose();}
});

test('host joins visitors by a real route and shared company is credited once per day',()=>{
 const state=initialState(),place='residence-kuzya';state.clock=clockAt(1310);state.world.places={vlad:place,alina:place};
 const p=residentialPlan(place),seat=residentialVisitorSeat(place+'/terrace-2')!.seat,other=residentialVisitorSeat(place+'/terrace-3')!.seat;
 Object.assign(state.characters.vlad,seat.approach,{pose:'sit'});Object.assign(state.characters.alina,other.approach,{pose:'sit'});
 assert.ok(joinResidentialGathering(state,'vlad'));assert.ok(validResidentialGatherings(state.world.residentialGatherings));assert.equal(residentialOwnerStatus(state,'kuzya').step.socket,'terrace-1');
 const start=residentialOwnerPose(state,'kuzya',1310)!;assert.ok(Math.hypot(start.x-p.sockets.find(s=>s.id==='sofa-1')!.position.x,start.z-p.sockets.find(s=>s.id==='sofa-1')!.position.z)<.01);
 state.clock=clockAt(1340);assert.equal(residentialCompany(state,'vlad')?.together,true);assert.equal(residentialCompany(state,'alina')?.together,true);
 state.characters.vlad.social=30;creditResidentialCompany(state,'vlad');creditResidentialCompany(state,'vlad');assert.equal(state.characters.vlad.social,38);assert.equal(state.closeContacts?.bonds.kuzya.vlad.memories?.filter(m=>m.kind==='residentialRest').length,1);
 assert.ok(validWorld(state.world));assert.equal(validResidentialGatherings({kuzya:{from:'fake',to:'terrace-1',startedAt:0}}),false);
});

test('eight existing contacts have unique places, roofs, plots and stable sockets',()=>{
  assert.deepEqual(RESIDENTIAL_LOTS.map(l=>l.contact),[...CLOSE_CONTACT_IDS]);
  assert.equal(new Set(RESIDENTIAL_PLACES).size,8);
  assert.equal(new Set(RESIDENTIAL_LOTS.map(l=>l.number)).size,8);
  assert.equal(new Set(RESIDENTIAL_PLACES.map(p=>residentialPlan(p).style.roof)).size,8);
  for(const place of RESIDENTIAL_PLACES){
    const plan=residentialPlan(place);
    assert.deepEqual(Object.keys(plan.rooms),['hall','living','kitchen','bedroom','studio','bath','yard']);
    assert.notEqual(plan.rooms.living.minZ,plan.rooms.kitchen.minZ,place+' independent room depth');
    assert.equal(plan.rooms.bedroom.maxZ,plan.rooms.living.minZ);
    assert.equal(plan.rooms.studio.maxZ,plan.rooms.kitchen.minZ);
    assert.ok(plan.walls.every(w=>w.to>w.from&&(w.opening===undefined||
      w.opening-(w.gap??1.38)/2>=w.from&&w.opening+(w.gap??1.38)/2<=w.to)),place+' valid wall spans');
    assert.equal(new Set(plan.items.map(i=>i.id)).size,plan.items.length);
    assert.equal(new Set(plan.sockets.map(i=>i.reservationKey)).size,plan.sockets.length);
    assert.ok(plan.sockets.every(s=>s.available&&Number.isFinite(s.yaw)&&s.position.y>=0&&s.position.y<=1));
    for(const s of plan.sockets.filter(s=>s.item)){
      const item=plan.items.find(m=>m.id===s.item);
      assert.ok(item,place+'/'+s.id);
      assert.ok(pointIsClear(s.position,[],itemBounds(item,.13)),place+'/'+s.id+' surface');
    }
    const garden=plan.items.find(m=>m.id==='yard-feature')!;
    assert.equal(garden.kind,'yardFeature');
    const g=itemBounds(garden,0);
    assert.ok(pointIsClear(garden,[],plan.floor),place+' garden feature within yard');
    for(const other of plan.items.filter(m=>m.room==='yard'&&m!==garden)){
      const b=itemBounds(other,0);
      assert.ok(g.maxX<=b.minX||g.minX>=b.maxX||g.maxZ<=b.minZ||g.minZ>=b.maxZ,place+' clear garden furniture');
    }
    const sockets=plan.sockets.filter(s=>s.id.startsWith('dining-'));
    assert.equal(sockets.length,['yura','vanya','alinaMom'].includes(plan.contact)?6:4,place+' dining capacity');
    assert.equal(plan.sockets.filter(s=>s.room==='yard'&&s.action.includes('sit')).length,4,place+' four terrace seats');
    assert.ok(plan.sockets.filter(s=>s.room==='living'&&s.action.includes('sit')).length>=4,place+' four living seats');
    const table=plan.items.find(i=>i.kind==='dining')!;
    const chairs=plan.items.filter(i=>i.id.startsWith('dining-chair-'));
    for(const chair of chairs){
      const a=itemBounds(chair,0);
      for(const other of plan.items.filter(m=>m.room==='kitchen'&&m!==chair)){
        const b=itemBounds(other,0);
        assert.ok(a.maxX<=b.minX+.005||a.minX>=b.maxX-.005||a.maxZ<=b.minZ+.005||a.minZ>=b.maxZ-.005,place+'/'+chair.id+' clear of '+other.id);
      }
    }
    for(const room of ['living','yard','kitchen']){
      const seats=plan.sockets.filter(s=>s.room===room&&s.action.includes('sit'));
      for(let i=0;i<seats.length;i++)for(let j=i+1;j<seats.length;j++)
        assert.ok(Math.hypot(seats[i].position.x-seats[j].position.x,seats[i].position.z-seats[j].position.z)>=.50,place+'/'+room+' independent seated space');
    }
    for(const seat of sockets){
      const chair=plan.items.find(i=>i.id===seat.item)!;
      const towards=(table.x-chair.x)*Math.sin(chair.yaw)+(table.z-chair.z)*Math.cos(chair.yaw);
      assert.ok(towards>.55,place+'/'+seat.id+' must face the table');
      assert.equal(seat.yaw,chair.yaw);
    }
    const desk=plan.items.find(i=>i.id==='studio-desk')!;
    const deskChair=plan.items.find(i=>i.id==='studio-chair')!;
    assert.ok((desk.z-deskChair.z)*Math.cos(deskChair.yaw)>.76,place+' study chair must face the desk');
    if(plan.contact!=='yura'){
      assert.ok(Math.abs(desk.x-deskChair.x)<.03,place+' centred work seat');
      assert.ok(plan.sockets.some(s=>s.id==='studio-seat'&&s.item===deskChair.id));
    }
    const basin=plan.items.find(i=>i.kind==='basin')!;
    assert.ok(plan.walls.some(w=>w.axis==='z'&&w.fixed===plan.rooms.bath.maxX&&
      (w.opening??Infinity)-(w.gap??1.38)/2>=basin.z+.22&&w.from<=basin.z-.22&&w.to>=basin.z+.22),place+' mirror backing wall');
  }
  assert.ok(residentialPlan('residence-alinaMom').sockets.some(s=>s.id==='verdell-care'));
});

test('both residents can navigate every room, furniture approach, gate and exit',()=>{
  const road=floorFor('district'),blocks=placeObstacles('district');
  for(const lot of RESIDENTIAL_LOTS)for(const role of roles){
    const place=residentialPlace(lot.contact),plan=residentialPlan(place),at=residentialSpawn(place,role);
    const gate=approachFor(stationById('district',residentialGate(lot.contact))!,role);
    assert.ok(findRoute(doorwayArrival('district','home',role),gate,blocks,road),lot.contact+' district');
    const door={x:lot.x,z:lot.front+.29};
    assert.ok(findRoute(gate,districtPoint(door),blocks,road),lot.contact+' porch');
    const stop=approachFor(stationById(place,RESIDENTIAL_EXIT)!,role);
    assert.ok(findRoute(at,stop,plan.obstacles,plan.floor));
    for(const r of [...plan.sockets.map(s=>({id:s.id,point:s.approach})),...Object.values(plan.rooms)]){
      const path=findRoute(at,r.point,plan.obstacles,plan.floor);
      assert.ok(path,place+'/'+role+'/'+r.id);
      for(const [i,p] of path.entries())assert.ok(segmentIsClear(path[i-1]??at,p,plan.obstacles,plan.floor));
    }
  }
  for(const site of DISTRICT_SITES)assert.ok(findRoute(doorwayArrival('district','home','vlad'),doorwayArrival('district',site.place,'vlad'),blocks,road),site.place);
  for(const home of NEIGHBOR_HOMES){
    const {sidewalk,gate}=homeStops(home);
    assert.ok(findRoute(districtPoint(sidewalk),districtPoint(gate),blocks,road),home.id);
  }
});

test('every residential visitor seat has a collision-free exit',()=>{
 for(const place of RESIDENTIAL_PLACES){
  const plan=residentialPlan(place);
  for(const role of roles){
   const exit=approachFor(stationById(place,RESIDENTIAL_EXIT)!,role);
   for(const seat of residentialVisitorSeats(place)){
    const path=residentialRoute(place,seat.approach,exit);assert.ok(path,seat.reservationKey+' exit');assert.deepEqual(path.at(-1),exit);
    for(const [i,p] of path.entries())assert.ok(segmentIsClear(path[i-1]??seat.approach,p,plan.obstacles,plan.floor));
    const state=initialState();state.world.places[role]=place;Object.assign(state.characters[role],seat.approach,{pose:'idle'});
    assert.ok(applyWorld(state,role,{type:'approach',place,station:RESIDENTIAL_EXIT},true).ok,seat.reservationKey+' server exit');
   }
  }
 }
});

test('residential preview requires the correct station and affects one resident only',()=>{
  const normal=initialState(),p='residence-alisa',q='residence-kuzya';
  const state=structuredClone(normal);
  state.world.places={vlad:'district',alina:'district'};
  for(const [role,id] of [['vlad','alisa'],['alina','kuzya']] as const)
    Object.assign(state.characters[role],approachFor(stationById('district',residentialGate(id))!,role));
  const command={type:'travel',place:p,via:residentialGate('alisa')};
  const sleeping=structuredClone(state);sleeping.clock.minute=120;
  assert.equal(applyWorld(sleeping,'vlad',command,true).ok,false);
  assert.ok(applyWorld(state,'vlad',command,true).ok);
  assert.equal(applyWorld(state,'vlad',{...command,via:residentialGate('sonya')},true,true).ok,false);
  assert.equal(applyWorld(state,'vlad',{...command,via:undefined},true,true).ok,false);
  const a=applyWorld(state,'vlad',command,true,true);assert.ok(a.ok);
  const b=applyWorld(a.state,'alina',{type:'travel',place:q,via:residentialGate('kuzya')},true,true);assert.ok(b.ok);
  assert.deepEqual(b.state.world.places,{vlad:p,alina:q});
  assert.equal(b.state.money,normal.money);assert.deepEqual(b.state.pets,normal.pets);
  const leave={type:'travel',place:'district',via:RESIDENTIAL_EXIT};
  assert.equal(applyWorld(b.state,'vlad',leave,true).ok,false);
  const walked=applyWorld(b.state,'vlad',{type:'approach',place:p,station:RESIDENTIAL_EXIT},true);assert.ok(walked.ok);
  const back=applyWorld(walked.state,'vlad',leave,true);assert.ok(back.ok);
  assert.deepEqual(back.state.world.places,{vlad:'district',alina:q});
  assert.equal(applyWorld(b.state,'vlad',{type:'travel',place:'market'},true,true).ok,false);
  const dir=mkdtempSync(join(tmpdir(),'residential-save-'));
  try{
    const files=openServerFiles(dir);
    files.save(normal);assert.ok(validWorld(files.load().world));
    files.save(b.state);const restored=files.load();
    assert.deepEqual(restored.world.places,b.state.world.places);
    assert.deepEqual(restored.pets,b.state.pets);
    assert.equal(restored.money,b.state.money);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('normal visits require an available owner and a reached gate, keep the host home and release on exit',()=>{
 const s=initialState(),id='alisa',p=residentialPlace(id),gate=residentialGate(id);
 s.clock.minute=16*60;s.world.places={vlad:'district',alina:'district'};
 for(const role of roles)Object.assign(s.characters[role],approachFor(stationById('district',gate)!,role));
 const command={type:'travel',place:p,via:gate};
 const far=structuredClone(s);Object.assign(far.characters.vlad,{x:0,z:0});
 assert.equal(applyWorld(far,'vlad',command,true).ok,false);
 assert.equal(applyWorld(s,'vlad',{...command,dog:true},true).ok,false);
 const busy=structuredClone(s);busy.guestVisits={version:1,items:[{contact:id,host:'alina',slot:0,phase:'expected',route:{from:{x:0,z:0},path:[]},startAt:970,arriveAt:980,endAt:1080}]};
 assert.ok(residentialVisitDenial(busy,'vlad',id));
 assert.equal(applyWorld(busy,'vlad',command,true).ok,false);
 const a=applyWorld(s,'vlad',command,true);assert.ok(a.ok);
 assert.ok(residentialHomeOccupied(a.state,id));
 const b=applyWorld(a.state,'alina',command,true);assert.ok(b.ok);
 assert.equal(b.state.world.places.alina,p);
 assert.ok(Math.hypot(b.state.characters.vlad.x-b.state.characters.alina.x,b.state.characters.vlad.z-b.state.characters.alina.z)>=.65);
 assert.equal(b.state.money,s.money);
 assert.equal(pubPlanBusy(b.state,id),true);
 assert.equal(outingCanInvite(b.state,id,'cafe'),false);
 assert.equal(applyGuestVisit(b.state,'alina',{type:'guest_invite',contact:id}).ok,false);
 b.state.clock.minute=120;
 assert.equal(residentialOwnerStatus(b.state,id).presence,'home');
 assert.ok(residentialOwnerPose(b.state,id));
 let next=b.state;
 for(const role of roles){
   const walk=applyWorld(next,role,{type:'approach',place:p,station:RESIDENTIAL_EXIT},true);assert.ok(walk.ok);
   const exit=applyWorld(walk.state,role,{type:'travel',place:'district',via:RESIDENTIAL_EXIT},true);assert.ok(exit.ok);
   next=exit.state;
   assert.equal(residentialHomeOccupied(next,id),role==='vlad');
 }
 assert.equal(residentialOwnerStatus(next,id).presence,'asleep');
 assert.equal(residentialOwnerPose(next,id),null);
 assert.ok(validWorld(next.world));
});

test('personal conversations at a residential home require proximity and cannot be farmed',()=>{
 const s=initialState(),id='alisa',p=residentialPlace(id),plan=residentialPlan(p);
 s.clock.minute=16*60+20;s.world.places.alina=p;
 const topic=topicsForContact(id,'visit')[0].id,cmd={type:'contact_exchange',contact:id,channel:'visit',topic};
 Object.assign(s.characters.alina,residentialSpawn(p,'alina'),{pose:'idle',social:40,fun:40});
 assert.equal(residentialTalkReady(s,'alina',id),false);
 assert.equal(applyContactExchange(s,'alina',cmd,false,false,true).ok,false);
 Object.assign(s.characters.alina,plan.sockets.find(s=>s.id==='sofa-1')!.approach);
 assert.equal(residentialTalkReady(s,'alina',id),true);
 assert.equal(applyContactExchange(s,'alina',cmd).ok,false);
 const first=applyContactExchange(s,'alina',cmd,false,false,true);assert.ok(first.ok);
 assert.equal(first.state.characters.alina.social,44);
 assert.equal(first.state.characters.alina.fun,42);
 first.state.clock.minute++;
 const second=applyContactExchange(first.state,'alina',{...cmd,topic:topicsForContact(id,'visit')[1].id},false,false,true);assert.ok(second.ok);
 assert.equal(second.state.characters.alina.social,44);
 assert.equal(second.state.characters.alina.fun,42);
 assert.equal(second.state.contactMailbox?.items.alina.length,2);
 assert.equal(second.state.closeContacts?.bonds[id].alina.closeness,first.state.closeContacts?.bonds[id].alina.closeness);
 second.state.world.places.alina='district';
 assert.equal(applyContactExchange(second.state,'alina',cmd,false,false,true).ok,false);
});

test('owner routines are individualized, follow reachable routes and use actual seat surfaces',()=>{
 const s=initialState();
 for(const id of CLOSE_CONTACT_IDS){
   const plan=residentialPlan(residentialPlace(id));
   for(const day of [1,6]){
     const base=(day-1)*1440;
     const times=residentialDaySteps(id,day).map(p=>p.minute);
     assert.equal(times[0],0);
     assert.ok(times.every((n,i)=>i===0||n>times[i-1]));
     for(const [index,minute] of times.entries()){
       const span=(times[index+1]??1440)-minute,sample=Math.min(20,span-.25);
       const at=base+minute+sample,st=residentialRoutine(id,at);
       const pose=residentialOwnerPose(s,id,at);
       if(st.presence!=='home'){assert.equal(pose,null);continue;}
       const socket=plan.sockets.find(p=>p.id===st.step.socket)!;
       assert.ok(socket,id+' '+st.step.socket);
       assert.ok(pose,id+' '+st.step.socket+' has route');
       assert.equal(pose.seated,socket.action.includes('sit')?1:0,id+' day '+day+' minute '+minute+' socket '+socket.id);
       assert.equal(pose.seatTop,socket.position.y);
       for(let elapsed=0;elapsed<sample;elapsed+=.25){
         const frame=residentialOwnerPose(s,id,base+minute+elapsed);
         assert.ok(frame,id+' routine pose '+minute+'+'+elapsed);
         if(frame.moving)assert.ok(pointIsClear(frame,plan.obstacles,plan.floor),id+' unobstructed owner route');
       }
     }
   }
 }
 assert.equal(residentialOwnerStatus(s,'kuzya',600).presence,'home');
 assert.equal(residentialOwnerStatus(s,'yura',600).presence,'away');
 assert.equal(residentialOwnerStatus(s,'vityok',690).presence,'home');
 assert.equal(residentialOwnerStatus(s,'alisa',120).presence,'asleep');
 assert.equal(residentialOwnerStatus(s,'kuzya',5*1440+600).presence,'home');
 s.guestVisits={version:1,items:[{contact:'kuzya',host:'vlad',slot:0,phase:'visiting',route:{from:{x:0,z:0},path:[]},startAt:1200,arriveAt:1201,endAt:1300}]};
 assert.equal(residentialOwnerStatus(s,'kuzya',1250).presence,'busy');
 assert.equal(residentialOwnerPose(s,'kuzya',1250),null);
 assert.equal(residentialOwnerStatus(s,'kuzya',1301).presence,'home');
});

test('only the selected interior allocates, and disposal releases owned meshes and instance buffers',()=>{
  const district=createHomeDistrict();
  assert.equal(district.residential.homes.length,8);
  assert.equal(district.residential.entries.size,8);
  for(const home of NEIGHBOR_HOMES)assert.ok(district.root.getObjectByName('neighbor-door-'+home.id));
  const roof=district.root.getObjectByName('Скаты вальмовой крыши');
  assert.ok(roof instanceof THREE.Mesh);
  const normals=roof.geometry.getAttribute('normal');
  for(let i=0;i<normals.count;i++)assert.ok(normals.getY(i)>.75,'slopes must face their exterior');
  const allGeometries=new Set<THREE.BufferGeometry>();
  for(const place of RESIDENTIAL_PLACES){
    const scene=createLocation(place),art=scene.residentialArt!;
    assert.equal(art.plan.place,place);
    assert.equal(scene.stations.size,1);
    const lights:THREE.PointLight[]=[];
    const disposable=new Set<THREE.BufferGeometry>();
    let instances=0;
    scene.root.traverse(o=>{
      if(o instanceof THREE.PointLight)lights.push(o);
      if(o instanceof THREE.InstancedMesh)o.addEventListener('dispose',()=>{instances++;});
      if(o instanceof THREE.Mesh&&(o.geometry.hasAttribute('color')||o.geometry.type==='PlaneGeometry')&&!(o instanceof THREE.InstancedMesh))
        disposable.add(o.geometry);
    });
    assert.equal(lights.length,2);
    assert.ok(lights.every(l=>!l.castShadow));
    art.setLight(720);assert.ok(lights.every(l=>!l.visible));
    art.setLight(1320);assert.ok(lights.every(l=>l.visible&&l.intensity>0));
    let released=0;
    for(const geometry of disposable){
      assert.ok(!allGeometries.has(geometry));
      allGeometries.add(geometry);geometry.addEventListener('dispose',()=>{released++;});
    }
    scene.dispose();
    assert.equal(released,disposable.size);
    assert.equal(instances,1);
    assert.equal(scene.root.children.length,0);
  }
});
