import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {WALK_DESTINATIONS,CAR_LOCAL,CAR_REMOTE,carDestinations,walkingAvailable,returnByCar,carApproachAvailable} from '../../src/shared/travelMenu';
import {stationById,approachFor} from '../../src/shared/locations';
import {districtStation} from '../../src/shared/district';
import {applyWorld} from '../locations';
import {interiorLighting} from '../../src/game/InteriorAtmosphere';

test('walking catalog is derived from real district doors, not remote or career locations',()=>{
 const s=initialState();
 assert.equal(new Set(WALK_DESTINATIONS).size,WALK_DESTINATIONS.length);
 for(const id of WALK_DESTINATIONS.filter(id=>id!=='home'&&id!=='district')){
 const door=stationById('district',districtStation(id));assert.ok(door?.action.kind==='door'&&door.action.destination===id,id);
 }
 for(const id of CAR_REMOTE)assert.ok(!WALK_DESTINATIONS.includes(id),id);
 for(const id of CAR_LOCAL)assert.ok(WALK_DESTINATIONS.includes(id),id);
 assert.ok(walkingAvailable(s,'vlad','education'));assert.ok(!carDestinations(s,'vlad').includes('education'));
 assert.ok(!walkingAvailable(s,'vlad','fitness'));
});
test('both cars respect ownership, occupancy and dog walking; remote returns use existing exits',()=>{
 const s=initialState();s.money=100000;
 assert.ok(carApproachAvailable(s,'vlad'));assert.ok(!carApproachAvailable(s,'vlad',true));assert.ok(carApproachAvailable(s,'alina',true));
 assert.ok(!carDestinations(s,'alina',true).includes('venue'));assert.ok(!carDestinations(s,'alina',true).includes('resort'));
 assert.ok(carDestinations(s,'alina',true).includes('salon'));assert.ok(!carDestinations(s,'alina').includes('barber'));assert.ok(!carDestinations(s,'vlad').includes('dev-studio'));
 s.world.dogWalker='vlad';assert.ok(!carApproachAvailable(s,'vlad'));s.world.dogWalker=null;
 Object.assign(s.characters.alina,approachFor(stationById('home','alina-car')!,'alina'));
 const trip=applyWorld(s,'alina',{type:'car_travel',place:'fitness',car:'mini'});assert.ok(trip.ok);const t=trip.state;
 assert.ok(returnByCar(t,'alina'));assert.ok(!walkingAvailable(t,'alina','park'));assert.ok(walkingAvailable(t,'alina','home'));assert.ok(carApproachAvailable(t,'vlad'));assert.ok(!carApproachAvailable(t,'alina',true));
 Object.assign(t.characters.alina,approachFor(stationById('fitness','fitness-exit')!,'alina'));
 const back=applyWorld(t,'alina',{type:'travel',place:'district',via:'fitness-exit'});assert.ok(back.ok);assert.equal(back.state.world.places.alina,'home');assert.ok(!returnByCar(back.state,'alina'));assert.ok(carApproachAvailable(back.state,'alina',true));
});
test('every previously dark enclosed venue has stable inexpensive lighting; outdoor scenes keep their solar cycle',()=>{
 for(const id of ['fitness','clinic','grooming','salon','dev-studio','barber','work-it','work-detail','work-marketing','work-clinic','market','cafe','petshop','clothing','electronics','education','buildshop'] as const){
 const p=interiorLighting(id);assert.ok(p,id);assert.ok(p.key>=1.4&&p.key<=2,id);assert.ok(p.fill>=1.3&&p.fill<=1.8,id);
 }
 for(const id of ['home','district','park','lake','industrial','resort'] as const)assert.equal(interiorLighting(id),undefined,id);
});
