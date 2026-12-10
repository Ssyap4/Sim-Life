import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {chromium} from 'playwright';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt} from '../src/shared/life.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {homeToysFor,homeToyApproach,PET_IDS} from '../src/shared/pets.ts';
import {applyGuestVisit,advanceGuestVisits} from '../src/shared/guestVisits125.ts';
import {resortTogetherTrip,lakeTogetherTrip,applyWorld} from '../server/locations.ts';
import {seaTrip,seaRent} from '../server/seaBreeze.ts';
import {snowTrip} from '../server/snowValley.ts';
import {SNOW_PASSES} from '../src/shared/snowValley.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
if(!process.env.CI)throw Error('Stage 133 full game visual QA is cloud-only');
const out=resolve(process.env.QA_OUT??'/tmp/pet133-live');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
const mode=process.env.QA_PLACE??'home',errors=[],metrics={};
let server,dir,page;
try{
 let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 s.clock=clockAt(mode==='sea'?18*44:mode==='resort'?22*34:780);
 for(const p of Object.values(s.pets))Object.assign(p,{satiety:95,energy:95,happiness:95,bladder:98,bond:80});
 if(mode==='home'){
  const v=applyGuestVisit(s,'vlad',{type:'guest_invite',contact:'kuzya'});assert.ok(v.ok);s=v.state;
  const at=s.guestVisits.items[0].arriveAt+3;s.clock=clockAt(at);advanceGuestVisits(s,['vlad','alina']);
  assert.equal(s.guestVisits.items[0].phase,'visiting');
  for(const id of PET_IDS){
   const index=homeToysFor(id).findIndex(t=>t.kind===(id==='verdell'?'ball':'mouse')),toy=homeToysFor(id)[index],goal=homeToyApproach(id,index),p=s.pets[id];
   assert.ok(toy);if('id' in toy)p.ownedToys=[toy.id];
   p.position=goal;p.routine={kind:'toy',target:index,goal,startedAt:at,until:at+60,route:{from:goal,path:[]}};
  }
 }else if(mode==='sea'){
  const trip=seaTrip(s,'vlad',true,false);assert.ok(trip.ok,JSON.stringify(trip));s=trip.state;
  const rent=seaRent(s,'vlad',{days:1,previousUntil:0},true);assert.ok(rent.ok,JSON.stringify(rent));s=rent.state;
 }else if(mode==='resort'){
  const trip=resortTogetherTrip(s,'vlad','night',true,false);assert.ok(trip.ok,JSON.stringify(trip));s=trip.state;
 }else if(mode==='snow'){
  const trip=snowTrip(s,'vlad',Object.keys(SNOW_PASSES)[0],true,false);assert.ok(trip.ok,JSON.stringify(trip));s=trip.state;
 }else if(mode==='park'){
  const trip=applyWorld(s,'vlad',{type:'travel',place:'park',dog:true});assert.ok(trip.ok,JSON.stringify(trip));s=trip.state;
  // Server boot releases a saved leash outside the lake. Start at the actual
  // dog station approach so the normal authenticated leash command succeeds.
  Object.assign(s.characters.vlad,approachFor(stationById('park','park-dog'),'vlad'),{pose:'idle'});
 }else if(mode==='lake'){
  const trip=lakeTogetherTrip(s,'vlad','night',true);assert.ok(trip.ok,JSON.stringify(trip));s=trip.state;
 }else throw Error('Unknown mode '+mode);
 dir=mkdtempSync(join(tmpdir(),'pet133-live-'));openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}};});
 page.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&petMotionQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:60000});
 await page.locator('[data-role=vlad]').first().tap();await page.locator('.enter-button').tap();
 await page.locator('#auth').waitFor({state:'hidden',timeout:45000});
 const place=mode==='sea'?'sea-breeze':mode==='snow'?'snow-valley':mode;
 const canvas=page.locator('#game-canvas');
 await page.waitForFunction(place=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place===place,place,{timeout:60000});
 if(mode==='park'){
  await page.evaluate(()=>window.__qaSocket.send(JSON.stringify({type:'dog_leash'})));
  await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.world.dogWalker==='vlad'||p.type==='error'),undefined,{timeout:30000});
  const result=await page.evaluate(()=>window.__qaPackets.filter(p=>p.type==='error'||p.type==='snapshot'&&p.state.world.dogWalker==='vlad').at(-1));
  assert.equal(result?.type,'snapshot',JSON.stringify(result));
 }
 const pets=mode==='park'||mode==='lake'?['verdell']:PET_IDS;
 await page.waitForFunction(count=>Object.values(JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets||{}).filter(x=>x.visible).length===count,pets.length,{timeout:60000});
 async function shot(name){
  await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:90});
  metrics[name]=await canvas.evaluate(el=>({yard:JSON.parse(el.dataset.yardQA||'{}'),camera:JSON.parse(el.dataset.cameraPose||'{}'),resources:JSON.parse(el.dataset.resourceReport||'{}'),inspection:JSON.parse(el.dataset.petInspectionQA||'null')}));
  console.log('CAPTURE',name,JSON.stringify(metrics[name].yard.pets));
 }
 await shot('00-overview');
 for(const pet of pets){
  await page.waitForFunction(pet=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets?.[pet];return p&&p.visible&&!p.motion.walking&&p.motion.settled>1.3},pet,{timeout:90000});
  await page.locator('#showcase-toggle').tap();await page.locator('[data-showcase='+pet+']').tap();
  await page.waitForFunction(pet=>{const c=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}');return c.inspected===pet&&!c.moving},pet,{timeout:60000});

  await page.waitForFunction(pet=>{const el=document.querySelector('#game-canvas'),p=JSON.parse(el.dataset.yardQA||'{}').pets?.[pet],c=JSON.parse(el.dataset.cameraPose||'{}');return p&&!p.motion.walking&&p.motion.settled>1.3&&!c.moving},pet,{timeout:90000});
  for(let j=0;j<3;j++){await shot(pet+'-'+j);await page.waitForTimeout(1000);}
  if(mode==='park'||mode==='lake'){
   await page.waitForFunction(()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets?.verdell;return p?.performance?.gesture&&p.performance.time>.15&&!p.motion.walking},undefined,{timeout:45000});
   await shot('outdoor-gesture');
  }
  const inspection=metrics[pet+'-0'].inspection;assert.ok(inspection?.subject===pet&&inspection.faceClear,JSON.stringify(inspection));
  await page.locator('#showcase-return').tap();
 }
 assert.deepEqual(errors,[]);console.log('LIVE PASS',mode);
}catch(e){
 if(page){await page.screenshot({path:join(out,'failure.jpg'),type:'jpeg',quality:90}).catch(()=>{});
  metrics.failure=await page.locator('#game-canvas').evaluate(el=>({yard:JSON.parse(el.dataset.yardQA||'{}'),camera:JSON.parse(el.dataset.cameraPose||'{}')})).catch(()=>null);}
 throw e;
}finally{
 if(page&&errors.length)await page.screenshot({path:join(out,'error.jpg')}).catch(()=>{});
 if(page)writeFileSync(join(out,'metrics.json'),JSON.stringify({metrics,errors},null,2));
 await page?.close();await server?.close();await browser.close();if(dir)rmSync(dir,{recursive:true,force:true});
}
