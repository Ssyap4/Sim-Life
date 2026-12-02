import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
const out=resolve('qa-pet-motion-frames');mkdirSync(out,{recursive:true});
const profile=mkdtempSync(join(tmpdir(),'pet-motion-'));
const chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--no-default-browser-check','--remote-debugging-port=19103','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url){for(let i=0;i<80;i++){try{return await (await fetch(url)).json()}catch{}await sleep(250)}throw Error('Not ready '+url)}
try{
 const tabs=await get('http://127.0.0.1:19103/json');ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
 let id=0;const pending=new Map(),errors=[];ws.on('message',raw=>{const p=JSON.parse(raw);if(p.method==='Runtime.exceptionThrown')errors.push(p.params);if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id);pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{r,j});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:920,height:1050,deviceScaleFactor:1,mobile:false});
 for(const pet of ['verdell','simba']){
  await send('Page.navigate',{url:'http://127.0.0.1:19102/qa-pet-motion-101.html?pet='+pet});
  await sleep(600);
  for(let i=0;i<120;i++){if(await ev("document.body?.dataset.ready==='true'"))break;if(errors.length)throw Error(JSON.stringify(errors));await sleep(250)}
  assert.equal(await ev("document.body.dataset.ready"),'true');
  assert.equal(await ev("document.querySelectorAll('#frames img').length"),12);
  const height=await ev('document.documentElement.scrollHeight');
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:920,height,scale:1}});
  writeFileSync(join(out,pet+'.png'),Buffer.from(shot.data,'base64'));
  console.log('REAL_RIG_FRAMES_OK',pet,12);
 }
 assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();await sleep(600);try{rmSync(profile,{recursive:true,force:true})}catch{}}
