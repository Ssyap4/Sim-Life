import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out='/tmp/simourhome-pet-127';mkdirSync(out,{recursive:true});
const vite=await createServer({server:{host:'127.0.0.1',port:0},configFile:false});let browser;
try{
 await vite.listen();browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:880,height:780},deviceScaleFactor:1});
 page.on('console',m=>{if(m.text().startsWith('CARE127'))console.log(m.text());});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+vite.httpServer.address().port+'/qa-pet-guest-127.html');
 await page.waitForFunction(()=>document.body.dataset.ready==='true',undefined,{timeout:90000});assert.equal(await page.locator('#frames img').count(),15);assert.deepEqual(errors,[]);
 const file=out+'/guest-reactions.jpg';await page.screenshot({path:file,type:'jpeg',quality:85,fullPage:true});
 const b64=readFileSync(file).toString('base64');for(let i=0;i<b64.length;i+=6000)console.log('PET127_IMAGE '+i/6000+' '+b64.slice(i,i+6000));
 console.log('PET127_VISUAL_PASS');
 for(const variant of [1,2,3]){
  await page.setViewportSize({width:960,height:1000});
  await page.goto('http://127.0.0.1:'+vite.httpServer.address().port+'/qa-pet-pair-101.html?variant='+variant);
  await page.waitForFunction(()=>document.body.dataset.ready==='true',undefined,{timeout:90000});assert.equal(await page.locator('#frames img').count(),18);assert.deepEqual(errors,[]);
  const file=out+'/pair-variant-'+variant+'.jpg';await page.screenshot({path:file,type:'jpeg',quality:80,fullPage:true});
  const b64=readFileSync(file).toString('base64');for(let i=0;i<b64.length;i+=6000)console.log('PAIR127_IMAGE '+variant+' '+i/6000+' '+b64.slice(i,i+6000));
  console.log('PAIR127_VISUAL_PASS',variant);
 }
}finally{await browser?.close();await vite.close();}
