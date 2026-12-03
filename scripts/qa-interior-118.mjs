
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {initialState} from '../src/shared/protocol.ts';
import {initialElectronics} from '../src/shared/electronics.ts';
import {COFFEE_DRINKS} from '../src/shared/coffee.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-home-118';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'drinks-118-'));
const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
s.pantry.beansJardin=5;s.pantry.coffeeEgoiste=5;s.pantry.tea=5;s.world.electronics={...initialElectronics(),coffee:'coffeePremium'};
s.furnishing.placed=[{id:1,sku:'sofa-luna',x:-2.36,z:2.02,rotation:2,finish:'oak'}];s.furnishing.soldFixtures=['sofa'];s.furnishing.nextId=2;
const files=openServerFiles(dir);files.save(s);let browser,server,page;const errors=[];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
try{
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}}};});
 const shot=async n=>{await page.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90,timeout:30000});console.log('CAPTURE',n)};
 const send=cmd=>page.evaluate(cmd=>window.__socket.send(JSON.stringify(cmd)),cmd);
 const wait=(type,id)=>page.waitForFunction(({type,id})=>window.__packets.some(p=>p.type===type&&p.taskId===id),{type,id},{timeout:75000});
 const state=()=>page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors.vlad);
 const view=async name=>{await page.evaluate(name=>document.querySelector('#game-canvas').dataset.home118View=name,name);await delay(400);};
 await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&perfQA=1&home118QA=1&lightingExperiment=economy',{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.evaluate(()=>{for(let i=0;i<16;i++){const c=document.querySelector('#message .notice-close');if(!c||!c.getClientRects().length)break;c.click();}});
 await page.evaluate(()=>document.querySelector('#game-canvas').dataset.qaLightOverride='720');
 for(const name of ['gallery-left','gallery-right','lamp-left','lamp-right','bed']){await view(name);await shot(name+'-day');}
 await page.evaluate(()=>document.querySelector('#game-canvas').dataset.qaLightOverride='1320');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cleaningQA??'{}').glow>.5);
 for(const name of ['lamp-left','lamp-right']){await view(name);await shot(name+'-night');}
 assert.deepEqual(errors,[]);console.log('INTERIOR_118_OK');
}catch(e){console.error('QA_ERROR',e);if(page){console.error(await page.evaluate(()=>({packets:window.__packets?.slice(-10).map(p=>({type:p.type,reason:p.reason,message:p.message})),qa:document.querySelector('#game-canvas')?.dataset.yardQA})).catch(()=>null));await page.screenshot({path:join(out,'drink-failure.jpg')}).catch(()=>{});}throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
