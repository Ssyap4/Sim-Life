import {openPhoneApp} from './qa-phone-navigation.mjs';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {manualDogBedPlan} from '../src/shared/dogBed.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-postrelease-household';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const report=[];
async function run(mode){
 const dir=mkdtempSync(join(tmpdir(),'household-visual-'));let server,page;
 try{
  const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
  Object.assign(s.pets.verdell,{satiety:95,bladder:95,energy:95,happiness:95});
  if(mode==='bed'){
   const p=manualDogBedPlan(s,'alina');assert.ok(p);
   Object.assign(s.characters.alina,p.placement.owner);s.pets.verdell.position={...p.site.approach};
  }
  if(mode==='stairs'){s.furnishing.stored.push({id:999,sku:'pet-bed-stairs',finish:'sage'});s.furnishing.nextId=1000;}
  openServerFiles(dir).save(s);
  server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:2,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
  page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Native=window.WebSocket;window.__packets=[];window.__arrivals=[];
   window.WebSocket=class extends Native{
    constructor(...args){super(...args);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}}
    send(data){if(this.url.includes('/sync')&&typeof data==='string'){try{const p=JSON.parse(data);if(p.type==='dog_training_arrival'){window.__arrivals.push(p);return;}}catch{}}return super.send(data);}
   };
   window.__releaseArrival=p=>Native.prototype.send.call(window.__socket,JSON.stringify(p));
  });
  await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>{const b=document.querySelector('.enter-button');return !!b&&!b.disabled&&b.getClientRects().length>0;},undefined,{timeout:70000});
    const role=mode==='bed'?'alina':'vlad';
  await page.locator('[data-role='+role+']').first().tap();
  await page.waitForFunction(role=>document.querySelector('[data-role='+role+']')?.getAttribute('aria-pressed')==='true',role);
  await page.locator('.enter-button').tap();
  await page.waitForFunction(role=>window.__packets.some(p=>p.type==='ready'&&p.role===role),role);
  await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await page.waitForFunction(()=>!!document.querySelector('#game-canvas')?.dataset.yardQA,undefined,{timeout:40000});
  if(mode==='stairs'){
   await page.locator('#phone-btn').tap();
   assert.equal(await page.locator('.phone-folder').count(),6);await page.screenshot({path:join(out,'09-phone-home.png')});
   await page.locator('[data-phone-folder=work]').tap();await page.screenshot({path:join(out,'10-phone-work.png')});
   await openPhoneApp(page,'education','tap');await page.locator('[data-education-scope=career]').waitFor();await page.locator('[data-phone-back]').tap();assert.ok(await page.locator('[data-phone-app=jobs]').isVisible());
   await page.locator('[data-phone-back]').tap();await openPhoneApp(page,'furnishing','tap');
   await page.locator('#furnishing-overlay [data-tab=storage]').tap();
   await page.locator('[data-furniture-id="999"]').getByRole('button',{name:/Разместить/}).tap();
   const placement=page.locator('#furnishing-placement');await placement.waitFor({state:'visible'});
   const install=placement.locator('[data-place-apply]');assert.ok(await install.isEnabled());
   await page.waitForTimeout(1600);await page.screenshot({path:join(out,'06-stairs-preview.png')});
   await install.tap();await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.furnishing.placed.some(i=>i.id===999)),undefined,{timeout:15000});
   await page.locator('[data-furnish-close]').tap();await page.screenshot({path:join(out,'07-stairs-installed.png')});
  }
  await page.locator('#pets-btn').click();await page.locator('.pet-tab').filter({hasText:'Верделл'}).click();
  if(mode==='bed'||mode==='stairs'){const rest=page.locator('[data-pet-group=rest]');if(!await rest.evaluate(e=>e.open))await rest.locator('summary').tap();}
  if(mode==='bed'){
   const button=page.getByRole('button',{name:/Уложить на кровать/});await button.scrollIntoViewIfNeeded();
   await page.screenshot({path:join(out,'01-bed-menu.png')});await button.click();
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='task_started'&&p.command?.action==='bedTogether'),undefined,{timeout:12000});
   await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA);return q.pets.verdell.bed.assisted&&q.pets.verdell.bed.progress>.12;},undefined,{timeout:45000,polling:100});
   await page.screenshot({path:join(out,'02-bed-lift.png')});
   await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA);return q.pets.verdell.bed.progress>.99&&q.pets.verdell.bed.body[1]>.6;},undefined,{timeout:45000,polling:100});
   if(!(await page.locator('#showcase-return').isVisible())){await page.locator('#showcase-toggle').click();await page.locator('[data-showcase=verdell]').click();}
   await page.waitForFunction(()=>{const c=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose);return c.inspected==='verdell'&&!c.moving;},undefined,{timeout:35000,polling:200});
   await page.screenshot({path:join(out,'03-bed-rest.png')});
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='task_ended'&&p.outcome==='completed'),undefined,{timeout:30000});
  }else if(mode==='stairs'){
   const button=page.getByRole('button',{name:/Позвать спать вместе/});await button.scrollIntoViewIfNeeded();await button.tap();
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.pets.verdell.routine?.kind==='bedTogether'),undefined,{timeout:15000});
   await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA);return q.pets.verdell.bed.progress>.99;},undefined,{timeout:90000,polling:150});
   await page.screenshot({path:join(out,'08-stairs-dog-on-bed.png')});
  }else{
   await page.locator('details').filter({hasText:'Дрессировка'}).locator('summary').click();
   await page.getByRole('button',{name:/Сидеть/}).click();
   await page.locator('#showcase-toggle').tap();await page.locator('[data-showcase=verdell]').tap();
   const ack=await page.waitForFunction(()=>window.__arrivals[0],undefined,{timeout:90000}).then(h=>h.jsonValue());
   assert.equal(openServerFiles(dir).load().pets.verdell.routine?.training?.awaitingArrival,true);
   if(!(await page.locator('#showcase-return').isVisible())){await page.locator('#showcase-toggle').click();await page.locator('[data-showcase=verdell]').click();}
   await page.waitForFunction(()=>{const c=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose);return c.inspected==='verdell'&&!c.moving;},undefined,{timeout:35000,polling:200});
   await page.screenshot({path:join(out,'04-training-arrived.png')});
   await page.evaluate(p=>window.__releaseArrival(p),ack);
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.pets.verdell.routine?.training&&!p.state.pets.verdell.routine.training.awaitingArrival),undefined,{timeout:10000});
   await page.waitForTimeout(1200);await page.screenshot({path:join(out,'05-training-command.png')});
  }
  assert.deepEqual(errors,[]);report.push({mode,ok:true,visual:await page.locator('#game-canvas').getAttribute('data-yard-q-a').catch(()=>null)});
 }catch(e){if(page)console.error('HOUSEHOLD_FAILURE',await page.evaluate(()=>({qa:document.querySelector('#game-canvas')?.dataset.yardQA,packets:window.__packets?.filter(p=>['ready','snapshot','error','task_started','task_ended'].includes(p.type)).slice(-4).map(p=>p.state?{type:p.type,role:p.role,characters:p.state.characters,pets:p.state.pets}:p),arrivals:window.__arrivals?.slice(-2)})).catch(()=>null));if(page)await page.screenshot({path:join(out,mode+'-failure.png')}).catch(()=>{});throw e;}
 finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}
try{await run('stairs');await run('bed');await run('training');console.log('HOUSEHOLD VISUAL OK');}finally{writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();}
