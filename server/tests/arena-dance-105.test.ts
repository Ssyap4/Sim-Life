import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {newDance,stepTable,tableAction,validTableHistory} from '../../src/shared/manualTableGames';
import {danceChart,DANCE_WINDOW,DANCE_COUNT_IN} from '../../src/shared/arenaDance';
import {venueTogetherTrip} from '../locations';
import {cooperationDenial,pairScenes,completeTogether} from '../society';
test('original chart has 48 notes, shared count-in and three progressively quicker sections',()=>{
 const c=danceChart(3);assert.equal(c.length,48);assert.equal(c[0].tick,DANCE_COUNT_IN);assert.deepEqual(c,danceChart(3));
 assert.notDeepEqual(c,danceChart(4));for(let i=1;i<c.length;i++)assert.ok(c[i].tick-c[i-1].tick>DANCE_WINDOW*2);
 assert.equal(c[1].tick-c[0].tick,12);assert.equal(c[17].tick-c[16].tick,10);assert.equal(c[33].tick-c[32].tick,8);
});
test('simultaneous dance scores independent inputs and misses, never duplicates or early rewards',()=>{
 const trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);const s=trip.state;
 const cmd={type:'together' as const,action:'venueDance',manual:true};
 assert.ok(cooperationDenial(s,'vlad',{...cmd,manual:false}));assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);
 const m=newDance(1,'vlad');const first={type:'table_dance',id:1,beat:0,lane:m.chart[0].lane};
 assert.equal(tableAction(m,'vlad',first),false);assert.equal(completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m).ok,false);
 for(let i=0;i<m.chart.length;i++){
  const n=m.chart[i];while(m.tick<n.tick)stepTable(m);
  const c={type:'table_dance',id:m.id,beat:i,lane:n.lane};
  assert.ok(tableAction(m,'vlad',c));assert.equal(tableAction(m,'vlad',c),false);
  if(i%3===0)assert.ok(tableAction(m,'alina',{...c,lane:(n.lane+1)%4}));
  if(i%3===1)assert.ok(tableAction(m,'alina',c));
 }
 while(!m.finished)stepTable(m);
 assert.equal(m.players.vlad.perfect,48);assert.equal(m.players.alina.perfect,16);assert.equal(m.players.alina.miss,32);assert.equal(m.players.vlad.bestCombo,48);assert.ok(m.score.vlad>m.score.alina);
 const r=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m);assert.ok(r.ok,r.ok?'':r.reason);assert.equal(r.state.money,s.money-900);assert.equal(r.state.ledger.length,s.ledger.length+1);assert.equal(r.state.danceHistory?.length,1);assert.ok(validTableHistory(r.state.danceHistory,'dance'));
});

import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';
test('real two-player dance consent, arrival gating, matching result and one payment',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'arena-dance-105-')),files=openServerFiles(dir),trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);
 const s=trip.state;s.autonomy={vlad:'off',alina:'off'};files.save(s);
 const server=await startServer({port:0,dataDir:dir,testNoCodes:true,taskTimeScale:.04,requirePairArrival:true,lifeClock:{now:()=>0,tickMs:600000}});const sockets:WebSocket[]=[];
 async function connect(role:'vlad'|'alina'){
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);const inbox:ServerPacket[]=[];ws.on('message',m=>inbox.push(JSON.parse(m.toString())));
  const send=(o:object)=>ws.send(JSON.stringify(o));
  async function take<K extends ServerPacket['type']>(kind:K,predicate:(p:Extract<ServerPacket,{type:K}>)=>boolean=()=>true,timeout=20000){
   const end=Date.now()+timeout;while(Date.now()<end){const i=inbox.findIndex(p=>p.type===kind&&predicate(p as Extract<ServerPacket,{type:K}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:K}>;await new Promise(r=>setTimeout(r,5));}throw Error('Missing '+kind+' '+JSON.stringify(inbox.filter(p=>p.type==='error')));}
  await once(ws,'open');send({type:'auth',role,code:'TEST-LOCAL-NO-CODES'});await take('ready');return {send,take,inbox};
 }
 try{
 const v=await connect('vlad'),a=await connect('alina');v.send({type:'social_propose',action:'venueDance'});await v.take('error');
 v.send({type:'social_propose',action:'venueDance',manual:true});const offer=await a.take('social_pending');assert.equal(files.load().money,s.money);a.send({type:'social_reply',inviteId:offer.offer.id,choice:0});
 const x=await v.take('task_started',p=>p.role==='vlad'),y=await a.take('task_started',p=>p.role==='alina');
 v.send({type:'pair_arrival',taskId:x.taskId,group:x.arrivalGroup});await new Promise(r=>setTimeout(r,150));assert.ok(!v.inbox.some(p=>p.type==='table_state'));a.send({type:'pair_arrival',taskId:y.taskId,group:y.arrivalGroup});
 let m=(await v.take('table_state')).match;assert.deepEqual((await a.take('table_state')).match,m);assert.ok(m.game==='dance');
 const note=m.chart[0];m=(await v.take('table_state',p=>p.match.game==='dance'&&p.match.tick>=note.tick-1)).match;assert.ok(m.game==='dance');const packet={type:'table_dance',id:m.id,beat:0,lane:note.lane};v.send(packet);a.send(packet);
 const both=(await v.take('table_state',p=>p.match.game==='dance'&&p.match.players.vlad.grades[0]!==null&&p.match.players.alina.grades[0]!==null)).match;assert.ok(both.game==='dance');assert.notEqual(both.players.vlad.grades[0],'miss');assert.notEqual(both.players.alina.grades[0],'miss');v.send(packet);await v.take('error');
 for(let i=1;i<6;i++){const p=both.chart[i];await v.take('table_state',q=>q.match.game==='dance'&&q.match.tick>=p.tick-1);v.send({type:'table_dance',id:both.id,beat:i,lane:p.lane});}
 m=(await v.take('table_state',q=>q.match.game==='dance'&&q.match.finished,90000)).match;const other=(await a.take('table_state',q=>q.match.game==='dance'&&q.match.finished,20000)).match;assert.deepEqual(m,other);
 assert.ok(m.game==='dance');assert.ok(m.players.vlad.score>m.players.alina.score);
 assert.ok(m.finished);await v.take('task_ended',p=>p.role==='vlad'&&p.outcome==='completed');await a.take('task_ended',p=>p.role==='alina'&&p.outcome==='completed');
 const end=files.load();assert.equal(end.money,s.money-900);assert.equal(end.danceHistory?.length,1);assert.ok(validTableHistory(end.danceHistory,'dance'));
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});