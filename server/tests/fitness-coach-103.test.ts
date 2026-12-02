import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildFitnessCoaches,fitnessCoachSpot} from '../../src/game/FitnessCoach';
import {FITNESS_COACH_PASSES,fitnessCoachStations,type FitnessCoachId} from '../../src/shared/fitness';
import {floorFor,placeObstacles,stationById,approachFor} from '../../src/shared/locations';
import {pointIsClear,findRoute} from '../../src/game/navigation';
test('every selectable coach route has a clear observation point away from the exerciser',()=>{
 const floor=floorFor('fitness'),blocks=placeObstacles('fitness');
 for(const role of ['vlad','alina'] as const)for(const focus of Object.keys(FITNESS_COACH_PASSES) as FitnessCoachId[]){
  const ids=fitnessCoachStations(focus,role);let prev;
  for(const id of ids){const point=fitnessCoachSpot(id,role);assert.ok(point,id);const guest=approachFor(stationById('fitness',id)!,role);assert.ok(Math.hypot(point.x-guest.x,point.z-guest.z)>.85);assert.ok(pointIsClear(point,blocks,floor));if(prev)assert.ok(findRoute(prev,point,blocks,floor));prev=point;}
 }
});
test('two actual Blender coaches reach different machines, demonstrate and return without blocking terrain',async()=>{
 const parent=new THREE.Group(),coaches=buildFitnessCoaches(parent);
 try{for(const [role,id] of [['vlad','06'],['alina','07']] as const){const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+id+'.glb',import.meta.url));coaches.mount(role,await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));}
 const floor=floorFor('fitness'),blocks=placeObstacles('fitness');
 for(let i=0;i<800;i++){coaches.update(i*.05,{vlad:'fitness-legpress',alina:'fitness-elliptical'});for(const q of Object.values(coaches.snapshot()))assert.ok(q.position&&pointIsClear(q.position,blocks,floor));}
 for(const q of Object.values(coaches.snapshot())){assert.equal(q.ready,true);assert.equal(q.phase,'coaching');assert.ok(q.visible);}
 for(let i=800;i<1600;i++)coaches.update(i*.05,{});
 for(const q of Object.values(coaches.snapshot())){assert.equal(q.visible,false);assert.equal(q.phase,'idle');}
 }finally{coaches.dispose();assert.equal(parent.children.length,0);}
});

test('advanced rotations still have a reachable coach spot',()=>{for(const r of ['vlad','alina'] as const)for(let visit=0;visit<10;visit++)for(const f of Object.keys(FITNESS_COACH_PASSES) as FitnessCoachId[])for(const id of fitnessCoachStations(f,r,new Set(),visit,4))assert.ok(fitnessCoachSpot(id,r),id);});
