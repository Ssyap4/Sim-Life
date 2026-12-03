import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-travel-113';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'travel-113-'));let browser,server;
const errors=[];
try{
 const s=initialState();s.clock.minute=720;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 openServerFiles(dir).save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 async function login(role,width=390,height=844){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  page.on('pageerror',e=>errors.push(role+': '+e.message));
  await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync'))this.addEventListener('message',e=>{try{window.__packets.push(JSON.parse(e.data));}catch{}});}};});
  await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:90000});
  await page.locator('[data-role='+role+']').first().click();
  await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
  await page.locator('#map-btn:enabled').waitFor({timeout:30000});
  console.log('LOGIN '+role);return page;
 }
 const snapshot=page=>page.evaluate(()=>window.__packets.findLast(p=>p.type==='snapshot')?.state);
 const shot=(page,name)=>page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:75,timeout:20000});
 async function arrived(page,role,place){
  await page.waitForFunction(({role,place})=>window.__packets.findLast(p=>p.type==='snapshot')?.state.world.places[role]===place,{role,place},{timeout:90000});
  await page.locator('#car-ride').waitFor({state:'hidden',timeout:25000});
  await page.waitForFunction(place=>document.querySelector('#app')?.dataset.place===place&&!document.querySelector('#world-transition')?.hasAttribute('data-pending-place'),place,{timeout:60000});
 }
 async function openMap(page){await page.locator('#map-btn').click();await page.locator('#map-panel').waitFor({state:'visible'});}
 async function chooseCar(page,role,place,mini=false){
  await openMap(page);const map=page.locator('#map-panel');await map.locator('[data-map-mode=car]').click();
  if(role==='alina')await map.locator('[data-map-vehicle='+(mini?'alina-car':'family-car')+']').click();
  if(mini){assert.equal(await map.locator('[data-place=resort],[data-place=venue],[data-place=snow-valley]').count(),0);}
  await shot(page,role+'-'+(mini?'mini':'family')+'-catalog-'+place);
  await map.locator('[data-place='+place+']').click();
  const panel=page.locator('#location-panel');
  await panel.locator('[data-car-page=destinations]').waitFor({timeout:90000});
  assert.equal(await panel.getAttribute('data-station'),mini?'alina-car':'family-car');
  assert.equal((await snapshot(page)).world.places[role],'home');
  assert.equal((await snapshot(page)).money,100000);
  await shot(page,role+'-choose-'+place);return panel;
 }
 async function returnHome(page,role){await openMap(page);const map=page.locator('#map-panel');assert.equal(await map.locator('[data-place=home]').count(),1);await map.locator('[data-place=home]').click();await arrived(page,role,'home');}
 const vlad=await login('vlad');
 await openMap(vlad);assert.equal(await vlad.locator('#map-panel [data-place=fitness]').count(),0);await shot(vlad,'vlad-walking');
 await vlad.locator('#map-panel [data-place=market]').click();await arrived(vlad,'vlad','market');assert.equal((await snapshot(vlad)).world.carDriver??null,null);
 await shot(vlad,'vlad-walk-arrived');await returnHome(vlad,'vlad');console.log('PASS Vlad walking market and home');
 let panel=await chooseCar(vlad,'vlad','market');
 await panel.locator('.travel113-trip-options > .action-button').click();
 await arrived(vlad,'vlad','market');assert.equal((await snapshot(vlad)).world.carDriver,'vlad');
 await shot(vlad,'vlad-car-arrived');await returnHome(vlad,'vlad');assert.equal((await snapshot(vlad)).world.carDriver??null,null);console.log('PASS Vlad family car market and home');
 const alina=await login('alina',320,568);
 panel=await chooseCar(alina,'alina','market',true);
 await panel.locator('.travel113-trip-options > .action-button').click();
 await arrived(alina,'alina','market');assert.equal((await snapshot(alina)).world.miniDriver,'alina');assert.equal((await snapshot(alina)).world.places.vlad,'home');
 await shot(alina,'alina-mini-arrived');await returnHome(alina,'alina');assert.equal((await snapshot(alina)).world.miniDriver??null,null);console.log('PASS Alina Mini market and home');
 const v=await chooseCar(vlad,'vlad','fitness');
 const a=await chooseCar(alina,'alina','fitness');
 await v.getByRole('button',{name:'Поехать вдвоём',exact:true}).click();
 await vlad.waitForFunction(()=>window.__packets.some(p=>p.type==='world_event'&&p.message.includes('Предложение отправлено')));
 assert.equal((await snapshot(vlad)).world.places.vlad,'home');
 await a.getByRole('button',{name:'Поехать вдвоём',exact:true}).click();
 await Promise.all([arrived(vlad,'vlad','fitness'),arrived(alina,'alina','fitness')]);
 assert.equal((await snapshot(vlad)).world.places.alina,'fitness');await shot(vlad,'pair-arrived');console.log('PASS pair fitness only after both confirmations');
 assert.deepEqual(errors,[]);console.log('TRAVEL 113 LIVE PASS');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
