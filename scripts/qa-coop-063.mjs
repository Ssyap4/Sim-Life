import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
const out='/tmp/simourhome-063-coop';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim063-coop-'));let server,browser;
const report={},errors=[],pages={};
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:.025,
 lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 async function enter(role,width,height){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  pages[role]=page;page.on('pageerror',e=>errors.push(role+': '+e.message));
  await page.addInitScript(()=>{
   const Native=window.WebSocket;window.__qaSockets=[];window.__qaReady=0;window.__qaClock=0;window.__qaEvents=[];
   window.WebSocket=class extends Native{constructor(...a){super(...a);if(!this.url.includes('/sync'))return;
    window.__qaSocket=this;window.__qaSockets.push(this);
    this.addEventListener('message',e=>{
     if(window.__qaMute===this){e.stopImmediatePropagation();return;}
     const p=JSON.parse(e.data);
     if(['task_started','task_active','task_ended','error','online','ready'].includes(p.type)){
      window.__qaEvents.push({type:p.type,taskId:p.taskId,role:p.role,outcome:p.outcome,reason:p.reason,message:p.type==='task_ended'?p.message:undefined});if(window.__qaEvents.length>60)window.__qaEvents.shift();
     }
     if(p.type==='ready'){window.__qaReady++;window.__qaState=p.state;window.__qaOnline=p.online;}
     if(p.type==='snapshot')window.__qaState=p.state;
     if(p.type==='online')window.__qaOnline=p.online;
     if(p.type==='clock_sync')window.__qaClock++;
    });
   }};
  });
  await page.goto('http://127.0.0.1:'+server.port+'/',{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('.enter-button:enabled').waitFor({timeout:90000});
  await page.locator('[data-role='+role+']').click();await page.locator('.enter-button').click();
  await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await page.waitForFunction(()=>window.__qaReady===1);
  return page;
 }
 const v=await enter('vlad',390,844),a=await enter('alina',360,780);
 await v.waitForFunction(()=>window.__qaOnline?.length===2);
 await a.waitForFunction(()=>window.__qaOnline?.length===2);
 const initial=await a.evaluate(()=>window.__qaState.revision);
 report.initial=initial;report.phase='muting-vlad';
 await v.evaluate(()=>{window.__qaMute=window.__qaSocket;window.__qaMuteStart=performance.now();});
 report.phase='alina-study';
 await a.evaluate(()=>{window.__qaEvents.length=0;window.__qaSocket.send(JSON.stringify({type:'act',actionId:'alinaStudy'}));});
 // A healthy socket must actually complete the task. Do not equate any
 // incidental state revision (or an error) with a successful action.
 // Numeric polling also avoids depending on background-tab animation frames.
 await a.waitForFunction(()=>window.__qaEvents.some(p=>p.type==='error'||p.type==='task_ended'&&p.role==='alina'),undefined,{timeout:60000,polling:200});
 const event=await a.evaluate(()=>window.__qaEvents.find(p=>p.type==='error'||p.type==='task_ended'&&p.role==='alina'));
 assert.equal(event.type,'task_ended',JSON.stringify(event));
 assert.equal(event.outcome,'completed',JSON.stringify(event));
 assert.ok(await a.evaluate(id=>window.__qaEvents.some(p=>p.type==='task_started'&&p.taskId===id&&p.role==='alina'),event.taskId),'matching task start');
 await a.waitForFunction(rev=>window.__qaState.revision>rev,initial,{timeout:60000,polling:200});
 const updated=await a.evaluate(()=>window.__qaState.revision);
 report.updated=updated;report.phase='vlad-recovery';
 await v.waitForFunction(()=>window.__qaReady===2&&window.__qaOnline?.length===2,undefined,{timeout:90000,polling:200});
 await v.waitForFunction(rev=>window.__qaState.revision>=rev,updated,{timeout:60000,polling:200});
 assert.equal(await a.evaluate(()=>window.__qaSockets.length),1);
 assert.equal(await v.evaluate(()=>window.__qaSockets.length),2);
 assert.equal(await v.evaluate(()=>window.__qaMute.readyState),3);
 assert.equal(await v.evaluate(()=>window.__qaState.money),await a.evaluate(()=>window.__qaState.money));
 assert.ok(!(await v.locator('#message').textContent()).includes('Соединение потеряно'),'resolved connection warning must not remain on screen');
 await v.locator('#phone-btn').tap();await v.locator('#phone-overlay').waitFor({state:'visible'});
 await a.locator('#phone-btn').tap();await a.locator('#phone-overlay').waitFor({state:'visible'});
 await v.screenshot({path:join(out,'vlad-recovered.png')});await a.screenshot({path:join(out,'alina-continuous.png')});
 // Real browser offline/online events must stop input, then recover without
 // refreshing the page or disconnecting the other player.
 report.phase='browser-offline';
 await v.context().setOffline(true);
 const notice=v.locator('.connection-notice');
 await notice.waitFor({state:'visible',timeout:15000});
 assert.equal(await v.locator('#app').evaluate(el=>el.inert),true);
 assert.equal(await notice.locator('button').isDisabled(),true);
 assert.ok(await notice.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}));
 await v.screenshot({path:join(out,'vlad-offline.png')});
 await a.waitForFunction(()=>window.__qaOnline?.length===1,undefined,{timeout:30000,polling:200});
 await v.context().setOffline(false);
 await v.waitForFunction(()=>window.__qaReady===3&&window.__qaOnline?.length===2,undefined,{timeout:60000,polling:200});
 await notice.waitFor({state:'hidden',timeout:10000});
 assert.equal(await v.locator('#app').evaluate(el=>el.inert),false);
 assert.equal(await a.evaluate(()=>window.__qaSockets.length),1);
 assert.equal(await v.evaluate(()=>window.__qaState.money),await a.evaluate(()=>window.__qaState.money));
 report.phase='cached-page-return';
 await v.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
 await notice.waitFor({state:'visible',timeout:10000});
 await a.waitForFunction(()=>window.__qaOnline?.length===1,undefined,{timeout:30000,polling:200});
 await v.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
 await v.waitForFunction(()=>window.__qaReady===4&&window.__qaOnline?.length===2,undefined,{timeout:60000,polling:200});
 await notice.waitFor({state:'hidden',timeout:10000});
 assert.equal(await v.locator('#app').evaluate(el=>el.inert),false);
 assert.equal(await a.evaluate(()=>window.__qaSockets.length),1);
 await v.locator('#phone-btn').tap();await v.locator('#phone-overlay').waitFor({state:'visible'});
 report.offlineRecovery=true;report.cachedPageRecovery=true;report.phase='complete';
 Object.assign(report,{initial,updated,vladRevision:await v.evaluate(()=>window.__qaState.revision),vladSockets:4,alinaSockets:1,clockPackets:await a.evaluate(()=>window.__qaClock),bothOnline:true,elapsedMs:await v.evaluate(()=>performance.now()-window.__qaMuteStart)});
 assert.deepEqual(errors,[]);console.log(JSON.stringify(report));
}catch(error){
 report.failure=String(error);
 for(const [role,page] of Object.entries(pages)){
  try{report[role]=await page.evaluate(()=>({ready:window.__qaReady,online:window.__qaOnline,revision:window.__qaState?.revision,sockets:window.__qaSockets?.map(s=>s.readyState),events:window.__qaEvents,visible:document.visibilityState}));}catch(e){report[role]=String(e);}
 }
 console.error('COOP_DIAGNOSTICS',JSON.stringify(report));throw error;
}finally{writeFileSync(join(out,'report.json'),JSON.stringify({report,errors},null,2));await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
