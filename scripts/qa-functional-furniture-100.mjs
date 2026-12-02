import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {KITCHEN_WORK} from '../src/shared/home.ts';
import {addReadyFood} from '../src/shared/readyFood.ts';
import {applyServiceCommand} from '../server/services.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out=join(tmpdir(),'simourhome-functional-furniture-100'),dir=mkdtempSync(join(tmpdir(),'functional-furniture-100-'));
mkdirSync(out,{recursive:true});
const files=openServerFiles(dir),pages={},report=[],errors=[];
let browser,server;
try{
 let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const service=applyServiceCommand(s,'vlad',{type:'service_connect',service:'youtube'});assert.ok(service.ok);s=service.state;
 s.furnishing.soldFixtures=['sofa','table'];
 s.furnishing.placed=[{id:1,sku:'sofa-nord',finish:'sage',x:12.7,z:2.4,rotation:2},{id:2,sku:'sofa-nord',finish:'sage',x:-2.36,z:2.02,rotation:2},{id:3,sku:'table-haven',finish:'sage',x:2.39,z:-2.22,rotation:0},{id:4,sku:'chair-mellow',finish:'sage',x:2.39,z:-.91,rotation:2}];s.furnishing.nextId=5;
 s.meals.omelette=2;addReadyFood(s,'meal','omelette',2,'table');s.characters.vlad.hunger=20;files.save(s);
 server=await startServer({host:'127.0.0.1',port:0,distDir:resolve('dist'),dataDir:dir,testNoCodes:true,requireSoloArrival:true,requirePairArrival:true,taskTimeScale:2,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 async function enter(role,width,height){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});pages[role]=p;
  p.on('pageerror',e=>errors.push(role+': '+e.message));
  await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
  await p.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded'});
  await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').first().click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas')?.dataset.cameraPose||'null')?.place==='home',undefined,{timeout:60000});return p;
 }
 const v=await enter('vlad',390,844),a=await enter('alina',360,780);
 const send=(p,c)=>p.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),c);
 const count=p=>p.evaluate(()=>window.__qaPackets.length);
 const wait=(p,from,type,role,id)=>p.waitForFunction(({from,type,role,id})=>window.__qaPackets.slice(from).find(x=>x.type===type&&(!role||x.role===role)&&(!id||x.taskId===id)),{from,type,role,id},{timeout:90000,polling:150}).then(h=>h.jsonValue());
 async function capture(p,name,role,pose,activity,task,partnerTask){
  const target=task?.home?.furniturePose??(activity==='dishes'?KITCHEN_WORK.dishes.position:undefined);
  assert.ok(target,'Expected a real furniture/sink anchor');
  const end=task?.home?.route.path.at(-1)??task?.home?.route.from??target;
  const partner=partnerTask?.home?.furniturePose;
  const other=role==='vlad'?'alina':'vlad';
  if(partnerTask)assert.ok(partner,'Expected partner furniture anchor');
  if(!(await p.locator('#showcase-return').isVisible())){await p.locator('#showcase-toggle').evaluate(el=>el.click());await p.locator('[data-showcase='+role+']').evaluate(el=>el.click());}
  await p.waitForFunction(({role,other,pose,activity,target,end,partner})=>{
   const el=document.querySelector('#game-canvas'),q=JSON.parse(el?.dataset.yardQA||'null'),c=JSON.parse(el?.dataset.cameraPose||'null');
   const actor=q?.actors[role],second=q?.actors[other];
   const near=(a,b)=>a&&b&&Math.hypot(a[0]-b.x,a[2]-b.z)<.20;
   return c?.inspected===role&&!c.moving&&actor?.pose===pose&&(!activity||actor.activity===activity)&&
    !actor.destination&&near(actor.root,end)&&near(actor.body,target)&&
    (target.yaw===undefined||Math.abs(Math.atan2(Math.sin(actor.yaw-target.yaw),Math.cos(actor.yaw-target.yaw)))<.20)&&
    (!partner||second?.pose==='sit'&&!second.destination&&near(second.body,partner)&&
     Math.hypot(actor.body[0]-second.body[0],actor.body[2]-second.body[2])>.48);
  },{role,other,pose,activity,target,end,partner},{timeout:30000,polling:150});
  const qa=await p.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA));
  const shot=await p.screenshot({path:join(out,name+'.png')});
  const visual=await p.evaluate(async data=>{
   const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
   const c=document.createElement('canvas');c.width=64;c.height=64;const ctx=c.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(img,img.width*.18,img.height*.25,img.width*.64,img.height*.40,0,0,64,64);
   const pixels=ctx.getImageData(0,0,64,64).data,bins=new Map();
   for(let i=0;i<pixels.length;i+=4){const k=(pixels[i]>>4)*256+(pixels[i+1]>>4)*16+(pixels[i+2]>>4);bins.set(k,(bins.get(k)||0)+1);}
   return {dominant:Math.max(...bins.values())/4096,colors:bins.size};
  },shot.toString('base64'));
  report.push({name,role,target,end,partnerTarget:partner,actor:qa.actors[role],partner:qa.actors[other],visual});
  assert.ok(visual.dominant<.8,'Obstructed or near-uniform rendered portrait '+name);
  console.log('AUDIT_FRAME',name);
 }
 let n=await count(v);await send(v,{type:'furniture_use',furnitureId:1,action:'free_tv'});await wait(v,n,'error');assert.equal(await v.evaluate(n=>window.__qaPackets.slice(n).some(p=>p.type==='task_started'),n),false);
 n=await count(v);await send(v,{type:'furniture_use',furnitureId:1,action:'sofaRest'});const rest=await wait(v,n,'task_started','vlad');assert.equal(rest.home.furnitureId,1);
 await wait(v,n,'task_active','vlad',rest.taskId);await capture(v,'01-wrong-room-rest','vlad','sit',undefined,rest);
 await send(v,{type:'cancel_task',taskId:rest.taskId});await wait(v,n,'task_ended','vlad',rest.taskId);
 if(await v.locator('#showcase-return').isVisible())await v.locator('#showcase-return').evaluate(el=>el.click());
 const av=await count(v),aa=await count(a);await send(v,{type:'movie_invite',genre:'youtube'});const offer=await wait(a,aa,'movie_offer');
 await send(a,{type:'movie_reply',inviteId:offer.inviteId,accept:true});
 const [tv,ta]=await Promise.all([wait(v,av,'task_started','vlad'),wait(a,aa,'task_started','alina')]);assert.equal(tv.home.furnitureId,2);assert.equal(ta.home.furnitureId,2);
 await Promise.all([wait(v,av,'task_active','vlad',tv.taskId),wait(a,aa,'task_active','alina',ta.taskId)]);
 await capture(v,'02-pair-tv-vlad','vlad','sit','watch',tv,ta);await capture(a,'03-pair-tv-alina','alina','sit','watch',ta,tv);
 await send(v,{type:'cancel_task',taskId:tv.taskId});await Promise.all([wait(v,av,'task_ended','vlad',tv.taskId),wait(a,aa,'task_ended','alina',ta.taskId)]);
 if(await v.locator('#showcase-return').isVisible())await v.locator('#showcase-return').evaluate(el=>el.click());
 n=await count(v);await send(v,{type:'eat',recipe:'omelette'});const meal=await wait(v,n,'task_started','vlad');assert.equal(meal.home.furnitureId,3);assert.equal(meal.home.chairId,4);
 await wait(v,n,'task_active','vlad',meal.taskId);await capture(v,'04-replacement-table-meal','vlad','sit','eat',meal);
 assert.equal((await wait(v,n,'task_ended','vlad',meal.taskId)).outcome,'completed');assert.equal(files.load().meals.omelette,1);assert.equal(files.load().dirtyDishes.table,1);
 if(await v.locator('#showcase-return').isVisible())await v.locator('#showcase-return').evaluate(el=>el.click());
 n=await count(v);await send(v,{type:'act',actionId:'kitchenDishes'});const dish=await wait(v,n,'task_started','vlad');
 await wait(v,n,'task_active','vlad',dish.taskId);await capture(v,'05-wash-after-table-pickup','vlad','idle','dishes',dish);
 assert.equal((await wait(v,n,'task_ended','vlad',dish.taskId)).outcome,'completed');assert.equal(files.load().dirtyDishes.table,0);assert.deepEqual(errors,[]);
 console.log('FUNCTIONAL_FURNITURE_BROWSER_OK');
}catch(e){
 for(const [role,p] of Object.entries(pages)){await p.screenshot({path:join(out,'failure-'+role+'.png')}).catch(()=>{});const diag=await p.evaluate(()=>({packets:window.__qaPackets?.slice(-10),qa:document.querySelector('#game-canvas')?.dataset.yardQA})).catch(()=>null);writeFileSync(join(out,'failure-'+role+'.json'),JSON.stringify(diag,null,2));}
 throw e;
}finally{writeFileSync(join(out,'report.json'),JSON.stringify({report,errors},null,2));await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
