import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CarRideScene} from '../../src/game/CarRideScene';
import type {CarRide} from '../../src/shared/carRide';
test('road static transforms retain exact world positions, rolling wheels and dynamic headlights',()=>{
 const optimized=new CarRideScene(),reference=new CarRideScene();
 reference.scene.traverse(o=>{o.matrixAutoUpdate=true;});
 let frozen=0,all=0;
 optimized.scene.traverse(o=>{all++;if(!o.matrixAutoUpdate)frozen++;});
 assert.ok(frozen>all*.8);
 const matrices=(root:THREE.Object3D)=>{
  const result:number[][]=[];root.traverse(o=>result.push([...o.matrixWorld.elements]));return result;
 };
 const vehicles=[undefined,'mini',undefined] as const;
 for(const [index,vehicle] of vehicles.entries()){
  const ride:CarRide={from:'home',to:index===1?'lake':'market',startedAt:1000+index*20000,endsAt:11000+index*20000,vehicle};
  const clock={day:index+1,minute:index===1?1270:720};
  for(const progress of [0,.19,.59,.9]){
   const now=ride.startedAt+progress*(ride.endsAt-ride.startedAt);
   for(const scene of [optimized,reference]){
    scene.frame(ride,clock,.48,now);
    scene.scene.updateMatrixWorld(true);scene.camera.updateMatrixWorld(true);
   }
   assert.deepEqual(matrices(optimized.scene),matrices(reference.scene));
   assert.deepEqual(optimized.camera.matrixWorld.elements,reference.camera.matrixWorld.elements);
  }
 }
 console.log('ROAD_STATIC_TRANSFORMS',JSON.stringify({all,frozen,dynamic:all-frozen}));
});
