import {approachFor,stationById} from '../src/shared/locations.ts';
import {outingSeat} from '../src/shared/guestOutings125.ts';
import {applyGuestVisit,advanceGuestVisits} from '../src/shared/guestVisits125.ts';
import {homeSeat} from '../src/shared/home.ts';
import {clockAt} from '../src/shared/life.ts';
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
const out='/tmp/simourhome-125-contacts';mkdirSync(out,{recursive:true});
{const place='venue';
const dir=mkdtempSync(join(tmpdir(),'guest-outing-125-'));let server,browser,now=0;const errors=[];
try{
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.meals.blackTeaCup=2;addReadyFood(s,'meal','blackTeaCup',2,'table');s.meals.toast=2;addReadyFood(s,'meal','toast',2,'table');s.pantry.coffeeNescafeGold=2;s.pantry.homeRedWine=2;
 s.world.places.alina=place;s.world.places.vlad=place;Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle',social:20});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});const files=openServerFiles(dir);files.save(s);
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
 async function contact(){await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('Контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alisa]').click();}
 const sceneShot=async n=>{await p.evaluate(()=>{const canvas=document.querySelector('#game-canvas');for(let el=canvas;el.parentElement;el=el.parentElement){for(const node of el.parentElement.children)if(node!==el&&node instanceof HTMLElement){node.dataset.qaPreviousVisibility=node.style.visibility;node.style.visibility='hidden';}if(el.parentElement===document.body)break;}});try{await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90});}finally{await p.evaluate(()=>document.querySelectorAll('[data-qa-previous-visibility]').forEach(n=>{n.style.visibility=n.dataset.qaPreviousVisibility;delete n.dataset.qaPreviousVisibility;}));}};

 await contact();await p.locator('[data-guest-outing=venue]:enabled').click();await wait(()=>files.load().guestVisits.outing?.place===place,'arena outing');await shot('arena-guest-invitation');await p.locator('[data-phone-close]').click();
 const o=files.load().guestVisits.outing;await advance(o.arriveAt+2);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.visible&&v.seated===0),undefined,{timeout:45000});
 await contact();await p.locator('[data-outing-move=venue-billiards]:enabled').click();await wait(()=>files.load().guestVisits.outing?.station==='venue-billiards','billiards transfer');await shot('arena-billiards-transfer');await p.locator('[data-phone-close]').click();await advance(files.load().guestVisits.outing.arriveAt+2);await contact();const balance=files.load().money;await p.locator('[data-outing-hockey]:enabled').click();await shot('arena-billiards-confirm');assert.equal(files.load().money,balance);
 const count=await p.evaluate(()=>window.__qaPackets.length);await p.locator('[data-outing-hockey-confirm]:enabled').click();await p.locator('[data-phone-close]').click();
 try{await p.waitForFunction(n=>window.__qaPackets.slice(n).some(e=>e.type==='task_active'&&e.role==='alina'),count,{timeout:60000});}catch(e){console.log('BILLIARDS_DIAGNOSTICS',JSON.stringify(await p.evaluate(n=>window.__qaPackets.slice(n).filter(e=>['task_started','task_ended','error','task_queue'].includes(e.type)),count)));await shot('arena-billiards-failed');throw e;}
 const match=files.load().guestVisits.outing.venueMatch;assert.ok(match);assert.equal(match.match.redLabel,'ALISA');assert.equal(files.load().money,balance);
 await p.setViewportSize({width:900,height:700});await view('guest-outing');
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.cue&&v.cueGap<.035),undefined,{timeout:30000});await sceneShot('arena-billiards-playing');
 await advance(match.startedAt+3);await sceneShot('arena-billiards-player-turn');await advance(match.startedAt+5);await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.cue),undefined,{timeout:20000});await sceneShot('arena-billiards-guest-turn');
 await p.waitForFunction(id=>window.__qaPackets.some(e=>e.type==='task_ended'&&e.taskId===id&&e.outcome==='completed'),match.taskId,{timeout:75000});
 await wait(()=>!files.load().guestVisits.outing.venueMatch,'match finished');assert.equal(files.load().money,balance-850);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&!v.cue),undefined,{timeout:15000});
 await sceneShot('arena-billiards-finished');await p.evaluate(()=>window.__qaSocket.send(JSON.stringify({type:'guest_outing_end',contact:'alisa'})));await wait(()=>files.load().guestVisits.outing.phase==='leaving','departure');await advance(files.load().guestVisits.outing.arriveAt);await wait(()=>!files.load().guestVisits.outing,'ended');assert.deepEqual(errors,[]);console.log('GUEST_BILLIARDS_REAL_MATCH_OK');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}}
