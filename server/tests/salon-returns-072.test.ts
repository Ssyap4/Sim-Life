import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialGeneratedSalonDirectory,allocateGeneratedSalonClient,GENERATED_GOALS} from '../../src/shared/salonGenerated';
import {generatedSalonReturn,generatedSalonReturnDays} from '../../src/shared/salonReturns';
import {initialSalon,salonBefore,salonReturnAdvice,validSalon,type SalonClientRecord} from '../../src/shared/salon';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
test('Return conditions are individual, deterministic, bounded and evolve over actual game time',()=>{
 let directory=initialGeneratedSalonDirectory(52);const seen=new Set<string>(),events=new Set<string>(),scores=new Set<number>(),habits=new Set<string>(),days=new Set<number>();
 for(let i=0;i<180;i++){
  const result=allocateGeneratedSalonClient(directory,1);assert.ok(result);directory=result.directory;const p=result.profile;
  const r:SalonClientRecord={visits:2,revenue:5000,trust:70,last:{client:p.id,service:GENERATED_GOALS[p.goal].service,at:600,before:p.before,after:90,quality:90,pay:2500}};
  let prev=90;
  for(let day=0;day<=60;day++){
   const x=generatedSalonReturn(p,r,600+day*1440);assert.ok(x.before<=prev&&x.before>=15);prev=x.before;
   assert.deepEqual(x,generatedSalonReturn(structuredClone(p),structuredClone(r),600+day*1440));
   if(day===0)assert.equal(x.before,90);
   if(day===10){seen.add(x.prompt);events.add(x.event);habits.add(x.habit);scores.add(x.before);}
  }
  const d=generatedSalonReturnDays(p,r);assert.ok(d>=3&&d<=12);days.add(d);
 }
 assert.ok(seen.size>25);assert.equal(habits.size,3);assert.ok(events.size>=5);assert.ok(scores.size>=8);assert.ok(days.size>=3);
 console.log('RETURN_VARIETY',JSON.stringify({prompts:seen.size,events:events.size,habits:habits.size,scores:scores.size,intervals:days.size}));
});
test('Arrival condition remains frozen during procedure and authored behavior is unchanged',()=>{
 const result=allocateGeneratedSalonClient(initialGeneratedSalonDirectory(5),1)!;const p=result.profile,service=GENERATED_GOALS[p.goal].service;
 const s=initialState();s.clock=clockAt(600+7*1440);const r:SalonClientRecord={visits:1,revenue:2700,trust:68,last:{client:p.id,service,at:600,before:p.before,after:90,quality:90,pay:2700}};
 s.salon={...initialSalon(),owned:{day:1},generated:result.directory,inbox:{lastDay:1,pending:[],accepted:[p.id]},completed:1,revenue:2700,clients:{[p.id]:r}};
 const before=salonBefore(s,p.id);assert.equal(before,generatedSalonReturn(p,r,600+7*1440).before);assert.ok(salonReturnAdvice(s,p.id)!.at>=600+3*1440);
 s.salon.booking={client:p.id,at:600+7*1440,service,phase:1,startedDay:s.clock.day,arrivalBefore:before};assert.ok(validSalon(s.salon));
 s.clock=clockAt(1050+7*1440);assert.equal(salonBefore(s,p.id),before);
 s.salon.booking.arrivalBefore=101;assert.equal(validSalon(s.salon),false);
 s.salon.booking=undefined;assert.equal(salonBefore(s,'care-first'),43);
});
