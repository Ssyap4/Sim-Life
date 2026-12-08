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
for(const place of ['cafe','park']){
const dir=mkdtempSync(join(tmpdir(),'guest-outing-125-'));let server,browser,now=0;const errors=[];
try{
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.meals.blackTeaCup=2;addReadyFood(s,'meal','blackTeaCup',2,'table');s.meals.toast=2;addReadyFood(s,'meal','toast',2,'table');s.pantry.coffeeNescafeGold=2;s.pantry.homeRedWine=2;
 const station=stationById(place,place==='cafe'?'cafe-left':'park-bench');
 s.world.places.alina=place;Object.assign(s.characters.alina,approachFor(station,'alina'),{pose:'idle'});const files=openServerFiles(dir);files.save(s);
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

 await contact();await p.locator('[data-guest-outing='+place+']:enabled').click();await wait(()=>files.load().guestVisits.outing?.place===place,'outing invited');await shot('outing-'+place+'-invitation');await p.locator('[data-phone-close]').click();
 const o=files.load().guestVisits.outing;await advance(o.startAt+1);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.visible),undefined,{timeout:45000});
 await shot('outing-'+place+'-arrival');await advance(o.arriveAt+2);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.seated>.99),undefined,{timeout:45000});
 const n=await p.evaluate(()=>window.__qaPackets.length);
 if(place==='cafe')await p.evaluate(station=>window.__qaSocket.send(JSON.stringify({type:'cafe_seat',station})),o.station);
 else await p.evaluate(station=>window.__qaSocket.send(JSON.stringify({type:'local_activity',action:'rest',station})),o.station);
 try{await p.waitForFunction(n=>window.__qaPackets.slice(n).some(e=>e.type==='snapshot'&&e.state.characters.alina.pose==='sit'),n,{timeout:60000});}catch(e){console.log('OUTING_DIAGNOSTICS',JSON.stringify(await p.evaluate(n=>window.__qaPackets.slice(n).filter(e=>['task_started','task_ended','error'].includes(e.type)),n)));throw e;}
 await advance(gameMinutes(files.load().clock)+1);await wait(()=>files.load().guestVisits.outing.metAt!==undefined,'actual meeting');
 await contact();await p.locator('[data-contact-channel=visit]').click();const topic=p.locator('[data-contact-topic]:enabled').first();await topic.click();await wait(()=>files.load().contactMailbox.items.alina.some(e=>e.contact==='alisa'&&e.channel==='visit'),'real conversation');
 await shot('outing-'+place+'-dialogue');const endBefore=files.load().guestVisits.outing.endAt;const balanceBefore=files.load().money;await p.locator('[data-outing-extend]:enabled').click();await wait(()=>files.load().guestVisits.outing.endAt===endBefore+30,'outing extended');assert.equal(files.load().money,balanceBefore);await shot('outing-'+place+'-extended');await p.locator('[data-phone-close]').click();
 await advance(files.load().guestVisits.outing.relaxSince+10);await wait(()=>files.load().closeContacts.bonds.alisa.alina.memories?.some(m=>m.kind===(place==='park'?'parkRest':'cafeRest')),'shared leisure memory');await contact();await p.locator('[data-contact-memories] summary').click();await p.locator('.contact-memory-row').first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot('outing-'+place+'-memory');await p.locator('[data-phone-close]').click();
 await p.setViewportSize({width:900,height:700});await view('guest-outing');await sceneShot('outing-'+place+'-together');
 if(place==='cafe'){await p.setViewportSize({width:390,height:844});await contact();const balance=files.load().money;const b=p.locator('[data-outing-order=cafeSalmon]');await b.locator('..').locator('summary').click();await b.click();await shot('outing-cafe-order-confirm');assert.equal(files.load().money,balance);await p.locator('[data-outing-order-confirm]:enabled').click();await wait(()=>files.load().guestVisits.outing?.order?.item==='cafeSalmon','guest order');assert.equal(files.load().money,balance-1190);await shot('outing-cafe-order-pending');await p.locator('[data-phone-close]').click();const ready=files.load().guestVisits.outing.order.readyAt;await advance(ready-5);await p.waitForTimeout(800);await advance(ready);await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.eating&&v.plateVisible),undefined,{timeout:45000});await p.setViewportSize({width:900,height:700});await view('guest-outing');await sceneShot('outing-cafe-guest-meal');}
 if(place==='park'){await p.setViewportSize({width:390,height:844});await contact();await p.locator('[data-outing-move=park-swing]:enabled').click();await wait(()=>files.load().guestVisits.outing?.station==='park-swing','swing transfer');await shot('outing-park-swing-transfer');await p.locator('[data-phone-close]').click();await advance(files.load().guestVisits.outing.arriveAt+2);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.swing&&Math.abs(v.swingAngle)>.04),undefined,{timeout:45000});
 await contact();const n2=await p.evaluate(()=>window.__qaPackets.length);await p.locator('[data-outing-join]:enabled').click();await p.locator('[data-phone-close]').click();
 try{await p.waitForFunction(n=>window.__qaPackets.slice(n).some(e=>e.type==='task_active'&&e.role==='alina'),n2,{timeout:60000});}catch(e){console.log('SWING_DIAGNOSTICS',JSON.stringify(await p.evaluate(n=>({events:window.__qaPackets.slice(n).filter(e=>['task_started','task_ended','error','task_queue'].includes(e.type)),actor:JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.alina}),n2)));await shot('outing-park-swing-failure');throw e;}
 await p.setViewportSize({width:900,height:700});await view('guest-outing');await sceneShot('outing-park-swing-together');await p.waitForTimeout(600);await sceneShot('outing-park-swing-second');}
 await p.evaluate(()=>window.__qaSocket.send(JSON.stringify({type:'guest_outing_end',contact:'alisa'})));await wait(()=>files.load().guestVisits.outing.phase==='leaving','departure');
 await advance(files.load().guestVisits.outing.arriveAt);await wait(()=>!files.load().guestVisits.outing,'meeting ended');assert.deepEqual(errors,[]);console.log('GUEST_OUTING_OK',place);
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}}
