import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {resortTogetherTrip} from '../server/locations.ts';
const out='/tmp/simourhome-070-checkout';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'resort-070-'));let browser,server;const pages=[],errors=[];let simulatedNow=0;
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const booked=resortTogetherTrip(s,'vlad','night',true);assert.ok(booked.ok);
 const fixture=booked.state,door=stationById('resort','resort-exit');
 for(const role of ['vlad','alina']){const p=approachFor(door,role);Object.assign(fixture.characters[role],{x:p.x+(role==='vlad'?-1:1),z:p.z-2,pose:'idle'});}
 const files=openServerFiles(dir);files.save(fixture);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requirePairArrival:true,lifeClock:{now:()=>simulatedNow,tickMs:500},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 async function login(role,width,height){const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});pages.push(p);await p.bringToFront();p.setDefaultTimeout(90000);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;window.__qaConnection=(window.__qaConnection??0)+1;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});await p.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&shopDetailQA=1',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:90000});await p.locator('[data-role='+role+']').first().tap();await p.locator('.enter-button').tap();await p.locator('#auth').waitFor({state:'hidden',timeout:90000});return p;}
 const send=async(p,c)=>{await p.waitForFunction(()=>window.__qaSocket?.readyState===WebSocket.OPEN&&window.__qaPackets.some(p=>p.type==='ready'));return p.evaluate(c=>{window.__qaSocket.send(JSON.stringify(c));return window.__qaConnection;},c);};
 const snap=(p,expr,arg)=>p.waitForFunction(expr,arg,{timeout:90000});
 const shot=async(p,name)=>{await p.bringToFront();const b=await p.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:80,timeout:60000});const base=b.toString('base64');for(let i=0;i<base.length;i+=4000)console.log('RESORT_IMAGE '+name+' '+(i/4000)+' '+base.slice(i,i+4000));};
 const v=await login('vlad',390,844),a=await login('alina',320,568);

 const exit=stationById('resort','resort-exit');
 for(const [p,role] of [[v,'vlad'],[a,'alina']]){
  await p.bringToFront();
  await snap(p,role=>{const s=window.__qaPackets.findLast(p=>(p.type==='ready'||p.type==='snapshot')&&p.state)?.state;return s?.world.places[role]==='resort'&&JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='resort';},role);
 }
 assert.equal(files.load().money,81100);
 await v.bringToFront();await send(v,{type:'approach',place:'resort',station:exit.id});
 await snap(v,()=>{const s=window.__qaPackets.findLast(p=>(p.type==='ready'||p.type==='snapshot')&&p.state)?.state;return s?.world.places.vlad==='home'&&s.world.places.alina==='resort'&&s.world.resort?.guests.length===1;});
 assert.deepEqual(files.load().world.resort?.guests,['alina']);assert.deepEqual(files.load().world.resort?.pets,['verdell','simba']);assert.equal(files.load().world.carDriver,'alina');
 await snap(v,()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='home');await v.locator('#car-ride').waitFor({state:'hidden',timeout:90000});await shot(v,'vlad-home-alina-resort');
 await a.bringToFront();await send(a,{type:'approach',place:'resort',station:exit.id});
 await snap(a,()=>{const s=window.__qaPackets.findLast(p=>(p.type==='ready'||p.type==='snapshot')&&p.state)?.state;return s?.world.places.vlad==='home'&&s.world.places.alina==='home'&&!s.world.resort;});
 assert.equal(files.load().world.resort,undefined);assert.equal(files.load().world.carDriver,undefined);assert.equal(files.load().money,81100);
 await snap(a,()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='home');await a.locator('#car-ride').waitFor({state:'hidden',timeout:90000});
 await snap(a,()=>Object.values(JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets??{}).filter(p=>p.visible).length===2);await shot(a,'both-home-pets');
 assert.deepEqual(errors,[]);console.log('RESORT CHECKOUT MOBILE OK');
}catch(e){for(let i=0;i<pages.length;i++){const p=pages[i];console.log('RESORT_DIAGNOSTIC',i,JSON.stringify(await p.evaluate(()=>({packets:window.__qaPackets?.filter(x=>x.type!=='clock_sync'&&x.type!=='snapshot').slice(-14).map(x=>({type:x.type,role:x.role,taskId:x.taskId,action:x.command?.action,reason:x.reason,message:x.message})),camera:document.querySelector('#game-canvas')?.dataset.cameraPose,actors:JSON.parse(document.querySelector('#game-canvas')?.dataset.yardQA||'{}').actors,visible:document.visibilityState})).catch(()=>null)));await p.screenshot({path:join(out,'failure-'+i+'.jpg')}).catch(()=>{});}throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
