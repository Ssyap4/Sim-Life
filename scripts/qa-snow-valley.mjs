import assert from 'node:assert/strict';
import * as THREE from 'three';
import {snowTubeRaceSummary} from '../src/shared/snowValley.ts';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import WebSocket from 'ws';
import {initialState} from '../src/shared/protocol.ts';
import {approachFor,stationById} from '../src/shared/locations.ts';
import {snowTrip} from '../server/snowValley.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';

const {chromium}=await import(process.env.SNOW_PLAYWRIGHT??'playwright');
const out=resolve(process.env.SNOW_CAPTURE_DIR??'/tmp/simourhome-snow-qa');
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({
  headless:true,executablePath:process.env.SNOW_CHROMIUM,
  args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'],
});
const errors=[],metrics={},checks=[];
const selected=process.env.SNOW_QA_SELECT;
const roles=['vlad','alina'];
async function scenario(station,body,{minute=609,home=false,width=390,height=844,pair=false,scale=.36}={}){
  const dir=mkdtempSync(join(tmpdir(),'snow-qa-'));
  let server,peer,pages=[];
  try{
    let state=initialState();
    state.money=100_000;state.autonomy={vlad:'off',alina:'off'};
    state.clock.day=minute>=1200?97:96;state.clock.minute=minute;
    if(home){
      for(const role of roles)Object.assign(state.characters[role],approachFor(stationById('home','family-car'),role));
    }else{
      state.clock.minute=minute-10;
      const trip=snowTrip(state,'vlad','day',true);
      assert.ok(trip.ok);state=trip.state;state.clock.minute=minute;
      if(station)for(const role of roles)Object.assign(state.characters[role],approachFor(stationById('snow-valley','snow-'+station),role));
      state.world.snowValley.fire=true;
    }
    const files=openServerFiles(dir);files.save(state);
    server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve(process.env.SNOW_DIST_DIR??'dist'),testNoCodes:true,
      requireSoloArrival:true,requirePairArrival:true,taskTimeScale:scale,
      lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
    async function login(role){
      const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
      pages.push(p);
      p.on('pageerror',e=>{errors.push(e.message);console.error('Page error',e.message);});
      p.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGLProgram|Не загрузилась модель/i.test(m.text()))errors.push(m.text());});
      await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{
        constructor(...args){super(...args);if(!this.url.includes('/sync'))return;window.__qaSocket=this;
          this.addEventListener('message',e=>{try{
            const packet=JSON.parse(e.data);window.__qaPackets.push(packet);
            if(packet.type==='task_active'){
              window.__qaActiveFrame=JSON.parse(document.querySelector('#game-canvas')?.dataset.yardQA||'{}');
              window.__qaActiveAt=performance.now();
            }
          }catch{}});}
      };});
      await p.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
      await p.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:60000});
      await p.locator('[data-role='+role+']').first().tap();await p.locator('.enter-button').tap();
      await p.locator('#auth').waitFor({state:'hidden',timeout:45000});
      if(!home)await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').assets>=15,undefined,{timeout:60000});
      return p;
    }
    const v=await login('vlad');
    const peerPackets=[];
    if(pair){
      peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
      peer.on('message',raw=>{
        const packet=JSON.parse(String(raw));
        peerPackets.push(packet);
        if(packet.type==='task_started'&&packet.role==='alina'&&packet.arrivalGroup!==undefined){
          const route=packet.home?.route;
          const path=route?[route.from,...route.path]:[];
          const length=path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);
          const socket=peer;
          setTimeout(()=>{
            if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'pair_arrival',taskId:packet.taskId,group:packet.arrivalGroup}));
          },Math.ceil(length/1.8*1000)+400).unref();
        }
      });
      await once(peer,'open');peer.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));
    }
    const a=peer;
    console.log('Snow QA',station??'view',minute,width,pair?'pair':'solo');
    const send=(page,command)=>page instanceof WebSocket?page.send(JSON.stringify(command)):
      page.evaluate(command=>window.__qaSocket.send(JSON.stringify(command)),command);
    async function peerPacket(predicate){
      const end=Date.now()+14000;
      do{
        const packet=peerPackets.findLast(predicate);if(packet)return packet;
        await delay(65);
      }while(Date.now()<end);
      throw new Error('Second player did not receive expected message');
    }
    const packet=async(page,type,start=0,role)=>page.evaluate(([type,start,role])=>window.__qaPackets.slice(start).find(m=>m.type===type&&(!role||m.role===role)),[type,start,role]);
    async function view(viewName){
      await v.locator('#game-canvas').evaluate((el,name)=>el.dataset.snowView=name,viewName);
      await v.waitForTimeout(1400);
    }
    async function shot(name){
      await v.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:90});
      metrics[name]=await v.locator('#game-canvas').evaluate(el=>{
        const r=JSON.parse(el.dataset.resourceReport||'{}');
        const q=JSON.parse(el.dataset.snowValleyQA||'{}');
        return {calls:r.calls,triangles:r.triangles,geometries:r.geometries,textures:r.textures,buffer:r.buffer,
          cpuFrameMs:r.cpuFrameMs,renderAndChecksMs:r.renderAndChecksMs,snow:q};
      });
    }
    async function start(action,{social=false,role='vlad',minimum=4}={}){
      const before=await v.evaluate(()=>window.__qaPackets.length);
      const initiator=role==='vlad'?v:a;
      if(social){
        await send(v,{type:'social_propose',action});
        const invitation=(await peerPacket(p=>p.type==='social_pending'&&p.offer?.action===action)).offer;
        await send(a,{type:'social_reply',inviteId:invitation.id,choice:0});
      }else await send(initiator,{type:'local_activity',station:'snow-'+station,action});
      await v.waitForFunction(([before,action,role])=>window.__qaPackets.slice(before).some(p=>p.type==='task_started'&&p.role===role&&p.command?.action===action),[before,action,role],{timeout:18000});
      const task=await packet(v,'task_started',before,role);
      console.log('Started',action,task.taskId);
      await v.waitForFunction(([id,role])=>window.__qaPackets.some(p=>p.type==='task_active'&&p.taskId===id&&p.role===role),[task.taskId,role],{timeout:50000});
      console.log('Active',action,task.taskId);
      await v.waitForFunction(([role,minimum])=>{
        const data=JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}');
        return data.frames?.[role]?.elapsed>=minimum;
      },[role,minimum],{timeout:Math.max(18000,Math.ceil(minimum*scale*1000)+12000)});
      return async()=>{
        await v.waitForFunction(([id,role])=>window.__qaPackets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.role===role),[task.taskId,role],{timeout:Math.max(65000,task.durationMs+15000)});
        const event=await v.evaluate(([id,role])=>window.__qaPackets.find(p=>p.type==='task_ended'&&p.taskId===id&&p.role===role),[task.taskId,role]);
        assert.equal(event.outcome,'completed',JSON.stringify(event));
        checks.push(action);return event;
      };
    }
    await body({v,a,send,view,shot,start});
  }catch(error){
    if(pages[0]){
      console.error(await pages[0].evaluate(()=>({packets:window.__qaPackets?.filter(m=>!['snapshot','clock_sync','time_status'].includes(m.type)).slice(-10),
        camera:document.querySelector('#game-canvas')?.dataset.cameraPose})).catch(()=>null));
      await pages[0].screenshot({path:join(out,'last-failure.jpg')}).catch(()=>{});
    }
    throw error;
  }finally{peer?.close();for(const p of pages)await p.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}

try{
  const scenesOnly=process.argv.includes('--scenes-only');
  const sportsOnly=process.argv.includes('--sports-only');
  const restOnly=process.argv.includes('--rest-only');
  const petsOnly=process.argv.includes('--pets-only');
  const petsRemainder=petsOnly&&process.argv.includes('--skip-verified-snowballs');
  const dogFixes=process.argv.includes('--dog-fixes');
  const dogInterior=process.argv.includes('--dog-interior');
  const upgrade=process.argv.find(arg=>arg.startsWith('--upgrade='))?.split('=')[1];
  const mode=upgrade?'upgrades':dogFixes||dogInterior?'dog-fixes':scenesOnly?'scenes':sportsOnly||restOnly||petsOnly?'actions':process.env.SNOW_QA_MODE??'all';
  const petFrame=page=>page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}'));
  if(upgrade==='cafe-media'){
    await scenario('cafe-counter',async({v,view,shot})=>{
      await view('cafe');
      const pose=await v.locator('#game-canvas').evaluate(el=>({q:JSON.parse(el.dataset.cameraPose),rect:el.getBoundingClientRect().toJSON()}));
      const camera=new THREE.PerspectiveCamera(pose.q.fov,pose.q.aspect,.1,pose.q.far);
      camera.position.fromArray(pose.q.eye);camera.quaternion.fromArray(pose.q.quaternion);camera.updateMatrixWorld(true);
      const p=new THREE.Vector3(-9.45,.96,7.73).project(camera);
      await v.touchscreen.tap(pose.rect.left+(p.x+1)*pose.rect.width/2,pose.rect.top+(1-p.y)*pose.rect.height/2);
      const panel=v.locator('[data-station="snow-cafe-counter"]');
      await panel.waitFor({state:'visible',timeout:20000});
      await shot('cafe-counter-menu');
      await panel.getByRole('button',{name:/Горячий шоколад/}).tap();
      await v.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.world.snowValley?.orders.vlad?.item==='chocolate'),undefined,{timeout:10000});
      checks.push('real cafe counter tap and paid chocolate');
    });
    await scenario('media',async({v,view,shot,start})=>{
      await view('media');await shot('ps5-lounge');
      const finish=await start('snowGame-forza6',{minimum:15});
      const q=await petFrame(v);assert.equal(q.actors.vlad.pose,'sit');
      await shot('ps5-forza');await finish();
    },{scale:.20});
    await scenario('media',async({v,view,shot,start})=>{
      await view('media');const finish=await start('snowTogetherGame-ufc6',{social:true,minimum:12});
      const q=await petFrame(v);assert.equal(q.actors.vlad.pose,'sit');assert.equal(q.actors.alina.pose,'sit');
      await shot('ps5-pair');const event=await finish();assert.match(event.message,/Победитель/);
    },{scale:.20,pair:true});
  }
  if(upgrade==='race')await scenario('tubing',async({v,view,shot,start})=>{
    await view('tubing');const finish=await start('snowTogetherTube',{social:true,minimum:12});
    const runs=await v.evaluate(()=>window.__qaPackets.filter(p=>p.type==='task_started'&&p.command?.action==='snowTogetherTube').map(p=>({role:p.role,run:p.home?.snowTubeRun})));
    assert.equal(runs.length,2);assert.ok(runs.every(p=>p.run?.seconds>=18&&p.run.seconds<=30));
    await view('sport-close');await shot('tube-race');
    const event=await finish();assert.ok(event.message.includes(snowTubeRaceSummary(runs)));
  },{pair:true,scale:1});
  if(upgrade==='walk')await scenario('walk',async({v,view,shot,start})=>{
    await view('overview');const finish=await start('snowDogWalk',{minimum:24});
    const first=await petFrame(v),p=first.actors.vlad.body,d=first.pets.verdell.position;
    assert.ok(p[2]<-10,'owner must reach rear of chalet');assert.ok(Math.hypot(p[0]-d[0],p[2]-d[2])<1.3);
    await shot('walk-rear-chalet');
    await v.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').frames?.vlad?.elapsed>=55,undefined,{timeout:50000});
    const later=await petFrame(v),a=later.actors.vlad.body,b=later.pets.verdell.position;
    assert.ok(a[0]>-4,'owner must reach east side');assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<1.3);
    await shot('walk-east-chalet');await finish();
  },{scale:.50});
  if(upgrade==='visual-scenery'){
    await scenario(undefined,async({view,shot})=>{
      await view('lookout');await shot('final-alpine-view');
      await view('overview');await shot('final-valley-overview');
    });
  }
  if(upgrade==='visual-interior'){
    await scenario(undefined,async({view,shot})=>{
      for(const frame of ['lookout','pet','bath','basin','shower','toilet']){await view(frame);await shot('polish-'+frame);}
    });
    await scenario('bed',async({v,view,shot,start,send})=>{
      await view('bed');await start('snowSleep',{minimum:5});
      const q=await v.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}'));
      const h=q.sleeping.vlad.head;
      assert.ok(h[1]>.77,'head intersects pillow: '+JSON.stringify(h));
      assert.ok(h[2]>-2.60&&h[2]<-1.70,'head misses pillow: '+JSON.stringify(h));
      await shot('bed-above-blanket');
      const task=await v.evaluate(()=>window.__qaPackets.findLast(p=>p.type==='task_started'&&p.role==='vlad'));
      await send(v,{type:'cancel_task',taskId:task.taskId});
    },{scale:.5});
    await scenario('media',async({v,view,shot,start})=>{
      await view('media');await shot('ps5-wide-idle');
      const finish=await start('snowTogetherGame-ufc6',{social:true,minimum:12});
      await view('media');await shot('ps5-wide-pair');await finish();
    },{pair:true,scale:.20});
  }
  if(upgrade==='visual-race')await scenario('tubing',async({v,view,shot,start})=>{
    const finish=await start('snowTogetherTube',{social:true,minimum:10});
    await v.locator('[data-focus-shared]').first().tap();
    for(const seconds of [16,24,32]){
      await v.waitForFunction(t=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').frames?.vlad?.elapsed>=t,seconds,{timeout:30000});
      const p=await v.evaluate(()=>({q:JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose),snow:JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA),actors:JSON.parse(document.querySelector('#game-canvas').dataset.yardQA).actors}));
      assert.equal(p.snow.camera.pair,true,'pair tracking stopped');
      const camera=new THREE.PerspectiveCamera(p.q.fov,p.q.aspect,.1,p.q.far);camera.position.fromArray(p.q.eye);camera.quaternion.fromArray(p.q.quaternion);camera.updateMatrixWorld(true);
      for(const role of roles){const point=new THREE.Vector3().fromArray(p.actors[role].body);point.y+=.65;point.project(camera);
        assert.ok(Math.abs(point.x)<.88&&point.y>-.57&&point.y<.76,role+' cropped '+JSON.stringify(point.toArray()));}
      await shot('race-follow-'+seconds);
    }
    await finish();
  },{pair:true,scale:1});
  if(upgrade==='visual-walk')await scenario('walk',async({v,view,shot,start})=>{
    const finish=await start('snowDogWalk',{minimum:8});
    await v.locator('[data-focus-shared]').first().tap();
    for(const seconds of [16,37,56]){
      await v.waitForFunction(t=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').frames?.vlad?.elapsed>=t,seconds,{timeout:45000});
      const p=await v.evaluate(()=>({q:JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose),snow:JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA),yard:JSON.parse(document.querySelector('#game-canvas').dataset.yardQA)}));
      assert.equal(p.snow.camera.solo,'vlad','walking follow stopped');
      const camera=new THREE.PerspectiveCamera(p.q.fov,p.q.aspect,.1,p.q.far);camera.position.fromArray(p.q.eye);camera.quaternion.fromArray(p.q.quaternion);camera.updateMatrixWorld(true);
      for(const a of [p.yard.actors.vlad.body,p.yard.pets.verdell.position]){const point=new THREE.Vector3().fromArray(a);point.y+=.38;point.project(camera);
        assert.ok(Math.abs(point.x)<.88&&point.y>-.68&&point.y<.76,'walk cropped '+JSON.stringify(point.toArray()));}
      await shot('walk-follow-'+seconds);
    }
    await finish();
  },{scale:.65});
  if(dogFixes){
    for(const action of ['snowDogWalk','snowDogSnow']){
      await scenario('walk',async({v,view,shot,start})=>{
        await view('dog');
        const requestedAt=await v.evaluate(()=>performance.now());
        const finish=await start(action,{minimum:1});
        const entry=await v.evaluate(()=>({frame:window.__qaActiveFrame,time:window.__qaActiveAt}));
        const dog=entry.frame.pets.verdell.position,owner=entry.frame.actors.vlad.body;
        assert.ok(entry.time-requestedAt>2000,'timer started before distant dog could approach');
        assert.ok(Math.hypot(owner[0]-dog[0],owner[2]-dog[2])<1.2,'dog not beside resident on task_active');
        const initial=await petFrame(v);
        await shot('dog-'+action+'-start');
        if(action==='snowDogWalk'){
          await v.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').frames?.vlad?.elapsed>=9,undefined,{timeout:30000});
          const later=await petFrame(v);
          const p=later.actors.vlad.body,d=later.pets.verdell.position;
          assert.ok(Math.hypot(p[0]-initial.actors.vlad.body[0],p[2]-initial.actors.vlad.body[2])>3,'resident did not actually walk');
          assert.ok(Math.hypot(d[0]-initial.pets.verdell.position[0],d[2]-initial.pets.verdell.position[2])>3,'dog did not actually walk');
          assert.ok(Math.hypot(p[0]-d[0],p[2]-d[2])<1.3,'dog did not walk with owner');
          await shot('dog-walk-moving');
        }else{
          await v.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}');return q.actors?.vlad?.activity==='play'&&q.pets?.verdell?.motion?.reaction==='play';},undefined,{timeout:8000});
          await shot('dog-snow-playing');
        }
        await finish();
      },{scale:1});
    }
  }
  if(dogInterior){
    await scenario(undefined,async({v,view,shot})=>{
      await view('pet');const first=await petFrame(v);await shot('pet-idle-start');
      const positions=Object.fromEntries(['verdell','simba'].map(id=>[id,first.pets[id].position]));
      await v.waitForFunction(positions=>{
        const q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}');
        return ['verdell','simba'].every(id=>{const p=q.pets?.[id]?.position,from=positions[id];return p&&Math.hypot(p[0]-from[0],p[2]-from[2])>.65;});
      },positions,{timeout:45000});
      checks.push('both idle pets visibly move within chalet');await shot('pet-idle-moving');
      await view('deck');await shot('deck-no-overlap');
    },{scale:1});
    await scenario('bed',async({v,view,shot,start,send})=>{
      await view('bed');await start('snowSleep',{minimum:6});const q=await petFrame(v);
      assert.equal(q.actors.vlad.pose,'sleep');assert.ok(Math.abs(q.actors.vlad.yaw)<.05);
      await shot('bed-sleep-oriented');checks.push('bed sleeping direction');
      const task=await v.evaluate(()=>window.__qaPackets.findLast(p=>p.type==='task_started'&&p.role==='vlad'));
      await send(v,{type:'cancel_task',taskId:task.taskId});
    },{scale:.36});
  }
  if(sportsOnly||petsOnly)await scenario(undefined,async({view,shot})=>{await view('lookout');await shot('21-lookout');});
  if(restOnly)await scenario(undefined,async({view,shot})=>{
    for(const frame of ['bath','hearth','deck','lookout']){await view(frame);await shot('rest-'+frame);}
  },{minute:1280});
  if(mode==='all'||mode==='scenes'){
    await scenario(undefined,async({view,shot})=>{
      for(const [name,frame] of [
        ['01-overview','overview'],['03-arrival','arrival'],['04-chalet','chalet'],['05-living','hearth'],['06-bedroom','bed'],
        ['07-bathroom','bath'],['08-glazing','window'],['12-track','tubing'],['16-ice','skate'],['20-cafe','cafe'],
        ['21-lookout','lookout'],['23-simba','pet'],
      ]){if(selected&&selected!==frame)continue;await view(frame);await shot(name);}
    });
    if(!selected||selected==='overview')await scenario(undefined,async({view,shot})=>{await view('overview');await shot('02-evening');},{minute:1280});
    for(const [width,height] of scenesOnly||selected&&selected!=='rental'?[]:[[320,568],[360,780],[390,844],[430,932]]){
      await scenario(undefined,async({v,send,shot})=>{
        await send(v,{type:'approach',place:'home',station:'family-car'});
        await v.locator('[data-car-page=snow-valley]').tap({timeout:20000});
        await v.waitForSelector('[data-snow-pass=day]');
        assert.equal(await v.locator('[data-snow-pass]').count(),3);
        assert.equal(await v.locator('[data-snow-party]').count(),12);
        const overflow=await v.locator('[data-station=family-car]').first().evaluate(el=>el.scrollWidth-el.clientWidth);
        assert.ok(overflow<3);
        await shot('24-rental-'+width);
      },{width,height,home:true});
    }
  }
  if(mode==='all'||mode==='actions'){
    for(const [station,frame,action,name,minimum] of [
      ['hearth','hearth','snowTogetherFire','09-fireside',4],
      ['dining','dining','snowTogetherBreakfast','10-meal',4],
      ['tub','deck','snowTogetherTub','11-tub',5],
      ['tubing','tubing','snowTogetherTube','15-pair-tubing',13],
      ['skate','skate','snowTogetherSkate','17-pair-skating',13],
      ['snow','snow','snowTogetherBalls','18-snowball',8],
      ['snow','snow','snowTogetherBuild','19-snowman',23],
      ...(restOnly?[['hearth','hearth','snowTogetherHug','09b-fireside-hug',3]]:[]),
    ]){
      if(selected&&selected!==station||sportsOnly&&!['skate','tubing'].includes(station)||restOnly&&!['hearth','dining','tub'].includes(station)||petsOnly&&station!=='snow'||petsRemainder&&action==='snowTogetherBalls')continue;
      await scenario(station,async({v,a,view,shot,start,send})=>{
        await view(frame);
        const finish=await start(action,{social:true,minimum});
        if(sportsOnly)await view('sport-close');
        await shot(name);
        if(petsOnly&&action==='snowTogetherBalls'){
          await v.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').frames?.alina?.elapsed>=13.05,undefined,{timeout:16000});
          await shot('18b-alina-snowball');
        }
        if(action==='snowTogetherTub'){
          const partner=await v.evaluate(()=>window.__qaPackets.findLast(p=>p.type==='task_started'&&p.role==='alina'));
          await send(a,{type:'social_finish',taskId:partner.taskId});
          await v.locator('[data-social-finish]').first().click();
        }
        await finish();
        if(action==='snowTogetherBuild')await shot('19b-snowman-complete');
      },{pair:true,scale:sportsOnly||petsOnly?1:.36});
    }
    if(!petsOnly&&!restOnly&&(!selected||selected==='tubing'))for(const [role,id] of [['vlad','13-vlad-tubing'],['alina','14-alina-tubing']]){
      await scenario('tubing',async({view,shot,start})=>{
        await view('tubing');const finish=await start('snowTube',{role,minimum:12});if(sportsOnly)await view('sport-close');await shot(id);await finish();
      },{pair:role==='alina',scale:sportsOnly?1:.36});
    }
    if(!sportsOnly&&!restOnly&&(!selected||selected==='walk'))await scenario('walk',async({v,view,shot,start})=>{
      await view('dog');const finish=await start('snowDogWalk',{minimum:6});
      await v.waitForFunction(()=>{
        const dog=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets?.verdell;
        return dog?.visible&&dog.position[0]<-13.6&&dog.position[2]>5;
      },undefined,{timeout:28000});
      await shot('22-verdell');await finish();
    },{scale:1});
  }
  if(restOnly)for(const [station,action] of [['shower','snowShower'],['bath','snowBath'],['basin','snowWash'],['toilet','snowToilet']]){
    await scenario(station,async({view,shot,start})=>{
      await view('bath');const finish=await start(action,{minimum:2});await shot('rest-action-'+station);await finish();
    },{scale:1});
  }
  if(petsOnly)for(const [station,action] of [['snow','snowAngel'],['pets','snowPetStroke'],['pets','snowPetTreat'],['pets','snowPetRest'],['pets','snowPetFeed']]){
    await scenario(station,async({view,shot,start})=>{
      await view(station==='snow'?'snow':'pet');
      const finish=await start(action,{minimum:3});await shot('pet-'+action);await finish();
    },{scale:1});
  }
  if(mode==='transitions'||petsOnly)await scenario(undefined,async({v,send,shot})=>{
    async function place(name){
      await v.waitForFunction(name=>JSON.parse(document.querySelector('#game-canvas').dataset.resourceReport||'{}').place===name,
        name,{timeout:35000});
    }
    for(let i=1;i<=2;i++){
      await send(v,{type:'snow_trip',pass:'day',solo:true,pets:true});
      await place('snow-valley');
      await v.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.snowValleyQA||'{}').assets===15);
      await shot('transition-'+i+'-snow');
      await send(v,{type:'approach',place:'snow-valley',station:'snow-valley-exit'});
      await place('home');
      await v.waitForFunction(()=>{
        const data=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}');
        const look=data.actors?.vlad?.look;
        return typeof look==='string'&&!look.startsWith('snow-')&&look!=='spa-visit';
      },undefined,{timeout:12000});
      await shot('transition-'+i+'-home');
    }
    assert.ok(metrics['transition-2-home'].geometries<=metrics['transition-1-home'].geometries+5);
    assert.ok(metrics['transition-2-home'].textures<=metrics['transition-1-home'].textures+2);
    checks.push('two winter round trips without sustained geometry or texture growth');
  },{home:true});
  assert.deepEqual(errors,[]);
}finally{
  writeFileSync(join(out,'report.json'),JSON.stringify({metrics,errors,checks},null,2));
  await browser.close();
}
