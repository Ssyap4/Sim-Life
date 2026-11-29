import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {chromium} from 'playwright';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
const origin='https://localhost:8443',dir=mkdtempSync(join(tmpdir(),'sim074-proxy-ui-'));
const state=initialState();state.money=100000;state.autonomy={vlad:'off',alina:'off'};
openServerFiles(dir).save(state);
const keys=JSON.parse(readFileSync(join(dir,'access.json'),'utf8'));
let server,browser;
try{
 server=await startServer({port:3111,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),publicOrigin:origin});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const contexts=[],pages=[];
 // The Caddy QA CA is ephemeral; only this isolated browser context ignores
 // its trust error. Separate Node TLS QA validates against the exact CA.
 for(const role of ['vlad','alina']){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,ignoreHTTPSErrors:true,httpCredentials:{username:role,password:process.env.QA_PROXY_PASSWORD,origin}});
  contexts.push(context);const page=await context.newPage();pages.push(page);
  await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:60000});
  await page.locator('.enter-button:enabled').waitFor({timeout:90000});
  await page.locator('[data-role='+role+']').click();
  await page.locator('#access-code').fill(keys[role]);
  await page.locator('#remember-device').check();
  await page.locator('.enter-button').click();
  await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await page.waitForFunction(role=>{
   try{const t=JSON.parse(localStorage.getItem('sim-life.trusted-device.v1')||'null');return t?.role===role&&/^[a-f0-9]{64}$/.test(t.token);}catch{return false;}
  },role,{timeout:15000});
 }
 const [vlad,alina]=pages;
 assert.equal((await (await alina.request.get(origin+'/health')).json()).online,2);
 // Close only Vlad's page (retain browser context/localStorage) and wait
 // until the original role is released, then open a fresh page.
 await vlad.close();
 await alina.waitForFunction(async()=> (await (await fetch('/health')).json()).online===1,undefined,{timeout:30000,polling:200});
 const resumed=await contexts[0].newPage();
 await resumed.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:60000});
 await resumed.locator('#auth').waitFor({state:'attached',timeout:90000});
 await resumed.locator('#auth').waitFor({state:'hidden',timeout:90000});
 assert.equal((await (await alina.request.get(origin+'/health')).json()).online,2);
 await resumed.locator('#phone-btn').tap();await resumed.locator('#phone-overlay').waitFor({state:'visible'});
 console.log('PROXY_BROWSER_QA_OK both roles, private HTTPS assets, WSS, trusted-device automatic return');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
