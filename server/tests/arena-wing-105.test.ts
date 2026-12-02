import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ARENA_ZONE_IDS,ARENA_ZONES} from '../../src/shared/arena105';
import {STATIONS,approachFor,doorwayArrival,floorFor,placeObstacles,stationById} from '../../src/shared/locations';
import {findRoute} from '../../src/game/navigation';
import {createLocation} from '../../src/game/LocationScene';
import {portraitHomeFrame} from '../../src/game/HomeFrame';
test('expanded arena keeps old stations and gives both players a route to each new zone',()=>{
 const floor=floorFor('venue'),obstacles=placeObstacles('venue');
 assert.equal(ARENA_ZONE_IDS.length,5);
 assert.deepEqual(stationById('venue','venue-bowling')!.center,{x:-6.2,z:-1.7});
 for(const id of ARENA_ZONE_IDS){
  const a=ARENA_ZONES[id],s=stationById('venue','arena-'+id)!;
  assert.equal(s.action.kind,'arena-preview');assert.ok(a.x-a.w/2>10&&a.x+a.w/2<floor.maxX);
  assert.notDeepEqual(approachFor(s,'vlad'),approachFor(s,'alina'));
 }
 for(const role of ['vlad','alina'] as const)for(const from of STATIONS.venue)for(const to of STATIONS.venue){
  assert.ok(findRoute(approachFor(from,role),approachFor(to,role),obstacles,floor),role+' '+from.id+' -> '+to.id);
 }
 for(const role of ['vlad','alina'] as const)for(const to of STATIONS.venue)assert.ok(findRoute(doorwayArrival('venue','district',role),approachFor(to,role),obstacles,floor),to.id);
});
test('new wing meshes exist and full venue overview fits mobile camera',()=>{
 const scene=createLocation('venue');
 try{
  for(const id of ARENA_ZONE_IDS){const g=scene.stations.get('arena-'+id)!;assert.ok(g);assert.ok(g.children.length>0);}
  for(const [w,h] of [[320,568],[390,844],[360,780],[430,932]]){
   const band={top:100/h,bottom:1-66/h};
   const f=portraitHomeFrame(46,w/h,band,scene.horizontal,scene.vertical,[2,1.55,.65],88);
   const c=new THREE.PerspectiveCamera(46,w/h,.1,110);c.position.copy(f.position);c.lookAt(f.target);c.updateMatrixWorld(true);
   for(const p of scene.vertical){const v=new THREE.Vector3(...p).project(c);assert.ok(Math.abs(v.x)<.98&&v.z<1,JSON.stringify({w,h,p,v}));assert.ok((1-v.y)/2>band.top&&(1-v.y)/2<band.bottom,JSON.stringify({w,h,p,v}));}
  }
 }finally{scene.dispose();}
});