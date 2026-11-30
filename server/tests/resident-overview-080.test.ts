import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import indices from '../../src/assets/characters/overview-indices.json';
import {ResidentOverview,overviewPixels,useOverview} from '../../src/game/ResidentOverview';
test('all eight authored core meshes have valid deterministic reduced indices, preserving source vertex counts',()=>{
 let full=0,low=0;
 for(const role of ['vlad','alina'] as const){
  const b=readFileSync('src/assets/characters/remake/'+role+'.glb'),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
  assert.equal(indices[role].length,4);
  for(const row of indices[role]){
   const node=g.nodes.find((n:{name:string})=>n.name===row.name),primitive=g.meshes[node.mesh].primitives[0];
   assert.equal(g.accessors[primitive.attributes.POSITION].count,row.vertices);assert.equal(g.accessors[primitive.indices].count,row.full);
   assert.equal(row.low%3,0);assert.ok(row.low<=row.full*.41&&row.error<=.009);
   const data=Buffer.from(row.index,'base64');assert.equal(data.length,row.low*2);
   for(let i=0;i<data.length;i+=2)assert.ok(data.readUInt16LE(i)<row.vertices);
   full+=row.full/3;low+=row.low/3;
  }
 }
 assert.equal(full,104494);assert.equal(low,41792);
});
test('index-only overview preserves original geometry, skin and morph buffers and restores full index',()=>{
 const row=indices.vlad[0],g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(row.vertices*3),3));
 g.setAttribute('skinWeight',new THREE.BufferAttribute(new Float32Array(row.vertices*4),4));
 g.morphAttributes.position=[new THREE.BufferAttribute(new Float32Array(row.vertices*3),3)];g.morphTargetsRelative=true;
 const full=new THREE.BufferAttribute(new Uint16Array(row.full),1);g.setIndex(full);
 const mesh=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial());mesh.name=THREE.PropertyBinding.sanitizeNodeName(row.name);
 const root=new THREE.Group();root.add(mesh);const other=new THREE.SkinnedMesh(g,new THREE.MeshStandardMaterial());
 const detail=new ResidentOverview(root);detail.setIndices([row]);
 const camera=new THREE.PerspectiveCamera(46,390/696,.1,180);camera.position.set(0,20,38);camera.lookAt(0,1,0);camera.updateMatrixWorld(true);
 detail.update(camera,696,true);assert.ok(detail.isFar);assert.equal(mesh.geometry.index?.count,row.low);assert.equal(other.geometry.index,full);assert.notEqual(mesh.geometry,g);
 assert.equal(mesh.geometry.attributes.position,g.attributes.position);assert.equal(mesh.geometry.attributes.skinWeight,g.attributes.skinWeight);assert.equal(mesh.geometry.morphAttributes,g.morphAttributes);
 camera.position.set(0,3,4);camera.lookAt(0,1,0);detail.update(camera,696,true);
 assert.equal(detail.isFar,false);assert.equal(mesh.geometry.index,full);
 camera.position.set(0,20,38);camera.lookAt(0,1,0);detail.update(camera,696,true);assert.ok(detail.isFar);detail.update(camera,696,false);assert.equal(mesh.geometry.index,full);
});
test('screen-space hysteresis and disabled modes prevent flicker and close-up changes',()=>{
 assert.ok(overviewPixels(40,2.35,696)<96);assert.ok(overviewPixels(10,2.35,696)>118);
 assert.equal(useOverview(false,100,true),false);assert.equal(useOverview(true,100,true),true);
 assert.equal(useOverview(true,119,true),false);assert.equal(useOverview(true,40,false),false);
});
