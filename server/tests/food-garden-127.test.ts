import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {initialState} from '../../src/shared/protocol';
import {RECIPES,GROCERIES,ingredientList,type RecipeId} from '../../src/shared/food';
import {COOKING_RECIPES} from '../../src/shared/cookingProgression';
import {levelXP} from '../../src/shared/education';
import {recipeAvailability} from '../../src/shared/recipeAvailability';
import {marketProduct} from '../../src/shared/market';
import {GROCERY_DETAILS,RECIPE_DESCRIPTIONS} from '../../src/shared/storageSpace';
import {CROPS,advanceGarden,growthMinutes,validGarden} from '../../src/shared/garden';
import {applyFoodAction} from '../food';
import {finishGardenWork} from '../garden';
import {grantCart} from '../market';
import {selectIndoorDish} from '../../src/game/MealArt';
import {tableShelfMinutes,readyFoodShelfDays} from '../../src/shared/readyFood';
import {mealUtensil} from '../../src/game/CookingChoreography';
const dishes=['greekSalad','syrniki','vinaigrette','chickenCutlets','borscht','beefPlov','stuffedPeppers','cabbageRolls','caprese','zucchiniFritters','ratatouille','focaccia','moussaka','chickenKiev','tiramisu','duckBerry'] as const satisfies readonly RecipeId[];
test('new dishes enforce personal cooking level and consume exactly the recipe ingredients',()=>{
 for(const id of dishes)for(const role of ['vlad','alina'] as const){
  const s=initialState(),level=COOKING_RECIPES[id].minLevel;
  for(const [item,count] of ingredientList(id)){
   assert.ok(marketProduct('grocery:'+item));assert.ok(GROCERY_DETAILS[item]);
   s.pantry[item]=count;
  }
  assert.ok(RECIPE_DESCRIPTIONS[id]);s.education.characters[role].xp.cooking=levelXP(level-1);
  assert.equal(recipeAvailability(s,role,id).available,false);
  const old=structuredClone(s);assert.equal(applyFoodAction(s,role,{type:'cook',recipe:id}).ok,false);assert.deepEqual(s,old);
  s.education.characters[role].xp.cooking=levelXP(level);
  assert.equal(recipeAvailability(s,role,id).available,true,id);
  const result=applyFoodAction(s,role,{type:'cook',recipe:id},()=>.5);
  assert.ok(result.ok,!result.ok?result.reason:id);
  for(const [item] of ingredientList(id))assert.equal(result.state.pantry[item],0);
  assert.equal(result.state.meals[id],RECIPES[id].servings);
  assert.equal(result.state.readyFood.at(-1)?.item,id);
  const meal=applyFoodAction(result.state,role,{type:'eat',recipe:id},()=>.5);assert.ok(meal.ok);
  assert.equal(meal.state.meals[id],RECIPES[id].servings-1);
 }
});
test('new produce can be bought or grown and harvested into the same pantry',()=>{
 for(const crop of ['beet','cabbage','bellPepper','zucchini','eggplant','basil'] as const){
  let s=initialState();const product=marketProduct('grocery:'+crop)!;
  assert.equal(product.category,'vegetables');
  const bought=grantCart(s,[{id:product.id,quantity:1}]);assert.ok(bought.ok);assert.equal(bought.state.pantry[crop],GROCERIES[crop].quantity);
  s.garden!.seeds[crop]=1;
  assert.equal(finishGardenWork(s,'alina',{action:'plant',bed:0,crop,version:0,type:'garden_work'}).ok,false);
  Object.assign(s.garden!,{installed:true,equipment:{kit:true,drip:true},drip:true});
  const planted=finishGardenWork(s,'alina',{action:'plant',bed:0,crop,version:0,type:'garden_work'});assert.ok(planted.ok);s=planted.state;
  advanceGarden(s.garden,0,growthMinutes(crop));
  assert.equal(s.garden!.beds[0].plant?.remaining,CROPS[crop].yield);
  const picked=finishGardenWork(s,'alina',{action:'harvest',bed:0,version:s.garden!.beds[0].version,type:'garden_work'});assert.ok(picked.ok);
  assert.equal(picked.state.pantry[crop],CROPS[crop].yield);assert.ok(validGarden(picked.state.garden!));
 }
});
test('all new dishes render finite distinct geometry and borscht uses a spoon',()=>{
 const signatures=new Set<string>();
 for(const id of dishes){
  const group=new THREE.Group();selectIndoorDish(group,id);
  const counts:number[]=[];group.traverse(o=>{if(o instanceof THREE.Mesh)counts.push(o.geometry.getAttribute('position').count);});
  const box=new THREE.Box3().setFromObject(group);assert.ok(counts.length>0&&Number.isFinite(box.max.y)&&box.max.y<.2);
  signatures.add(JSON.stringify([counts,box.min.toArray(),box.max.toArray()]));
 }
 assert.equal(signatures.size,dishes.length);assert.equal(mealUtensil('borscht'),'spoon');
});

test('new salads have shorter freshness windows and refrigerated tiramisu keeps two days',()=>{
 for(const id of ['greekSalad','vinaigrette','caprese']){
  assert.equal(tableShelfMinutes(id),360);
  assert.equal(readyFoodShelfDays('meal',id,'fridge'),2);
 }
 assert.equal(readyFoodShelfDays('meal','tiramisu','fridge'),2);
 assert.equal(readyFoodShelfDays('meal','beefPlov','fridge'),3);
});

test('cold recipe preparation never shows a skillet or steam, then hot cooking restores them',async()=>{
 const {buildCookingStation}=await import('../../src/game/KitchenArt');
 const station=buildCookingStation(new THREE.Scene());
 for(const id of ['greekSalad','vinaigrette','caprese','tiramisu'] as const){
  station.recipe(id);
  for(const time of [0,5,11]){station.update(time);assert.equal(station.steam.visible,false);assert.equal(station.root.children[0].visible,false);}
 }
 station.recipe('borscht');station.update(5);
 assert.equal(station.root.children[0].visible,true);assert.equal(station.steam.visible,true);
});

test('new breakfast and joint cooking options respect the actual leading cook, not the helper skill',async()=>{
 const {SOCIAL_BY_ID,activityItems}=await import('../../src/shared/socialLife');
 const {dailyRoutineChoices}=await import('../../src/shared/dailyRoutine');
 const {cooperationDenial,pairScenes,completeTogether}=await import('../society');
 for(const id of ['syrniki','zucchiniFritters','duckBerry'] as const){
  const s=initialState(),min=COOKING_RECIPES[id].minLevel;
  s.clock.minute=480;s.autonomy.vlad='full';
  Object.assign(s.characters.vlad,{hunger:65,energy:85,hygiene:85,bladder:85,pose:'idle'});
  for(const [key,n] of ingredientList(id))s.pantry[key]=n;
  s.education.characters.vlad.xp.cooking=levelXP(min-1);
  const action=SOCIAL_BY_ID.get('cook')!;
  assert.ok(!activityItems(action,s,'vlad').some(i=>i.id===id));
  const command={type:'together' as const,action:'cook',item:id};
  assert.ok(cooperationDenial(s,'vlad',command));
  s.education.characters.vlad.xp.cooking=levelXP(min);
  assert.ok(activityItems(action,s,'vlad').some(i=>i.id===id));
  assert.equal(cooperationDenial(s,'vlad',command),undefined);
  assert.equal(s.education.characters.alina.xp.cooking,0);
  const homes=pairScenes(s,'vlad',command);assert.ok(homes);
  const r=completeTogether(s,'vlad',command,['vlad','alina'],0,homes);assert.ok(r.ok);
  assert.equal(r.state.meals[id],RECIPES[id].servings);
  for(const [key] of ingredientList(id))assert.equal(r.state.pantry[key],0);
  assert.ok(r.state.education.characters.alina.xp.cooking>0);
  if(id!=='duckBerry'){
   assert.ok(activityItems(SOCIAL_BY_ID.get('breakfastCare')!,s,'vlad').some(i=>i.id===id));
   assert.ok(dailyRoutineChoices(s,'vlad',new Set()).some(c=>c.command.type==='cook'&&c.command.recipe===id));
  }
 }
});
test('tiramisu is a real dessert portion for the existing home cinema, never free food',async()=>{
 const {applyTvFood}=await import('../food');
 const {isMediaFood}=await import('../../src/shared/food');
 const s=initialState();s.education.characters.alina.xp.cooking=levelXP(14);
 for(const [key,n] of ingredientList('tiramisu'))s.pantry[key]=n;
 const r=applyFoodAction(s,'alina',{type:'cook',recipe:'tiramisu'});assert.ok(r.ok);
 assert.ok(isMediaFood('tiramisu'));
 const eaten=applyTvFood(r.state,'vlad','tiramisu');assert.ok(eaten.ok);
 assert.equal(eaten.state.meals.tiramisu,3);
 assert.equal(eaten.state.money,s.money);
});
