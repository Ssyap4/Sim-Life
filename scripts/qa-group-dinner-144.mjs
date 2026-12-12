import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {gameMinutes,clockAt} from '../src/shared/life.ts';
import {addReadyFood} from '../src/shared/readyFood.ts';
import {homeSeat,homeGuestSeats} from '../src/shared/home.ts';
import {applyGuestVisit,advanceGuestVisits} from '../src/shared/guestVisits125.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
import WebSocket from 'ws';
import {once} from 'node:events';
const out='/tmp/simourhome-144-dinner',dir=mkdtempSync(join(tmpdir(),'dinner-144-'));mkdirSync(out,{recursive:true});
let server,browser,page,peer;const errors=[];
try{
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 for(const contact of ['alinaMom','alisa']){const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact});assert.ok(r.ok,r.reason);s=r.state;}
 s.clock=clockAt(Math.max(...s.guestVisits.items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['alina']);
 const r=applyGuestVisit(s,'alina',{type:'guest_group_move144',contact:'alinaMom',station:'table'},true);assert.ok(r.ok,r.reason);s=r.state;
 s.clock=clockAt(Math.max(...s.guestVisits.items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['alina']);
 for(const id of ['toast','omelette','blackTeaCup','mintLemonade']){s.meals[id]=1;addReadyFood(s,'meal',id,1,'table');}
 for(const role of ['alina','vlad'])Object.assign(s.characters[role],homeSeat('table',role).approach,{pose:'sit',energy:90,hunger:80,bladder:90});
 const files=openServerFiles(dir);files.save(s);const at=gameMinutes(s.clock);
 let now=0;
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:.5,lifeClock:{now:()=>now,tickMs:350}});
 peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const packets=[];peer.on('message',raw=>packets.push(JSON.parse(raw.toString())));await once(peer,'open');peer.send(JSON.stringify({type:'auth',role:'vlad',code:files.access.vlad}));
 const wait=async(fn,label)=>{for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,150));}throw Error('Missing '+label);};
 await wait(()=>packets.some(p=>p.type==='ready'),'vlad auth');
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const p=page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=alina]').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
 const open=async()=>{await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alinaMom]').click();await p.locator('[data-contact-channel=visit]').click();};
 const shot=async n=>{await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90});console.log('CAPTURE',n);};
 await open();await p.locator('[data-guest-sit]').click();
 peer.send(JSON.stringify({type:'act',actionId:'tableRest'}));
 await wait(()=>packets.some(p=>p.type==='task_active'&&p.role==='alina')&&packets.some(p=>p.type==='task_active'&&p.role==='vlad'),'both hosts seated sessions');
 await p.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return ['alina','vlad'].every(r=>a?.[r]?.pose==='sit'&&a[r].station==='table');},undefined,{timeout:85000});
 await p.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]');return a.length===2&&a.every(g=>g.loaded&&g.visible&&g.seated>.99);},undefined,{timeout:85000});
 const guests=await p.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.guestQA));for(const g of guests){const v=s.guestVisits.items.find(v=>v.contact===g.contact),target=homeGuestSeats('table')[v.slot];assert.ok(Math.hypot(g.position[0]-target.position.x,g.position[2]-target.position.z)<.03);}
 const captureTable=async name=>{await p.setViewportSize({width:900,height:700});await p.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='home-dining');await p.waitForTimeout(1000);const hide=await p.addStyleTag({content:'#game-canvas ~ * {visibility:hidden!important}'});try{await shot(name);}finally{await hide.evaluate(el=>el.remove());}await p.setViewportSize({width:390,height:844});};
 await captureTable('four-at-table');
 await open();const menu=p.locator('[data-guest-group-serving]');await menu.locator('summary').click();await menu.locator('[data-group-serving-contact=alinaMom]').first().selectOption('meal:toast');await menu.locator('[data-group-serving-contact=alisa]').first().selectOption('meal:omelette');
 await shot('group-food-picker');await menu.locator('[data-group-serve=food]').click();
 await wait(()=>files.load().guestVisits.items.every(v=>v.meal),'both meals committed');assert.equal(files.load().meals.toast,0);assert.equal(files.load().meals.omelette,0);assert.equal(files.load().dirtyDishes.table,2);
 await p.locator('[data-phone-close]').click();await p.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]');return a.length===2&&a.every(g=>g.eating&&g.plateVisible&&Math.abs(g.tablePlateY-.874)<.005&&g.dish===(g.contact==='alinaMom'?'toast':'omelette'));},undefined,{timeout:30000});await captureTable('both-guests-eating');
 // Keep the session seated and advance the real game clock only.
 const mealEnd=Math.max(...files.load().guestVisits.items.map(v=>v.meal.until))+1;
 while(gameMinutes(files.load().clock)<mealEnd){const before=gameMinutes(files.load().clock);now+=Math.min(8,mealEnd-before)*2000;await wait(()=>gameMinutes(files.load().clock)>before,'meal clock step');}
 await open();await p.locator('[data-guest-group-serving] summary').click();await p.locator('[data-group-serving-contact=alinaMom]').first().selectOption('meal:blackTeaCup');await p.locator('[data-group-serving-contact=alisa]').first().selectOption('meal:mintLemonade');await p.locator('[data-group-serve=drink]').click();await wait(()=>files.load().guestVisits.items.every(v=>v.drink),'both drinks committed');
 assert.equal(files.load().meals.blackTeaCup,0);assert.equal(files.load().meals.mintLemonade,0);assert.equal(files.load().dirtyDishes.table,4);assert.equal(files.load().money,100000);
 await p.locator('[data-phone-close]').click();await p.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]');return a.length===2&&a.every(g=>g.drinking&&typeof g.tableDrinkY==='number'&&g.tableDrinkY>=.86&&(g.contact==='alinaMom'?g.cupVisible&&g.drinkItem==='blackTeaCup':g.glassVisible&&g.drinkItem==='mintLemonade'));},undefined,{timeout:30000});await captureTable('both-guests-drinking');assert.deepEqual(errors,[]);console.log('GROUP_DINNER_REAL_CLIENT_OK');
}catch(e){if(page)await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});throw e;}finally{peer?.close();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
