import {applyCareer,advanceCareers} from '../careers';
import {CAREERS,shiftWindow} from '../../src/shared/careers';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {advanceLife} from '../life';
import {settleCompletedShifts,leaveShiftEarly} from '../jobs';
import {wishesFor} from '../../src/shared/wishes';
import {thoughtFor,foodSupplyProblem} from '../../src/shared/autonomy';
import {wishAtStart} from '../happiness';
import {workBreakStatus,validWorkCare,WORK_MEAL_PRICE,type WorkBreakEvent} from '../../src/shared/workContext';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

function seed(){const s=initialState();s.money=10000;const now=gameMinutes(s.clock);s.activeShifts.vlad={job:'ozon',hours:12,startedAt:now,endsAt:now+720,targetPay:6000};Object.assign(s.characters.vlad,{energy:90,hunger:80,bladder:70,hygiene:85,fun:80,comfort:80,social:80});return s;}
test('work wishes are informational even when an away gig is represented at home; neither actions nor points leak',()=>{
 const s=seed();s.characters.vlad.hunger=24;s.pantry.bread=0;
 const ws=wishesFor(s,'vlad');assert.ok(ws.some(w=>w.id==='after-work'&&w.status==='later'));assert.ok(ws.some(w=>w.id==='work-need-hunger'));
 assert.ok(ws.every(w=>!w.command&&w.status));assert.equal(foodSupplyProblem(s,'vlad'),false);
 assert.equal(wishAtStart(s,'vlad',{type:'act',actionId:'sofaRest'}),undefined);assert.equal(wishAtStart(s,'vlad',{type:'eat',recipe:'toast'}),undefined);
 assert.ok(!thoughtFor(s,'vlad').text.includes('дома так уютно'));
 delete s.activeShifts.vlad;assert.ok(wishesFor(s,'vlad').some(w=>w.need==='hunger'&&!w.status));
 for(const place of ['cafe','education','salon','industrial','park'] as const){s.world.places.vlad=place;assert.ok(wishesFor(s,'vlad').every(w=>!w.command||w.command.type==='local_activity'));}
});
test('12-hour warehouse shift has real breaks, paid meals, gradual costs and unchanged wages',()=>{
 let s=seed();const events:WorkBreakEvent[]=[];const before=s.money;
 s=advanceLife(s,720,['vlad','alina'],events);
 const care=s.activeShifts.vlad!.workCare!;assert.equal(care.minutes,720);assert.ok(events.some(e=>e.kind==='toilet'));assert.ok(events.some(e=>e.kind==='rest'));assert.ok(events.some(e=>e.kind==='meal'));assert.ok(care.meals>=1&&care.meals<=2);
 assert.equal(s.money,before-care.meals*WORK_MEAL_PRICE);assert.equal(s.ledger.filter(e=>e.kind==='expense'&&e.label.startsWith('Обед на работе')).length,care.meals);
 const p=s.characters.vlad;assert.ok(p.bladder>40,p.bladder+'');assert.ok(p.energy>25&&p.energy<90,p.energy+'');assert.ok(p.hunger>40,p.hunger+'');
 const paid=settleCompletedShifts(s);assert.equal(paid.completed[0].payment,6000);assert.equal(paid.state.money,s.money+6000);assert.equal(paid.state.characters.vlad.energy,p.energy);assert.equal(paid.state.characters.vlad.hunger,p.hunger);assert.equal(paid.state.characters.vlad.hygiene,p.hygiene);assert.equal(paid.state.activeShifts.vlad,undefined);assert.deepEqual(paid.state.happiness,s.happiness);
});
test('breaks survive a real save reload, no food is invented and no negative balance',()=>{
 let s=seed();s.money=0;s.characters.vlad.hunger=35;const e:WorkBreakEvent[]=[];
 s=advanceLife(s,210,['alina'],e);assert.equal(s.money,0);assert.equal(s.activeShifts.vlad!.workCare!.meals,0);assert.ok(e.some(x=>x.kind==='toilet'));assert.ok(!e.some(x=>x.kind==='meal'));assert.ok(s.characters.vlad.hunger<35);
 const dir=mkdtempSync(join(tmpdir(),'work-care-test-'));try{const f=openServerFiles(dir);f.save(s);const reload=f.load();assert.deepEqual(reload.activeShifts.vlad?.workCare,s.activeShifts.vlad?.workCare);const left=leaveShiftEarly(reload,'vlad');assert.ok(left.ok);assert.ok(left.state.money>=0);assert.equal(left.state.activeShifts.vlad,undefined);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('home orders keep existing care and do not auto-purchase meals; frozen needs and offline household never spend',()=>{
 const s=seed();const a=advanceLife(s,200,[]);assert.equal(a.activeShifts.vlad?.workCare,undefined);assert.equal(a.money,s.money);
 s.needsFrozen=true;const frozen=advanceLife(s,720,['vlad']);assert.equal(frozen.money,s.money);assert.equal(frozen.characters.vlad.hunger,100);assert.equal(frozen.activeShifts.vlad?.workCare?.meals,0);
 const h=seed();h.activeShifts.vlad={job:'vibeSite',homeDevice:'desktop',hours:4,startedAt:gameMinutes(h.clock),endsAt:gameMinutes(h.clock)+240,targetPay:2500};h.characters.vlad.hunger=30;
 const home=advanceLife(h,180,['vlad']);assert.equal(home.activeShifts.vlad?.workCare,undefined);assert.equal(home.money,h.money);assert.ok(wishesFor(home,'vlad').every(w=>!w.command));
});
test('work care is deterministic across clock step sizes, with correct event times and no duplicate charges',()=>{
 const start=seed();const events:WorkBreakEvent[]=[];const whole=advanceLife(start,360,['vlad'],events);let split=start;const small:WorkBreakEvent[]=[];for(let i=0;i<360;i+=10)split=advanceLife(split,10,['vlad'],small);
 assert.deepEqual(split.activeShifts.vlad?.workCare,whole.activeShifts.vlad?.workCare);assert.deepEqual(split.ledger,whole.ledger);assert.deepEqual(small,events);for(const n of ['energy','hunger','bladder','hygiene','fun','comfort','social'] as const)assert.equal(split.characters.vlad[n],whole.characters.vlad[n],n);
 const shift=whole.activeShifts.vlad!;assert.ok(validWorkCare(shift.workCare,shift.startedAt,shift.endsAt));assert.equal(validWorkCare({...shift.workCare,minutes:9999},shift.startedAt,shift.endsAt),false);assert.ok(workBreakStatus(whole,'vlad'));
});

test('office care respects pending duties and settles remaining pay without an extra energy charge',()=>{
 let s=initialState();s.clock=clockAt(shiftWindow('it',0).start);let result=applyCareer(s,'vlad',{type:'career_hire',career:'it'},gameMinutes(s.clock));assert.ok(result.ok);result=applyCareer(result.state,'vlad',{type:'career_start'},gameMinutes(result.state.clock));assert.ok(result.ok);s=result.state;
 const shift=s.careers.residents.vlad.shift!;assert.equal(shift.mode,'office');s.characters.vlad.bladder=20;s.characters.vlad.hunger=48;
 // Existing assigned tasks stay untouched; urgent toilet care still works.
 const before=structuredClone(shift.task);
 const events:WorkBreakEvent[]=[];s=advanceLife(s,15,['vlad'],events);assert.ok(events.some(e=>e.kind==='toilet'));assert.deepEqual(s.careers.residents.vlad.shift?.task,before);
 delete s.careers.residents.vlad.shift!.task;const remaining=shift.endsAt-gameMinutes(s.clock);s=advanceLife(s,remaining,['vlad'],events);
 const energy=s.characters.vlad.energy,money=s.money;advanceCareers(s,shift.startedAt,shift.endsAt,['vlad']);assert.equal(s.careers.residents.vlad.shift,null);assert.equal(s.characters.vlad.energy,energy);assert.equal(s.money,money+CAREERS.it.roles[0][1]);assert.ok(events.some(e=>e.kind==='meal'));assert.equal(s.world.places.vlad,'district');
});
test('simultaneous lunches compete atomically for actual money, never draw savings, and cancellation costs nothing',()=>{
 let s=seed();s.activeShifts.alina={...s.activeShifts.vlad!};s.money=WORK_MEAL_PRICE;s.savings.balance=20000;s.characters.vlad.hunger=s.characters.alina.hunger=30;s.characters.vlad.bladder=s.characters.alina.bladder=100;
 const e:WorkBreakEvent[]=[];s=advanceLife(s,90,['vlad','alina'],e);assert.equal(e.filter(x=>x.kind==='meal').length,1);assert.equal(s.money,0);assert.equal(s.savings.balance,20000);
 let c=seed();c.characters.vlad.hunger=30;c.characters.vlad.bladder=100;c=advanceLife(c,15,['vlad']);assert.equal(c.activeShifts.vlad?.workCare?.active?.kind,'meal');const balance=c.money;const left=leaveShiftEarly(c,'vlad');assert.ok(left.ok);assert.ok(left.state.money>=balance);assert.ok(!left.state.ledger.some(x=>x.kind==='expense'));
});
test('hunger reward prevents spending and work intentions become executable only after real work ends',()=>{
 const s=seed();s.characters.vlad.energy=65;s.characters.vlad.hunger=30;s.happiness.vlad.until.hunger=gameMinutes(s.clock)+1440;
 const e:WorkBreakEvent[]=[];const work=advanceLife(s,720,['vlad'],e);assert.equal(work.money,s.money);assert.equal(work.characters.vlad.hunger,100);assert.ok(!e.some(x=>x.kind==='meal'));
 work.characters.vlad.energy=65;const future=wishesFor(work,'vlad').find(w=>w.id==='after-work');assert.equal(future?.status,'later');assert.match(future?.title??'',/диване/);const done=settleCompletedShifts(work).state;assert.ok(wishesFor(done,'vlad').some(w=>w.id==='rest-break'&&w.command));assert.equal(done.happiness.vlad.points,s.happiness.vlad.points);
});
