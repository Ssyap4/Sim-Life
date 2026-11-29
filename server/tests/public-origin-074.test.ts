import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync,rmSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:http';
import WebSocket from 'ws';
import {startServer} from '../server';
import {openServerFiles} from '../storage';
import {initialState} from '../../src/shared/protocol';

const origin='https://home.example';
test('074 public mode rejects unsafe origins, public upstream and passwordless mode before touching saves',async()=>{
 const root=mkdtempSync(join(tmpdir(),'sim074-invalid-'));
 const dataDir=join(root,'not-created');
 try{
  for(const publicOrigin of ['http://home.example','https://user@home.example','https://home.example/path','https://home.example/?x=1','https://home.example/#x','https://HOME.EXAMPLE','null','']){
   await assert.rejects(startServer({port:0,host:'127.0.0.1',dataDir,publicOrigin}),/origin/i);
  }
  await assert.rejects(startServer({port:0,host:'0.0.0.0',dataDir,publicOrigin:origin}),/loopback/);
  await assert.rejects(startServer({port:0,host:'127.0.0.1',dataDir,publicOrigin:origin,testNoCodes:true}),/real access codes/);
  assert.equal(existsSync(dataDir),false);
 }finally{rmSync(root,{recursive:true,force:true});}
});

function status(port:number,host:string,path='/health'):Promise<number>{
 return new Promise((resolve,reject)=>{
  const req=request({hostname:'127.0.0.1',port,path,headers:{Host:host}},res=>{res.resume();resolve(res.statusCode??0);});
  req.on('error',reject);req.setTimeout(3000,()=>req.destroy(new Error('HTTP timeout')));req.end();
 });
}
async function rejected(port:number,host:string,origin?:string){
 const socket=new WebSocket('ws://127.0.0.1:'+port+'/sync',{headers:{Host:host},origin,handshakeTimeout:3000});
 try{await assert.rejects(once(socket,'open'));}finally{socket.terminate();}
}
async function auth(socket:WebSocket,role:'vlad'|'alina',code:string){
 const result=once(socket,'message');socket.send(JSON.stringify({type:'auth',role,code}));
 const [raw]=await result;return JSON.parse(raw.toString());
}
test('074 loopback public upstream accepts only configured Host and HTTPS Origin, then real household auth',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim074-origin-'));
 const state=initialState();state.money=100000;openServerFiles(dir).save(state);
 let running:Awaited<ReturnType<typeof startServer>>|undefined;
 let vlad:WebSocket|undefined,alina:WebSocket|undefined;
 try{
  running=await startServer({port:0,host:'127.0.0.1',dataDir:dir,publicOrigin:origin});
  const port=running.port;
  assert.equal(await status(port,'home.example'),200);
  assert.equal(await status(port,'localhost'),421);
  assert.equal(await status(port,'other.example'),421);
  assert.equal(await status(port,'home.example','/access.json'),404);
  await rejected(port,'other.example',origin);
  await rejected(port,'home.example');
  await rejected(port,'home.example','null');
  await rejected(port,'home.example','http://home.example');
  await rejected(port,'home.example','https://home.example.evil.test');
  const keys=JSON.parse(readFileSync(join(dir,'access.json'),'utf8'));
  const opts={headers:{Host:'home.example'},origin,handshakeTimeout:3000};
  vlad=new WebSocket('ws://127.0.0.1:'+port+'/sync',opts);await once(vlad,'open');
  assert.equal((await auth(vlad,'vlad','TEST-LOCAL-NO-CODES')).type,'error');
  const first=await auth(vlad,'vlad',keys.vlad);assert.equal(first.type,'ready');assert.equal(first.state.money,100000);
  alina=new WebSocket('ws://127.0.0.1:'+port+'/sync',opts);await once(alina,'open');
  const second=await auth(alina,'alina',keys.alina);assert.equal(second.type,'ready');
  assert.deepEqual(second.online.sort(),['alina','vlad']);
 }finally{vlad?.close();alina?.close();await running?.close();rmSync(dir,{recursive:true,force:true});}
});
