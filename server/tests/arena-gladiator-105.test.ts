import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {newGladiator,stepTable,tableAction,validTableHistory} from '../../src/shared/manualTableGames';
import {newGladiatorRound,gladiatorMove,stepGladiator} from '../../src/shared/arenaGladiator';
import {venueTogetherTrip} from '../locations';
import {cooperationDenial,pairScenes,completeTogether} from '../society';
test('foam arena meters, simultaneous commands, guard and recovery are bounded',()=>{
 const r=newGladiatorRound(),s={vlad:0,alina:0};
 assert.equal(gladiatorMove(r,'vlad',0,'bump'),false);
 assert.equal(gladiatorMove(r,'vlad',40,'bad'),false);
 assert.ok(gladiatorMove(r,'vlad',40,'bump'));assert.ok(gladiatorMove(r,'alina',40,'guard'));assert.equal(gladiatorMove(r,'vlad',40,'bump'),false);
 for(let i=40;i<=52;i++)stepGladiator(r,i,s);
 assert.equal(r.players.alina.balance,95);assert.equal(r.players.vlad.balance,97);
 assert.ok(gladiatorMove(r,'alina',60,'balance'));for(let i=53;i<=70;i++)stepGladiator(r,i,s);
 assert.equal(r.players.alina.balance,100);assert.ok(r.players.alina.stamina<=100);
});
test('gladiator best of five, round reset, old round rejection and one completed charge',()=>{
 const trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);const s=trip.state;
 const cmd={type:'together' as const,action:'venueGladiator',manual:true};
 assert.ok(cooperationDenial(s,'vlad',{...cmd,manual:false}));assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);
 const m=newGladiator(1,'vlad');assert.equal(completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m).ok,false);
 let falls=0;let previous=0;
 for(let i=0;i<2000&&!m.finished;i++){
  const r=m.arena;if(r.round!==previous){if(previous)assert.equal(tableAction(m,'vlad',{type:'table_gladiator',id:1,round:previous,move:'bump'}),false);previous=r.round;}
  if(!r.resetAt&&m.tick>=r.start&&m.tick<r.end){const p=r.players.vlad;if(p.stamina>=22&&p.ready<=m.tick&&!p.move){const c={type:'table_gladiator',id:1,round:r.round,move:'bump'};assert.ok(tableAction(m,'vlad',c));assert.equal(tableAction(m,'vlad',c),false);}}
  const was=r.resetAt;stepTable(m);if(!was&&r.resetAt){assert.deepEqual(r.fallen,['alina']);falls++;}
 }
 assert.ok(m.finished);assert.equal(falls,3);assert.deepEqual(m.score,{vlad:3,alina:0});
 const result=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m);assert.ok(result.ok,result.ok?'':result.reason);assert.equal(result.state.money,s.money-1000);assert.equal(result.state.ledger.length,s.ledger.length+1);assert.ok(validTableHistory(result.state.gladiatorHistory,'gladiator'));
});
test('five tied rounds terminate without unfair winner',()=>{const m=newGladiator(2,'alina');for(let i=0;i<2000&&!m.finished;i++)stepTable(m);assert.ok(m.finished);assert.equal(m.arena.round,5);assert.deepEqual(m.score,{vlad:0,alina:0});});

import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';
test('real two-player gladiator consent, arrival gating, matching result and one payment',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'arena-gladiator-105-')),files=openServerFiles(dir),trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);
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
 const v=await connect('vlad'),a=await connect('alina');v.send({type:'social_propose',action:'venueGladiator'});await v.take('error');
 v.send({type:'social_propose',action:'venueGladiator',manual:true});const offer=await a.take('social_pending');assert.equal(files.load().money,s.money);a.send({type:'social_reply',inviteId:offer.offer.id,choice:0});
 const x=await v.take('task_started',p=>p.role==='vlad'),y=await a.take('task_started',p=>p.role==='alina');
 v.send({type:'pair_arrival',taskId:x.taskId,group:x.arrivalGroup});await new Promise(r=>setTimeout(r,150));assert.ok(!v.inbox.some(p=>p.type==='table_state'));a.send({type:'pair_arrival',taskId:y.taskId,group:y.arrivalGroup});
 let m=(await v.take('table_state')).match;assert.deepEqual((await a.take('table_state')).match,m);assert.ok(m.game==='gladiator');
 const started=(await v.take('table_state',p=>p.match.game==='gladiator'&&p.match.tick>=p.match.arena.start)).match;assert.ok(started.game==='gladiator');const packet={type:'table_gladiator',id:started.id,round:1,move:'bump'};v.send(packet);a.send({...packet,move:'guard'});const both=(await v.take('table_state',p=>p.match.game==='gladiator'&&p.match.arena.players.vlad.move==='bump'&&p.match.arena.players.alina.move==='guard')).match;assert.ok(both.game==='gladiator');v.send(packet);await v.take('error');
 let latest=both.tick;for(;;){const q=(await v.take('table_state',p=>p.match.game==='gladiator'&&(p.match.finished||p.match.tick>latest),90000)).match;assert.ok(q.game==='gladiator');latest=q.tick;m=q;if(q.finished)break;const p=q.arena.players.vlad;if(!q.arena.resetAt&&q.tick>=q.arena.start&&q.tick<q.arena.end&&p.ready<=q.tick&&!p.move&&p.stamina>=22)v.send({type:'table_gladiator',id:q.id,round:q.arena.round,move:'bump'});}
 const other=(await a.take('table_state',p=>p.match.game==='gladiator'&&p.match.finished)).match;assert.deepEqual(m,other);assert.deepEqual(m.score,{vlad:3,alina:0});
 assert.ok(m.finished);await v.take('task_ended',p=>p.role==='vlad'&&p.outcome==='completed');await a.take('task_ended',p=>p.role==='alina'&&p.outcome==='completed');
 const end=files.load();assert.equal(end.money,s.money-1000);assert.equal(end.gladiatorHistory?.length,1);assert.ok(validTableHistory(end.gladiatorHistory,'gladiator'));
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});