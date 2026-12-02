import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket,{type RawData} from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import type {CharacterId,ServerPacket} from '../../src/shared/protocol';
import { addReadyFood } from '../../src/shared/readyFood';
import {RECIPES} from '../../src/shared/food';

function next(ws:WebSocket,match:(p:ServerPacket)=>boolean,timeoutMs=7500):Promise<ServerPacket>{
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{ws.off('message',handle);reject(new Error('Furniture use network timeout'));},timeoutMs);
    function handle(raw:RawData){
      const p=JSON.parse(raw.toString()) as ServerPacket;
      if(!match(p))return;
      clearTimeout(timer);ws.off('message',handle);resolve(p);
    }
    ws.on('message',handle);
  });
}
async function joinServer(port:number,role:CharacterId,code:string){
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/sync');
 await once(ws,'open');
 const ready=next(ws,p=>p.type==='ready'||p.type==='error');
 ws.send(JSON.stringify({type:'auth',role,code}));
 assert.equal((await ready).type,'ready');
 return ws;
}
test('two-player sofa use has a real route/reward and selling it cancels only its active user',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-life-sofa-use-'));
 const files=openServerFiles(dir);
 const s=files.load();
 s.furnishing.soldFixtures=['sofa'];
 s.furnishing.placed=[{id:1,sku:'sofa-luna',finish:'sage',x:-2.36,z:2.02,rotation:0}];
 s.furnishing.nextId=2;
 s.characters.vlad.energy=35;
 files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.04});
 const sockets:WebSocket[]=[];
 try{
  const v=await joinServer(server.port,'vlad',files.access.vlad);
  const a=await joinServer(server.port,'alina',files.access.alina);
  sockets.push(v,a);
  const start=next(v,p=>p.type==='task_started'&&p.command.type==='furniture_use');
  const arrived=next(v,p=>p.type==='task_active'&&p.role==='vlad');
  v.send(JSON.stringify({type:'furniture_use',furnitureId:1,action:'sofaRest'}));
  const packet=await start;
  assert.equal(packet.type,'task_started');
  assert.equal(packet.home?.station,'furniture');
  assert.equal(packet.home?.furnitureId,1);
  assert.equal(packet.home?.furnitureSeat,true);
  await arrived;
  await new Promise(resolve=>setTimeout(resolve,packet.durationMs+100));
  const finished=next(v,p=>p.type==='task_ended'&&p.outcome==='completed');
  v.send(JSON.stringify({type:'social_finish',taskId:packet.taskId}));
  assert.equal((await finished).type,'task_ended');
  const saved=files.load();
  assert.ok(saved.characters.vlad.energy>35);
  assert.equal(saved.furnishing.placed.length,1);
  const invalid=next(v,p=>p.type==='error');
  v.send(JSON.stringify({type:'furniture_use',furnitureId:500,action:'sofaRest'}));
  assert.match((await invalid as Extract<ServerPacket,{type:'error'}>).reason,/мебель|предмет/i);
  const again=next(v,p=>p.type==='task_started'&&p.command.type==='furniture_use');
  v.send(JSON.stringify({type:'furniture_use',furnitureId:1,action:'sofaRest'}));
  const activeTask=await again;assert.equal(activeTask.type,'task_started');
  const cancelled=next(v,p=>p.type==='task_ended'&&p.taskId===activeTask.taskId&&p.outcome==='cancelled');
  const sold=next(a,p=>p.type==='snapshot'&&p.state.furnishing.placed.length===0);
  a.send(JSON.stringify({type:'furniture_sell',id:1}));
  assert.equal((await sold).type,'snapshot');await cancelled;
  assert.ok(files.load().characters.vlad.energy<saved.characters.vlad.energy+1);
  assert.equal(files.load().furnishing.placed.length,0);
 }finally{
  for(const ws of sockets)ws.terminate();
  await server.close();
  rmSync(dir,{recursive:true,force:true});
 }
});
test('two players see bought-table eating rather than invisible old dining table',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-life-table-use-'));
 const files=openServerFiles(dir);
 const s=files.load();
 s.furnishing.soldFixtures=['table'];
 s.furnishing.placed=[{id:1,sku:'table-family',finish:'sage',x:2.39,z:-2.22,rotation:0}];
 s.furnishing.nextId=2;
 const meal=Object.keys(RECIPES)[0] as keyof typeof RECIPES;
 s.meals[meal]=2;addReadyFood(s,'meal',meal,2,'table');s.characters.vlad.hunger=30;
 files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.03});
 const sockets:WebSocket[]=[];
 try{
  const v=await joinServer(server.port,'vlad',files.access.vlad);
  const a=await joinServer(server.port,'alina',files.access.alina);
  sockets.push(v,a);
  const started=next(a,p=>p.type==='task_started'&&p.command.type==='eat');
  v.send(JSON.stringify({type:'eat',recipe:meal,furnitureId:1}));
  const task=await started;
  assert.equal(task.type,'task_started');
  assert.equal(task.command.type,'eat');
  assert.equal(task.command.type==='eat'?task.command.furnitureId:undefined,1);
  const complete=next(a,p=>p.type==='task_ended'&&p.outcome==='completed');
  assert.equal((await complete).type,'task_ended');
  const state=files.load();
  assert.equal(state.meals[meal],1);
  assert.ok(state.characters.vlad.hunger>30);
  assert.equal(state.characters.vlad.pose,'idle',
    'without an installed chair, eating at bought table remains standing');
  assert.ok(Math.hypot(state.characters.vlad.x-2.39,state.characters.vlad.z+2.22)>.5,
    'must record real approach instead of placing the diner inside the table');
  const invalid=next(v,p=>p.type==='error');
  v.send(JSON.stringify({type:'eat',recipe:meal,furnitureId:1000}));
  assert.match((await invalid as Extract<ServerPacket,{type:'error'}>).reason,/стол/i);
 }finally{
  for(const ws of sockets)ws.terminate();
  await server.close();
  rmSync(dir,{recursive:true,force:true});
 }
});

test('network invitation preserves selected furniture for both players',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-life-selected-sofa-')),files=openServerFiles(dir);
 const s=files.load();s.money=100000;s.furnishing.soldFixtures=['sofa'];s.furnishing.placed=[{id:37,sku:'sofa-luna',finish:'sage',x:-2.36,z:2.02,rotation:0}];s.furnishing.nextId=38;
 files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.04});
 const sockets:WebSocket[]=[];
 try{
  const v=await joinServer(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await joinServer(server.port,'alina',files.access.alina);sockets.push(a);
  const offer=next(a,p=>p.type==='social_pending');
  v.send(JSON.stringify({type:'social_propose',action:'sofaHug',furnitureId:37}));
  const pending=await offer;assert.equal(pending.type,'social_pending');assert.match(pending.offer.title,/Луна/);
  const started=Promise.all(['vlad','alina'].map(role=>next(v,p=>p.type==='task_started'&&p.role===role&&p.command.type==='together')));
  a.send(JSON.stringify({type:'social_reply',inviteId:pending.offer.id,choice:0}));
  const packets=await started;
  for(const p of packets){assert.equal(p.type,'task_started');assert.equal(p.command.type,'together');assert.equal(p.command.furnitureId,37);assert.equal(p.home?.furnitureId,37);}
  const [first,second]=packets;assert.equal(first.type,'task_started');assert.equal(second.type,'task_started');assert.notDeepEqual(first.home?.furniturePose,second.home?.furniturePose);
 }finally{for(const socket of sockets)socket.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('bought chair is reserved by the actual diner, and sale interrupts the exact action',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-life-chair-binding-')),files=openServerFiles(dir);
 const s=files.load();s.furnishing.soldFixtures=['table','officeChair'];
 s.furnishing.placed=[{id:1,sku:'table-haven',finish:'sage',x:2.39,z:-2.22,rotation:0},{id:2,sku:'chair-mellow',finish:'sage',x:2.39,z:-.91,rotation:2}];s.furnishing.nextId=3;s.characters.vlad.energy=40;files.save(s);
 const server=await startServer({port:0,dataDir:dir,taskTimeScale:.04,requireSoloArrival:true});
 const sockets:WebSocket[]=[];
 try{
  const v=await joinServer(server.port,'vlad',files.access.vlad);sockets.push(v);
  const a=await joinServer(server.port,'alina',files.access.alina);sockets.push(a);
  const study=next(v,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='study');
  v.send(JSON.stringify({type:'study',material:'book:logic:0'}));
  const book=await study;assert.equal(book.type,'task_started');assert.equal(book.home?.furnitureId,1);assert.equal(book.home?.chairId,2);assert.ok(book.home?.furnitureSeat);
  const endStudy=next(v,p=>p.type==='task_ended'&&p.taskId===book.taskId);
  v.send(JSON.stringify({type:'cancel_task',taskId:book.taskId}));await endStudy;
  const reading=next(v,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='read_book');
  v.send(JSON.stringify({type:'read_book',book:'prince',seat:'officeChair'}));
  const read=await reading;assert.equal(read.type,'task_started');assert.equal(read.home?.furnitureId,2);
  const endReading=next(v,p=>p.type==='task_ended'&&p.taskId===read.taskId);
  v.send(JSON.stringify({type:'cancel_task',taskId:read.taskId}));await endReading;
  const started=next(v,p=>p.type==='task_started'&&p.role==='vlad'&&p.command.type==='furniture_use');
  v.send(JSON.stringify({type:'furniture_use',furnitureId:1,action:'tableRest'}));
  const task=await started;assert.equal(task.type,'task_started');assert.equal(task.home?.chairId,2);
  const denied=next(a,p=>p.type==='error');
  a.send(JSON.stringify({type:'furniture_use',furnitureId:2,action:'officeChairSit'}));
  assert.match((await denied as Extract<ServerPacket,{type:'error'}>).reason,/занят/);
  const cancelled=next(v,p=>p.type==='task_ended'&&p.taskId===task.taskId&&p.outcome==='cancelled');
  const sold=next(a,p=>p.type==='snapshot'&&!p.state.furnishing.placed.some(i=>i.id===2));
  a.send(JSON.stringify({type:'furniture_sell',id:2}));await cancelled;await sold;
  const noChair=next(v,p=>p.type==='error');v.send(JSON.stringify({type:'furniture_use',furnitureId:1,action:'tableRest'}));
  assert.match((await noChair as Extract<ServerPacket,{type:'error'}>).reason,/стул/);
  assert.ok(files.load().characters.vlad.energy<=40);
 }finally{for(const socket of sockets)socket.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});
