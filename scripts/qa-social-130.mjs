import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {PLACES,floorFor,placeObstacles} from '../src/shared/locations.ts';
import {pointIsClear} from '../src/game/navigation.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {applySocialPlan,advanceSocialPlan} from '../src/shared/socialPlans130.ts';
import {advanceGuestOuting,guestOutings,outingSeat} from '../src/shared/guestOutings125.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const {chromium}=process.env.QA_PLAYWRIGHT?await import(pathToFileURL(process.env.QA_PLAYWRIGHT).href):await import('playwright');
const out=process.env.QA_OUT??join(tmpdir(),'simourhome-social-130');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.QA_CHROME?{executablePath:process.env.QA_CHROME}:{}),args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[];
async function enter(server,role,width=390,height=844){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE_ERROR',role,e.message);});page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE_ERROR',role,m.text().slice(0,400));});page.on('requestfailed',r=>console.log('REQUEST_FAILED',role,new URL(r.url()).pathname,r.failure()?.errorText));
 await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 try{await page.locator('.enter-button:enabled').waitFor({timeout:90000});console.log('AUTH_READY',role,await page.locator('#auth-status').textContent());assert.equal(await page.locator('#access-code').isVisible(),false,'isolated no-code preview expected');await page.locator('[data-role='+role+']').click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:60000});console.log('ENTERED',role);return page;}catch(e){console.log('AUTH_FAILED',role,await page.locator('#auth-status').textContent().catch(()=>''));await page.screenshot({path:join(out,'auth-failed-'+role+'.jpg'),type:'jpeg'}).catch(()=>{});throw e;}
}
async function contacts(p){
 const panel=p.locator('.close-contact-phone');if(await panel.isVisible())return panel;
 if(!await p.locator('#phone-overlay').isVisible())await p.locator('#phone-btn').evaluate(e=>e.click());
 const app=p.locator('[data-phone-app=contacts]');if(!await app.isVisible()){const search=p.locator('[data-phone-search]');await search.fill('Контакты');}
 await app.evaluate(e=>e.click());await panel.waitFor({state:'visible',timeout:15000});return panel;
}
async function section(panel,name){const d=panel.locator('details').filter({has:panel.page().locator('summary').filter({hasText:new RegExp('^'+name+'$')})}).first();await d.waitFor({state:'visible',timeout:15000});await d.evaluate(e=>e.open=true);return d;}
async function button(p,name){const b=p.getByRole('button',{name,exact:true});await b.waitFor({state:'visible',timeout:15000});assert.ok(await b.isEnabled(),name+' disabled');await b.evaluate(e=>e.click());}
async function shot(p,name){await p.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:92});}
try{
 const dir=mkdtempSync(join(tmpdir(),'pair130-browser-'));let server;const pages=[];
 try{
  const s=initialState();s.clock.minute=900;s.autonomy={vlad:'off',alina:'off'};s.money=100000;
  openServerFiles(dir).save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
  const v=await enter(server,'vlad');pages.push(v);const a=await enter(server,'alina',320,568);pages.push(a);
  const pv=await contacts(v),pa=await contacts(a);let d=await section(pv,'Поехать вдвоём');await button(d,PLACES.pub.name);await button(d,'Такси · 350 ₽ за двоих');await shot(v,'01-pair-offer');
  d=await section(pa,'Поехать вдвоём');await d.getByRole('button',{name:'Согласиться и поехать',exact:true}).waitFor();await shot(a,'02-pair-consent');
  assert.equal(openServerFiles(dir).load().money,s.money);
  await button(d,'Согласиться и поехать');
  await Promise.all(pages.map(async p=>{await p.locator('#car-ride').waitFor({state:'visible',timeout:12000});assert.match(await p.locator('#ride-destination').textContent(),/Такси/);}));
  await Promise.all([shot(v,'03-taxi-vlad'),shot(a,'04-taxi-alina')]);for(const p of pages)await p.locator('#car-ride').waitFor({state:'hidden',timeout:20000});
  const after=openServerFiles(dir).load();assert.equal(after.money,s.money-350);assert.deepEqual(after.world.places,{vlad:'pub',alina:'pub'});assert.deepEqual(after.world.carRides.vlad,after.world.carRides.alina);
  console.log('PAIR_TAXI_TWO_CLIENTS_OK');
 }finally{for(const p of pages)await p.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 for(const [place,ids] of [['cafe',['alisa','sonya']],['park',['kuzya','yura']],['venue',['kuzya','yura']]]){
  const role=place==='cafe'?'alina':'vlad',dir=mkdtempSync(join(tmpdir(),'outing130-browser-'));let server,p;
  try{
   let s=initialState();s.clock.minute=900;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
   const r=applySocialPlan(s,role,{type:'social_pub_plan',place,contacts:ids,delay:30});assert.ok(r.ok);s=r.state;s.clock=clockAt(s.pubPlan.startAt);s.world.places[role]=place;advanceSocialPlan(s,[role]);
   const guests=guestOutings(s);assert.equal(guests.length,2);s.clock=clockAt(Math.max(...guests.map(g=>g.arriveAt))+2);advanceGuestOuting(s,[role]);const [a,b]=guests.map(g=>outingSeat(g).position),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2},obs=placeObstacles(place),floor=floorFor(place);let spot;for(let r=0;r<=3&&!spot;r+=.2)for(let i=0;i<32&&!spot;i++){const p={x:mid.x+Math.cos(i*Math.PI/16)*r,z:mid.z+Math.sin(i*Math.PI/16)*r};if(pointIsClear(p,obs,floor)&&[a,b].every(g=>Math.hypot(p.x-g.x,p.z-g.z)>=.9&&Math.hypot(p.x-g.x,p.z-g.z)<=3.8))spot=p;}assert.ok(spot,'Clear host position for both guests');Object.assign(s.characters[role],spot,{pose:'idle'});
   openServerFiles(dir).save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
   p=await enter(server,role);await p.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA??'[]');return q.length===2&&q.every(g=>g.loaded&&g.visible&&g.position.every(Number.isFinite));},undefined,{timeout:60000});
   for(let i=0;i<8;i++){const close=p.locator('.notice-close').first();if(!await close.isVisible())break;await close.evaluate(e=>e.click());}await p.locator('#game-canvas').evaluate(e=>e.dataset.wallView='guest-company');await p.waitForTimeout(500);await shot(p,place+'-guests');
   const panel=await contacts(p);assert.ok((await panel.textContent()).includes('Текущая встреча'));await shot(p,place+'-phone');
   console.log('GUESTS_'+place,await p.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.guestQA).map(g=>({contact:g.contact,position:g.position,seated:g.seated,visible:g.visible}))));
  }finally{await p?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 assert.deepEqual(errors,[]);console.log('SOCIAL_130_REAL_BROWSER_OK');
}finally{await browser.close();}
