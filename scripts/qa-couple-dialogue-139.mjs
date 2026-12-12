import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {applyWorld} from '../server/locations.ts';
import {coffeehouseResidentSeat} from '../src/shared/coffeehouseService136.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-couple-139';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'couple-139-'));let browser,server;
const errors=[];
try{
 let s=initialState();s.clock.minute=900;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const table='coffeehouse-company';
 for(const role of ['vlad','alina']){
  s.world.places[role]='coffeehouse';Object.assign(s.characters[role],coffeehouseResidentSeat(table,role).approach,{pose:'idle'});
  const r=applyWorld(s,role,{type:'coffeehouse_sit',table,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;
  s.contactInbox.lastAt[role]=gameMinutes(s.clock);
 }
 for(const role of ['vlad','alina']){
  const r=applyWorld(s,role,{type:'coffeehouse_order',item:'cappuccino',confirmedPrice:260,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;
 }
 s.clock=clockAt(Math.max(...['vlad','alina'].map(role=>s.coffeehouse.seats[role].orders[0].readyAt)));
 for(const role of ['vlad','alina']){
  const r=applyWorld(s,role,{type:'coffeehouse_consume',id:s.coffeehouse.seats[role].orders[0].id,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;
  s.contactInbox.lastAt[role]=gameMinutes(s.clock);
 }
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:.6,lifeClock:{now:()=>0,tickMs:350},socialTtlMs:90000});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const login=async(role,width,height)=>{
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
  await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await p.locator('#game-canvas').evaluate(e=>e.dataset.wallView='coffeehouse-table');

  for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
  return p;
 };
 const v=await login('vlad',390,844),a=await login('alina',320,568);
 for(const [role,p] of [['vlad',v],['alina',a]]){
  try{await p.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA??'{}').actors;return q?.vlad?.pose==='sit'&&q?.alina?.pose==='sit';},undefined,{timeout:45000});}
  catch(e){console.log('COUPLE_POSE_FAILURE',role,await p.locator('#game-canvas').evaluate(e=>({actors:JSON.parse(e.dataset.yardQA??'{}').actors,camera:e.dataset.cameraPose})),JSON.stringify(files.load().coffeehouse));await p.screenshot({path:join(out,'pose-failure-'+role+'.png')});throw e;}
 }
 await v.locator('#venue-table-btn').click({timeout:15000});
 const shortcut=v.locator('[data-table-nearby-talk=coffeehouse]');await shortcut.waitFor();await shortcut.evaluate(e=>e.click());
 const search=v.getByRole('searchbox',{name:'Найти тему разговора'});await search.fill('всякой ерунде');
 const action='nearTalk:couple139:sofaBanter',topic=v.locator('[data-near-talk="'+action+'"]');
 assert.equal(await v.locator('[data-near-talk]').count(),1);
 await v.screenshot({path:join(out,'01-search-390.png')});await topic.evaluate(e=>e.click());
 const first=a.locator('#social-invite');await first.waitFor({state:'visible',timeout:15000});
 assert.equal(await first.locator('[data-social-reply]').count(),6);
 assert.ok(await first.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 const controls=first.locator('footer');
 const within=el=>{const r=el.getBoundingClientRect(),p=el.closest('#social-invite').getBoundingClientRect();return r.top>=p.top&&r.bottom<=p.bottom+1&&r.bottom<=innerHeight;};
 assert.ok(await controls.evaluate(within),'footer must remain visible on 320px');
 const firstList=first.locator('.social-offer-replies');assert.ok(await firstList.evaluate(e=>e.scrollHeight>e.clientHeight));
 await a.screenshot({path:join(out,'02-first-320.png')});
 const pick=first.locator('[data-social-reply="5"]');await pick.scrollIntoViewIfNeeded();await a.screenshot({path:join(out,'03-first-scroll-320.png')});await pick.tap();
 const second=v.locator('#social-invite');await second.getByText('Алина отвечает · твой ход',{exact:true}).waitFor({timeout:15000});
 assert.equal(await second.locator('[data-social-reply]').count(),2);assert.match(await second.innerText(),/талант отдыхать/);
 assert.ok(await second.locator('[data-social-reply="0"]').evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}),'notification must not cover first continuation');
 await v.screenshot({path:join(out,'04-second-390.png')});
 await second.locator('[data-social-reply="1"]').tap();
 await v.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.nearbyConversationQA??'null')?.from==='vlad',undefined,{timeout:15000});
 await v.screenshot({path:join(out,'05-active-390.png')});
 const deadline=Date.now()+45000;while(!files.load().relationship.coupleExchangeMemory?.[action]){assert.ok(Date.now()<deadline,'completed exchange not saved');await new Promise(r=>setTimeout(r,150));}
 const saved=files.load();assert.deepEqual(saved.relationship.coupleExchangeMemory[action],{from:'vlad',first:5,last:1,at:gameMinutes(s.clock)});assert.equal(saved.money,s.money);assert.deepEqual(errors,[]);
 console.log('COUPLE_MOBILE_OK',JSON.stringify(saved.relationship.coupleExchangeMemory[action]));
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
