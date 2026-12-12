
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {residentialPlace,residentialSpawn,residentialPlan} from '../src/shared/residentialHomes.ts';
import {residentialTalkReady,residentialMealMenu} from '../src/shared/residentialLife134.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-friend-meetings-141';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[];
try{
 for(const [id,role,room,item] of [['alinaMom','alina','kitchen','meal'],['kuzya','vlad','living','coffee']]){
  const dir=mkdtempSync(join(tmpdir(),'res-host141-'));let server,p,clockStart;
  try{
   const s=initialState(),place=residentialPlace(id);s.clock=clockAt(1200);s.money=100000;s.autonomy={vlad:'off',alina:'off'};
   s.world.places[role]=place;s.world.residentialGatherings={[id]:{from:'sofa-1',to:'sofa-1',startedAt:1100}};
   Object.assign(s.characters[role],residentialSpawn(place,role),{pose:'idle',energy:40,hunger:30});
   for(const r of ['vlad','alina'])s.contactInbox.lastAt[r]=gameMinutes(s.clock);
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>clockStart===undefined?0:performance.now()-clockStart,tickMs:250}});
   p=await browser.newPage({viewport:id==='alinaMom'?{width:390,height:844}:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(id+': '+e.message));
   await p.addInitScript(()=>{const Native=window.WebSocket;window.__hostPackets=[];window.__hostSent=[];window.WebSocket=class extends Native{send(data){try{const e=JSON.parse(data);if(e.type!=='auth')window.__hostSent.push(e);}catch{}return super.send(data);}constructor(...a){super(...a);if(this.url.includes('/sync'))this.addEventListener('message',e=>{try{window.__hostPackets.push(JSON.parse(e.data));}catch{}});}};});
   await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
   await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').click();await p.locator('.enter-button').tap();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
   const canvas=p.locator('#game-canvas'),menu=p.locator('[data-friend-world='+id+']');
   const clear=async()=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}};
   const shot=async n=>{await clear();await p.screenshot({path:join(out,'residence-'+id+'-'+n+'.jpg'),type:'jpeg',quality:92,timeout:15000});};
   const view=async name=>{await canvas.evaluate((e,n)=>{delete e.dataset.residentialFrame;e.dataset.residentialView=n;e.dataset.qaLightOverride='720';},name);await p.waitForFunction(n=>document.querySelector('#game-canvas').dataset.residentialFrame===n,name,{timeout:15000});await p.waitForTimeout(300);};
   const tapHost=async name=>{await view(name);await clear();await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.friendPickQA||'[]').some(v=>v.contact===id),id,{timeout:45000});
    const points=await canvas.evaluate((e,id)=>JSON.parse(e.dataset.friendPickQA).filter(x=>x.contact===id).map(x=>x.screen),id);
    for(const [x,y] of points){if(!await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id==='game-canvas',[x,y]))continue;await p.touchscreen.tap(x,y);if(await menu.isVisible())return;const close=p.locator('#actions .close-actions');if(await close.isVisible())await close.click();}
    throw Error('Host cannot be tapped '+id+' '+JSON.stringify(points));};
   await tapHost('owner-close');assert.ok(await p.locator('#phone-overlay').isHidden());assert.equal(await menu.locator('button:disabled').count(),0);
   assert.equal(await menu.locator('[data-residence-action^="seat:"]').count(),3);await shot('01-host-menu');
   clockStart=performance.now();await menu.locator('[data-residence-action="seat:'+room+'"]').tap();
   await p.waitForFunction(()=>window.__hostPackets.some(e=>e.type==='task_active'),undefined,{timeout:90000});
   const to=room==='kitchen'?'dining-1':'sofa-1',position=residentialPlan(place).sockets.find(s=>s.id===to).position;
   await p.waitForFunction(q=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return f?.pose?.seated>.99&&Math.hypot(f.pose.x-q.x,f.pose.z-q.z)<.05;},position,{timeout:90000});
   const viewName=room==='kitchen'?'dining':'owner-close';await tapHost(viewName);
   // The renderer interpolates fractional game minutes; actions are enabled only by a committed server snapshot.
   // Keep the menu open and require it to become usable on its own, without another tap or a forced clock.
   await menu.getByText('Вы рядом · можно общаться',{exact:true}).waitFor({timeout:15000});
   assert.equal(await p.evaluate(()=>window.__hostSent.filter(e=>e.type==='social_finish'||e.type==='task_cancel').length),0,'Opening the host menu must never finish rest');assert.ok(residentialTalkReady(files.load(),role,id),JSON.stringify({clock:files.load().clock,actor:files.load().characters[role],gathering:files.load().world.residentialGatherings[id]}));assert.equal(await menu.locator('button:disabled').count(),0);assert.equal(await menu.locator('[data-guest-invite],[data-guest-outing],[data-personal-meeting]').count(),0);
   await shot('02-seated-menu');const header=await p.locator('#actions .actions-head').boundingBox();assert.ok(header&&header.y>=0&&header.y+header.height<=p.viewportSize().height,'Action menu header is offscreen');
   const topicFold=menu.locator('[data-contact-fold=topics]');if(!await topicFold.evaluate(e=>e.open))await topicFold.locator('summary').tap();
   const topic=topicFold.locator('[data-contact-topic]').first();await topic.tap();await p.waitForFunction(()=>document.querySelector('[data-friend-world] .contact-bubble.theirs')!==null,undefined,{timeout:15000});await shot('03-dialogue');
   const action=item==='meal'?'meal:'+residentialMealMenu(files.load(),role)[0].recipe:'drink:coffee';
   const fold=menu.locator('[data-section="'+(item==='meal'?'meals':'drinks')+'"]');if(!await fold.evaluate(e=>e.open))await fold.locator('summary').tap();
   const before=files.load(),order=menu.locator('[data-residence-action="'+action+'"]');await order.scrollIntoViewIfNeeded();await shot('04-request');await order.tap();
   await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null')?.preparation!==null&&!!JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null')?.preparation,undefined,{timeout:15000});
   const prep=files.load().world.residentialGatherings[id].preparation;assert.ok(prep);assert.equal(files.load().world.residentialGatherings[id].meal,undefined);assert.equal(files.load().characters[role].pose,'sit');
   await view('prep-close');
   await p.waitForFunction(()=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return f?.preparation&&f.actors?.[0]?.preparing;},undefined,{timeout:90000});await p.waitForFunction(()=>document.querySelector('[data-rest-drink-order]')?.textContent?.includes('Готовит'),undefined,{timeout:10000});assert.equal(await p.locator('[data-rest-drink-choice]').inputValue(),prep.item);await shot('05-preparing');
   assert.equal(await p.evaluate(()=>window.__hostPackets.filter(e=>e.type==='resort_rest_drink'&&e.remainingMs>0).length),0);
   await view('kitchen');
   await p.waitForFunction(()=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return !!f?.preparation&&f.pose?.moving&&!f.actors?.[0]?.preparing&&(f.actors?.[0]?.cupVisible||f.actors?.[0]?.plateVisible);},undefined,{timeout:90000});await p.waitForFunction(()=>document.querySelector('[data-rest-drink-order]')?.textContent?.includes('Несёт'),undefined,{timeout:10000});assert.equal(await p.evaluate(()=>window.__hostPackets.filter(e=>e.type==='resort_rest_drink'&&e.remainingMs>0).length),0);await shot('06-carry');
   await view(viewName);await p.waitForFunction(()=>window.__hostPackets.some(e=>e.type==='resort_rest_drink'&&e.remainingMs>0),undefined,{timeout:90000});const served=await p.evaluate(()=>window.__hostPackets.find(e=>e.type==='resort_rest_drink'&&e.remainingMs>0));assert.equal(served.remainingMs,item==='meal'?60000:50000);await p.waitForFunction(()=>/^[0-9]+ с\.$/.test(document.querySelector('[data-rest-drink-order]')?.textContent?.trim()??''),undefined,{timeout:10000});await shot('07-served');
   assert.equal(files.load().characters[role].pose,'sit');assert.equal(files.load().world.residentialGatherings[id].preparation,undefined);
   await p.waitForFunction(()=>window.__hostPackets.some(e=>e.type==='resort_rest_drink'&&e.remainingMs===0),undefined,{timeout:90000});await shot('08-finished');
   const final=files.load();assert.equal(final.money,before.money);assert.deepEqual(final.pantry,before.pantry);
   assert.equal(final.characters[role].pose,'sit');
   assert.ok(item==='meal'?final.characters[role].hunger>before.characters[role].hunger:final.characters[role].energy>before.characters[role].energy);
   console.log('RESIDENTIAL_HOSPITALITY_REAL_OK',id,room,item,JSON.stringify(prep));
  }catch(e){if(p){console.log('RESIDENTIAL_FAILURE',id,await p.evaluate(()=>({packets:window.__hostPackets?.filter(e=>['task_started','task_active','task_finished','task_cancelled','error','resort_rest_drink'].includes(e.type)),sent:window.__hostSent?.slice(-25),owner:document.querySelector('#game-canvas')?.dataset.residentialOwnerQA,pick:document.querySelector('#game-canvas')?.dataset.friendPickQA})));await p.screenshot({path:join(out,'residence-'+id+'-failure.jpg'),type:'jpeg',quality:90}).catch(()=>{});}throw e;}
  finally{await p?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
