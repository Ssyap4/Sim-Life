
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt} from '../src/shared/life.ts';
import {advanceDust,initialDust} from '../src/shared/homeDust.ts';
import {applyFlagship} from '../server/flagship.ts';
import {beginShift,settleCompletedShifts} from '../server/jobs.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-home-118';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'home-118-'));
let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.homeDust=advanceDust(initialDust(),4320);
let result=applyFlagship(s,'vlad',{type:'flagship_accept',contract:'coffee-site'});assert.ok(result.ok);s=result.state;
result=beginShift(s,'vlad','vibeSite','desktop',0,{id:s.flagship.vlad.project.id,stage:0,approach:0});assert.ok(result.ok);s=result.state;
s.clock=clockAt(s.activeShifts.vlad.endsAt);s=settleCompletedShifts(s).state;
result=beginShift(s,'vlad','vibeSite','desktop',0,{id:s.flagship.vlad.project.id,stage:1,approach:0});assert.ok(result.ok);s=result.state;
s.clock=clockAt(s.activeShifts.vlad.endsAt-1);const files=openServerFiles(dir);files.save(s);
let now=0,browser,server,page;const errors=[];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
try{
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>now,tickMs:150},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.text().includes('Career page render failed')||m.text().includes('Cleaner asset unavailable'))errors.push(m.text());});
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{const p=JSON.parse(e.data);window.__packets.push(p);if(p.state)window.__state=p.state;}catch{}});}}};});
 const shot=async n=>{await page.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90,timeout:30000});console.log('CAPTURE',n)};
 const drain=async()=>page.evaluate(()=>{for(let i=0;i<16;i++){const close=document.querySelector('#message .notice-close');if(!close||!close.getClientRects().length)break;close.click();}});
 const view=async name=>{await page.evaluate(name=>document.querySelector('#game-canvas').dataset.home118View=name,name);await delay(350);await shot(name)};
 const step=async min=>{const before=files.load().revision;now+=min*2000;for(let i=0;i<100&&files.load().revision===before;i++)await delay(75);assert.ok(files.load().revision>before,'clock did not advance');await delay(200)};
 await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&perfQA=1&home118QA=1&lightingExperiment=economy',{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await drain();await step(1);
 await page.waitForFunction(()=>window.__state?.flagship.vlad.history.length===1,undefined,{timeout:15000});
 // Real server completion, not a fabricated toast. Navigate through the live event or its history.
 const notice=page.locator('#message .notice-link').filter({hasText:'К карьере'});
 for(let i=0;i<8&&!await notice.isVisible();i++){const x=page.locator('#message .notice-close');if(await x.isVisible())await x.click();else break;}
 if(await notice.isVisible()){await shot('01-notice');await notice.click({timeout:10000});}
 else{await page.locator('#notice-bell').click();const link=page.locator('#notice-history .notice-link').filter({hasText:'К карьере'}).first();await link.click({timeout:10000});}
 const panel=page.locator('#phone-overlay .career-phone');await panel.waitFor({state:'visible',timeout:10000});await shot('02-career-notice');
 assert.ok(await panel.locator('[data-career-tab=projects]').isVisible());
 const close=page.locator('#phone-overlay [data-phone-close]');await close.click({timeout:10000});await page.locator('#phone-overlay').waitFor({state:'hidden'});
 await drain();await page.locator('#phone-btn').click();await page.locator('[data-phone-app=career]').click();await panel.waitFor({state:'visible'});await panel.locator('[data-career-tab=job]').click();await close.click({timeout:10000});await page.locator('#phone-overlay').waitFor({state:'hidden'});console.log('CAREER_NOTICE_AND_CLOSE_OK');
 await drain();await page.locator('#phone-btn').click();await page.locator('[data-phone-search]').fill('клининг');await page.locator('[data-phone-app=home]').click();
 const order=page.locator('[data-cleaning-order]');const before=files.load().money;await order.click();assert.equal(files.load().money,before);await shot('03-cleaning-confirm');await order.click();await page.waitForFunction(()=>window.__state?.cleaning?.phase==='waiting',undefined,{timeout:10000});assert.equal(files.load().money,before-3200);
 await drain();
 for(let i=0;i<60&&files.load().cleaning?.phase!=='cleaning';i++)await step(2);
 assert.equal(files.load().cleaning.phase,'cleaning');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cleaningQA??'{}').visible,undefined,{timeout:30000});
 await view('cleaner');await delay(600);await shot('04-cleaner-motion');await view('cleaner-side');await delay(550);await shot('04-cleaner-side-motion');
 // Check a second working position, then a different room.
 const first=files.load().cleaning.position;for(let i=0;i<35;i++){await step(2);const a=files.load().cleaning;if(a.phase==='cleaning'&&Math.hypot(a.position.x-first.x,a.position.z-first.z)>1)break;}
 const second=files.load().cleaning;assert.equal(second.phase,'cleaning');assert.ok(Math.hypot(second.position.x-first.x,second.position.z-first.z)>1);await view('cleaner-side');await shot('04-cleaner-second-spot');
 await page.locator('#phone-btn').click();await page.locator('[data-phone-search]').fill('клининг');await page.locator('[data-phone-app=home]').click();await shot('05-cleaning-status');await close.click();
 // Same clock and client, explicit diagnostic view only for visual evidence.
 await drain();await page.evaluate(()=>document.querySelector('#game-canvas').dataset.qaLightOverride='720');await view('bed');await view('desk');await view('spare');await view('wing');await view('lamps');
 await page.evaluate(()=>document.querySelector('#game-canvas').dataset.qaLightOverride='1320');
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cleaningQA??'{}').glow>.5);
 await delay(350);await shot('06-lamps-night');
 assert.deepEqual(errors,[]);console.log('HOME_118_OK');
}catch(e){console.error('QA_ERROR',e);if(page){console.error(await page.evaluate(()=>({body:document.body.innerText.slice(0,1700),packets:window.__packets?.filter(p=>p.type!=='clock_sync').slice(-8).map(p=>({type:p.type,reason:p.reason,message:p.message})),qa:document.querySelector('#game-canvas')?.dataset.cleaningQA})).catch(()=>null));await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
