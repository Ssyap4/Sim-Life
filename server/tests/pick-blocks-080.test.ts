import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {withPickVertexCache} from '../../src/game/PickVertexCache';
import {withPickTriangleBlocks} from '../../src/game/PickTriangleBlocks';
import {nearestPickHit} from '../../src/game/NearestPickHit';
const rays=[[-.8,-.4],[-.2,.1],[.3,.3],[.6,.4],[.9,.8],[-1.2,.2],[1.3,-.6],[0,-.7],[.1,0]];
function cast(mesh:THREE.Mesh){
 const ray=new THREE.Raycaster();
 return rays.map(([x,y])=>{ray.set(new THREE.Vector3(x,y,5),new THREE.Vector3(0,0,-1));
  return ray.intersectObject(mesh,false).map(h=>({distance:h.distance,point:h.point.toArray(),face:h.faceIndex,uv:h.uv?.toArray(),normal:h.normal?.toArray()}));});
}
function makeSkin(){
 const g=new THREE.PlaneGeometry(2,2,72,72),count=g.attributes.position.count;
 const weights=new Float32Array(count*4),joints=new Uint16Array(count*4);
 for(let i=0;i<count;i++)weights[i*4]=1;
 g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));g.setAttribute('skinIndex',new THREE.BufferAttribute(joints,4));
 const m=new THREE.SkinnedMesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),b=new THREE.Bone();m.add(b);m.bind(new THREE.Skeleton([b]));b.rotation.z=.24;b.position.x=.12;m.updateMatrixWorld(true);m.computeBoundingSphere();return {m,b};
}
test('exact posed skin results and order match native rays with fewer triangle vertex requests',()=>{
 const {m,b}=makeSkin();
 function measured(accelerated:boolean){
  let requests=0;
  const start=performance.now();
  const result=withPickVertexCache([m],()=>{const cached=m.getVertexPosition;m.getVertexPosition=function(i,t){requests++;return cached.call(this,i,t);};
   return accelerated?withPickTriangleBlocks([m],()=>cast(m)):cast(m);
  });
  return {result,requests,ms:performance.now()-start};
 }
 const before=measured(false),after=measured(true);
 assert.deepEqual(after.result,before.result);assert.ok(after.requests<before.requests*.6,JSON.stringify([before.requests,after.requests]));
 assert.equal(m.geometry.drawRange.count,Infinity);assert.equal(Object.hasOwn(m,'raycast'),false);assert.equal(Object.hasOwn(m,'getVertexPosition'),false);
 console.log('PICK_BLOCKS_COMPARE',JSON.stringify({before:before.requests,after:after.requests,beforeMs:before.ms,afterMs:after.ms}));
 b.position.y=.2;m.updateMatrixWorld(true);m.computeBoundingSphere();assert.deepEqual(measured(true).result,measured(false).result);
});
test('rigid blocks preserve exact nearest results, draw range, transforms and invalidate after edits',()=>{
 const g=new THREE.PlaneGeometry(3,3,40,40),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 m.rotation.z=.27;m.position.x=.1;m.updateMatrixWorld(true);g.setDrawRange(6,g.index!.count-12);
 const compare=()=>{const a=cast(m);assert.deepEqual(withPickTriangleBlocks([m],()=>cast(m)),a);assert.equal(g.drawRange.start,6);assert.equal(g.drawRange.count,g.index!.count-12);};
 compare();compare();const pos=g.attributes.position;pos.setX(0,pos.getX(0)+.3);pos.needsUpdate=true;g.computeBoundingSphere();compare();
 assert.throws(()=>withPickTriangleBlocks([m],()=>{const ray=new THREE.Raycaster(new THREE.Vector3(0,0,5),new THREE.Vector3(0,0,-1));nearestPickHit(ray,[m]);throw Error('abort');}),/abort/);
 assert.equal(Object.hasOwn(m,'raycast'),false);assert.equal(g.drawRange.start,6);
});
