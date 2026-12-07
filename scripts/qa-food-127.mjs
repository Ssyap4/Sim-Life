import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='/tmp/simourhome-food-127';mkdirSync(dir,{recursive:true});
const vite=await createServer({server:{host:'127.0.0.1',port:0},configFile:false});
let browser;
try{
 await vite.listen();const port=vite.httpServer.address().port;
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:900,height:550},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port+'/qa-food-127.html');
 await page.waitForFunction(()=>document.body.dataset.qaReady==='true');
 const counts=await page.evaluate(()=>[document.body.dataset.count,document.body.dataset.distinct]);
 assert.deepEqual(counts,['8','8']);assert.deepEqual(errors,[]);
 const file=dir+'/new-dishes.jpg';await page.screenshot({path:file,type:'jpeg',quality:85});
 const b64=readFileSync(file).toString('base64');for(let i=0;i<b64.length;i+=6000)console.log('FOOD127_IMAGE '+i/6000+' '+b64.slice(i,i+6000));
 console.log('FOOD127_VISUAL_PASS',counts);
}finally{await browser?.close();await vite.close();}
