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
