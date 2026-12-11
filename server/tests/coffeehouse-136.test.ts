import assert from 'node:assert/strict';
import test from 'node:test';
import {COFFEEHOUSE_COFFEE,COFFEEHOUSE_TEA,COFFEEHOUSE_DESSERTS,COFFEEHOUSE_BEANS,coffeehouseItem,isCoffeehouseItem,isCoffeehouseBean,coffeehouseOpen} from '../../src/shared/coffeehouse136';
test('independent coffeehouse catalogue has unique valid ids and positive prices and times',()=>{
 const groups=[COFFEEHOUSE_COFFEE,COFFEEHOUSE_TEA,COFFEEHOUSE_DESSERTS];
 const ids=groups.flatMap(g=>Object.keys(g));
 assert.equal(ids.length,26);assert.equal(new Set(ids).size,ids.length);
 for(const id of ids){const item=coffeehouseItem(id);assert.ok(item);assert.ok(item.price>0);assert.ok(item.prep>0);assert.ok(item.minutes>0);assert.ok(isCoffeehouseItem(id));}
 assert.equal(coffeehouseItem('cappuccino')?.group,'coffee');
 assert.equal(coffeehouseItem('sencha')?.group,'tea');
 assert.equal(coffeehouseItem('brownie')?.group,'dessert');
 for(const id of ['beer','constructor','__proto__',null,42])assert.equal(coffeehouseItem(id),undefined);
});
test('coffeehouse bean origins, herbal energy and serving vessels',()=>{
 assert.equal(Object.keys(COFFEEHOUSE_BEANS).length,3);
 for(const id of Object.keys(COFFEEHOUSE_BEANS))assert.ok(isCoffeehouseBean(id));
 assert.equal(isCoffeehouseBean('__proto__'),false);
 assert.equal(COFFEEHOUSE_TEA.mint.energy,0);
 assert.equal(COFFEEHOUSE_TEA.berry.energy,0);
 assert.equal(COFFEEHOUSE_TEA.buckthorn.energy,0);
 assert.equal(COFFEEHOUSE_COFFEE.condensedMilk.cup,'ceramic');
 assert.equal(COFFEEHOUSE_COFFEE.lavenderRaf.cup,'latte');
 assert.equal(coffeehouseItem('icedLatte'),undefined);
 assert.equal(coffeehouseItem('filter'),undefined);
 assert.equal(COFFEEHOUSE_COFFEE.espresso.cup,'espresso');
});
test('coffeehouse trading hours respect opening and closing boundaries',()=>{
 for(const minute of [-1,0,479,1320,1439,1440,NaN])assert.equal(coffeehouseOpen(minute),false);
 for(const minute of [480,720,1319])assert.equal(coffeehouseOpen(minute),true);
});

import {COFFEEHOUSE_FLOOR,COFFEEHOUSE_TABLE_IDS,COFFEEHOUSE_TABLES,COFFEEHOUSE_OBSTACLES,coffeehouseSeats,coffeehouseSpawn} from '../../src/shared/coffeehouseLayout136';
import {findRoute,pointIsClear} from '../../src/game/navigation';
import {initialState} from '../../src/shared/protocol';
import {applyCoffeehouseServing} from '../coffeehouse136';
test('five tables have fifteen unique seats and clear approaches from both entrances',()=>{
 const seats=COFFEEHOUSE_TABLE_IDS.flatMap(id=>{
  const all=coffeehouseSeats(id);assert.equal(all.length,COFFEEHOUSE_TABLES[id].capacity);
  for(const s of all){
   assert.ok(pointIsClear(s.approach,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR),JSON.stringify({id,s}));
   for(const role of ['vlad','alina'] as const)assert.ok(findRoute(coffeehouseSpawn(role),s.approach,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR),JSON.stringify({id,s,role}));
  }
  return all;
 });
 assert.equal(seats.length,15);
 for(const [i,a] of seats.entries())for(const b of seats.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.6,'seat overlap');
});
test('serving adds catalogue energy points and shares the existing daily coffee limit',()=>{
 const state=initialState(),c=state.characters.vlad;
 c.energy=20;state.coffeeDaily.vlad={day:state.clock.day,cups:2};
 assert.equal(applyCoffeehouseServing(state,'vlad','lavenderRaf').energy,18);
 assert.equal(c.energy,38);assert.equal(state.coffeeDaily.vlad.cups,3);
 assert.equal(applyCoffeehouseServing(state,'vlad','condensedMilk').coffeeLimited,true);
 assert.equal(c.energy,38);
 assert.equal(applyCoffeehouseServing(state,'vlad','assam').energy,7);
 assert.equal(state.coffeeDaily.vlad.cups,3);
 assert.equal(applyCoffeehouseServing(state,'vlad','mint').energy,0);
 c.energy=98;assert.equal(applyCoffeehouseServing(state,'vlad','sencha').energy,2);assert.equal(c.energy,100);
 assert.equal(state.coffeeDaily.alina.cups,0);
});

import {STATIONS,spawn,placeObstacles,approachFor,stationById,doorwayArrival} from '../../src/shared/locations';
import {districtArrival,districtStation,DISTRICT_WORLD_OBSTACLES,DISTRICT_WORLD_FLOOR} from '../../src/shared/district';
import {WALK_DESTINATIONS,CAR_LOCAL,travelGroups} from '../../src/shared/travelMenu';
import {applyWorld,validWorld} from '../locations';
test('coffeehouse is a distinct district location with walkable entrance, stations and return',()=>{
 assert.ok(WALK_DESTINATIONS.includes('coffeehouse'));assert.ok(CAR_LOCAL.includes('coffeehouse'));
 assert.ok(travelGroups(['coffeehouse']).some(g=>g.id==='leisure'&&g.places.includes('coffeehouse')));
 for(const role of ['vlad','alina'] as const){
  const s=initialState(),st=stationById('district',districtStation('coffeehouse'))!;
  assert.ok(st);assert.ok(findRoute(districtArrival('home',role),approachFor(st,role),DISTRICT_WORLD_OBSTACLES,DISTRICT_WORLD_FLOOR));
  s.world.places[role]='district';Object.assign(s.characters[role],approachFor(st,role),{pose:'idle'});
  const r=applyWorld(s,role,{type:'travel',place:'coffeehouse',via:st.id});assert.ok(r.ok,r.ok?'':r.reason);
  assert.equal(r.state.world.places[role],'coffeehouse');assert.ok(validWorld(r.state.world));
  const arrival=doorwayArrival('coffeehouse','district',role);
  for(const station of STATIONS.coffeehouse)assert.ok(findRoute(arrival,approachFor(station,role),placeObstacles('coffeehouse'),COFFEEHOUSE_FLOOR),station.id);
  const exit=stationById('coffeehouse','coffeehouse-exit')!;Object.assign(r.state.characters[role],approachFor(exit,role),{pose:'idle'});
  const back=applyWorld(r.state,role,{type:'travel',place:'district',via:exit.id});assert.ok(back.ok,back.ok?'':back.reason);assert.equal(back.state.world.places[role],'district');
  assert.ok(pointIsClear(spawn('coffeehouse',role),placeObstacles('coffeehouse'),COFFEEHOUSE_FLOOR));
 }
});

import {applyCoffeehouse,advanceCoffeehouse,coffeehouseResidentSeat,coffeehouseInviteDenial,validCoffeehouse} from '../../src/shared/coffeehouseService136';
import {clockAt} from '../../src/shared/life';
import {applySocialPlan} from '../../src/shared/socialPlans130';
import {CONTACT_INVITATIONS} from '../../src/shared/contactInvitations128';
test('coffeehouse purchases are confirmed, queued and credited once',()=>{
 let s=initialState();s.clock.minute=900;s.money=100000;s.world.places.vlad='coffeehouse';Object.assign(s.characters.vlad,coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle',energy:20});
 const send=(c:Record<string,unknown>)=>{const r=applyWorld(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;assert.ok(validCoffeehouse(s.coffeehouse));};
 send({type:'coffeehouse_sit',table:'coffeehouse-company'});
 const before=s.money;assert.equal(applyWorld(s,'vlad',{type:'coffeehouse_order',item:'lavenderRaf',confirmedPrice:1,sequence:s.world.sequence.vlad}).ok,false);
 send({type:'coffeehouse_order',item:'lavenderRaf',confirmedPrice:350});
 assert.equal(s.money,before-350);
 const o=s.coffeehouse!.seats.vlad!.orders[0];
 assert.equal(applyCoffeehouse(s,'vlad',{type:'coffeehouse_consume',id:o.id,sequence:s.world.sequence.vlad}).ok,false);
 s.clock=clockAt(o.readyAt);send({type:'coffeehouse_consume',id:o.id});
 s.clock=clockAt(s.coffeehouse!.seats.vlad!.orders[0].until!);advanceCoffeehouse(s,['vlad']);assert.equal(s.characters.vlad.energy,38);
 advanceCoffeehouse(s,['vlad']);assert.equal(s.characters.vlad.energy,38);assert.equal(s.coffeehouse!.seats.vlad!.orders.length,0);
});
test('workspace reserved for one resident and supports both roles without shared seats',()=>{
 let s=initialState();s.clock.minute=900;
 for(const role of ['vlad','alina'] as const){s.world.places[role]='coffeehouse';Object.assign(s.characters[role],coffeehouseResidentSeat('coffeehouse-work',role).approach,{pose:'idle'});}
 const r=applyCoffeehouse(s,'vlad',{type:'coffeehouse_sit',table:'coffeehouse-work',sequence:s.world.sequence.vlad});assert.ok(r.ok);s=r.state;
 assert.equal(applyCoffeehouse(s,'alina',{type:'coffeehouse_sit',table:'coffeehouse-work',sequence:s.world.sequence.alina}).ok,false);
 assert.ok(coffeehouseInviteDenial(s,'vlad','vanya'));
});
test('coffeehouse supports planned and direct invitations with unique contact text',()=>{
 const s=initialState();s.clock.minute=900;s.money=100000;
 assert.equal(new Set(Object.values(CONTACT_INVITATIONS).map(x=>x.coffeehouse)).size,8);
 const r=applySocialPlan(s,'vlad',{type:'social_pub_plan',contacts:['vanya'],delay:60,place:'coffeehouse'});assert.ok(r.ok,r.ok?'':r.reason);
 let next=r.state;next.clock=clockAt(r.state.pubPlan!.startAt);next.world.places.vlad='coffeehouse';Object.assign(next.characters.vlad,coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const seat=applyCoffeehouse(next,'vlad',{type:'coffeehouse_sit',table:'coffeehouse-company',sequence:next.world.sequence.vlad});assert.ok(seat.ok);next=seat.state;
 const meeting=applySocialPlan(next,'vlad',{type:'social_pub_start',startAt:next.pubPlan!.startAt});assert.ok(meeting.ok,meeting.ok?'':meeting.reason);
 assert.equal(meeting.state.coffeehouse!.guests[0].contact,'vanya');assert.ok(validCoffeehouse(meeting.state.coffeehouse));
 assert.ok(coffeehouseInviteDenial(meeting.state,'vlad','vanya'));
});

import {coffeehouseStaffPlan,coffeehouseStaffFrame,COFFEEHOUSE_BARISTA_BASE} from '../../src/shared/coffeehouseStaff136';
import {segmentIsClear} from '../../src/game/navigation';
test('every one of 130 menu and table combinations has a collision-free staff round trip',()=>{
 for(const id of [...Object.keys(COFFEEHOUSE_COFFEE),...Object.keys(COFFEEHOUSE_TEA),...Object.keys(COFFEEHOUSE_DESSERTS)])for(const table of COFFEEHOUSE_TABLE_IDS){
  assert.ok(isCoffeehouseItem(id));const p=coffeehouseStaffPlan(id,table);assert.ok(p,id+' '+table);
  assert.ok(p.ready<p.duration);
  for(const [i,s] of p.steps.entries()){
   assert.equal(s.start,i?p.steps[i-1].end:0);
   assert.ok(s.end>s.start);
   for(const [j,end] of s.route.path.entries())assert.ok(segmentIsClear(s.route.path[j-1]??s.route.from,end,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR),JSON.stringify({id,table,s,end}));
   const f=coffeehouseStaffFrame(p,(s.start+s.end)/2);assert.ok(pointIsClear(f.position,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR));
  }
  assert.deepEqual(coffeehouseStaffFrame(p,p.duration).position,COFFEEHOUSE_BARISTA_BASE);
  assert.equal(coffeehouseStaffFrame(p,p.ready-.5).phase,'serve');
 }
});

import {coffeehouseGuestPose,coffeehousePresent} from '../../src/shared/coffeehouseService136';
test('friends stand up, walk out and release the seat after departure',()=>{
 let s=initialState();s.clock.minute=900;s.world.places.vlad='coffeehouse';Object.assign(s.characters.vlad,coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const send=(c:Record<string,unknown>)=>{const r=applyCoffeehouse(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;assert.ok(validCoffeehouse(s.coffeehouse));};
 send({type:'coffeehouse_sit',table:'coffeehouse-company'});send({type:'coffeehouse_invite',contact:'vanya'});
 s.clock=clockAt(s.coffeehouse!.guests[0].arriveAt+2);
 assert.equal(coffeehouseGuestPose(s.coffeehouse!.guests[0],s.clock.minute)?.seated,1);
 send({type:'coffeehouse_dismiss',contact:'vanya'});const g=s.coffeehouse!.guests[0];assert.ok(g.leaving&&g.rise);
 assert.equal(coffeehousePresent(s,'coffeehouse-company').length,0);
 assert.equal(coffeehouseGuestPose(g,g.startAt)?.seated,1);
 assert.equal(coffeehouseGuestPose(g,g.startAt+1)?.seated,0);
 for(const [i,p] of g.route.path.entries())assert.ok(segmentIsClear(g.route.path[i-1]??g.route.from,p,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR));
 assert.ok(coffeehouseInviteDenial(s,'vlad','vanya'));
 s.clock=clockAt(g.arriveAt);advanceCoffeehouse(s,['vlad']);assert.equal(s.coffeehouse!.guests.length,0);
});

import * as THREE from 'three';
import {createLocation} from '../../src/game/LocationScene';
import {coffeehouseContextPoint,COFFEEHOUSE_CONTEXT_SCALE} from '../../src/game/CoffeehouseSurroundings136';
import {DISTRICT_POND} from '../../src/shared/district';
test('coffeehouse has its own exterior with real pond, walk and clear unpainted windows',()=>{
 const scene=createLocation('coffeehouse');
 try{
  const context=scene.root.getObjectByName('Townscape 131 · decorative context')!;
  assert.ok(context);assert.equal(context.userData.style,'coffeehouse-pond');
  assert.ok(context.getObjectByName('Garden pond'));
  assert.ok(context.getObjectByName('District pond walking loop'));
  assert.ok(context.getObjectByName('ДомСтрой'));
  const p=coffeehouseContextPoint(DISTRICT_POND.x,DISTRICT_POND.z);
  assert.deepEqual({x:context.userData.pond.x,z:context.userData.pond.z},p);
  assert.ok(p.x+DISTRICT_POND.radiusZ*COFFEEHOUSE_CONTEXT_SCALE<COFFEEHOUSE_FLOOR.minX);
  assert.equal(scene.stations.has('Garden pond'),false);
  let glass=0;scene.root.traverse(o=>{if(o.name==='Coffeehouse transparent window'&&o instanceof THREE.Mesh){const m=o.material as THREE.MeshStandardMaterial;assert.ok(m.transparent&&m.opacity<.2&&!m.map&&!m.depthWrite);glass++;}});
  assert.equal(glass,3);scene.setNight(true);scene.animate?.(1);scene.setNight(false);
 }finally{scene.dispose();}
});

import {coffeehousePairPending} from '../../src/shared/coffeehouseService136';
import {bondFor} from '../../src/shared/relationshipBond';
test('bean selection is validated, stored and charged exactly once',()=>{
 let s=initialState();s.clock.minute=900;s.money=100000;s.world.places.vlad='coffeehouse';Object.assign(s.characters.vlad,coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const seat=applyWorld(s,'vlad',{type:'coffeehouse_sit',table:'coffeehouse-company',sequence:s.world.sequence.vlad});assert.ok(seat.ok);s=seat.state;
 const c={type:'coffeehouse_order',item:'cappuccino',confirmedPrice:260,sequence:s.world.sequence.vlad};
 for(const bean of ['constructor','invalid',42])assert.equal(applyWorld(s,'vlad',{...c,bean}).ok,false);
 assert.equal(applyWorld(s,'vlad',{...c,item:'jasmine',confirmedPrice:240,bean:'brazil'}).ok,false);
 const r=applyWorld(s,'vlad',{...c,bean:'ethiopia'});assert.ok(r.ok);assert.equal(r.state.money,s.money-260);assert.equal(r.state.coffeehouse!.seats.vlad!.orders[0].bean,'ethiopia');assert.ok(validCoffeehouse(r.state.coffeehouse));assert.equal(applyWorld(r.state,'vlad',{...c,bean:'ethiopia'}).ok,false);
});
test('coffeehouse pair dialogue requires two online residents, accepts one reply and expires on leaving',()=>{
 let s=initialState();s.clock.minute=900;
 for(const role of ['vlad','alina'] as const){s.world.places[role]='coffeehouse';Object.assign(s.characters[role],coffeehouseResidentSeat('coffeehouse-company',role).approach,{pose:'idle',social:40});const r=applyWorld(s,role,{type:'coffeehouse_sit',table:'coffeehouse-company',sequence:s.world.sequence[role]});assert.ok(r.ok);s=r.state;}
 const q={type:'coffeehouse_pair_talk',topic:'coffeePairSlow',sequence:s.world.sequence.vlad};
 assert.equal(applyWorld(s,'vlad',q,false).ok,false);
 const before=bondFor(s).values.love,asked=applyWorld(s,'vlad',q,true);assert.ok(asked.ok);s=asked.state;const t=s.coffeehouse!.pairTalk!;assert.ok(coffeehousePairPending(s,t));assert.equal(bondFor(s).values.love,before);
 const a={type:'coffeehouse_pair_answer',id:t.id,reply:0,sequence:s.world.sequence.alina};
 assert.equal(applyWorld(s,'vlad',{...a,sequence:s.world.sequence.vlad},true).ok,false);assert.equal(applyWorld(s,'alina',a,false).ok,false);
 const answer=applyWorld(s,'alina',a,true);assert.ok(answer.ok);s=answer.state;assert.equal(s.coffeehouse!.pairTalk!.reply,0);assert.ok(bondFor(s).values.love>before);assert.equal(s.characters.vlad.social,43);assert.equal(applyWorld(s,'alina',{...a,sequence:s.world.sequence.alina},true).ok,false);assert.ok(validCoffeehouse(s.coffeehouse));
 const second=applyWorld(s,'vlad',{...q,sequence:s.world.sequence.vlad},true);assert.ok(second.ok);s=second.state;
 const leave=applyWorld(s,'alina',{type:'coffeehouse_leave',sequence:s.world.sequence.alina},true);assert.ok(leave.ok);assert.equal(leave.state.coffeehouse!.pairTalk!.closed,'expired');assert.ok(validCoffeehouse(leave.state.coffeehouse));
});

import {coffeehouseDessertMotion,coffeehouseDessertRemaining} from '../../src/shared/coffeehouse136';
import {coffeehousePlatePoint,COFFEEHOUSE_TABLE_TOP} from '../../src/shared/coffeehouseLayout136';
import {mealUtensil} from '../../src/game/CookingChoreography';
test('every coffeehouse dessert keeps a matching personal plate anchor and utensil',()=>{
 for(const id of COFFEEHOUSE_TABLE_IDS){
  const t=COFFEEHOUSE_TABLES[id];
  for(const seat of coffeehouseSeats(id)){
   const p=coffeehousePlatePoint(id,seat);
   assert.ok(Math.abs(p.x-t.x)<=t.width/2-.15+1e-8);
   assert.ok(Math.abs(p.z-t.z)<=t.depth/2-.15+1e-8);
   assert.equal(p.y,COFFEEHOUSE_TABLE_TOP+.005);
   assert.ok(Math.hypot(p.x-seat.x,p.z-seat.z)<.65);
  }
 }
 for(const id of Object.keys(COFFEEHOUSE_DESSERTS) as (keyof typeof COFFEEHOUSE_DESSERTS)[]){
  const motion=coffeehouseDessertMotion(id);assert.ok(motion);
  assert.equal(mealUtensil(motion),id==='cheesecake'||id==='tiramisu'?'spoon':'hands');
 }
 assert.equal(coffeehouseDessertMotion('espresso'),undefined);
 assert.equal(coffeehouseDessertRemaining(99,100,115),1);
 assert.equal(coffeehouseDessertRemaining(100,100,115),1);
 assert.ok(coffeehouseDessertRemaining(108,100,115)<1);
 assert.ok(coffeehouseDessertRemaining(114,100,115)>0);
 assert.equal(coffeehouseDessertRemaining(115,100,115),0);
});
