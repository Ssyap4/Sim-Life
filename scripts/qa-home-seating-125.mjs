import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {initialState} from '../src/shared/protocol.ts';
import {homeSeat} from '../src/shared/home.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-home-125';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'home-seating-125-'));let browser,server,page,peer;
const roles=['vlad','alina'],results=[],packets=[],errors=[];
try{
 const s=initialState();s.clock={day:60,minute:750};s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 for(const role of roles)Object.assign(s.characters[role],{energy:90,bladder:90,hunger:90});
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,requirePairArrival:true,taskTimeScale:1.5,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');peer.on('message',raw=>packets.push(JSON.parse(raw.toString())));await once(peer,'open');
 const send=x=>peer.send(JSON.stringify(x));
 const take=async(type,predicate=()=>true)=>{for(let i=0;i<1200;i++){const index=packets.findIndex(p=>p.type===type&&predicate(p));if(index>=0)return packets.splice(index,1)[0];await new Promise(r=>setTimeout(r,50));}throw Error('Missing '+type+' '+JSON.stringify(packets.slice(-15).map(p=>({type:p.type,role:p.role,reason:p.reason,message:p.message,taskId:p.taskId}))));};
 send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync'))window.__qaSocket=this;}};});
 await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.waitForFunction(()=>!!document.querySelector('#game-canvas').dataset.yardQA,undefined,{timeout:60000});
 const command=cmd=>page.evaluate(cmd=>window.__qaSocket.send(JSON.stringify(cmd)),cmd);
 const telemetry=()=>page.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.yardQA).actors);
 const shot=async n=>{const style=await page.addStyleTag({content:'#game-canvas ~ * {visibility:hidden!important}'});try{await page.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:92});}finally{await style.evaluate(e=>e.remove());}};
 const view=async name=>{await page.evaluate(name=>document.querySelector('#game-canvas').dataset.wallView=name,name);await page.waitForTimeout(600);};
 for(const [id,action,cam] of [['table','tableRest','home-dining'],['sofa','sofaRest','living'],['pergola','pergolaRest','home-pergola-seat']]){
   let v,a;
   if(id==='pergola'){
     await command({type:'social_propose',action:'pergolaTogether'});
     const pending=await take('social_pending',p=>p.offer?.action==='pergolaTogether');
     send({type:'social_reply',inviteId:pending.offer.id,choice:0});
     v=await take('task_started',p=>p.role==='vlad'&&p.command?.action==='pergolaTogether');
     a=await take('task_started',p=>p.role==='alina'&&p.command?.action==='pergolaTogether');
     assert.equal(v.home.pair.seat,'pergola');assert.equal(a.home.pair.seat,'pergola');assert.equal(v.arrivalGroup,a.arrivalGroup);
   }else{
     const cmd={type:'act',actionId:action};await command(cmd);
     v=await take('task_started',p=>p.role==='vlad'&&p.command?.actionId===action);
     send(cmd);a=await take('task_started',p=>p.role==='alina'&&p.command?.actionId===action);
   }
   assert.equal(v.home.station,id);assert.equal(a.home.station,id);assert.ok(v.arrivalGroup&&a.arrivalGroup);
   const expected=Object.fromEntries(roles.map(r=>[r,homeSeat(id,r)]));
   // A gated pair starts its seated animation only after both clients confirm
   // arrival. Confirm the peer from observed route completion, never before it.
   if(id==='pergola'){
     await page.waitForFunction(expected=>{
       const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;
       return ['vlad','alina'].every(r=>{const p=q?.[r],s=expected[r];return p?.pairStage?.arrived===true&&Math.hypot(p.root[0]-s.approach.x,p.root[2]-s.approach.z)<.12;});
     },expected,{timeout:42000,polling:150});
     send({type:'pair_arrival',taskId:a.taskId,group:a.arrivalGroup});
     await take('task_active',p=>p.taskId===v.taskId);await take('task_active',p=>p.taskId===a.taskId);
   }
   await page.waitForFunction(({id,expected})=>{
    const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;
    return ['vlad','alina'].every(r=>{const p=q?.[r],s=expected[r];return p?.station===id&&p.pose==='sit'&&Math.hypot(p.body[0]-s.position.x,p.body[2]-s.position.z)<.18&&Math.hypot(p.root[0]-s.approach.x,p.root[2]-s.approach.z)<.12;});
   },{id,expected},{timeout:120000,polling:250});
   if(id!=='pergola'){
     send({type:'pair_arrival',taskId:a.taskId,group:a.arrivalGroup});
     await take('task_active',p=>p.taskId===v.taskId);await take('task_active',p=>p.taskId===a.taskId);
   }
   await page.waitForTimeout(900);const before=await telemetry();results.push({id,expected,actual:before});console.log('SEATED',id,JSON.stringify(Object.fromEntries(roles.map(r=>[r,{pose:before[r].pose,body:before[r].body,root:before[r].root}]))));
   await page.setViewportSize({width:900,height:700});await view(cam);await shot(id+'-seated');
   if(id==='pergola'){await view('home-rear-garden');await shot('rear-garden');await view('home-pergola-seat');assert.equal(await page.locator('#game-canvas').getAttribute('data-pergola-roof'),'true');await view('home-pergola');await shot(id+'-wide');await view('home-pergola-top');assert.equal(await page.locator('#game-canvas').getAttribute('data-pergola-roof'),'false');await shot(id+'-top');await view('home-pergola-seat');assert.equal(await page.locator('#game-canvas').getAttribute('data-pergola-roof'),'true');}
   await page.setViewportSize({width:390,height:844});await view(id==='pergola'?'home-pergola-mobile':cam);await shot(id+'-mobile');
   await page.evaluate(()=>delete document.querySelector('#game-canvas').dataset.wallView);
   await command({type:'social_finish',taskId:v.taskId});await take('task_ended',p=>p.taskId===v.taskId&&p.outcome==='completed');
   send({type:'social_finish',taskId:a.taskId});await take('task_ended',p=>p.taskId===a.taskId&&p.outcome==='completed');
   await page.waitForTimeout(500);
 }
 // A separate real shared walk: verify the rendered approach and the onward
 // animation before allowing the timed activity to complete.
 await command({type:'social_propose',action:'gardenWalk'});
 const invitation=await take('social_pending',p=>p.offer?.action==='gardenWalk');
 send({type:'social_reply',inviteId:invitation.offer.id,choice:0});
 const walkV=await take('task_started',p=>p.role==='vlad'&&p.command?.action==='gardenWalk');
 const walkA=await take('task_started',p=>p.role==='alina'&&p.command?.action==='gardenWalk');
 assert.equal(walkV.arrivalGroup,walkA.arrivalGroup);
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return ['vlad','alina'].every(r=>q?.[r]?.pairStage?.arrived===true);},undefined,{timeout:85000,polling:150});
 send({type:'pair_arrival',taskId:walkA.taskId,group:walkA.arrivalGroup});
 await take('task_active',p=>p.taskId===walkV.taskId);await take('task_active',p=>p.taskId===walkA.taskId);
 await page.setViewportSize({width:900,height:700});await view('home-garden-walk');
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return ['vlad','alina'].every(r=>q?.[r]?.pairStage?.playing===true&&q[r].root[2]<1&&q[r].root[2]>-8&&Math.abs(q[r].root[0]-19.1)<1);},undefined,{timeout:30000,polling:150});
 await shot('garden-walk-in-motion');const midway=await telemetry();console.log('GARDEN_MIDWAY',JSON.stringify(Object.fromEntries(roles.map(r=>[r,midway[r].root]))));
 await view('home-garden-end');
 const endpoints={vlad:walkV.home.pair.stroll.at(-1),alina:walkA.home.pair.stroll.at(-1)};
 await page.waitForFunction(endpoints=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return ['vlad','alina'].every(r=>{const p=q?.[r],s=endpoints[r];return p&&Math.hypot(p.root[0]-s.x,p.root[2]-s.z)<.22;});},endpoints,{timeout:40000,polling:150});
 await shot('garden-walk-finish');results.push({id:'gardenWalk',midway,expected:endpoints,actual:await telemetry()});
 await take('task_ended',p=>p.taskId===walkV.taskId&&p.outcome==='completed');await take('task_ended',p=>p.taskId===walkA.taskId&&p.outcome==='completed');
 assert.deepEqual(errors,[]);console.log('REAL_SEATS_AND_WALK_OK');
}catch(e){console.error(e);if(page){console.error('LAST_VISUAL',await page.locator('#game-canvas').evaluate(e=>e.dataset.yardQA).catch(()=>null));await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}
finally{writeFileSync(join(out,'seating-report.json'),JSON.stringify({results,errors},null,2));peer?.close();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
