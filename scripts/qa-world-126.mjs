import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const out='/tmp/simourhome-world-126';
mkdirSync(out,{recursive:true});
const vite=await createServer({server:{host:'127.0.0.1',port:0},configFile:false});
let browser;
try{
 await vite.listen();
 const port=vite.httpServer.address().port;
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port+'/qa-world-126.html');
 await page.waitForFunction(()=>typeof window.drawRide==='function');
 for(const [name,to,from,vehicle,minute,p] of [
  ['01-district','market','home',undefined,720,.55],
  ['02-forest','lake','home',undefined,720,.55],
  ['03-winter','snow-valley','home','mini',720,.55],
  ['04-coast','sea-breeze','home',undefined,720,.55],
  ['05-coast-return','home','sea-breeze','mini',1085,.35],
  ['06-district-reset','market','home',undefined,720,.55],
 ]){
  const calls=await page.evaluate(args=>window.drawRide(...args),[to,from,vehicle,minute,p]);
  assert.ok(calls>0&&calls<400,'Unexpected draw calls '+calls);
  const file=join(out,name+'.jpg');await page.screenshot({path:file,type:'jpeg',quality:82});
  console.log('WORLD126',name,calls);
  if(process.env.SIM_ARTIFACT_ONLY!=='1'){const b64=readFileSync(file).toString('base64');for(let i=0;i<b64.length;i+=6000)console.log('WORLD126_IMAGE '+name+' '+(i/6000)+' '+b64.slice(i,i+6000));}
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();await vite.close();}
