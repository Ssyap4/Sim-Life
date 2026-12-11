import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {applyWorld} from '../server/locations.ts';
import {coffeehouseResidentSeat} from '../src/shared/coffeehouseService136.ts';
import {pubResidentSeat} from '../src/shared/pubService129.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-coffeehouse-136';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const login=async(server,role,errors)=>{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});return p;
};
try{
 for(const venue of ['coffeehouse','pub']){
  const dir=mkdtempSync(join(tmpdir(),'venue-nearby-'));let server,v,a;const errors=[];
  try{
   let s=initialState();s.clock.minute=900;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
   const coffee=venue==='coffeehouse',table=coffee?'coffeehouse-company':'pub-company-left';
   const send=(role,c)=>{const r=applyWorld(s,role,{...c,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
   for(const role of ['vlad','alina']){s.world.places[role]=venue;Object.assign(s.characters[role],coffee?coffeehouseResidentSeat(table,role).approach:pubResidentSeat(table,role).approach,{pose:'idle'});send(role,{type:venue+'_sit',table});}
   send('vlad',{type:venue+'_order',item:coffee?'cappuccino':'zero',confirmedPrice:coffee?260:350});
   const o=s[coffee?'coffeehouse':'pub'].seats.vlad.orders[0];s.clock=clockAt(o.readyAt);send('vlad',{type:venue+'_consume',id:o.id});
   for(const role of ['vlad','alina'])s.contactInbox.lastAt[role]=gameMinutes(s.clock);
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
   v=await login(server,'vlad',errors);a=await login(server,'alina',errors);
   for(const p of [v,a]){
    await p.locator('#game-canvas').evaluate((e,view)=>e.dataset.wallView=view,coffee?'coffeehouse-table':'pub-company');
    try{await p.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA??'{}').actors;return q?.vlad?.pose==='sit'&&q?.alina?.pose==='sit'&&q?.vlad?.drink?.visible;},undefined,{timeout:30000});}catch(e){console.log('VENUE_POSE_FAILURE',venue,await p.locator('#game-canvas').evaluate(e=>e.dataset.yardQA));await p.screenshot({path:join(out,venue+'-nearby-failure.jpg'),type:'jpeg'});throw e;}
    for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
   }
   const pt=await v.locator('#game-canvas').evaluate((e,k)=>JSON.parse(e.dataset[k]),coffee?'coffeehouseTableScreen':'pubTableScreen');await v.touchscreen.tap(...pt);
   const shortcut=v.locator('[data-table-nearby-talk='+venue+']');await shortcut.waitFor({timeout:15000});await shortcut.evaluate(e=>e.click());
   const topic=v.locator('[data-near-talk="nearTalk:day"]');await topic.waitFor({timeout:15000});await v.screenshot({path:join(out,venue+'-nearby-menu.jpg'),type:'jpeg',quality:92});await topic.evaluate(e=>e.click());
   const answer=a.locator('#social-invite [data-social-reply="0"]');await answer.waitFor({timeout:15000});await answer.evaluate(e=>e.click());
   for(const p of [v,a])await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.nearbyConversationQA??'null')?.from==='vlad',undefined,{timeout:15000});
   const now=files.load();assert.deepEqual(now[venue],s[venue]);assert.equal(now.money,s.money);
   const actors=await v.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.yardQA).actors);assert.equal(actors.vlad.pose,'sit');assert.equal(actors.alina.pose,'sit');
   await v.screenshot({path:join(out,venue+'-nearby-active.jpg'),type:'jpeg',quality:92});assert.deepEqual(errors,[]);console.log('VENUE_NEARBY_OK',venue,JSON.stringify({order:now[venue].seats.vlad.orders[0],poses:[actors.vlad.pose,actors.alina.pose],drink:actors.vlad.drink}));
  }finally{await a?.close();await v?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser.close();}
