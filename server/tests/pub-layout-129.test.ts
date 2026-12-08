import assert from 'node:assert/strict';
import test from 'node:test';
import {PUB_TABLE_IDS,PUB_TABLES,pubSeats,PUB_BEERS,PUB_FOOD,pubItem,PUB_FLOOR} from '../../src/shared/pub129';
import {STATIONS,spawn,placeObstacles,approachFor,stationById} from '../../src/shared/locations';
import {initialState} from '../../src/shared/protocol';
import {applyWorld,validWorld} from '../locations';
import {findRoute,pointIsClear} from '../../src/game/navigation';
import {districtArrival,districtStation,DISTRICT_WORLD_FLOOR,DISTRICT_WORLD_OBSTACLES} from '../../src/shared/district';
import {WALK_DESTINATIONS,CAR_LOCAL,travelGroups} from '../../src/shared/travelMenu';
test('four pub tables with real individual seats, no collisions and walkable approaches',()=>{
 const obs=placeObstacles('pub');
 assert.equal(PUB_TABLE_IDS.length,4);
 const seats=PUB_TABLE_IDS.flatMap(id=>{const t=PUB_TABLES[id],all=pubSeats(id);assert.equal(all.length,t.capacity);for(const p of all){assert.ok(pointIsClear(p.approach,obs,PUB_FLOOR),JSON.stringify({id,p}));assert.ok(findRoute(spawn('pub','vlad'),p.approach,obs,PUB_FLOOR),JSON.stringify({id,p}));}return all;});
 assert.equal(seats.length,16);
 for(const [i,a] of seats.entries())for(const b of seats.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.6,'seat overlap');
 for(const role of ['vlad','alina'] as const)for(const station of STATIONS.pub)assert.ok(findRoute(spawn('pub',role),approachFor(station,role),obs,PUB_FLOOR),station.id);
});
test('pub is independently reachable from the district with a real door and returns to it',()=>{
 assert.ok(WALK_DESTINATIONS.includes('pub'));assert.ok(CAR_LOCAL.includes('pub'));
 assert.ok(travelGroups(['pub']).some(g=>g.id==='leisure'&&g.places.includes('pub')));
 for(const role of ['vlad','alina'] as const){
  const s=initialState(),st=stationById('district',districtStation('pub'))!;
  assert.ok(findRoute(districtArrival('home',role),approachFor(st,role),DISTRICT_WORLD_OBSTACLES,DISTRICT_WORLD_FLOOR));
  s.world.places[role]='district';Object.assign(s.characters[role],approachFor(st,role),{pose:'idle'});
  const r=applyWorld(s,role,{type:'travel',place:'pub',via:st.id});assert.ok(r.ok,r.ok?'':r.reason);
  assert.equal(r.state.world.places[role],'pub');assert.ok(validWorld(r.state.world));
  const exit=stationById('pub','pub-exit')!;Object.assign(r.state.characters[role],approachFor(exit,role),{pose:'idle'});
  const back=applyWorld(r.state,role,{type:'travel',place:'district',via:exit.id});assert.ok(back.ok,back.ok?'':back.reason);assert.equal(back.state.world.places[role],'district');
 }
});
test('beer-only drink catalogue has real beer styles and game prices; shared food is portioned',()=>{
 assert.equal(Object.keys(PUB_BEERS).length,10);assert.equal(Object.keys(PUB_FOOD).length,10);
 assert.equal(PUB_BEERS.zero.abv,0);assert.ok(Object.values(PUB_BEERS).every(b=>b.ml===330||b.ml===500));
 assert.ok(Object.values(PUB_BEERS).every(b=>b.price>0&&b.abv>=0&&b.abv<8));assert.equal(PUB_FOOD.snackBoard.servings,4);
 for(const id of ['wine','whisky','vodka','rum','gin','__proto__','constructor'])assert.equal(pubItem(id),undefined);
 assert.ok(pubItem('water'));assert.ok(pubItem('pils'));
});
