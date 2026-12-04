const {chromium}=await import(process.env.LAKE_PLAYWRIGHT??'playwright');
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {once} from 'node:events';
import {clockAt} from '../src/shared/life.ts';
import {lakeCanSwim} from '../src/shared/lake.ts';
import {initialState} from '../src/shared/protocol.ts';
import {defaultWardrobe} from '../src/shared/previewWardrobe.ts';
import {applyWorld,lakeTogetherTrip} from '../server/locations.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const mode=process.argv[2]??'grove';const out=process.env.LAKE_CAPTURE_DIR??'/tmp/simlife-lake-121-'+mode;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'lake-054-'));let browser,server,buddy,page;
try{
 let s=initialState();s.clock.day=2;s.clock.minute=mode==='night'?1240:750;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.world.wardrobe=defaultWardrobe();s.world.wardrobe.vlad={owned:['signature','polo'],worn:'polo'};s.world.wardrobe.alina={owned:['signature','pink'],worn:'pink'};
 if(mode==='leisure'){for(let day=90;day<190;day++){s.clock=clockAt(day*1440+900);if(lakeCanSwim(s))break;}assert.ok(lakeCanSwim(s));}
 const trip=lakeTogetherTrip(s,'vlad','night',mode==='night'||mode==='leisure');assert.ok(trip.ok);s=trip.state;
 const apply=(role,command)=>{const r=applyWorld(s,role,command);assert.ok(r.ok,JSON.stringify(r));s=r.state;};
 Object.assign(s.characters.vlad,approachFor(stationById('lake','lake-rental'),'vlad'));
 apply('vlad',{type:'lake_rent',category:'tent',item:mode==='night'?'summit':'family'});apply('vlad',{type:'lake_rent',category:'rod',item:mode==='fish'?'float':'spin'});
 Object.assign(s.characters.vlad,approachFor(stationById('lake','lake-pitch-2'),'vlad'));apply('vlad',{type:'lake_pitch',station:'lake-pitch-2'});
 Object.assign(s.characters.vlad,approachFor(stationById('lake','lake-fire-2'),'vlad'));apply('vlad',{type:'lake_fire',station:'lake-fire-2',lit:true});Object.assign(s.characters.alina,{x:-2.95,z:-5.75,pose:'idle'});if(mode==='chat')Object.assign(s.characters.alina,approachFor(stationById('lake','lake-fire-2'),'alina'));
 if(mode==='leisure'){Object.assign(s.characters.vlad,approachFor(stationById('lake','lake-swim'),'vlad'));Object.assign(s.characters.alina,approachFor(stationById('lake','lake-swim'),'alina'));}
 if(mode==='grove'||mode==='pair'){for(const role of ['vlad','alina']){s.world.lake[role].basket=true;Object.assign(s.characters[role],approachFor(stationById('lake','lake-grove'),role));}}
 if(mode==='coffee'||mode==='meal'){s.world.lake.vlad.meals={coffee:2,mushroomSoup:2};for(const role of ['vlad','alina'])Object.assign(s.characters[role],approachFor(stationById('lake','lake-fire-2'),role));}
 if(mode==='fish'){Object.assign(s.characters.vlad,approachFor(stationById('lake','lake-fish-2'),'vlad'));Object.assign(s.characters.alina,{x:2.5,z:-5,pose:'idle'});}
 openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:mode==='grove'||mode==='pair'?1:.45,lifeClock:{now:()=>0,tickMs:600000}});
 buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const peerPackets=[];buddy.on('message',raw=>{const p=JSON.parse(String(raw));peerPackets.push(p);if(mode==='pair'&&p.type==='social_pending'&&p.offer?.action==='lakeGatherTogether')buddy.send(JSON.stringify({type:'social_reply',inviteId:p.offer.id,choice:0}));if(mode==='pair'&&p.type==='task_started'&&p.role==='alina'&&p.arrivalGroup!==undefined){const route=p.home?.route,points=route?[route.from,...route.path]:[],length=points.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q.x-points[i].x,q.z-points[i].z),0);setTimeout(()=>{if(buddy.readyState===WebSocket.OPEN)buddy.send(JSON.stringify({type:'pair_arrival',taskId:p.taskId,group:p.arrivalGroup}));},Math.ceil(length/1.8*1000)+400).unref();}});await once(buddy,'open');buddy.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));
 browser=await chromium.launch({headless:true,executablePath:process.env.LAKE_CHROMIUM,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|three/i.test(m.text()))errors.push(m.text());});
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data))}catch{}});}}};});
 const shot=async(name)=>{await page.waitForTimeout(1700);const p=join(out,name+'.jpg');await page.screenshot({path:p,type:'jpeg',quality:85});console.log('Captured '+name);};
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&lakeQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await page.locator('.enter-button').waitFor({timeout:60000});await page.waitForFunction(()=>!document.querySelector('.enter-button')?.disabled,undefined,{timeout:70000});
 await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='lake',undefined,{timeout:45000});
 const send=cmd=>page.evaluate(cmd=>window.__socket.send(JSON.stringify(cmd)),cmd);
 const view=async(v)=>page.locator('#game-canvas').evaluate((el,v)=>el.dataset.lakeView=v,v);
 const actors=()=>page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors);
 if(mode==='grove'){
  await view('grove');await shot('01-grove');
  await send({type:'local_activity',station:'lake-grove',action:'lakeGatherMushrooms'});
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.activity==='lakeGather',undefined,{timeout:20000});
  await view('groveHands');await shot('02-search');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.grove?.crouch>.85,undefined,{timeout:25000});
  await shot('03-crouch');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.grove?.found>=1,undefined,{timeout:25000});await shot('04-basket');
  assert.ok((await actors()).vlad.grove.found>=1);
 }else if(mode==='pair'){
  await view('grove');await send({type:'social_propose',action:'lakeGatherTogether'});
  await page.waitForFunction(()=>window.__packets.some(p=>p.type==='task_active'&&p.role==='vlad'),undefined,{timeout:45000});
  const started=await page.evaluate(()=>window.__packets.filter(p=>p.type==='task_started'&&p.command?.action==='lakeGatherTogether'));
  assert.equal(started.length,2);assert.ok(started.every(p=>p.durationMs===180000));
  await page.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.grove?.crouch>.85&&a?.alina?.grove?.crouch>.85;},undefined,{timeout:35000});
  const a=await actors();assert.ok(a.vlad.grove.x<a.alina.grove.x);await shot('01-pair-crouch');
  await page.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.grove?.found>=2&&a?.alina?.grove?.found>=2;},undefined,{timeout:65000});await shot('02-pair-baskets');
  await page.waitForFunction(ids=>ids.every(id=>window.__packets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.outcome==='completed')),started.map(p=>p.taskId),{timeout:200000});
  await page.waitForFunction(()=>{const s=window.__packets.filter(p=>p.type==='snapshot').at(-1)?.state;return Object.values(s?.world?.grove?.mushrooms??{}).reduce((a,b)=>a+b,0)===16;},undefined,{timeout:15000});
  await shot('03-pair-complete');console.log('Full paired collection: 180000ms, two completions, 16 mushrooms');
 }else{
  await view('fireClose');await send({type:'local_activity',station:'lake-fire-2',action:mode==='meal'?'lakeEatMushroomSoup':'lakeDrinkCoffee'});
  await page.waitForFunction(()=>window.__packets.some(p=>p.type==='resort_rest_drink'&&p.role==='vlad'&&p.remainingMs>0),undefined,{timeout:30000});
  await shot(mode==='meal'?'01-mushroom-soup':'01-metal-mug');const v=(await actors()).vlad;assert.equal(v.pose,'sit');if(mode==='meal'){assert.ok(v.campServing?.held);assert.ok(v.campServing.handGap<.12);}else assert.equal(v.drink.glass,'campMug');
  await page.waitForTimeout(3000);await shot(mode==='meal'?'02-eating':'02-coffee');
  assert.ok(await page.locator('[data-social-finish]').isVisible());
 }
 assert.deepEqual(errors,[]);
 console.log('Lake 121 mobile browser QA passed');
}catch(e){if(page){console.log('QA packets',await page.evaluate(()=>window.__packets?.slice(-12).map(p=>({type:p.type,reason:p.reason,message:p.message,role:p.role,action:p.command?.action}))));await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}finally{buddy?.terminate();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
