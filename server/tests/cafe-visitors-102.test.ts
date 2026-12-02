import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildCafeVisitors,cafeVisitorTable} from '../../src/game/CafeVisitors';
test('visitors only occupy spare ordinary tables during opening hours',()=>{
 assert.equal(cafeVisitorTable([],720),'cafe-right');
 assert.equal(cafeVisitorTable(['cafe-right'],720),'cafe-left');
 assert.equal(cafeVisitorTable(['cafe-right','cafe-left','cafe-center'],720),undefined);
 assert.equal(cafeVisitorTable([],120),undefined);
});
test('real Blender visitors and servings vacate a reserved table together',async()=>{
 const parent=new THREE.Group(),v=buildCafeVisitors(parent);
 try{for(const [i,n] of [2,4].entries()){const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-0'+n+'.glb',import.meta.url));v.mount(i,await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));}
 v.update(0,[],720);assert.equal(v.snapshot().visible,2);assert.equal(v.snapshot().table,'cafe-right');
 v.update(1,['cafe-right'],720);assert.equal(v.snapshot().visible,0);assert.ok(parent.children.every(c=>!c.visible));
 v.update(4,['cafe-right'],720);assert.equal(v.snapshot().table,'cafe-left');assert.equal(v.snapshot().visible,2);
 v.update(5,[],120);assert.equal(v.snapshot().visible,0);
 }finally{v.dispose();assert.equal(parent.children.length,0);}
});
