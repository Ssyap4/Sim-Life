import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import assert from 'node:assert/strict';import WebSocket from 'ws';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {once} from 'node:events';
const dir=mkdtempSync(join(tmpdir(),'market106-production-'));
const state=initialState();state.money=100000;
for(const role of ['vlad','alina']){state.autonomy[role]='off';state.world.places[role]='market';Object.assign(state.characters[role],approachFor(stationById('market',role==='vlad'?'dairy':'bakery'),role),{pose:'idle'});}
const files=openServerFiles(dir);files.save(state);
const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});
const buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');await once(buddy,'open');buddy.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));
let buddyState;buddy.on('message',raw=>{const p=JSON.parse(raw);if(p.state)buddyState=p.state;});
const out=resolve('qa-market-106-frames');mkdirSync(out,{recursive:true});const profile=mkdtempSync(join(tmpdir(),'spa-104-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--no-default-browser-check','--remote-debugging-port=19168','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));async function get(url){for(let i=0;i<80;i++){try{return await(await fetch(url)).json()}catch{}await sleep(250)}throw Error('Not ready '+url)}
try{const tabs=await get('http://127.0.0.1:19168/json');ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});let id=0;const pending=new Map(),errors=[];ws.on('message',raw=>{const p=JSON.parse(raw);if(p.method==='Runtime.exceptionThrown'){errors.push(p.params);console.log('PAGE ERROR',JSON.stringify(p.params))}if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id);pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{r,j});ws.send(JSON.stringify({id:n,method,params}))});const ev=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};await send('Page.enable');await send('Runtime.enable');
async function waitReady(selector,path){for(let i=0;i<120;i++){if(await ev('location.pathname==='+JSON.stringify(path)+'&&document.body?.dataset.ready==='+JSON.stringify('true')+'&&!!document.querySelector('+JSON.stringify(selector)+')'))return;if(errors.length)throw Error(JSON.stringify(errors));await sleep(250)}throw Error('ready timeout: '+path)}
async function capture(name,full=false){const height=full?await ev('document.documentElement.scrollHeight'):844;const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:full?1040:390,height,scale:1}});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));console.log('CAPTURE',name);}
async function wait(expr,label,limit=120){for(let i=0;i<limit;i++){if(await ev(expr))return;if(errors.length)throw Error(JSON.stringify(errors));await sleep(250)}throw Error('timeout '+label);}
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await send('Page.addScriptToEvaluateOnNewDocument',{source:`const Native=window.WebSocket;window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.qaSocket=this;this.addEventListener('message',e=>{const p=JSON.parse(e.data);if(p.state)window.qaState=p.state;window.qaLast=p;});}}};`});
await send('Page.navigate',{url:'http://127.0.0.1:'+server.port+'/?gfx=safe'});
await wait("!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled",'enter',240);
await ev("document.querySelector('.enter-button').click()");
await wait("document.querySelector('#auth')?.hidden===true&&!!window.qaState",'login',240);
await ev("window.qaSocket.send(JSON.stringify({type:'approach',place:'market',station:'market-baskets'}))");
await wait("document.querySelector('#location-panel')?.dataset.station==='market-baskets'&&Array.from(document.querySelectorAll('#location-panel button')).some(b=>b.textContent==='Взять корзину')",'basket stand',240);
await capture('market-142-basket-stand');
await ev("Array.from(document.querySelectorAll('#location-panel button')).find(b=>b.textContent==='Взять корзину').click()");
await ev("window.qaSocket.send(JSON.stringify({type:'approach',place:'market',station:'dairy'}))");
await wait("document.querySelector('#location-panel')?.dataset.station==='dairy'&&document.querySelector('.market-106-results')!==null",'dairy');
await ev("document.querySelector('[data-product=\\\"grocery:milk\\\"]').click()");
await wait("document.querySelector('.world-cart-total')?.textContent.includes('1/20 уп.')",'basket');
await capture('market-106-production-dairy');
await ev("Array.from(document.querySelectorAll('.market-106-links button')).find(e=>e.textContent==='Самообслуживание').click()");
await wait("document.querySelector('#location-panel')?.dataset.station==='self-checkout'&&!!document.querySelector('[data-world-action=pay]')",'self checkout',200);
await capture('market-106-production-checkout');
await ev("document.querySelector('[data-world-action=pay]').click()");
await wait("window.qaState?.world.sequence.vlad>"+state.world.sequence.vlad+"&&window.qaState.money<100000",'payment');
const result=await ev("({money:window.qaState.money,stock:window.qaState.pantry.milk,bags:window.qaState.world.bags.vlad})");
assert.equal(result.money,99905);
assert.ok(result.stock>state.pantry.milk);
for(let i=0;i<40&&buddyState?.money!==result.money;i++)await sleep(250);
assert.equal(buddyState?.money,result.money);assert.equal(buddyState?.pantry.milk,result.stock);
await sleep(3500);await capture('market-106-production-paid');assert.deepEqual(errors,[]);
console.log('PRODUCTION MARKET OK',JSON.stringify(result));
}finally{ws?.close();chrome.kill();buddy.terminate();await server.close();await sleep(500);try{rmSync(profile,{recursive:true,force:true});rmSync(dir,{recursive:true,force:true})}catch{}}
