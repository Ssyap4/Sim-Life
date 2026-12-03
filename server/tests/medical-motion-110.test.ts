import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {vetTransfer,VET_TABLE_HEIGHT,VET_TRANSFER_SECONDS,clinicPatientAnchor} from '../../src/game/MedicalMotion110';
import {stationById,placeObstacles,floorFor} from '../../src/shared/locations';
import {findRoute,nearestClearPoint,pointIsClear} from '../../src/game/navigation';
test('110: transfer raises before crossing tabletop, descends only at landing, clamps endpoints',()=>{
 const ground=new THREE.Vector3(.78,0,-.7),table=new THREE.Vector3(.14,VET_TABLE_HEIGHT,-1.94);
 for(const up of [true,false]){
  const from=up?ground:table,to=up?table:ground;
  assert.deepEqual(vetTransfer(from,to,0,up).point.toArray(),from.toArray());
  for(let i=1;i<100;i++){const t=i/100,f=vetTransfer(from,to,t*VET_TRANSFER_SECONDS,up);
   if(t<.24){assert.equal(f.point.x,from.x);assert.equal(f.point.z,from.z);}
   if(t>.76){assert.ok(f.point.distanceTo(new THREE.Vector3(to.x,f.point.y,to.z))<1e-8);}
   if(t>.24&&t<.76)assert.ok(f.point.y>VET_TABLE_HEIGHT);
  }
  const done=vetTransfer(from,to,100,up);assert.equal(done.done,true);assert.deepEqual(done.point.toArray(),to.toArray());
 }
});
test('110: early cancelled lift descends directly without a second rise',()=>{
 const from=new THREE.Vector3(.78,.32,-.7),to=new THREE.Vector3(.78,0,-.7);
 let prior=from.y;for(let i=0;i<=100;i++){const f=vetTransfer(from,to,i/100*VET_TRANSFER_SECONDS,false);assert.ok(f.point.y<=prior+1e-8);prior=f.point.y;}assert.equal(prior,0);
});
test('110: vet landing is clear and reachable from both owner approaches',()=>{
 const s=stationById('work-clinic','service')!,floor=floorFor('work-clinic'),obstacles=placeObstacles('work-clinic');
 const landing=nearestClearPoint({x:s.center.x+.64,z:s.approach.z+.12},obstacles,floor);
 assert.ok(landing&&pointIsClear(landing,obstacles,floor));const start=nearestClearPoint(s.approach,obstacles,floor);assert.ok(start&&findRoute(start,landing,obstacles,floor));
});
test('110: patient anchor stays inside couch footprint with correct yaw',()=>{
 for(const id of ['clinic-diagnostics','clinic-procedure'])for(const role of ['vlad','alina'] as const){
 const s=stationById('clinic',id)!,a=clinicPatientAnchor(id,role)!;
 assert.ok(Math.abs(a.point.x-s.center.x)<s.width/2);assert.equal(a.point.z,s.center.z);assert.equal(a.yaw,Math.PI/2);
 }
});
