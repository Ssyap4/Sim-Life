import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyWorld} from '../locations';
import {FITNESS_PASSES,fitnessProfile,fitnessBookingSlots,fitnessPassDenial,activeFitnessCoach,fitnessAccess} from '../../src/shared/fitness';
import {gameMinutes} from '../../src/shared/life';
import {spaProgramSteps,SPA_PASSES} from '../../src/shared/spa';
const buy=(s:ReturnType<typeof initialState>,r:'vlad'|'alina',cmd:Record<string,unknown>)=>{const v=applyWorld(s,r,cmd);if(!v.ok)assert.fail(v.reason);return v.state;};
test('booking is free; ordinary membership is charged once and overlapping plans are rejected',()=>{
 let s=initialState();s.money=100000;
 s=buy(s,'vlad',{type:'fitness_book',at:fitnessBookingSlots(gameMinutes(s.clock))[0]});
 assert.equal(s.money,100000);assert.equal(s.ledger.length,0);
 s=buy(s,'vlad',{type:'fitness_pass',pass:'ten',expectedMoney:100000});
 const until=fitnessProfile(s,'vlad').until;assert.equal(s.money,95100);
 for(const pass of Object.keys(FITNESS_PASSES)){assert.equal(applyWorld(s,'vlad',{type:'fitness_pass',pass}).ok,false);}
 assert.equal(applyWorld(s,'alina',{type:'fitness_pass',pass:'family'}).ok,false);
 assert.equal(fitnessProfile(s,'vlad').until,until);
 assert.equal(s.ledger.filter(e=>e.category==='services').length,1);
 s=buy(s,'alina',{type:'fitness_pass',pass:'month',expectedMoney:95100});
 assert.equal(s.money,83200);
});
test('stale family budget is refused; personal training includes entry and blocks additional base passes',()=>{
 let s=initialState();s.money=100000;
 assert.equal(applyWorld(s,'vlad',{type:'fitness_coach_pass',focus:'strength',expectedMoney:99000}).ok,false);
 s=buy(s,'vlad',{type:'fitness_coach_pass',focus:'strength',expectedMoney:100000});
 assert.equal(s.money,88100);assert.ok(activeFitnessCoach(s,'vlad'));assert.ok(fitnessAccess(s,'vlad'));
 for(const pass of Object.keys(FITNESS_PASSES))assert.equal(applyWorld(s,'vlad',{type:'fitness_pass',pass}).ok,false);
 assert.equal(applyWorld(s,'alina',{type:'fitness_pass',pass:'family',expectedMoney:100000}).ok,false);
 assert.equal(applyWorld(s,'vlad',{type:'fitness_coach_pass',focus:'balanced'}).ok,false);
 assert.equal(s.ledger.filter(e=>e.category==='services').length,1);
});
test('family pass covers both, expiration permits a fresh purchase; no loss of existing paid days on coach upgrade',()=>{
 let s=initialState();s.money=100000;
 s=buy(s,'vlad',{type:'fitness_pass',pass:'family'});
 assert.ok(fitnessAccess(s,'vlad')&&fitnessAccess(s,'alina'));
 const until=fitnessProfile(s,'vlad').until;
 s=buy(s,'vlad',{type:'fitness_coach_pass',focus:'strength'});
 assert.equal(fitnessProfile(s,'vlad').until,until);
 assert.ok(fitnessPassDenial(s,'alina','single'));
 s.clock.day+=31;
 assert.equal(fitnessPassDenial(s,'vlad','family'),undefined);
 s=buy(s,'alina',{type:'fitness_pass',pass:'family'});
 assert.ok(fitnessAccess(s,'alina')&&fitnessAccess(s,'vlad'));
});
test('automatic SPA routines never add a paid massage to an ordinary visit',()=>{
 const s=initialState();s.world.places.vlad='spa';s.characters.vlad.energy=100;s.characters.vlad.hunger=100;
 for(const pass of Object.keys(SPA_PASSES) as (keyof typeof SPA_PASSES)[]){
  s.world.spa={vlad:{pass,used:[],changed:true}};
  const steps=spaProgramSteps(s,'vlad','recovery');
  assert.equal(steps.some(x=>x.action==='spaMassage'),pass==='package');
 }
});

import {repairWellness108,REFUND_LABEL} from '../../scripts/wellness-108-refund';
test('exact unused incident is refunded once without changing partner, possessions or progress',()=>{
 const s=initialState();s.money=39906;s.clock={day:16,minute:1352};
 s.world.fitness={vlad:{until:94748,fatigue:0,saunaDay:0,coach:{focus:'strength',until:37148}},alina:{until:0,fatigue:0,saunaDay:11,workouts:19}};
 s.ledger=[1148,1154,1156,1345,1345].map((minute,i)=>({id:70+i,day:16,minute,actor:'vlad',kind:'expense',category:'services',amount:i===0?11900:4900,label:i===0?'PULSE · Персональный тренер · Сила':'PULSE · Абонемент на 10 дней'}));
 const next=repairWellness108(s);assert.equal(next.money,71406);assert.equal(next.world.fitness!.vlad.until,0);assert.equal(next.world.fitness!.vlad.coach,undefined);
 assert.deepEqual(next.world.fitness!.alina,s.world.fitness!.alina);assert.deepEqual(next.furnishing,s.furnishing);assert.deepEqual(next.education,s.education);
 assert.equal(next.ledger.at(-1)?.label,REFUND_LABEL);assert.equal(next.ledger.at(-1)?.amount,31500);assert.equal(s.money,39906);
 assert.throws(()=>repairWellness108(next));s.world.fitness.vlad.coach!.startedDay=16;assert.throws(()=>repairWellness108(s));
});
