import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {weatherAt} from '../src/shared/weather.ts';
import {approachFor,stationById} from '../src/shared/locations.ts';
import {runPetRoutines} from '../server/pets.ts';
import {settlePetPair} from '../server/petPairPlay.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const mode=process.argv[2]??'ui';
const out='/tmp/simourhome-review-'+mode;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'review-115-'));let browser,server,page,buddy;
const errors=[];
const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
let minute=720;while(['rain','storm','snow'].includes(weatherAt(clockAt(minute)).kind))minute+=360;
s.clock=clockAt(minute);
for(const p of Object.values(s.pets)){Object.assign(p,{satiety:95,energy:95,bladder:95,happiness:60});delete p.routine;}
const role=mode==='ui'?'alina':'vlad';
const ctx={availableOwners:new Set()};
if(mode==='ui'){
 s.world.places.vlad='electronics';s.world.carDriver='vlad';Object.assign(s.characters.vlad,approachFor(stationById('electronics','tech-cash'),'vlad'));
 s.furnishing.stored.push({id:s.furnishing.nextId++,sku:'pet-feed-verdell-plus',finish:'sage'},{id:s.furnishing.nextId++,sku:'pet-feed-verdell-ceramic',finish:'sage'});
 s.petBowls.verdell=2;
}
if(mode==='pair'){
 runPetRoutines(s,0,minute,new Set(),()=>.01,undefined,new Map(),ctx);
 assert.equal(s.pets.verdell.routine.event,'pairMeet');
 minute=s.pets.verdell.routine.until;assert.ok(settlePetPair(s,minute,new Set()));s.clock=clockAt(minute);
}
if(mode==='toilet'||mode==='roll'){
 s.pets.verdell.position={x:-3.6,z:8.8};if(mode==='toilet')s.pets.verdell.bladder=40;
 runPetRoutines(s,0,minute,new Set(['simba']),()=>.01,undefined,new Map(),ctx);
 assert.equal(mode==='toilet'?s.pets.verdell.routine.kind:s.pets.verdell.routine.event,mode==='toilet'?'toilet':'yardRoll');
}
const files=openServerFiles(dir);files.save(s);
try{
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:mode==='study',lifeClock:{now:()=>0,tickMs:600000}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:mode==='ui'?{width:320,height:568}:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}}};});
 const send=m=>page.evaluate(m=>window.__socket.send(JSON.stringify(m)),m);
 const shot=async n=>{await page.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90,timeout:30000});console.log('CAPTURE',n)};
 const live=page.locator('#message .notice-card');
 const drain=async()=>page.evaluate(()=>{for(let i=0;i<16;i++){const close=document.querySelector('#message .notice-close');if(!close||!close.getClientRects().length)break;close.click();}});
 const qa=()=>page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA));
 const focus=mode=>page.evaluate(mode=>document.querySelector('#game-canvas').dataset.yardReview=mode,mode);
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:90000});
 await page.locator('[data-role='+role+']').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.locator('#map-btn:enabled').waitFor({timeout:30000});console.log('LOGIN',mode);
 if(mode==='ui'){
  await drain();await page.locator('#skills-btn').click();await live.getByText('Как растут навыки',{exact:true}).waitFor();await shot('01-skills-guide-320');await drain();
  // Close the overlay via its actual visible button.
  await page.locator('#skills-overlay').getByRole('button',{name:/закрыть/i}).click();
  await page.locator('#map-btn').click();await live.getByText('Как добраться',{exact:true}).waitFor();await shot('02-map-guide-320');const nb=await live.boundingBox(),mb=await page.locator('#map-panel .world-map-head').boundingBox();assert.ok(nb.y+nb.height<=mb.y+1,'priority card overlaps map header');await drain();
  await page.locator('#map-panel').getByRole('button',{name:'Закрыть',exact:true}).click();
  await page.locator('#pets-btn').click();await page.locator('.pet-tab').filter({hasText:'Верделл'}).click();await drain();
  const install=page.locator('#actions button').filter({hasText:'Установить:'}).first();
  await install.scrollIntoViewIfNeeded();await shot('03-old-feeders-stock');
  await install.click();await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.furnishing.placed.some(i=>i.sku==='pet-feed-verdell-plus')));
  assert.equal(files.load().money,100000);assert.equal(files.load().petBowls.verdell,2);
  await page.locator('#pets-btn').click();await page.locator('.pet-tab').filter({hasText:'Верделл'}).click();await page.locator('#actions button').filter({hasText:'Установить:'}).first().scrollIntoViewIfNeeded();await shot('04-replacement-ready');
  await page.locator('#actions button').filter({hasText:'Установить:'}).first().click();
  await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.furnishing.placed.some(i=>i.sku==='pet-feed-verdell-ceramic')));
  assert.equal(files.load().money,100000);
  await drain();buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');await once(buddy,'open');
  const received=[];buddy.on('message',raw=>received.push(JSON.parse(raw.toString())));
  buddy.send(JSON.stringify({type:'auth',role:'vlad',code:files.access.vlad}));
  for(let i=0;i<100&&!received.some(p=>p.type==='ready');i++)await new Promise(r=>setTimeout(r,100));
  assert.ok(received.some(p=>p.type==='ready'));buddy.send(JSON.stringify({type:'electronics_buy',model:'laptopPlus'}));
  await live.getByText('Влад купил',{exact:true}).waitFor({timeout:30000});await shot('05-family-macbook');await drain();
  buddy.send(JSON.stringify({type:'approach',place:'electronics',station:'tech-exit'}));
  for(let i=0;i<100&&!received.some(p=>p.type==='world_path'&&p.station==='tech-exit');i++)await new Promise(r=>setTimeout(r,100));
  buddy.send(JSON.stringify({type:'travel',place:'district',via:'tech-exit'}));
  await live.getByText('Влад едет домой',{exact:true}).waitFor({timeout:30000});await shot('06-partner-return');
  await drain();await page.waitForTimeout(7000);
  buddy.send(JSON.stringify({type:'approach',place:'home',station:'family-car'}));
  for(let i=0;i<100&&!received.some(p=>p.type==='world_path'&&p.station==='family-car');i++)await new Promise(r=>setTimeout(r,100));
  assert.ok(received.some(p=>p.type==='world_path'&&p.station==='family-car'),JSON.stringify(received.slice(-3).map(p=>({type:p.type,reason:p.reason}))));
  buddy.send(JSON.stringify({type:'car_travel',place:'market'}));
  await live.getByText('Влад уехал на машине',{exact:true}).waitFor({timeout:30000});await shot('07-partner-departure');
  await drain();await page.locator('#notice-bell').click();await page.locator('#notice-history').waitFor();
  await page.locator('#notice-history').getByText('Влад купил',{exact:true}).waitFor();await shot('07-history');console.log('UI PASS');
 }else if(mode==='study'){
  await focus('vlad');
  for(const [cmd,station,name] of [[{type:'study',material:'practice:logic:0:project'},'officeChair','practice'],[{type:'read_book',book:'prince'},'sofa','ordinary-book'],[{type:'study',material:'book:logic:0'},'officeChair','study-book']]){
   const n=await page.evaluate(()=>window.__packets.length);
   await send(cmd);
   await page.waitForFunction(({n,station})=>window.__packets.slice(n).some(p=>p.type==='task_started'&&p.home?.station===station),{n,station},{timeout:20000});
   await page.waitForFunction(station=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad;return a.station===station&&a.handheld.book&&a.handheld.elapsed>1&&a.pose==='sit'},station,{timeout:90000});
   await shot(name);
   const started=await page.evaluate(n=>window.__packets.slice(n).find(p=>p.type==='task_started'),n);
   await send({type:'cancel_task',taskId:started.taskId});
   await page.waitForFunction(id=>window.__packets.some(p=>p.type==='task_ended'&&p.taskId===id),started.taskId);
  }
  console.log('STUDY PASS');
 }else{
  await focus(mode==='pair'?'pair':mode==='toilet'?'dog-side':'dog');
  if(mode==='pair'){
   for(let i=0;i<5;i++){await page.waitForTimeout(1000);await shot('pair-'+i);}
  }else{
   await page.waitForFunction(mode=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).pets.verdell;return p.care.routine===(mode==='toilet'?'toilet':'event')&&!p.care.walking&&p.care.settled>.3},mode,{timeout:90000});
   for(let i=0;i<5;i++){await page.waitForTimeout(700);await shot(mode+'-'+i);}
  }
  console.log('PET PASS',mode,JSON.stringify((await qa()).pets));
 }
 assert.deepEqual(errors,[]);
}catch(e){console.error('REVIEW ERROR',e);if(page){console.error(await page.evaluate(()=>({body:document.body.innerText.slice(0,2000),packets:window.__packets.slice(-3).map(p=>({type:p.type,reason:p.reason,message:p.message})),qa:document.querySelector('#game-canvas')?.dataset.yardQA})).catch(()=>null));await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}
finally{buddy?.terminate();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
