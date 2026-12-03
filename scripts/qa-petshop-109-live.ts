import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {initialState} from '../src/shared/protocol';
import {approachFor,stationById} from '../src/shared/locations';
import {openServerFiles} from '../server/storage';
import {startServer} from '../server/server';
const dir=mkdtempSync(join(tmpdir(),'pet109-live-')),profile=mkdtempSync(join(tmpdir(),'pet109-browser-'));
const out=resolve('qa-petshop-109-live');mkdirSync(out,{recursive:true});
const files=openServerFiles(dir),seed=initialState();seed.money=100000;seed.autonomy={vlad:'off',alina:'off'};
for(const role of ['vlad','alina'] as const){seed.world.places[role]='petshop';Object.assign(seed.characters[role],approachFor(stationById('petshop',role==='vlad'?'pet-dog-dry':'pet-cat-wet')!,role),{pose:'idle'});}
files.save(seed);
const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--no-default-browser-check','--remote-debugging-port=19181','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});let ws:WebSocket|undefined,buddy:WebSocket|undefined;
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
try{
 buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');await once(buddy,'open');buddy.send(JSON.stringify({type:'auth',role:'alina',code:files.access.alina}));
 let tabs:any;for(let i=0;i<80;i++){try{tabs=await(await fetch('http://127.0.0.1:19181/json')).json();break;}catch{}await sleep(250)}
 assert.ok(tabs);ws=new WebSocket(tabs.find((t:any)=>t.type==='page').webSocketDebuggerUrl);await once(ws,'open');
 let id=0;const pending=new Map<number,{r:(value:any)=>void;j:(reason:any)=>void}>(),errors:any[]=[];
 ws.on('message',raw=>{const p=JSON.parse(raw.toString());if(p.method==='Runtime.exceptionThrown'){errors.push(p.params);console.log('PAGE ERROR',JSON.stringify(p.params))}if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id)!;pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});
 const send=(method:string,params:object={})=>new Promise<any>((r,j)=>{const n=++id;pending.set(n,{r,j});ws!.send(JSON.stringify({id:n,method,params}))});
 const ev=async(expression:string)=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 const until=async(expr:string,label:string,ms=60000)=>{const end=Date.now()+ms;while(Date.now()<end){if(await ev(expr))return;if(errors.length)throw Error(JSON.stringify(errors));await sleep(250)}throw Error('Missing '+label+' '+await ev('document.body.innerText.slice(0,600)'));};
 const capture=async(name:string)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));console.log('CAPTURE',name);};
 const click=async(label:string)=>{const find='Array.from(document.querySelectorAll("#location-panel:not([hidden]) button")).find(b=>b.textContent.includes('+JSON.stringify(label)+')&&!b.disabled)';await until('!!('+find+')','button '+label);await ev('('+find+').click()');};
 await send('Page.enable');await send('Runtime.enable');
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`const NativeWS=window.WebSocket;window.qaPackets=[];window.WebSocket=class extends NativeWS{constructor(...a){super(...a);if(this.url.includes('/sync')){window.qaSocket=this;this.addEventListener('message',e=>{const p=JSON.parse(e.data);if(p.type==='snapshot'||p.type==='ready')window.qaState=p.state;if(p.type==='error')window.qaPackets.push(p);});}}};`});
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await send('Page.navigate',{url:'http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1'});
 await until('!!document.querySelector(".enter-button")&&!document.querySelector(".enter-button").disabled','entry');await ev('document.querySelector(".enter-button").click()');
 await until('document.querySelector("#auth")?.hidden&&window.qaState?.world?.places?.vlad==="petshop"','login');
 console.log('LIVE LOGIN');
 await ev('window.qaSocket.send(JSON.stringify({type:"approach",place:"petshop",station:"pet-dog-dry"}))');
 await until('!document.querySelector("#location-panel")?.hidden&&document.querySelector("#location-panel")?.dataset.station==="pet-dog-dry"','food menu');
 await ev('(()=>{const btn=(s)=>Array.from(document.querySelectorAll("#location-panel button")).find(b=>b.textContent.includes(s)&&!b.disabled);btn("В корзину").click();btn("К кассе").click();})()');assert.equal(files.load().money,100000);await until('!document.querySelector("#location-panel")?.hidden&&document.querySelector("#location-panel")?.dataset.station==="pet-cash"','cash menu',60000);
 await click('Перейти к оплате');assert.equal(files.load().money,100000);
 await ev('document.querySelector("canvas").dataset.petCheckoutView="close"');await sleep(700);
 await click('Подтвердить оплату');await until('window.qaState?.money===99610','paid',30000);
 const qa='JSON.parse(document.querySelector("canvas").dataset.shopReceiptQA||"null")';
 await until(qa+'?.phase==="done"','animation cleanup',60000);const done=await ev(qa);assert.equal(done.propsHidden,true);assert.notEqual(done.activity,'reach');
 for(const [phase,prop,key] of [['card','card','Card'],['receipt','receipt','Receipt'],['box','goods','Box']] as const){
  const info=await ev('JSON.parse(document.querySelector("canvas").dataset.shopPhase'+key+'||"null")');assert.ok(info,'Missing sampled '+phase);assert.equal(info.phase,phase);assert.equal(info[prop],true);assert.equal(info.activity,'reach');assert.ok(info.palm.every(Number.isFinite));console.log('CHECKOUT PHASE',JSON.stringify(info));
  const frame=await ev('document.querySelector("canvas").dataset.shopFrame'+key);assert.ok(frame?.startsWith('data:image/png;base64,'));writeFileSync(join(out,'close-'+phase+'.png'),Buffer.from(frame.split(',')[1],'base64'));console.log('CAPTURE close-'+phase);
 }
 await until('document.querySelector("#location-panel")?.innerText.includes("Оплачено")','receipt');
 await ev('delete document.querySelector("canvas").dataset.petCheckoutView;document.querySelector("#location-panel .close-actions").click();window.qaSocket.send(JSON.stringify({type:"approach",place:"petshop",station:"pet-cat-dry"}))');
 await until('!document.querySelector("#location-panel")?.hidden&&document.querySelector("#location-panel")?.dataset.station==="pet-cat-dry"','post-payment walking',60000);await capture('after-checkout-walk');
 assert.equal(files.load().money,99610);assert.equal(files.load().pets.verdell.foodQueue?.length,10);assert.deepEqual(errors,[]);assert.deepEqual(await ev('window.qaPackets'),[]);console.log('LIVE BROWSER PURCHASE PASS');
}finally{ws?.close();buddy?.terminate();chrome.kill();await server.close();await sleep(500);try{rmSync(profile,{recursive:true,force:true})}catch{}rmSync(dir,{recursive:true,force:true});}
