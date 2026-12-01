import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {weatherAt} from '../src/shared/weather.ts';
const out='/tmp/simourhome-home-perimeter';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'home-perimeter-'));let browser,server;
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock.minute=750;
 for(let d=1;d<150;d++){s.clock.day=d;if(weatherAt(s.clock).temp>=20&&weatherAt(s.clock).kind==='clear')break;}
 openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:60000});
 await page.locator('[data-role=vlad]').first().tap();await page.locator('.enter-button').tap();
 await page.locator('#auth').waitFor({state:'hidden',timeout:45000});
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').place==='home',undefined,{timeout:60000});
 await page.waitForTimeout(1000);
 await page.screenshot({path:join(out,'01-mobile-default.jpg'),type:'jpeg',quality:90});
 await page.setViewportSize({width:900,height:700});
 for(const view of ['perimeter-wide','perimeter-rear','perimeter-east','kitchen-glass','bedroom-glass','wing-glass','threshold-detail']){
  await page.evaluate(v=>document.querySelector('#game-canvas').dataset.wallView=v,view);
  await page.waitForTimeout(800);
  await page.screenshot({path:join(out,view+'.jpg'),type:'jpeg',quality:90});
 }
 const telemetry=await page.locator('#game-canvas').evaluate(el=>JSON.parse(el.dataset.yardQA));
 assert.equal(telemetry.grass,0);assert.deepEqual(errors,[]);
 console.log('PERIMETER_CAPTURE_OK');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
