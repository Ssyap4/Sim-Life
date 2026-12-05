import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const mode=process.argv[2]??'cabana',resident=process.argv.includes('--alina')?'alina':'vlad';const station='resort-'+(mode==='breakfast'?'pool':mode==='food'?'grill':mode==='terrace'?'terrace':mode==='massage'||mode==='stones'||mode==='aroma'?'massage':'cabana'),action=mode==='breakfast'?'resortFloatingBreakfast':mode==='food'?'resortCook-salmon':mode==='terrace'?'resortBreakfast':mode==='stones'?'resortStones':mode==='aroma'?'resortAroma':mode==='massage'?'resortMassage':'resortCabana';const out='/tmp/simourhome-resort-122-'+mode;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'resort-water-070-'));let browser,server,p;const errors=[];
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock.day=2;s.clock.minute=490;const now=gameMinutes(s.clock);s.world.carDriver='vlad';s.world.places={vlad:'resort',alina:'resort'};s.world.resort={pass:'night',from:now-10,until:now+1430,guests:['vlad','alina'],eaten:{},raw:{salmon:1},cooked:{pork:2,salmon:2}};
 for(const role of ['vlad','alina'])Object.assign(s.characters[role],approachFor(stationById('resort',station),role));
 const files=openServerFiles(dir);files.save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:.65,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});p=await browser.newPage({viewport:resident==='alina'?{width:320,height:568}:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(90000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error|VALIDATE_STATUS|GL_INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});await p.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&shopDetailQA=1',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled);await p.locator('[data-role='+resident+']').first().tap();await p.locator('.enter-button').tap();await p.locator('#auth').waitFor({state:'hidden'});
 const send=c=>p.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),c);const snap=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:90000});const shot=async(name)=>{const b=await p.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:80,timeout:60000});console.log('Captured',name,b.length);};

 await snap(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='resort');
 await p.evaluate(mode=>document.querySelector('#game-canvas').dataset.shopDetailView=mode==='food'?'grill':mode==='stones'||mode==='aroma'?'massage':mode,mode);await p.waitForTimeout(1000);await shot('01-zone');
 await send({type:'local_activity',station,action});
 await snap(a=>window.__qaPackets.some(p=>p.type==='task_started'&&p.command?.action===a),action);
 await snap(({resident,mode})=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.[resident];return a?.activity===(mode==='food'?'grill':['massage','stones','aroma'].includes(mode)?'spaMassage':mode==='cabana'?'spaRecline':'eat');},{resident,mode});
 await p.waitForTimeout(1500);await shot('02-action');
 const id=await p.evaluate(r=>window.__qaPackets.filter(p=>p.type==='task_started'&&p.role===r).at(-1).taskId,resident);
 if(mode==='food'){await snap(id=>window.__qaPackets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.outcome==='completed'),id);assert.equal(files.load().world.resort.cooked.salmon,4);await p.evaluate(()=>document.querySelector('#game-canvas').dataset.shopDetailView='terrace');await send({type:'local_activity',station:'resort-terrace',action:'resortEat-salmon'});await snap(()=>window.__qaPackets.some(p=>p.type==='resort_rest_drink'&&p.drink==='resortEat-salmon'&&p.remainingMs>0));await p.waitForTimeout(1000);await shot('03-salmon-served');await snap(()=>window.__qaPackets.some(p=>p.type==='resort_rest_drink'&&p.drink==='resortEat-salmon'&&p.remainingMs===0));assert.equal(files.load().world.resort.cooked.salmon,3);await p.locator('[data-social-finish]').tap();}else if(mode==='breakfast'){await snap(r=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.[r]?.drink?.visible,resident);await shot('03-floating-coffee');await snap(id=>window.__qaPackets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.outcome==='completed'),id);assert.equal(files.load().money,99050);assert.equal(files.load().world.resort.eaten[resident].length,1);await shot('04-breakfast-finished');}else if(['massage','stones','aroma'].includes(mode)){await p.waitForTimeout(2000);await shot('03-therapist');await send({type:'cancel_task',taskId:id});}
 else{assert.ok(await p.locator('[data-social-finish]').isVisible());
  if(mode==='cabana'){
    await p.locator('[data-rest-drink-choice]').selectOption('resortCabanaEat-salmon');await p.locator('[data-rest-drink-order]').tap();
    await snap(r=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.[r];return a?.pose==='sit'&&a?.activity==='eat';},resident);await p.waitForTimeout(1000);await shot('03-cabana-meal');
    await snap(()=>window.__qaPackets.some(p=>p.type==='resort_rest_drink'&&p.drink==='resortCabanaEat-salmon'&&p.remainingMs===0));assert.equal(files.load().world.resort.cooked.salmon,1);
    await p.locator('[data-rest-drink-choice]').selectOption('coffee');await p.locator('[data-rest-drink-order]').tap();
    await snap(r=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.[r];return a?.pose==='sit'&&a?.drink?.visible;},resident);await shot('04-cabana-coffee');
    await snap(()=>window.__qaPackets.some(p=>p.type==='resort_rest_drink'&&p.drink==='coffee'&&p.remainingMs===0));await snap(r=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.[r]?.activity==='spaRecline',resident);await p.waitForTimeout(1000);await shot('05-cabana-restored');assert.equal(files.load().money,99680);
  }
  if(mode==='terrace'){
    await snap(a=>window.__qaPackets.some(p=>p.type==='resort_rest_drink'&&p.drink===a&&p.remainingMs===0),action);
    await shot('03-after-meal');await p.locator('[data-rest-drink-choice]').selectOption('coffee');await p.locator('[data-rest-drink-order]').tap();
    await snap(r=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.[r];return a?.pose==='sit'&&a?.drink?.visible;},resident);await shot('04-coffee');
    await snap(()=>window.__qaPackets.some(p=>p.type==='resort_rest_drink'&&p.drink==='coffee'&&p.remainingMs===0));assert.equal(files.load().money,99680);
  }
  await p.locator('[data-social-finish]').tap();
 }
 await snap(id=>window.__qaPackets.some(p=>p.type==='task_ended'&&p.taskId===id),id);assert.deepEqual(errors,[]);console.log('RESORT 122 MOBILE OK',mode);
}catch(e){if(p){console.log('QA',await p.evaluate(()=>({qa:document.querySelector('#game-canvas')?.dataset.yardQA,packets:window.__qaPackets?.filter(x=>x.type!=='snapshot'&&x.type!=='clock_sync').slice(-8)})).catch(()=>null));await p.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
