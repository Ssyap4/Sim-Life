import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialElectronics} from '../../src/shared/electronics';
import {DRINK_SEATS} from '../../src/shared/food';
import {COFFEE_DRINKS,coffeeCupsToday} from '../../src/shared/coffee';
import {planTask,evaluateTask} from '../tasks';
test('all fixed seats and coffee tiers support a 45-second seated cup',()=>{
 for(const role of ['vlad','alina'] as const)for(const seat of DRINK_SEATS)for(const coffee of [undefined,'coffeeBasic','coffeeCapsule','coffeePremium'] as const){
  const s=initialState();s.pantry.coffeeEgoiste=2;s.pantry.beansJardin=2;s.pantry.tea=2;s.characters[role].energy=30;
  if(coffee)s.world.electronics={...initialElectronics(),coffee};
  const p=planTask({type:'brew_coffee',blend:coffee?'beansJardin':'coffeeEgoiste',...(coffee?{drink:COFFEE_DRINKS[3]}:{}),seat});
  assert.ok(p);assert.equal(p.durationMs,45000);
  const r=evaluateTask(s,role,p.command);assert.ok(r.ok);
  assert.equal(r.state.characters[role].pose,'sit');assert.equal(coffeeCupsToday(r.state,role),1);
  assert.equal(r.state.pantry[coffee?'beansJardin':'coffeeEgoiste'],1);
  assert.equal(r.state.characters[role].energy,30+(coffee==='coffeePremium'?25:coffee==='coffeeCapsule'?20:coffee==='coffeeBasic'?15:10));
  const tea=planTask({type:'cook',recipe:'blackTeaCup',drinkSeat:seat});assert.ok(tea);assert.equal(tea.durationMs,45000);assert.ok(evaluateTask(s,role,tea.command).ok);
 }
});
test('purchased sofa and table support fresh coffee and reject missing seats',()=>{
 const s=initialState();s.pantry.coffeeEgoiste=3;s.pantry.tea=3;s.furnishing.soldFixtures=['table','sofa'];
 s.furnishing.placed=[{id:1,sku:'table-haven',x:2.39,z:-2.22,rotation:0,finish:'oak'},{id:2,sku:'chair-mellow',x:2.39,z:-.91,rotation:2,finish:'oak'},{id:3,sku:'sofa-luna',x:-2.36,z:2.02,rotation:2,finish:'oak'}];
 for(const [seat,id] of [['table',1],['sofa',3]] as const){
  const p=planTask({type:'brew_coffee',blend:'coffeeEgoiste',seat,furnitureId:id});assert.ok(p);assert.ok(evaluateTask(s,'vlad',p.command).ok);
 }
 const p=planTask({type:'brew_coffee',blend:'coffeeEgoiste',seat:'sofa',furnitureId:999});assert.ok(p);assert.equal(evaluateTask(s,'vlad',p.command).ok,false);
 assert.equal(s.pantry.coffeeEgoiste,3);assert.equal(coffeeCupsToday(s,'vlad'),0);
});
