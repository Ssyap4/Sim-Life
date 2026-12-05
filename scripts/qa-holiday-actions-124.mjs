import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {once} from 'node:events';
import {initialState} from '../src/shared/protocol.ts';
import {HOLIDAY_GOODS,holidayDecor,holidayOwned} from '../src/shared/holidayDecor124.ts';
import {checkout} from '../server/market.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const role=process.argv[2]==='alina'?'alina':'vlad',other=role==='vlad'?'alina':'vlad';
const out='/tmp/simourhome-actions-124-'+role;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim124-actions-'));let browser,server,buddy,page;
try{
 let s=initialState();s.clock={day:30,minute:1100};s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const purchase=checkout(s,role,Object.keys(HOLIDAY_GOODS).map(id=>({id:'holiday:'+id,quantity:1})),true);assert.ok(purchase.ok);s=purchase.state;
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:1,lifeClock:{now:()=>0,tickMs:600000}});
 const packets=[];buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
 buddy.on('message',x=>{
   const p=JSON.parse(x.toString());packets.push(p);
   if(p.type==='task_started'&&p.role===other&&p.arrivalGroup!==undefined){
     const route=p.home?.route,points=route?[route.from,...route.path]:[],length=points.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q.x-points[i].x,q.z-points[i].z),0);
     setTimeout(()=>{if(buddy.readyState===WebSocket.OPEN)buddy.send(JSON.stringify({type:'pair_arrival',taskId:p.taskId,group:p.arrivalGroup}));},Math.ceil(length/1.8*1000)+400).unref();
   }
 });
 await once(buddy,'open');buddy.send(JSON.stringify({type:'auth',role:other,code:'TEST-LOCAL-NO-CODES'}));
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const viewport=role==='alina'?{width:320,height:568}:{width:390,height:844};page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&holidayQA=1',{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role='+role+']').click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 const canvas=page.locator('canvas[data-holiday-tree]'),info=page.locator('.phone-info');await canvas.waitFor();
 const baseline=files.load(),shot=async name=>page.screenshot({path:join(out,name+'.png')});
 const open=async()=>{await page.locator('#phone-btn').tap();await page.locator('[data-phone-folder=leisure]').tap();await page.locator('[data-phone-app=holidays]').tap();const fold=info.locator('.holiday-decor-fold');await fold.waitFor();if(!(await fold.evaluate(e=>e.open)))await fold.locator('summary').tap();};
 const wait=async(pred,start=0)=>{for(let i=0;i<800;i++){const p=packets.slice(start).find(pred);if(p)return p;await new Promise(r=>setTimeout(r,75));}throw Error('Missing packet '+JSON.stringify(packets.slice(-4).map(p=>({type:p.type,role:p.role,reason:p.reason,outcome:p.outcome}))));};
 async function play(id,action,name,particles=false,cancel=false){
   await open();const row=info.locator('[data-decor-id="'+id+'"]');const btn=row.locator('button').last();await btn.scrollIntoViewIfNeeded();assert.ok(await btn.isEnabled());await shot(name+'-menu');await btn.tap();
   const propose=page.locator('[data-social-propose="'+action+'"]');await propose.waitFor();const start=packets.length;await propose.tap();
   const offer=await wait(p=>p.type==='social_pending'&&p.offer?.action===action,start);buddy.send(JSON.stringify({type:'social_reply',inviteId:offer.offer.id,choice:0}));
   const task=await wait(p=>p.type==='task_started'&&p.role===role&&p.command?.action===action,start);
      await canvas.evaluate(e=>{e.dataset.holidayView='action';window.__holidaySeen={};window.__holidayWatch?.disconnect();const capture=()=>{const d=JSON.parse(e.dataset.holidayAction||'{}');for(const r of ['vlad','alina']){const p=d[r];if(p?.particles>0)window.__holidaySeen[p.id+':'+r]=true;}};window.__holidayWatch=new MutationObserver(capture);window.__holidayWatch.observe(e,{attributes:true,attributeFilter:['data-holiday-action']});capture();});
   await page.waitForFunction(({action,particles})=>{const d=JSON.parse(document.querySelector('canvas[data-holiday-action]')?.dataset.holidayAction||'{}');return d.vlad?.id===action&&d.alina?.id===action&&d.vlad.elapsed>.8&&d.alina.elapsed>.8&&(!particles||d.vlad.particles>0&&d.alina.particles>0||window.__holidaySeen?.[action+':vlad']&&window.__holidaySeen?.[action+':alina']);},{action,particles},{timeout:45000});
   await shot(name+'-animation');
   const hud=await page.addStyleTag({content:'#message{visibility:hidden!important}'});
   await shot(name+'-detail');await hud.evaluate(e=>e.remove());
   if(cancel)buddy.send(JSON.stringify({type:'cancel_task',taskId:(await wait(p=>p.type==='task_started'&&p.role===other&&p.command?.action===action,start)).taskId}));
   const ended=await wait(p=>p.type==='task_ended'&&p.role===role&&p.taskId===task.taskId,start);
   assert.equal(ended.outcome,cancel?'cancelled':'completed');
   await page.waitForFunction(()=>{const d=JSON.parse(document.querySelector('canvas[data-holiday-action]')?.dataset.holidayAction||'{}');return d.vlad===null&&d.alina===null;});
 }
 await play('tree','holiday:tree:install','01-tree');assert.equal(holidayDecor(files.load()).installed.tree,true);
 await play('poppers','holiday:poppers','02-poppers',true);assert.equal(holidayOwned(files.load(),'poppers'),2);
 await play('sparklers','holiday:sparklers','03-sparklers',true);assert.equal(holidayOwned(files.load(),'sparklers'),4);
 const saved=files.load();assert.equal(saved.money,baseline.money);assert.deepEqual(saved.ledger,baseline.ledger);assert.deepEqual(errors,[]);
 await open();await info.locator('[data-decor-id=sparklers]').scrollIntoViewIfNeeded();await shot('04-stock-after');
 writeFileSync(join(out,'report.json'),JSON.stringify({role,viewport,stock:holidayDecor(saved).stock,installed:holidayDecor(saved).installed,balance:saved.money,errors},null,2));
}catch(e){if(page)await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw e;}finally{await browser?.close();buddy?.terminate();await server?.close();rmSync(dir,{recursive:true,force:true});}
