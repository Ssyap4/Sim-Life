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
