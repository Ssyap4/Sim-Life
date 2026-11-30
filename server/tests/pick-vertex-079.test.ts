import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {withPickVertexCache} from '../../src/game/PickVertexCache';
import {nearestPickHit} from '../../src/game/NearestPickHit';
function skin(){
 const geometry=new THREE.PlaneGeometry(2,2,32,32),n=geometry.getAttribute('position').count;
 const indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
 for(let i=0;i<n;i++)weights[i*4]=1;
 geometry.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));geometry.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
 const mesh=new THREE.SkinnedMesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 const bone=new THREE.Bone();mesh.add(bone);mesh.bind(new THREE.Skeleton([bone]));
 bone.rotation.z=.32;bone.position.x=.15;mesh.updateMatrixWorld(true);
 return {mesh,bone};
}
test('exact skin hits are preserved across all touch rays with fewer vertex transformations',()=>{
 const {mesh,bone}=skin();const ray=new THREE.Raycaster();
 mesh.computeBoundingSphere();let calls=0;
 const native=mesh.getVertexPosition;
 mesh.getVertexPosition=function(i,t){calls++;return native.call(this,i,t);};
 const original=mesh.getVertexPosition;
 const cast=()=>[-.7,-.4,-.1,0,.1,.4,.7,1.1,1.3].map(x=>{
  ray.set(new THREE.Vector3(x,.23,5),new THREE.Vector3(0,0,-1));
  return ray.intersectObject(mesh,false).map(h=>({distance:h.distance,point:h.point.toArray(),face:h.faceIndex,uv:h.uv?.toArray()}));
 });
 const before=performance.now(),expected=cast(),oldMs=performance.now()-before,oldCalls=calls;calls=0;
 const after=performance.now(),actual=withPickVertexCache([mesh,mesh],cast),newMs=performance.now()-after;
 assert.deepEqual(actual,expected);assert.ok(expected.some(x=>x.length));assert.equal(mesh.getVertexPosition,original);
 assert.ok(calls<=mesh.geometry.getAttribute('position').count);
 console.log('PICK_VERTEX_COMPARE',JSON.stringify({oldCalls,newCalls:calls,oldMs,newMs}));
 bone.position.x+=.1;mesh.updateMatrixWorld(true);mesh.computeBoundingSphere();
 assert.deepEqual(withPickVertexCache([mesh],cast),cast());
 const nativeHits=cast().map(h=>h[0]);
 const nearestHits=withPickVertexCache([mesh],()=>[-.7,-.4,-.1,0,.1,.4,.7,1.1,1.3].map(x=>{ray.set(new THREE.Vector3(x,.23,5),new THREE.Vector3(0,0,-1));const h=nearestPickHit(ray,[mesh]);return h&&{distance:h.distance,point:h.point.toArray(),face:h.faceIndex,uv:h.uv?.toArray()};}));
 assert.deepEqual(nearestHits,nativeHits);
 assert.throws(()=>withPickVertexCache([mesh],()=>{throw Error('abort');}),/abort/);
 assert.equal(mesh.getVertexPosition,original);
 mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();
});
test('prototype method restored and unrelated meshes untouched',()=>{
 const {mesh}=skin(),plain=new THREE.Mesh();const method=plain.getVertexPosition;
 assert.equal(Object.hasOwn(mesh,'getVertexPosition'),false);
 withPickVertexCache([mesh,plain],()=>assert.equal(plain.getVertexPosition,method));
 assert.equal(Object.hasOwn(mesh,'getVertexPosition'),false);
});
