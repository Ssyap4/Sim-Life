import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {autonomyCandidates,foodSupplyProblem,fullLeisureCandidates} from '../../src/shared/autonomy';
import {addReadyFood} from '../../src/shared/readyFood';
test('50 percent is the care threshold for all seven needs and fridge portions are served',()=>{
 const state=initialState();state.autonomy.alina='needs';
 const needs=['hunger','energy','hygiene','bladder','social','fun','comfort'] as const;
 for(const need of needs)state.characters.alina[need]=80;
 state.meals.omelette=1;addReadyFood(state,'meal','omelette',1,'table');
 for(const need of needs){
   state.characters.alina[need]=50;assert.ok(autonomyCandidates(state,'alina').some(c=>c.need===need),need);
   state.characters.alina[need]=51;assert.ok(!autonomyCandidates(state,'alina').some(c=>c.need===need),need);
   state.characters.alina[need]=80;
 }
 state.characters.alina.hunger=50;
 for(const key of Object.keys(state.pantry) as (keyof typeof state.pantry)[])state.pantry[key]=0;
 state.meals.omelette=0;state.readyFood=[];assert.equal(foodSupplyProblem(state,'alina'),true);
 state.meals.omelette=1;addReadyFood(state,'meal','omelette',1,'fridge');
 assert.equal(foodSupplyProblem(state,'alina'),false);
 assert.ok(autonomyCandidates(state,'alina').some(c=>c.command.type==='act'&&c.command.actionId==='kitchenServe'));
 state.autonomy.alina='full';assert.ok(fullLeisureCandidates(state,'alina',0).length>=12);
 assert.equal(fullLeisureCandidates(state,'alina',0).some(c=>c.type==='play_game'&&c.device==='laptop'),true);
});

import * as THREE from 'three';
import {furnitureComfort,sleepRecoveryMultiplier} from '../../src/shared/furnitureComfort';
import {catPerchCandidates,currentCatPerch} from '../../src/shared/CatPerches';
import {FURNITURE_BY_ID,type PlacedFurniture} from '../../src/shared/furniture';
import {buildFurnishingModel} from '../../src/game/FurnishingArt';
import {petScratchers,petScratchPoint} from '../../src/shared/petFurniture';
import {recoverSleep} from '../timeControl';
test('furniture comfort affects real sleep recovery',()=>{
  const state=initialState();state.characters.vlad.energy=30;state.characters.vlad.sleepingOn=1;
  const item={id:1,sku:'bed-solo',x:0,z:0,rotation:0,finish:'oak'} as PlacedFurniture;
  state.furnishing.placed=[item];const better=structuredClone(state);better.furnishing.placed[0].sku='bed-canopy';
  const sleepers=new Map([['vlad','full']] as const);recoverSleep(state,20,sleepers);recoverSleep(better,20,sleepers);
  assert.ok(furnitureComfort('bed-canopy')>furnitureComfort('bed-solo'));
  assert.ok(sleepRecoveryMultiplier('bed-canopy')>sleepRecoveryMultiplier('bed-solo'));
  assert.ok(better.characters.vlad.energy>state.characters.vlad.energy);
  assert.ok(better.characters.vlad.comfort>state.characters.vlad.comfort);
});
test('each cat house has two real rotated sockets, bounded model, stale references invalidated',()=>{
  const state=initialState();
  for(const [i,sku] of ['pet-house-cabin','pet-house-soft','pet-house-tower'].entries()){
    const info=FURNITURE_BY_ID.get(sku)!;
    const model=buildFurnishingModel(sku,'oak');const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    assert.ok(size.x<=info.width+.03&&size.y<=info.height+.04&&size.z<=info.depth+.03,sku);
    const item={id:i+1,sku,x:2,z:3,rotation:1,finish:'oak'} as PlacedFurniture;
    state.furnishing.placed=[item];
    const sockets=catPerchCandidates(state.furnishing).filter(p=>p.key.startsWith('placed:'+item.id+':'));
    assert.equal(sockets.length,2);assert.ok(sockets.some(p=>p.entry==='inside'));assert.ok(sockets.some(p=>p.entry==='jump'));
    assert.ok(sockets.every(p=>p.approach.x>item.x&&currentCatPerch(state.furnishing,p)));
    if(sku==='pet-house-tower'){assert.equal(petScratchers(state.furnishing).length,1);assert.notDeepEqual(petScratchPoint(item),{x:item.x,z:item.z});}
    item.x+=.5;assert.ok(sockets.every(p=>!currentCatPerch(state.furnishing,p)));
  }
});

test('home food alerts do not follow a hungry resident into paid dining locations',()=>{
 const state=initialState();state.money=100000;state.autonomy.vlad='full';state.characters.vlad.hunger=35;
 for(const key of Object.keys(state.pantry) as (keyof typeof state.pantry)[])state.pantry[key]=0;
 state.readyFood=[];for(const key of Object.keys(state.meals) as (keyof typeof state.meals)[])state.meals[key]=0;
 assert.equal(foodSupplyProblem(state,'vlad'),true);
 for(const place of ['resort','cafe','spa','lake','grooming','market'] as const){
  state.world.places.vlad=place;assert.equal(foodSupplyProblem(state,'vlad'),false,place);
 }
 state.world.places.vlad='home';assert.equal(foodSupplyProblem(state,'vlad'),true);
});
test('autonomous food choices ignore expired batches and still prefer a fresh meal',()=>{
 const state=initialState();state.money=100000;state.autonomy.vlad='needs';state.characters.vlad.hunger=35;
 state.meals.omelette=1;addReadyFood(state,'meal','omelette',1,'table');
 state.meals.toast=1;addReadyFood(state,'meal','toast',1,'table');
 const toast=state.readyFood.find(b=>b.item==='toast')!;toast.expiresAt=0;
 const choices=autonomyCandidates(state,'vlad').filter(c=>c.need==='hunger');
 assert.deepEqual(choices[0].command,{type:'eat',recipe:'omelette'});
 assert.ok(!choices.some(c=>c.command.type==='eat'&&c.command.recipe==='toast'));
});

import {evaluateTask} from '../tasks';
import {recipeAvailability} from '../../src/shared/recipeAvailability';
test('073 hungry tired residents use actual recipe effort, not an artificial 16 percent minimum',()=>{
 for(const mode of ['needs','full'] as const)for(const role of ['vlad','alina'] as const){
  const s=initialState();s.money=100000;s.autonomy[role]=mode;
  Object.assign(s.characters[role],{hunger:5,energy:4,bladder:90,hygiene:90,fun:90,social:90,comfort:90});
  for(const key of Object.keys(s.pantry) as (keyof typeof s.pantry)[])s.pantry[key]=0;
  s.pantry.eggs=2;s.pantry.milk=1;
  assert.equal(recipeAvailability(s,role,'omelette').available,true);
  assert.equal(foodSupplyProblem(s,role),false);
  const choice=autonomyCandidates(s,role).find(c=>c.need==='hunger');
  assert.deepEqual(choice?.command,{type:'cook',recipe:'omelette'});
  const before=structuredClone(s),cooked=evaluateTask(s,role,choice!.command);assert.ok(cooked.ok);
  assert.deepEqual(s,before,'planning and validation cannot mutate household');
  assert.equal(cooked.state.money,s.money);assert.equal(cooked.state.characters[role].energy,0);
  assert.equal(cooked.state.meals.omelette,2);
  assert.equal(cooked.state.pantry.eggs,0);assert.equal(cooked.state.pantry.milk,0);
  const food=autonomyCandidates(cooked.state,role).find(c=>c.need==='hunger');
  assert.deepEqual(food?.command,{type:'eat',recipe:'omelette'});
  const ate=evaluateTask(cooked.state,role,food!.command);assert.ok(ate.ok);
  assert.equal(ate.state.characters[role].hunger,70);assert.equal(ate.state.meals.omelette,1);
  assert.equal(ate.state.money,100000);
  s.characters[role].energy=3.9;
  assert.equal(recipeAvailability(s,role,'omelette').available,false);
  assert.equal(foodSupplyProblem(s,role),true);
  assert.ok(!autonomyCandidates(s,role).some(c=>c.command.type==='cook'));
 }
});
