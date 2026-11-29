import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {chromium} from 'playwright';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
const origin='https://localhost:8443',dir=mkdtempSync(join(tmpdir(),'sim074-admission-ui-'));
const state=initialState();state.money=100000;state.autonomy={vlad:'off',alina:'off'};
openServerFiles(dir).save(state);
const keys=JSON.parse(readFileSync(join(dir,'access.json'),'utf8'));
let server,browser;
try{
 server=await startServer({port:3111,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),publicOrigin:origin,publicAdmission:true});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const contexts=[],pages=[];
 for(const role of ['vlad','alina']){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,ignoreHTTPSErrors:true});
  contexts.push(context);const page=await context.newPage();pages.push(page);
  await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:60000});
  assert.equal((await page.request.get(origin+'/health')).status(),401);
  await page.locator('#role').selectOption(role);
  if(role==='vlad'){
   await page.locator('#code').fill('WRONG-TEST-CODE-123');
   const wrongResponse=page.waitForResponse(r=>new URL(r.url()).pathname==='/admission/login'&&r.request().method()==='POST');
   await page.getByRole('button',{name:'Войти домой'}).click();
   assert.equal((await wrongResponse).status(),401,'Wrong-code form must reach admission handler');
   await page.getByRole('status').filter({hasText:'Неверный личный код'}).waitFor();
   await page.locator('#role').selectOption(role);
  }
  await page.locator('#code').fill(keys[role]);
  await page.getByRole('button',{name:'Войти домой'}).click();
  await page.locator('#auth').waitFor({state:'attached',timeout:90000});
  await page.locator('#auth').waitFor({state:'hidden',timeout:90000});
  const cookie=(await context.cookies()).find(c=>c.name==='__Host-simourhome');
  assert.ok(cookie?.httpOnly&&cookie.secure&&cookie.sameSite==='Strict');
  assert.ok(!(await page.evaluate(()=>document.cookie)).includes('__Host-simourhome'));
  assert.equal(await page.evaluate(()=>localStorage.getItem('sim-life.trusted-device.v1')),null);
  const health=await (await page.request.get(origin+'/health')).json();
  assert.equal(health.admittedRole,role);
 }
 const [vlad,alina]=pages;
 assert.equal((await (await alina.request.get(origin+'/health')).json()).online,2);
 await vlad.close();
 await alina.waitForFunction(async()=> (await (await fetch('/health')).json()).online===1,undefined,{timeout:30000,polling:200});
 const resumed=await contexts[0].newPage();
 await resumed.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:60000});
 await resumed.locator('#auth').waitFor({state:'attached',timeout:90000});
 await resumed.locator('#auth').waitFor({state:'hidden',timeout:90000});
 assert.equal((await (await alina.request.get(origin+'/health')).json()).online,2);
 await resumed.locator('#phone-btn').tap();await resumed.locator('#phone-overlay').waitFor({state:'visible'});
 const logout=await resumed.evaluate(async()=> (await fetch('/admission/logout',{method:'POST'})).status);
 assert.equal(logout,204);
 await resumed.locator('#code').waitFor({state:'visible',timeout:30000});
 assert.equal((await resumed.request.get(origin+'/health')).status(),401);
 assert.equal((await (await alina.request.get(origin+'/health')).json()).online,1);
 console.log('ADMISSION_BROWSER_QA_OK single-code login, two roles, HttpOnly cookie, automatic return, revoked session returns to login');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
