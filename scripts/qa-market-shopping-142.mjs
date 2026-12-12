import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {approachFor,stationById} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-market-shopping-142';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[];
try{
 for(const [role,carrier,stand,width,height] of [['vlad','basket','market-baskets',320,568],['alina','trolley','market-trolleys',390,844]]){
  const dir=mkdtempSync(join(tmpdir(),'market142-'));let server,p;
  try{
   const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.world.places[role]='market';
   Object.assign(s.characters[role],approachFor(stationById('market',stand),role),{pose:'idle'});
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000}});
   p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(90000);p.on('pageerror',e=>errors.push(role+': '+e.message));
   await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
   await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&shopDetailQA=1',{waitUntil:'domcontentloaded'});
   await p.locator('.enter-button:enabled').waitFor();await p.locator('[data-role='+role+']').first().tap();await p.locator('.enter-button').tap();await p.locator('#auth').waitFor({state:'hidden'});
   const canvas=p.locator('#game-canvas'),panel=p.locator('#location-panel');
   const shot=async n=>p.screenshot({path:join(out,role+'-'+n+'.jpg'),type:'jpeg',quality:92,timeout:30000});
   const approach=async id=>{await p.evaluate(station=>window.__qaSocket.send(JSON.stringify({type:'approach',place:'market',station})),id);await p.locator('#location-panel[data-station='+id+']:not([hidden])').waitFor();};
   const view=async name=>{await canvas.evaluate((e,n)=>e.dataset.shopDetailView=n,name);await p.waitForTimeout(500);};
   await view(carrier);
   await p.waitForFunction(()=>!!JSON.parse(document.querySelector('#game-canvas').dataset.marketCarrierQA||'null')?.points);
   const clear=async()=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}};
   await clear();await shot('01-stand');
   const point=await canvas.evaluate((e,id)=>JSON.parse(e.dataset.marketCarrierQA).points.find(v=>v.id===id).screen,stand);
   assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,point),'game-canvas','carrier touch must hit canvas');
   await p.touchscreen.tap(...point);
   await p.waitForFunction(c=>JSON.parse(document.querySelector('#game-canvas').dataset.marketCarrierQA||'null')?.carrier===c,carrier,{timeout:30000});
   assert.ok(await panel.isHidden(),'no second confirmation after touching carrier');
   await p.waitForFunction(c=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.marketCarrierQA||'null');return f&&!f.taking&&(c==='basket'?f.basketVisible&&!f.basketStock:f.trolleyVisible&&!f.trolleyStock);},carrier);
   await shot('02-empty-carrier');
   await canvas.evaluate(e=>delete e.dataset.shopDetailView);await approach('dairy');
   const milk=panel.locator('[data-product="grocery:milk"]');await milk.tap();
   const max=carrier==='basket'?20:60;
   await panel.getByText(new RegExp('1/'+max+' уп.')).first().waitFor();
   assert.match(await panel.locator('.market-106-overview').innerText(),/Холодильник:.*48/);
   assert.match(await panel.locator('.market-106-overview').innerText(),/Полки:.*42/);
   await shot('03-product-and-storage');
   await panel.getByRole('button',{name:'Самообслуживание',exact:true}).tap();
   await p.locator('#location-panel[data-station=self-checkout]:not([hidden])').waitFor();await view('fixture');await shot('04-checkout');
   const initial=files.load();await panel.locator('[data-world-action=pay]').tap();
   await p.waitForFunction(role=>window.__qaPackets.some(e=>e.state?.world.sequence[role]>0&&e.state.money===99905),role);
   await p.waitForTimeout(3500);await shot('05-paid');
   const final=files.load();assert.equal(final.money,initial.money-95);assert.equal(final.pantry.milk,initial.pantry.milk+1);
   console.log(role,carrier,'checkout OK',final.money);
  }finally{await p?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}