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
test('four tables have fourteen unique seats and clear approaches from both entrances',()=>{
 const seats=COFFEEHOUSE_TABLE_IDS.flatMap(id=>{
  const all=coffeehouseSeats(id);assert.equal(all.length,COFFEEHOUSE_TABLES[id].capacity);
  for(const s of all){
   assert.ok(pointIsClear(s.approach,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR),JSON.stringify({id,s}));
   for(const role of ['vlad','alina'] as const)assert.ok(findRoute(coffeehouseSpawn(role),s.approach,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR),JSON.stringify({id,s,role}));
  }
  return all;
 });
 assert.equal(seats.length,14);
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
