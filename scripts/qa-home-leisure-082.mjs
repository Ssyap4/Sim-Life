import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const dir=mkdtempSync(join(tmpdir(),'leisure-082-')),files=openServerFiles(dir);
const out=join(tmpdir(),'simourhome-082-leisure');mkdirSync(out,{recursive:true});
const state=initialState();state.money=100000;state.autonomy={vlad:'off',alina:'off'};
state.pantry.sobranieBlue=20;state.pantry.chapmanBrown=20;state.pantry.homeRedWine=5;files.save(state);
const server=await startServer({host:'127.0.0.1',port:0,distDir:resolve('dist'),dataDir:dir,testNoCodes:true,requireSoloArrival:true,taskTimeScale:1.25,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[],report=[];
try{
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.__arrivals=[];
  window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}}
   send(data){if(this.url.includes('/sync')&&typeof data==='string'){try{const p=JSON.parse(data);if(p.type==='pair_arrival'&&p.group<0){window.__arrivals.push(p);return;}}catch{}}return super.send(data);}};
  window.__release=p=>Native.prototype.send.call(window.__socket,JSON.stringify(p));
 });
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas')?.dataset.cameraPose||'null')?.place==='home',{},{timeout:60000});
 async function start(item,seated,seat){
  const before=files.load().pantry[item],count=await page.evaluate(()=>window.__packets.length);
  await page.evaluate(c=>window.__socket.send(JSON.stringify(c)),{type:'home_consumable',item,seated,seat});
  const task=await page.waitForFunction(count=>window.__packets.slice(count).find(p=>p.type==='task_started'&&p.role==='vlad'),count,{timeout:10000}).then(h=>h.jsonValue());
  assert.equal(task.arrivalGroup,-task.taskId);
  const ack=await page.waitForFunction(id=>window.__arrivals.find(p=>p.taskId===id),task.taskId,{timeout:45000}).then(h=>h.jsonValue());
  assert.equal(files.load().pantry[item],before);
  assert.equal(await page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad.cigarette.active),false);
  await page.evaluate(p=>window.__release(p),ack);
  await page.waitForFunction(id=>window.__packets.some(p=>p.type==='task_active'&&p.taskId===id),task.taskId);
  await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad;return q.cigarette.active||q.drink.glassVisible;});
  await page.locator('#showcase-toggle').click();await page.locator('[data-showcase="vlad"]').click();
  await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose);return q.inspected==='vlad'&&!q.moving;},undefined,{timeout:15000});
  return {task,before};
 }
 // Save the real rendered frame, then reject a near-uniform central view.
 // The actor and contact packets alone cannot detect an embedded camera.
 async function capture(name){
  const shot=await page.screenshot({path:join(out,name+'.png')});
  const image=await page.evaluate(async data=>{
   const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
   const c=document.createElement('canvas');c.width=64;c.height=64;
   const ctx=c.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(img,img.width*.18,img.height*.25,img.width*.64,img.height*.40,0,0,64,64);
   const p=ctx.getImageData(0,0,64,64).data,bins=new Map();
   for(let i=0;i<p.length;i+=4){const k=(p[i]>>4)*256+(p[i+1]>>4)*16+(p[i+2]>>4);bins.set(k,(bins.get(k)||0)+1);}
   return {dominant:Math.max(...bins.values())/(64*64),colors:bins.size,camera:JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose)};
  },shot.toString('base64'));
  report.push({frame:name,...image});
  assert.ok(image.dominant<.8,'Obstructed or near-uniform rendered portrait '+name+' '+JSON.stringify(image));
 }
 async function finish(item,task,before){
  await page.waitForFunction(id=>window.__packets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.outcome==='completed'),task.taskId,{timeout:60000});
  assert.equal(files.load().pantry[item],before-1);
  await page.waitForFunction(()=>!JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad.cigarette.active);
 }
 for(const [item,seated] of [['sobranieBlue',false],['chapmanBrown',true]]){
  const {task,before}=await start(item,seated);
  await page.waitForFunction(pose=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad.cigarette;return q.active&&q.visible&&q.pose===pose&&q.raise>.98&&q.filterGap<.055;},seated?'sit':'idle',{timeout:25000});
  const contact=await page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad.cigarette);report.push({item,seated,contact});
  console.log('CIGARETTE_CONTACT',JSON.stringify({item,contact}));
  await capture(item+'-raised');
  const puff=await page.waitForFunction(pose=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad.cigarette;return q.active&&q.pose===pose&&q.puffs>=2?q:null;},seated?'sit':'idle',{timeout:30000}).then(h=>h.jsonValue());
  report.push({item,seated,puff});console.log('CIGARETTE_EXHALE',JSON.stringify({item,puff}));await capture(item+'-exhale');
  await finish(item,task,before);
 }
 const {task,before}=await start('homeRedWine',true,'sofa');
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad;return q.pose==='sit'&&q.activity==='eat'&&q.drink.glass==='wine'&&q.drink.glassVisible&&q.drink.sip>.98&&q.drink.rimGap<.055;},undefined,{timeout:20000});
 report.push({wine:await page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad.drink)});
 await capture('home-wine');await finish('homeRedWine',task,before);
 assert.equal(files.load().dailyAlcohol.vlad.count,1);assert.deepEqual(errors,[]);
 await page.evaluate(()=>window.__socket.send(JSON.stringify({type:'resort_trip',pass:'night',solo:true})));
 await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.world.places.vlad==='resort'),undefined,{timeout:15000});
 assert.deepEqual(files.load().world.resort.guests,['vlad']);assert.equal(files.load().world.places.alina,'home');
 writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log('LEISURE_082_BROWSER_OK',JSON.stringify(report));
}catch(error){
 const qa=await page.evaluate(()=>({yard:JSON.parse(document.querySelector('#game-canvas')?.dataset.yardQA||'null'),packets:window.__packets?.slice(-8)})).catch(()=>null);
 writeFileSync(join(out,'failure.json'),JSON.stringify({report,qa,errors},null,2));
 await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});console.error('LEISURE_FAILURE',JSON.stringify({report,actor:qa?.yard?.actors?.vlad,errors}));throw error;
}finally{await page.close();await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
