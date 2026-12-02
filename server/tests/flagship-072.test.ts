import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initialState,type CharacterId,type GameState} from '../../src/shared/protocol';
import {ALL_CONTRACTS,CONTRACTS,availableContracts,contractById,validFlagship,validStageMark,type Approach} from '../../src/shared/flagship';
import {levelXP,SKILL_IDS} from '../../src/shared/education';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {shiftFullPay} from '../../src/shared/jobs';
import {applyFlagship} from '../flagship';
import {beginShift,leaveShiftEarly,settleCompletedShifts,answerHomeQuest} from '../jobs';
import {correctQuestChoice,homeQuestContent} from '../../src/shared/homeJobQuests';
import {openServerFiles} from '../storage';

const fresh=()=>{const s=initialState();s.money=100000;return s;};
function accept(s:GameState,r:CharacterId,id:string){const a=applyFlagship(s,r,{type:'flagship_accept',contract:id});assert.ok(a.ok);return a.state;}
function start(s:GameState,r:CharacterId,approach:Approach=0){
 const a=s.flagship[r].project!,stage=a.scores.length,job=contractById(a.contract)!.stages[stage].job;
 const res=beginShift(s,r,job,r==='vlad'?'desktop':'laptop',0,{id:a.id,stage,approach});assert.ok(res.ok);return res.state;
}
function finish(s:GameState,r:CharacterId,correct=true){
 let state=s;const shift=s.activeShifts[r]!;
 if(correct)for(const run of shift.quests!){
  state.clock=clockAt(run.at);
  const a=answerHomeQuest(state,r,run.nonce,correctQuestChoice(homeQuestContent(shift,run)!,run));assert.ok(a.ok);state=a.state;
 }
 state.clock=clockAt(shift.endsAt);
 return settleCompletedShifts(state);
}
test('28 authored contracts, 88 stages, three beginner offers per resident; other owner and locked contracts rejected',()=>{
 const s=fresh();assert.equal(CONTRACTS.length,28);assert.equal(CONTRACTS.reduce((n,c)=>n+c.stages.length,0),88);
 assert.equal(availableContracts(s,'vlad',gameMinutes(s.clock)).length,3);
 assert.equal(availableContracts(s,'alina',gameMinutes(s.clock)).length,3);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_accept',contract:'care-first'}).ok,false);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_accept',contract:'cozy-game'}).ok,false);
 assert.equal(applyFlagship(accept(s,'vlad','coffee-site'),'vlad',{type:'flagship_accept',contract:'pet-bot'}).ok,false);
});
test('Real stages on existing work system, quality choices and single final payout, ordinary job unaffected',()=>{
 let s=accept(fresh(),'vlad','coffee-site');s=start(s,'vlad',1);
 assert.equal(s.activeShifts.vlad!.hours,4);assert.equal(shiftFullPay(s.activeShifts.vlad!),0);
 const first=finish(s,'vlad');assert.equal(first.state.money,100000);assert.equal(first.completed[0].payment,0);
 assert.equal(first.state.flagship.vlad.project!.scores[0],92);
 s=start(first.state,'vlad',2);assert.equal(s.money,99550);assert.equal(s.activeShifts.vlad!.hours,3);
 const final=finish(s,'vlad');assert.equal(final.state.flagship.vlad.project,null);
 const h=final.state.flagship.vlad.history[0];assert.equal(h.quality,96);assert.equal(h.spent,450);
 assert.equal(final.state.money,99550+h.pay);assert.equal(final.state.ledger.filter(x=>x.kind==='income').length,1);
 assert.equal(settleCompletedShifts(final.state).completed.length,0);
 assert.equal(final.state.flagship.vlad.completed,1);assert.equal(final.state.flagship.vlad.reputation,55);
 assert.ok(!availableContracts(final.state,'vlad',gameMinutes(final.state.clock)).some(c=>c.id==='game-demo'));
 final.state.education.characters.vlad.xp.technology=levelXP(1);final.state.education.characters.vlad.xp.attention=levelXP(1);
 assert.ok(availableContracts(final.state,'vlad',gameMinutes(final.state.clock)).some(c=>c.id==='game-demo'));
 assert.ok(!availableContracts(final.state,'vlad',gameMinutes(final.state.clock)).some(c=>c.id==='coffee-site'));
 const regular=beginShift(final.state,'vlad','vibeSite','desktop');assert.ok(regular.ok);assert.ok(shiftFullPay(regular.state.activeShifts.vlad!)>=2000);
});
test('Cancelled and replayed stages never grant progress or wages; spending and acceptance are authoritative',()=>{
 let s=accept(fresh(),'alina','care-first');const a=s.flagship.alina.project!;
 assert.equal(beginShift(s,'alina','hairConsult','laptop',0,{id:a.id,stage:1,approach:2}).ok,false);
 assert.equal(beginShift(s,'alina','hairConsult','laptop',0,{id:a.id,stage:0,approach:99}).ok,false);
 const broke=structuredClone(s);broke.money=0;assert.equal(beginShift(broke,'alina','hairConsult','laptop',0,{id:a.id,stage:0,approach:2}).ok,false);
 s=start(s,'alina',2);assert.equal(applyFlagship(s,'alina',{type:'flagship_cancel',id:a.id}).ok,false);
 s.clock=clockAt(s.activeShifts.alina!.startedAt+60);
 const left=leaveShiftEarly(s,'alina');assert.ok(left.ok);
 assert.equal(left.state.money,99550);assert.deepEqual(left.state.flagship.alina.project!.scores,[]);
 const cancelled=applyFlagship(left.state,'alina',{type:'flagship_cancel',id:a.id});assert.ok(cancelled.ok);
 assert.equal(cancelled.state.flagship.alina.project,null);assert.equal(cancelled.state.flagship.alina.history[0].cancelled,true);
 assert.equal(cancelled.state.flagship.alina.completed,0);assert.equal(cancelled.state.money,99550);
 assert.equal(applyFlagship(cancelled.state,'alina',{type:'flagship_cancel',id:a.id}).ok,false);
});
test('Save/reload preserves both independent projects, stage marker and expenses',()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-flagship-'));
 try{
  let s=accept(accept(fresh(),'vlad','pet-bot'),'alina','care-course');
  s=start(start(s,'vlad',0),'alina',2);
  assert.ok(validFlagship(s.flagship));assert.ok(validStageMark(s.flagship,'alina','hairLesson',s.activeShifts.alina!.flagship));
  const files=openServerFiles(dir);files.save(s);const back=files.load();
  assert.deepEqual(back.flagship,s.flagship);assert.deepEqual(back.activeShifts,s.activeShifts);
  assert.equal(back.money,99550);assert.equal(back.flagship.vlad.project!.spent,0);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Late and low-quality submission is discounted, waiting never advances an inactive project',()=>{
 let s=accept(fresh(),'alina','care-first');
 s.clock=clockAt(s.flagship.alina.project!.deadline+60);
 assert.deepEqual(settleCompletedShifts(s).state.flagship.alina.project!.scores,[]);
 s=finish(start(s,'alina'), 'alina',false).state;
 s=finish(start(s,'alina'), 'alina',false).state;
 const h=s.flagship.alina.history[0];assert.equal(h.quality,53);assert.equal(h.pay,Math.round(6500*(.7+53*.004)*.8));
 assert.equal(s.flagship.alina.reputation,47);
});

import {once} from 'node:events';
import WebSocket,{type RawData} from 'ws';
import {startServer} from '../server';
import type {ServerPacket} from '../../src/shared/protocol';
function next(ws:WebSocket,predicate:(msg:ServerPacket)=>boolean):Promise<ServerPacket>{
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{ws.off('message',listener);reject(new Error('Project packet timeout'));},4000);
  function listener(raw:RawData){const msg=JSON.parse(raw.toString()) as ServerPacket;if(!predicate(msg))return;clearTimeout(timer);ws.off('message',listener);resolve(msg);}
  ws.on('message',listener);
 });
}
async function enter(port:number,r:CharacterId,code:string){
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/sync');await once(ws,'open');
 const ready=next(ws,m=>m.type==='ready'||m.type==='error');ws.send(JSON.stringify({type:'auth',role:r,code}));assert.equal((await ready).type,'ready');return ws;
}
test('Two actual clients accept independent projects, validate role and stage, start and cancel through websocket',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-flagship-net-'));const files=openServerFiles(dir);files.save(fresh());
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir});
 const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const denied=next(a,m=>m.type==='error');a.send(JSON.stringify({type:'flagship_accept',contract:'coffee-site'}));await denied;
  const accepted=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.project?.contract==='coffee-site');
  v.send(JSON.stringify({type:'flagship_accept',contract:'coffee-site'}));await accepted;
  const own=next(v,m=>m.type==='snapshot'&&m.state.flagship.alina.project?.contract==='care-first');
  a.send(JSON.stringify({type:'flagship_accept',contract:'care-first'}));await own;
  const mark={id:files.load().flagship.vlad.project!.id,stage:0,approach:2};
  const bad=next(v,m=>m.type==='error');v.send(JSON.stringify({type:'job_start',job:'vibeSite',device:'desktop',flagship:{...mark,stage:9}}));await bad;
  const started=next(a,m=>m.type==='snapshot'&&!!m.state.activeShifts.vlad?.flagship);
  v.send(JSON.stringify({type:'job_start',job:'vibeSite',device:'desktop',flagship:mark,pay:999999}));
  await started;assert.equal(files.load().money,99550);
  const stopped=next(a,m=>m.type==='snapshot'&&!m.state.activeShifts.vlad);
  v.send(JSON.stringify({type:'job_leave_early'}));await stopped;
  assert.equal(files.load().flagship.vlad.project!.scores.length,0);
  assert.equal(files.load().flagship.alina.project!.contract,'care-first');
  assert.equal(files.load().money,99550);
 }finally{sockets.forEach(s=>s.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {INCIDENTS} from '../../src/shared/flagshipContent';
import {pendingIncident,chosenIncident} from '../../src/shared/flagship';
test('All 16 additional contracts have distinct contextual incidents and valid three-way outcomes',()=>{
 assert.equal(Object.keys(INCIDENTS).length,16);
 const all=new Set<string>();
 for(const [id,incident] of Object.entries(INCIDENTS)){
  const c=contractById(id);assert.ok(c);assert.ok(c.stages.length>=2);
  assert.ok(incident.prompt.length>15);assert.ok(!all.has(incident.prompt));all.add(incident.prompt);
  assert.equal(incident.choices.length,3);assert.equal(new Set(incident.choices.map(x=>x.label)).size,3);
  assert.equal(new Set(incident.choices.map(x=>JSON.stringify([x.quality,x.cost,x.extraMinutes,x.payPercent,x.extraHours]))).size,3);
  for(const x of incident.choices){assert.ok(x.label.length>8);assert.ok(x.extraHours===0||x.extraHours===1);assert.ok(x.cost>=0);}
 }
});
test('Negotiation blocks the second stage, is role-owned, persisted and affects exact cost, time and payout',()=>{
 let s=accept(fresh(),'vlad','portfolio-web');const id=s.flagship.vlad.project!.id;
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:2}).ok,false);
 s=finish(start(s,'vlad'),'vlad').state;
 const a=s.flagship.vlad.project!;assert.ok(pendingIncident(a));
 assert.equal(beginShift(s,'vlad','vibeSite','desktop',0,{id,stage:1,approach:0}).ok,false);
 assert.equal(applyFlagship(s,'alina',{type:'flagship_decide',id,choice:2}).ok,false);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:9}).ok,false);
 const poor=structuredClone(s);poor.money=0;assert.equal(applyFlagship(poor,'vlad',{type:'flagship_decide',id,choice:2}).ok,false);
 const result=applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:2});assert.ok(result.ok);s=result.state;
 const chosen=chosenIncident(s.flagship.vlad.project!)!;
 assert.equal(s.money,99850);assert.equal(s.flagship.vlad.project!.deadline,a.deadline+180);assert.equal(s.flagship.vlad.project!.spent,150);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:2}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'sim-incident-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.flagship.vlad.project!.decision,2);assert.ok(validFlagship(s.flagship));}
 finally{rmSync(dir,{recursive:true,force:true});}
 const done=finish(start(s,'vlad'),'vlad').state,h=done.flagship.vlad.history[0];
 assert.equal(h.decision,2);assert.equal(h.spent,150);assert.equal(h.quality,78);
 assert.equal(h.pay,Math.round(7200*(1+chosen.payPercent/100)*(.7+78*.004)));
 assert.equal(done.money,99850+h.pay);
});
test('Each incident path can complete both careers without violating saves or minting repeat wages',()=>{
 for(const [id,incident] of Object.entries(INCIDENTS)){
  const c=contractById(id)!;
  for(const choice of [0,1,2]){
   let s=fresh();s.flagship[c.owner].completed=10;s.flagship[c.owner].reputation=100;for(const k of SKILL_IDS)s.education.characters[c.owner].xp[k]=levelXP(8);
   s=accept(s,c.owner,id);s=finish(start(s,c.owner),c.owner).state;
   const answer=applyFlagship(s,c.owner,{type:'flagship_decide',id:s.flagship[c.owner].project!.id,choice});assert.ok(answer.ok);s=answer.state;
   for(let i=1;i<c.stages.length;i++){
    s.characters[c.owner].energy=100;s.characters[c.owner].hunger=100;
    const running=start(s,c.owner,1);
    assert.equal(running.activeShifts[c.owner]!.hours,4+(i===1?incident.choices[choice].extraHours:0));
    assert.ok(validStageMark(running.flagship,c.owner,c.stages[i].job,running.activeShifts[c.owner]!.flagship));
    s=finish(running,c.owner).state;assert.ok(validFlagship(s.flagship));
   }
   assert.equal(s.flagship[c.owner].project,null);assert.equal(s.flagship[c.owner].history[0].decision,choice);
   assert.equal(s.ledger.filter(x=>x.kind==='income').length,1);
   assert.equal(s.money,100000+s.flagship[c.owner].history[0].pay-incident.choices[choice].cost);
  }
 }
});

test('Negotiation over actual websocket is synchronized, charged once and cannot be replayed',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-flagship-decide-net-'));const files=openServerFiles(dir);
 let s=accept(fresh(),'vlad','portfolio-web');s=finish(start(s,'vlad'),'vlad').state;
 const id=s.flagship.vlad.project!.id;files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir});const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const reject=next(a,m=>m.type==='error');a.send(JSON.stringify({type:'flagship_decide',id,choice:2}));await reject;
  const sync=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.project?.decision===2);
  v.send(JSON.stringify({type:'flagship_decide',id,choice:2,cost:0,payPercent:1000}));await sync;
  assert.equal(files.load().money,99850);assert.equal(files.load().flagship.vlad.project!.decision,2);
  const replay=next(v,m=>m.type==='error');v.send(JSON.stringify({type:'flagship_decide',id,choice:2}));await replay;
  assert.equal(files.load().money,99850);
 }finally{sockets.forEach(s=>s.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {PROJECT_REQUIREMENTS,missingProjectSkills,projectSkillEffects,decisionSkillNeed} from '../../src/shared/flagshipSkills';
import {PROFESSIONAL_MATERIALS,PROFESSIONAL_QUESTIONS} from '../../src/shared/professionalEducation';
import {MATERIAL_BY_ID,studyQuestions,studyQuestion} from '../../src/shared/educationCatalog';
import {completeStudy,studyDenial,validEducation} from '../education';
test('Every contract has explicit requirements, beginners stay free, later skills cannot be bypassed with cash or reputation',()=>{
 assert.equal(Object.keys(PROJECT_REQUIREMENTS).length,ALL_CONTRACTS.length);
 for(const c of CONTRACTS){
  const s=fresh(),p=s.flagship[c.owner];p.completed=10;p.reputation=100;
  const needs=missingProjectSkills(s.education.characters[c.owner],c.id);
  if(c.unlock===0){assert.equal(needs.length,0);assert.ok(applyFlagship(s,c.owner,{type:'flagship_accept',contract:c.id}).ok);}
  else{
   assert.ok(needs.length>=1&&needs.length<=2);assert.equal(applyFlagship(s,c.owner,{type:'flagship_accept',contract:c.id}).ok,false);
   for(const n of needs)s.education.characters[c.owner].xp[n.skill]=levelXP(n.need);
   assert.ok(applyFlagship(s,c.owner,{type:'flagship_accept',contract:c.id}).ok,c.id);
  }
 }
});
test('Professional lessons use the existing personal XP and validated curriculum, with unique meaningful questions and free entry',()=>{
 assert.equal(PROFESSIONAL_MATERIALS.length,16);assert.equal(Object.keys(PROFESSIONAL_QUESTIONS).length,32);
 const prompts=new Set<string>();
 for(const m of PROFESSIONAL_MATERIALS){
  assert.equal(MATERIAL_BY_ID.get(m.id),m);assert.equal(m.price,0);assert.equal(studyQuestions(m).length,2);
  for(const id of studyQuestions(m)){const q=studyQuestion(id)!;assert.ok(q);assert.ok(q.answer>=0&&q.answer<=2);assert.equal(q.choices.length,3);prompts.add(q.prompt);}
 }
 assert.equal(prompts.size,32);
 const s=fresh(),m=MATERIAL_BY_ID.get('academy:professional:vibe-start')!;
 assert.equal(studyDenial(s,'vlad',m,gameMinutes(s.clock)),undefined);
 completeStudy(s,'vlad',m,gameMinutes(s.clock));
 assert.ok(s.education.characters.vlad.xp.technology>=levelXP(1));
 assert.equal(s.education.characters.alina.xp.technology,0);assert.ok(validEducation(s.education));
});
test('Skill effects speed up actual work and boost quality, are bounded, persisted, and ordinary jobs remain unchanged',()=>{
 let s=accept(fresh(),'vlad','coffee-site');
 const p=s.education.characters.vlad;p.xp.technology=levelXP(12);p.xp.creativity=levelXP(8);
 const effects=projectSkillEffects(p,'vibeSite');assert.ok(effects.speed>0&&effects.speed<=10);assert.ok(effects.quality>0&&effects.quality<=10);
 const started=start(s,'vlad',0);const shift=started.activeShifts.vlad!;
 assert.equal(shift.flagshipSpeed,effects.speed);assert.equal(shift.flagshipQuality,effects.quality);
 assert.equal(shift.endsAt-shift.startedAt,Math.round(180*(100-(shift.homeSpeed??0)-effects.speed)/100));
 const dir=mkdtempSync(join(tmpdir(),'sim-skill-shift-'));
 try{const files=openServerFiles(dir);files.save(started);assert.deepEqual(files.load().activeShifts.vlad,shift);}finally{rmSync(dir,{recursive:true,force:true});}
 const result=finish(started,'vlad').state;
 assert.equal(result.flagship.vlad.project!.scores[0],77+effects.quality);
 const regular=beginShift(result,'vlad','vibeSite','desktop');assert.ok(regular.ok);assert.equal(regular.state.activeShifts.vlad!.flagshipSpeed,undefined);
});
test('Optional advanced negotiation choice is skill-gated but another choice is always available',()=>{
 let s=fresh();s.flagship.vlad.completed=6;s.flagship.vlad.reputation=90;
 s.education.characters.vlad.xp.technology=levelXP(6);s.education.characters.vlad.xp.logic=levelXP(4);
 s=accept(s,'vlad','coop-game');s=finish(start(s,'vlad'),'vlad').state;
 const id=s.flagship.vlad.project!.id;
 assert.equal(decisionSkillNeed(s.education.characters.vlad,'coop-game',1)?.need,4);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:1}).ok,false);
 assert.ok(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:0}).ok);
 assert.ok(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:2}).ok);
 s.education.characters.vlad.xp.attention=levelXP(4);assert.ok(applyFlagship(s,'vlad',{type:'flagship_decide',id,choice:1}).ok);
});

import {educationalXP,skillRank} from '../../src/shared/education';
import {MATERIALS} from '../../src/shared/educationCatalog';
test('All current contract skill thresholds reachable with varied free lessons, without repeating a paid or free lesson',()=>{
 for(const role of ['vlad','alina'] as const){
  const s=fresh(),p=s.education.characters[role],used=new Set<string>();
  const targets=Object.fromEntries(SKILL_IDS.map(k=>[k,Math.max(0,...CONTRACTS.filter(c=>c.owner===role).map(c=>PROJECT_REQUIREMENTS[c.id].skills?.[k]??0))]));
  let minutes=0;
  for(const k of SKILL_IDS)while(skillRank(p.xp[k]).level<targets[k]){
   const choices=MATERIALS.filter(m=>m.skill===k&&!m.price&&!m.program&&!m.certificate&&!used.has(m.id)&&educationalXP(m,role,p)>0)
    .sort((a,b)=>educationalXP(b,role,p)-educationalXP(a,role,p));
   assert.ok(choices.length,role+' '+k+' '+skillRank(p.xp[k]).level);
   const item=choices[0];used.add(item.id);minutes+=item.minutes;completeStudy(s,role,item,gameMinutes(s.clock));
  }
  assert.ok(used.size<40);
  assert.equal(s.money,100000);
  assert.ok(CONTRACTS.filter(c=>c.owner===role).every(c=>missingProjectSkills(p,c.id).length===0));
  console.log('FLAGSHIP_FREE_PATH',JSON.stringify({role,distinctLessons:used.size,minutes,targets}));
 }
});

import {CLIENTS,FOLLOWUPS,clientKey,clientRecord,clientGate,clientOutcome} from '../../src/shared/flagshipClients';
test('All 45 contracts have client profiles, twelve relationship offers have real distinct stages and skills',()=>{
 assert.equal(ALL_CONTRACTS.length,45);assert.equal(new Set(ALL_CONTRACTS.map(c=>c.id)).size,45);
 assert.equal(ALL_CONTRACTS.reduce((n,c)=>n+c.stages.length,0),137);
 assert.equal(Object.keys(CLIENTS).length,37);assert.equal(FOLLOWUPS.filter(f=>f.kind==='repeat').length,8);
 assert.equal(FOLLOWUPS.filter(f=>f.kind==='referral').length,4);
 for(const c of ALL_CONTRACTS){assert.ok(CLIENTS[clientKey(c.id)],c.id);assert.ok(PROJECT_REQUIREMENTS[c.id]);}
 for(const f of FOLLOWUPS){assert.equal(contractById(f.source)?.owner,f.contract.owner);assert.ok(f.contract.stages.length>=2);assert.ok(f.delay>0);}
});
function trainAll(s:GameState,r:CharacterId){for(const k of SKILL_IDS)s.education.characters[r].xp[k]=levelXP(8);}
function deliver(s:GameState,r:CharacterId,approach:Approach=1){while(s.flagship[r].project){
 s.characters[r].energy=100;s.characters[r].hunger=100;
 s=finish(start(s,r,approach),r).state;
 const a=s.flagship[r].project;
 if(a&&pendingIncident(a)){const response=applyFlagship(s,r,{type:'flagship_decide',id:a.id,choice:0});assert.ok(response.ok);s=response.state;}
 }return s;}
test('Actual first delivery creates a durable client; followup timing, skills, one-time referral and income remain authoritative',()=>{
 let s=deliver(accept(fresh(),'vlad','coffee-site'),'vlad');
 const first=clientRecord(s.flagship.vlad,'coffee-site')!;assert.equal(first.trust,75);assert.equal(first.completed,1);assert.equal(first.totalPaid,s.flagship.vlad.history[0].pay);
 assert.equal(clientRecord(s.flagship.alina,'coffee-site'),undefined);
 assert.ok(!clientGate(s.flagship.vlad,'return-coffee',gameMinutes(s.clock)));
 s.clock=clockAt(first.lastAt+1440);assert.ok(clientGate(s.flagship.vlad,'ref-bakery',gameMinutes(s.clock)));
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_accept',contract:'ref-bakery'}).ok,false);
 trainAll(s,'vlad');assert.ok(availableContracts(s,'vlad',gameMinutes(s.clock)).some(c=>c.id==='ref-bakery'));
 const before=s.money;s=deliver(accept(s,'vlad','ref-bakery'),'vlad');assert.ok(s.money>before);
 assert.equal(clientRecord(s.flagship.vlad,'ref-bakery')?.completed,1);
 s.clock=clockAt(first.lastAt+3*1440);assert.ok(availableContracts(s,'vlad',gameMinutes(s.clock)).some(c=>c.id==='return-coffee'));
 s=deliver(accept(s,'vlad','return-coffee'),'vlad');
 const repeat=clientRecord(s.flagship.vlad,'coffee-site')!;
 assert.equal(repeat.completed,2);assert.equal(repeat.trust,100);assert.equal(repeat.totalPaid,s.flagship.vlad.history.filter(h=>clientKey(h.contract)==='coffee-site').reduce((n,h)=>n+h.pay,0));
 assert.equal(clientRecord(s.flagship.vlad,'return-coffee'),repeat);
 assert.ok(!clientGate(s.flagship.vlad,'return-coffee',gameMinutes(s.clock)));
 // Client relationships are independent of the bounded portfolio list.
 s.flagship.vlad.history=[];s.clock=clockAt(repeat.lastAt+4*1440);
 assert.equal(clientGate(s.flagship.vlad,'ref-bakery',gameMinutes(s.clock)),false);
 assert.ok(clientGate(s.flagship.vlad,'return-coffee',gameMinutes(s.clock)));
 const dir=mkdtempSync(join(tmpdir(),'sim-client-records-'));
 try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().flagship.vlad.clients,s.flagship.vlad.clients);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('Every relationship order can be completed using the real job engine, but never before its prerequisites',()=>{
 for(const f of FOLLOWUPS){let s=fresh();const r=f.contract.owner;trainAll(s,r);
  s.flagship[r].completed=10;s.flagship[r].reputation=100;
  assert.equal(applyFlagship(s,r,{type:'flagship_accept',contract:f.contract.id}).ok,false);
  const at=gameMinutes(s.clock);clientOutcome(s,r,f.source,at,95,9000,0,false,false);
  s.clock=clockAt(at+f.delay*1440);
  assert.ok(availableContracts(s,r,gameMinutes(s.clock)).some(c=>c.id===f.contract.id),f.contract.id);
  s=deliver(accept(s,r,f.contract.id),r);
  assert.equal(s.ledger.filter(x=>x.kind==='income').length,1);assert.ok(validFlagship(s.flagship));
  assert.equal(clientRecord(s.flagship[r],f.contract.id)!.completed,f.kind==='repeat'?2:1);
 }
});
test('Customer preferences affect trust; failure, cancellation, recovery and corrupt records are handled',()=>{
 const s=fresh(),r='alina',now=gameMinutes(s.clock);
 const budget=clientOutcome(s,r,'care-budget',now,83,6000,0,false,false);
 const costly=clientOutcome(s,r,'care-first',now,83,6000,900,false,false);
 assert.equal(budget.trust,75);assert.equal(costly.trust,68);
 assert.ok(validFlagship(s.flagship));
 const late=clientOutcome(s,r,'care-budget',now+10,80,4800,0,true,false);assert.ok(late.trust<budget.trust);
 let active=accept(s,r,'care-budget');const id=active.flagship[r].project!.id;
 const cancelled=applyFlagship(active,r,{type:'flagship_cancel',id});assert.ok(cancelled.ok);active=cancelled.state;
 const lost=clientRecord(active.flagship[r],'care-budget')!;assert.equal(lost.trust,late.trust-12);assert.equal(lost.cancelled,1);
 assert.equal(applyFlagship(active,r,{type:'flagship_cancel',id}).ok,false);
 const recovered=clientOutcome(active,r,'care-budget',now+100,95,6500,0,false,false);assert.ok(recovered.trust>lost.trust);
 const corrupt=structuredClone(active);corrupt.flagship.alina.clients!['care-budget'].trust=101;assert.equal(validFlagship(corrupt.flagship),false);
 const wrong=structuredClone(active);wrong.flagship.vlad.clients!['care-budget']=budget;assert.equal(validFlagship(wrong.flagship),false);
});

import {SPECIALIZATIONS,SPECIALTY_CONTRACTS,SPECIALTY_MATERIALS,SPECIALTY_QUESTIONS} from '../../src/shared/professionalSpecialties';
import {examIncluded,specialtyStudyNeed} from '../../src/shared/educationCatalog';
import {applyEducation} from '../education';
import {nextClassSlots} from '../../src/shared/education';
test('Specialty courses and workshops use real paid education, distinct questions, and existing personal skill XP',()=>{
 assert.equal(SPECIALTY_MATERIALS.length,8);assert.equal(Object.keys(SPECIALTY_QUESTIONS).length,26);
 const seen=new Set<string>();
 for(const m of SPECIALTY_MATERIALS){
  assert.ok(m.price>0);assert.equal(MATERIAL_BY_ID.get(m.id),m);
  for(let i=0;i<(m.sessions??1);i++)for(const id of studyQuestions(m,i)){const q=studyQuestion(id)!;assert.ok(q,id);assert.ok(!seen.has(q.prompt));seen.add(q.prompt);}
 }
 assert.equal(seen.size,26);
 const s=fresh(),r='vlad',p=s.education.characters[r];
 p.xp.logic=levelXP(4);
 const workshop=MATERIAL_BY_ID.get('academy:professional:network-workshop')!,free=MATERIAL_BY_ID.get('academy:professional:net-code')!;
 assert.ok(workshop.xp/workshop.minutes>free.xp/free.minutes*2);
 assert.ok(studyDenial(s,r,workshop,480));
 const paid=applyEducation(s,r,{type:'education_buy',id:workshop.id});assert.ok(paid.ok);
 assert.equal(paid.state.money,100000-workshop.price);
 assert.equal(applyEducation(paid.state,'alina',{type:'education_buy',id:workshop.id}).ok,false);
 assert.equal(studyDenial(paid.state,r,workshop,480),undefined);
 completeStudy(paid.state,r,workshop,480);
 assert.ok(paid.state.education.characters.vlad.xp.technology>0);
 assert.equal(paid.state.education.characters.alina.xp.logic,0);
 assert.ok(validEducation(paid.state.education));
});
test('Both specializations have self-study and included-exam course routes, with personal qualification gating only extra contracts',()=>{
 for(const [id,spec] of Object.entries(SPECIALIZATIONS)){
  const c=SPECIALTY_CONTRACTS.find(c=>PROJECT_REQUIREMENTS[c.id].certificates?.includes(id))!,r=c.owner;
  const s=fresh(),p=s.education.characters[r],exam=MATERIAL_BY_ID.get(spec.exam)!,course=MATERIAL_BY_ID.get(spec.course)!,theory=MATERIAL_BY_ID.get(spec.theory)!;
  trainAll(s,r);s.flagship[r].completed=10;s.flagship[r].reputation=100;
  assert.ok(specialtyStudyNeed(p,exam));assert.equal(applyEducation(s,r,{type:'education_buy',id:exam.id}).ok,false);
  assert.equal(applyFlagship(s,r,{type:'flagship_accept',contract:c.id}).ok,false);
  const free=structuredClone(s);completeStudy(free,r,theory,480);
  const bought=applyEducation(free,r,{type:'education_buy',id:exam.id});assert.ok(bought.ok);assert.equal(bought.state.money,100000-exam.price);
  assert.equal(applyFlagship(bought.state,r,{type:'flagship_accept',contract:c.id}).ok,false);
  bought.state.world.places[r]='education';
  assert.equal(studyDenial(bought.state,r,exam,480),undefined);
  completeStudy(bought.state,r,exam,480);
  assert.ok(validEducation(bought.state.education));assert.ok(bought.state.education.characters[r].certificates.includes(id));
  assert.equal(applyEducation(bought.state,r,{type:'education_buy',id:exam.id}).ok,false);
  assert.ok(applyFlagship(bought.state,r,{type:'flagship_accept',contract:c.id}).ok);
  bought.state.world.places[r]='home';const done=deliver(accept(bought.state,r,c.id),r);
  assert.ok(clientRecord(done.flagship[r],c.id));assert.equal(done.flagship[r].history.length,1);
  const entry=applyEducation(s,r,{type:'education_buy',id:course.id,slot:nextClassSlots(480)[0]});assert.ok(entry.ok);
  const courseState=entry.state;courseState.world.places[r]='education';
  const enrollment=courseState.education.characters[r].enrollments[course.id];
  for(const date of enrollment.dates){assert.equal(studyDenial(courseState,r,course,date),undefined);completeStudy(courseState,r,course,date);}
  assert.ok(examIncluded(courseState.education.characters[r],exam));const included=applyEducation(courseState,r,{type:'education_buy',id:exam.id});assert.ok(included.ok);
  assert.equal(included.state.money,100000-course.price);
  assert.ok(!examIncluded(courseState.education.characters[r],MATERIAL_BY_ID.get('exam:'+spec.skill)!));
  assert.ok(validEducation(included.state.education));
 }
});

import {DEV_MODULES,devModule,devTests,devEffects,type DevAction} from '../../src/shared/devWorkspace';
function dev(s:GameState,action:DevAction){const a=s.flagship.vlad.project!;const res=applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:a.scores.length,action});assert.ok(res.ok);return res.state;}
test('Every developer contract stage has a functioning simulated module, distinct input cases and a deterministic repair',()=>{
 assert.equal(Object.keys(DEV_MODULES).length,15);
 const used=new Set<string>();let count=0;
 for(const c of ALL_CONTRACTS.filter(c=>c.owner==='vlad'))for(let stage=0;stage<c.stages.length;stage++){
  const m=devModule(c,stage);assert.ok(m,c.id+' '+stage);used.add(m.file);count++;
  const w={stage,implementation:0 as const,tested:true,fixed:false,retested:false};
  const broken=devTests(c,w);assert.ok(broken.length>=3&&broken.length<=4);assert.ok(broken.some(t=>!t.passed));assert.ok(broken.some(t=>t.passed));
  assert.ok(devTests(c,{...w,fixed:true,retested:true}).every(t=>t.passed));
  assert.ok(devTests(c,{...w,implementation:1}).every(t=>t.passed));
 }
 assert.equal(used.size,15);assert.equal(count,ALL_CONTRACTS.filter(c=>c.owner==='vlad').reduce((n,c)=>n+c.stages.length,0));
});
test('Developer workbench is optional, persisted and owner/stage bound; repair costs real time and affects actual delivery',()=>{
 let s=accept(fresh(),'vlad','coffee-site');const a=s.flagship.vlad.project!;
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:0,action:'safe'}).ok,false);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:0,action:'test'}).ok,false);
 s=dev(s,'fast');assert.equal(devEffects(contractById(a.contract)!,s.flagship.vlad.project!.workspace).quality,-6);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:0,action:'fast'}).ok,false);
 assert.equal(applyFlagship(s,'alina',{type:'flagship_dev',id:a.id,stage:0,action:'test'}).ok,false);
 s=dev(s,'test');s=dev(s,'fix');s=dev(s,'retest');
 const w=s.flagship.vlad.project!.workspace!;
 assert.deepEqual(devEffects(contractById(a.contract)!,w),{minutes:45,quality:8});
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:0,action:'retest'}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-workspace-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.deepEqual(s.flagship.vlad.project!.workspace,w);
 s=start(s,'vlad');const shift=s.activeShifts.vlad!;assert.equal(shift.endsAt-shift.startedAt,Math.round(180*(100-(shift.homeSpeed??0)-(shift.flagshipSpeed??0))/100)+45);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:0,action:'test'}).ok,false);
 files.save(s);s=files.load();assert.deepEqual(s.activeShifts.vlad,shift);
 s.clock=clockAt(shift.startedAt+10);const left=leaveShiftEarly(s,'vlad');assert.ok(left.ok);assert.deepEqual(left.state.flagship.vlad.project!.workspace,w);
 s=finish(start(left.state,'vlad'),'vlad').state;assert.equal(s.flagship.vlad.project!.scores[0],85);assert.equal(s.flagship.vlad.project!.workspace,undefined);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_dev',id:a.id,stage:0,action:'fast'}).ok,false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Reliable implementation unlocks with existing technology skill; no forced extra tasks, corrupted workspaces rejected',()=>{
 let s=accept(fresh(),'vlad','coffee-site');s.education.characters.vlad.xp.technology=levelXP(2);
 s=dev(s,'safe');s=dev(s,'test');assert.deepEqual(devEffects(contractById('coffee-site')!,s.flagship.vlad.project!.workspace),{minutes:35,quality:8});
 const bad=structuredClone(s);bad.flagship.vlad.project!.workspace!.fixed=true;assert.equal(validFlagship(bad.flagship),false);
 const wrong=structuredClone(s);wrong.flagship.vlad.project!.workspace!.stage=1;assert.equal(validFlagship(wrong.flagship),false);
 const plain=start(accept(fresh(),'vlad','coffee-site'),'vlad');assert.equal(plain.activeShifts.vlad!.endsAt-plain.activeShifts.vlad!.startedAt,180);
});

test('Developer workspace actions synchronize over the actual socket; stale, forged and partner actions rejected',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-net-'));const files=openServerFiles(dir);
 const s=accept(fresh(),'vlad','coffee-site'),id=s.flagship.vlad.project!.id;files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir});const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const command={type:'flagship_dev',id,stage:0};
  const reject=next(a,m=>m.type==='error');a.send(JSON.stringify({...command,action:'fast'}));await reject;
  const bad=next(v,m=>m.type==='error');v.send(JSON.stringify({...command,stage:1,action:'fast'}));await bad;
  const steps=[['fast','implementation',0],['test','tested',true],['fix','fixed',true],['retest','retested',true]] as const;
  for(const [action,key,value] of steps){
   const sync=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.project?.workspace?.[key]===value);
   v.send(JSON.stringify({...command,action,quality:100,minutes:0}));await sync;
  }
  assert.deepEqual(devEffects(contractById('coffee-site')!,files.load().flagship.vlad.project!.workspace),{minutes:45,quality:8});
  const replay=next(v,m=>m.type==='error');v.send(JSON.stringify({...command,action:'retest'}));await replay;
  const started=next(a,m=>m.type==='snapshot'&&!!m.state.activeShifts.vlad?.flagship);
  v.send(JSON.stringify({type:'job_start',job:'vibeSite',device:'desktop',flagship:{id,stage:0,approach:0}}));await started;
  const shift=files.load().activeShifts.vlad!;assert.equal(shift.endsAt-shift.startedAt,Math.round(180*(100-(shift.homeSpeed??0)-(shift.flagshipSpeed??0))/100)+45);
  const during=next(v,m=>m.type==='error');v.send(JSON.stringify({...command,action:'fix'}));await during;
 }finally{sockets.forEach(s=>s.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {PRODUCT_IDEAS,PRODUCT_CONTRACTS,productRef,productDemand,productContractId,productNeeds,type ProductId} from '../../src/shared/ownProducts';
import {settleProductSales} from '../ownProducts';
function product(s:GameState,cmd:Record<string,unknown>){const result=applyFlagship(s,'vlad',cmd);assert.ok(result.ok,result.ok?'':result.reason);return result.state;}
function qualifiedProductState(){const s=fresh();trainAll(s,'vlad');s.flagship.vlad.completed=6;s.flagship.vlad.reputation=100;s.education.characters.vlad.certificates.push('network-dev');return s;}
test('All four product ideas, eight launch scopes and twelve updates use actual mapped modules and gated development',()=>{
 assert.equal(PRODUCT_CONTRACTS.length,20);
 for(const [key,spec] of Object.entries(PRODUCT_IDEAS)){
  const id=key as ProductId;
  for(const feature of [0,1] as const){
   let s=qualifiedProductState();
   const cmd={type:'product_create',idea:id,feature,price:spec.prices[1]};
   assert.equal(applyFlagship(fresh(),'vlad',cmd).ok,false);
   assert.equal(applyFlagship(s,'alina',cmd).ok,false);
   assert.equal(applyFlagship(s,'vlad',{...cmd,price:1}).ok,false);
   assert.equal(applyFlagship(s,'vlad',{...cmd,feature:2}).ok,false);
   s=product(s,cmd);const a=s.flagship.vlad.project!,c=contractById(a.contract)!;
   assert.equal(c.stages.length,feature?4:3);assert.equal(productRef(a.contract)?.idea,id);
   assert.equal(s.money,100000-spec.cost-(feature?spec.extra:0));
   assert.ok(validFlagship(s.flagship));
   for(const stage of c.stages.keys())assert.ok(devModule(c,stage));
   assert.equal(applyFlagship(s,'vlad',{type:'product_publish',idea:id}).ok,false);
   assert.equal(applyFlagship(s,'vlad',{type:'flagship_accept',contract:'coffee-site'}).ok,false);
   s=deliver(s,'vlad');const p=s.flagship.vlad.products![id]!;
   assert.equal(p.status,'ready');assert.ok(p.quality>=75);assert.equal(p.sales,0);
   assert.equal(s.flagship.vlad.completed,6);assert.equal(s.flagship.vlad.history.length,0);
   assert.equal(s.ledger.filter(x=>x.kind==='income').length,0);
   assert.equal(s.money,100000-p.invested);
   s=product(s,{type:'product_publish',idea:id});assert.ok(validFlagship(s.flagship));
   assert.equal(s.flagship.vlad.products![id]!.version,1);assert.equal(settleProductSales(s).length,0);
   assert.equal(applyFlagship(s,'vlad',cmd).ok,false);
   assert.equal(applyFlagship(s,'vlad',{type:'product_publish',idea:id}).ok,false);
   assert.ok(!availableContracts(s,'vlad',gameMinutes(s.clock)).some(c=>productRef(c.id)));
   const update=contractById(productContractId(id,true))!;
   for(const stage of update.stages.keys())assert.ok(devModule(update,stage));
  }
 }
 const s=qualifiedProductState();s.education.characters.vlad.certificates=[];
 assert.ok(productNeeds(s.education.characters.vlad,6,'cozy-coop',0).length);
});
test('Product sales are deterministic, paid only once per day and stop after demand expires; updates and promotion cost money',()=>{
 let s=qualifiedProductState();const idea='pet-app',spec=PRODUCT_IDEAS[idea];
 s=product(s,{type:'product_create',idea,feature:1,price:spec.prices[1]});
 s=deliver(s,'vlad',2);s=product(s,{type:'product_publish',idea});
 let p=s.flagship.vlad.products![idea]!,startAt=p.publishedAt,day=Math.floor(startAt/1440)+1;
 const money=s.money,expected=productDemand(idea,p,day);
 s.clock=clockAt(day*1440);settleProductSales(s);assert.ok(expected>0);
 assert.equal(p.sales,expected);assert.equal(s.money,money+expected*p.price);
 assert.equal(settleProductSales(s).length,0);assert.equal(s.money,money+expected*p.price);
 assert.equal(applyFlagship(s,'vlad',{type:'product_update',idea}).ok,false);
 // Time is deliberately fast-forwarded here; isolate paid internet from market balance.
 s.billing.services.internet.paidUntil=1000000;
 const dir=mkdtempSync(join(tmpdir(),'sim-product-market-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();p=s.flagship.vlad.products![idea]!;assert.equal(p.sales,expected);assert.equal(settleProductSales(s).length,0);
 const before=s.money;s=product(s,{type:'product_promote',idea});p=s.flagship.vlad.products![idea]!;
 assert.equal(s.money,before-900);assert.equal(applyFlagship(s,'vlad',{type:'product_promote',idea}).ok,false);
 const plain={...p,promoUntil:0};assert.ok(productDemand(idea,p,day+1)>productDemand(idea,plain,day+1));
 s.clock=clockAt(startAt+4320);settleProductSales(s);
 const beforeUpdate=s.money;s=product(s,{type:'product_update',idea});assert.equal(s.money,beforeUpdate-800);
 assert.equal(applyFlagship(s,'vlad',{type:'product_retire',idea}).ok,false);
 s=deliver(s,'vlad',1);p=s.flagship.vlad.products![idea]!;assert.equal(p.version,2);assert.ok(p.quality>=90);assert.equal(s.money,beforeUpdate-800);
 assert.equal(p.promoUntil,0);assert.ok(validFlagship(s.flagship));
 s.clock=clockAt(p.lastUpdateAt+4320);settleProductSales(s);s=product(s,{type:'product_update',idea});s=deliver(s,'vlad',1);p=s.flagship.vlad.products![idea]!;assert.equal(p.version,3);
 s.clock=clockAt(p.lastUpdateAt+4320);assert.equal(applyFlagship(s,'vlad',{type:'product_update',idea}).ok,false);
 s.clock=clockAt(p.lastUpdateAt+30*1440);settleProductSales(s);const last=s.money;
 s.clock=clockAt(gameMinutes(s.clock)+10*1440);assert.equal(settleProductSales(s).length,0);assert.equal(s.money,last);
 assert.equal(p.revenue,p.sales*p.price);assert.ok(validFlagship(s.flagship));
 s=product(s,{type:'product_retire',idea});assert.equal(s.flagship.vlad.products![idea]!.status,'retired');
 s.clock=clockAt(gameMinutes(s.clock)+1440);assert.equal(settleProductSales(s).length,0);assert.equal(s.money,last);
 const corrupt=structuredClone(s);corrupt.flagship.vlad.products![idea]!.revenue++;assert.equal(validFlagship(corrupt.flagship),false);
 const wrong=structuredClone(s);wrong.flagship.alina.products=wrong.flagship.vlad.products;assert.equal(validFlagship(wrong.flagship),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Product preparation and interruption preserve the one active project, do not pay wages, and reject forged publication',()=>{
 let s=qualifiedProductState();s=product(s,{type:'product_create',idea:'cozy-pets',feature:0,price:399});
 s=dev(s,'fast');s=dev(s,'test');s=dev(s,'fix');s=dev(s,'retest');
 s=start(s,'vlad',2);assert.equal(shiftFullPay(s.activeShifts.vlad!),0);
 const before=s.money,dir=mkdtempSync(join(tmpdir(),'sim-own-product-stage-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(validFlagship(s.flagship));assert.ok(s.flagship.vlad.project!.workspace?.retested);
 const left=leaveShiftEarly(s,'vlad');assert.ok(left.ok);assert.equal(left.state.money,before);s=left.state;
 assert.equal(s.flagship.vlad.project!.scores.length,0);assert.ok(s.flagship.vlad.project!.workspace?.retested);
 const id=s.flagship.vlad.project!.id,cancelled=applyFlagship(s,'vlad',{type:'flagship_cancel',id});assert.ok(cancelled.ok);
 assert.equal(cancelled.state.money,before);assert.equal(cancelled.state.flagship.vlad.project,null);
 assert.equal(cancelled.state.flagship.vlad.products?.['cozy-pets'],undefined);assert.ok(validFlagship(cancelled.state.flagship));
 assert.equal(applyFlagship(cancelled.state,'vlad',{type:'product_publish',idea:'cozy-pets'}).ok,false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Actual product publication and daily revenue use the authoritative co-op clock and survive reconnect',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-product-net-')),files=openServerFiles(dir);
 let s=qualifiedProductState();s=product(s,{type:'product_create',idea:'pet-app',feature:0,price:249});s=deliver(s,'vlad',1);
 s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt((Math.floor(gameMinutes(s.clock)/1440)+1)*1440-1);files.save(s);
 let now=0;
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,lifeClock:{now:()=>now,tickMs:15}});const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const fail=next(a,m=>m.type==='error');a.send(JSON.stringify({type:'product_publish',idea:'pet-app'}));await fail;
  const sync=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.products?.['pet-app']?.status==='live');
  v.send(JSON.stringify({type:'product_publish',idea:'pet-app',quality:100,price:999999}));await sync;
  const published=files.load(),p=published.flagship.vlad.products!['pet-app']!,day=p.lastDay+1;
  assert.equal(p.price,249);assert.equal(p.quality,s.flagship.vlad.products!['pet-app']!.quality);
  const revenue=productDemand('pet-app',p,day)*p.price;assert.ok(revenue>0);
  const sold=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.products?.['pet-app']?.revenue===revenue);
  now+=4000;await sold;
  const saved=files.load();assert.equal(saved.money,published.money+revenue);assert.equal(saved.flagship.vlad.products!['pet-app']!.lastDay,day);
  v.terminate();const reconnect=await enter(server.port,'vlad',files.access.vlad);sockets.push(reconnect);
  const again=next(reconnect,m=>m.type==='error');reconnect.send(JSON.stringify({type:'product_publish',idea:'pet-app'}));await again;
  assert.equal(files.load().flagship.vlad.products!['pet-app']!.revenue,revenue);
 }finally{sockets.forEach(s=>s.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});
test('Market balance: pricing trades unit sales against revenue; strong quality matters, finite demand and no guaranteed profit',()=>{
 for(const [key,spec] of Object.entries(PRODUCT_IDEAS)){
  const id=key as ProductId;let s=qualifiedProductState();
  s=product(s,{type:'product_create',idea:id,feature:0,price:spec.prices[1]});s=deliver(s,'vlad',1);s=product(s,{type:'product_publish',idea:id});
  const p=s.flagship.vlad.products![id]!,first=p.lastDay+1;
  const rows=spec.prices.map(price=>{
   const high={...p,quality:90,price},low={...p,quality:55,price};
   const units=Array.from({length:25},(_,i)=>productDemand(id,high,first+i)).reduce((a,b)=>a+b,0);
   const weak=Array.from({length:25},(_,i)=>productDemand(id,low,first+i)).reduce((a,b)=>a+b,0);
   assert.ok(units>weak);assert.ok(weak*price<spec.cost);assert.ok(units*price<40000);
   assert.equal(productDemand(id,high,first+25),0);
   return {price,units,revenue:price*units,weakRevenue:weak*price};
  });
  assert.ok(rows[0].units>rows[2].units);console.log('PRODUCT_BALANCE',JSON.stringify({id,investment:spec.cost,rows}));
 }
});

import {UPDATE_FOCUSES,FOCUS_COST,marketRating,focusTopic,completeMarketUpdate,collectReviews} from '../../src/shared/productMarket';
test('Every product has distinct audience topics and three update pathways; actual work resolves only the chosen requests',()=>{
 for(const [key,spec] of Object.entries(PRODUCT_IDEAS)){
  const idea=key as ProductId;let baseline=qualifiedProductState();
  baseline=product(baseline,{type:'product_create',idea,feature:0,price:spec.prices[1]});
  baseline=deliver(baseline,'vlad',1);baseline=product(baseline,{type:'product_publish',idea});
  const p=baseline.flagship.vlad.products![idea]!;
  baseline.clock=clockAt(p.publishedAt+5*1440);settleProductSales(baseline);
  const rating=marketRating(p);assert.ok(rating.total>0);assert.ok(rating.total<=p.sales);assert.ok(rating.average>=3);
  assert.equal(p.market!.reviews.length,Math.min(rating.total,6));
  const history=structuredClone(p.market);assert.equal(settleProductSales(baseline).length,0);assert.deepEqual(p.market,history);
  assert.equal(new Set(UPDATE_FOCUSES.map(f=>focusTopic(idea,f))).size,3);
  assert.equal(new Set(UPDATE_FOCUSES.map(f=>devModule(contractById(productContractId(idea,true,0,f))!,0)!.file)).size,3);
  assert.equal(applyFlagship(baseline,'vlad',{type:'product_update',idea,focus:'fake'}).ok,false);
  for(const focus of UPDATE_FOCUSES){
   let s=structuredClone(baseline);
   const before=s.money,prior=s.flagship.vlad.products![idea]!.market!;
   const old=structuredClone(prior.requests);
   s=product(s,{type:'product_update',idea,focus});
   const active=s.flagship.vlad.project!,c=contractById(active.contract)!;
   assert.equal(s.money,before-FOCUS_COST[focus]);
   assert.equal(productRef(active.contract)?.focus,focus);
   assert.ok(c.brief.includes(focusTopic(idea,focus)));
   assert.ok(devModule(c,0));assert.ok(devModule(c,1));
   assert.ok(validFlagship(s.flagship));
   const wrong=structuredClone(s);wrong.flagship.vlad.products![idea]!.market!.pending=UPDATE_FOCUSES.find(f=>f!==focus)!;assert.equal(validFlagship(wrong.flagship),false);
   s=deliver(s,'vlad',1);const updated=s.flagship.vlad.products![idea]!,m=updated.market!;
   assert.equal(updated.version,2);assert.equal(m.pending,undefined);assert.equal(m.requests[focus],0);
   for(const f of UPDATE_FOCUSES.filter(f=>f!==focus))assert.equal(m.requests[f],old[f]);
   assert.deepEqual(m.updates.at(-1),{version:2,focus,resolved:old[focus]});
   assert.deepEqual(m.ratings,prior.ratings);assert.ok(validFlagship(s.flagship));
   const without={...updated,market:{...m,updates:[]}};
   assert.ok(productDemand(idea,updated,Math.floor(updated.lastUpdateAt/1440)+1)>=productDemand(idea,without,Math.floor(updated.lastUpdateAt/1440)+1));
  }
 }
});
test('Audience review log stays bounded, poor updates leave requests open, cancellation and reload preserve the market',()=>{
 let s=qualifiedProductState();s=product(s,{type:'product_create',idea:'cozy-pets',feature:0,price:399});s=deliver(s,'vlad',1);s=product(s,{type:'product_publish',idea:'cozy-pets'});
 const p=s.flagship.vlad.products!['cozy-pets']!;s.clock=clockAt(p.publishedAt+7*1440);settleProductSales(s);
 assert.ok(marketRating(p).total>6);assert.equal(p.market!.reviews.length,6);
 const saved=structuredClone(p);const focus='content' as const;
 const fake={...structuredClone(p),version:2};fake.market!.pending=focus;
 const requested=fake.market!.requests[focus];assert.ok(requested>0);assert.equal(completeMarketUpdate(fake,40).resolved,0);assert.equal(fake.market!.requests[focus],requested);
 const unchanged=structuredClone(p);collectReviews('cozy-pets',unchanged,p.lastDay+1,0);assert.deepEqual(unchanged,p);
 s=product(s,{type:'product_update',idea:'cozy-pets',focus});
 const dir=mkdtempSync(join(tmpdir(),'sim-market-focus-'));try{
  const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.flagship.vlad.products!['cozy-pets']!.market!.pending,focus);
  const id=s.flagship.vlad.project!.id,cancelled=applyFlagship(s,'vlad',{type:'flagship_cancel',id});assert.ok(cancelled.ok);
  const result=cancelled.state.flagship.vlad.products!['cozy-pets']!;
  assert.deepEqual(result.market,saved.market);assert.equal(result.version,1);assert.equal(result.invested,saved.invested+FOCUS_COST[focus]);
  const corrupt=structuredClone(cancelled.state);corrupt.flagship.vlad.products!['cozy-pets']!.market!.ratings[0]=1e9;assert.equal(validFlagship(corrupt.flagship),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

import {HAIR_CASES,HAIR_TOPICS,hairCase,hairCaseKey,hairAnswer,hairEffects,type HairTopic} from '../../src/shared/hairConsultation';
function hair(s:GameState,choice:{topic:HairTopic}|{plan:number}){
 const a=s.flagship.alina.project!;const result=applyFlagship(s,'alina',{type:'flagship_hair',id:a.id,stage:a.scores.length,...choice});assert.ok(result.ok,result.ok?'':result.reason);return result.state;
}
test('Eight distinct client cards and all 24 consultation plans use meaningful goals, costs in time, and actual quality effects',()=>{
 assert.equal(Object.keys(HAIR_CASES).length,8);
 const texts=new Set<string>();
 for(const [id,spec] of Object.entries(HAIR_CASES)){
  const c=contractById(id)!;assert.equal(c.owner,'alina');assert.equal(hairCase(id),spec);
  assert.equal(new Set(spec.plans.map(p=>p.fit)).size,3);
  assert.equal(spec.plans.filter(p=>p.fit===8).length,1);
  for(const topic of HAIR_TOPICS){assert.ok(spec.answers[topic].length>20);assert.ok(!texts.has(spec.answers[topic]));texts.add(spec.answers[topic]);}
  for(const [index,plan] of spec.plans.entries()){
   let s=fresh();trainAll(s,'alina');s.flagship.alina.completed=8;s.flagship.alina.reputation=100;
   if(id==='ref-friend'){clientOutcome(s,'alina','care-first',gameMinutes(s.clock),95,6500,0,false,false);s.clock=clockAt(gameMinutes(s.clock)+1440);}
   s=accept(s,'alina',id);s=hair(s,{topic:'goal'});s=hair(s,{topic:'history'});s=hair(s,{plan:index});
   const a=s.flagship.alina.project!;assert.deepEqual(hairEffects(c,a),{minutes:20,quality:plan.fit});assert.ok(validFlagship(s.flagship));
   const control=structuredClone(s);delete control.flagship.alina.project!.hair;
   const without=start(control,'alina',0),withHair=start(s,'alina',0);
   assert.equal(withHair.activeShifts.alina!.endsAt-withHair.activeShifts.alina!.startedAt,without.activeShifts.alina!.endsAt-without.activeShifts.alina!.startedAt+20);
   const base=finish(without,'alina').state.flagship.alina.project!.scores[0];
   s=finish(withHair,'alina').state;
   assert.equal(s.flagship.alina.project!.scores[0],Math.max(0,Math.min(100,base+plan.fit)));
   assert.deepEqual(hairEffects(c,s.flagship.alina.project!),{minutes:0,quality:0});
   if(pendingIncident(s.flagship.alina.project!)){const answer=applyFlagship(s,'alina',{type:'flagship_decide',id:a.id,choice:0});assert.ok(answer.ok);s=answer.state;}
   s=deliver(s,'alina',1);
   const record=clientRecord(s.flagship.alina,id)!;assert.equal(record.hair?.visits,1);assert.equal(record.hair?.lastPlan,index);assert.equal(record.hair?.response,plan.response);assert.ok(validFlagship(s.flagship));
  }
 }
 assert.equal(texts.size,32);
});
test('Consultation gates, optional path, early leave and repeat client history are durable and personal',()=>{
 let s=accept(fresh(),'alina','care-first'),a=s.flagship.alina.project!,id=a.id;
 const cmd={type:'flagship_hair',id,stage:0};
 assert.equal(applyFlagship(s,'vlad',{...cmd,topic:'goal'}).ok,false);
 assert.equal(applyFlagship(s,'alina',{...cmd,topic:'detail'}).ok,false);
 assert.equal(applyFlagship(s,'alina',{...cmd,plan:0}).ok,false);
 assert.equal(applyFlagship(s,'alina',{...cmd,topic:'other'}).ok,false);
 s=hair(s,{topic:'goal'});assert.equal(applyFlagship(s,'alina',{...cmd,topic:'goal'}).ok,false);
 s.education.characters.alina.xp.attention=levelXP(2);
 s=hair(s,{topic:'detail'});s=hair(s,{topic:'budget'});s=hair(s,{topic:'history'});s=hair(s,{plan:0});
 assert.deepEqual(hairEffects(contractById(a.contract)!,s.flagship.alina.project!),{minutes:30,quality:10});
 assert.equal(applyFlagship(s,'alina',{...cmd,plan:1}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'sim-hair-072-'));
 try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.flagship.alina.project!.hair?.plan,0);
 s=start(s,'alina',0);files.save(s);s=files.load();
 assert.equal(applyFlagship(s,'alina',{...cmd,topic:'goal'}).ok,false);
 const left=leaveShiftEarly(s,'alina');assert.ok(left.ok);s=left.state;assert.equal(s.flagship.alina.project!.hair?.plan,0);
 s=deliver(s,'alina',1);const record=clientRecord(s.flagship.alina,'care-first')!;
 assert.ok(record.hair);assert.equal(record.hair.visits,1);assert.ok(record.trust>=65);
 s.education.characters.alina.xp.practical=levelXP(2);s.clock=clockAt(record.lastAt+3*1440);
 s=accept(s,'alina','return-kate');assert.equal(hairCaseKey('return-kate'),'care-first');
 assert.ok(hairAnswer(contractById('return-kate')!,'history',record.hair).includes('памятки'));
 s=hair(s,{topic:'goal'});s=hair(s,{topic:'history'});s=hair(s,{plan:0});s=deliver(s,'alina',1);
 const repeated=clientRecord(s.flagship.alina,'return-kate')!;assert.equal(repeated.hair?.visits,2);assert.equal(repeated.completed,2);
 const corrupt=structuredClone(s);corrupt.flagship.alina.clients!['care-first'].hair!.visits=999;assert.equal(validFlagship(corrupt.flagship),false);
 s.flagship.alina.history=[];files.save(s);s=files.load();assert.equal(clientRecord(s.flagship.alina,'return-kate')?.hair?.visits,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
 let plain=accept(fresh(),'alina','care-first');plain=deliver(plain,'alina',1);assert.equal(clientRecord(plain.flagship.alina,'care-first')?.hair,undefined);
});
test('Hair consultation commands synchronize across two actual sockets and cannot be forged or replayed',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-hair-wire-'));const files=openServerFiles(dir);
 const s=accept(fresh(),'alina','care-budget'),id=s.flagship.alina.project!.id;files.save(s);
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir});const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const cmd={type:'flagship_hair',id,stage:0};
  const reject=next(v,m=>m.type==='error');v.send(JSON.stringify({...cmd,topic:'goal'}));await reject;
  for(const topic of ['goal','budget'] as const){const synced=next(v,m=>m.type==='snapshot'&&!!m.state.flagship.alina.project?.hair?.asked.includes(topic));a.send(JSON.stringify({...cmd,topic}));await synced;}
  const plan=next(v,m=>m.type==='snapshot'&&m.state.flagship.alina.project?.hair?.plan===1);
  a.send(JSON.stringify({...cmd,plan:1,quality:999,minutes:0}));await plan;
  assert.deepEqual(hairEffects(contractById('care-budget')!,files.load().flagship.alina.project!),{minutes:20,quality:8});
  const replay=next(a,m=>m.type==='error');a.send(JSON.stringify({...cmd,plan:1}));await replay;
 }finally{sockets.forEach(s=>s.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {devBusinessOverview,devStudioHirePayback,DEV_STUDIO_EXPANSION_PRICE,DEV_STUDIO_HIRE,devStudioTaskPrice,DEV_STUDIO_TEAM,devStudioHelpEffects,DEV_STUDIO_EQUIPMENT,devStudioPreparationMinutes,devStudioSpeed,DEV_STUDIO_PRICE,DEV_STUDIO_CONTRACTS,DEV_STUDIO_INCIDENTS,devStudioProgress,normalizeDevStudioName} from '../../src/shared/devStudio';
test('Real freelance deliveries unlock named dev studio; purchases, three large contracts and all nine negotiations settle once',()=>{
 let s=fresh();trainAll(s,'vlad');
 const open={type:'studio_open',name:'  Север   Studio  '};
 assert.equal(applyFlagship(s,'vlad',open).ok,false);assert.equal(applyFlagship(s,'alina',open).ok,false);
 for(const id of ['coffee-site','pet-bot','portfolio-web','delivery-bot','game-demo'])s=deliver(accept(s,'vlad',id),'vlad');
 const g=devStudioProgress(s);assert.equal(g.completed,5);assert.ok(g.clients>=3);assert.ok(g.reputation>=70);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_accept',contract:'studio-clinic'}).ok,false);
 for(const mutate of [(x:GameState)=>{x.money=DEV_STUDIO_PRICE-1;},(x:GameState)=>{x.education.characters.vlad.xp.organization=0;},(x:GameState)=>{x.flagship.vlad.reputation=69;},(x:GameState)=>{x.flagship.vlad.clients={};}]){const bad=structuredClone(s);mutate(bad);assert.equal(applyFlagship(bad,'vlad',open).ok,false);}
 assert.equal(normalizeDevStudioName('A\nB'),undefined);assert.equal(applyFlagship(s,'vlad',{...open,name:'<x>'}).ok,false);
 const balance=s.money;s=product(s,open);assert.equal(s.money,balance-DEV_STUDIO_PRICE);assert.equal(s.flagship.vlad.studio!.name,'Север Studio');assert.equal(s.flagship.vlad.studio!.spent,DEV_STUDIO_PRICE);
 assert.equal(applyFlagship(s,'vlad',open).ok,false);assert.equal(applyFlagship(s,'alina',{type:'studio_rename',name:'Other'}).ok,false);
 s=product(s,{type:'studio_rename',name:'Куборь Digital',expectedName:'Север Studio'});assert.equal(s.money,balance-DEV_STUDIO_PRICE);assert.equal(s.flagship.vlad.studio!.name,'Куборь Digital');assert.equal(applyFlagship(s,'vlad',{type:'studio_rename',name:'Старое название',expectedName:'Север Studio'}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-studio-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(validFlagship(s.flagship));
 for(const c of DEV_STUDIO_CONTRACTS){let best:GameState|undefined;
  assert.ok(availableContracts(s,'vlad',gameMinutes(s.clock)).some(x=>x.id===c.id));
  for(const [index,choice] of DEV_STUDIO_INCIDENTS[c.id].choices.entries()){let t=structuredClone(s);const b=t.money,prev={...t.flagship.vlad.studio!};
   t=accept(t,'vlad',c.id);const a=t.flagship.vlad.project!;assert.equal(applyFlagship(t,'vlad',{type:'studio_open',name:'Another'}).ok,false);
   t=dev(t,'fast');t=dev(t,'test');t=dev(t,'fix');t=dev(t,'retest');
   t.characters.vlad.energy=100;t.characters.vlad.hunger=100;t=finish(start(t,'vlad',1),'vlad').state;
   const cmd={type:'flagship_decide',id:a.id,choice:index};t=product(t,cmd);assert.equal(applyFlagship(t,'vlad',cmd).ok,false);
   files.save(t);t=files.load();assert.ok(validFlagship(t.flagship));assert.equal(t.flagship.vlad.project!.decision,index);
   t=deliver(t,'vlad');const h=t.flagship.vlad.history.at(-1)!,d=t.flagship.vlad.studio!;
   assert.equal(h.contract,c.id);assert.equal(h.decision,index);assert.equal(h.spent,choice.cost);assert.equal(t.money,b+h.pay-h.spent);assert.equal(d.completed,prev.completed+1);assert.equal(d.revenue,prev.revenue+h.pay);assert.equal(d.spent,prev.spent+h.spent);assert.ok(validFlagship(t.flagship));
   assert.equal(settleCompletedShifts(t).completed.length,0);if(index===1)best=t;
  }s=best!;
 }
 assert.equal(s.flagship.vlad.studio!.completed,3);assert.equal(s.flagship.vlad.studio!.name,'Куборь Digital');
 const after=structuredClone(s);after.clock=clockAt(gameMinutes(after.clock)+3*1440);let canceled=accept(after,'vlad','studio-clinic');const before={...canceled.flagship.vlad.studio!};canceled=finish(start(canceled,'vlad',2),'vlad').state;const id=canceled.flagship.vlad.project!.id;canceled=product(canceled,{type:'flagship_cancel',id});assert.equal(canceled.flagship.vlad.studio!.spent,before.spent+450);assert.equal(canceled.flagship.vlad.studio!.revenue,before.revenue);assert.equal(canceled.flagship.vlad.studio!.completed,before.completed);assert.ok(validFlagship(canceled.flagship));
 const bad=structuredClone(s.flagship);delete bad.vlad.studio;assert.equal(validFlagship(bad),false);files.save(s);assert.deepEqual(files.load().flagship.vlad.studio,s.flagship.vlad.studio);
 console.log('DEV_STUDIO_JOURNEY',JSON.stringify({studio:s.flagship.vlad.studio,balance:s.money,completed:s.flagship.vlad.completed}));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Studio opening and guarded rename synchronize over the real co-op socket',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-studio-net-')),files=openServerFiles(dir);let s=fresh();trainAll(s,'vlad');
 for(const id of ['coffee-site','pet-bot','portfolio-web','delivery-bot','game-demo'])s=deliver(accept(s,'vlad',id),'vlad');
 s.autonomy={vlad:'off',alina:'off'};files.save(s);const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,lifeClock:{now:()=>0,tickMs:600000}});const sockets:WebSocket[]=[];
 try{const v=await enter(server.port,'vlad',files.access.vlad);sockets.push(v);const a=await enter(server.port,'alina',files.access.alina);sockets.push(a);
  const cmd={type:'studio_open',name:'Север'};const denied=next(a,m=>m.type==='error');a.send(JSON.stringify(cmd));await denied;
  const opened=next(v,m=>m.type==='snapshot'&&m.state.flagship.vlad.studio?.name==='Север'),shared=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.studio?.name==='Север');v.send(JSON.stringify(cmd));await Promise.all([opened,shared]);
  const before=files.load().money;assert.equal(before,s.money-DEV_STUDIO_PRICE);
  const rename={type:'studio_rename',name:'Маяк',expectedName:'Север'};const renamed=next(v,m=>m.type==='snapshot'&&m.state.flagship.vlad.studio?.name==='Маяк'),partner=next(a,m=>m.type==='snapshot'&&m.state.flagship.vlad.studio?.name==='Маяк');v.send(JSON.stringify(rename));await Promise.all([renamed,partner]);
  const stale=next(v,m=>m.type==='error');v.send(JSON.stringify(rename));await stale;assert.equal(files.load().money,before);
 }finally{for(const socket of sockets)socket.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

import {applyWorld,validWorld} from '../locations';
import {approachFor,stationById,placeObstacles,floorFor,STATIONS} from '../../src/shared/locations';
import {planWalk} from '../../src/game/navigation';
import {rideDuration} from '../../src/shared/carRide';
import {createLocation} from '../../src/game/LocationScene';
test('Owned office car route, all approaches, geometry, project work and home return are coherent',()=>{
 let s=fresh();trainAll(s,'vlad');Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
 const trip={type:'car_travel',place:'dev-studio'};assert.equal(applyWorld(s,'vlad',trip).ok,false);
 for(const id of ['coffee-site','pet-bot','portfolio-web','delivery-bot','game-demo'])s=deliver(accept(s,'vlad',id),'vlad');
 s=product(s,{type:'studio_open',name:'Куборь Digital'});Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));Object.assign(s.characters.alina,approachFor(stationById('home','family-car')!,'alina'));
 assert.equal(applyWorld(s,'alina',trip).ok,false);assert.equal(applyWorld(s,'vlad',{type:'travel',place:'dev-studio'}).ok,false);assert.equal(rideDuration('home','dev-studio'),8000);
 const w=applyWorld(s,'vlad',trip);assert.ok(w.ok,w.ok?'':w.reason);s=w.state;assert.equal(s.world.carDriver,'vlad');assert.ok(validWorld(s.world));
 for(const station of STATIONS['dev-studio']){const target=approachFor(station,'vlad');assert.ok(planWalk(s.characters.vlad,target,placeObstacles('dev-studio'),floorFor('dev-studio')),station.id);}
 const room=createLocation('dev-studio');try{assert.equal(room.stations.size,STATIONS['dev-studio'].length);room.root.userData.devStudioName='Куборь Digital';room.animate?.(1);assert.ok(room.vertical.length);assert.ok(room.root.children.length>0);}finally{room.dispose();}
 const ordinary=beginShift(s,'vlad','vibeSite','desktop');assert.equal(ordinary.ok,false);s=accept(s,'vlad','studio-clinic');s=dev(s,'safe');s=dev(s,'test');
 const a=s.flagship.vlad.project!,job=contractById(a.contract)!.stages[0].job;assert.equal(beginShift(s,'vlad',job,'laptop',0,{id:a.id,stage:0,approach:1}).ok,false);
 Object.assign(s.characters.vlad,approachFor(stationById('dev-studio','studio-desk')!,'vlad'));s.characters.vlad.energy=100;s.characters.vlad.hunger=100;s=start(s,'vlad',1);assert.equal(s.activeShifts.vlad!.homeSpeed,18);assert.equal(applyWorld(s,'vlad',{type:'travel',place:'district',via:'studio-exit'}).ok,false);
 const independent=beginShift(s,'alina','hairConsult','desktop');assert.ok(independent.ok,independent.ok?'':independent.reason);assert.equal(independent.state.activeShifts.alina!.homeDevice,'desktop');assert.equal(independent.state.world.places.alina,'home');assert.equal(independent.state.world.places.vlad,'dev-studio');
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-office-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.world.places.vlad,'dev-studio');assert.equal(s.activeShifts.vlad!.homeSpeed,18);s=finish(s,'vlad').state;assert.equal(s.flagship.vlad.project!.scores.length,1);
 const p=s.flagship.vlad.project!;s=product(s,{type:'flagship_decide',id:p.id,choice:0});s=deliver(s,'vlad');assert.equal(s.flagship.vlad.studio!.completed,1);
 const moved=applyWorld(s,'vlad',{type:'approach',place:'dev-studio',station:'studio-exit'});assert.ok(moved.ok,moved.ok?'':moved.reason);s=moved.state;const out=applyWorld(s,'vlad',{type:'travel',place:'district',via:'studio-exit'});assert.ok(out.ok,out.ok?'':out.reason);assert.equal(out.state.world.places.vlad,'home');assert.equal(out.state.world.carDriver,undefined);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Studio equipment is earned, owner/location guarded, paid once and improves actual office time without home effects',()=>{
 let s=qualifiedProductState();s.flagship.vlad.studio={name:'Маяк',foundedAt:gameMinutes(s.clock),completed:0,revenue:0,spent:DEV_STUDIO_PRICE};
 const ws={type:'studio_buy',equipment:'workstation'},qa={type:'studio_buy',equipment:'qa'};assert.equal(applyFlagship(s,'vlad',ws).ok,false);
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));const trip=applyWorld(s,'vlad',{type:'car_travel',place:'dev-studio'});assert.ok(trip.ok);s=trip.state;
 assert.equal(applyFlagship(s,'alina',ws).ok,false);assert.equal(applyFlagship(s,'vlad',{type:'studio_buy',equipment:'fake'}).ok,false);
 const low=structuredClone(s);low.education.characters.vlad.xp.technology=levelXP(4);assert.equal(applyFlagship(low,'vlad',ws).ok,false);low.education.characters.vlad.xp.technology=levelXP(3);assert.equal(applyFlagship(low,'vlad',qa).ok,false);
 const broke=structuredClone(s);broke.money=8499;assert.equal(applyFlagship(broke,'vlad',qa).ok,false);
 s=accept(s,'vlad','studio-clinic');s=dev(s,'fast');s=dev(s,'test');s=dev(s,'fix');s=dev(s,'retest');const w=s.flagship.vlad.project!.workspace!,c=contractById('studio-clinic')!,cost=devEffects(c,w).minutes;
 assert.equal(cost,45);const base=start(s,'vlad',1);assert.equal(base.activeShifts.vlad!.homeSpeed,18);assert.equal(applyFlagship(base,'vlad',qa).ok,false);
 const cash=s.money,spent=s.flagship.vlad.studio!.spent;assert.equal(DEV_STUDIO_EQUIPMENT.workstation.price+DEV_STUDIO_EQUIPMENT.qa.price,20000);s=product(s,ws);s=product(s,qa);assert.equal(s.money,cash-20000);assert.equal(s.flagship.vlad.studio!.spent,spent+20000);assert.equal(s.flagship.vlad.studio!.revenue,0);assert.equal(s.flagship.vlad.studio!.completed,0);assert.equal(s.flagship.vlad.reputation,base.flagship.vlad.reputation);
 for(const cmd of [ws,qa])assert.equal(applyFlagship(s,'vlad',cmd).ok,false);assert.equal(devStudioSpeed(s),25);assert.equal(devStudioPreparationMinutes(s,'vlad',w,cost),35);
 const enhanced=start(s,'vlad',1),duration=(v:GameState)=>v.activeShifts.vlad!.endsAt-v.activeShifts.vlad!.startedAt;
 assert.equal(enhanced.activeShifts.vlad!.homeSpeed,25);const skillSpeed=base.activeShifts.vlad!.flagshipSpeed??0;assert.equal(duration(base)-duration(enhanced),Math.round(240*(82-skillSpeed)/100)-Math.round(240*(75-skillSpeed)/100)+10);
 const home=structuredClone(s);home.world.places.vlad='home';delete home.world.carDriver;assert.equal(devStudioPreparationMinutes(home,'vlad',w,cost),cost);const homeShift=start(home,'vlad',1);assert.equal(homeShift.activeShifts.vlad!.homeSpeed,0);
 const bad=structuredClone(s.flagship);(bad.vlad.studio!.equipment as Record<string,unknown>).ghost=true;assert.equal(validFlagship(bad),false);const badSpend=structuredClone(s.flagship);badSpend.vlad.studio!.spent=DEV_STUDIO_PRICE;assert.equal(validFlagship(badSpend),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-equipment-'));try{const files=openServerFiles(dir);files.save(enhanced);const loaded=files.load();assert.deepEqual(loaded.flagship.vlad.studio!.equipment,{workstation:true,qa:true});assert.equal(loaded.activeShifts.vlad!.homeSpeed,25);assert.equal(duration(loaded),duration(enhanced));assert.equal(applyFlagship(finish(loaded,'vlad').state,'vlad',ws).ok,false);}finally{rmSync(dir,{recursive:true,force:true});}
 const room=createLocation('dev-studio');try{const g=room.stations.get('studio-desk')!.getObjectByName('studio-upgrade-desk')!,q=room.stations.get('studio-rack')!.getObjectByName('studio-upgrade-rack')!;assert.equal(g.visible,false);assert.equal(q.visible,false);room.root.userData.devStudioEquipment={workstation:true,qa:true};room.animate?.(1);assert.equal(g.visible,true);assert.equal(q.visible,true);room.animate?.(2);assert.equal(room.stations.get('studio-desk')!.getObjectByName('studio-upgrade-desk'),g);room.root.userData.devStudioEquipment=undefined;room.animate?.(3);assert.equal(g.visible,false);assert.equal(q.visible,false);}finally{room.dispose();}
});

test('Studio specialists are optional paid stage help, scoped, persist through interruption and settle costs once',()=>{
 let s=qualifiedProductState();s.flagship.vlad.studio={name:'Маяк',foundedAt:gameMinutes(s.clock),completed:0,revenue:0,spent:DEV_STUDIO_PRICE};s=accept(s,'vlad','studio-clinic');
 const cmd={type:'studio_delegate',id:s.flagship.vlad.project!.id,stage:0,specialist:'qa'};assert.equal(applyFlagship(s,'vlad',cmd).ok,false);
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));const trip=applyWorld(s,'vlad',{type:'car_travel',place:'dev-studio'});assert.ok(trip.ok);s=trip.state;
 assert.equal(applyFlagship(s,'alina',cmd).ok,false);for(const wrong of [{...cmd,id:99},{...cmd,stage:1},{...cmd,specialist:'frontend'},{...cmd,specialist:'fake'}])assert.equal(applyFlagship(s,'vlad',wrong).ok,false);
 const low=structuredClone(s);low.education.characters.vlad.xp.organization=levelXP(2);assert.equal(applyFlagship(low,'vlad',cmd).ok,false);const broke=structuredClone(s);broke.money=799;assert.equal(applyFlagship(broke,'vlad',cmd).ok,false);
 const before=s.money,base=start(s,'vlad',0);assert.equal(applyFlagship(base,'vlad',cmd).ok,false);s=product(s,cmd);assert.equal(s.money,before-DEV_STUDIO_TEAM.qa.price);assert.equal(s.flagship.vlad.project!.spent,800);assert.deepEqual(devStudioHelpEffects(s.flagship.vlad.project),{minutes:20,quality:4});assert.equal(applyFlagship(s,'vlad',cmd).ok,false);
 const paid=start(s,'vlad',0),duration=(v:GameState)=>v.activeShifts.vlad!.endsAt-v.activeShifts.vlad!.startedAt;assert.equal(duration(base)-duration(paid),20);
 const bad=structuredClone(paid.flagship);bad.vlad.project!.studioHelp!.stage=1;assert.equal(validFlagship(bad),false);const badOwner=structuredClone(paid.flagship);delete badOwner.vlad.studio;assert.equal(validFlagship(badOwner),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-team-'));try{const files=openServerFiles(dir);files.save(paid);let loaded=files.load();assert.deepEqual(loaded.flagship.vlad.project!.studioHelp,{stage:0,specialist:'qa'});assert.equal(duration(loaded),duration(paid));
 loaded.clock=clockAt(loaded.activeShifts.vlad!.startedAt+10);const left=leaveShiftEarly(loaded,'vlad');assert.ok(left.ok);assert.equal(left.state.money,paid.money);assert.deepEqual(left.state.flagship.vlad.project!.studioHelp,{stage:0,specialist:'qa'});assert.equal(applyFlagship(left.state,'vlad',cmd).ok,false);
 loaded=start(left.state,'vlad',0);assert.equal(duration(loaded),duration(paid));s=finish(loaded,'vlad',false).state;const comparison=finish(base,'vlad',false).state;assert.equal(s.flagship.vlad.project!.scores[0],comparison.flagship.vlad.project!.scores[0]+4);assert.equal(s.flagship.vlad.project!.studioHelp,undefined);
 const project=s.flagship.vlad.project!,frontend={type:'studio_delegate',id:project.id,stage:1,specialist:'frontend'};assert.equal(applyFlagship(s,'vlad',frontend).ok,false);s=product(s,{type:'flagship_decide',id:project.id,choice:0});s=product(s,frontend);assert.equal(s.flagship.vlad.project!.spent,1750);assert.equal(s.money,before-1750);assert.equal(devStudioHelpEffects(s.flagship.vlad.project).minutes,25);
 const cancelled=product(s,{type:'flagship_cancel',id:project.id});assert.equal(cancelled.money,s.money);assert.equal(cancelled.flagship.vlad.studio!.spent,DEV_STUDIO_PRICE+1750);assert.equal(cancelled.flagship.vlad.history.at(-1)!.spent,1750);assert.equal(cancelled.flagship.vlad.studio!.revenue,0);assert.equal(cancelled.flagship.vlad.studio!.completed,0);
 const done=deliver(s,'vlad');assert.equal(done.flagship.vlad.studio!.completed,1);assert.equal(done.flagship.vlad.studio!.spent,DEV_STUDIO_PRICE+1750);assert.equal(done.flagship.vlad.history.at(-1)!.spent,1750);assert.equal(done.money,before-1750+done.flagship.vlad.studio!.revenue);assert.equal(done.ledger.filter(x=>x.kind==='income').length,1);assert.equal(settleCompletedShifts(done).completed.length,0);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Studio team zone and two permanent project partners are earned, distinct and paid once',()=>{
 let s=qualifiedProductState();s.flagship.vlad.studio={name:'Маяк',foundedAt:gameMinutes(s.clock),completed:0,revenue:0,spent:DEV_STUDIO_PRICE};s.flagship.vlad.completed=7;
 const expand={type:'studio_expand'},hire1={type:'studio_hire',specialist:'frontend'},hire2={type:'studio_hire',specialist:'qa'};assert.equal(applyFlagship(s,'vlad',expand).ok,false);
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));const trip=applyWorld(s,'vlad',{type:'car_travel',place:'dev-studio'});assert.ok(trip.ok);s=trip.state;assert.equal(applyFlagship(s,'alina',expand).ok,false);assert.equal(applyFlagship(s,'vlad',hire1).ok,false);assert.equal(applyFlagship(s,'vlad',expand).ok,false);
 s=product(s,{type:'studio_buy',equipment:'qa'});for(const id of ['studio-clinic','studio-market'])s=deliver(accept(s,'vlad',id),'vlad');assert.equal(s.flagship.vlad.studio!.completed,2);
 const low=structuredClone(s);low.education.characters.vlad.xp.organization=levelXP(3);assert.equal(applyFlagship(low,'vlad',expand).ok,false);const broke=structuredClone(s);broke.money=DEV_STUDIO_EXPANSION_PRICE-1;assert.equal(applyFlagship(broke,'vlad',expand).ok,false);
 const before=s.money,spent=s.flagship.vlad.studio!.spent;s=product(s,expand);assert.equal(s.money,before-26000);assert.equal(s.flagship.vlad.studio!.spent,spent+26000);assert.equal(applyFlagship(s,'vlad',expand).ok,false);
 s=product(s,hire1);assert.equal(s.money,before-26000-DEV_STUDIO_HIRE.frontend.price);assert.equal(devStudioTaskPrice(s,'frontend'),550);assert.equal(devStudioTaskPrice(s,'qa'),800);assert.equal(applyFlagship(s,'vlad',hire1).ok,false);assert.equal(applyFlagship(s,'vlad',hire2).ok,false);
 s=deliver(accept(s,'vlad','studio-world'),'vlad');assert.equal(s.flagship.vlad.studio!.completed,3);s=product(s,hire2);assert.equal(devStudioTaskPrice(s,'qa'),450);assert.deepEqual(s.flagship.vlad.studio!.team,{frontend:true,qa:true});
 const a=s.flagship.vlad.studio!,cash=s.money;assert.ok(validFlagship(s.flagship));for(const bad of [{...a,expandedAt:undefined},{...a,spent:DEV_STUDIO_PRICE},{...a,team:{frontend:true,ghost:true}}]){const copy=structuredClone(s.flagship);copy.vlad.studio=bad as typeof a;assert.equal(validFlagship(copy),false);}
 const current=gameMinutes(s.clock);s.clock=clockAt(current+2880);s=accept(s,'vlad','studio-clinic');const p=s.flagship.vlad.project!;s=product(s,{type:'studio_delegate',id:p.id,stage:0,specialist:'qa'});assert.equal(s.money,cash-450);assert.deepEqual(s.flagship.vlad.project!.studioHelp,{stage:0,specialist:'qa',inHouse:true});assert.ok(validFlagship(s.flagship));
 const cancelled=product(s,{type:'flagship_cancel',id:p.id});assert.equal(cancelled.money,s.money);assert.equal(cancelled.flagship.vlad.studio!.spent,a.spent+450);
 const dir=mkdtempSync(join(tmpdir(),'sim-dev-team-zone-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().flagship.vlad.studio!.team,{frontend:true,qa:true});}finally{rmSync(dir,{recursive:true,force:true});}
 for(const station of STATIONS['dev-studio'])assert.ok(planWalk({x:0,z:4.6},approachFor(station,'vlad'),placeObstacles('dev-studio'),floorFor('dev-studio')),station.id);
 const room=createLocation('dev-studio');try{const team=room.root.getObjectByName('studio-team-zone')!;assert.equal(team.visible,false);room.root.userData.devStudioExpanded=true;room.animate?.(1);assert.equal(team.visible,true);room.animate?.(2);assert.equal(room.root.getObjectByName('studio-team-zone'),team);room.root.userData.devStudioExpanded=false;room.animate?.(3);assert.equal(team.visible,false);}finally{room.dispose();}
});

import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {createDevStudioEmployee,DEV_STUDIO_NPC_DESIGNS} from '../../src/game/DevStudioNPC';
test('Both physical studio employees reuse Blender skin assets with restyled hair and keyboard contacts',async()=>{
 for(const id of ['frontend','qa'] as const){const d=DEV_STUDIO_NPC_DESIGNS[id],file='neighbor-'+String(d.index+1).padStart(2,'0')+'.glb',bytes=await readFile(new URL('../../src/assets/neighbors/'+file,import.meta.url)),employee=createDevStudioEmployee(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''),id);
 try{let max=0,minFoot=Infinity,maxFoot=-Infinity;const modes=new Set<string>();let minSkin=Infinity,maxBack=-Infinity;const v=new THREE.Vector3();for(let i=0;i<240;i++){employee.update(i*.10,true);max=Math.max(max,employee.report.contact);minFoot=Math.min(minFoot,employee.report.feet);maxFoot=Math.max(maxFoot,employee.report.feet);modes.add(employee.report.mode);if(i%10===0){employee.root.updateMatrixWorld(true);for(const mesh of employee.root.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[]){if(!mesh.name.startsWith('Hands_ears')&&!mesh.name.startsWith('Cut_and_sewn'))continue;const skin=mesh.name.startsWith('Hands_ears');for(let j=0;j<mesh.geometry.attributes.position.count;j++){mesh.getVertexPosition(j,v);mesh.localToWorld(v);if(skin&&v.y<1.10)minSkin=Math.min(minSkin,v.y);if(!skin&&v.y>.65&&v.y<1.085)maxBack=Math.max(maxBack,v.z);}}}}console.log('STUDIO_EMPLOYEE_CONTACT',id,max.toFixed(5),minFoot.toFixed(4),maxFoot.toFixed(4),employee.report.shaped,'sole',employee.report.sole.toFixed(5),[...modes]);assert.deepEqual([...modes].sort(),['mouse','reading','typing']);assert.ok(Math.abs(employee.report.sole-.029)<.004,id+' sole '+employee.report.sole);console.log('STUDIO_EMPLOYEE_SKIN',id,minSkin.toFixed(5),maxBack.toFixed(5));assert.ok(minSkin>=.87,id+' hands intersect desktop '+minSkin);assert.ok(maxBack<3.025,id+' torso crosses chair back '+maxBack);assert.equal(employee.report.source,file);assert.ok(employee.report.shaped>100);assert.ok(employee.report.scalpVertices>400);assert.ok(employee.report.lockCount>0);
 const face=employee.root.getObjectsByProperty('isSkinnedMesh',true).find(m=>(m as THREE.SkinnedMesh).morphTargetDictionary?.CloseLids!==undefined) as THREE.SkinnedMesh,hair=employee.root.getObjectsByProperty('isSkinnedMesh',true).find(m=>!Array.isArray((m as THREE.Mesh).material)&&((m as THREE.Mesh).material as THREE.Material).name.startsWith('Neighbor hair')) as THREE.SkinnedMesh,head=employee.root.getObjectByName('Head')!;
 if(id==='qa'){const roots=head.getObjectByName('Fitted hair roots') as THREE.Mesh;assert.ok(roots?.isMesh);assert.equal(roots.parent,head);assert.equal(roots.geometry.attributes.position.count,1281);assert.equal(roots.material,hair.material);}
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),f=new THREE.Mesh(face.geometry,material),h=new THREE.Mesh(hair.geometry,material),ray=new THREE.Raycaster(),center=new THREE.Vector3(0,head.position.y+.025,-.02);let gap=Infinity,samples=0;
 try{for(let ring=0;ring<=4;ring++){const angle=ring*Math.PI/24;for(let i=0;i<(ring?24:1);i++){const az=i*Math.PI/12;ray.set(center,new THREE.Vector3(Math.sin(angle)*Math.sin(az),Math.cos(angle),Math.sin(angle)*Math.cos(az)));const a=ray.intersectObject(f).at(-1)?.distance,b=ray.intersectObject(h).at(-1)?.distance;assert.ok(a!==undefined&&b!==undefined,id+' crown ray '+ring+' '+i);gap=Math.min(gap,b-a);samples++;}}}finally{material.dispose();}
 console.log('STUDIO_CROWN',id,employee.report.scalpVertices,employee.report.lockCount,samples,gap.toFixed(5));assert.ok(gap>=.004,id+' crown clearance '+gap);assert.ok(employee.report.meshes>=5);assert.ok(max<.035,id+' wrist error '+max);assert.ok(minFoot>.02&&maxFoot<.16,id+' ankle height '+minFoot+' '+maxFoot);}finally{employee.dispose();}
 }
});

import {createBlenderCharacter} from '../../src/game/BlenderCharacter';
test('Alina fitted root layer survives authored and fallback hair care variants',async()=>{
 for(const folder of ['remake/','']){
  // Remove only image references for headless Node; keep the exact binary
  // geometry, skeleton, skin weights, and morph channels from the game GLB.
  const bytes=await readFile(new URL('../../src/assets/characters/'+folder+'alina.glb',import.meta.url));
  const len=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+len));
  for(const m of doc.materials){if(m.pbrMetallicRoughness){delete m.pbrMetallicRoughness.baseColorTexture;delete m.pbrMetallicRoughness.metallicRoughnessTexture;}delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;}
  delete doc.images;delete doc.textures;delete doc.samplers;
  const raw=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((raw.length+3)&~3,32);raw.copy(pad);
  const bin=bytes.subarray(20+len),header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(20+pad.length+bin.length,8);header.writeUInt32LE(pad.length,12);header.writeUInt32LE(0x4e4f534a,16);
  const model=await new GLTFLoader().parseAsync(Uint8Array.from(Buffer.concat([header,pad,bin])).buffer,'');
  const figure=new THREE.Group(),character=createBlenderCharacter(model,'alina')(figure),head=character.rig.head;
  const roots=head.getObjectByName('Fitted hair roots') as THREE.Mesh;
  assert.ok(roots?.isMesh,folder+' missing roots');assert.equal(roots.parent,head);assert.equal(roots.geometry.attributes.position.count,1281);
  if(folder){const hair=figure.getObjectsByProperty('isSkinnedMesh',true).find(m=>(m as THREE.Mesh).material instanceof THREE.Material&&((m as THREE.Mesh).material as THREE.Material).name==='Hair pigment') as THREE.SkinnedMesh;const original=hair.geometry.getAttribute('uv');for(let i=0;i<1680;i++)assert.ok(original.getY(i)>=.839&&original.getY(i)<=.881,'authored crown root pigment '+i);assert.ok(original.getY(2393)<.1,'long lock tip pigment preserved');}
  const coords=Float32Array.from(roots.geometry.attributes.position.array);assert.ok(coords.every(Number.isFinite));
  const uv=roots.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++)assert.ok(uv.getY(i)>.77&&uv.getY(i)<.91,'root atlas must not sample blond tips');
  for(const care of ['style','fancy','hairDry','hairStraight','hairCurl','brush'] as const){character.rig.setCareAppearance?.(care,'');assert.deepEqual(Float32Array.from(roots.geometry.attributes.position.array),coords);}
  head.rotation.x=.24;head.rotation.y=.35;figure.updateMatrixWorld(true);
  assert.ok(roots.getWorldPosition(new THREE.Vector3()).distanceTo(head.getWorldPosition(new THREE.Vector3()))<1e-6);
 }
});

test('Permanent studio partners support own products and updates, with one charge and separate accounting',()=>{
 let s=qualifiedProductState(),now=gameMinutes(s.clock);
 s.flagship.vlad.studio={name:'Куборь Digital',foundedAt:now,completed:3,revenue:90000,spent:DEV_STUDIO_PRICE+DEV_STUDIO_EXPANSION_PRICE+DEV_STUDIO_HIRE.frontend.price+DEV_STUDIO_HIRE.qa.price,expandedAt:now,team:{frontend:true,qa:true}};
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));const trip=applyWorld(s,'vlad',{type:'car_travel',place:'dev-studio'});assert.ok(trip.ok);s=trip.state;
 const d=s.flagship.vlad.studio!,studioSpent=d.spent;
 s=product(s,{type:'product_create',idea:'pet-app',feature:0,price:249});
 const a=s.flagship.vlad.project!,cmd={type:'studio_delegate',id:a.id,stage:0,specialist:'frontend'};
 const noPartner=structuredClone(s);delete noPartner.flagship.vlad.studio!.team!.frontend;assert.equal(applyFlagship(noPartner,'vlad',cmd).ok,false);
 assert.equal(applyFlagship(s,'vlad',{...cmd,specialist:'qa'}).ok,false);assert.equal(applyFlagship(s,'alina',cmd).ok,false);
 const base=s.money,baseline=start(s,'vlad',0);s=product(s,cmd);assert.equal(s.money,base-550);assert.ok(validFlagship(s.flagship));
 assert.equal(applyFlagship(s,'vlad',cmd).ok,false);
 const bad=structuredClone(s.flagship);delete bad.vlad.project!.studioHelp!.inHouse;assert.equal(validFlagship(bad),false);
 const paid=start(s,'vlad',0);assert.equal(baseline.activeShifts.vlad!.endsAt-paid.activeShifts.vlad!.endsAt,25);
 const dir=mkdtempSync(join(tmpdir(),'sim-product-team-'));try{const files=openServerFiles(dir);files.save(paid);const loaded=files.load();assert.deepEqual(loaded.flagship.vlad.project!.studioHelp,{stage:0,specialist:'frontend',inHouse:true});loaded.clock=clockAt(loaded.activeShifts.vlad!.startedAt+5);const left=leaveShiftEarly(loaded,'vlad');assert.ok(left.ok);assert.equal(left.state.money,paid.money);assert.equal(applyFlagship(left.state,'vlad',cmd).ok,false);s=finish(start(left.state,'vlad',0),'vlad',false).state;}finally{rmSync(dir,{recursive:true,force:true});}
 const comparison=finish(baseline,'vlad',false).state;assert.equal(s.flagship.vlad.project!.scores[0],comparison.flagship.vlad.project!.scores[0]+2);
 const second={...cmd,stage:1,specialist:'qa'};s=product(s,second);assert.equal(s.money,base-1000);assert.equal(s.flagship.vlad.project!.spent,1000);
 assert.equal(devBusinessOverview(s.flagship.vlad).productSpent,PRODUCT_IDEAS['pet-app'].cost+1000);
 s=deliver(s,'vlad');const item=s.flagship.vlad.products!['pet-app']!;assert.equal(item.status,'ready');assert.equal(item.invested,PRODUCT_IDEAS['pet-app'].cost+1000);assert.equal(s.flagship.vlad.studio!.spent,studioSpent);assert.equal(s.flagship.vlad.studio!.completed,3);assert.equal(s.money,base-1000);
 s=product(s,{type:'product_publish',idea:'pet-app'});s.clock=clockAt(gameMinutes(s.clock)+4320);
 s=product(s,{type:'product_update',idea:'pet-app',focus:'ease'});const update=s.flagship.vlad.project!;
 s=product(s,{type:'studio_delegate',id:update.id,stage:0,specialist:'frontend'});s=deliver(s,'vlad');assert.equal(s.flagship.vlad.products!['pet-app']!.version,2);assert.equal(s.flagship.vlad.products!['pet-app']!.invested,PRODUCT_IDEAS['pet-app'].cost+1000+900+550);assert.equal(s.flagship.vlad.studio!.spent,studioSpent);
 assert.equal(devStudioHirePayback('frontend'),10);assert.equal(devStudioHirePayback('qa'),10);assert.ok(validFlagship(s.flagship));
});
test('Vlad career journey from zero XP to studio partners, owned product and real sales',()=>{
 let s=fresh();const startMoney=s.money,startAt=gameMinutes(s.clock),report:Record<string,unknown>={},lessons:Record<string,number>={};let stages=0,lessonMinutes=0,workMinutes=0;
 assert.ok(SKILL_IDS.every(k=>s.education.characters.vlad.xp[k]===0));assert.equal(s.flagship.vlad.completed,0);
 const recover=()=>Object.assign(s.characters.vlad,{energy:100,hunger:100,hygiene:100,fun:100,comfort:100,bladder:100,social:100});
 const train=(skill:typeof SKILL_IDS[number],need:number)=>{
  for(let i=0;skillRank(s.education.characters.vlad.xp[skill]).level<need&&i<80;i++){
   const p=s.education.characters.vlad,opts=MATERIALS.filter(m=>m.skill===skill&&!m.price&&!m.program&&!m.certificate&&['academy','practice','book','tv'].includes(m.channel)&&!studyDenial(s,'vlad',m,gameMinutes(s.clock))&&educationalXP(m,'vlad',p)>0).sort((a,b)=>educationalXP(b,'vlad',p)/b.minutes-educationalXP(a,'vlad',p)/a.minutes);
   assert.ok(opts.length,'free study path '+skill+' level '+skillRank(p.xp[skill]).level);
   const m=opts[0];s.clock=clockAt(gameMinutes(s.clock)+m.minutes);completeStudy(s,'vlad',m,gameMinutes(s.clock));lessons[skill]=(lessons[skill]??0)+1;lessonMinutes+=m.minutes;
  }assert.ok(skillRank(s.education.characters.vlad.xp[skill]).level>=need,'attained '+skill);
 };
 const work=(team=false)=>{while(s.flagship.vlad.project){recover();const a=s.flagship.vlad.project,c=contractById(a.contract)!;
  if(pendingIncident(a))s=product(s,{type:'flagship_decide',id:a.id,choice:0});
  if(team){const job=c.stages[a.scores.length].job,id=job==='vibeSite'?'frontend':'qa';s=product(s,{type:'studio_delegate',id:a.id,stage:a.scores.length,specialist:id});}
  s=start(s,'vlad',1);const shift=s.activeShifts.vlad!;workMinutes+=shift.endsAt-shift.startedAt;s=finish(s,'vlad').state;stages++;
  assert.ok(validFlagship(s.flagship));assert.ok(s.money>=0);
 }};
 const contract=(id:string)=>{const a=applyFlagship(s,'vlad',{type:'flagship_accept',contract:id});assert.ok(a.ok,id+': '+(a.ok?'':a.reason));s=a.state;work();};
 const mark=(key:string)=>{report[key]={minutes:gameMinutes(s.clock)-startAt,balance:s.money,completed:s.flagship.vlad.completed,lessons:Object.values(lessons).reduce((a,b)=>a+b,0),stages};};
 contract('coffee-site');contract('pet-bot');contract('portfolio-web');train('logic',1);train('technology',1);train('attention',1);contract('delivery-bot');contract('game-demo');
 train('technology',4);train('organization',2);s=product(s,{type:'studio_open',name:'Kubor Digital'});mark('opened');
 train('technology',6);train('logic',4);train('organization',5);train('attention',5);
 Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));const trip=applyWorld(s,'vlad',{type:'car_travel',place:'dev-studio'});assert.ok(trip.ok);s=trip.state;
 contract('studio-clinic');s=product(s,{type:'studio_buy',equipment:'qa'});contract('studio-market');s=product(s,{type:'studio_expand'});s=product(s,{type:'studio_hire',specialist:'frontend'});mark('firstPartner');
 contract('studio-world');s=product(s,{type:'studio_hire',specialist:'qa'});s=product(s,{type:'studio_buy',equipment:'workstation'});mark('twoPartners');
 s=product(s,{type:'product_create',idea:'cozy-pets',feature:1,price:399});work(true);s=product(s,{type:'product_publish',idea:'cozy-pets'});mark('published');
 const published=s.flagship.vlad.products!['cozy-pets']!;assert.equal(published.status,'live');assert.ok(published.quality>=80);
 s.clock=clockAt(gameMinutes(s.clock)+4320);settleProductSales(s);assert.ok(s.flagship.vlad.products!['cozy-pets']!.sales>0);
 s=product(s,{type:'product_update',idea:'cozy-pets',focus:'ease'});work(true);s.clock=clockAt(gameMinutes(s.clock)+4320);settleProductSales(s);assert.equal(s.flagship.vlad.products!['cozy-pets']!.version,2);
 const total=devBusinessOverview(s.flagship.vlad);assert.ok(total.net>0);assert.ok(validFlagship(s.flagship));assert.ok(validEducation(s.education));assert.ok(SKILL_IDS.every(k=>s.education.characters.alina.xp[k]===0));assert.equal(s.flagship.alina.completed,0);
 const dir=mkdtempSync(join(tmpdir(),'sim-vlad-journey-'));try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.deepEqual(back.flagship,s.flagship);assert.equal(back.money,s.money);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('VLAD_JOURNEY',JSON.stringify({startMoney,report,lessons,lessonMinutes,workMinutes,stages,minutes:gameMinutes(s.clock)-startAt,total,balance:s.money,product:s.flagship.vlad.products!['cozy-pets']}));
});
test('Abandoned product costs remain in the business after retry without double charge',()=>{
 let s=qualifiedProductState();const startMoney=s.money;
 s=product(s,{type:'product_create',idea:'pet-app',feature:0,price:249});
 s=finish(start(s,'vlad',2),'vlad').state;
 const a=s.flagship.vlad.project!,before=s.money;
 assert.equal(before,startMoney-2850);
 s=product(s,{type:'flagship_cancel',id:a.id});
 assert.equal(s.money,before);assert.equal(s.flagship.vlad.products!['pet-app'],undefined);
 assert.equal(s.flagship.vlad.abandonedProductSpent,2850);assert.equal(devBusinessOverview(s.flagship.vlad).productSpent,2850);
 assert.equal(applyFlagship(s,'vlad',{type:'flagship_cancel',id:a.id}).ok,false);
 s=product(s,{type:'product_create',idea:'pet-app',feature:0,price:249});s=deliver(s,'vlad');
 assert.equal(devBusinessOverview(s.flagship.vlad).productSpent,5250);assert.equal(s.money,startMoney-5250);
 assert.ok(validFlagship(s.flagship));
 const invalid=structuredClone(s.flagship);invalid.vlad.abandonedProductSpent=-1;assert.equal(validFlagship(invalid),false);
 const wrong=structuredClone(s.flagship);wrong.alina.abandonedProductSpent=1;assert.equal(validFlagship(wrong),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-product-abandoned-'));try{const files=openServerFiles(dir);files.save(s);assert.equal(files.load().flagship.vlad.abandonedProductSpent,2850);}finally{rmSync(dir,{recursive:true,force:true});}
});

import {advanceLife} from '../life';
import {isCarReturn,recordCarRide} from '../../src/shared/carRide';
import {MINI_PARKING,MINI_APPROACH,CAR_PARKING} from '../../src/shared/locations';
import {buildMiniCooper} from '../../src/game/MiniCooperArt';
test('Two independent cars allow both flagship careers to travel and return in either order',()=>{
 for(const first of ['vlad','alina'] as const){
  let s=qualifiedProductState();s.flagship.vlad.studio={name:'Kubor Digital',foundedAt:gameMinutes(s.clock),completed:0,revenue:0,spent:DEV_STUDIO_PRICE};
  const move=(role:CharacterId,cmd:Record<string,unknown>)=>{const before=s,r=applyWorld(s,role,cmd,true);assert.ok(r.ok,r.ok?'':r.reason);s=r.state;assert.ok(validWorld(s.world));return before;};
  const second=first==='vlad'?'alina':'vlad';const balance=s.money;
  Object.assign(s.characters.vlad,approachFor(stationById('home','family-car')!,'vlad'));
  Object.assign(s.characters.alina,approachFor(stationById('home','alina-car')!,'alina'));
  assert.equal(applyWorld(s,'vlad',{type:'car_travel',place:'dev-studio',car:'mini'}).ok,false);
  const ride=(role:CharacterId)=>{const prev=move(role,{type:'car_travel',place:role==='vlad'?'dev-studio':'salon',...(role==='alina'?{car:'mini'}:{})});recordCarRide(prev,s,[role],1000);assert.equal(s.world.carRides![role]!.vehicle,role==='alina'?'mini':undefined);};
  ride(first);ride(second);assert.equal(s.world.carDriver,'vlad');assert.equal(s.world.miniDriver,'alina');assert.equal(s.world.places.vlad,'dev-studio');assert.equal(s.world.places.alina,'salon');assert.equal(s.money,balance);
  const dir=mkdtempSync(join(tmpdir(),'sim-two-cars-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.equal(s.world.carDriver,'vlad');assert.equal(s.world.miniDriver,'alina');}finally{rmSync(dir,{recursive:true,force:true});}
  s=advanceLife(s,120,['vlad','alina']);assert.ok(s.characters.vlad.hunger<100&&s.characters.alina.hunger<100);
  const returnHome=(role:CharacterId)=>{const place=role==='vlad'?'dev-studio':'salon',via=role==='vlad'?'studio-exit':'salon-exit';move(role,{type:'approach',place,station:via});const prev=move(role,{type:'travel',place:'district',via});assert.ok(isCarReturn(prev,s,role));recordCarRide(prev,s,[role],2000);assert.equal(s.world.carRides![role]!.vehicle,role==='alina'?'mini':undefined);assert.equal(s.world.places[role],'home');};
  returnHome(first);assert.equal(s.world.places[second],second==='vlad'?'dev-studio':'salon');assert.equal(s.world.carDriver,first==='vlad'?undefined:'vlad');assert.equal(s.world.miniDriver,first==='alina'?undefined:'alina');
  returnHome(second);assert.equal(s.world.carDriver,undefined);assert.equal(s.world.miniDriver,undefined);assert.equal(s.money,balance);
 }
 const s=fresh();const mini=buildMiniCooper();mini.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(mini),size=bounds.getSize(new THREE.Vector3());
 assert.ok(size.x<2.1&&size.z<4.2&&size.y<1.8);assert.ok(Math.abs((bounds.min.x+bounds.max.x)/2-MINI_PARKING.x)<.05);assert.ok(bounds.min.x>CAR_PARKING.x+1.23);
 assert.ok(planWalk(approachFor(stationById('home','family-car')!,'vlad'),MINI_APPROACH,placeObstacles('home',s.furnishing),floorFor('home')),'Mini parking approach reachable');
});
test('Both beginners finish independent work on a shared life clock without artificial needs resets',()=>{
 let s=fresh();s=accept(accept(s,'vlad','coffee-site'),'alina','care-first');const initial=s.money;
 for(let stage=0;stage<2;stage++){
  s=start(start(s,'vlad',1),'alina',1);
  const a=s.activeShifts.alina!,v=s.activeShifts.vlad!;
  const events=[...([['vlad',v],['alina',a]] as const).flatMap(([role,shift])=>(shift.quests??[]).map(run=>({role,shift,run,at:run.at}))),{at:v.endsAt},{at:a.endsAt}].sort((a,b)=>a.at-b.at);
  for(const e of events){const delta=e.at-gameMinutes(s.clock);if(delta>0)s=advanceLife(s,delta,['vlad','alina']);
   if('run' in e){const result=answerHomeQuest(s,e.role,e.run.nonce,correctQuestChoice(homeQuestContent(e.shift,e.run)!,e.run));assert.ok(result.ok);s=result.state;}
   s=settleCompletedShifts(s).state;
  }
 }
 assert.equal(s.flagship.vlad.completed,1);assert.equal(s.flagship.alina.completed,1);
 assert.equal(s.money,initial+s.flagship.vlad.history[0].pay+s.flagship.alina.history[0].pay);
 assert.ok(s.characters.vlad.hunger<100&&s.characters.alina.hunger<100);assert.ok(s.characters.vlad.bladder<100&&s.characters.alina.bladder<100);
 assert.ok(validFlagship(s.flagship));console.log('COOP_CLOCK',JSON.stringify({money:s.money,clock:s.clock,vladHunger:s.characters.vlad.hunger,alinaHunger:s.characters.alina.hunger,vladBladder:s.characters.vlad.bladder,alinaBladder:s.characters.alina.bladder}));
});

import {applyFoodAction} from '../food';
import {applyAction} from '../logic';
import {recoverSleep} from '../timeControl';
import {settleFamilyServices} from '../services';
import {serviceAvailable} from '../../src/shared/services';
import {ingredientList} from '../../src/shared/food';
test('Eleven shared household days: two careers, real meals, recovery, bills and exact cash reconciliation',()=>{
 let s=fresh();const roles=['vlad','alina'] as const,startMoney=s.money,startAt=gameMinutes(s.clock);
 let elapsed=0,stages=0,meals=0,groceries=0;
 const jobs={vlad:['coffee-site','pet-bot','portfolio-web'],alina:['care-first','care-budget','care-course']};
 const next={vlad:0,alina:0};
 const tick=(minutes:number,sleep=false)=>{
  if(minutes<=0)return;const before=s.money;s=advanceLife(s,minutes,roles);elapsed+=minutes;
  if(sleep)recoverSleep(s,minutes,new Map([['vlad','full'],['alina','full']]));
  s=settleCompletedShifts(s).state;settleFamilyServices(s,s.money>before);
 };
 const action=(role:CharacterId,id:string)=>{const a=applyAction(s,role,id);assert.ok(a.ok,a.ok?'':a.reason);s=a.state;};
 const meal=()=>{for(const [id,count] of ingredientList('omelette'))while(s.pantry[id]<count){const a=applyFoodAction(s,'alina',{type:'buy',item:id});assert.ok(a.ok,a.ok?'':a.reason);groceries+=s.money-a.state.money;s=a.state;}
  const cooked=applyFoodAction(s,'alina',{type:'cook',recipe:'omelette'},()=>.9);assert.ok(cooked.ok,cooked.ok?'':cooked.reason);s=cooked.state;
  for(const role of roles){const ate=applyFoodAction(s,role,{type:'eat',recipe:'omelette'},()=>.9);assert.ok(ate.ok,ate.ok?'':ate.reason);s=ate.state;meals++;}
  action('vlad','kitchenDishes');
 };
 for(let day=0;day<11;day++){
  const morning=gameMinutes(s.clock);
  for(const role of roles){action(role,'toiletUse');action(role,'bathShower');}
  meal();tick(30);
  for(const role of roles){
   if(!s.flagship[role].project&&next[role]<jobs[role].length){const id=jobs[role][next[role]++];const accepted=applyFlagship(s,role,{type:'flagship_accept',contract:id});assert.ok(accepted.ok,id+': '+(accepted.ok?'':accepted.reason));s=accepted.state;}
   const a=s.flagship[role].project;if(!a)continue;
   if(pendingIncident(a)){const d=applyFlagship(s,role,{type:'flagship_decide',id:a.id,choice:0});assert.ok(d.ok,d.ok?'':d.reason);s=d.state;}
   s=start(s,role,1);stages++;
  }
  const events=roles.flatMap(role=>{const shift=s.activeShifts[role];return shift?[...(shift.quests??[]).map(run=>({at:run.at,role,shift,run})),{at:shift.endsAt,role,shift,run:undefined}]:[];}).sort((a,b)=>a.at-b.at);
  for(const e of events){tick(e.at-gameMinutes(s.clock));if(e.run){const answer=answerHomeQuest(s,e.role,e.run.nonce,correctQuestChoice(homeQuestContent(e.shift,e.run)!,e.run));assert.ok(answer.ok,answer.ok?'':answer.reason);s=answer.state;}}
  for(const role of roles)action(role,'toiletUse');
  meal();tick(30);
  for(const role of roles){action(role,'sofaRead');action(role,'sofaCall');action(role,'sofaRest');}
  const evening=morning+16*60;while(gameMinutes(s.clock)<evening){tick(Math.min(120,evening-gameMinutes(s.clock)));for(const role of roles)if(s.characters[role].bladder<45)action(role,'toiletUse');}
  for(const role of roles){action(role,'toiletUse');s.characters[role].pose='sleep';}
  tick(8*60,true);
  for(const role of roles){assert.ok(s.characters[role].energy>=25);assert.ok(s.characters[role].hunger>=20);assert.ok(s.characters[role].bladder>=0);}
  assert.equal(gameMinutes(s.clock),morning+1440);assert.ok(s.money>=0);
 }
 assert.equal(s.flagship.vlad.completed,3);assert.equal(s.flagship.alina.completed,3);
 const bills=s.billing.bills.filter(b=>b.paidAt!==null);assert.equal(bills.length,3);assert.ok(serviceAvailable(s.billing,'internet',gameMinutes(s.clock)));assert.equal(new Set(bills.map(b=>b.id)).size,3);
 const income=roles.reduce((n,r)=>n+s.flagship[r].history.reduce((a,h)=>a+h.pay,0),0),cost=bills.reduce((n,b)=>n+b.amount,0);
 assert.equal(s.money,startMoney+income-groceries-cost);
 const before=s.money;settleFamilyServices(s,true);assert.equal(s.money,before);
 assert.equal(elapsed,11*1440);assert.equal(gameMinutes(s.clock)-startAt,elapsed);assert.ok(validFlagship(s.flagship));
 const dir=mkdtempSync(join(tmpdir(),'sim-household-careers-'));try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.equal(back.money,s.money);assert.deepEqual(back.flagship,s.flagship);assert.deepEqual(back.billing,s.billing);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('HOUSEHOLD_JOURNEY',JSON.stringify({days:11,stages,meals,groceries,bills:cost,income,balance:s.money,needs:Object.fromEntries(roles.map(r=>[r,{energy:s.characters[r].energy,hunger:s.characters[r].hunger,bladder:s.characters[r].bladder}]))}));
});

import {customProductId,customProductRef,productSpec,productModules,CUSTOM_GENRES,CUSTOM_SCALES} from '../../src/shared/ownProducts';
test('Custom product catalog supports repeated genre releases, distinct modules, sales, updates and persistence',()=>{
 let s=qualifiedProductState();s.education.characters.vlad.xp.technology=levelXP(7);
 const make=(genre:'sim'|'racing'|'finance',scale:'small'|'medium',name:string)=>{
  const idea=customProductId(genre,scale,s.flagship.vlad.nextId),spec=productSpec(idea);
  const cmd={type:'product_create',idea,name,feature:1,price:spec.prices[1]};
  assert.equal(applyFlagship(s,'alina',cmd).ok,false);
  assert.equal(applyFlagship(s,'vlad',{...cmd,name:'<x>'}).ok,false);
  const balance=s.money;s=product(s,cmd);assert.equal(s.money,balance-spec.cost-spec.extra);
  assert.equal(applyFlagship(s,'vlad',cmd).ok,false);assert.ok(validFlagship(s.flagship));
  const c=contractById(s.flagship.vlad.project!.contract)!;
  assert.equal(c.stages.length,productModules(idea,1).length);
  for(let i=0;i<c.stages.length;i++)assert.ok(devModule(c,i));
  s=deliver(s,'vlad');assert.equal(s.flagship.vlad.products![idea]!.name,name);assert.ok(validFlagship(s.flagship));
  s=product(s,{type:'product_publish',idea});return idea;
 };
 const first=make('sim','small','Kubor Simulator'),second=make('sim','small','Kubor Simulator 2'),third=make('racing','medium','Verdell Racing');
 assert.notEqual(first,second);assert.notEqual(first,third);assert.equal(Object.keys(s.flagship.vlad.products!).length,3);
 assert.equal(Object.keys(CUSTOM_GENRES).length,10);assert.equal(Object.keys(CUSTOM_SCALES).length,3);
 assert.ok(customProductRef(third));assert.equal(customProductRef('custom-sim-small-0'),undefined);
 s.clock=clockAt(gameMinutes(s.clock)+4320);settleProductSales(s);for(const id of [first,second,third])assert.ok(s.flagship.vlad.products![id]!.sales>0);
 const before=s.money;settleProductSales(s);assert.equal(s.money,before);
 s=product(s,{type:'product_update',idea:second,focus:'content'});s=deliver(s,'vlad');assert.equal(s.flagship.vlad.products![second]!.version,2);
 s=product(s,{type:'product_retire',idea:first});assert.equal(s.flagship.vlad.products![first]!.status,'retired');
 const bad=structuredClone(s.flagship);bad.vlad.products![second]!.name='';assert.equal(validFlagship(bad),false);
 const invalid=customProductId('sim','large',s.flagship.vlad.nextId);assert.equal(applyFlagship(s,'vlad',{type:'product_create',idea:invalid,name:'Big studio game',feature:0,price:999}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'sim-custom-products-'));try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.deepEqual(back.flagship,s.flagship);assert.equal(back.money,s.money);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('CUSTOM_PRODUCTS',JSON.stringify({first,second,third,products:s.flagship.vlad.products,balance:s.money}));
});

test('Alina solo destinations, fares and return paths match for both cars',()=>{
 const trips=[...['market','cafe','park','clothing','electronics','petshop','buildshop','industrial','fitness','clinic','salon','spa'].map(place=>({place})),{place:'lake',pass:'day'},{place:'lake',pass:'day',dog:true},{place:'grooming',pet:'simba'},{place:'work-clinic',pet:'verdell'}];
 for(const trip of trips){
  const results=[false,true].map(mini=>{
   let s=fresh();
   Object.assign(s.characters.alina,approachFor(stationById('home',mini?'alina-car':'family-car')!,'alina'));
   const r=applyWorld(s,'alina',{type:'car_travel',...trip,...(mini?{car:'mini'}:{})});assert.ok(r.ok,JSON.stringify(trip)+(r.ok?'':r.reason));s=r.state;assert.ok(validWorld(s.world));assert.equal(s.world.places.alina,trip.place);const cost=100000-s.money;
   const exit=STATIONS[s.world.places.alina].find(x=>x.action.kind==='door'&&x.action.destination==='district');assert.ok(exit,trip.place);
   Object.assign(s.characters.alina,approachFor(exit,'alina'));const back=applyWorld(s,'alina',{type:'travel',place:'district',via:exit.id});assert.ok(back.ok,trip.place);assert.equal(back.state.world.places.alina,'home');assert.equal(back.state.world.carDriver,undefined);assert.equal(back.state.world.miniDriver,undefined);assert.ok(validWorld(back.state.world));
   return cost;
  });assert.equal(results[0],results[1],trip.place);
 }
});

import {genreMarket,studioAudience,marketMultiplier,releaseResult} from '../../src/shared/devMarket';
test('Custom market cycles, audience and competing releases affect demand without arbitrary payouts',()=>{
 let s=qualifiedProductState();const make=(name:string)=>{
  const idea=customProductId('sim','small',s.flagship.vlad.nextId);
  s=product(s,{type:'product_create',idea,name,feature:0,price:249});s=deliver(s,'vlad');s=product(s,{type:'product_publish',idea});return idea;
 };
 const first=make('First simulator');const p=s.flagship.vlad.products![first]!;
 assert.deepEqual(p.launchMarket,{audience:0,crowding:0});
 s.clock=clockAt(gameMinutes(s.clock)+3*1440);settleProductSales(s);assert.ok(p.sales>0);const fans=studioAudience(s.flagship.vlad.products);assert.ok(fans>0);
 const second=make('Second simulator'),q=s.flagship.vlad.products![second]!;
 assert.equal(q.launchMarket!.crowding,1);assert.equal(q.launchMarket!.audience,fans);
 const day=Math.floor(q.publishedAt/1440)+1;
 const normal={...q,launchMarket:{audience:0,crowding:0}},crowded={...q,launchMarket:{audience:0,crowding:4}},popular={...q,launchMarket:{audience:100000000,crowding:0}};
 assert.ok(marketMultiplier(second,crowded,day)<marketMultiplier(second,normal,day));assert.ok(marketMultiplier(second,popular,day)>marketMultiplier(second,normal,day));assert.ok(marketMultiplier(second,popular,day)<=marketMultiplier(second,normal,day)*1.25+.00001);
 for(const genre of Object.keys(CUSTOM_GENRES) as (keyof typeof CUSTOM_GENRES)[]){
  const trends=Array.from({length:15},(_,i)=>genreMarket(genre,i*7));assert.ok(new Set(trends.map(t=>t.demand)).size>=4);assert.ok(new Set(trends.map(t=>t.competition)).size>=2);
  assert.deepEqual(genreMarket(genre,2),genreMarket(genre,6));
 }
 const weak={...normal,quality:48},strong={...normal,quality:96};const units=(row:typeof q)=>Array.from({length:25},(_,i)=>productDemand(second,row,day+i)).reduce((a,b)=>a+b,0);
 assert.ok(units(weak)*weak.price<weak.invested);assert.ok(units(strong)>units(weak));assert.equal(productDemand(second,strong,day+25),0);
 const batch=structuredClone(s),daily=structuredClone(s),today=Math.floor(gameMinutes(s.clock)/1440);
 batch.clock=clockAt((today+25)*1440);settleProductSales(batch);
 for(let d=today+1;d<=today+25;d++){daily.clock=clockAt(d*1440);settleProductSales(daily);}
 assert.equal(batch.money,daily.money);for(const id of [first,second]){const a=batch.flagship.vlad.products![id]!,b=daily.flagship.vlad.products![id]!;assert.equal(a.sales,b.sales);assert.deepEqual(a.market,b.market);}
 assert.equal(settleProductSales(batch).length,0);assert.ok(validFlagship(batch.flagship));
 assert.equal(releaseResult({...q,revenue:0},day+30),'Не окупился');
 const dir=mkdtempSync(join(tmpdir(),'sim-market-'));try{const files=openServerFiles(dir);files.save(batch);assert.deepEqual(files.load().flagship,batch.flagship);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('MARKET_BALANCE',JSON.stringify({fans,crowding:q.launchMarket!.crowding,weakRevenue:units(weak)*weak.price,strongRevenue:units(strong)*strong.price,investment:q.invested,batchBalance:batch.money}));
});

import {platformCost,platformDemand,productUpdateCost,productUpdateWait} from '../../src/shared/ownProducts';
test('Custom platform fees and long support share exact server rules and do not alter starter limits',()=>{
 let s=qualifiedProductState();
 const idea=customProductId('utility','small',s.flagship.vlad.nextId),cmd={type:'product_create',idea,name:'Kubor Mobile',feature:0,price:249,platform:'mobile'};
 assert.equal(applyFlagship(s,'vlad',{...cmd,platform:'unknown'}).ok,false);
 assert.equal(applyFlagship(s,'vlad',{...cmd,idea:'pet-app'}).ok,false);
 const initial=s.money;s=product(s,cmd);assert.equal(initial-s.money,4500+platformCost(idea,'mobile'));assert.equal(platformCost(idea,'mobile'),900);
 s=deliver(s,'vlad');s=product(s,{type:'product_publish',idea});
 for(let version=1;version<=4;version++){
  const p=s.flagship.vlad.products![idea]!;assert.equal(p.version,version);assert.equal(p.platform,'mobile');
  const due=productUpdateWait(idea,p),cost=productUpdateCost(idea,p,'content');
  s.clock=clockAt(p.lastUpdateAt+due-1);settleProductSales(s);settleFamilyServices(s,true);assert.equal(applyFlagship(s,'vlad',{type:'product_update',idea,focus:'content'}).ok,false);
  s.clock=clockAt(p.lastUpdateAt+due);settleProductSales(s);settleFamilyServices(s,true);const cash=s.money;
  s=product(s,{type:'product_update',idea,focus:'content'});assert.equal(cash-s.money,cost);s=deliver(s,'vlad');assert.ok(validFlagship(s.flagship));
 }
 const p=s.flagship.vlad.products![idea]!;assert.equal(p.version,5);
 assert.equal(productUpdateWait(idea,p),10080);assert.ok(productUpdateCost(idea,p,'content')>1200);
 assert.ok(platformDemand(idea,'mobile')>platformDemand(idea,'pc'));assert.ok(platformDemand(customProductId('racing','small',1),'web')<1);
 const day=Math.floor(p.lastUpdateAt/1440)+1;assert.ok(productDemand(idea,{...p,version:5},day)<productDemand(idea,{...p,version:3},day));
 const bad=structuredClone(s.flagship);Object.assign(bad.vlad.products![idea]!,{platform:'unknown'});assert.equal(validFlagship(bad),false);
 const dir=mkdtempSync(join(tmpdir(),'sim-platform-support-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().flagship,s.flagship);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('PLATFORM_SUPPORT',JSON.stringify({version:p.version,platform:p.platform,invested:p.invested,revenue:p.revenue,sales:p.sales,nextCost:productUpdateCost(idea,p,'content')}));
});

import {seriesPart,sequelDenial} from '../../src/shared/ownProducts';
test('Franchise sequels preserve lineage, inherit bounded reputation and reject duplicate or invalid parents',()=>{
 let s=qualifiedProductState();
 const make=(name:string,predecessor?:ReturnType<typeof customProductId>)=>{
  const idea=customProductId('sim','small',s.flagship.vlad.nextId);
  s=product(s,{type:'product_create',idea,name,feature:0,price:249,...(predecessor?{predecessor}:{})});s=deliver(s,'vlad');s=product(s,{type:'product_publish',idea});return idea;
 };
 const first=make('Kubor World'),p=s.flagship.vlad.products![first]!,next=customProductId('sim','small',s.flagship.vlad.nextId);
 assert.ok(sequelDenial(s.flagship.vlad.products,next,first,gameMinutes(s.clock)));
 assert.equal(applyFlagship(s,'vlad',{type:'product_create',idea:next,name:'Too early',feature:0,price:249,predecessor:first}).ok,false);
 s.clock=clockAt(p.publishedAt+10080);settleProductSales(s);settleFamilyServices(s,true);
 assert.equal(sequelDenial(s.flagship.vlad.products,next,first,gameMinutes(s.clock)),undefined);
 assert.ok(sequelDenial(s.flagship.vlad.products,customProductId('racing','small',s.flagship.vlad.nextId),first,gameMinutes(s.clock)));
 const second=make('Kubor World 2',first),q=s.flagship.vlad.products![second]!;
 assert.equal(q.predecessor,first);assert.equal(seriesPart(s.flagship.vlad.products,second),2);assert.ok(q.launchMarket!.seriesBonus!>0&&q.launchMarket!.seriesBonus!<=20);
 s.clock=clockAt(q.publishedAt+10080);settleProductSales(s);settleFamilyServices(s,true);
 const next2=customProductId('sim','small',s.flagship.vlad.nextId);assert.ok(sequelDenial(s.flagship.vlad.products,next2,first,gameMinutes(s.clock)));
 const third=make('Kubor World 3',second),r=s.flagship.vlad.products![third]!;assert.equal(seriesPart(s.flagship.vlad.products,third),3);
 const day=Math.floor(r.publishedAt/1440)+1;
 assert.ok(marketMultiplier(third,r,day)>marketMultiplier(third,{...r,launchMarket:{...r.launchMarket!,seriesBonus:0}},day));
 const bad=structuredClone(s.flagship);bad.vlad.products![first]!.predecessor=third;assert.equal(validFlagship(bad),false);
 const duplicate=structuredClone(s.flagship);duplicate.vlad.products![third]!.predecessor=first;assert.equal(validFlagship(duplicate),false);
 assert.ok(validFlagship(s.flagship));
 const dir=mkdtempSync(join(tmpdir(),'sim-franchise-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().flagship,s.flagship);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('FRANCHISE',JSON.stringify({parts:[first,second,third],bonus2:q.launchMarket!.seriesBonus,bonus3:r.launchMarket!.seriesBonus}));
});

test('Long-run custom market matrix has finite sales, meaningful price and quality choices across scopes',()=>{
 const rows:Record<string,{cases:number;profitable:number;weakProfit:number;min:number;max:number;sum:number}>={};
 for(const genre of Object.keys(CUSTOM_GENRES) as (keyof typeof CUSTOM_GENRES)[])for(const scale of ['small','medium','large'] as const)for(const platform of ['pc','mobile','web'] as const){
  const idea=customProductId(genre,scale,1),spec=productSpec(idea);
  for(const price of spec.prices)for(let week=0;week<12;week++){
   const launchDay=week*7,cost=spec.cost+platformCost(idea,platform),base={name:'Market sample',platform,feature:0 as const,price,status:'live' as const,quality:90,version:1,invested:cost,revenue:0,sales:0,publishedAt:launchDay*1440,lastDay:launchDay,lastUpdateAt:launchDay*1440,lastSales:0,promoUntil:0,promotedAt:0,review:'',launchMarket:{audience:0,crowding:0}};
   const revenue=(quality:number)=>Array.from({length:25},(_,d)=>productDemand(idea,{...base,quality},launchDay+1+d)).reduce((a,b)=>a+b,0)*price;
   const good=revenue(90),weak=revenue(55),ratio=good/cost;
   assert.ok(good>=weak);assert.ok(Number.isFinite(ratio));assert.equal(productDemand(idea,base,launchDay+25),0);
   const r=rows[scale]??={cases:0,profitable:0,weakProfit:0,min:Infinity,max:0,sum:0};r.cases++;r.profitable+=Number(good>=cost);r.weakProfit+=Number(weak>=cost);r.min=Math.min(r.min,ratio);r.max=Math.max(r.max,ratio);r.sum+=ratio;
  }
 }
 for(const r of Object.values(rows)){assert.ok(r.profitable>0);assert.ok(r.weakProfit<r.profitable);assert.ok(r.max<6);assert.ok(r.sum/r.cases<3.2);}
 console.log('MARKET_MATRIX',JSON.stringify(Object.fromEntries(Object.entries(rows).map(([k,r])=>[k,{...r,mean:r.sum/r.cases}]))));
});

test('Thirty-five days of established Vlad studio: paid team, releases, sequel, promotion, support, household and exact cash',()=>{
 let s=qualifiedProductState();const roles=['vlad','alina'] as const,now=gameMinutes(s.clock);
 s.flagship.vlad.studio={name:'Kubor Digital',foundedAt:now,completed:3,revenue:0,spent:77500,expandedAt:now,equipment:{workstation:true,qa:true},team:{frontend:true,qa:true}};
 const startMoney=s.money,baseline=devBusinessOverview(s.flagship.vlad).net,initialAlina=structuredClone(s.flagship.alina);
 const catalog:{[key:string]:ReturnType<typeof customProductId>}={};let stages=0,assignments=0,groceries=0,meals=0,minimum=s.money,paidTeam=0;
 const tick=(minutes:number,sleep=false)=>{
  if(minutes<=0)return;s=advanceLife(s,minutes,roles);
  if(sleep)recoverSleep(s,minutes,new Map([['vlad','full'],['alina','full']]));
  s=settleCompletedShifts(s).state;settleProductSales(s);settleFamilyServices(s,true);minimum=Math.min(minimum,s.money);
 };
 const action=(role:CharacterId,id:string)=>{const a=applyAction(s,role,id);assert.ok(a.ok,a.ok?'':a.reason);s=a.state;};
 const meal=()=>{for(const [id,count] of ingredientList('omelette'))while(s.pantry[id]<count){const a=applyFoodAction(s,'alina',{type:'buy',item:id});assert.ok(a.ok,a.ok?'':a.reason);groceries+=s.money-a.state.money;s=a.state;}
  const cooked=applyFoodAction(s,'alina',{type:'cook',recipe:'omelette'},()=>.9);assert.ok(cooked.ok,cooked.ok?'':cooked.reason);s=cooked.state;
  for(const role of roles){const ate=applyFoodAction(s,role,{type:'eat',recipe:'omelette'},()=>.9);assert.ok(ate.ok,ate.ok?'':ate.reason);s=ate.state;meals++;}
  action('vlad','kitchenDishes');
 };
 const commute=(home:boolean)=>{const station=stationById(home?'dev-studio':'home',home?'studio-exit':'family-car')!;Object.assign(s.characters.vlad,approachFor(station,'vlad'));const r=applyWorld(s,'vlad',home?{type:'travel',place:'district',via:'studio-exit'}:{type:'car_travel',place:'dev-studio'});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;assert.ok(validWorld(s.world));tick(15);};
 const create=(key:string,genre:'utility'|'racing'|'sim',scale:'small'|'medium'|'large',price:number,platform:'pc'|'mobile'|'web',predecessor?:ReturnType<typeof customProductId>)=>{
  const idea=customProductId(genre,scale,s.flagship.vlad.nextId);s=product(s,{type:'product_create',idea,name:key,feature:0,price,platform,...(predecessor?{predecessor}:{})});catalog[key]=idea;
 };
 for(let day=0;day<35;day++){
  const morning=gameMinutes(s.clock);
  for(const r of roles){action(r,'toiletUse');action(r,'bathShower');}meal();tick(30);
  commute(false);
  if(!s.flagship.vlad.project){
   if(day===0)create('Kubor Utility','utility','small',249,'mobile');
   if(day===3)create('Verdell Racing','racing','large',999,'pc');
   if(day===8)create('Kubor Home','sim','medium',499,'web');
   if(day===15)create('Verdell Racing 2','racing','medium',499,'pc',catalog['Verdell Racing']);
   if(day===19)s=product(s,{type:'product_update',idea:catalog['Kubor Utility'],focus:'ease'});
   if(day===22)create('Cancelled prototype','utility','small',249,'pc');
  }
  const a=s.flagship.vlad.project;
  if(a){
   const ref=productRef(a.contract)!,job=contractById(a.contract)!.stages[a.scores.length].job,specialist=job==='vibeSite'?'frontend':'qa';
   const before=s.money;s=product(s,{type:'studio_delegate',id:a.id,stage:a.scores.length,specialist});paidTeam+=before-s.money;assignments++;
   s=start(s,'vlad',1);const shift=s.activeShifts.vlad!;stages++;
   for(const run of shift.quests??[]){tick(run.at-gameMinutes(s.clock));const answer=answerHomeQuest(s,'vlad',run.nonce,correctQuestChoice(homeQuestContent(shift,run)!,run));assert.ok(answer.ok,answer.ok?'':answer.reason);s=answer.state;}
   tick(shift.endsAt-gameMinutes(s.clock));
   if(day===22){assert.ok(s.flagship.vlad.project);s=product(s,{type:'flagship_cancel',id:a.id});}
   else if(!s.flagship.vlad.project&&s.flagship.vlad.products![ref.idea]!.status==='ready'){s=product(s,{type:'product_publish',idea:ref.idea});s=product(s,{type:'product_promote',idea:ref.idea});}
  }
  commute(true);
  for(const r of roles)action(r,'toiletUse');meal();tick(30);
  for(const r of roles){action(r,'sofaRead');action(r,'sofaCall');action(r,'sofaRest');}
  const evening=morning+960;assert.ok(gameMinutes(s.clock)<=evening);
  while(gameMinutes(s.clock)<evening){tick(Math.min(120,evening-gameMinutes(s.clock)));for(const r of roles)if(s.characters[r].bladder<45)action(r,'toiletUse');}
  for(const r of roles){action(r,'toiletUse');s.characters[r].pose='sleep';}
  tick(480,true);assert.equal(gameMinutes(s.clock),morning+1440);assert.ok(validFlagship(s.flagship));assert.ok(s.money>=0);
 }
 const overview=devBusinessOverview(s.flagship.vlad),bills=s.billing.bills.filter(b=>b.paidAt!==null).reduce((n,b)=>n+b.amount,0);
 assert.equal(overview.live,4);assert.equal(s.flagship.vlad.products![catalog['Verdell Racing 2']]!.predecessor,catalog['Verdell Racing']);assert.equal(s.flagship.vlad.products![catalog['Kubor Utility']]!.version,2);
 assert.ok(overview.abandonedProductSpent>0);assert.equal(s.money,startMoney+overview.net-baseline-groceries-bills);assert.equal(assignments,stages);assert.deepEqual(s.flagship.alina,initialAlina);
 assert.equal(s.flagship.vlad.project,null);assert.ok(serviceAvailable(s.billing,'internet',gameMinutes(s.clock)));
 const balance=s.money;settleProductSales(s);settleFamilyServices(s,true);assert.equal(s.money,balance);
 const dir=mkdtempSync(join(tmpdir(),'sim-studio-month-'));try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.deepEqual(back.flagship,s.flagship);assert.equal(back.money,s.money);}finally{rmSync(dir,{recursive:true,force:true});}
 console.log('STUDIO_MONTH',JSON.stringify({days:35,stages,assignments,paidTeam,meals,groceries,bills,minimum,balance,overview,portfolio:Object.values(s.flagship.vlad.products!).map(p=>({name:p!.name,version:p!.version,quality:p!.quality,invested:p!.invested,revenue:p!.revenue,sales:p!.sales}))}));
});

import {initialSalon,validSalon,salonSlots,salonCustomerIds,salonCustomerSpec,salonClientNeed,salonServiceDenial,salonMaterial,salonStock,salonRequiredUnits,SALON_ROOM_PRICE,SALON_STUDIO_PRICE,type SalonStep} from '../../src/shared/salon';
import {salonRequestList,salonContactLimit,salonUnservedContacts} from '../../src/shared/salonInbox';
import {salonCashSummary} from '../../src/shared/salonFinance';
import {localActivity as auditLocalActivity} from '../locations';
import {checkout as auditCheckout} from '../market';
import {applyPetAction as auditPetAction,runPetRoutines} from '../pets';
import {advancePetHealth} from '../../src/shared/health';
import {expireReadyFood} from '../../src/shared/readyFood';
import {VITAL_NEEDS} from '../../src/shared/life';

test('073 30 days: two established businesses share real household costs, clock, pets and durable state',()=>{
 let s=qualifiedProductState();
 trainAll(s,'alina');
 s.flagship.vlad.studio={name:'Kubor Digital',foundedAt:gameMinutes(s.clock),completed:3,revenue:0,spent:77500,expandedAt:gameMinutes(s.clock),equipment:{workstation:true,qa:true},team:{frontend:true,qa:true}};
 s.salon={...initialSalon(),owned:{day:1,studioDay:1},completed:12,spent:SALON_ROOM_PRICE+SALON_STUDIO_PRICE};
 const roles=['vlad','alina'] as const,pets=['verdell','simba'] as const;
 const initial=s.money,devBaseline=devBusinessOverview(s.flagship.vlad).net,salonBaseline=salonCashSummary(s.salon).balance;
 const stats={days:30,stages:0,visits:0,parallelVisits:0,firsts:0,repeats:0,meals:0,feeds:0,petPurchases:0,reloads:0,income:0,expense:0,householdExpense:0,minimum:initial,criticalPetTicks:0,petCareVisits:0,petCareDeferred:0};
 let seed=94201,ledgerId=0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function adopt(next:GameState){
  const entries=next.ledger.filter(row=>row.id>ledgerId);
  let delta=0;
  for(const row of entries){
   assert.equal(row.id,++ledgerId,'ledger entries must be contiguous, not replayed or skipped');
   if(row.kind==='income'){stats.income+=row.amount;delta+=row.amount;}
   else{stats.expense+=row.amount;delta-=row.amount;if(row.category!=='work')stats.householdExpense+=row.amount;}
  }
  assert.equal(next.money-s.money,delta,'each operation must reconcile to ledger');
  assert.ok(Number.isSafeInteger(next.money)&&next.money>=0);
  assert.ok(next.revision>=s.revision);
  stats.minimum=Math.min(stats.minimum,next.money);
  s=next;
 }
 const act=(role:CharacterId,id:string)=>{const a=applyAction(s,role,id);assert.ok(a.ok,a.ok?'':a.reason);adopt(a.state);};
 const world=(role:CharacterId,cmd:Record<string,unknown>)=>{const a=applyWorld(s,role,cmd,true);assert.ok(a.ok,a.ok?'':a.reason);adopt(a.state);assert.ok(validWorld(s.world));};
 const salon=(type:string,extra:Record<string,unknown>={})=>world('alina',{type,...extra,sequence:s.world.sequence.alina});
 const approach=(role:CharacterId,station:string)=>world(role,{type:'approach',place:s.world.places[role],station});
 const dev=(cmd:Record<string,unknown>)=>adopt(product(s,cmd));
 const step=(a:SalonStep)=>{const r=auditLocalActivity(s,'alina',a,a==='salonWash'?'salon-wash':'salon-chair');assert.ok(r.ok,r.ok?'':r.reason);adopt(r.state);};
 const tick=(until:number)=>{
  assert.ok(until>=gameMinutes(s.clock),'clock cannot go backwards');
  while(gameMinutes(s.clock)<until){
   const minutes=Math.min(30,until-gameMinutes(s.clock)),next=advanceLife(s,minutes,roles);
   const sleepers=new Map(roles.filter(r=>next.characters[r].pose==='sleep').map(r=>[r,'full'] as const));
   recoverSleep(next,minutes,sleepers);
   const settled=settleCompletedShifts(next).state;
   expireReadyFood(settled);
   runPetRoutines(settled,minutes,gameMinutes(settled.clock),new Set(),random);
   advancePetHealth(settled,minutes);
   settleProductSales(settled);settleFamilyServices(settled,true);
   adopt(settled);
   for(const role of roles)for(const need of VITAL_NEEDS)assert.ok(Number.isFinite(s.characters[role][need])&&s.characters[role][need]>=0&&s.characters[role][need]<=100);
   for(const pet of pets){
    assert.ok(s.petFood[pet]>=0&&s.petBowls[pet]>=0);
    if(s.pets[pet].satiety<15)stats.criticalPetTicks++;
   }
  }
 };
 const meal=()=>{
  for(const [id,count] of ingredientList('omelette'))while(s.pantry[id]<count){const r=applyFoodAction(s,'alina',{type:'buy',item:id});assert.ok(r.ok,r.ok?'':r.reason);adopt(r.state);}
  const cooked=applyFoodAction(s,'alina',{type:'cook',recipe:'omelette'},()=>.9);assert.ok(cooked.ok,cooked.ok?'':cooked.reason);adopt(cooked.state);
  for(const role of roles){const r=applyFoodAction(s,role,{type:'eat',recipe:'omelette'},()=>.9);assert.ok(r.ok,r.ok?'':r.reason);adopt(r.state);stats.meals++;}
  act('vlad','kitchenDishes');
 };
 const care=()=>{
  for(const pet of pets){
   if(s.petFood[pet]<2){const r=auditCheckout(s,'vlad',[{id:'pet:'+pet,quantity:1}]);assert.ok(r.ok,r.ok?'':r.reason);adopt(r.state);stats.petPurchases++;}
   if(s.petBowls[pet]===0){const r=auditPetAction(s,'vlad',pet,'feed');assert.ok(r.ok,r.ok?'':r.reason);adopt(r.state);stats.feeds++;}
  }
 };
 const commute=(role:CharacterId,home:boolean)=>{
  if(home){const via=role==='vlad'?'studio-exit':'salon-exit';approach(role,via);world(role,{type:'travel',place:'district',via});}
  else{
   // Arrival position is a transaction-level fixture, not a navigation test.
   Object.assign(s.characters[role],approachFor(stationById('home',role==='vlad'?'family-car':'alina-car')!,role));
   world(role,{type:'car_travel',place:role==='vlad'?'dev-studio':'salon',...(role==='alina'?{car:'mini'}:{})});
  }
 };
 const dir=mkdtempSync(join(tmpdir(),'sim-audit-073-dual-business-'));
 const files=openServerFiles(dir);
 const ideas:ReturnType<typeof customProductId>[]=[];
 const checkpoint=()=>{
  files.save(s);const back=files.load();
  for(const key of ['money','clock','flagship','salon','billing','ledger','savings','petFood','petBowls','pantry','meals'] as const)assert.deepEqual(back[key],s[key],key+' after reload');
  assert.deepEqual(back.world.places,s.world.places);assert.equal(back.world.carDriver,s.world.carDriver);assert.equal(back.world.miniDriver,s.world.miniDriver);
  adopt(back);stats.reloads++;
 };
 try{
  for(let day=0;day<30;day++){
   const morning=gameMinutes(s.clock);
   for(const role of roles){act(role,'toiletUse');act(role,'bathShower');}
   meal();care();tick(morning+60);
   if(day%7!==6){
    commute('vlad',false);commute('alina',false);assert.equal(s.world.carDriver,'vlad');assert.equal(s.world.miniDriver,'alina');
    approach('alina','salon-reception');
    if(day===0)for(const employee of ['administrator','assistant'])salon('salon_staff',{employee,operation:'hire'});
    if(day%3===0)salon('salon_staff',{employee:'administrator',operation:'shift'});
    if(day%2===0)salon('salon_staff',{employee:'assistant',operation:'shift'});
    for(const request of salonRequestList(s))if(salonUnservedContacts(s)<salonContactLimit(s))salon('salon_request',{client:request.id,accept:true});
    const eligible:ReturnType<typeof salonCustomerIds>=salonCustomerIds(s.salon).filter(id=>!salonClientNeed(s,id)&&!salonServiceDenial(s,id,salonCustomerSpec(s.salon,id).service));
    const id:ReturnType<typeof salonCustomerIds>[number]|undefined=eligible.find(id=>!!s.salon!.clients?.[id]===(day%3===0))??eligible[0];
    const events:{at:number;run:()=>void}[]=[];
    if(!s.flagship.vlad.project&&(day===0||day===17)){
     const idea=customProductId(day===0?'utility':'sim','small',s.flagship.vlad.nextId);ideas.push(idea);
     dev({type:'product_create',idea,name:day===0?'Kubor Utility':'Simba Home',feature:0,price:249,platform:'pc'});
    }
    if(!s.flagship.vlad.project&&day===11)dev({type:'product_update',idea:ideas[0],focus:'ease'});
    const project=s.flagship.vlad.project;
    if(project){
     const ref=productRef(project.contract)!,job=contractById(project.contract)!.stages[project.scores.length].job;
     dev({type:'studio_delegate',id:project.id,stage:project.scores.length,specialist:job==='vibeSite'?'frontend':'qa'});
     adopt(start(s,'vlad',1));stats.stages++;
     const shift=s.activeShifts.vlad!;
     for(const run of shift.quests??[])events.push({at:run.at,run:()=>{const r=answerHomeQuest(s,'vlad',run.nonce,correctQuestChoice(homeQuestContent(shift,run)!,run));assert.ok(r.ok,r.ok?'':r.reason);adopt(r.state);}});
     events.push({at:shift.endsAt,run:()=>{assert.equal(s.activeShifts.vlad,undefined);if(!s.flagship.vlad.project&&s.flagship.vlad.products![ref.idea]!.status==='ready')dev({type:'product_publish',idea:ref.idea});}});
    }
    if(id){
     const service=salonCustomerSpec(s.salon,id).service,m=salonMaterial(service),at=salonSlots(gameMinutes(s.clock))[0],repeat=!!s.salon!.clients?.[id];
     salon('salon_book',{client:id,service,at});
     const units=salonRequiredUnits(s.salon!.booking!,s.salon);
     while(salonStock(s.salon,m)<units)salon('salon_stock',{material:m});
     events.push({at,run:()=>{if(s.activeShifts.vlad)stats.parallelVisits++;approach('alina','salon-wash');step('salonWash');}});
     events.push({at:at+30,run:()=>{approach('alina','salon-chair');const stock=salonStock(s.salon,m);step(service);assert.equal(salonStock(s.salon,m),stock-units);}});
     events.push({at:at+60,run:()=>{const before=s.money;step('salonFinish');assert.equal(s.money-before,s.salon!.history.at(-1)!.pay);assert.equal(auditLocalActivity(s,'alina','salonFinish','salon-chair').ok,false);stats.visits++;if(repeat)stats.repeats++;else stats.firsts++;}});
    }
    // Both occupations share exactly one monotonic clock. No artificial
    // energy/hunger resets and no independent clock jumps per character.
    for(const event of events.sort((a,b)=>a.at-b.at)){tick(event.at);event.run();}
    assert.equal(s.activeShifts.vlad,undefined);
    if(day%5===0)checkpoint();
    const first=day%2===0?'vlad':'alina',second=first==='vlad'?'alina':'vlad';commute(first,true);
    assert.equal(s.world.places[second],second==='vlad'?'dev-studio':'salon');commute(second,true);
    assert.deepEqual(s.world.places,{vlad:'home',alina:'home'});assert.equal(s.world.carDriver,undefined);assert.equal(s.world.miniDriver,undefined);
   }
   for(const role of roles)act(role,'toiletUse');
   meal();care();
   for(const pet of pets){
    const r=auditPetAction(s,'alina',pet,'pet');
    if(!r.ok){
     assert.ok(['eat','toilet'].includes(s.pets[pet].routine?.kind??''),r.reason);
     assert.match(r.reason,/занят важным делом/);stats.petCareDeferred++;continue;
    }
    adopt(r.state);stats.petCareVisits++;
   }
   for(const role of roles){act(role,'sofaRead');act(role,'sofaCall');act(role,'sofaRest');}
   const evening=morning+960;assert.ok(gameMinutes(s.clock)<=evening);
   while(gameMinutes(s.clock)<evening){tick(Math.min(evening,gameMinutes(s.clock)+120));for(const role of roles)if(s.characters[role].bladder<45)act(role,'toiletUse');care();}
   for(const role of roles){act(role,'toiletUse');Object.assign(s.characters[role],{pose:'sleep',sleepingOn:'starter',sleepMode:'full'});}
   tick(morning+1440);
   assert.ok(validFlagship(s.flagship));assert.ok(validSalon(s.salon!));assert.ok(validWorld(s.world));
   if(day%5===4)checkpoint();
  }
  const studio=devBusinessOverview(s.flagship.vlad),cash=salonCashSummary(s.salon);
  assert.equal(ideas.length,2);assert.equal(studio.live,2);assert.equal(s.flagship.vlad.products![ideas[0]]!.version,2);
  assert.ok(stats.visits>=20&&stats.firsts>=5&&stats.repeats>=3&&stats.parallelVisits>=3);
  assert.ok(stats.petPurchases>0&&stats.feeds>0&&stats.reloads>=10);
  assert.ok(stats.petCareVisits>0&&stats.petCareVisits+stats.petCareDeferred===60);
  assert.equal(s.money,initial+stats.income-stats.expense);
  assert.equal(s.money,initial+studio.net-devBaseline+cash.balance-salonBaseline-stats.householdExpense);
  assert.equal(s.billing.bills.filter(b=>b.paidAt===null).length,0);
  const balance=s.money;settleProductSales(s);settleFamilyServices(s,true);assert.equal(s.money,balance);
  checkpoint();console.log('DUAL_BUSINESS_073',JSON.stringify({...stats,balance:s.money,studio,salon:cash,petSatiety:pets.map(p=>s.pets[p].satiety)}));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('081 project stage reserves a computer but never charges or starts until actual arrival',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'flagship-arrival-081-')),files=openServerFiles(dir);
 const s=accept(fresh(),'vlad','coffee-site');s.autonomy={vlad:'off',alina:'off'};files.save(s);
 let ms=0;const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,requireSoloArrival:true,lifeClock:{now:()=>ms,tickMs:15},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});const sockets:WebSocket[]=[];
 try{
  const v=await enter(server.port,'vlad',files.access.vlad),a=await enter(server.port,'alina',files.access.alina);sockets.push(v,a);
  const mark={id:s.flagship.vlad.project!.id,stage:0,approach:2},cmd={type:'job_start',job:'vibeSite',device:'desktop',flagship:mark};
  let started=next(v,m=>m.type==='task_started'&&m.role==='vlad');v.send(JSON.stringify(cmd));const first=await started;assert.ok(first.type==='task_started');assert.equal(first.arrivalGroup,-first.taskId);
  const busy=next(a,m=>m.type==='error');a.send(JSON.stringify({type:'job_start',job:'wbCards',device:'desktop'}));await busy;
  a.send(JSON.stringify({type:'pair_arrival',taskId:first.taskId,group:first.arrivalGroup}));
  const clock=next(v,m=>m.type==='snapshot'&&gameMinutes(m.state.clock)>gameMinutes(s.clock));ms+=20000;await clock;
  assert.equal(files.load().money,s.money);assert.equal(files.load().activeShifts.vlad,undefined);assert.equal(files.load().flagship.vlad.project!.spent,0);
  const cancel=next(v,m=>m.type==='task_ended'&&m.taskId===first.taskId&&m.outcome==='cancelled');
  v.send(JSON.stringify({type:'job_leave_early'}));await cancel;
  assert.equal(files.load().money,s.money);
  started=next(v,m=>m.type==='task_started'&&m.role==='vlad');v.send(JSON.stringify(cmd));const retry=await started;assert.ok(retry.type==='task_started');
  v.send(JSON.stringify({type:'pair_arrival',taskId:first.taskId,group:first.arrivalGroup}));
  const sync=next(a,m=>m.type==='snapshot'&&!!m.state.activeShifts.vlad?.flagship);
  v.send(JSON.stringify({type:'pair_arrival',taskId:retry.taskId,group:retry.arrivalGroup}));await sync;
  const saved=files.load();assert.equal(saved.money,s.money-450);assert.equal(saved.flagship.vlad.project!.spent,450);assert.equal(saved.activeShifts.vlad!.startedAt,gameMinutes(saved.clock));assert.equal(saved.characters.vlad.pose,'work');
  v.send(JSON.stringify({type:'pair_arrival',taskId:retry.taskId,group:retry.arrivalGroup}));
  assert.equal(files.load().money,s.money-450);
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});
