// Small isolated preview: four static frames, no game server or saves.
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import WebSocket from 'ws';
const out=resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))??'D:/SimOurHome-QA/frames-126');mkdirSync(out,{recursive:true});
const profile=mkdtempSync(join(tmpdir(),'world126-'));
const chromePath=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if(!chromePath)throw Error('Browser missing');
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','19196','--strictPort'],{stdio:'ignore'});
const chrome=spawn(chromePath,['--headless=new','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--no-default-browser-check','--remote-debugging-port=19197','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url,json=true){for(let i=0;i<80;i++){try{const r=await fetch(url);if(r.ok)return json?await r.json():true;}catch{}await sleep(250)}throw Error('Not ready '+url)}
try{
 await get('http://127.0.0.1:19196/qa-world-126.html',false);
 const tabs=await get('http://127.0.0.1:19197/json');ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
 let id=0;const pending=new Map(),errors=[];
 ws.on('message',raw=>{const p=JSON.parse(raw);if(p.method==='Runtime.exceptionThrown'){errors.push(p.params);console.log('PAGE ERROR',JSON.stringify(p.params))}if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id);pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{r,j});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 await send('Page.enable');await send('Runtime.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 async function navigate(path,ready){await send('Page.navigate',{url:'http://127.0.0.1:19196/'+path});await sleep(350);for(let i=0;i<100;i++){if(await ev(ready))return;if(errors.length)throw Error(JSON.stringify(errors));await sleep(250)}throw Error('Ready timeout '+path)}
 async function capture(name){const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:78});writeFileSync(join(out,name+'.jpg'),Buffer.from(shot.data,'base64'));console.log('CAPTURE',name);}
 await navigate('qa-world-126.html',"typeof window.drawRide==='function'");
 if(process.argv.includes('--wardrobe-last')) {
 for(const [look,pose] of [['oceanHoodie','walk'],['roseSport','sit']]){
  await navigate('qa-wardrobe-033.html?look='+look+'&pose='+pose,"document.body?.dataset.ready==='true'");await capture(look+'-'+pose);
 }
 }else if(process.argv.includes('--wardrobe')) {
 for(const [look,pose] of [['sandCasual','walk'],['sportBurgundy','cook'],['sageLounge','sleep'],['creamEvening','idle']]){
  await navigate('qa-wardrobe-033.html?look='+look+'&pose='+pose,"document.body?.dataset.ready==='true'");await capture(look+'-'+pose);
 }
 }else if(process.argv.includes('--atmosphere')){
 console.log('ROAD CALLS',await ev("window.drawRide('lake','home',undefined,720,.58)"));await capture('forest-day');
 console.log('ROAD CALLS',await ev("window.drawRide('sea-breeze','home',undefined,1120,.50)"));await capture('coast-evening');
 console.log('ROAD CALLS',await ev("window.drawRide('market','home','mini',1260,.58)"));await capture('mini-night');
 }else if(process.argv.includes('--district')){
 console.log('ROAD CALLS',await ev("window.drawRide('market','home',undefined,720,.58)"));await capture('district-road');
 console.log('FACADE CALLS',await ev("window.drawFacade('clothing',.65)"));await capture('boutique-facade');
 console.log('FACADE CALLS',await ev("window.drawFacade('electronics',-.55)"));await capture('electronics-facade');
 }else{
 console.log('ROAD CALLS',await ev("window.drawRide('sea-breeze','home',undefined,720,.55)"));await capture('sea-road');
 console.log('ROAD CALLS',await ev("window.drawRide('snow-valley','home','mini',720,.55)"));await capture('snow-road');
 if(process.argv.includes('--roads-only')){console.log('ROAD SMOKE PASS');}else{
 await navigate('qa-wardrobe-033.html?look=urbanGraphite&pose=idle',"document.body?.dataset.ready==='true'");await capture('vlad-urban');
 await navigate('qa-wardrobe-033.html?look=lavenderCity&pose=sit',"document.body?.dataset.ready==='true'");await capture('alina-lavender-sit');
 }
 }
 if(errors.length)throw Error(JSON.stringify(errors));console.log('SMALL STATIC SMOKE PASS');
}finally{ws?.close();chrome.kill();vite.kill();await sleep(300);try{rmSync(profile,{recursive:true,force:true})}catch{}}
