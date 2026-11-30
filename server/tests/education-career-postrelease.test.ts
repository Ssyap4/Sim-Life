import assert from 'node:assert/strict';
import {test} from 'node:test';
import {initialState} from '../../src/shared/protocol';
import {CAREER_MATERIALS,CAREER_QUESTIONS,careerMaterialOwner} from '../../src/shared/careerCurriculum';
import {MATERIALS,MATERIAL_BY_ID,studyQuestion,studyQuestions,careerStudyRecommendation} from '../../src/shared/educationCatalog';
import {educationalXP,levelXP,skillRank,nextClassSlots} from '../../src/shared/education';
import {applyEducation,completeStudy,studyDenial,validEducation} from '../education';
import {wishesFor} from '../../src/shared/wishes';

test('Both professions have separate practical progression from 0 to 20 with meaningful question banks',()=>{
 assert.equal(CAREER_MATERIALS.length,12);
 assert.equal(Object.keys(CAREER_QUESTIONS).length,42);
 assert.equal(new Set(Object.values(CAREER_QUESTIONS).map(q=>q.prompt)).size,42);
 for(const [role,skill] of [['alina','practical'],['vlad','technology']] as const){
  const s=initialState(),p=s.education.characters[role];s.money=100000;
  const items=CAREER_MATERIALS.filter(m=>careerMaterialOwner(m)===role&&m.channel==='practice');
  assert.equal(items.length,5);
  for(const [i,m] of items.entries()){
   assert.equal(m.skill,skill);assert.equal(m.min,4*i);assert.equal(m.max,4*i+4);
   assert.equal(MATERIAL_BY_ID.get(m.id),m);
   assert.equal(new Set(studyQuestions(m)).size,3);
   for(const id of studyQuestions(m)){const q=studyQuestion(id);assert.ok(q,id);assert.equal(q.choices.length,3);assert.ok(q.answer>=0&&q.answer<=2);assert.ok(q.explanation.length>10);}
  }
  for(let n=0;n<800&&skillRank(p.xp[skill]).level<20;n++){
   const m=careerStudyRecommendation(role,p,skill,true);assert.ok(m);assert.equal(careerMaterialOwner(m),role);
   assert.equal(studyDenial(s,role,m,0),undefined);assert.ok(educationalXP(m,role,p)>0);completeStudy(s,role,m,0);
  }
  assert.equal(skillRank(p.xp[skill]).level,20);
  assert.equal(s.money,100000);assert.ok(validEducation(s.education));
 }
});
test('career recommendations never select the other profession and wishes prefer real profile practice',()=>{
 for(const role of ['alina','vlad'] as const){
  const s=initialState(),p=s.education.characters[role];s.money=100000;
  for(const skill of ['attention','organization','creativity','practical','technology','communication','logic'] as const){
   for(const level of [0,4,8,12,16]){
    p.xp[skill]=levelXP(level);
    const m=careerStudyRecommendation(role,p,skill);
    assert.ok(m);assert.ok(!careerMaterialOwner(m)||careerMaterialOwner(m)===role);
    if(MATERIALS.some(i=>careerMaterialOwner(i)===role&&i.skill===skill&&!i.price&&educationalXP(i,role,p)>0&&['academy','practice'].includes(i.channel)))assert.equal(careerMaterialOwner(m),role);
   }
  }
  const main=role==='alina'?'practical':'technology';p.xp[main]=0;
  Object.assign(s.characters[role],{hunger:90,energy:90,hygiene:90,fun:90,social:90,comfort:90,bladder:90,mood:90});
  const wish=wishesFor(s,role).find(w=>w.id===(role==='alina'?'learn-hair':'learn-dev'));
  if(wish?.command?.type==='study')assert.equal(careerMaterialOwner(MATERIAL_BY_ID.get(wish.command.material)!),role);
 }
});
test('new professional courses have distinct lessons, real enrollment fees and independent progress',()=>{
 for(const role of ['alina','vlad'] as const){
  let s=initialState();s.money=100000;const m=MATERIAL_BY_ID.get('center:professional:'+role+'-foundation-course')!;
  const questions=[0,1,2].flatMap(n=>studyQuestions(m,n));assert.equal(new Set(questions).size,6);
  assert.ok(questions.every(id=>studyQuestion(id)));
  const start=nextClassSlots(0)[0];const booked=applyEducation(s,role,{type:'education_buy',id:m.id,slot:start},0);
  assert.ok(booked.ok);s=booked.state;assert.equal(s.money,94800);
  s.world.places[role]='education';
  assert.ok(studyDenial(s,role,m,start-1));
  for(let n=0;n<3;n++){assert.equal(studyDenial(s,role,m,start+n*1440),undefined);completeStudy(s,role,m,start+n*1440);}
  assert.equal(s.education.characters[role].enrollments[m.id].attended,3);
  assert.ok(studyDenial(s,role,m,start+2*1440));assert.equal(s.education.characters[role==='alina'?'vlad':'alina'].xp[m.skill],0);assert.ok(validEducation(s.education));
 }
});
