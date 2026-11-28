import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {readFile} from 'node:fs/promises';
import {buildSalonStaff,SALON_STAFF_DESIGNS} from '../../src/game/SalonStaffNPC';
import type {SalonStaffRole} from '../../src/shared/salonStaff';
test('Staff use separate authored GLBs, standing poses, bounded hand contact and paid-duty visibility',async()=>{
 const root=new THREE.Group(),staff=buildSalonStaff(root),loader=new GLTFLoader();
 try{
  for(const id of Object.keys(SALON_STAFF_DESIGNS) as SalonStaffRole[]){
   const d=SALON_STAFF_DESIGNS[id],bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+String(d.index+1).padStart(2,'0')+'.glb',import.meta.url));
   staff.mount(id,await loader.parseAsync(Uint8Array.from(bytes).buffer,''));
  }
  assert.equal(root.children.length,2);
  let max=0;
  for(let i=0;i<120;i++){staff.update(i*.1,{administrator:true,assistant:true},i%2===0);for(const id of Object.keys(SALON_STAFF_DESIGNS) as SalonStaffRole[]){const q=staff.snapshot()[id];assert.ok(q.visible&&q.ready&&!q.failed);assert.ok(q.meshes!>=3);assert.ok(Number.isFinite(q.contact));max=Math.max(max,q.contact!);}}
  console.log('SALON_STAFF_CONTACT',max);assert.ok(max<.08);
  for(const id of Object.keys(SALON_STAFF_DESIGNS) as SalonStaffRole[]){const model=root.getObjectByName('salon-staff-'+id)!;const cloth=(model.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[]).find(m=>!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor cloth'))!;const pos=cloth.geometry.getAttribute('position'),v=new THREE.Vector3();let min=Infinity;for(let i=0;i<pos.count;i++){cloth.getVertexPosition(i,v);cloth.localToWorld(v);min=Math.min(min,v.y);}assert.ok(Math.abs(min-.029)<.015);}
  staff.update(13,{administrator:true},false);assert.equal(staff.snapshot().administrator.visible,true);assert.equal(staff.snapshot().assistant.visible,false);
  staff.update(14,undefined,false);assert.equal(staff.snapshot().administrator.visible,false);
 }finally{staff.dispose();}
 assert.equal(root.children.length,0);
});
