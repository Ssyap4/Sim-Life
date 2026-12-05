import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {HOME_QUESTS,correctQuestChoice,validQuestChoice,validHomeQuests} from '../../src/shared/homeJobQuests';
import {CAREER_QUESTS_123} from '../../src/shared/careerQuests123';
import {INCIDENTS} from '../../src/shared/flagshipContent';
import {DEV_STUDIO_INCIDENTS} from '../../src/shared/devStudio';
import {careerIncidentVariant,hasCareerIncidentVariant} from '../../src/shared/careerIncidents123';
import {contractById,incidentFor,chosenIncident,pendingIncident,validFlagship,nextIncidentVariant} from '../../src/shared/flagship';
import {applyFlagship} from '../flagship';
import {beginShift,answerHomeQuest,settleCompletedShifts} from '../jobs';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('36 append-only career quests preserve indices and support real shuffled answers',()=>{
 const titles=new Set<string>();
 for(const [job,extra] of Object.entries(CAREER_QUESTS_123)){
  const pool=HOME_QUESTS[job as keyof typeof HOME_QUESTS];
  assert.equal(pool.length,16);assert.equal(extra.length,6);assert.deepEqual(pool.slice(10),extra);
  for(const [i,q] of extra.entries()){
   assert.ok(!titles.has(q.title));titles.add(q.title);
   const order=q.options.map((_,j)=>j).reverse();
   const run={nonce:'00000000-0000-4000-8000-000000000001',index:10+i,at:20,until:40,order};
   const second={...run,nonce:'00000000-0000-4000-8000-000000000002',index:0,at:50,until:70,order:pool[0].options.map((_,j)=>j)};
   assert.ok(validHomeQuests({job,startedAt:0,endsAt:100,quests:[run,second]}));
   assert.ok(validQuestChoice(q,run,correctQuestChoice(q,run)));
   assert.ok(q.explanation.length>25);
  }
 }
 assert.equal(titles.size,36);
});

test('All 19 repeat negotiation variants differ in text but preserve exact costs, time, quality and decision index',()=>{
 const all={...INCIDENTS,...DEV_STUDIO_INCIDENTS};assert.equal(Object.keys(all).length,19);
 for(const [id,base] of Object.entries(all)){
  assert.ok(hasCareerIncidentVariant(id));const v=careerIncidentVariant(id,base);
  assert.notEqual(v.prompt,base.prompt);assert.equal(v.choices.length,3);
  assert.equal(new Set(v.choices.map(c=>c.label)).size,3);
  assert.equal(new Set(v.choices.map(c=>c.feedback)).size,3);
  for(const [i,c] of v.choices.entries()){
   const {label,feedback,...effects}=c;const {label:oldLabel,feedback:oldFeedback,...oldEffects}=base.choices[i];
   assert.deepEqual(effects,oldEffects);assert.notEqual(feedback,oldFeedback);assert.ok(label.length>8);
  }
 }
});

test('Repeat order selects a new negotiation, survives storage, settles once, and alternates on the next repeat for both residents',()=>{
 for(const id of ['portfolio-web','care-budget']){
  const c=contractById(id)!,role=c.owner;
  let s=initialState();s.money=100000;s.clock=clockAt(4800);
  const p=s.flagship[role];p.completed=1;p.nextId=2;p.history=[{id:1,contract:id,finished:1000,quality:80,pay:5000,spent:0,cancelled:false}];
  const accepted=applyFlagship(s,role,{type:'flagship_accept',contract:id});assert.ok(accepted.ok);s=accepted.state;
  const a=s.flagship[role].project!;assert.equal(a.incidentVariant,1);assert.ok(validFlagship(s.flagship));
  assert.equal(incidentFor({...a,incidentVariant:undefined})?.prompt,INCIDENTS[id].prompt);
  assert.equal(validFlagship({...s.flagship,[role]:{...s.flagship[role],project:{...a,incidentVariant:2}}}),false);
  a.scores=[80];const pending=pendingIncident(a)!;assert.notEqual(pending.prompt,INCIDENTS[id].prompt);
  const picked=applyFlagship(s,role,{type:'flagship_decide',id:a.id,choice:2});assert.ok(picked.ok);s=picked.state;
  assert.equal(chosenIncident(s.flagship[role].project!)?.feedback,pending.choices[2].feedback);
  assert.equal(s.money,100000-pending.choices[2].cost);
  assert.equal(applyFlagship(s,role,{type:'flagship_decide',id:a.id,choice:2}).ok,false);
  const dir=mkdtempSync(join(tmpdir(),'career-123-'));
  try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.flagship[role].project?.incidentVariant,1);assert.ok(validFlagship(s.flagship));}
  finally{rmSync(dir,{recursive:true,force:true});}
  while(s.flagship[role].project){
   const project=s.flagship[role].project!,stage=project.scores.length;
   s.characters[role].energy=100;s.characters[role].hunger=100;
   const shift=beginShift(s,role,c.stages[stage].job,role==='vlad'?'desktop':'laptop',0,{id:project.id,stage,approach:0});assert.ok(shift.ok);s=shift.state;
   for(const run of s.activeShifts[role]!.quests!){s.clock=clockAt(run.at);const spec=HOME_QUESTS[c.stages[stage].job][run.index];const response=answerHomeQuest(s,role,run.nonce,correctQuestChoice(spec,run));assert.ok(response.ok);s=response.state;}
   s.clock=clockAt(s.activeShifts[role]!.endsAt);s=settleCompletedShifts(s).state;
  }
  assert.equal(s.flagship[role].history.at(-1)?.incidentVariant,1);assert.equal(nextIncidentVariant(s.flagship[role],id),undefined);assert.equal(settleCompletedShifts(s).completed.length,0);
 }
});
