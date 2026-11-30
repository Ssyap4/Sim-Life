import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {initialState,points} from '../src/shared/protocol.ts';
import {addReadyFood} from '../src/shared/readyFood.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-household-access';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
async function run(mode){
 const dir=mkdtempSync(join(tmpdir(),'household-access-'));let server,page,peer;
 try{
  const s=initialState();s.money=100000;s.clock.minute=780;s.autonomy={vlad:'off',alina:'off'};
  for(const role of ['vlad','alina'])Object.assign(s.characters[role],{hunger:95,energy:70,hygiene:95,bladder:95,fun:95,comfort:95,social:95,pose:'idle'});
  if(mode==='drink'){
   Object.assign(s.characters.vlad,points.desk);Object.assign(s.characters.alina,points.coffeeMaker);
   s.pantry.coffeeNescafeGold=2;s.meals.berrySmoothie=1;addReadyFood(s,'meal','berrySmoothie',1,'table');
  }else{
   Object.assign(s.characters.alina,{x:-1.5,z:9.5});
   const goal={x:1.5,z:9.5},cat=s.pets.simba;cat.position=goal;
   cat.routine={kind:'sleep',target:0,goal,startedAt:780,until:900,route:{from:goal,path:[]}};
  }
  const files=openServerFiles(dir);files.save(s);
  server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:1,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
  page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}}};});
  const wait=fn=>page.waitForFunction(fn,undefined,{timeout:60000,polling:150});
  const shot=name=>page.screenshot({path:join(out,name+'.png')});
  await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>{const b=document.querySelector('.enter-button');return !!b&&!b.disabled&&b.getClientRects().length>0;},undefined,{timeout:70000});
  await page.locator('[data-role=alina]').tap();await wait(()=>document.querySelector('[data-role=alina]').getAttribute('aria-pressed')==='true');
  await page.locator('.enter-button').tap();await wait(()=>window.__packets.some(p=>p.type==='ready'&&p.role==='alina'));
  await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await wait(()=>!!document.querySelector('#game-canvas')?.dataset.yardQA);
  if(mode==='drink'){
   peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const packets=[];
   peer.on('message',raw=>packets.push(JSON.parse(raw.toString())));await once(peer,'open');
   const send=p=>peer.send(JSON.stringify(p)),take=async(fn)=>{for(let i=0;i<500;i++){const p=packets.find(fn);if(p)return p;await new Promise(r=>setTimeout(r,40));}throw Error('Missing peer packet');};
   send({type:'auth',role:'vlad',code:files.access.vlad});await take(p=>p.type==='ready');
   send({type:'job_start',job:'vibeSite',device:'desktop'});
   const task=await take(p=>p.type==='task_started'&&p.command?.type==='job_approach');
   send({type:'pair_arrival',taskId:task.taskId,group:task.arrivalGroup});
   await wait(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.activeShifts.vlad?.homeDevice==='desktop'&&p.state.characters.vlad.pose==='work'));
   await page.locator('.person[data-id=vlad]').tap();
   await page.locator('[data-work-drink-shortcut]').waitFor({state:'visible'});
   await shot('01-partner-shortcut');await page.locator('[data-work-drink-shortcut]').tap();
   await page.locator('[data-work-drink-option=berrySmoothie]').waitFor({state:'visible'});
   await page.locator('[data-work-drink-option=coffeeNescafeGold]').waitFor({state:'visible'});await shot('02-drink-options');
   await page.locator('[data-work-drink-option=coffeeNescafeGold]').tap();
   await wait(()=>window.__packets.some(p=>p.type==='task_started'&&p.command?.type==='serve_work_coffee'&&p.automatic!==true));
   await wait(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.activeShifts.vlad?.coffeeServed));
   assert.equal(files.load().pantry.coffeeNescafeGold,1);
   await shot('03-delivered');
  }else{
   await page.evaluate(()=>window.__socket.send(JSON.stringify({type:'walk',place:'home',x:1.5,z:9.5})));
   await wait(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA),a=q.actors.alina.body,c=q.pets.simba.position;return Math.hypot(a[0]-1.5,a[2]-9.5)<.12&&Math.hypot(c[0]-1.5,c[2]-9.5)<.12;});
   await page.locator('#showcase-toggle').tap();await page.locator('[data-showcase=alina]').tap();
   await wait(()=>{const c=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose);return c.inspected==='alina'&&!c.moving;});
   await shot('04-simba-passthrough');
  }
  assert.deepEqual(errors,[]);console.log('HOUSEHOLD ACCESS OK',mode);
 }catch(e){if(page){console.error('ACCESS FAILURE',await page.evaluate(()=>({qa:document.querySelector('#game-canvas')?.dataset.yardQA,packets:window.__packets?.filter(p=>['task_started','task_ended','error'].includes(p.type)).slice(-8)})).catch(()=>null));await page.screenshot({path:join(out,mode+'-failure.png')}).catch(()=>{});}throw e;}
 finally{peer?.terminate();await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}
try{await run('drink');await run('cat');}finally{await browser.close();}
