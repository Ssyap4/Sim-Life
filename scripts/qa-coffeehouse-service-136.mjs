import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../src/shared/coffeehouseService136.ts';
import {coffeehouseStaffPlan} from '../src/shared/coffeehouseStaff136.ts';
import {coffeehouseItem} from '../src/shared/coffeehouse136.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-coffeehouse-136';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const send=(s,role,c)=>{const r=applyCoffeehouse(s,role,{...c,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);return r.state;};
const build=(scenario)=>{
 let s=initialState();s.clock.minute=900;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 for(const role of ['vlad','alina']){s.world.places[role]='coffeehouse';Object.assign(s.characters[role],coffeehouseResidentSeat('coffeehouse-company',role).approach,{pose:'idle'});s=send(s,role,{type:'coffeehouse_sit',table:'coffeehouse-company'});}
 if(scenario==='party'){
  for(const [role,id] of [['vlad','vanya'],['alina','alisa'],['vlad','kuzya'],['alina','sonya']])s=send(s,role,{type:'coffeehouse_invite',contact:id});
  s.clock=clockAt(Math.max(...s.coffeehouse.guests.map(g=>g.arriveAt))+2);
  return s;
 }
 const item=scenario==='tea'?'jasmine':scenario==='pastry'||scenario==='eating-spoon'?'tiramisu':scenario==='eating-hands'?'croissant':'cappuccino';
 s=send(s,'vlad',{type:'coffeehouse_order',item,confirmedPrice:coffeehouseItem(item).price});
 const o=s.coffeehouse.seats.vlad.orders[0],plan=coffeehouseStaffPlan(item,'coffeehouse-company');
 const phase=scenario==='coffee'?'extract':scenario==='tray'?'serve':scenario;
 if(scenario.startsWith('eating-')){s.clock=clockAt(o.readyAt);s=send(s,'vlad',{type:'coffeehouse_consume',id:o.id});const order=s.coffeehouse.seats.vlad.orders[0];s.clock=clockAt(order.startedAt+Math.floor((order.until-order.startedAt)/2));}
 else if(scenario==='served')s.clock=clockAt(o.readyAt);
 else {const step=plan.steps.find(p=>p.phase===phase);assert.ok(step);s.clock=clockAt(o.prepAt+step.start);}
 return s;
};
try{
 for(const scenario of ['coffee','tea','pastry','tray','served','eating-hands','eating-spoon','party']){
  const dir=mkdtempSync(join(tmpdir(),'coffeehouse-service-'));let server,page,partner;const errors=[];
  try{
   const s=build(scenario);for(const role of ['vlad','alina'])s.contactInbox.lastAt[role]=gameMinutes(s.clock);
   openServerFiles(dir).save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
   page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
   await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   if(scenario==='party'){partner=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});partner.on('pageerror',e=>errors.push(e.message));await partner.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});await partner.locator('.enter-button:enabled').waitFor({timeout:90000});await partner.locator('[data-role=alina]').click();await partner.locator('.enter-button').click();await partner.locator('#auth').waitFor({state:'hidden',timeout:30000});}
   const expected=scenario==='coffee'?'extract':scenario==='tray'?'serve':scenario;
   await page.locator('#game-canvas').evaluate((e,v)=>e.dataset.wallView=v,['coffee','tea','pastry'].includes(scenario)?'coffeehouse-counter':scenario.startsWith('eating-')?'venue-sip-vlad':'coffeehouse-table');
   try{await page.waitForFunction(({scenario,expected})=>{const d=document.querySelector('#game-canvas').dataset,q=JSON.parse(d.coffeehouseBaristaQA??'null');if(!q?.ready||q.bones<10)return false;
     if(scenario==='party'){const g=JSON.parse(d.guestQA??'[]');return g.length===4&&g.every(v=>v.loaded&&v.visible&&v.seated>.99);}
     if(scenario.startsWith('eating-')){const a=JSON.parse(d.yardQA??'{}').actors?.vlad;return a?.pose==='sit'&&a.activity==='eat'&&!a.drink.visible&&q.desserts?.length===1&&q.desserts[0].item===(scenario==='eating-spoon'?'tiramisu':'croissant')&&q.desserts[0].remaining<1&&q.desserts[0].remaining>0;}
     if(scenario==='served')return q.tableServings===1;
     return q.phase===expected&&Number.isFinite(q.contact)&&(scenario!=='tray'||q.tray);
   },{scenario,expected},{timeout:60000});}catch(e){console.log('COFFEEHOUSE_VISUAL_FAILURE',scenario,await page.locator('#game-canvas').evaluate(e=>({barista:e.dataset.coffeehouseBaristaQA,guests:e.dataset.guestQA,actors:e.dataset.yardQA})));await page.screenshot({path:join(out,'coffeehouse-failure-'+scenario+'.jpg'),type:'jpeg'});throw e;}
   for(let i=0;i<8;i++){const c=page.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
   const qa=await page.locator('#game-canvas').evaluate(e=>({barista:JSON.parse(e.dataset.coffeehouseBaristaQA??'null'),guests:JSON.parse(e.dataset.guestQA??'[]'),actors:JSON.parse(e.dataset.yardQA??'null')?.actors}));
   console.log('COFFEEHOUSE_SERVICE_'+scenario,JSON.stringify({barista:qa.barista,guests:qa.guests.map(g=>({contact:g.contact,visible:g.visible,seated:g.seated})),vlad:qa.actors?.vlad?.pose,alina:qa.actors?.alina?.pose}));
   await page.screenshot({path:join(out,'coffeehouse-service-'+scenario+'.jpg'),type:'jpeg',quality:92});
   if(partner){await partner.locator('#game-canvas').evaluate(e=>e.dataset.wallView='coffeehouse-table');await partner.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA??'[]');return q.length===4&&q.every(g=>g.loaded&&g.visible&&g.seated>.99);},undefined,{timeout:60000});
    for(const p of [page,partner]){for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}await p.locator('#venue-table-btn').click({timeout:15000});await p.locator('#location-panel:not([hidden])').waitFor({timeout:15000});}
    await page.locator('details[data-location-section="coffeehouse-pair-talk"] summary').click();await page.locator('[data-coffeehouse-pair-topic="coffeePairSlow"]').evaluate(e=>e.click());await partner.locator('[data-coffeehouse-pair-answer="0"]').waitFor({timeout:15000});await partner.screenshot({path:join(out,'coffeehouse-pair-question.jpg'),type:'jpeg',quality:92});await partner.locator('[data-coffeehouse-pair-answer="0"]').evaluate(e=>e.click());await page.waitForFunction(()=>document.querySelector('[data-location-section="coffeehouse-pair-talk"]')?.textContent.includes('Алина:'),undefined,{timeout:15000});assert.equal(openServerFiles(dir).load().coffeehouse.pairTalk.reply,0);await page.screenshot({path:join(out,'coffeehouse-pair-answer.jpg'),type:'jpeg',quality:92});}
   assert.deepEqual(errors,[]);
  }finally{await partner?.close();await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser.close();}
console.log('COFFEEHOUSE_REAL_BROWSER_SERVICE_OK');
