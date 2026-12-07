import {applyFurnishing} from '../server/furnishing.ts';
import {HOME_PLACEMENTS} from '../src/shared/home.ts';
import {applyServiceCommand} from '../server/services.ts';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {addReadyFood} from '../src/shared/readyFood.ts';
import {homeGuestSeats,HOME_PERGOLA_SEATS} from '../src/shared/home.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
const out='/tmp/simourhome-125-contacts',dir=mkdtempSync(join(tmpdir(),'guest-living-125-'));mkdirSync(out,{recursive:true});
let server,browser,now=0;const errors=[];
try{
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.meals.blackTeaCup=2;addReadyFood(s,'meal','blackTeaCup',2,'table');s.meals.toast=2;addReadyFood(s,'meal','toast',2,'table');s.pantry.coffeeNescafeGold=2;s.pantry.homeRedWine=2;
 const paid=applyServiceCommand(s,'alina',{type:'service_connect',service:'netflix'});assert.ok(paid.ok);s=paid.state;const cid=s.furnishing.nextId++;s.furnishing.stored.push({id:cid,sku:'console-ps5',finish:'ivory'});const installed=applyFurnishing(s,'alina',{type:'furniture_place',id:cid,x:HOME_PLACEMENTS.tv.x-.60,z:HOME_PLACEMENTS.tv.z+.04,rotation:0},0);assert.ok(installed.ok);s=installed.state;s.consoleLibrary=['ufc6','itTakesTwo'];const cat=s.pets.simba;cat.energy=30;cat.routine={kind:'sleep',target:0,startedAt:600,until:900,route:{from:{...cat.position},path:[]}};const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>now,tickMs:350}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=alina]').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
 const wait=async(fn,label)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,150));}throw Error('Missing '+label);};
 const advance=async(target)=>{for(let i=0;i<100;i++){const before=gameMinutes(files.load().clock);if(before>=target)return;const delta=Math.min(8,target-before);now+=delta*2000;await wait(()=>gameMinutes(files.load().clock)>before,'clock advance');}throw Error('Clock stalled');};
 const dismiss=async()=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(el=>el.click());}};
 const shot=async n=>{await dismiss();await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90});};
 const view=async name=>{await p.evaluate(name=>document.querySelector('#game-canvas').dataset.wallView=name,name);await p.waitForTimeout(500);};
 await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');
 await p.locator('[data-contact-id=alisa]').click();await p.locator('[data-guest-invite]').click();await p.locator('[data-guest-depart]').waitFor();await p.locator('[data-phone-close]').click();
 const visit=files.load().guestVisits.items[0];await advance(visit.arriveAt+2);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.seated>.99),undefined,{timeout:45000});
 async function contact(){await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('Контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alisa]').click();await p.locator('[data-contact-channel=visit]').click();}
 await contact();await p.locator('[data-guest-sit]').click();
 await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_active'&&e.role==='alina')&&JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.alina?.pose==='sit',undefined,{timeout:85000});
 await contact();await p.locator('[data-guest-move=sofa]:enabled').click();await wait(()=>files.load().guestVisits.items[0].station==='sofa','living transfer');await shot('guest-living-transfer');await p.locator('[data-phone-close]').click();
 await advance(files.load().guestVisits.items[0].arriveAt+2);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.seated>.99&&v.position[2]>1&&v.position[2]<3),undefined,{timeout:30000});
 await p.setViewportSize({width:900,height:700});await view('living');await shot('guest-living-seat');

 const rest=await p.evaluate(()=>window.__qaPackets.findLast(e=>e.type==='task_active'&&e.role==='alina').taskId);await p.evaluate(taskId=>window.__qaSocket.send(JSON.stringify({type:'cancel_task',taskId})),rest);await p.waitForFunction(id=>window.__qaPackets.some(e=>e.type==='task_ended'&&e.taskId===id),rest,{timeout:15000});
 assert.deepEqual(errors,[]);console.log('GUEST_LIVING_TRANSFER_OK');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
