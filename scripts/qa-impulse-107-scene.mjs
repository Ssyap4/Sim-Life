import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const port=19175,out='/tmp/simourhome-impulse-107';mkdirSync(out,{recursive:true});
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'inherit'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let browser;
try{
 let ready=false;for(let i=0;i<100;i++){try{ready=(await fetch('http://127.0.0.1:'+port+'/qa-impulse-107-scene.html')).ok;}catch{}if(ready)break;await sleep(250);}
 assert.ok(ready,'QA Vite unavailable');
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1060,height:1200},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port+'/qa-impulse-107-scene.html');
 await page.waitForFunction(()=>document.body.dataset.ready==='true',undefined,{timeout:60000});
 assert.equal(await page.locator('.tile').count(),6);
 await page.screenshot({path:join(out,'showroom.png'),fullPage:true});
 assert.deepEqual(errors,[]);console.log('IMPULSE SCENE PASS / 6 frames');
}finally{await browser?.close();vite.kill();}
