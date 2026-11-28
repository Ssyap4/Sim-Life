import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {initialSalon,SALON_CLIENTS,SALON_SERVICES,SALON_ROOM_PRICE,SALON_EQUIPMENT,salonRoomProgress} from '../src/shared/salon.ts';
import {SALON_CASES} from '../src/shared/salonCases.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {gameMinutes,clockAt} from '../src/shared/life.ts';
import {levelXP} from '../src/shared/education.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';

const out='/tmp/simourhome-072-careers/salon-business';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim072-business-')),files=openServerFiles(dir);
const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt(10*1440+600);s.world.places.alina='salon';s.world.carDriver='alina';
Object.assign(s.characters.alina,approachFor(stationById('salon','salon-wash'),'alina'));
s.education.characters.alina.xp.practical=levelXP(4);s.education.characters.alina.xp.organization=levelXP(2);
const ids=['care-first','care-budget','care-curly'];
s.salon=initialSalon();
for(const id of ids){clientOutcome(s,'alina',id,gameMinutes(s.clock),95,5000,0,false,false);s.flagship.alina.clients[id].trust=80;}
for(let i=0;i<6;i++){const id=ids[i%3],service=SALON_CLIENTS[id].service,pay=SALON_SERVICES[service].price;s.salon.history.push({client:id,service,at:i*1440+600,before:40,after:70,quality:90,pay});s.salon.completed++;s.salon.revenue+=pay;}
assert.equal(salonRoomProgress(s).loyalClients,3);files.save(s);
const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:1.4});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[],samples=[];let page;
try{
 page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=alina]').click();await page.locator('.enter-button').click();
 await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.waitForFunction(()=>{const el=document.querySelector('#game-canvas');if(!el?.dataset.cameraPose||!el.dataset.yardQA)return false;const q=JSON.parse(el.dataset.cameraPose);return q.place==='salon'&&!q.moving&&q.overviewEye?.length===3;},undefined,{timeout:60000});

 const send=cmd=>page.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),cmd);
 await send({type:'approach',place:'salon',station:'salon-reception'});
 const panel=page.locator('#location-panel');
 await panel.locator('summary').filter({hasText:'Свой кабинет'}).tap({timeout:30000});
 await page.screenshot({path:join(out,'01-room-offer.png')});
 const balance=await page.evaluate(()=>window.__qaPackets.filter(p=>p.type==='snapshot').at(-1).state.money);
 await panel.getByRole('button',{name:/Выкупить кабинет/}).tap();
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.owned),undefined,{timeout:15000});
 for(const [id,d] of Object.entries(SALON_EQUIPMENT)){
  const details=panel.locator('details').filter({has:page.locator('summary').filter({hasText:'Оборудование кабинета'})});
  await details.waitFor({state:'visible',timeout:15000});
  if(!(await details.evaluate(el=>el.open)))await details.locator('summary').tap();
  await panel.getByRole('button',{name:new RegExp(d.name)}).tap();
  await page.waitForFunction(id=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.owned?.equipment?.[id]===true),id,{timeout:15000});
 }
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.salonEquipmentQA??'null');return q?.ergonomic&&q?.diagnostic&&q?.storage;},undefined,{timeout:15000});
 const details=panel.locator('details').filter({has:page.locator('summary').filter({hasText:'Оборудование кабинета'})});
 if(!(await details.evaluate(el=>el.open)))await details.locator('summary').tap();
 await page.screenshot({path:join(out,'02-equipment-installed.png')});
 await page.evaluate(()=>document.querySelector('#location-panel').style.visibility='hidden');
 await page.screenshot({path:join(out,'03-upgraded-room.png')});
 const final=files.load();const cost=SALON_ROOM_PRICE+Object.values(SALON_EQUIPMENT).reduce((sum,d)=>sum+d.price,0);assert.equal(final.salon.spent,cost);assert.equal(final.money,balance-cost);assert.deepEqual(errors,[]);
 writeFileSync(join(out,'report.json'),JSON.stringify({money:final.money,owned:final.salon.owned,spent:final.salon.spent},null,2));
} catch(e){if(page)await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw e;}
finally{await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
