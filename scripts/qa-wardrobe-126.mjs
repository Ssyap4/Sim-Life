import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='/tmp/simourhome-wardrobe-126';mkdirSync(dir,{recursive:true});
const vite=await createServer({server:{host:'127.0.0.1',port:0},configFile:false});
let browser;
try{
 await vite.listen();const port=vite.httpServer.address().port;
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const look of ['urbanGraphite','sandCasual','sportBurgundy','oceanHoodie','lavenderCity','sageLounge','roseSport','creamEvening']){
  for(const pose of ['idle','walk','sit','sleep','cook']){
   await page.goto('http://127.0.0.1:'+port+'/qa-wardrobe-033.html?look='+look+'&pose='+pose);
   await page.waitForFunction(()=>document.body.dataset.ready==='true',{timeout:30000});
   await page.screenshot({path:dir+'/'+look+'-'+pose+'.jpg',type:'jpeg',quality:80});
   console.log('WARDROBE126',look,pose);
  }
 }
 assert.deepEqual(errors,[]);
}finally{await browser?.close();await vite.close();}
