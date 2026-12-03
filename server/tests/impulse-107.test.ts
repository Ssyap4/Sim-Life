import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {IMPULSE_TV_MODELS,IMPULSE_TV_WIDTH,impulseTV} from '../../src/game/ImpulseShowroom107';
import {electronicsDisplay,buildElectronicsModel} from '../../src/game/ElectronicsArt';
import {electronicsComparison} from '../../src/shared/electronics';
import {STATIONS,approachFor,floorFor,placeObstacles} from '../../src/shared/locations';
import {findRoute} from '../../src/game/navigation';

test('43, 55 and 65 inch showroom panels have correct scale and separate footprint',()=>{
 const station=STATIONS.electronics.find(s=>s.id==='tech-tv')!;
 assert.equal(station.width,IMPULSE_TV_WIDTH);
 const boxes:THREE.Box3[]=[];
 for(const {id,inches} of IMPULSE_TV_MODELS){
  const g=impulseTV(id),screen=electronicsDisplay(g)!,scale=screen.getWorldScale(new THREE.Vector3());
  assert.ok(Math.abs(Math.hypot(scale.x,scale.y)/.0254-inches)<1e-5);
  assert.ok(Math.abs(scale.x/scale.y-16/9)<1e-6);
  const b=new THREE.Box3().setFromObject(g);
  assert.ok(b.min.x>=-station.width/2&&b.max.x<=station.width/2,id);
  assert.ok(b.min.z>=-station.depth/2&&b.max.z<=station.depth/2,id);
  assert.ok(Math.abs(b.min.y-.924)<.005);
  for(const prev of boxes)assert.ok(!b.intersectsBox(prev));
  boxes.push(b);
  assert.deepEqual(buildElectronicsModel(id).scale.toArray(),[1,1,1],'household unaffected');
 }
});
test('all pairs of electronics stations remain reachable for both residents',()=>{
 const stations=STATIONS.electronics;
 for(const role of ['vlad','alina'] as const)for(const a of stations)for(const b of stations)
  assert.ok(findRoute(approachFor(a,role),approachFor(b,role),placeObstacles('electronics'),floorFor('electronics')),role+' '+a.id+' '+b.id);
});
test('relative comparisons preserve existing bonuses including starter coffee and downgrades',()=>{
 assert.deepEqual(electronicsComparison('pcOffice','pcPro'),{speed:15,bonus:6,comfort:4,study:0});
 assert.deepEqual(electronicsComparison('tvOLED','tvHD'),{speed:0,bonus:-8,comfort:-6,study:-10});
 assert.equal(electronicsComparison('coffeeStart','coffeeBasic').bonus,5);
 assert.equal(electronicsComparison('coffeeBasic','coffeePremium').bonus,10);
 assert.throws(()=>electronicsComparison('tvHD','pcOffice'));
});
