import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialHealth,humanHealth,petHealth,validHealth,clinicAvailable,vetAvailable,HEALTH_CHECKUP_INTERVAL} from '../../src/shared/health';
import {localActivity,applyWorld} from '../locations';
import {planTask} from '../tasks';
import {approachFor,stationById,clockMinutes} from '../../src/shared/locations';

test('110: healthy human can get a paid preventive exam once per seven game days; other resident unaffected',()=>{
 let s=initialState();s.money=100000;s.health=initialHealth();s.health.people.vlad.risk.sleep=80;
 s.world.places.vlad='clinic';Object.assign(s.characters.vlad,approachFor(stationById('clinic','clinic-doctor')!,'vlad'));
 assert.ok(clinicAvailable(s,'vlad','clinicCheckup'));assert.equal(clinicAvailable(s,'vlad','clinicExam'),false);
 assert.equal(planTask({type:'local_activity',action:'clinicCheckup',station:'clinic-pharmacy'}),null);
 assert.ok(planTask({type:'local_activity',action:'clinicCheckup',station:'clinic-doctor'}));
 const r=localActivity(s,'vlad','clinicCheckup','clinic-doctor');if(!r.ok)assert.fail(r.reason);s=r.state;
 assert.equal(s.money,99100);assert.equal(humanHealth(s,'vlad').checkupAt,clockMinutes(s.clock));assert.equal(humanHealth(s,'vlad').risk.sleep,40);
 assert.ok(validHealth(s.health));assert.equal(humanHealth(s,'alina').checkupAt,undefined);
 assert.equal(localActivity(s,'vlad','clinicCheckup','clinic-doctor').ok,false);
 s.clock.day+=HEALTH_CHECKUP_INTERVAL/1440;assert.ok(clinicAvailable(s,'vlad','clinicCheckup'));
 s.health!.people.vlad.illness={id:'cold',remaining:600,diagnosed:false};assert.equal(clinicAvailable(s,'vlad','clinicCheckup'),false);assert.ok(clinicAvailable(s,'vlad','clinicExam'));
});
test('110: preventive pet exams are independent, require actual visit, and cannot double charge',()=>{
 for(const pet of ['verdell','simba'] as const){
  let s=initialState();s.money=100000;s.health=initialHealth();s.health.pets[pet].hunger=200;
  assert.ok(vetAvailable(s,pet,'vetCheckup'));assert.equal(localActivity(s,'vlad','vetCheckup','service').ok,false);
  Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
  const trip=applyWorld(s,'vlad',{type:'car_travel',place:'work-clinic',pet});if(!trip.ok)assert.fail(trip.reason);s=trip.state;
  const walk=applyWorld(s,'vlad',{type:'approach',place:'work-clinic',station:'service'});if(!walk.ok)assert.fail(walk.reason);s=walk.state;
  s.money=849;assert.equal(localActivity(s,'vlad','vetCheckup','service').ok,false);assert.equal(petHealth(s,pet).checkupAt,undefined);
  s.money=100000;const r=localActivity(s,'vlad','vetCheckup','service');if(!r.ok)assert.fail(r.reason);s=r.state;
  assert.equal(s.money,99150);assert.equal(petHealth(s,pet).hunger,100);assert.ok(validHealth(s.health));assert.equal(localActivity(s,'vlad','vetCheckup','service').ok,false);
  assert.ok(vetAvailable(s,pet==='verdell'?'simba':'verdell','vetCheckup'));
 }
});
test('110: legacy health save without new fields remains valid; invalid checkup timestamp rejected',()=>{
 const s=initialState();s.health=initialHealth();assert.ok(validHealth(s.health));
 s.health.people.alina.checkupAt=-1;assert.equal(validHealth(s.health),false);
 delete s.health.people.alina.checkupAt;s.health.pets.simba.checkupAt=1.5;assert.equal(validHealth(s.health),false);
});

import {completeClinicService,completeVetService,takeGameMedicine,advanceHumanHealth,humanHealthNote,petHealthNote,healthEventName} from '../../src/shared/health';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('110: personal records preserve actual medical cost, diagnosis, medicine and recovery',()=>{
 let s=initialState();s.money=100000;s.health=initialHealth();
 s.health.people.vlad.illness={id:'poisoning',remaining:1440,diagnosed:false};
 assert.ok(!humanHealthNote(s,'vlad').includes('Отравление'));
 s.world.places.vlad='clinic';
 const perform=(a:import('../../src/shared/health').ClinicAction,id:string)=>{
  Object.assign(s.characters.vlad,approachFor(stationById('clinic',id)!,'vlad'));const r=localActivity(s,'vlad',a,id);if(!r.ok)assert.fail(r.reason);s=r.state;
 };
 perform('clinicExam','clinic-doctor');perform('clinicDiagnosis','clinic-diagnostics');perform('clinicMedicine','clinic-pharmacy');
 assert.equal(s.money,95350);assert.equal(humanHealth(s,'vlad').history?.reduce((sum,e)=>sum+e.price,0),4650);
 assert.equal(humanHealth(s,'vlad').history?.[0].condition,'poisoning');
 assert.equal(humanHealth(s,'alina').history,undefined);
 assert.ok(takeGameMedicine(s,'vlad'));assert.equal(takeGameMedicine(s,'vlad'),false);
 advanceHumanHealth(s,structuredClone(s),'vlad',1440);assert.equal(humanHealth(s,'vlad').history?.[0].action,'recovered');assert.equal(humanHealth(s,'vlad').illness,undefined);
 assert.equal(healthEventName(humanHealth(s,'vlad').history![0]),'Восстановление завершено');
 assert.ok(validHealth(s.health));
 const dir=mkdtempSync(join(tmpdir(),'health110-record-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().health,s.health);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('110: optional pet vaccination requires a recent preventive exam and respects separate 30-day records',()=>{
 let s=initialState();s.money=100000;s.health=initialHealth();
 assert.equal(vetAvailable(s,'verdell','vetVaccination'),false);
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
 const trip=applyWorld(s,'vlad',{type:'car_travel',place:'work-clinic',pet:'verdell'});if(!trip.ok)assert.fail(trip.reason);s=trip.state;
 Object.assign(s.characters.vlad,approachFor(stationById('work-clinic','service')!,'vlad'));
 const run=(a:import('../../src/shared/health').VetAction)=>{const r=localActivity(s,'vlad',a,'service');if(!r.ok)assert.fail(r.reason);s=r.state;};
 assert.equal(localActivity(s,'vlad','vetVaccination','service').ok,false);
 run('vetCheckup');assert.ok(vetAvailable(s,'verdell','vetVaccination'));run('vetVaccination');
 assert.equal(s.money,97750);assert.equal(petHealth(s,'verdell').history?.[0].action,'vetVaccination');assert.equal(petHealth(s,'simba').vaccinationAt,undefined);
 assert.equal(localActivity(s,'vlad','vetVaccination','service').ok,false);
 assert.equal(petHealth(s,'verdell').cooldown,0);assert.ok(petHealthNote(s,'verdell').includes('норме'));
 s.clock.day+=30;assert.equal(vetAvailable(s,'verdell','vetVaccination'),false);run('vetCheckup');assert.ok(vetAvailable(s,'verdell','vetVaccination'));
 s.health!.pets.verdell.illness={id:'stress',remaining:100,diagnosed:false};assert.equal(vetAvailable(s,'verdell','vetVaccination'),false);
 assert.ok(validHealth(s.health));
});
test('110: health records are bounded and reject cross-species actions and invalid prices',()=>{
 const s=initialState();s.health=initialHealth();
 for(let i=0;i<25;i++){completeClinicService(s,'vlad','clinicCheckup');s.clock.day+=7;}
 assert.equal(humanHealth(s,'vlad').history?.length,20);assert.ok(validHealth(s.health));
 const q=structuredClone(s);q.health!.people.vlad.history![0].action='vetVaccination';assert.equal(validHealth(q.health),false);
 const p=structuredClone(s);p.health!.people.vlad.history![0].price=-5;assert.equal(validHealth(p.health),false);
 completeVetService(s,'simba','vetCheckup');assert.equal(petHealth(s,'simba').history?.length,1);assert.ok(validHealth(s.health));
});
