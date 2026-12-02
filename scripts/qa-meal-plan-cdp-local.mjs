import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
const out=resolve('qa-meal-plan-frames');mkdirSync(out,{recursive:true});
const profile=mkdtempSync(join(tmpdir(),'meal-ui-'));
const chrome=spawn(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=19101','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let ws;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url){for(let i=0;i<80;i++){try{return await (await fetch(url)).json()}catch{}await sleep(250)}throw Error('Not ready '+url)}
try{
 const tabs=await get('http://127.0.0.1:19101/json');ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)});
 let id=0;const pending=new Map();ws.on('message',raw=>{const p=JSON.parse(raw);if(p.id&&pending.has(p.id)){const {r,j}=pending.get(p.id);pending.delete(p.id);p.error?j(Error(JSON.stringify(p.error))):r(p.result)}});
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,{r,j});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async expression=>{const x=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(x.exceptionDetails)throw Error(JSON.stringify(x.exceptionDetails));return x.result.value};
 await send('Page.enable');
 for(const [w,h,garden] of [[390,844,false],[320,568,false],[430,932,true]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
  await send('Page.navigate',{url:'http://127.0.0.1:19100/qa-meal-plan-ui-101.html'+(garden?'?garden=1':'')});
  for(let i=0;i<100;i++){if(await ev("document.body?.dataset.ready==='true'"))break;await sleep(200)}
  assert.equal(await ev("document.body.dataset.ready"),'true');
  await sleep(350);
  assert.equal(await ev("document.querySelector('option[value=chocolateFondant]').disabled"),true);
  assert.equal(await ev("document.querySelector('option[value=lasagna]').disabled"),false);
  assert.equal(await ev("document.querySelector('.market-scroll').scrollWidth<=document.querySelector('.market-scroll').clientWidth+2"),true);
  assert.equal(await ev("document.querySelector('.market-scroll').innerText.includes('Теплица · ближайшие 3 дня')"),garden);
  for(const [label,scroll] of [['top',0],['middle',.5],['bottom',1]]){
    await ev("(()=>{const e=document.querySelector('.market-scroll');e.scrollTop=(e.scrollHeight-e.clientHeight)*"+scroll+";return true})()");
    await sleep(180);const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,w+'-'+label+'.png'),Buffer.from(shot.data,'base64'));
  }
  assert.equal(await ev("document.querySelector('.meal-plan-stepper span').textContent"),'2');
  await ev("document.querySelector('.meal-plan-stepper button').click()");await sleep(100);
  assert.equal(await ev("document.querySelector('.meal-plan-stepper span').textContent"),'1');
  await ev("document.querySelector('.meal-plan-stepper button:last-child').click()");await sleep(100);
  assert.equal(await ev("document.querySelector('.meal-plan-stepper span').textContent"),'2');
  await ev("[...document.querySelectorAll('button')].find(e=>e.textContent==='Добавить недостающее в корзину').click()");
  await sleep(100);
  assert.equal(await ev("document.querySelector('[data-market-tab=cart]').getAttribute('aria-current')"),'page');
  assert.ok(await ev("document.querySelectorAll('[data-cart-product]').length")>0);
  assert.ok(await ev("document.querySelector('.market-title').textContent.includes('100')"));
  const cartShot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,w+'-cart.png'),Buffer.from(cartShot.data,'base64'));
  console.log('VISUAL_AND_INTERACTION_OK',w,h,garden);
 }
}finally{ws?.close();chrome.kill();await sleep(500);try{rmSync(profile,{recursive:true,force:true})}catch{}}
