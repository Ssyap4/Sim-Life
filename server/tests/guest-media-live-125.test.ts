import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialState,type ServerPacket} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {homeSeat,HOME_PLACEMENTS} from '../../src/shared/home';
import {applyGuestVisit,advanceGuestVisits} from '../../src/shared/guestVisits125';
import {applyServiceCommand} from '../services';
import {applyFurnishing} from '../furnishing';
import {openServerFiles} from '../storage';
import {startServer} from '../server';

test('live guest movie and console sessions start and finish on an authenticated socket',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-media-live-')),files=openServerFiles(dir);
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const paid=applyServiceCommand(s,'alina',{type:'service_connect',service:'netflix'});assert.ok(paid.ok);s=paid.state;
 const cid=s.furnishing.nextId++;s.furnishing.stored.push({id:cid,sku:'console-ps5',finish:'ivory'});
 const placed=applyFurnishing(s,'alina',{type:'furniture_place',id:cid,x:HOME_PLACEMENTS.tv.x-.60,z:HOME_PLACEMENTS.tv.z+.04,rotation:0},0);assert.ok(placed.ok);s=placed.state;s.consoleLibrary=['ufc6','itTakesTwo'];
 const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:'alisa'});assert.ok(r.ok);s=r.state;s.clock=clockAt(s.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(s,['alina']);
 const m=applyGuestVisit(s,'alina',{type:'guest_move',contact:'alisa',station:'sofa'},true);assert.ok(m.ok);s=m.state;s.clock=clockAt(s.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(s,['alina']);
 Object.assign(s.characters.alina,homeSeat('sofa','alina').approach,{pose:'idle'});const cat=s.pets.simba;cat.routine={kind:'sleep',target:0,startedAt:gameMinutes(s.clock),until:gameMinutes(s.clock)+120,route:{from:{...cat.position},path:[]}};files.save(s);
 let now=0;const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03,lifeClock:{now:()=>now,tickMs:100},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync'),q:ServerPacket[]=[];ws.on('message',m=>q.push(JSON.parse(m.toString())));
 const send=(v:object)=>ws.send(JSON.stringify(v));
 async function take<T extends ServerPacket['type']>(type:T,cond:(p:Extract<ServerPacket,{type:T}>)=>boolean=()=>true){
  const end=Date.now()+15000;while(Date.now()<end){const i=q.findIndex(p=>p.type===type&&cond(p as Extract<ServerPacket,{type:T}>));if(i>=0)return q.splice(i,1)[0] as Extract<ServerPacket,{type:T}>;
   const err=q.find(p=>p.type==='error');if(err)throw Error(JSON.stringify(err));await new Promise(r=>setTimeout(r,20));}
  throw Error('Missing '+type+' '+JSON.stringify(q.slice(-6).map(p=>p.type==='snapshot'?{type:p.type}:p)));
 }
 try{
  await once(ws,'open');send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
  for(const command of [{type:'movie',genre:'comedy'},{type:'console_play',game:'ufc6',guest:'alisa'},{type:'console_play',game:'itTakesTwo',guest:'alisa'}]){
   send(command);const started=await take('task_started',p=>p.role==='alina');
   await take('task_active',p=>p.taskId===started.taskId);
   if(command.game==='ufc6')assert.equal(started.home?.consoleMatch?.blueLabel,'ALISA');
   now+=2000;await take('snapshot',p=>p.state.guestVisits?.items[0].media?.taskId===started.taskId);
   const completed=await take('task_ended',p=>p.taskId===started.taskId);assert.equal(completed.outcome,'completed',completed.message);
  }
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});
