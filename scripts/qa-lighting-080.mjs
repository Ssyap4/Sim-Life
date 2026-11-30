import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {weatherAt} from '../src/shared/weather.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';

const phases=[['day',750],['evening',1140],['night',1320]];
const day=Array.from({length:360},(_,i)=>i+1).find(day=>{
 const weather=phases.map(([,minute])=>weatherAt({day,minute}));
 return weather.every(w=>w.kind==='clear'&&w.snow===0&&w.wind===weather[0].wind&&w.season===weather[0].season);
});
assert.ok(day,'same clear weather, season, ground and wind in all phases');
const mode=process.env.LIGHTING_EXPERIMENT??'baseline';assert.ok(['baseline','stable','guarded','range','economy'].includes(mode));
const coldNight=process.env.LIGHTING_COLD_NIGHT==='1';
const out='/tmp/simourhome-080-lighting'+(mode==='baseline'?'':'-'+mode)+(coldNight?'-cold-night':'');mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'lighting-080-'));let browser,server;
const report=[],errors=[];let page,boot;
function saveReport(){writeFileSync(join(out,'report.json'),JSON.stringify({mode,day,coldNight,boot,weather:phases.map(([,minute])=>weatherAt({day,minute})),report,errors},null,2));}
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock={day,minute:coldNight?1320:700};
 openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,
  lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text());});
 // The renderer-only override is independent of normal live network traffic.
 const navigationStarted=performance.now();
 await page.goto('http://127.0.0.1:'+server.port+'/?perfQA=1&cameraQA=1&sideWallsQA=1&gfx=full&lightingExperiment='+mode,{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>!document.querySelector('.enter-button')?.disabled,undefined,{timeout:70000});
 const menuReady=performance.now();
 await page.locator('[data-role=vlad]').first().click();const enterStarted=performance.now();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 const canvas=page.locator('#game-canvas');
 await page.waitForFunction(()=>{const r=JSON.parse(document.querySelector('#game-canvas').dataset.resourceReport||'null');return r?.place==='home'&&r.revision!==undefined&&r.calls>0;},undefined,{timeout:40000});
 const bootReport=await canvas.evaluate(c=>JSON.parse(c.dataset.resourceReport));
 boot={menuMs:menuReady-navigationStarted,enterMs:performance.now()-enterStarted,totalMs:performance.now()-navigationStarted,report:bootReport};
 console.log('LIGHTING_BOOT',JSON.stringify({mode,coldNight,...boot}));saveReport();
 assert.ok(bootReport.calls>0&&bootReport.revision!==undefined);
 if(coldNight){if(mode==='economy')assert.equal(bootReport.lights.PointLight??0,0);assert.ok(Math.abs(bootReport.lightMinute-gameMinutes({day,minute:1320}))<2);await page.screenshot({path:join(out,'cold-night.png')});assert.deepEqual(errors,[]);saveReport();}
 else {
 let baseline;
 for(const view of ['living','yard-wide']){
  await canvas.evaluate((el,v)=>el.dataset.wallView=v,view);
  await page.waitForTimeout(1200);
  for(const [label,minute] of [...phases,['return-day',750],['return-night',1320]]){
   const expected=gameMinutes({day,minute});
   await canvas.evaluate((el,minute)=>{el.dataset.qaLightOverride=String(minute);},expected);
   await page.waitForFunction(expected=>{const c=document.querySelector('#game-canvas');const r=JSON.parse(c.dataset.firstLightFrame||'null');return r?.place==='home'&&r.lightMinute===expected&&r.calls>0;},expected,{timeout:40000});
   const first=await canvas.evaluate(c=>JSON.parse(c.dataset.firstLightFrame));
   // Visual phase is isolated from WebSocket reconnects. Snapshot clock
   // reconciliation is covered independently in calendar.test.ts.
   const samples=[];
   for(let i=0;i<3;i++){await page.waitForTimeout(700);samples.push(await canvas.evaluate(c=>JSON.parse(c.dataset.resourceReport)));}
   const cadence=await page.evaluate(()=>new Promise(resolve=>{let previous=0;const times=[];function sample(t){if(previous)times.push(t-previous);previous=t;if(times.length<12)requestAnimationFrame(sample);else{times.sort((a,b)=>a-b);resolve({medianMs:times[6],p90Ms:times[10],maxMs:times[11]});}}requestAnimationFrame(sample);}));
   const camera=await canvas.evaluate(c=>JSON.parse(c.dataset.cameraPose));
   for(const r of [first,...samples]){
    assert.equal(r.lightMinute,expected);assert.equal(r.weather,'clear');assert.equal(r.quality,'high');assert.equal(r.lightingExperiment,mode);if(mode==='economy')assert.equal(r.lights.PointLight??0,0);else if(mode!=='baseline')assert.equal(r.lights.PointLight,3);assert.ok(r.calls>0&&r.triangles>0&&r.programs>0);
    assert.ok(Number.isFinite(r.cpuFrameMs)&&r.cpuFrameMs>=0);
    baseline??=r.buffer;assert.deepEqual(r.buffer,baseline);
   }
   report.push({view,label,clock:expected,first,samples,cadence,camera:{eye:camera.eye,target:camera.target}});
   console.log('LIGHTING_PHASE',JSON.stringify({mode,view,label,firstMs:first.cpuFrameMs,programs:first.programs,newPrograms:first.programDetails?.filter(p=>!report.slice(0,-1).some(r=>r.first.programDetails?.some(q=>q.id===p.id))),lights:first.lights,cadence}));saveReport();
   await page.screenshot({path:join(out,view+'-'+label+'.png')});
  }
 }
 for(const view of ['living','yard-wide']){const rows=report.filter(r=>r.view===view);for(const r of rows.slice(1))assert.deepEqual(r.camera,rows[0].camera);}
 if(mode==='economy'){
  const reference=report.find(r=>r.label==='night').samples[0].homePoint;
  assert.deepEqual(reference.position,[1.2,2.65,-2]);
  for(const row of report.filter(r=>r.label==='night'||r.label==='return-night'))for(const sample of row.samples)assert.deepEqual(sample.homePoint,reference);
  for(const view of ['bedroom','west','east','yard-lawn','study','living','yard-wide']){
   await canvas.evaluate((el,v)=>el.dataset.wallView=v,view);await page.waitForTimeout(1000);
   const r=await canvas.evaluate(c=>JSON.parse(c.dataset.resourceReport));assert.deepEqual(r.homePoint,reference);assert.equal(r.lights.PointLight??0,0);
   console.log('FIXED_HOME_LIGHT',JSON.stringify({view,homePoint:r.homePoint}));
  }
 }
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(report));
 saveReport();
 }
}catch(error){
 if(page){const failure=await page.evaluate(()=>({resource:document.querySelector('#game-canvas')?.dataset.resourceReport,first:document.querySelector('#game-canvas')?.dataset.firstLightFrame,authHidden:document.querySelector('#auth')?.hidden})).catch(()=>null);console.log('LIGHTING_FAILURE',JSON.stringify({mode,coldNight,failure,errors}));}
 saveReport();throw error;
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
