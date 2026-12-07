import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import WebSocket from 'ws';
const out=resolve(process.argv[2]??'qa-wardrobe-112-ui-frames');mkdirSync(out,{recursive:true});
const profile=mkdtempSync(join(tmpdir(),'wardrobe112-'));
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','19192','--strictPort'],{stdio:'ignore'});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=19193','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url,json=true){for(let i=0;i<120;i++){try{const r=await fetch(url);if(r.ok)return json?await r.json():true;}catch{}await sleep(250)}throw Error('Not ready '+url)}
try{
 await get('http://127.0.0.1:19192/qa-wardrobe-112-ui.html',false);
 const tabs=await get('http://127.0.0.1:19193/json');ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
 let id=0;const pending=new Map(),errors=[];ws.on('message',raw=>{const p=JSON.parse(raw);if(p.method==='Runtime.exceptionThrown'){errors.push(p.params);console.log('PAGE ERROR',JSON.stringify(p.params))}if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id);pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{r,j});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await send('Page.navigate',{url:'http://127.0.0.1:19192/qa-wardrobe-112-ui.html'});
 for(let i=0;i<120;i++){if(await ev('document.body?.dataset.ready==="true"'))break;if(errors.length)throw Error(JSON.stringify(errors));if(i===119)throw Error('ready timeout');await sleep(250)}
 async function capture(name,w=390,h=844){const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:w,height:h,scale:1}});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));console.log('CAPTURE',name);}
 for(const name of ['shelf','fitting','cash','buy','wardrobe','search','saved','auto']){await ev('wardrobeQA.'+name+'()');await capture(name);}
 await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:true});await ev('wardrobeQA.size()');await capture('auto-small',320,568);
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await ev('wardrobeQA.direct126()');await capture('direct126');await ev('wardrobeQA.checkout126()');await capture('checkout126');
 if(errors.length)throw Error(JSON.stringify(errors));console.log('WARDROBE UI PASS');
}finally{ws?.close();chrome.kill();vite.kill();await sleep(300);try{rmSync(profile,{recursive:true,force:true})}catch{}}
