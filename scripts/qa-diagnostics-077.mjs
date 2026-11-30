import {openPhoneApp} from './qa-phone-navigation.mjs';
import {chromium} from 'playwright';
import {mkdtempSync,existsSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
const dir=mkdtempSync(join(tmpdir(),'diag-browser-077-'));
const seed=initialState();seed.money=100000;seed.autonomy={vlad:'off',alina:'off'};
const upgraded=process.env.QA_UPGRADED_DEVICES==='1';
if(upgraded)seed.world.electronics={desktop:'pcPro',laptop:'laptopPlus',tv:'tvOLED',coffee:'coffeePremium',phones:{vlad:'phonePro',alina:'phoneLite'}};
openServerFiles(dir).save(seed);
const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const file=join(dir,'device-diagnostics','vlad.jsonl');
const read=()=>existsSync(file)?readFileSync(file,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)):[];
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.port+'/?diagnostics=1'+(process.env.REQUIRE_LAZY_ELECTRONICS==='1'?'&perfQA=1':''),{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').click();await page.locator('.enter-button').click();
 await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.locator('.diagnostic-indicator').waitFor({state:'visible'});
 if(process.env.REQUIRE_LAZY_ELECTRONICS==='1'){
  const wanted=(upgraded?['pcPro','laptopPlus','tvOLED','coffeePremium','phonePro','phoneLite']:['pcStart','laptopStart','tvStart','coffeeStart','phoneStart','phoneStart']).sort();
  await page.waitForFunction(wanted=>{
   const report=JSON.parse(document.querySelector('canvas[data-resource-report]')?.dataset.resourceReport??'{}');
   return report.revision!==undefined&&JSON.stringify((report.devices??[]).filter(d=>d.selected).map(d=>d.id).sort())===JSON.stringify(wanted);
  },wanted,{timeout:30000});
  const devices=await page.evaluate(()=>JSON.parse(document.querySelector('canvas[data-resource-report]').dataset.resourceReport).devices);
  assert.equal(devices.length,upgraded?12:6,JSON.stringify(devices));
  console.log('LAZY_ELECTRONICS_BROWSER_OK',JSON.stringify(devices));
 }
 await page.waitForTimeout(1000);
 // Synthetic UI-thread stall. This is not a physical-device FPS benchmark.
 await page.evaluate(()=>{const until=performance.now()+800;while(performance.now()<until){}});
 for(let i=0;i<30&&!read().some(r=>r.events.some(e=>e[1]==='gap'&&e[2]>=750));i++)await page.waitForTimeout(500);
 const rows=read();assert.ok(rows.some(r=>r.events.some(e=>e[1]==='gap'&&e[2]>=750)),JSON.stringify(rows.slice(-2)));
 assert.ok(rows.every(r=>r.role==='vlad'&&r.events.length<=48));
 if(process.env.REQUIRE_GL_PROBE==='1')assert.ok(rows.some(r=>r.events.some(e=>e[1]==='glProbe'&&e[2]>0)),'WebGL probe not installed: '+JSON.stringify(rows.flatMap(r=>r.events).filter(e=>['glProbe','bufferDrop','glStall'].includes(e[1]))));
 if(process.env.REQUIRE_BAKED_ROOTS==='1')assert.ok(rows.some(r=>r.events.some(e=>e[1]==='hairFit'&&e[3]===1)),'Prepared hair root path did not run');
 await page.locator('#phone-btn').tap();await openPhoneApp(page,'gameSettings','tap');
 await page.getByRole('button',{name:'Остановить диагностику',exact:true}).tap();
 await page.locator('.diagnostic-indicator').waitFor({state:'detached'});
 assert.equal(new URL(page.url()).searchParams.has('diagnostics'),false);
 await page.waitForTimeout(6000);const n=read().length;
 await page.waitForTimeout(6000);assert.equal(read().length,n);
 assert.deepEqual(errors,[]);
 console.log('DIAGNOSTICS_BROWSER_OK',JSON.stringify({batches:n,stallRecorded:true,optOut:true}));
}finally{await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
