import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {PET_IDS,PET_ROAM} from '../../src/shared/pets';
import {clockAt} from '../../src/shared/life';
import {startPetRestTogether,settlePetPair} from '../petPairPlay';
import {runPetRoutines} from '../pets';
import {PetActor} from '../../src/game/PetActor';
import {SimbaRig} from '../../src/game/SimbaRig';
import {loadSimbaModel} from './simbaModelFixture';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function fixture(){
 for(const a of PET_ROAM)for(const b of PET_ROAM){
  const gap=Math.hypot(a.x-b.x,a.z-b.z);
  if(gap<1.15||gap>2.65)continue;
  const s=initialState();s.clock=clockAt(600);
  for(const [i,id] of PET_IDS.entries()){
   const p={...(i?b:a)};
   Object.assign(s.pets[id],{position:p,energy:70,satiety:95,bladder:95,happiness:60,lastEventAt:400,
     routine:{kind:'wander',target:0,startedAt:590,until:610,route:{from:p,path:[]},goal:p}});
  }
  if(startPetRestTogether(structuredClone(s),600,new Set(),()=>.01))return s;
 }
 throw Error('No safe adjacent resting points');
}
test('shared rest starts on the normal life tick, retains both real positions and saves atomically',()=>{
 const s=fixture(),before=PET_IDS.map(id=>({...s.pets[id].position}));
 runPetRoutines(s,0,600,new Set(),()=>.01,undefined,new Map(),{availableOwners:new Set()});
 for(const [i,id] of PET_IDS.entries()){
  const p=s.pets[id];assert.equal(p.routine?.event,'pairRest');
  assert.equal(p.routine?.until,628);assert.deepEqual(p.position,before[i]);
  assert.deepEqual(p.routine?.route.path,[]);
 }
 const dir=mkdtempSync(join(tmpdir(),'pair-rest-133-'));
 try{const files=openServerFiles(dir);files.save(s);const back=files.load();
  for(const id of PET_IDS)assert.deepEqual(back.pets[id].routine,s.pets[id].routine);
 }finally{rmSync(dir,{recursive:true,force:true});}
 assert.ok(settlePetPair(s,610,new Set()));
 assert.equal(settlePetPair(s,628,new Set()),false);
 for(const id of PET_IDS){assert.equal(s.pets[id].energy,75);assert.equal(s.pets[id].happiness,63);assert.equal(s.pets[id].routine,undefined);}
 settlePetPair(s,629,new Set());assert.equal(s.pets.simba.energy,75);
});
test('shared rest yields to manual care, hunger, travel and missing partner without rewards',()=>{
 for(const mode of ['manual','hunger','away','missing'] as const){
  const s=fixture();assert.ok(startPetRestTogether(s,600,new Set(),()=>.01));
  if(mode==='hunger')s.pets.simba.satiety=10;
  if(mode==='away')s.world.dogWalker='vlad';
  if(mode==='missing')delete s.pets.simba.routine;
  assert.equal(settlePetPair(s,602,new Set(mode==='manual'?['verdell']:[])),false);
  for(const id of PET_IDS){assert.equal(s.pets[id].routine,undefined);assert.equal(s.pets[id].energy,70);assert.equal(s.pets[id].happiness,60);}
 }
});
test('shared rest never starts while a pet is walking, hungry, occupied or on cooldown',()=>{
 for(const mode of ['walking','hunger','busy','cooldown'] as const){
  const s=fixture();
  if(mode==='walking')s.pets.simba.routine!.route.path=[{x:100,z:100}];
  if(mode==='hunger')s.pets.simba.satiety=20;
  if(mode==='cooldown')s.pets.verdell.lastEventAt=599;
  assert.equal(startPetRestTogether(s,600,new Set(mode==='busy'?['simba']:[]),()=>.01),false);
 }
});
test('rest is sustained without idle pose cycling and releases on interruption',async()=>{
 const scene=await loadSimbaModel();
 for(const id of PET_IDS){
  const pet=new PetActor(id,id==='simba'?new SimbaRig(scene):undefined),anchor=pet.root.position.clone();
  pet.followRoute([],'event',undefined,undefined,undefined,false,undefined,undefined,0,undefined,undefined,'pairRest');
  for(let i=0;i<60*15;i++){pet.update(1/60);
   if(i>120){assert.ok(pet.performanceQA().nap>.80);assert.equal(pet.currentIdleGesture(),null);}
  }
  assert.ok(pet.root.position.equals(anchor));
  pet.react('pet','vlad');for(let i=0;i<60;i++)pet.update(1/60);
  assert.ok(pet.performanceQA().nap<.01);
 }
});