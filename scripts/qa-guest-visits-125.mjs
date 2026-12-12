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
const out='/tmp/simourhome-125-contacts',dir=mkdtempSync(join(tmpdir(),'guest-visual-125-'));mkdirSync(out,{recursive:true});
let server,browser,page,now=0;const errors=[];
try{
 const s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.meals.blackTeaCup=2;addReadyFood(s,'meal','blackTeaCup',2,'table');s.meals.toast=2;addReadyFood(s,'meal','toast',2,'table');s.pantry.coffeeNescafeGold=2;s.pantry.homeRedWine=2;
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>now,tickMs:350}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const p=page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync'))this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}};});
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=alina]').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
 const wait=async(fn,label)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,150));}throw Error('Missing '+label);};
 const advance=async(target)=>{for(let i=0;i<100;i++){const before=gameMinutes(files.load().clock);if(before>=target)return;const delta=Math.min(8,target-before);now+=delta*2000;await wait(()=>gameMinutes(files.load().clock)>before,'clock advance');}throw Error('Clock stalled');};
 const dismiss=async()=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(el=>el.click());}};
 const shot=async n=>{await dismiss();await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90});};
 const openFold=async name=>{const fold=p.locator('[data-contact-fold='+name+']');await fold.waitFor({state:'visible'});if(!await fold.evaluate(el=>el.open))await fold.locator('summary').click();};
 const view=async name=>{await p.evaluate(name=>document.querySelector('#game-canvas').dataset.wallView=name,name);await p.waitForTimeout(500);};
 await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');
 await p.locator('[data-contact-id=alinaMom]').click();await openFold('meeting-actions');await p.locator('[data-guest-invite]').click();await p.locator('[data-guest-depart]').waitFor();await shot('mom-guest-invite');
 await p.locator('[data-phone-back]').click();await p.locator('[data-contact-id=alisa]').click();await openFold('meeting-actions');await p.locator('[data-guest-invite]').click();await p.locator('[data-guest-depart]').waitFor();
 await p.locator('[data-phone-back]').click();await p.locator('[data-contact-id=sonya]').click();await openFold('meeting-actions');assert.ok(await p.locator('[data-guest-invite]').isDisabled());await shot('guest-capacity');
 const visits=files.load().guestVisits.items;assert.equal(visits.length,2);
 await p.locator('[data-phone-close]').click();
 await advance(visits[0].startAt+Math.floor((visits[0].arriveAt-visits[0].startAt)/2));
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alinaMom'&&v.loaded&&v.visible&&v.phase==='walking'),undefined,{timeout:45000});
 await view('yard-wide');await shot('guest-walking');
 await advance(Math.max(...visits.map(v=>v.arriveAt))+2);
 await p.waitForFunction(()=>{const v=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]');return v.length===2&&v.every(x=>x.visible&&x.phase==='visiting'&&x.seated>=.99);},undefined,{timeout:45000});
 const actual=await p.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.guestQA));
 for(const v of visits){const a=actual.find(x=>x.contact===v.contact);assert.equal(a.asset,v.contact==='alinaMom'?'approved-mom':'individual');const seat=HOME_PERGOLA_SEATS[v.slot],goal=seat.position;assert.ok(Math.hypot(a.position[0]-goal.x,a.position[2]-goal.z)<.03);assert.ok(Math.abs(a.hip[1]-(seat.seatTop+.113))<.035,JSON.stringify(a));}
 await p.setViewportSize({width:900,height:700});await view('home-pergola-seat');await shot('two-guests-seated');await view('home-pergola-top');await shot('two-guests-top');await p.setViewportSize({width:390,height:844});await view('home-pergola-mobile');await shot('two-guests-mobile');
 await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alinaMom]').click();
 await p.locator('[data-contact-channel=visit]').click();
 await openFold('topics');assert.ok(await p.locator('[data-contact-topic=cook]').isDisabled());await p.waitForTimeout(600);assert.equal(files.load().contactMailbox.items.alina.filter(e=>e.channel==='visit').length,0);
 await dismiss();await p.locator('[data-guest-sit]').click();
 await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_active'&&e.role==='alina')&&JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.alina?.pose==='sit',undefined,{timeout:85000});
 await p.setViewportSize({width:900,height:700});await view('home-pergola-seat');await shot('host-with-guests');await p.setViewportSize({width:390,height:844});
 await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alinaMom]').click();await p.locator('[data-contact-channel=visit]').click();await openFold('topics');await p.locator('[data-contact-topic=cook]').click();
 await p.locator('.contact-bubble.theirs').waitFor();assert.match(await p.locator('.contact-bubble.theirs').last().textContent(),/блюдо/);assert.equal(files.load().contactMailbox.items.alina.filter(e=>e.channel==='visit').length,1);await shot('mom-in-person-cooking-talk');
 await p.locator('[data-group-conversation] summary').click();await p.locator('[data-group-topic=group_food]').scrollIntoViewIfNeeded();await shot('group-conversation-options');await p.locator('[data-group-topic=group_food]').click();await wait(()=>files.load().contactMailbox.items.alina.some(e=>e.topic==='group_food'&&e.group),'group conversation saved');await p.waitForFunction(()=>Array.from(document.querySelectorAll('.contact-bubble.theirs')).some(e=>e.textContent.startsWith('Алиса: ')));await p.locator('.contact-bubble.theirs').last().scrollIntoViewIfNeeded();await shot('group-conversation-replies');assert.equal(files.load().contactMailbox.items.alina.filter(e=>e.topic==='group_food').length,1);
 const priorEnd=files.load().guestVisits.items.find(v=>v.contact==='alinaMom').endAt;await p.locator('[data-guest-extend]').click();await wait(()=>files.load().guestVisits.items.find(v=>v.contact==='alinaMom').endAt>priorEnd,'extended visit');assert.equal(files.load().guestVisits.items.find(v=>v.contact==='alinaMom').endAt,priorEnd+60);
 const stockBefore=files.load().meals.blackTeaCup;await p.locator('[data-guest-drink=blackTeaCup]').click();await p.getByText('Гость сейчас пьёт напиток',{exact:true}).waitFor();assert.equal(files.load().meals.blackTeaCup,stockBefore-1);await shot('guest-drink-menu');
 await p.locator('[data-phone-close]').click();await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alinaMom'&&v.drinking&&v.cupVisible),undefined,{timeout:15000});await view('home-pergola-mobile');await shot('guest-drinking');
 await advance(files.load().guestVisits.items.find(v=>v.contact==='alinaMom').drink.until);
 await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alinaMom]').click();await p.locator('[data-contact-channel=visit]').click();
 await p.getByText('Выбрать блюдо',{exact:true}).click();await p.locator('[data-guest-meal=toast]').click();await p.getByText('Гость сейчас ест',{exact:true}).first().waitFor();assert.equal(files.load().meals.toast,1);await shot('guest-meal-menu');await p.locator('[data-phone-close]').click();
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alinaMom'&&v.eating&&v.plateVisible&&!v.cupVisible),undefined,{timeout:15000});await view('home-pergola-mobile');await shot('guest-eating');
 await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alisa]').click();await p.locator('[data-contact-channel=visit]').click();await p.getByText('Приготовить кофе гостю',{exact:true}).click();await p.locator('[data-guest-coffee=coffeeNescafeGold]').click();await p.getByText('Гость сейчас пьёт напиток',{exact:true}).waitFor();assert.equal(files.load().pantry.coffeeNescafeGold,1);await shot('guest-coffee-menu');await p.locator('[data-phone-close]').click();await p.waitForFunction(()=>{const v=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]');return v.some(x=>x.contact==='alinaMom'&&x.eating&&x.plateVisible)&&v.some(x=>x.contact==='alisa'&&x.drinking&&x.cupVisible);},undefined,{timeout:15000});await view('home-pergola-mobile');await shot('guest-coffee-and-meal');
 await advance(files.load().guestVisits.items.find(v=>v.contact==='alinaMom').meal.until);await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alinaMom]').click();await p.locator('[data-contact-channel=visit]').click();await p.getByText('Другие напитки',{exact:true}).click();const oldMenu=await p.locator('[data-guest-alcohol=homeRedWine]').elementHandle();const beforeExchange=files.load().contactMailbox.items.alina.length;await openFold('topics');await p.locator('[data-contact-topic]:enabled').first().click();await wait(()=>files.load().contactMailbox.items.alina.length>beforeExchange,'conversation updates while menu open');await p.waitForFunction(e=>!e.isConnected,oldMenu);assert.ok(await p.locator('[data-guest-alcohol=homeRedWine]').isVisible(),'expanded drinks menu survives contact snapshot redraw');await p.locator('[data-guest-alcohol=homeRedWine]').click();await p.getByText('Гость сейчас пьёт напиток',{exact:true}).waitFor();assert.equal(files.load().pantry.homeRedWine,1);await p.locator('[data-phone-close]').click();await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alinaMom'&&v.drinking&&v.glassVisible&&!v.cupVisible),undefined,{timeout:15000});await view('home-pergola-mobile');await shot('guest-glass');
 await advance(files.load().guestVisits.items.find(v=>v.contact==='alinaMom').drink.until);
 await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alisa]').click();await p.locator('[data-contact-channel=visit]').click();await p.locator('[data-guest-extend]').click();await wait(()=>files.load().guestVisits.items.find(v=>v.contact==='alisa').endAt>visits[1].endAt,'extend second guest');
 await p.locator('[data-contact-channel=visit]').click();
 await p.locator('[data-guest-dice-start]').click();
 await p.locator('[data-guest-dice=playing]').waitFor();
 const moneyBeforeDice=files.load().money;
 for(let i=0;i<3;i++){
  await p.locator('[data-guest-dice-roll]:enabled').click();
  await wait(()=>files.load().guestVisits.items.find(v=>v.contact==='alisa').dice.rounds.length===i+1,'dice round');
  if(i===0){
   await p.locator('[data-phone-close]').click();
   await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.diceVisible&&v.diceRolling),undefined,{timeout:15000});
   await shot('guest-dice-table-rolling');await p.setViewportSize({width:900,height:700});await view('home-pergola-top');
  }
  await advance(files.load().guestVisits.items.find(v=>v.contact==='alisa').dice.rounds.at(-1).until);
  if(i===0){
   await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alisa'&&v.diceVisible&&!v.diceRolling),undefined,{timeout:15000});
   await shot('guest-dice-table-result');await p.setViewportSize({width:390,height:844});await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('Контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alisa]').click();await p.locator('[data-contact-channel=visit]').click();
  }
 }
 await p.locator('[data-guest-dice=done]').waitFor();await shot('guest-dice-final-score');assert.equal(files.load().money,moneyBeforeDice);
 await p.locator('[data-phone-back]').click();await p.locator('[data-contact-id=alinaMom]').click();await p.locator('[data-contact-channel=visit]').click();await p.locator('[data-guest-move=yardTable]').click();await p.getByText('Гость идёт на веранду',{exact:true}).waitFor();await shot('guest-veranda-move-menu');await p.locator('[data-phone-close]').click();
 const transfer=files.load().guestVisits.items.find(v=>v.contact==='alinaMom');assert.equal(transfer.station,'yardTable');await advance(transfer.arriveAt+1);await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alinaMom'&&v.phase==='visiting'&&v.seated>.99&&v.position[2]>5),undefined,{timeout:15000});const target=homeGuestSeats('yardTable')[transfer.slot];const rendered=await p.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.guestQA).find(v=>v.contact==='alinaMom'));assert.ok(Math.hypot(rendered.position[0]-target.position.x,rendered.position[2]-target.position.z)<.03);await view('home-veranda');await shot('guest-veranda-arrival');await view('home-veranda-guests');await shot('guest-veranda-face-close');
 await dismiss();await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id=alinaMom]').click();await p.locator('[data-contact-channel=visit]').click();
 await p.locator('[data-guest-depart]').click();await p.getByText('Гость уходит',{exact:true}).waitFor();await shot('guest-departure');
 const leaving=files.load().guestVisits.items.find(v=>v.contact==='alinaMom');assert.equal(leaving.phase,'leaving');
 await p.locator('[data-phone-close]').click();await advance(leaving.arriveAt);
 await p.waitForFunction(()=>!JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact==='alinaMom'),undefined,{timeout:20000});
 assert.equal(files.load().guestVisits.items.length,1);assert.deepEqual(errors,[]);console.log('GUEST_VISITS_REAL_ROUTE_OK');
}catch(e){if(page)await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});throw e;}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
