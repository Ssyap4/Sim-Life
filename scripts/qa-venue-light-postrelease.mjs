import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {STATIONS,approachFor,stationById} from '../src/shared/locations.ts';
import {isCareerPlace,careerAt,CAREERS,shiftWindow} from '../src/shared/careers.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {applyCareer} from '../server/careers.ts';
import {applyWorld} from '../server/locations.ts';
import {interiorLighting} from '../src/game/InteriorAtmosphere.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const mode=process.argv[2]??'leisure',out='/tmp/simourhome-venue-light-'+mode;mkdirSync(out,{recursive:true});
const cases=mode==='leisure'?['fitness','clinic','grooming','salon','barber']:['dev-studio','work-it','work-detail','work-marketing','work-clinic'];
const report=[];let browser;
try{
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 for(const place of cases){
  const dir=mkdtempSync(join(tmpdir(),'venue-light-'));let server,page;
  try{
   let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock={day:18,minute:1320};
   const role=isCareerPlace(place)?CAREERS[careerAt(place)].owner:place==='salon'?'alina':'vlad';
   if(isCareerPlace(place)){
    const id=careerAt(place),day=Array.from({length:7},(_,i)=>17+i).find(d=>{const w=shiftWindow(id,d);return w.open&&w.mode==='office';});assert.notEqual(day,undefined);
    s.clock=clockAt(shiftWindow(id,day).start);let result=applyCareer(s,role,{type:'career_hire',career:id},gameMinutes(s.clock));assert.ok(result.ok,result.reason);result=applyCareer(result.state,role,{type:'career_start'},gameMinutes(s.clock));assert.ok(result.ok,result.reason);s=result.state;
   }else if(place==='grooming'){
    Object.assign(s.characters[role],approachFor(stationById('home','family-car'),role));const result=applyWorld(s,role,{type:'car_travel',place:'grooming',pet:'simba'});assert.ok(result.ok,result.reason);s=result.state;
   }else{s.world.places[role]=place;Object.assign(s.characters[role],approachFor(STATIONS[place][0],role));}
   const night=(s.clock.day-1)*1440+1320;
   openServerFiles(dir).save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
   page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|webgl|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text());});
   await page.goto('http://127.0.0.1:'+server.port+'/?perfQA=1&cameraQA=1&lightingExperiment=economy&weather=clear',{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>{const b=document.querySelector('.enter-button');return b&&!b.disabled;},undefined,{timeout:70000});
   await page.locator('[data-role='+role+']').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   const canvas=page.locator('#game-canvas');
   await page.waitForFunction(p=>{const c=document.querySelector('#game-canvas');const r=JSON.parse(c?.dataset.resourceReport||'null');return r?.place===p&&r.calls>0;},place,{timeout:40000});
   await page.waitForFunction(()=>{const t=document.querySelector('#world-transition');return !t?.dataset.pendingPlace&&Number(getComputedStyle(t).opacity)<.01;},undefined,{timeout:15000});
   // Night rendering for workplaces is tested independently of opening hours.
   await canvas.evaluate((c,t)=>c.dataset.qaLightOverride=String(t),night);
   await page.waitForFunction(({p,t})=>{const c=document.querySelector('#game-canvas');const r=JSON.parse(c.dataset.resourceReport||'null');const l=JSON.parse(c.dataset.venueLight||'null');return r?.place===p&&r.lightMinute===t&&l?.place===p&&l.night;},{p:place,t:night},{timeout:40000});
   const expected=interiorLighting(place);assert.ok(expected);
   const capture=async(label)=>{const data=await canvas.evaluate(c=>({light:JSON.parse(c.dataset.venueLight),resources:JSON.parse(c.dataset.resourceReport)}));assert.equal(data.light.key,expected.key);assert.equal(data.light.fill,expected.fill);assert.equal(data.light.shadow,false);assert.equal(data.resources.lights.PointLight??0,0);assert.equal(data.resources.lights.DirectionalLight,1);assert.equal(data.resources.lights.HemisphereLight,1);assert.ok(data.resources.calls>0);await page.screenshot({path:join(out,place+'-'+label+'.png'),timeout:20000});report.push({place,label,...data});writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));};
   await capture('night');
   if(place==='fitness'){
    const day=(s.clock.day-1)*1440+750;await canvas.evaluate((c,t)=>c.dataset.qaLightOverride=String(t),day);
    await page.waitForFunction(t=>{const c=document.querySelector('#game-canvas');const r=JSON.parse(c.dataset.firstLightFrame||'null');const l=JSON.parse(c.dataset.venueLight||'null');return r?.lightMinute===t&&r.place==='fitness'&&l&&!l.night;},day,{timeout:40000});
    await capture('day');
   }
   assert.deepEqual(errors,[]);console.log('VENUE_LIGHT_OK',place);
  }finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser?.close();}
