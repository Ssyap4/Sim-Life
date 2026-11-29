import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rigidBatchSource,batchRigidParts,softCube,finish} from '../../src/game/ArtKit';
function exact(a:THREE.BufferGeometry,b:THREE.BufferGeometry){
 assert.deepEqual(Object.keys(a.attributes),Object.keys(b.attributes));
 for(const name of Object.keys(a.attributes))assert.deepEqual(a.getAttribute(name).array,b.getAttribute(name).array,name);
 assert.deepEqual(a.index?.array,b.index?.array);
}
test('shared rounded template matches old indexed geometry and each copy is independent',()=>{
 const old=mergeVertices(softCube,1e-6),a=rigidBatchSource(softCube),b=rigidBatchSource(softCube);
 exact(a,old);exact(b,old);
 a.translate(2,3,4);a.setAttribute('color',new THREE.BufferAttribute(new Float32Array(a.getAttribute('position').count*3),3));
 a.dispose();exact(b,old);exact(rigidBatchSource(softCube),old);
 b.dispose();old.dispose();
});
test('mutable custom geometry is never cached',()=>{
 const custom=new THREE.BoxGeometry().toNonIndexed(),a=rigidBatchSource(custom);
 custom.translate(2,3,4);const b=rigidBatchSource(custom);
 exact(b,mergeVertices(custom,1e-6));
 assert.notDeepEqual(a.getAttribute('position').array,b.getAttribute('position').array);
});
test('complete rigid batch preserves transformed positions normals UVs colors and index order',()=>{
 const group=new THREE.Group(),source:THREE.BufferGeometry[]=[];
 for(let i=0;i<32;i++){
  const m=new THREE.Mesh(softCube,finish(i%2?0xa9d0b1:0x735b42,'wood'));
  m.position.set(i*.3,i%3*.1,-i*.17);m.rotation.set(i*.05,i*.11,i*.017);m.scale.set(.2+i*.013,.5,.7+i*.02);
  m.castShadow=true;m.receiveShadow=true;m.updateMatrix();group.add(m);
  const old=mergeVertices(m.geometry,1e-6);
  const color=new Float32Array(old.getAttribute('position').count*3);
  for(let j=0;j<color.length;j+=3){color[j]=m.material.color.r;color[j+1]=m.material.color.g;color[j+2]=m.material.color.b;}
  old.setAttribute('color',new THREE.BufferAttribute(color,3));source.push(old.applyMatrix4(m.matrix));
 }
 const expected=mergeGeometries(source)!;batchRigidParts(group,true);
 assert.equal(group.children.length,1);const actual=group.children[0] as THREE.Mesh;
 exact(actual.geometry,expected);assert.ok(actual.castShadow&&actual.receiveShadow);
 source.forEach(g=>g.dispose());expected.dispose();actual.geometry.dispose();
});
test('compare cost of 80 rounded primitive preparations without asserting a machine-specific time',()=>{
 const measure=(fn:()=>THREE.BufferGeometry)=>{const start=performance.now();for(let i=0;i<80;i++)fn().dispose();return performance.now()-start;};
 const before=measure(()=>mergeVertices(softCube,1e-6)),after=measure(()=>rigidBatchSource(softCube));
 console.log('RIGID_SOURCE_COMPARE',JSON.stringify({copies:80,vertices:softCube.getAttribute('position').count,beforeMs:before,afterMs:after}));
});
