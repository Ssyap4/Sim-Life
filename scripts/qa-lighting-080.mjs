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
const mode=process.env.LIGHTING_EXPERIMENT??'baseline';assert.ok(['baseline','stable','guarded'].includes(mode));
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
 await page.addInitScript(()=>{const Native=window.WebSocket;window.WebSocket=class extends Native{
  constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{
   // This is a fixed rendering fixture. Normal background packets must not
   // overwrite a synthetic phase, even via syncHousehold or time-status render.
   if(window.__qaOverrideClock&&e.isTrusted&&typeof e.data==='string'&&['clock_sync','snapshot','time_status','online'].includes(JSON.parse(e.data).type))e.stopImmediatePropagation();
  });}}
 };});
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
 if(coldNight){assert.ok(Math.abs(bootReport.lightMinute-gameMinutes({day,minute:1320}))<2);await page.screenshot({path:join(out,'cold-night.png')});assert.deepEqual(errors,[]);saveReport();}
 else {
 let baseline;
 await page.evaluate(()=>{window.__qaOverrideClock=true;});
 for(const view of ['living','yard-wide']){
  await canvas.evaluate((el,v)=>el.dataset.wallView=v,view);
  await page.waitForTimeout(1200);
  for(const [label,minute] of [...phases,['return-day',750],['return-night',1320]]){
   const expected=gameMinutes({day,minute});
   await page.evaluate(minutes=>{window.__qaOverrideClock=true;window.__qaSocket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'clock_sync',sample:{minutes,multiplier:0}})}));},expected);
   await page.waitForFunction(expected=>{const c=document.querySelector('#game-canvas');const r=JSON.parse(c.dataset.firstLightFrame||'null');return r?.place==='home'&&r.lightMinute===expected&&r.calls>0;},expected,{timeout:40000});
   const first=await canvas.evaluate(c=>JSON.parse(c.dataset.firstLightFrame));
   // Reproduce a routine snapshot whose saved clock lags the live visual time.
   // The packet is synthetic and this fixture is isolated from live saves.
   if(view==='living'&&label==='evening'){
    const stale=structuredClone(s);stale.revision=Math.max(stale.revision,first.revision)+1;
    await page.evaluate(state=>window.__qaSocket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'snapshot',state})})),stale);
    await page.waitForFunction(({revision,expected})=>{const r=JSON.parse(document.querySelector('#game-canvas').dataset.resourceReport||'null');return r?.revision===revision&&r.lightMinute===expected;},{revision:stale.revision,expected},{timeout:40000});
   }
   const samples=[];
   for(let i=0;i<3;i++){await page.waitForTimeout(700);samples.push(await canvas.evaluate(c=>JSON.parse(c.dataset.resourceReport)));}
   const cadence=await page.evaluate(()=>new Promise(resolve=>{let previous=0;const times=[];function sample(t){if(previous)times.push(t-previous);previous=t;if(times.length<12)requestAnimationFrame(sample);else{times.sort((a,b)=>a-b);resolve({medianMs:times[6],p90Ms:times[10],maxMs:times[11]});}}requestAnimationFrame(sample);}));
   const camera=await canvas.evaluate(c=>JSON.parse(c.dataset.cameraPose));
   for(const r of [first,...samples]){
    assert.equal(r.lightMinute,expected);assert.equal(r.weather,'clear');assert.equal(r.quality,'high');assert.equal(r.lightingExperiment,mode);if(mode!=='baseline')assert.equal(r.lights.PointLight,3);assert.ok(r.calls>0&&r.triangles>0&&r.programs>0);
    assert.ok(Number.isFinite(r.cpuFrameMs)&&r.cpuFrameMs>=0);
    baseline??=r.buffer;assert.deepEqual(r.buffer,baseline);
   }
   report.push({view,label,clock:expected,first,samples,cadence,camera:{eye:camera.eye,target:camera.target}});
   console.log('LIGHTING_PHASE',JSON.stringify({mode,view,label,firstMs:first.cpuFrameMs,programs:first.programs,lights:first.lights,cadence}));saveReport();
   await page.screenshot({path:join(out,view+'-'+label+'.png')});
  }
 }
 for(const view of ['living','yard-wide']){const rows=report.filter(r=>r.view===view);for(const r of rows.slice(1))assert.deepEqual(r.camera,rows[0].camera);}
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(report));
 saveReport();
 }
}catch(error){
 if(page){const failure=await page.evaluate(()=>({resource:document.querySelector('#game-canvas')?.dataset.resourceReport,first:document.querySelector('#game-canvas')?.dataset.firstLightFrame,authHidden:document.querySelector('#auth')?.hidden})).catch(()=>null);console.log('LIGHTING_FAILURE',JSON.stringify({mode,coldNight,failure,errors}));}
 saveReport();throw error;
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
