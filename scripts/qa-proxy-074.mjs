import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {request} from 'node:https';
import WebSocket from 'ws';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
const origin='https://localhost:8443';
const dir=mkdtempSync(join(tmpdir(),'sim074-proxy-'));
const data=join(dir,'data'),dist=join(dir,'dist');
mkdirSync(join(dist,'audio'),{recursive:true});
writeFileSync(join(dist,'index.html'),'private test game');
writeFileSync(join(dist,'audio','test.mp3'),Buffer.from('synthetic test bytes'));
const state=initialState();state.money=100000;openServerFiles(data).save(state);
const credential='Basic '+Buffer.from('vlad:'+process.env.QA_PROXY_PASSWORD).toString('base64');
const ca=readFileSync(process.env.QA_PROXY_CA);
function get(path,authorized=false){
 return new Promise((resolve,reject)=>{
  const req=request(origin+path,{ca,headers:authorized?{Authorization:credential}:{}},res=>{res.resume();resolve({status:res.statusCode,cache:res.headers['cache-control']});});
  req.on('error',reject);req.setTimeout(5000,()=>req.destroy(new Error('proxy timeout')));req.end();
 });
}
let server,socket;
try{
 server=await startServer({port:3111,host:'127.0.0.1',dataDir:data,distDir:dist,publicOrigin:origin});
 for(const path of ['/','/audio/test.mp3','/health']){
  assert.equal((await get(path)).status,401);
  const granted=await get(path,true);assert.equal(granted.status,200);assert.match(granted.cache,/private.*no-store/);
 }
 const rejected=new WebSocket('wss://localhost:8443/sync',{ca,origin,handshakeTimeout:5000});
 try{await assert.rejects(once(rejected,'open'));}finally{rejected.terminate();}
 socket=new WebSocket('wss://localhost:8443/sync',{ca,origin,headers:{Authorization:credential},handshakeTimeout:5000});
 await once(socket,'open');
 const code=JSON.parse(readFileSync(join(data,'access.json'),'utf8')).vlad;
 const response=once(socket,'message');socket.send(JSON.stringify({type:'auth',role:'vlad',code}));
 const [raw]=await response;const ready=JSON.parse(raw.toString());assert.equal(ready.type,'ready');assert.equal(ready.state.money,100000);
 console.log('PROXY_QA_OK HTTPS, denied anonymous HTML/media/WSS, authenticated WSS household');
}finally{socket?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
