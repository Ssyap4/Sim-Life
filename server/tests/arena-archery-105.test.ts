import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {newArchery,stepTable,tableAction,validTableHistory} from '../../src/shared/manualTableGames';
import {ARCHERY_ROUNDS,ARCHERY_FLIGHT_TICKS,ARCHERY_DRAW_TICKS,archeryCharge,archeryFlight,archeryPath,archeryTarget,archeryPoints} from '../../src/shared/arenaArchery';
import {venueTogetherTrip} from '../locations';
import {cooperationDenial,pairScenes,completeTogether} from '../society';
test('stylized archery flight follows endpoints, charge affects outcome and rings are bounded',()=>{
 assert.equal(archeryCharge(-1),0);assert.equal(archeryCharge(100),1);
 const a={x:-.6,y:.53},b={x:.2,y:.1},arc=.24;
 assert.deepEqual(archeryPath(a,b,arc,0),a);const end=archeryPath(a,b,arc,1);assert.ok(Math.abs(end.x-b.x)<1e-8&&Math.abs(end.y-b.y)<1e-8);
 assert.ok(archeryPath(a,b,arc,.5).y<(a.y+b.y)/2);
 assert.ok(archeryFlight(0,0,0,0,0).end.y>archeryFlight(0,0,1,0,0).end.y);
 for(let t=0;t<2000;t+=17){const p=archeryTarget(t,3);assert.ok(Math.abs(p.x)<.2&&Math.abs(p.y)<.15);assert.equal(archeryPoints(p.x,p.y,p),10);assert.equal(archeryPoints(p.x+.5,p.y,p),0);}
});
test('archery server gates draw, cancel and flight; records sixteen shots and charges on finish only',()=>{
 const trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);const s=trip.state;
 const cmd={type:'together' as const,action:'venueArchery',manual:true};
 assert.ok(cooperationDenial(s,'vlad',{...cmd,manual:false}));assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);assert.notDeepEqual(homes.vlad.route.path.at(-1),homes.alina.route.path.at(-1));
 const m=newArchery(4,'vlad'),draw={type:'table_draw',id:4,sequence:0},release={...draw,type:'table_throw',x:0,y:0};
 assert.equal(tableAction(m,'vlad',release),false);assert.equal(tableAction(m,'alina',draw),false);
 assert.ok(tableAction(m,'vlad',draw));assert.equal(tableAction(m,'vlad',draw),false);assert.ok(tableAction(m,'vlad',{...draw,type:'table_draw_cancel'}));assert.equal(m.drawAt,undefined);
 assert.equal(completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m).ok,false);
 while(!m.finished){
  m.tick=m.readyAt;const role=m.turn,packet={...draw,sequence:m.sequence};assert.ok(tableAction(m,role,packet));
  for(let i=0;i<ARCHERY_DRAW_TICKS;i++)stepTable(m);
  assert.equal(tableAction(m,role,{...release,sequence:m.sequence,x:NaN}),false);
  assert.ok(tableAction(m,role,{...release,sequence:m.sequence,x:role==='vlad'?0:1,y:0}));assert.equal(m.flight?.charge,1);const prev=m.score[role],seq=m.sequence;
  assert.equal(tableAction(m,role,{...release,sequence:m.sequence}),false);
  for(let i=0;i<ARCHERY_FLIGHT_TICKS-1;i++)stepTable(m);assert.equal(m.score[role],prev);assert.equal(m.sequence,seq);stepTable(m);assert.equal(m.sequence,seq+1);
 }
 assert.equal(m.shots.vlad.length,ARCHERY_ROUNDS);assert.equal(m.shots.alina.length,ARCHERY_ROUNDS);assert.ok(m.score.vlad>m.score.alina);
 const r=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m);assert.ok(r.ok,r.ok?'':r.reason);
 assert.equal(r.state.money,s.money-800);assert.equal(r.state.ledger.length,s.ledger.length+1);assert.equal(r.state.archeryHistory?.length,1);assert.ok(validTableHistory(r.state.archeryHistory,'archery'));assert.equal(r.state.galleryHistory?.length??0,0);
});

import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';
test('real two-player archery consent, arrival gating, matching result and one payment',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'arena-archery-105-')),files=openServerFiles(dir),trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);
 const s=trip.state;s.autonomy={vlad:'off',alina:'off'};files.save(s);
 const server=await startServer({port:0,dataDir:dir,testNoCodes:true,taskTimeScale:.04,requirePairArrival:true,lifeClock:{now:()=>0,tickMs:600000}});const sockets:WebSocket[]=[];
 async function connect(role:'vlad'|'alina'){
  const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);const inbox:ServerPacket[]=[];ws.on('message',m=>inbox.push(JSON.parse(m.toString())));
  const send=(o:object)=>ws.send(JSON.stringify(o));
  async function take<K extends ServerPacket['type']>(kind:K,predicate:(p:Extract<ServerPacket,{type:K}>)=>boolean=()=>true){
   const end=Date.now()+7000;while(Date.now()<end){const i=inbox.findIndex(p=>p.type===kind&&predicate(p as Extract<ServerPacket,{type:K}>));if(i>=0)return inbox.splice(i,1)[0] as Extract<ServerPacket,{type:K}>;await new Promise(r=>setTimeout(r,5));}throw Error('Missing '+kind+' '+JSON.stringify(inbox.filter(p=>p.type==='error')));}
  await once(ws,'open');send({type:'auth',role,code:'TEST-LOCAL-NO-CODES'});await take('ready');return {send,take,inbox};
 }
 try{
 const v=await connect('vlad'),a=await connect('alina');v.send({type:'social_propose',action:'venueArchery'});await v.take('error');
 v.send({type:'social_propose',action:'venueArchery',manual:true});const offer=await a.take('social_pending');assert.equal(files.load().money,s.money);a.send({type:'social_reply',inviteId:offer.offer.id,choice:0});
 const x=await v.take('task_started',p=>p.role==='vlad'),y=await a.take('task_started',p=>p.role==='alina');
 v.send({type:'pair_arrival',taskId:x.taskId,group:x.arrivalGroup});await new Promise(r=>setTimeout(r,150));assert.ok(!v.inbox.some(p=>p.type==='table_state'));a.send({type:'pair_arrival',taskId:y.taskId,group:y.arrivalGroup});
 let m=(await v.take('table_state')).match;assert.deepEqual((await a.take('table_state')).match,m);assert.ok(m.game==='archery');
 for(let i=0;i<16;i++){const client:typeof v=m.turn==='vlad'?v:a,base={id:m.id,sequence:m.sequence};client.send({...base,type:'table_draw'});const drew=(await client.take('table_state',p=>p.match.game==='archery'&&p.match.sequence===i&&p.match.drawAt!==undefined)).match;assert.ok(drew.game==='archery');client.send({...base,type:'table_throw',x:0,y:0});const launched=(await client.take('table_state',p=>p.match.game==='archery'&&p.match.sequence===i&&!!p.match.flight)).match;assert.ok(launched.game==='archery'&&launched.flight);if(i===0){client.send({...base,type:'table_throw',x:0,y:0});await client.take('error');}
 m=(await v.take('table_state',p=>p.match.sequence===i+1)).match;assert.deepEqual((await a.take('table_state',p=>p.match.sequence===i+1)).match,m);
 if(i<15)m=(await v.take('table_state',p=>p.match.sequence===i+1&&p.match.tick>=p.match.readyAt)).match;
 }
 assert.ok(m.finished);await v.take('task_ended',p=>p.role==='vlad'&&p.outcome==='completed');await a.take('task_ended',p=>p.role==='alina'&&p.outcome==='completed');
 const end=files.load();assert.equal(end.money,s.money-800);assert.equal(end.archeryHistory?.length,1);assert.ok(validTableHistory(end.archeryHistory,'archery'));
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});