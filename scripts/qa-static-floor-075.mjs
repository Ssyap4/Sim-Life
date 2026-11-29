import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {spawn} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-075-static-floor';mkdirSync(out,{recursive:true});
const places=['venue','spa','fitness','industrial','electronics','buildshop','cafe','petshop','clothing'];
const dir=mkdtempSync(join(tmpdir(),'sim075-floor-'));
const report=[];let browser,server;
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 for(const baseline of [true,false]){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(()=>{const Native=window.WebSocket;window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync'))window.__socket=this;}};});
   await page.goto('http://127.0.0.1:'+server.port+'/?perfQA=1&cameraQA=1'+(baseline?'&staticBaselineQA=1':''),{waitUntil:'domcontentloaded',timeout:60000});
   await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('.enter-button').tap();
   await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   const current=structuredClone(s);current.revision=1000;
   for(const place of places){
    for(const role of ['vlad','alina']){current.world.places[role]=place;Object.assign(current.characters[role],spawn(place,role),{pose:'idle'});}
    current.revision++;
    await page.evaluate(state=>window.__socket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'snapshot',state})})),current);
    await page.waitForFunction(({place,revision})=>{
     const c=document.querySelector('#game-canvas'),r=JSON.parse(c.dataset.resourceReport||'null'),q=JSON.parse(c.dataset.cameraPose||'null');
     return r?.place===place&&r.revision===revision&&r.calls>0&&q?.place===place&&!q.moving&&!document.querySelector('#world-transition')?.hasAttribute('data-pending-place');
    },{place,revision:current.revision},{timeout:60000});
    await page.waitForTimeout(1000);
    const data=await page.locator('#game-canvas').evaluate(c=>({resource:JSON.parse(c.dataset.resourceReport),camera:JSON.parse(c.dataset.cameraPose)}));
    const r={place,baseline,calls:data.resource.calls,triangles:data.resource.triangles,geometries:data.resource.geometries,eye:data.camera.eye,target:data.camera.target};
    report.push(r);console.log('STATIC_RENDER_075 '+JSON.stringify(r));
    await page.screenshot({path:join(out,place+(baseline?'-before':'-after')+'.png')});
   }
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
 const comparison=places.map(place=>{
  const before=report.find(r=>r.place===place&&r.baseline),after=report.find(r=>r.place===place&&!r.baseline);
  assert.ok(Math.hypot(...before.eye.map((v,i)=>v-after.eye[i]))<.15,place+' camera equivalence');
  assert.ok(Math.hypot(...before.target.map((v,i)=>v-after.target[i]))<.15,place+' target equivalence');
  return {place,before:before.calls,after:after.calls,trianglesBefore:before.triangles,trianglesAfter:after.triangles};
 });
 const total=comparison.reduce((t,r)=>({before:t.before+r.before,after:t.after+r.after}),{before:0,after:0});
 assert.ok(total.after<total.before,'Expected fewer actual draw calls');
 console.log('STATIC_RENDER_COMPARE_075 '+JSON.stringify({comparison,total}));
 writeFileSync(join(out,'comparison.json'),JSON.stringify({comparison,total},null,2));
}finally{writeFileSync(join(out,'frames.json'),JSON.stringify(report,null,2));await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
