
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialState} from '../src/shared/protocol.ts';
import {approachFor,stationById} from '../src/shared/locations.ts';
import {FAMILY_GIFTS} from '../src/shared/gifts.ts';
import {VITAL_NEEDS} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {applyWorld} from '../server/locations.ts';
const out='/tmp/simourhome-shop-needs-117';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'shop-needs-117-'));
const errors=[];let browser,server,page,buddy;
const marketOnly=process.argv[2]==='market';
let s=initialState();s.money=100000;s.autonomy={vlad:'needs',alina:'needs'};
const initialHome=structuredClone(s.characters.vlad);
s.world.places.vlad='market';Object.assign(s.characters.vlad,approachFor(stationById('market',marketOnly?'gifts':'self-checkout'),'vlad'),{pose:'idle'});
if(!marketOnly){const bought=applyWorld(s,'vlad',{type:'store_pay',sequence:0,lines:[{id:'gift:giftCard',quantity:1},{id:'gift:giftBear',quantity:1}]});assert.ok(bought.ok);s=bought.state;s.world.places.vlad='home';Object.assign(s.characters.vlad,initialHome);s.world.bags.vlad=0;}
const files=openServerFiles(dir);files.save(s);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
try{
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
 const url='http://127.0.0.1:'+server.port;
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 buddy=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const received=[];buddy.on('message',raw=>received.push(JSON.parse(raw.toString())));await once(buddy,'open');buddy.send(JSON.stringify({type:'auth',role:'alina',code:files.access.alina}));
 for(let i=0;i<100&&!received.some(p=>p.type==='ready');i++)await pause(100);
 assert.ok(received.some(p=>p.type==='ready'));
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__packets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__socket=this;this.addEventListener('message',e=>{try{const p=JSON.parse(e.data);window.__packets.push(p);if(p.state)window.__state=p.state;}catch{}});}}};});
 const send=m=>page.evaluate(m=>window.__socket.send(JSON.stringify(m)),m);
 const shot=async n=>{await page.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90,timeout:30000});console.log('CAPTURE',n)};
 const drain=async()=>page.evaluate(()=>{for(let i=0;i<16;i++){const close=document.querySelector('#message .notice-close');if(!close||!close.getClientRects().length)break;close.click();}});
 const approach=async(place,station)=>{
   await send({type:'approach',place,station});
   await page.waitForFunction(station=>document.querySelector('#location-panel')?.dataset.station===station&&!document.querySelector('#location-panel').hidden,station,{timeout:60000});
 };
 await page.goto(url+'/?gfx=safe',{waitUntil:'domcontentloaded',timeout:60000});
 await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:90000});
 await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await drain();
 if(marketOnly){
 await approach('market','gifts');
 await page.locator('[data-product="gift:giftCard"]').click();
 await page.locator('[data-product="gift:giftBear"]').click();
 await shot('01-gifts-shelf');
 await page.locator('.market-106-links button').filter({hasText:'Самообслуживание'}).click();
 await page.waitForFunction(()=>document.querySelector('#location-panel')?.dataset.station==='self-checkout'&&!document.querySelector('#location-panel').hidden,undefined,{timeout:60000});
 await shot('02-checkout');
 await page.locator('[data-world-action=pay]').click();
 await page.waitForFunction(()=>window.__state?.gifts?.giftCard===1&&window.__state?.gifts?.giftBear===1,undefined,{timeout:20000});
 assert.equal(files.load().money,100000-FAMILY_GIFTS.giftCard.price-FAMILY_GIFTS.giftBear.price);
 assert.equal(files.load().world.deliveries.length,0);
 await drain();await shot('03-paid');
 assert.deepEqual(errors,[]);console.log('SHOP_117_OK');
 }else{
 await page.locator('.person[data-id=alina]').click();
 await page.locator('[data-gift-picker]').click();
 const gifts=page.locator('[data-gift-choice]');
 assert.deepEqual((await gifts.evaluateAll(es=>es.map(e=>e.dataset.giftChoice))).sort(),['giftBear','giftCard']);
 assert.ok(await page.locator('[data-gift-choice=giftBear]').isEnabled());
 await shot('04-gift-picker');
 await page.locator('[data-gift-choice=giftCard]').click();
 for(let i=0;i<100&&!received.some(p=>p.type==='social_pending');i++)await pause(100);
 const invite=received.find(p=>p.type==='social_pending');
 assert.ok(invite,'partner receives existing invitation');const offer=invite.offer;
 assert.equal(offer.action,'giftCard');
 buddy.send(JSON.stringify({type:'social_reply',inviteId:offer.id,choice:null}));
 await page.waitForFunction(()=>window.__packets.some(p=>p.type==='social_closed'&&p.phase==='declined'),undefined,{timeout:15000});
 assert.equal(files.load().gifts.giftCard,1);
 await drain();
 await send({type:'study',material:'practice:logic:0:project'});
 await page.waitForFunction(()=>window.__packets.some(p=>p.type==='task_started'&&p.role==='vlad'&&p.home?.station==='officeChair'),undefined,{timeout:30000});
 await page.locator('#task-panel .running-task[data-role=vlad]').waitFor({state:'visible',timeout:20000});
 await shot('05-study-before-needs');
 for(const [width,height] of [[390,844],[320,568]]){
  await page.setViewportSize({width,height});await drain();
  await page.locator('#needs-toggle').click();
  await page.locator('#needs-panel').waitFor({state:'visible'});
  assert.equal(await page.locator('#task-panel').isVisible(),false);
  assert.equal(await page.locator('#task-panel').getAttribute('hidden'),null,'task is still running');
  assert.equal(await page.locator('[data-needs-role=vlad]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#needs-content .need-row').count(),VITAL_NEEDS.length+1);
  assert.ok(await page.locator('#needs-content select').isEnabled());
  const layout=await page.evaluate(()=>{
   const panel=document.querySelector('#needs-panel'),body=document.querySelector('#needs-content'),select=body.querySelector('select'),bar=document.querySelector('.bottom-bar'),p=panel.getBoundingClientRect(),b=bar.getBoundingClientRect();
   const ctx=document.createElement('canvas').getContext('2d');const css=getComputedStyle(select);ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
   return {panelBottom:p.bottom,barTop:b.top,scrollWidth:body.scrollWidth,width:body.clientWidth,selectWidth:select.clientWidth,textWidth:ctx.measureText(select.selectedOptions[0].textContent).width,selectValue:select.value};
  });
  assert.ok(layout.panelBottom<=layout.barTop+2,JSON.stringify(layout));
  assert.ok(layout.scrollWidth<=layout.width+2,JSON.stringify(layout));
  assert.ok(layout.selectWidth>=layout.textWidth+32,JSON.stringify(layout));
  assert.equal(layout.selectValue,'needs');
  await shot('06-needs-vlad-'+width);
  await page.locator('[data-needs-role=alina]').click();
  assert.equal(await page.locator('#needs-content .need-row').count(),VITAL_NEEDS.length+1);
  assert.ok(await page.locator('#needs-content select').isDisabled());
  await page.locator('#needs-content .need-row').last().scrollIntoViewIfNeeded();
  await shot('07-needs-alina-'+width);
  await page.locator('#needs-close').click();
  await page.locator('#task-panel .running-task[data-role=vlad]').waitFor({state:'visible'});
 }
 assert.deepEqual(errors,[]);
 console.log('SHOP_NEEDS_117_OK');
 }
}catch(e){console.error('QA ERROR',e);if(page){console.error(await page.evaluate(()=>({body:document.body.innerText.slice(0,2000),packets:window.__packets.filter(p=>p.type!=='clock_sync').slice(-8).map(p=>({type:p.type,reason:p.reason,message:p.message,offer:p.offer}))})).catch(()=>null));await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});}throw e;}
finally{buddy?.terminate();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
