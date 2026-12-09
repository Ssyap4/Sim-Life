import {createRequire} from 'node:module';
const {chromium}=createRequire(process.env.QA_PLAYWRIGHT_ROOT??import.meta.url)('playwright');
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {spawn,approachFor,stationById} from '../src/shared/locations.ts';
import {CAREERS,isCareerPlace,careerAt,shiftWindow} from '../src/shared/careers.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {applyCareer} from '../server/careers.ts';
import {applyWorld} from '../server/locations.ts';
import {districtArrival} from '../src/shared/district.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out=process.env.QA_OUT??join(tmpdir(),'simourhome-street-132');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
 for(const place of (process.env.QA_PLACES??'pub,district').split(','))for(const minute of (process.env.QA_NIGHT==='1'?[720,1260]:[720])){
  const dir=mkdtempSync(join(tmpdir(),'town131-'));let server,p;
  try{
   let s=initialState();s.clock.minute=minute;s.autonomy={vlad:'off',alina:'off'};s.money=100000;
   const career=isCareerPlace(place)?careerAt(place):undefined,role=career?CAREERS[career].owner:place==='salon'?'alina':'vlad';
   if(career){const window=Array.from({length:7},(_,i)=>shiftWindow(career,i)).find(w=>w.open&&w.mode==='office');assert.ok(window);s.clock=clockAt(window.start+30);for(const command of [{type:'career_hire',career},{type:'career_start'}]){const r=applyCareer(s,role,command,gameMinutes(s.clock));assert.ok(r.ok,r.reason);s=r.state;}}
   else if(place==='spa'||place==='grooming'){Object.assign(s.characters[role],approachFor(stationById('home','family-car'),role));const r=applyWorld(s,role,{type:'car_travel',place,...(place==='grooming'?{pet:'verdell'}:{})});assert.ok(r.ok,r.reason);s=r.state;}
   else{s.world.places[role]=place;Object.assign(s.characters[role],place==='district'?districtArrival('pub',role):spawn(place,role),{pose:'idle'});}
   if(place==='pub'||place==='district'){s.world.carDriver='vlad';s.world.miniDriver='alina';s.world.carParkedAt='pub';s.world.miniParkedAt='pub';}
   openServerFiles(dir).save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
   const errors=[];p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
   await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'commit',timeout:120000});
   await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').evaluate(e=>e.click());await p.locator('.enter-button').evaluate(e=>e.click());await p.locator('#auth').waitFor({state:'hidden',timeout:60000});
   await p.waitForFunction(place=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose??'null')?.place===place,place,{timeout:60000});
   await p.waitForTimeout(1000);const label=place+'-'+minute;for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
   await p.screenshot({path:join(out,label+'-default.jpg'),type:'jpeg',quality:92,timeout:90000});
   await p.locator('#game-canvas').evaluate(e=>e.dataset.wallView='townscape-overview');await p.waitForTimeout(800);
   await p.screenshot({path:join(out,label+'-overview.jpg'),type:'jpeg',quality:92});
   if(place==='pub'||place==='district'){await p.locator('#game-canvas').evaluate(e=>e.dataset.wallView='street132');await p.waitForTimeout(1000);await p.screenshot({path:join(out,label+'-parking.jpg'),type:'jpeg',quality:92});}
   assert.equal(openServerFiles(dir).load().world.places[role],place);assert.deepEqual(errors,[]);console.log('STREET132_OK',label);
  }finally{await p?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser.close();}
