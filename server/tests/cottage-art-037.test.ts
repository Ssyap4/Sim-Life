import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {cottageRooms,cottageFloor,timberWall} from '../../src/game/CottageArt';
import {HOUSE,HOUSE_WING} from '../../src/shared/home';
import {ROOMS} from '../../src/shared/renovation';
test('room finish atlas covers the original house once, without gaps or overlaps',()=>{
 const area=cottageRooms.reduce((a,r)=>a+(r.x2-r.x1)*(r.z2-r.z1),0);
 assert.ok(Math.abs(area-(HOUSE.maxX-HOUSE.minX)*(HOUSE.maxZ-HOUSE.minZ))<1e-6);
 for(let i=0;i<cottageRooms.length;i++)for(let j=i+1;j<cottageRooms.length;j++){
  const a=cottageRooms[i],b=cottageRooms[j];assert.ok(Math.min(a.x2,b.x2)<=Math.max(a.x1,b.x1)||Math.min(a.z2,b.z2)<=Math.max(a.z1,b.z1));
 }
 assert.ok(new Set(cottageRooms.map(r=>r.style)).size>=5);
});
test('unrenovated floor draws one atlas mesh with inactive per-room finish patches and original extents',()=>{
 for(const wing of [false,true]){
  const group=new THREE.Group(),m=cottageFloor(group,wing),bounds=new THREE.Box3().setFromObject(group),b=wing?HOUSE_WING:HOUSE;
  const visible:THREE.Mesh[]=[],patches:THREE.Mesh[]=[];
  group.traverseVisible(o=>{if(o instanceof THREE.Mesh)visible.push(o);});
  group.traverse(o=>{if(o instanceof THREE.Mesh&&o.userData.renovation)patches.push(o);});
  assert.deepEqual(visible,[m]);
  assert.equal(m.geometry.getAttribute('position').count,4);
  const rooms=ROOMS.filter(r=>r.id.startsWith('wing')===wing);
  assert.deepEqual(patches.map(p=>p.userData.renovation.room).sort(),rooms.map(r=>r.id).sort());
  assert.equal(group.children.length,2);
  for(const patch of patches){
   assert.equal(patch.visible,false);
   assert.equal(patch.userData.renovation.kind,'floor');
   const room=rooms.find(r=>r.id===patch.userData.renovation.room)!;
   const box=new THREE.Box3().setFromObject(patch);
   assert.ok(box.min.x>=room.x1&&box.max.x<=room.x2&&box.min.z>=room.z1&&box.max.z<=room.z2);
   assert.ok(box.min.y>m.position.y&&box.max.y-m.position.y<.01);
   assert.equal(patch.geometry.getAttribute('position').count,4);
  }
  for(const [a,v] of [[bounds.min.x,b.minX],[bounds.max.x,b.maxX],[bounds.min.z,b.minZ],[bounds.max.z,b.maxZ]])assert.ok(Math.abs(a-v)<1e-5);
 }
});
test('timber courses retain wall dimensions, shared material and aligned UVs',()=>{
 const g=new THREE.Group(),a=timberWall(g,[3,2,.24],[0,1,0]),b=timberWall(g,[.19,.43,4],[2,.215,2]);
 assert.equal(a.material,b.material);
 assert.ok(Array.from(a.geometry.getAttribute('uv').array).every(Number.isFinite));
 const box=new THREE.Box3().setFromObject(a);assert.ok(Math.abs(box.max.y-2)<1e-6&&Math.abs(box.min.x+1.5)<1e-6);
});
