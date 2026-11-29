import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {frameFurnitureEntries} from '../../src/game/FrameFurniture';
import {reconcileFurnitureModels,disposeFurnitureModel} from '../../src/game/FurnitureModels';
import {buildFurnishingModel} from '../../src/game/FurnishingArt';
import type {PlacedFurniture} from '../../src/shared/furniture';
test('075 frame list excludes static furniture and follows replacement/removal',()=>{
 const models=new Map<number,THREE.Group>();
 const items:PlacedFurniture[]=Array.from({length:50},(_,i)=>({id:i+1,sku:'bed-aurora',finish:'sage',x:i,z:0,rotation:0}));
 items.push({id:51,sku:'oasis-pool',finish:'oak',x:0,z:0,rotation:0},{id:52,sku:'leisure-tennis',finish:'oak',x:0,z:0,rotation:0},{id:53,sku:'hobby-workbench',finish:'oak',x:0,z:0,rotation:0});
 const reconcile=(placed:PlacedFurniture[])=>reconcileFurnitureModels(models,placed,item=>item.id>50?buildFurnishingModel(item.sku,item.finish):new THREE.Group(),disposeFurnitureModel,(model,item)=>{model.position.set(item.x,.01,item.z);});
 try{
  reconcile(items);
  const old=frameFurnitureEntries(models);assert.deepEqual(old.map(([id])=>id),[51,52,53]);
  assert.ok(old[0][1].getObjectByName('Oasis water surface'));assert.ok(old[0][1].getObjectByName('Oasis float vlad'));assert.ok(old[1][1].getObjectByName('Table tennis live ball'));
  reconcile(items.map(item=>item.id===51?{...item,x:4}:item));
  assert.equal(frameFurnitureEntries(models)[0][1],old[0][1]);assert.equal(old[0][1].position.x,4);
  reconcile(items.filter(item=>item.id!==52).map(item=>item.id===51?{...item,finish:'sage'}:item));
  const next=frameFurnitureEntries(models);assert.deepEqual(next.map(([id])=>id).sort((a,b)=>a-b),[51,53]);
  assert.notEqual(models.get(51),old[0][1]);assert.ok(!next.some(([,m])=>m===old[0][1]||m===old[1][1]));
  assert.equal(next.find(([id])=>id===53)?.[1],old[2][1]);
  reconcile(items.filter(item=>item.id<=50));assert.equal(frameFurnitureEntries(models).length,0);
 }finally{for(const m of models.values())disposeFurnitureModel(m);}
});
