import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {YARD_WARM_LAMPS,buildYard} from '../../src/game/YardArt';
import {lawnAt,pavingCells,YARD_PAVING,YARD_SURFACE} from '../../src/game/YardLandscape';
import {usesHomeSession} from '../homeSessions';
import {homeSeat,HOME_FLOOR,HOME_YARD} from '../../src/shared/home';
import {initialState} from '../../src/shared/protocol';
import {placeObstacles,CAR_APPROACH} from '../../src/shared/locations';
import {findRoute} from '../../src/game/navigation';
test('both solo lounge actions route through authoritative furniture presentation',()=>{
 for(const actionId of ['yardLounge','yardHookahSolo'] as const)assert.ok(usesHomeSession({type:'act',actionId}));
 for(const role of ['vlad','alina'] as const){const s=initialState(),obs=placeObstacles('home',s.furnishing);assert.ok(findRoute(s.characters[role],homeSeat('yardTable',role).approach,obs,HOME_FLOOR));assert.ok(findRoute(homeSeat('yardTable',role).approach,CAR_APPROACH,obs,HOME_FLOOR));}
});
test('lawn covers every side of house and excludes deck, driveway, interior and paths',()=>{
 for(const [x,z] of [[-12,-9],[20.4,-9],[3.5,-12.1],[-12,9],[19,10],[-10,15],[19,15]])assert.ok(lawnAt(x,z),x+','+z);
 for(const [x,z] of [[0,0],[12,-5],[19,-9],[3.5,-10],[0,-10.25],[-3.38,9.3],[-3.38,6.77],[HOME_YARD.parking.x,HOME_YARD.parking.z],[HOME_YARD.miniParking.x,HOME_YARD.miniParking.z],[18,10],[.48,12],[8,8.25]])assert.ok(!lawnAt(x,z),x+','+z);
 const scene=new THREE.Scene(),yard=buildYard(scene,true);scene.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(yard.landscape.turfMesh);assert.ok(Math.abs(bounds.min.x-YARD_SURFACE.minX)<.001);assert.ok(Math.abs(bounds.max.z-YARD_SURFACE.maxZ)<.001);
 const sectors=yard.landscape.sectors;assert.ok(sectors.length>=12&&sectors.length<=42);
 let count=0;const m=new THREE.Matrix4(),v=new THREE.Vector3();
 for(const sector of sectors){assert.ok(sector.parent?.parent&&sector instanceof THREE.InstancedMesh);assert.equal(sector.castShadow,false);for(let i=0;i<sector.count;i++){sector.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(lawnAt(v.x,v.z));}count+=sector.count;}
 assert.ok(count>=6000&&count<=22000,'clumps '+count);assert.ok(count*9<=198000);assert.ok(sectors.every(m=>m.geometry.getAttribute('color').count===15));
 const camera=new THREE.PerspectiveCamera();camera.position.set(0,100,0);yard.landscape.detail(camera,false);assert.ok(sectors.every(m=>!m.visible));camera.position.set(0,8,7);yard.landscape.detail(camera,false);assert.ok(sectors.some(m=>m.visible));const high=sectors.reduce((n,m)=>n+(m.visible?m.count:0),0);yard.landscape.detail(camera,true);const low=sectors.reduce((n,m)=>n+(m.visible?m.count:0),0);assert.ok(low<high);assert.ok(sectors.every(m=>m.count<=m.userData.fullCount));
 assert.equal(YARD_WARM_LAMPS.length,2);const fixtures=scene.getObjectByName('Two courtyard fence lanterns');assert.equal(fixtures?.children.length,2);assert.equal(yard.night.visible,false);assert.equal((yard.night.getObjectByName('Lit lantern glass') as THREE.InstancedMesh).count,2);
});
test('paving quads share no surface area and cover the connecting lane',()=>{
 const cells=pavingCells();for(const [i,a] of cells.entries())for(const b of cells.slice(i+1))assert.ok(Math.min(a.maxX,b.maxX)-Math.max(a.minX,b.minX)<=1e-8||Math.min(a.maxZ,b.maxZ)-Math.max(a.minZ,b.minZ)<=1e-8);
 for(const r of YARD_PAVING)assert.ok(cells.some(c=>c.minX<=(r.minX+r.maxX)/2&&c.maxX>=(r.minX+r.maxX)/2&&c.minZ<=(r.minZ+r.maxZ)/2&&c.maxZ>=(r.minZ+r.maxZ)/2));
});

test('grass detail only recalculates on actual camera, quality or snow changes',()=>{
 const scene=new THREE.Scene(),yard=buildYard(scene,true),camera=new THREE.PerspectiveCamera(),land=yard.landscape;
 camera.position.set(0,8,7);
 assert.equal(land.detail(camera,false),true);const before=land.sectors.map(m=>m.count);
 assert.equal(land.detail(camera,false),false);assert.deepEqual(land.sectors.map(m=>m.count),before);
 land.animate(3,0,2);assert.equal(land.detail(camera,false),false,'wind alone changes shader, not count');
 land.animate(4,1,2);assert.equal(land.detail(camera,false),true);assert.ok(land.sectors.some((m,i)=>m.count<before[i]));
 assert.equal(land.detail(camera,true),true);assert.equal(land.detail(camera,true),false);
 camera.position.x+=1;assert.equal(land.detail(camera,true),true);
 assert.ok(land.sectors.every(m=>!m.matrixAutoUpdate&&m.matrixWorldAutoUpdate));
});

test('production home retains textured seasonal turf, paths and lamps with no 3D grass allocations',()=>{
 const scene=new THREE.Scene(),yard=buildYard(scene),land=yard.landscape;
 assert.equal(land.sectors.length,0);
 assert.equal(scene.getObjectByName('Short 3D lawn blades'),undefined);
 assert.ok(scene.getObjectByName('Continuous lawn surface'));
 assert.ok(scene.getObjectByName('Continuous nonoverlapping stone paths'));
 assert.ok(scene.getObjectByName('Flush path edge'));
 assert.ok(scene.getObjectByName('Two courtyard fence lanterns'));
 assert.equal(land.turfMesh.material.customProgramCacheKey(),'simlife-yard-lawn-080');
 const reference=buildYard(new THREE.Scene(),true).landscape;
 const camera=new THREE.PerspectiveCamera();
 for(const [x,y,z] of [[0,8,7],[4,21,30],[-8,4,10]]){
   camera.position.set(x,y,z);
   for(const low of [false,true]){
     reference.detail(camera,low);
     const visible=reference.sectors.filter(m=>m.visible);
     const count=visible.reduce((n,m)=>n+m.count,0);
     assert.equal(land.detail(camera,low),false);
     assert.equal(land.sectors.length,0);
     console.log('YARD_GRASS_AB',JSON.stringify({camera:[x,y,z],low,sectorMeshes:visible.length,triangles:count*9,after:0}));
   }
 }
 assert.equal(land.turfMesh.geometry.getAttribute('position').count,reference.turfMesh.geometry.getAttribute('position').count);
 land.animate(10,1,3);assert.equal(land.sectors.length,0);
});