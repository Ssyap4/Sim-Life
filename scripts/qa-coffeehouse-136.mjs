import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {spawn} from '../src/shared/locations.ts';
import {districtArrival} from '../src/shared/district.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-coffeehouse-136';mkdirSync(out,{recursive:true});
for(const place of ['coffeehouse','district']){
 const dir=mkdtempSync(join(tmpdir(),'coffeehouse136-'));let server,browser;const errors=[];
 try{
  const s=initialState();s.clock.minute=900;s.autonomy={vlad:'off',alina:'off'};s.money=100000;
  s.world.places.vlad=place;Object.assign(s.characters.vlad,place==='coffeehouse'?spawn(place,'vlad'):districtArrival('coffeehouse','vlad'),{pose:'idle'});
  s.contactInbox.lastAt.vlad=gameMinutes(s.clock);s.contactInbox.lastAt.alina=gameMinutes(s.clock);
  openServerFiles(dir).save(s);
  server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
  browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
  await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=vlad]').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await p.waitForFunction(place=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose??'null')?.place===place,place,{timeout:45000});
  for(const view of place==='coffeehouse'?['coffeehouse-overview','coffeehouse-counter','coffeehouse-table','coffeehouse-work','coffeehouse-context']:['coffeehouse-exterior']){
   await p.locator('#game-canvas').evaluate((e,v)=>e.dataset.wallView=v,view);await p.waitForTimeout(1400);
   for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
   await p.screenshot({path:join(out,view+'.jpg'),type:'jpeg',quality:92});
  }
  assert.equal(openServerFiles(dir).load().world.places.vlad,place);assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}
console.log('COFFEEHOUSE_REAL_BROWSER_LAYOUT_OK');
