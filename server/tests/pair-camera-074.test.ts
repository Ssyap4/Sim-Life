import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {pairViewDistance} from '../../src/game/HomeFrame';

test('pair camera fits both body silhouettes for small and distant portrait positions',()=>{
 const axis=new THREE.Vector3(.46,.76,1).normalize();
 for(const aspect of [320/700,390/844,412/915,16/9])
  for(const delta of [[1,0,0],[12,0,0],[0,0,15],[17,.3,12],[-17,-.4,12]]){
   const v=new THREE.Vector3(2,-.15,3),a=v.clone().add(new THREE.Vector3(...delta as [number,number,number]));
   const target=v.clone().add(a).multiplyScalar(.5).add(new THREE.Vector3(0,1.06,0));
   const camera=new THREE.PerspectiveCamera(46,aspect,.1,180);
   const distance=pairViewDistance(v,a,axis,46,aspect);
   camera.position.copy(target).addScaledVector(axis,distance);camera.lookAt(target);camera.updateMatrixWorld(true);
   for(const body of [v,a])for(const x of [-.38,.38])for(const z of [-.38,.38])for(const y of [0,1.85]){
    const p=body.clone().add(new THREE.Vector3(x,y,z)).project(camera);
    assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.85&&p.z<1,JSON.stringify({aspect,delta,p:p.toArray()}));
   }
  }
});
test('nearby pair retains the approved close framing',()=>{
 const axis=new THREE.Vector3(.46,.76,1).normalize();
 assert.ok(Math.abs(pairViewDistance(new THREE.Vector3(),new THREE.Vector3(1,0,0),axis,46,390/844)-9.6)<1e-9);
});
