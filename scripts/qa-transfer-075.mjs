import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-075-transfer';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim075-transfer-'));let browser,server;
const report=[];
try{
 const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 for(const [width,height] of [[390,844],[412,915]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  try{
   for(const kind of ['cold','warm']){
    const page=await context.newPage();const errors=[],encodings=new Map();
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{const p=new URL(r.url()).pathname;if(p.startsWith('/assets/'))encodings.set(p,r.headers()['content-encoding']??'identity');});
    try{
     const started=performance.now();
     await page.goto('http://127.0.0.1:'+server.port+'/',{waitUntil:'domcontentloaded',timeout:60000});
     await page.locator('.enter-button:enabled').waitFor({timeout:90000});
     const readyMs=Math.round(performance.now()-started);
     const entries=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname.startsWith('/assets/')).map(r=>({name:new URL(r.name).pathname,transfer:r.transferSize,encoded:r.encodedBodySize,decoded:r.decodedBodySize})));
     assert.ok(entries.some(r=>/\/vlad-.*\.glb$/.test(r.name))&&entries.some(r=>/\/alina-.*\.glb$/.test(r.name)),'both approved models requested');
     assert.ok(entries.every(r=>r.decoded>0),'assets fully received');
     const sums=entries.reduce((a,r)=>({transfer:a.transfer+r.transfer,encoded:a.encoded+r.encoded,decoded:a.decoded+r.decoded,cached:a.cached+Number(r.transfer===0)}),{transfer:0,encoded:0,decoded:0,cached:0});
     const result={width,height,kind,readyMs,...sums,assetCount:entries.length,br:[...encodings.values()].filter(e=>e==='br').length};
     if(kind==='cold')assert.ok(result.br>0,'modern Chromium did not receive any Brotli assets');
     assert.deepEqual(errors,[]);
     report.push(result);console.log('TRANSFER_BROWSER_075 '+JSON.stringify(result));
     await page.screenshot({path:join(out,width+'-'+kind+'.png')});
    }finally{await page.close();}
   }
   const [cold,warm]=report.filter(r=>r.width===width);assert.ok(warm.transfer<cold.transfer,'warm navigation did not reduce transfer');
  }finally{await context.close();}
 }
}finally{writeFileSync(join(out,'browser-report.json'),JSON.stringify(report,null,2));await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
