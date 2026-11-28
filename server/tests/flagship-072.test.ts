import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initialState,type CharacterId,type GameState} from '../../src/shared/protocol';
import {CONTRACTS,availableContracts,contractById,validFlagship,validStageMark,type Approach} from '../../src/shared/flagship';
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
   let s=fresh();s.flagship[c.owner].completed=10;s.flagship[c.owner].reputation=100;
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
