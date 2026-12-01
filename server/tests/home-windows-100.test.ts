import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {decorateHome} from '../../src/game/HomeStyling';
import {buildHomeWing} from '../../src/game/HomeWing';
import {HOUSE,HOME_PLACEMENTS} from '../../src/shared/home';
import {finish} from '../../src/game/ArtKit';

test('all four actual windows have real clear glazing and open wall apertures',()=>{
 const scene=new THREE.Scene();decorateHome(scene);buildHomeWing(scene);scene.updateMatrixWorld(true);
 const windows=['bedroom','kitchen','wing-11.28','wing-13.72'].map(id=>scene.getObjectByName('Home window '+id)!);
 assert.ok(windows.every(Boolean));
 const panes:THREE.Mesh[]=[];const solid:THREE.Mesh[]=[];
 scene.traverse(o=>{
  if(!(o instanceof THREE.Mesh)||Array.isArray(o.material))return;
  if(o.name==='Clear window glazing')panes.push(o);
  if(o.visible&&o.material.visible&&!o.material.transparent)solid.push(o);
 });
 assert.equal(panes.length,8);
 for(const p of panes){
  const m=p.material as THREE.MeshBasicMaterial;
  assert.ok(m.transparent&&m.opacity<.15&&!m.depthWrite&&m.forceSinglePass);
  assert.equal(m.map,null);
  const c=p.getWorldPosition(new THREE.Vector3());
  for(const sign of [-1,1]){
   const ray=new THREE.Raycaster(new THREE.Vector3(c.x,c.y,HOUSE.minZ+sign*.52),new THREE.Vector3(0,0,-sign),0,1.04);
   assert.equal(ray.intersectObjects(solid,false).length,0,'opaque surface across real glass at '+c.toArray());
  }
 }
 const sash=scene.getObjectByName('WindowSash')!,touch=scene.getObjectByName('Kitchen window touch surface')!;
 assert.ok(sash.matrixAutoUpdate&&touch);
 const glass=sash.getObjectByName('Clear window glazing')!;
 const before=glass.getWorldPosition(new THREE.Vector3());sash.rotation.y=1.05;scene.updateMatrixWorld(true);
 assert.ok(glass.getWorldPosition(new THREE.Vector3()).distanceTo(before)>.25);
 assert.equal(finish(0xffffff,'wood',true).polygonOffset,false,'door bias must not leak into furniture');
});
