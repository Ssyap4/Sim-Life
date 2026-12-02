import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialGarden,growthMinutes} from '../../src/shared/garden';
import {gameMinutes} from '../../src/shared/life';
import {ingredientList,EMPTY_PANTRY} from '../../src/shared/food';
import {cookingShopping,harvestForecast,validCookingPlan} from '../../src/shared/mealPlanning';

test('planner works with no greenhouse, including an old save without garden',()=>{
  const state=initialState();
  state.pantry={...EMPTY_PANTRY};
  assert.deepEqual(harvestForecast(state,4320),[]);
  assert.deepEqual(harvestForecast({clock:state.clock},4320),[]);
  const rows=cookingShopping(state,[{recipe:'omelette',batches:2}]);
  for(const [id,n] of ingredientList('omelette')) assert.equal(rows.find(r=>r.ingredient===id)?.missing,n*2);
});

test('purchased but not installed greenhouse never supplies forecast',()=>{
  const state=initialState();state.garden=initialGarden();state.garden.equipment.kit=true;
  state.garden.beds[0].plant={crop:'tomato',grown:0,remaining:8};
  assert.deepEqual(harvestForecast(state,4320),[]);
});

test('ripe, irrigated and conditional harvest stay separate from pantry',()=>{
  const state=initialState();state.garden=initialGarden();state.garden.installed=true;
  state.garden.beds[0].plant={crop:'tomato',grown:growthMinutes('tomato'),remaining:3};
  state.garden.beds[1].plant={crop:'tomato',grown:growthMinutes('tomato')-60};
  state.garden.beds[2].plant={crop:'tomato',grown:growthMinutes('tomato')-180};
  state.garden.wetUntil=gameMinutes(state.clock)+90;
  const before=structuredClone(state.pantry);
  assert.deepEqual(harvestForecast(state,240),[{crop:'tomato',ripe:3,expected:8,conditional:8}]);
  assert.deepEqual(state.pantry,before);
  state.garden.drip=true;
  assert.deepEqual(harvestForecast(state,240),[{crop:'tomato',ripe:3,expected:16,conditional:0}]);
});

test('aggregate recipes and existing basket without double-counting pantry',()=>{
  const state=initialState();state.pantry={...EMPTY_PANTRY};
  const plan=[{recipe:'omelette' as const,batches:2},{recipe:'toast' as const,batches:2}];
  const baseline=cookingShopping(state,plan);
  const first=baseline[0];
  const existing=[{id:'grocery:'+first.ingredient,quantity:1}];
  const updated=cookingShopping(state,plan,existing).find(r=>r.ingredient===first.ingredient)!;
  assert.equal(updated.required,first.required);
  assert.equal(updated.missing,Math.max(0,first.required-updated.inCart));
  assert.ok(updated.add<=first.add);
  assert.ok(validCookingPlan(plan));
  assert.equal(validCookingPlan([{recipe:'__proto__',batches:1}]),false);
  assert.equal(validCookingPlan([...plan,plan[0]]),false);
  assert.equal(validCookingPlan([{recipe:'toast',batches:0}]),false);
});

import {applyMealPlan,initialMealPlan,validMealPlan} from '../../src/shared/mealPlanning';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('legacy save migrates without changing money, pantry or greenhouse ownership; plan survives reload',()=>{
 const dir=mkdtempSync(join(tmpdir(),'meal-plan-101-'));
 try{
   const files=openServerFiles(dir),old=files.load();old.money=100000;delete old.mealPlan;
   files.save(old);const s=files.load();
   assert.deepEqual(s.mealPlan,initialMealPlan());
   const result=applyMealPlan(s,{type:'meal_plan_change',version:0,recipe:'omelette',batches:2});
   assert.ok(result.ok);
   files.save(result.state);const restored=files.load();
   assert.deepEqual(restored.mealPlan,{version:1,lines:[{recipe:'omelette',batches:2}]});
   assert.equal(restored.money,s.money);assert.deepEqual(restored.pantry,s.pantry);assert.deepEqual(restored.garden,s.garden);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('stale concurrent edits and malformed recipe quantities do not modify plan or household',()=>{
 const s=initialState();
 const a=applyMealPlan(s,{type:'meal_plan_change',version:0,recipe:'omelette',batches:1});assert.ok(a.ok);
 assert.equal(applyMealPlan(a.state,{type:'meal_plan_change',version:0,recipe:'toast',batches:1}).ok,false);
 for(const batches of [5,-1,1.5,'1',null])assert.equal(applyMealPlan(a.state,{type:'meal_plan_change',version:1,recipe:'toast',batches}).ok,false);
 assert.equal(applyMealPlan(a.state,{type:'meal_plan_change',version:1,recipe:'__proto__',batches:1}).ok,false);
 const b=applyMealPlan(a.state,{type:'meal_plan_change',version:1,recipe:'toast',batches:1});assert.ok(b.ok);
 assert.equal(b.state.mealPlan?.lines.length,2);
 const c=applyMealPlan(b.state,{type:'meal_plan_change',version:2,recipe:'toast',batches:0});assert.ok(c.ok);
 assert.equal(c.state.mealPlan?.lines.length,1);assert.equal(c.state.money,s.money);
 assert.deepEqual(c.state.pantry,s.pantry);assert.ok(validMealPlan(c.state.mealPlan));
 const cleared=applyMealPlan(c.state,{type:'meal_plan_clear',version:3});assert.ok(cleared.ok);assert.deepEqual(cleared.state.mealPlan?.lines,[]);
});

test('paid groceries awaiting collection are not proposed for a duplicate purchase',()=>{
 const s=initialState();s.pantry={...EMPTY_PANTRY};
 const plan=[{recipe:'omelette' as const,batches:2}];
 const row=cookingShopping(s,plan)[0];
 s.world.deliveries.push({id:'test',role:'vlad',cost:200,readyAt:gameMinutes(s.clock)+10,lines:[{id:'grocery:'+row.ingredient,quantity:1}]});
 const updated=cookingShopping(s,plan).find(r=>r.ingredient===row.ingredient)!;
 assert.ok(updated.ordered>0);assert.equal(updated.missing,Math.max(0,row.missing-updated.ordered));assert.equal(updated.stock,0);
});
