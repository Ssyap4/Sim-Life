import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import assert from 'node:assert/strict';import WebSocket from 'ws';
const out=resolve('qa-build-111-ui-frames');mkdirSync(out,{recursive:true});const profile=mkdtempSync(join(tmpdir(),'pet109-'));
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','19192','--strictPort'],{stdio:'inherit'});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--no-default-browser-check','--remote-debugging-port=19193','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url,json=true){for(let i=0;i<240;i++){try{const r=await fetch(url);if(r.ok)return json?await r.json():true;}catch{}await sleep(250)}throw Error('Not ready '+url)}
try{
 await get('http://127.0.0.1:19192/qa-build-111-ui.html',false);
 const tabs=await get('http://127.0.0.1:19193/json');ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
 let id=0;const pending=new Map(),errors=[];ws.on('message',raw=>{const p=JSON.parse(raw);if(p.method==='Runtime.exceptionThrown'){errors.push(p.params);console.log('PAGE ERROR',JSON.stringify(p.params))}if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id);pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{r,j});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 await send('Page.enable');await send('Runtime.enable');
 async function ready(path){for(let i=0;i<160;i++){if(await ev('location.pathname==='+JSON.stringify(path)+'&&document.body?.dataset.ready==="true"'))return;if(errors.length)throw Error(JSON.stringify(errors));await sleep(250)}throw Error('ready timeout: '+path)}
 async function capture(name,w,h){const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:w,height:h,scale:1}});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));console.log('CAPTURE',name);}
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:'http://127.0.0.1:19192/qa-build-111-ui.html'});await ready('/qa-build-111-ui.html');
 await capture('build-controls',390,844);await ev('buildQA.tools()');await ev('buildQA.invalid()');await capture('build-invalid',390,844);await ev('buildQA.cancel()');await ev('buildQA.submit()');await capture('undo-history',390,844);await ev('buildQA.undoPreview()');await capture('undo-preview',390,844);await ev('buildQA.undoSave()');await ev('buildQA.roomList()');await capture('room-list',390,844);await ev('buildQA.browse()');await capture('room-picker',390,844);await ev('buildQA.picked()');await ev('window.confirm=()=>true');await ev('buildQA.setsCatalog()');await capture('furniture-sets',390,844);await ev('buildQA.setOrder()');await capture('furniture-set-delivery',390,844);await ev('buildQA.setDelivery()');assert.deepEqual(errors,[]);console.log('BUILD UI AND SETS PASS');
}finally{ws?.close();chrome.kill();vite.kill();await sleep(500);try{rmSync(profile,{recursive:true,force:true})}catch{}}
