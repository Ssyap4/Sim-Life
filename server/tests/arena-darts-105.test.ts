import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type ServerPacket} from '../../src/shared/protocol';
import {venueTogetherTrip} from '../locations';
import {cooperationDenial,pairScenes,completeTogether} from '../society';
import {ARENA_DARTS_ITEM,DART_IDEAL_POWER,dartWobble,newDarts,tableAction,validTableHistory} from '../../src/shared/manualTableGames';
import {VENUE_GAMES} from '../../src/shared/venue';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
const cmd={type:'together' as const,action:'venueDarts',manual:true};
test('arena darts power is validated and controls impact; old home darts remains compatible',()=>{
 const m=newDarts(1,'vlad',ARENA_DARTS_ITEM),w=dartWobble(0,0),c={type:'table_throw',id:1,sequence:0,x:-w.x,y:-w.y};
 for(const power of [undefined,NaN,Infinity,-.1,1.1])assert.equal(tableAction(m,'vlad',{...c,power}),false);
 assert.equal(tableAction(m,'alina',{...c,power:.65}),false);assert.equal(tableAction(m,'vlad',{...c,power:DART_IDEAL_POWER}),true);
 assert.equal(m.hits[0].points,50);assert.equal(m.hits[0].y,0);assert.equal(tableAction(m,'vlad',{...c,power:.65}),false);
 const weak=newDarts(2,'vlad',ARENA_DARTS_ITEM);assert.ok(tableAction(weak,'vlad',{...c,id:2,power:0}));assert.ok(weak.hits[0].y>.4);assert.notEqual(weak.hits[0].points,50);
 const home=newDarts(1,'vlad','1');assert.ok(tableAction(home,'vlad',c));assert.equal(home.score.vlad,50);
});
test('arena darts is manual only, separate from home, charged once after completion',()=>{
 const trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);const s=trip.state;
 assert.ok(cooperationDenial(s,'vlad',{...cmd,manual:false}));assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);assert.notDeepEqual(homes.vlad.route.path.at(-1),homes.alina.route.path.at(-1));
 const m=newDarts(1,'vlad',ARENA_DARTS_ITEM);assert.equal(completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m).ok,false);
 while(!m.finished){m.tick=m.readyAt;const w=dartWobble(m.tick,m.sequence);assert.ok(tableAction(m,m.turn,{type:'table_throw',id:m.id,sequence:m.sequence,x:-w.x,y:-w.y,power:DART_IDEAL_POWER}));}
 const r=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes,true,undefined,undefined,undefined,m);assert.ok(r.ok,r.ok?'':r.reason);assert.equal(r.state.money,s.money-VENUE_GAMES.venueDarts.price);assert.equal(r.state.ledger.length,s.ledger.length+1);assert.deepEqual(r.state.dartsHistory?.map(h=>[h.vlad,h.alina,h.source]),[[750,750,'arena']]);assert.ok(validTableHistory(r.state.dartsHistory,'darts'));
});
test('real two-player arena darts consent, arrival gating, matching result and one payment',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'arena-darts-105-')),files=openServerFiles(dir),trip=venueTogetherTrip(initialState(),'vlad');assert.ok(trip.ok);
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
 const v=await connect('vlad'),a=await connect('alina');v.send({type:'social_propose',action:'venueDarts'});await v.take('error');
 v.send({type:'social_propose',action:'venueDarts',manual:true});const offer=await a.take('social_pending');assert.equal(files.load().money,s.money);a.send({type:'social_reply',inviteId:offer.offer.id,choice:0});
 const x=await v.take('task_started',p=>p.role==='vlad'),y=await a.take('task_started',p=>p.role==='alina');
 v.send({type:'pair_arrival',taskId:x.taskId,group:x.arrivalGroup});await new Promise(r=>setTimeout(r,150));assert.ok(!v.inbox.some(p=>p.type==='table_state'));a.send({type:'pair_arrival',taskId:y.taskId,group:y.arrivalGroup});
 let m=(await v.take('table_state')).match;assert.deepEqual((await a.take('table_state')).match,m);assert.ok(m.game==='darts'&&m.item===ARENA_DARTS_ITEM);
 for(let i=0;i<30;i++){const c={type:'table_throw',id:m.id,sequence:m.sequence,x:0,y:0,power:.65};(m.turn==='vlad'?v:a).send(c);
 const p=await v.take('table_state',p=>p.match.sequence===i+1);m=p.match;assert.deepEqual((await a.take('table_state',p=>p.match.sequence===i+1)).match,m);
 if(i===0){v.send(c);await v.take('error');}
 if(i<29)m=(await v.take('table_state',p=>p.match.sequence===i+1&&p.match.tick>=p.match.readyAt)).match;
 }
 assert.ok(m.finished);await v.take('task_ended',p=>p.role==='vlad'&&p.outcome==='completed');await a.take('task_ended',p=>p.role==='alina'&&p.outcome==='completed');
 const end=files.load();assert.equal(end.money,s.money-500);assert.equal(end.dartsHistory?.length,1);assert.equal(end.dartsHistory?.[0].source,'arena');
 }finally{sockets.forEach(ws=>ws.terminate());await server.close();rmSync(dir,{recursive:true,force:true});}
});