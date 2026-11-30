import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,existsSync,readFileSync,rmSync,mkdirSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import WebSocket from 'ws';
import {DiagnosticStore} from '../diagnostics';
import {validDiagnosticBatch,type DiagnosticBatch} from '../../src/shared/diagnostics';
import {DiagnosticSession} from '../../src/core/diagnostics';
import {startServer} from '../server';
const batch:DiagnosticBatch={type:'diagnostic_batch',session:123,seq:0,events:[[1200,'gap',25000,190,150000,1]]};
const delay=(ms:number)=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn:()=>boolean){for(let i=0;i<200;i++){if(fn())return;await delay(10);}throw Error('Timed out waiting for diagnostics');}
test('strict bounded telemetry contains only fixed categories and numeric fields',()=>{
 assert.ok(validDiagnosticBatch(batch));
 assert.ok(validDiagnosticBatch({...batch,events:[[1234,'pickStage',543,4,270,8],[4234,'homeLight',4,80,540000,3],[4500,'gpuFrame',12000,4,3,540000],[4501,'gpuProbe',1,0,0,0],[4502,'lightingMode',2,0,0,0]]}));
 for(const bad of [{...batch,events:[]},{...batch,events:Array(49).fill(batch.events[0])},{...batch,events:[[1,'password',0,0,0,0]]},{...batch,events:[[1,'gap','private',0,0,0]]},{...batch,events:[[1,'gap',Infinity,0,0,0]]},{...batch,events:[[1,'gap',0,0,0,0,'extra']]},{...batch,seq:-1}])assert.equal(validDiagnosticBatch(bad),false);
});
test('local per-role files rotate, discard extra data, and throttle writes',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'diag-store-077-')),folder=join(dir,'device-diagnostics');
 try{
  mkdirSync(folder);writeFileSync(join(folder,'vlad.jsonl'),'x'.repeat(256*1024-10));
  const store=new DiagnosticStore(dir);
  let written=false;assert.ok(store.accept('vlad',{...batch,role:'alina',text:'private payload'},10000,()=>{written=true;}));
  assert.equal(store.accept('vlad',batch,10001),false);
  assert.ok(store.accept('alina',batch,10000));
  const v=join(folder,'vlad.jsonl'),a=join(folder,'alina.jsonl'),old=join(folder,'vlad.previous.jsonl');
  await waitFor(()=>written&&existsSync(old)&&existsSync(v)&&existsSync(a)&&statSync(v).size>0&&statSync(a).size>0);
  const row=JSON.parse(readFileSync(v,'utf8'));assert.equal(row.role,'vlad');assert.equal(row.text,undefined);
  assert.deepEqual(row.events,batch.events);assert.equal(JSON.parse(readFileSync(a,'utf8')).role,'alina');
  let acked=false;assert.ok(store.accept('vlad',batch,13000,()=>{acked=true;}));assert.ok(acked);assert.equal(readFileSync(v,'utf8').trim().split('\n').length,1);assert.ok(statSync(old).size<=256*1024);assert.ok(statSync(v).size<4096);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('client is opt-in, preserves 25-second stalls, bounds batches, stops collecting',()=>{
 const g=globalThis as any;
 const saved={window:g.window,document:g.document,location:g.location,history:g.history};
 const sent:DiagnosticBatch[]=[];
 let hidden=false,removed=false,cleared=false,url='https://localhost/?diagnostics=1';
 g.window={devicePixelRatio:2,innerWidth:390,innerHeight:844,setInterval:()=>1,clearInterval:()=>{cleared=true;}};
 g.document={get hidden(){return hidden;},createElement:()=>({remove:()=>{removed=true;}}),body:{append:()=>{}}};
 g.location={href:url};g.history={replaceState:(_a:unknown,_b:unknown,u:string)=>{url=u;}};
 try{
  const c=new DiagnosticSession();c.configure(b=>{sent.push(b);return true;});
  c.event('error');c.frame(0,200,100000,'home');assert.equal(c.flush(),false);
  c.setEnabled(true);c.event('glProbe',15,15);c.frame(1000,200,100000,'home');c.frame(26000,200,100000,'home');
  for(let i=0;i<100;i++)c.event('action');
  assert.ok(c.flush());assert.ok(sent[0].events.some(e=>e[1]==='gap'&&e[2]===25000));assert.ok(sent[0].events.some(e=>e[1]==='glProbe'));assert.ok(validDiagnosticBatch(sent[0]));assert.ok(c.flush());assert.deepEqual(sent[1],sent[0]);c.ack(sent[0].session,sent[0].seq);
  hidden=true;c.visibilityChanged();c.frame(30000,200,100000,'home');hidden=false;c.visibilityChanged();c.frame(100000,200,100000,'home');c.frame(100016,200,100000,'home');
  c.frame(100500,20,10000,'car-ride');assert.ok(c.flush());
  assert.ok(sent.at(-1)!.events.some(e=>e[1]==='gap'&&e[2]===484));
  c.ack(sent.at(-1)!.session,sent.at(-1)!.seq);
  c.setEnabled(false);assert.ok(removed&&cleared);assert.equal(new URL(url).searchParams.has('diagnostics'),false);
  const count=sent.length;c.event('gap',30000);assert.equal(c.flush(),false);assert.equal(sent.length,count);
  assert.deepEqual(sent.slice(2).flatMap(b=>b.events.filter(e=>e[1]==='gap').map(e=>e[2])),[484]);
 }finally{Object.assign(g,saved);}
});
test('only authenticated live role can write diagnostics; no HTTP access to reports',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'diag-auth-077-'));
 const server=await startServer({host:'127.0.0.1',port:0,dataDir:dir,testNoCodes:true,previewStartMoney:100000,lifeClock:{now:()=>0,tickMs:600000}});
 const socket=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
 try{
  await once(socket,'open');socket.send(JSON.stringify(batch));await delay(80);
  const folder=join(dir,'device-diagnostics');assert.equal(existsSync(folder),false);
  const ready=new Promise<void>((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Missing ready')),2000);socket.on('message',raw=>{if(JSON.parse(raw.toString()).type==='ready'){clearTimeout(timeout);resolve();}});});
  socket.send(JSON.stringify({type:'auth',role:'vlad',code:'TEST-LOCAL-NO-CODES'}));await ready;
  const acks:unknown[]=[];socket.on('message',raw=>{const p=JSON.parse(raw.toString());if(p.type==='diagnostic_ack')acks.push(p);});
  socket.send(JSON.stringify({...batch,role:'alina',secret:'must-not-write'}));
  await waitFor(()=>acks.length===1);assert.deepEqual(acks[0],{type:'diagnostic_ack',session:123,seq:0});
  socket.send(JSON.stringify(batch));await waitFor(()=>acks.length===2);
  const v=join(folder,'vlad.jsonl');await waitFor(()=>existsSync(v)&&statSync(v).size>0);
  assert.equal(existsSync(join(folder,'alina.jsonl')),false);
  const row=JSON.parse(readFileSync(v,'utf8'));assert.equal(row.role,'vlad');assert.equal(row.secret,undefined);
  const response=await fetch('http://127.0.0.1:'+server.port+'/device-diagnostics/vlad.jsonl');
  assert.notEqual(await response.text(),readFileSync(v,'utf8'));
 }finally{socket.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});
