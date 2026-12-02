import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildFitnessVisitors,fitnessVisitorStations} from '../../src/game/FitnessVisitors';
test('visitors reserve no player equipment and respect NPC budget and opening hours',()=>{assert.equal(fitnessVisitorStations([],720,0).length,2);assert.equal(fitnessVisitorStations([],720,2).length,1);assert.equal(fitnessVisitorStations([],60,0).length,0);assert.ok(!fitnessVisitorStations(['fitness-treadmill-a'],720,0).includes('fitness-treadmill-a'));});
test('real visitors walk to equipment and immediately vacate on player approach',async()=>{
 const root=new THREE.Group(),v=buildFitnessVisitors(root);
 try{for(const [i,n] of [2,4].entries()){const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-0'+n+'.glb',import.meta.url));v.mount(i,await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));}
 for(let i=0;i<700;i++)v.update(i*.05,[],720,0);
 const old=v.snapshot();assert.equal(old.filter(x=>x.phase==='exercise').length,2);
 const occupied=old[0].station!;v.update(35,[],720,0,[old[0].position]);assert.ok(!v.snapshot().some(x=>x.visible&&x.station===occupied));v.update(35.1,[occupied],720,0);assert.ok(!v.snapshot().some(x=>x.visible&&x.station===occupied));
 for(let i=701;i<950;i++)v.update(i*.05,[occupied],720,2);
 assert.ok(v.snapshot().filter(x=>x.visible).length<=1);
 v.update(48,[],60,0);assert.ok(v.snapshot().every(x=>!x.visible));
 }finally{v.dispose();assert.equal(root.children.length,0);}
});
