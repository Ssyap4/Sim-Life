import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-080-overview';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'overview-080-'));let browser,server,page;
const report=[],errors=[];
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock={day:4,minute:1140};
 // Both residents in the same open living area; disable gameplay autonomy.
 Object.assign(s.characters.vlad,{x:-2.2,z:1.9,pose:'idle'});
 Object.assign(s.characters.alina,{x:-1.1,z:1.9,pose:'idle'});
 openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,
  lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:414,height:896},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text());});
 await page.goto('http://127.0.0.1:'+server.port+'/?perfQA=1&cameraQA=1&sideWallsQA=1&gfx=full',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>!document.querySelector('.enter-button')?.disabled,undefined,{timeout:70000});
 await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 const canvas=page.locator('#game-canvas');
 async function take(label,view,mode,expected){
  await canvas.evaluate((el,{view,mode})=>{el.dataset.wallView=view;el.dataset.qaResidentOverview=mode;el.dataset.qaStaticBatches=mode;},{view,mode});
  await page.waitForTimeout(1800);
  await page.waitForFunction(({expected})=>{const r=JSON.parse(document.querySelector('#game-canvas').dataset.resourceReport||'null');if(!r?.calls||r.revision===undefined)return false;
   if(expected==='unloaded')return r.residentOverview===null;
   const o=r.residentOverview;if(!o)return false;
   return [o.vlad,o.alina].every(p=>p.parts===4&&p.far===(expected==='far')&&(expected==='far'?p.current<p.full:p.current===p.full));
  },{expected},{timeout:40000});
  const data=await canvas.evaluate(c=>({report:JSON.parse(c.dataset.resourceReport),camera:JSON.parse(c.dataset.cameraPose)}));
  report.push({label,...data});console.log('RESIDENT_OVERVIEW',JSON.stringify({label,triangles:data.report.triangles,calls:data.report.calls,detail:data.report.residentOverview,staticBatches:data.report.staticBatches,submitted:data.report.submitted}));
  writeFileSync(join(out,'report.json'),JSON.stringify({report,errors},null,2));await page.screenshot({path:join(out,label+'.png')});return data.report;
 }
 const full=await take('wide-full','overview-test','off','unloaded');
 const low=await take('wide-reduced','overview-test','on','far');
 assert.ok(low.staticBatches?.savedCalls>=10);assert.ok(low.calls<full.calls-5);assert.ok(low.triangles<full.triangles-30000,JSON.stringify({full:full.triangles,low:low.triangles}));
 assert.equal(low.residentOverview.vlad.full+low.residentOverview.alina.full,104494);
 assert.equal(low.residentOverview.vlad.current+low.residentOverview.alina.current,41792);
 const close=await take('close-authored','living','on','full');
 const closeOff=await take('close-reference','living','off','full');
 assert.equal(close.staticBatches.savedCalls,0);assert.deepEqual(close.buffer,closeOff.buffer);assert.equal(close.residentOverview.vlad.current,closeOff.residentOverview.vlad.current);
 await take('wide-restored','overview-test','on','far');
 assert.deepEqual(errors,[]);
}catch(e){console.log('RESIDENT_OVERVIEW_FAILURE',JSON.stringify({errors,report:report.map(r=>({label:r.label,detail:r.report.residentOverview,triangles:r.report.triangles}))}));if(page)await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
