import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from 'three';
import {buildGardenArt} from '../../src/game/GardenArt';
import {CROP_IDS,CROPS,FERTILIZERS,gardenYield,initialGarden,GREENHOUSE} from '../../src/shared/garden';
import {GROCERIES} from '../../src/shared/food';

test('Each optional fertilizer pays for itself at supermarket prices',()=>{
 for(const crop of CROP_IDS){
  const unit=GROCERIES[crop].price/GROCERIES[crop].quantity;
  for(const fertilizer of ['universal','organic'] as const){
   const bonus=gardenYield({crop,grown:0,fertilizer})-CROPS[crop].yield;
   assert.ok(bonus*unit>FERTILIZERS[fertilizer].price/8,crop+':'+fertilizer);
  }
 }
});

test('Glazing batches preserve all 24 planes, five independent cutaway groups and single-pass rendering',()=>{
 const scene=new THREE.Scene();
 const art=buildGardenArt(scene,()=>{});
 const garden=initialGarden();garden.installed=true;garden.equipment.kit=true;
 art.sync(garden,0);
 const panels:THREE.InstancedMesh[]=[];
 scene.traverse(o=>{if(o instanceof THREE.InstancedMesh&&o.name==='Garden glazing')panels.push(o);});
 assert.equal(panels.length,5);
 assert.equal(panels.reduce((n,m)=>n+m.count,0),24);
 assert.ok(panels.every(m=>!Array.isArray(m.material)&&m.material.transparent&&m.material.forceSinglePass&&!m.material.depthWrite));
 art.cutaway(new THREE.Vector3(GREENHOUSE.x+8,18,GREENHOUSE.z+8));
 assert.equal(panels.filter(m=>m.parent?.visible).length,2);
 art.cutaway(new THREE.Vector3(GREENHOUSE.x+8,2,GREENHOUSE.z+8));
 assert.equal(panels.filter(m=>m.parent?.visible).length,5);
 art.dispose();assert.equal(scene.children.length,0);
});
