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
  const dir=mkdtempSync(join(tmpdir(),'venue-nearby-'));let server,v,a;let virtualNow=0;const errors=[];
  try{
   let s=initialState();s.clock.minute=900;s.money=100000;for(const role of ['vlad','alina'])Object.assign(s.characters[role],{energy:40,comfort:40,mood:40});s.autonomy={vlad:'off',alina:'off'};
   const coffee=venue==='coffeehouse',table=coffee?'coffeehouse-company':'pub-company-left';
   const send=(role,c)=>{const r=applyWorld(s,role,{...c,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
   for(const role of ['vlad','alina']){s.world.places[role]=venue;Object.assign(s.characters[role],coffee?coffeehouseResidentSeat(table,role).approach:pubResidentSeat(table,role).approach,{pose:'idle'});send(role,{type:venue+'_sit',table});}
   const roles=['vlad','alina'];
   for(const role of roles)send(role,{type:venue+'_order',item:coffee?'cappuccino':'zero',confirmedPrice:coffee?260:350});
   s.clock=clockAt(Math.max(...roles.map(role=>s[venue].seats[role].orders[0].readyAt)));
   for(const role of roles)send(role,{type:venue+'_consume',id:s[venue].seats[role].orders[0].id});
   const start=gameMinutes(s.clock),end=s[venue].seats.vlad.orders[0].until;
   assert.equal(end-start,coffee?75:90);assert.equal(s[venue].seats.alina.orders[0].until,end);
   for(const role of ['vlad','alina'])s.contactInbox.lastAt[role]=gameMinutes(s.clock);
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>virtualNow,tickMs:350}});
   v=await login(server,'vlad',errors);a=await login(server,'alina',errors);
   for(const p of [v,a]){
    await p.locator('#game-canvas').evaluate((e,view)=>e.dataset.wallView=view,coffee?'coffeehouse-table':'pub-company');
    try{await p.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA??'{}').actors;return q?.vlad?.pose==='sit'&&q?.alina?.pose==='sit'&&q?.vlad?.drink?.visible&&q?.alina?.drink?.visible;},undefined,{timeout:30000});}catch(e){console.log('VENUE_POSE_FAILURE',venue,await p.locator('#game-canvas').evaluate(e=>e.dataset.yardQA));await p.screenshot({path:join(out,venue+'-nearby-failure.jpg'),type:'jpeg'});throw e;}
    for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
   }
   await v.locator('#venue-table-btn').click({timeout:15000});
   const shortcut=v.locator('[data-table-nearby-talk='+venue+']');await shortcut.waitFor({timeout:15000});await shortcut.evaluate(e=>e.click());
   await v.getByRole('searchbox',{name:'Найти тему разговора'}).fill('Как прошёл день');
   const topic=v.locator('[data-near-talk="nearTalk:day"]');await topic.waitFor({timeout:15000});await v.screenshot({path:join(out,venue+'-nearby-menu.jpg'),type:'jpeg',quality:92});await topic.evaluate(e=>e.click());
   const answer=a.locator('#social-invite [data-social-reply="0"]');await answer.waitFor({timeout:15000});await answer.evaluate(e=>e.click());
   const continuation=v.locator('#social-invite [data-social-reply="0"]');await v.locator('#social-invite').getByText('Алина отвечает · твой ход',{exact:true}).waitFor();await continuation.tap();
   for(const p of [v,a])await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.nearbyConversationQA??'null')?.from==='vlad',undefined,{timeout:15000});
   const now=files.load();assert.deepEqual(now[venue],s[venue]);assert.equal(now.money,s.money);
   const actors=await v.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.yardQA).actors);assert.equal(actors.vlad.pose,'sit');assert.equal(actors.alina.pose,'sit');
   await v.screenshot({path:join(out,venue+'-nearby-active.jpg'),type:'jpeg',quality:92});
   const readActors=()=>v.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.yardQA).actors);
   const advanceTo=async(target)=>{
    while(gameMinutes(files.load().clock)<target){
     const current=gameMinutes(files.load().clock),next=Math.min(target,current+12);
     virtualNow+=(next-current)*2000; // Inject monotonic time only; server processes actual normal-speed minutes.
     const deadline=Date.now()+15000;
     while(gameMinutes(files.load().clock)<next){assert.ok(Date.now()<deadline,'server clock did not advance to '+next);await new Promise(r=>setTimeout(r,150));}
     assert.equal(gameMinutes(files.load().clock),next);
    }
   };
   const checkSeated=async(active)=>{
    for(const p of [v,a])await p.waitForFunction(active=>{
     const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA??'{}').actors;
     return ['vlad','alina'].every(role=>q?.[role]?.pose==='sit'&&q[role].drink?.visible===active);
    },active,{timeout:15000});
   };
   const capture=async(role,label)=>{
    await v.locator('#game-canvas').evaluate((e,role)=>e.dataset.wallView='venue-sip-'+role,role);
    for(let i=0;i<8;i++){const c=v.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
    await v.waitForFunction(role=>{
     const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA??'{}').actors;
     const other=role==='vlad'?'alina':'vlad';return q?.[role]?.drink?.sip>=.9&&q?.[role]?.drink?.rimGap<.07&&q?.[other]?.drink?.sip<.12;
    },role,{timeout:10000});
    const q=await readActors();
    console.log('VENUE_SIP',venue,label,JSON.stringify({vlad:q.vlad.drink,alina:q.alina.drink}));
    await v.screenshot({path:join(out,venue+'-sip-'+label+'.jpg'),type:'jpeg',quality:92});
   };
   await advanceTo(start+1);await capture('vlad','vlad');
   await advanceTo(start+5);await checkSeated(true);await v.locator('#game-canvas').evaluate((e,view)=>e.dataset.wallView=view,coffee?'coffeehouse-table':'pub-company');
   await v.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA??'{}').actors;return q?.vlad?.drink?.sip<.12&&q?.alina?.drink?.sip<.12;},undefined,{timeout:10000});
   const paused=await readActors();for(const role of roles){assert.ok(Number.isFinite(paused[role].drink.tableGap));assert.ok(paused[role].drink.tableGap>-.02,'drink below table in resting pose');}
   await v.screenshot({path:join(out,venue+'-sip-pause.jpg'),type:'jpeg',quality:92});
   // Reopen the occupied table without walking or cancelling either paid drink.
   await v.locator('#venue-table-btn').click();await v.locator('[data-table-nearby-talk='+venue+']').waitFor({timeout:15000});
   assert.deepEqual(files.load()[venue],s[venue]);await checkSeated(true);
   await v.locator('#location-panel .close-actions').click();await v.locator('#location-panel').waitFor({state:'hidden',timeout:15000});
   // Reload the second player's browser against the same saved authoritative session.
   await a.reload({waitUntil:'domcontentloaded'});
   await a.locator('.enter-button:enabled').waitFor({timeout:90000});await a.locator('[data-role=alina]').click();await a.locator('.enter-button').click();await a.locator('#auth').waitFor({state:'hidden',timeout:30000});
   await checkSeated(true);assert.deepEqual(files.load()[venue],s[venue]);assert.equal(files.load().money,s.money);
   await advanceTo(start+9);await capture('alina','alina');
   await advanceTo(end-1);await checkSeated(true);await v.locator('#game-canvas').evaluate((e,view)=>e.dataset.wallView=view,coffee?'coffeehouse-table':'pub-company');
   const before=files.load();assert.equal(before.money,s.money);
   for(const role of roles){assert.deepEqual(before[venue].seats[role].orders,s[venue].seats[role].orders);}
   await advanceTo(end);await checkSeated(false);
   const completed=files.load();assert.equal(completed.money,s.money);
   for(const role of roles){
    assert.equal(completed[venue].seats[role].orders.length,0);
    assert.ok(completed.characters[role].comfort-before.characters[role].comfort>7,'completion reward missing');
    if(coffee)assert.ok(completed.characters[role].energy-before.characters[role].energy>15,'coffee energy missing');
   }
   await advanceTo(end+1);const after=files.load();assert.equal(after.money,s.money);
   for(const role of roles){assert.equal(after[venue].seats[role].orders.length,0);assert.ok(after.characters[role].comfort<=completed.characters[role].comfort+.001,'duplicate completion reward');}
   await v.screenshot({path:join(out,venue+'-sip-completed.jpg'),type:'jpeg',quality:92});
   assert.deepEqual(errors,[]);console.log('VENUE_NEARBY_FULL_SESSION_OK',venue,JSON.stringify({elapsedGameMinutes:end-start,elapsedNormalSpeedSeconds:(end-start)*2,poses:[actors.vlad.pose,actors.alina.pose],money:after.money}));
  }finally{await a?.close();await v?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser.close();}
