import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from 'three';
import {buildGardenArt,buildGardenShop} from '../../src/game/GardenArt';
import {CROP_IDS,CROPS,FERTILIZERS,gardenYield,initialGarden,GREENHOUSE,GARDEN_SHOP_DISPLAY} from '../../src/shared/garden';
import {GROCERIES} from '../../src/shared/food';
import {STATIONS,spawn,meeting,approachFor,floorFor,placeObstacles} from '../../src/shared/locations';
import {findRoute,pointIsClear,segmentIsClear} from '../../src/game/navigation';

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
 const plaque=scene.getObjectByName('Greenhouse entrance plaque')!;
 assert.ok(plaque.visible);
 art.cutaway(new THREE.Vector3(GREENHOUSE.x+2,3,GREENHOUSE.z+5));
 assert.equal(plaque.visible,false);
 art.cutaway(new THREE.Vector3(GREENHOUSE.x+8,2,GREENHOUSE.z+8));
 assert.equal(plaque.visible,true);
 art.dispose();assert.equal(scene.children.length,0);
});

test('Garden shop sample display has physical clearance and every existing approach remains reachable',()=>{
 const place='garden-shop',floor=floorFor(place),obstacles=placeObstacles(place);
 const display=GARDEN_SHOP_DISPLAY;
 assert.equal(pointIsClear(display,obstacles,floor),false);
 const root=new THREE.Group(),textures:THREE.Texture[]=[],materials:THREE.Material[]=[];
 buildGardenShop(root,textures,materials);root.updateMatrixWorld(true);
 // Find the island's exact tabletop in the batched geometry.
 const matrix=new THREE.Matrix4(),point=new THREE.Vector3(),size=new THREE.Vector3(),q=new THREE.Quaternion();
 let found=false;
 root.traverse(o=>{if(o instanceof THREE.InstancedMesh)for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix);matrix.decompose(point,q,size);
   if(Math.abs(point.x-display.x)<.001&&Math.abs(point.z-display.z)<.001&&Math.abs(point.y-.745)<.001&&Math.abs(size.x-display.width)<.001&&Math.abs(size.z-display.depth)<.001)found=true;
 }});
 assert.ok(found,'display art must match navigation footprint');
 for(const role of ['vlad','alina'] as const){
  const points=[spawn(place,role),meeting(place,role),...STATIONS[place].map(station=>approachFor(station,role))];
  for(const from of points)for(const to of points){
   assert.ok(pointIsClear(from,obstacles,floor),JSON.stringify(from));
   const route=findRoute(from,to,obstacles,floor);
   assert.ok(route,JSON.stringify({from,to}));
   let cursor=from;
   for(const next of route){assert.ok(segmentIsClear(cursor,next,obstacles,floor));cursor=next;}
  }
 }
 textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());
});
