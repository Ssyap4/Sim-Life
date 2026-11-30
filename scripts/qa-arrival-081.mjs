import {chromium} from 'playwright';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {spaTogetherTrip} from '../server/locations.ts';
import {applyCareer} from '../server/careers.ts';
import {applyFlagship} from '../server/flagship.ts';
import {shiftWindow} from '../src/shared/careers.ts';
import {clockAt} from '../src/shared/life.ts';
import {DOG_BATH_APPROACH,DOG_BATH_OWNER} from '../src/shared/dogBath.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
async function run(place,command){
 const dir=mkdtempSync(join(tmpdir(),'arrival-081-'));let server,page;
 try{
  let state=initialState();state.money=100000;state.autonomy={vlad:'off',alina:'off'};
  if(place==='spa'){
   const visit=spaTogetherTrip(state,'vlad','package');assert.ok(visit.ok);state=visit.state;
   state.characters.vlad.comfort=20;
  }else if(command.type==='sleep_start'){state.characters.vlad.energy=20;}
  else if(command.type==='job_start'){
   const accepted=applyFlagship(state,'vlad',{type:'flagship_accept',contract:'coffee-site'});assert.ok(accepted.ok);state=accepted.state;
   command.flagship={id:state.flagship.vlad.project.id,stage:0,approach:2};
  }else if(command.type==='career_approach'){
   const now=shiftWindow('it',0).start;state.clock=clockAt(now);
   const hired=applyCareer(state,'vlad',{type:'career_hire',career:'it'},now);assert.ok(hired.ok);
   const shift=applyCareer(hired.state,'vlad',{type:'career_start'},now);assert.ok(shift.ok);state=shift.state;command.nonce=state.careers.residents.vlad.shift.task.nonce;
  }else{
   Object.assign(state.characters.vlad,DOG_BATH_OWNER);
   state.pets.verdell.position={...DOG_BATH_APPROACH};state.pets.verdell.cleanliness=27;
  }
  const files=openServerFiles(dir);files.save(state);
  server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:.1,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
  page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Native=window.WebSocket;window.__packets=[];window.__arrivals=[];
   window.WebSocket=class extends Native{
    constructor(...args){super(...args);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}}
    send(data){if(this.url.includes('/sync')&&typeof data==='string'){try{const p=JSON.parse(data);if(p.type==='pair_arrival'&&p.group<0||p.type==='career_arrive'){window.__arrivals.push(p);return;}}catch{}}return super.send(data);}
   };
   window.__releaseArrival=p=>Native.prototype.send.call(window.__socket,JSON.stringify(p));
  });
  await page.goto('http://127.0.0.1:'+server.port+'/?perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>!document.querySelector('.enter-button')?.disabled,undefined,{timeout:70000});
  await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();
  await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await page.waitForFunction(place=>{const c=document.querySelector('#game-canvas');const r=JSON.parse(c?.dataset.resourceReport||'null');return r?.place===place&&r.calls>0;},place,{timeout:40000});
  await page.evaluate(c=>window.__socket.send(JSON.stringify(c)),command);
  if(command.type==='career_approach'){
   const ack=await page.waitForFunction(()=>window.__arrivals.find(p=>p.type==='career_arrive'),undefined,{timeout:40000}).then(h=>h.jsonValue());
   assert.equal(files.load().careers.residents.vlad.shift.task.phase,'walking');
   await page.evaluate(p=>window.__releaseArrival(p),ack);
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.careers.residents.vlad.shift?.task?.phase==='ready'));
   assert.deepEqual(errors,[]);console.log('ARRIVAL_CLIENT_OK career');return;
  }
  const started=await page.waitForFunction(()=>window.__packets.findLast(p=>p.type==='task_started'&&p.role==='vlad'),undefined,{timeout:10000}).then(h=>h.jsonValue());
  assert.equal(started.arrivalGroup,-started.taskId);
  const ack=await page.waitForFunction(id=>window.__arrivals.find(p=>p.taskId===id),started.taskId,{timeout:40000}).then(h=>h.jsonValue());
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(id=>window.__packets.some(p=>(p.type==='task_active'||p.type==='task_ended')&&p.taskId===id),started.taskId),false);
  if(place==='spa')assert.equal(files.load().world.spa.vlad.progress?.spaMassage,undefined);else if(command.type==='sleep_start'){assert.notEqual(files.load().characters.vlad.pose,'sleep');assert.equal(files.load().characters.vlad.energy,20);}else if(command.type==='job_start'){assert.equal(files.load().activeShifts.vlad,undefined);assert.equal(files.load().money,100000);}else assert.ok(files.load().pets.verdell.cleanliness<100);
  await page.evaluate(p=>window.__releaseArrival(p),ack);
  if(command.type==='job_start'){
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='snapshot'&&p.state.activeShifts.vlad?.flagship));
   assert.equal(files.load().money,99550);assert.equal(files.load().characters.vlad.pose,'work');assert.deepEqual(errors,[]);console.log('ARRIVAL_CLIENT_OK flagship');return;
  }
  if(command.type==='sleep_start'){
   await page.waitForFunction(()=>window.__packets.some(p=>p.type==='time_status'&&p.status.sleepers.vlad==='full'));
   assert.equal(files.load().characters.vlad.pose,'sleep');assert.deepEqual(errors,[]);console.log('ARRIVAL_CLIENT_OK sleep');return;
  }
  await page.waitForFunction(id=>window.__packets.some(p=>p.type==='task_active'&&p.taskId===id),started.taskId,{timeout:5000});
  await page.waitForFunction(id=>window.__packets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.outcome==='completed'),started.taskId,{timeout:15000});
  if(place==='spa')assert.ok(files.load().world.spa.vlad.used.includes('spaMassage'));else assert.equal(files.load().pets.verdell.cleanliness,100);
  assert.deepEqual(errors,[]);console.log('ARRIVAL_CLIENT_OK',place);
 }finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}
try{
 await run('spa',{type:'local_activity',station:'spa-massage-v',action:'spaMassage'});
 await run('home',{type:'pet_action',pet:'verdell',action:'bathe'});
 await run('home',{type:'sleep_start',mode:'full'});
 await run('work-it',{type:'career_approach'});
 await run('home',{type:'job_start',job:'vibeSite',device:'desktop'});
}finally{await browser.close();}
