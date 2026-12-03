import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {WALK_DESTINATIONS,CAR_LOCAL,carDestinations,travelGroups} from '../../src/shared/travelMenu';
import {stationById,approachFor} from '../../src/shared/locations';
import {applyWorld} from '../locations';

test('one catalog covers every permitted destination without duplicates for both cars and walking',()=>{
 const state=initialState();
 for(const role of ['vlad','alina'] as const)for(const ids of [WALK_DESTINATIONS,carDestinations(state,role),carDestinations(state,role,true)]){
  const shown=travelGroups(ids).flatMap(g=>g.places);
  assert.equal(shown.length,new Set(shown).size);
  assert.deepEqual([...shown].sort(),[...ids].sort());
 }
 assert.ok(CAR_LOCAL.every(id=>WALK_DESTINATIONS.includes(id)));
 assert.equal(travelGroups(carDestinations(state,'alina',true)).flatMap(g=>g.places).includes('snow-valley'),false);
});
test('existing car rules still reject unsuitable routes and accept a valid solo destination',()=>{
 const state=initialState();state.money=100000;
 Object.assign(state.characters.alina,approachFor(stationById('home','alina-car')!,'alina'));
 assert.equal(applyWorld(state,'alina',{type:'car_travel',place:'resort',car:'mini'}).ok,false);
 const trip=applyWorld(state,'alina',{type:'car_travel',place:'market',car:'mini'});
 assert.ok(trip.ok);assert.equal(trip.state.world.places.alina,'market');assert.equal(trip.state.money,state.money);
});
