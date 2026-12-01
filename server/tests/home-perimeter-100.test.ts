import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HOME_FLOOR, HOME_PERIMETER_TREES, HOME_PERIMETER_FENCE_HEIGHT, HOME_YARD, HOME_STROLL_STOPS, GRILL_WORK, homeSeat} from '../../src/shared/home';
import {HOME_GATE_INSIDE,HOME_GATE_APPROACH,DISTRICT_OFFSET_Z} from '../../src/shared/district';
import {placeObstacles,CAR_APPROACH} from '../../src/shared/locations';
import {findRoute,pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {initialState} from '../../src/shared/protocol';
import {buildYard} from '../../src/game/YardArt';

test('new trunks never occupy the original plot; existing gates, parking and leisure routes stay open',()=>{
 const old={minX:-13.5,maxX:20,minZ:-11.5,maxZ:16.7},s=initialState(),obs=placeObstacles('home',s.furnishing);
 assert.deepEqual(HOME_FLOOR,{minX:-16,maxX:22.5,minZ:-14,maxZ:16.7});
 assert.equal(HOME_YARD.gate.z,17.06);assert.equal(DISTRICT_OFFSET_Z,46.5);
 assert.equal(HOME_YARD.parking.x,14.2);assert.equal(HOME_YARD.miniParking.x,17.15);
 assert.ok(HOME_PERIMETER_TREES.length===16);
 for(const t of HOME_PERIMETER_TREES){
  assert.ok(t.x+t.radius<old.minX||t.x-t.radius>old.maxX||t.z+t.radius<old.minZ);
  assert.ok(t.x-t.radius>HOME_FLOOR.minX&&t.x+t.radius<HOME_FLOOR.maxX&&t.z-t.radius>HOME_FLOOR.minZ);
  assert.equal(pointIsClear(t,obs,HOME_FLOOR),false,'trunk must block walking');
 }
 for(const role of ['vlad','alina'] as const){
  const targets=[CAR_APPROACH,GRILL_WORK.position,HOME_GATE_INSIDE,homeSeat('yardTable',role).approach,...HOME_STROLL_STOPS,{x:-14.75,z:5},{x:21.25,z:5.7},{x:2,z:-12.75}];
  for(const target of targets){
   assert.ok(pointIsClear(target,obs,HOME_FLOOR),JSON.stringify(target));
   const route=findRoute(s.characters[role],target,obs,HOME_FLOOR);
   assert.ok(route,JSON.stringify(target));
   let from=s.characters[role];for(const p of route){assert.ok(segmentIsClear(from,p,obs,HOME_FLOOR));from={...from,...p};}
  }
 }
 assert.equal(HOME_GATE_APPROACH.x,HOME_GATE_INSIDE.x);
 assert.ok(segmentIsClear({x:5.1,z:8.1},{x:6.95,z:8.1},obs,HOME_FLOOR));
});

test('raised perimeter and all new trees render without extra dynamic lights or grass',()=>{
 const scene=new THREE.Scene(),yard=buildYard(scene);scene.updateMatrixWorld(true);
 const trees=scene.getObjectByName('Curated perimeter evergreens') as THREE.Mesh;
 assert.ok(trees?.isMesh);assert.equal(trees.castShadow,false);
 const bounds=new THREE.Box3().setFromObject(trees);assert.ok(bounds.max.y>3.9);
 assert.ok(trees.geometry.getIndex()!.count/3<24000);
 let lights=0;scene.traverse(o=>{if(o instanceof THREE.Light)lights++;});
 assert.equal(lights,0);assert.equal(yard.landscape.sectors.length,0);
 const fence=scene.getObjectByName('Raised outer privacy fence');
 assert.ok(fence);
 const b=new THREE.Box3().setFromObject(fence);assert.ok(b.max.y>=HOME_PERIMETER_FENCE_HEIGHT);
 assert.ok(b.min.x<HOME_FLOOR.minX&&b.max.x>HOME_FLOOR.maxX);
});
