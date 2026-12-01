import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:http';
import WebSocket from 'ws';
import {startServer} from '../server';
import {initialState} from '../../src/shared/protocol';
import {openServerFiles} from '../storage';

test('074 private admission protects resources, binds cookie to role, persists and revokes across restart',async()=>{
 const root=mkdtempSync(join(tmpdir(),'sim074-admission-')),data=join(root,'data'),dist=join(root,'dist'),origin='https://home.example';
 mkdirSync(dist);writeFileSync(join(dist,'index.html'),'private gameplay');writeFileSync(join(dist,'test.mp3'),'synthetic bytes');writeFileSync(join(dist,'entry-garden.webp'),'synthetic artwork');writeFileSync(join(dist,'entry-garden.svg'),'<svg xmlns="http://www.w3.org/2000/svg"/>');
 mkdirSync(join(dist,'assets'));writeFileSync(join(dist,'assets','main-AbCd1234.js'),'private script');writeFileSync(join(dist,'assets','main-AbCd1234.js.br'),'synthetic sidecar');
 const seed=initialState();seed.money=100000;openServerFiles(data).save(seed);
 const keys=JSON.parse(readFileSync(join(data,'access.json'),'utf8'));
 let running:Awaited<ReturnType<typeof startServer>>|undefined,socket:WebSocket|undefined;
 const start=()=>startServer({port:0,host:'127.0.0.1',dataDir:data,distDir:dist,publicOrigin:origin,publicAdmission:true});
 try{
  await assert.rejects(startServer({port:0,host:'127.0.0.1',dataDir:data,publicAdmission:true}),/HTTPS origin/);
  running=await start();
  function http(path:string,options:{method?:string;cookie?:string;origin?:string;body?:string}={}):Promise<{status:number;body:string;cookie:string[]}>{
   return new Promise((resolve,reject)=>{
    const req=request({hostname:'127.0.0.1',port:running!.port,path,method:options.method??'GET',headers:{Host:'home.example',...(options.cookie?{Cookie:options.cookie}:{}),...(options.origin?{Origin:options.origin}:{}),...(options.body!==undefined?{'Content-Type':'application/x-www-form-urlencoded'}:{})}},res=>{let body='';res.setEncoding('utf8');res.on('data',x=>body+=x);res.on('end',()=>resolve({status:res.statusCode??0,body,cookie:res.headers['set-cookie']??[]}));});
    req.on('error',reject);req.setTimeout(3000,()=>req.destroy(Error('timeout')));req.end(options.body);
   });
  }
  const login=(role:string,code:string,site=origin)=>http('/admission/login',{method:'POST',origin:site,body:new URLSearchParams({role,code}).toString()});
  const anonymous=await http('/');assert.match(anonymous.body,/Личный код/);assert.doesNotMatch(anonymous.body,/private gameplay/);
  assert.equal((await http('/test.mp3')).status,401);assert.equal((await http('/health')).status,401);assert.equal((await http('/entry-garden.svg')).status,200);assert.equal((await http('/entry-garden.webp')).status,200);
  assert.equal((await http('/assets/main-AbCd1234.js')).status,401);assert.equal((await http('/assets/main-AbCd1234.js.br')).status,401);
  assert.equal((await login('vlad',keys.vlad,'https://evil.example')).status,403);
  assert.equal((await login('vlad','wrong')).status,401);
  const grant=await login('vlad',keys.vlad);assert.equal(grant.status,303);assert.match(grant.cookie[0],/Secure; HttpOnly; SameSite=Strict/);
  const cookie=grant.cookie[0].split(';')[0];
  assert.equal((await http('/',{cookie})).body,'private gameplay');assert.equal((await http('/test.mp3',{cookie})).status,200);
  assert.equal(JSON.parse((await http('/health',{cookie})).body).admittedRole,'vlad');
  const connect=(cookie?:string)=>new WebSocket('ws://127.0.0.1:'+running!.port+'/sync',{origin,headers:{Host:'home.example',...(cookie?{Cookie:cookie}:{})},handshakeTimeout:3000});
  const denied=connect();try{await assert.rejects(once(denied,'open'));}finally{denied.terminate();}
  await running.close();
  const prior=readFileSync(join(data,'household.json'));
  const accessBefore=readFileSync(join(data,'access.json'));
  const trustedBefore=readFileSync(join(data,'trusted-devices.json'));
  // An ordinary server-delivered web release replaces assets, not household data.
  writeFileSync(join(dist,'index.html'),'private gameplay updated');
  running=await start();
  assert.equal((await http('/',{cookie})).body,'private gameplay updated');
  assert.deepEqual(readFileSync(join(data,'household.json')),prior);
  assert.deepEqual(readFileSync(join(data,'access.json')),accessBefore);
  assert.deepEqual(readFileSync(join(data,'trusted-devices.json')),trustedBefore);
  assert.equal((await http('/test.mp3',{cookie})).status,200);
  socket=connect(cookie);await once(socket,'open');
  async function send(role:string,code:string){const result=once(socket!,'message');socket!.send(JSON.stringify({type:'auth',role,code,remember:true}));const [raw]=await result;return JSON.parse(raw.toString());}
  assert.equal((await send('alina','PUBLIC-COOKIE-SESSION')).type,'error');
  assert.equal((await send('vlad',keys.vlad)).type,'error');
  const ready=await send('vlad','PUBLIC-COOKIE-SESSION');assert.equal(ready.type,'ready');assert.equal(ready.state.money,100000);
  assert.equal((await http('/admission/logout',{method:'POST',origin:'https://evil.example',cookie})).status,403);
  const closed=once(socket,'close');
  const logout=await http('/admission/logout',{method:'POST',origin,cookie});assert.equal(logout.status,204);assert.match(logout.cookie[0],/Max-Age=0/);
  assert.equal((await http('/test.mp3',{cookie})).status,401);
  assert.equal((await closed)[0],1008);
  const revoked=connect(cookie);try{await assert.rejects(once(revoked,'open'));}finally{revoked.terminate();}
  for(let i=0;i<30;i++)assert.equal((await login('vlad','wrong')).status,401);
  assert.equal((await login('vlad',keys.vlad)).status,429);
 }finally{socket?.terminate();await running?.close();rmSync(root,{recursive:true,force:true});}
});
