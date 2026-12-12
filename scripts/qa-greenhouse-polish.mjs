import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {GARDEN_WATER,CROPS,growthMinutes} from '../src/shared/garden.ts';
import {stationById} from '../src/shared/locations.ts';
import {applyWorld} from '../server/locations.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-greenhouse-polish';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'greenhouse-polish-'));let browser,server,page;
const errors=[],metrics={},decorOnly=process.argv.includes('--decor-only');
try{
 let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock.day=96;s.clock.minute=750;
 const g=s.garden;g.installed=true;g.equipment={kit:true,can:true,hose:true};g.seeds.tomato=4;g.fertilizer.universal=8;
 const crops=['tomato','cucumber','potato','carrot','onion','garlic','herbs','mint'];
 for(const [i,crop] of crops.entries()){
  const grown=i<2?growthMinutes(crop):Math.round(growthMinutes(crop)*(.55+.05*i));
  g.beds[i].plant={crop,grown,...(i<2?{remaining:CROPS[crop].yield}:{})};
 }
 Object.assign(s.characters.vlad,GARDEN_WATER);
 Object.assign(s.characters.alina,stationById('home','alina-car').approach);
 const trip=applyWorld(s,'alina',{type:'car_travel',place:'garden-shop',car:'mini'},true);assert.ok(trip.ok);s=trip.state;
 Object.assign(s.characters.alina,stationById('garden-shop','garden-equipment').approach);
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 async function login(role,place){
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
  await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
  await p.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&sideWallsQA=1&shopDetailQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:60000});
  await p.locator('[data-role='+role+']').first().tap();await p.locator('.enter-button').tap();
  await p.locator('#auth').waitFor({state:'hidden',timeout:45000});
  await p.waitForFunction(place=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place===place,place,{timeout:60000});
  return p;
 }
 const send=async c=>{await page.waitForFunction(()=>window.__qaSocket?.readyState===WebSocket.OPEN&&window.__qaPackets.some(p=>p.type==='ready'));await page.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),c);};
 const view=async(key,name)=>{await page.evaluate(([key,name])=>document.querySelector('#game-canvas').dataset[key]=name,[key,name]);await page.waitForTimeout(500);};
 const shot=async name=>{
  await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:90});
  metrics[name]=await page.locator('#game-canvas').evaluate(el=>{const r=JSON.parse(el.dataset.resourceReport||'{}');return {calls:r.calls,triangles:r.triangles,geometries:r.geometries,textures:r.textures,buffer:r.buffer};});
 };
 page=await login('vlad','home');
 await page.setViewportSize({width:1000,height:740});await view('wallView','home-swing-greenhouse');const hide=await page.addStyleTag({content:'#game-canvas ~ * {visibility:hidden!important}'});try{await shot('00-swing-and-installed-greenhouse');}finally{await hide.evaluate(el=>el.remove());}await page.setViewportSize({width:390,height:844});
 await view('wallView','garden-inside');await shot('01-greenhouse-inside');
 await view('wallView','garden-exterior');await shot('02-greenhouse-exterior');
 await view('wallView','garden-water');
 await send({type:'approach',place:'home',station:'garden-water'});
 await page.locator('.garden-bed-list').waitFor({state:'visible',timeout:20000});
 assert.equal(await page.locator('[data-garden-bed]').count(),8);
 assert.equal(await page.locator('.garden-bed-progress').count(),8);
 const layout=await page.locator('.garden-options').evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));
 assert.ok(layout.scroll<=layout.client+2,JSON.stringify(layout));await shot('03-greenhouse-overview');
 if(!decorOnly){
 await page.locator('.garden-primary button').first().click();
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='task_started'&&p.role==='vlad'&&p.command?.action==='water'),undefined,{timeout:15000});
 await page.waitForTimeout(2000);await shot('04-watering');
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state?.garden?.waterVersion===1),undefined,{timeout:25000});
 assert.equal(files.load().garden.waterVersion,1);
 await view('wallView','garden-harvest');
 await send({type:'garden_work',action:'harvest',bed:0,version:0});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.activity==='garden',undefined,{timeout:25000});
 await page.waitForTimeout(1300);await shot('05-harvest');
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&!p.state?.garden?.beds[0].plant),undefined,{timeout:20000});
 }
 await page.close();
 page=await login('alina','garden-shop');
 await view('shopDetailView','rear');await shot('06-shop-interior');
 if(decorOnly){await view('shopDetailView','samples');await shot('09-sample-island');}
 await view('shopDetailView','fixture');await shot('07-equipment-display');
 await send({type:'approach',place:'garden-shop',station:'garden-equipment'});
 await page.locator('.garden-product').first().waitFor({state:'visible',timeout:20000});await shot('08-equipment-menu');
 assert.deepEqual(errors,[]);
 console.log('GREENHOUSE_POLISH_VISUAL_OK',JSON.stringify(metrics));
 writeFileSync(join(out,'metrics.json'),JSON.stringify(metrics,null,2));
}catch(e){console.log('VISUAL_DIAGNOSTIC',await page?.evaluate(()=>({packets:window.__qaPackets?.filter(p=>!['snapshot','clock_sync'].includes(p.type)).slice(-8).map(p=>({type:p.type,reason:p.reason,message:p.message,command:p.command,role:p.role})),camera:document.querySelector('#game-canvas')?.dataset.cameraPose})).catch(()=>null));await page?.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
