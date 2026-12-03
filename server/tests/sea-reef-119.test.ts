import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildSeaReef} from '../../src/game/SeaReef';
import {seaMotion} from '../../src/shared/seaMotion';

test('reef batches geometry and caps underwater fish and bubbles on mobile',()=>{
 const scene=new THREE.Group(),resources={textures:[],materials:[]},reef=buildSeaReef(scene,resources);
 const camera=new THREE.PerspectiveCamera();
 const frame=seaMotion('seaDive','vlad',.48,10,75)!;
 const frames={vlad:{action:'seaDive' as const,frame,seconds:10,seed:75,paired:false,leader:'vlad' as const}};
 camera.position.y=-1.5;reef.update(1,camera,frames,false);
 assert.equal(reef.stats().visible,true);assert.equal(reef.stats().fish,36);
 assert.ok(reef.stats().bubbles>0&&reef.stats().bubbles<=16);
 const meshes:THREE.Mesh[]=[];scene.traverse(o=>{if(o instanceof THREE.Mesh)meshes.push(o);});
 assert.equal(meshes.length,5);
 for(const m of meshes)assert.ok(m.geometry.getAttribute('position').count>0);
 reef.update(2,camera,frames,true);assert.equal(reef.stats().fish,21);
 camera.position.y=2;reef.update(3,camera,frames,true);
 assert.deepEqual(reef.stats(),{visible:false,fish:0,bubbles:0});
 reef.dispose();assert.equal(scene.children.length,0);
 for(const m of resources.materials as THREE.Material[])m.dispose();
});
