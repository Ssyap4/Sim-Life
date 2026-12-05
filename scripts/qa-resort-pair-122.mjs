import {chromium} from 'playwright';
import WebSocket from 'ws';
import {once} from 'node:events';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const mode=process.argv[2]??'pair-breakfast',resident='alina',other='vlad',station=mode==='pair-breakfast'?'resort-pool':mode==='pair-massage'?'resort-massage':'resort-cabana',action=mode==='pair-breakfast'?'resortFloatingBreakfastTogether':mode==='pair-massage'?'resortMassageTogether':'resortCabanaTogether';const out='/tmp/simourhome-resort-122-'+mode;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'resort-water-070-'));let browser,server,p,buddy;const errors=[];
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock.day=2;s.clock.minute=490;const now=gameMinutes(s.clock);s.world.carDriver='vlad';s.world.places={vlad:'resort',alina:'resort'};s.world.resort={pass:'night',from:now-10,until:now+1430,guests:['vlad','alina'],eaten:{},raw:{salmon:1},cooked:{pork:2,salmon:2}};
 for(const role of ['vlad','alina'])Object.assign(s.characters[role],approachFor(stationById('resort',station),role));
 const files=openServerFiles(dir);files.save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:.45,requirePairArrival:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const peerPackets=[];buddy.on('message',raw=>{const q=JSON.parse(String(raw));peerPackets.push(q);if(q.type==='social_pending'&&q.offer?.action===action)buddy.send(JSON.stringify({type:'social_reply',inviteId:q.offer.id,choice:0}));if(q.type==='task_started'&&q.role===other&&q.arrivalGroup!==undefined){const route=q.home?.route,points=route?[route.from,...route.path]:[],length=points.slice(1).reduce((sum,v,i)=>sum+Math.hypot(v.x-points[i].x,v.z-points[i].z),0);setTimeout(()=>{if(buddy.readyState===WebSocket.OPEN)buddy.send(JSON.stringify({type:'pair_arrival',taskId:q.taskId,group:q.arrivalGroup}));},Math.ceil(length/1.8*1000)+400).unref();}});await once(buddy,'open');buddy.send(JSON.stringify({type:'auth',role:other,code:'TEST-LOCAL-NO-CODES'}));
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});p=await browser.newPage({viewport:resident==='alina'?{width:320,height:568}:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(90000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error|VALIDATE_STATUS|GL_INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});await p.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&shopDetailQA=1',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled);await p.locator('[data-role='+resident+']').first().tap();await p.locator('.enter-button').tap();await p.locator('#auth').waitFor({state:'hidden'});
 const send=c=>p.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),c);const snap=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:90000});const shot=async(name)=>{const b=await p.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:80,timeout:60000});console.log('Captured',name,b.length);};


 await snap(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='resort');
 await p.evaluate(mode=>document.querySelector('#game-canvas').dataset.shopDetailView=mode==='pair-breakfast'?'breakfast':mode==='pair-massage'?'massage':'cabana',mode);
 await send({type:'social_propose',action});
 await snap(a=>window.__qaPackets.filter(p=>p.type==='task_started'&&p.command?.action===a).length===2,action);
 const started=await p.evaluate(a=>window.__qaPackets.filter(p=>p.type==='task_started'&&p.command?.action===a),action);const ids=started.map(q=>q.taskId),mine=started.find(q=>q.role===resident).taskId,theirs=started.find(q=>q.role===other).taskId;
 await snap(mode=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;const activity=mode==='pair-breakfast'?'eat':mode==='pair-massage'?'spaMassage':'spaRecline';return a?.vlad?.activity===activity&&a?.alina?.activity===activity;},mode);await p.waitForTimeout(1000);await shot('01-pair-action');
 if(mode==='pair-cabana'){
   await p.locator('[data-rest-drink-choice]').selectOption('resortCabanaEat-salmon');await p.locator('[data-rest-drink-order]').tap();
   buddy.send(JSON.stringify({type:'resort_rest_drink',taskId:theirs,drink:'resortCabanaEat-salmon'}));
   await snap(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.campServing?.held&&a?.alina?.campServing?.held;});await p.waitForTimeout(1000);await shot('02-pair-meal');
   await snap(()=>window.__qaPackets.filter(q=>q.type==='resort_rest_drink'&&q.drink==='resortCabanaEat-salmon'&&q.remainingMs===0).length===2);
   assert.equal(files.load().world.resort.cooked.salmon,0);await snap(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.activity==='spaRecline'&&a?.alina?.activity==='spaRecline';});await shot('03-pair-restored');
   await p.locator('[data-social-finish]').tap();await snap(id=>window.__qaPackets.some(q=>q.type==='task_ended'&&q.taskId===id),mine);assert.ok(!(await p.evaluate(id=>window.__qaPackets.some(q=>q.type==='task_ended'&&q.taskId===id),theirs)));buddy.send(JSON.stringify({type:'social_finish',taskId:theirs}));
 }else if(mode==='pair-breakfast'){await snap(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.drink?.visible&&a?.alina?.drink?.visible;});await shot('02-pair-coffee');}else {await p.waitForTimeout(3000);await shot('02-pair-therapists');}
 await snap(ids=>ids.every(id=>window.__qaPackets.some(q=>q.type==='task_ended'&&q.taskId===id&&q.outcome==='completed')),ids);
 const saved=files.load();assert.equal(saved.money,mode==='pair-breakfast'?98100:mode==='pair-massage'?95200:100000);if(mode==='pair-breakfast')for(const role of ['vlad','alina'])assert.equal(saved.world.resort.eaten[role].length,1);
 await shot('04-completed');assert.deepEqual(errors,[]);console.log('RESORT 122 PAIR OK',mode);
}catch(e){if(p){console.log('QA',await p.evaluate(()=>({qa:document.querySelector('#game-canvas')?.dataset.yardQA,packets:window.__qaPackets?.filter(q=>q.type!=='snapshot'&&q.type!=='clock_sync').slice(-14)})).catch(()=>null));await p.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}
finally{buddy?.terminate();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
