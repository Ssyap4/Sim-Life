import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Actor} from '../../src/game/Actor';
import {createBlenderCharacter} from '../../src/game/BlenderCharacter';
import {GARDEN_BEDS,GARDEN_WATER} from '../../src/shared/garden';
import {GARDEN_SOIL_Y,gardenHarvestPoint} from '../../src/game/GardenArt';

for(const role of ['vlad','alina'] as const)test(role+' approved rig: soil contact, tools and cleanup',async()=>{
 const b=await readFile(new URL('../../src/assets/characters/'+role+'.glb',import.meta.url));
 const loader=new GLTFLoader().register(()=>({name:'HeadlessTexture',loadTexture:async()=>new THREE.Texture()}));
 const model=createBlenderCharacter(await loader.parseAsync(Uint8Array.from(b).buffer,''),role);
 const bed=GARDEN_BEDS[7],point={x:bed.x-bed.side*.54,z:bed.z};
 const actor=new Actor(role,[GARDEN_WATER.x,GARDEN_WATER.z],model);
 const matrix=new THREE.Matrix4();
 for(const hose of [false,true]){
  actor.playGardenWork('water',point,undefined,hose);
  const tool=actor.root.getObjectByName('Garden tool water')!;
  const stream=tool.getObjectByName('Garden water segments') as THREE.InstancedMesh;
  const hand=actor.root.getObjectByName('WristR')!;
  for(let f=0;f<150;f++){
   actor.update(1/30);
   assert.ok(tool.getWorldPosition(new THREE.Vector3()).distanceTo(hand.localToWorld(new THREE.Vector3(0,-.055,0)))<.003);
   if(!stream.parent!.visible)continue;
   for(const i of [4,9,14]){
    stream.getMatrixAt(i,matrix);
    const end=stream.localToWorld(new THREE.Vector3(0,.5,0).applyMatrix4(matrix));
    assert.ok(Math.abs(end.y-(GARDEN_SOIL_Y+.008))<.035,end.toArray().join(','));
    assert.ok(Math.hypot(end.x-point.x,end.z-point.z)<.16);
   }
  }
  actor.finishActivity();assert.equal(tool.parent,null);
 }
 actor.root.position.set(bed.approach.x,0,bed.approach.z);
 for(const action of ['plant','fertilize','harvest','remove'] as const){
  actor.playGardenWork(action,action==='harvest'?gardenHarvestPoint(7,'tomato'):point,'tomato');
  const tool=actor.root.getObjectByName('Garden tool '+action)!;
  const hand=actor.root.getObjectByName(action==='fertilize'?'WristR':'WristL')!;
  let reach=Infinity,transfer=Infinity;
  const right=actor.root.getObjectByName('WristR')!;
  for(let f=0;f<150;f++){
   actor.update(1/30);
   const grip=tool.getWorldPosition(new THREE.Vector3());
   if(action==='harvest'||action==='remove')grip.y+=.107;
   assert.ok(grip.distanceTo(hand.localToWorld(new THREE.Vector3(0,-.055,0)))<.003,action);
   assert.ok(grip.toArray().every(Number.isFinite));
   if(f>35&&action==='harvest'){
    const palm=right.localToWorld(new THREE.Vector3(0,-.055,0));
    const fruit=gardenHarvestPoint(7,'tomato');
    reach=Math.min(reach,palm.distanceTo(new THREE.Vector3(fruit.x,fruit.y,fruit.z)));
    transfer=Math.min(transfer,palm.distanceTo(tool.localToWorld(new THREE.Vector3(.10,.015,.045))));
   }
  }
  if(action==='harvest'){assert.ok(reach<.10,'fruit contact '+reach);assert.ok(transfer<.10,'basket contact '+transfer);}
  actor.finishActivity();assert.equal(tool.parent,null);
 }
 for(const [index,bed] of GARDEN_BEDS.entries())for(const crop of ['tomato','cucumber'] as const){
  actor.root.position.set(bed.approach.x,0,bed.approach.z);
  const fruit=gardenHarvestPoint(index,crop);
  actor.playGardenWork('harvest',fruit,crop);
  const tool=actor.root.getObjectByName('Garden tool harvest')!;
  const hand=actor.root.getObjectByName('WristR')!;
  let reach=Infinity,transfer=Infinity;
  for(let f=0;f<120;f++){
   actor.update(1/30);
   if(f<30)continue;
   const palm=hand.localToWorld(new THREE.Vector3(0,-.055,0));
   reach=Math.min(reach,palm.distanceTo(new THREE.Vector3(fruit.x,fruit.y,fruit.z)));
   transfer=Math.min(transfer,palm.distanceTo(tool.localToWorld(new THREE.Vector3(.10,.015,.045))));
  }
  assert.ok(reach<.10,role+' '+index+' '+crop+' fruit '+reach);
  assert.ok(transfer<.10,role+' '+index+' '+crop+' basket '+transfer);
  actor.finishActivity();
 }
});
