import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {newGallery,tableAction,validTableHistory} from '../../src/shared/manualTableGames';
import {galleryTargets,galleryContact,GALLERY_ROUNDS} from '../../src/shared/arenaGallery';
import {venueTogetherTrip} from '../locations';
import {cooperationDenial,pairScenes,completeTogether} from '../society';
test('gallery targets move within arcade screen; bonuses and decoys are bounded',()=>{
 for(let t=0;t<2400;t+=17){const p=galleryTargets(t,0);for(const q of p){assert.ok(Math.abs(q.x)+q.r<=1);assert.ok(Math.abs(q.y)+q.r<=1);}for(let i=0;i<p.length;i++){assert.equal(galleryContact(p[i].x,p[i].y,t,0).target,i);for(let j=i+1;j<p.length;j++)assert.ok(Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y)>p[i].r+p[j].r);}const g=p[0];assert.equal(galleryContact(g.x,g.y,t,0).points,20);}
 assert.notDeepEqual(galleryTargets(0,0),galleryTargets(20,0));
 const p=galleryTargets(0,0);assert.equal(galleryContact(p[3].x,p[3].y,0,0).points,0);
});
test('gallery validates turn, input and cooldown; records equal attempts and one charge',()=>{
 const trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);const s=trip.state;
 const cmd={type:'together' as const,action:'venueGallery',manual:true};
 assert.ok(cooperationDenial(s,'vlad',{...cmd,manual:false}));assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);
 const m=newGallery(4,'vlad');
 assert.equal(completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m).ok,false);
 const c={type:'table_throw',id:4,sequence:0,x:0,y:0};
 assert.equal(tableAction(m,'alina',c),false);assert.equal(tableAction(m,'vlad',{...c,x:Infinity}),false);
 while(!m.finished){m.tick=m.readyAt;const p=galleryTargets(m.tick,m.sequence)[m.turn==='vlad'?0:3];const packet={...c,sequence:m.sequence,x:p.x,y:p.y};const role=m.turn;assert.ok(tableAction(m,role,packet));assert.equal(tableAction(m,role,packet),false);}
 assert.equal(m.shots.vlad.length,GALLERY_ROUNDS);assert.equal(m.shots.alina.length,GALLERY_ROUNDS);assert.ok(m.score.vlad>m.score.alina);
 const r=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m);assert.ok(r.ok,r.ok?'':r.reason);
 assert.equal(r.state.money,s.money-700);assert.equal(r.state.ledger.length,s.ledger.length+1);assert.equal(r.state.galleryHistory?.length,1);assert.ok(validTableHistory(r.state.galleryHistory,'gallery'));assert.equal(r.state.dartsHistory?.length??0,0);
});

import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {ServerPacket} from '../../src/shared/protocol';
test('real two-player gallery consent, arrival gating, matching result and one payment',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'arena-gallery-105-')),files=openServerFiles(dir),trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);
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
 const v=await connect('vlad'),a=await connect('alina');v.send({type:'social_propose',action:'venueGallery'});await v.take('error');
 v.send({type:'social_propose',action:'venueGallery',manual:true});const offer=await a.take('social_pending');assert.equal(files.load().money,s.money);a.send({type:'social_reply',inviteId:offer.offer.id,choice:0});
 const x=await v.take('task_started',p=>p.role==='vlad'),y=await a.take('task_started',p=>p.role==='alina');
 v.send({type:'pair_arrival',taskId:x.taskId,group:x.arrivalGroup});await new Promise(r=>setTimeout(r,150));assert.ok(!v.inbox.some(p=>p.type==='table_state'));a.send({type:'pair_arrival',taskId:y.taskId,group:y.arrivalGroup});
 let m=(await v.take('table_state')).match;assert.deepEqual((await a.take('table_state')).match,m);assert.ok(m.game==='gallery');
 for(let i=0;i<24;i++){const c={type:'table_throw',id:m.id,sequence:m.sequence,x:0,y:0,};(m.turn==='vlad'?v:a).send(c);
 const p=await v.take('table_state',p=>p.match.sequence===i+1);m=p.match;assert.deepEqual((await a.take('table_state',p=>p.match.sequence===i+1)).match,m);
 if(i===0){v.send(c);await v.take('error');}
 if(i<23)m=(await v.take('table_state',p=>p.match.sequence===i+1&&p.match.tick>=p.match.readyAt)).match;
 }
 assert.ok(m.finished);await v.take('task_ended',p=>p.role==='vlad'&&p.outcome==='completed');await a.take('task_ended',p=>p.role==='alina'&&p.outcome==='completed');
 const end=files.load();assert.equal(end.money,s.money-700);assert.equal(end.galleryHistory?.length,1);assert.ok(validTableHistory(end.galleryHistory,'gallery'));
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});