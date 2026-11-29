import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {attachRenderStallProbe} from '../../src/game/RenderStallProbe';
import {sameBufferSize} from '../../src/game/ViewportBuffer';
import {visibleOccluders,visibleRayTarget} from '../../src/game/VisibleRayTargets';
import {GL_STALL_METHODS} from '../../src/shared/diagnostics';
test('WebGL timing preserves native receiver, result, errors and disabled mode',()=>{
 let time=0,calls=0,clockCalls=0;const events:unknown[][]=[];
 const gl={getProgramParameter(_p:unknown,flag:number){assert.equal(this,gl);calls++;time+=40;return flag===35714;},linkProgram(){assert.equal(this,gl);time+=300;throw new Error('test failure');}};
 const probe={enabled:true,event(...args:unknown[]){events.push(args);}};
 assert.equal(attachRenderStallProbe(gl,probe,()=>{clockCalls++;return time;}),2);
 assert.equal(gl.getProgramParameter({},35714),true);
 assert.deepEqual(events[1],['glStall',40,GL_STALL_METHODS.indexOf('getProgramParameter')+1,35714]);
 assert.throws(()=>gl.linkProgram(),/test failure/);
 assert.equal(events[2][1],300);
 probe.enabled=false;const old=clockCalls;assert.equal(gl.getProgramParameter({},35714),true);
 assert.equal(clockCalls,old);assert.equal(calls,2);assert.equal(events.length,3);
});
test('nonpatchable WebGL method falls back without changing its behavior',()=>{
 const gl={};Object.defineProperty(gl,'linkProgram',{value:()=>42,configurable:false,writable:false});
 assert.equal(attachRenderStallProbe(gl,{enabled:false,event(){throw Error('unexpected');}}),0);
 assert.equal((gl as {linkProgram:()=>number}).linkProgram(),42);
});
test('same drawing buffer is kept on camera/layout changes, resized on DPR or dimensions',()=>{
 const old={width:414,height:696,pixelRatio:1.11};
 assert.ok(sameBufferSize(old,{...old}));
 assert.equal(sameBufferSize(null,old),false);
 assert.equal(sameBufferSize(old,{...old,width:415}),false);
 assert.equal(sameBufferSize(old,{...old,height:697}),false);
 assert.equal(sameBufferSize(old,{...old,pixelRatio:.88}),false);
});
test('visible occluders match original filtered intersections and skip hidden geometry',()=>{
 const scene=new THREE.Scene(),root=new THREE.Group(),hidden=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial());
 const excluded=mesh.clone();excluded.position.z=2;hidden.visible=false;hidden.add(excluded);
 root.add(mesh,hidden);scene.add(root);scene.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(new THREE.Vector3(0,0,5),new THREE.Vector3(0,0,-1));
 const old=ray.intersectObjects([root],true).filter(h=>visibleRayTarget(h.object));
 let hiddenCalls=0;const original=excluded.raycast;excluded.raycast=function(...args){hiddenCalls++;return original.apply(this,args);};
 const next=ray.intersectObjects(visibleOccluders([root]),false);
 assert.deepEqual(next.map(h=>h.distance),old.map(h=>h.distance));assert.equal(hiddenCalls,0);
 assert.equal(visibleRayTarget(excluded),false);assert.ok(visibleRayTarget(mesh));
 mesh.geometry.dispose();mesh.material.dispose();
});
