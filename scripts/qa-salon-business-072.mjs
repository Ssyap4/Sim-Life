import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {initialSalon,SALON_CLIENTS,SALON_SERVICES,SALON_ROOM_PRICE,SALON_STUDIO_PRICE,SALON_EQUIPMENT,salonRoomProgress} from '../src/shared/salon.ts';
import {SALON_CASES} from '../src/shared/salonCases.ts';
import {SALON_STAFF} from '../src/shared/salonStaff.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {gameMinutes,clockAt} from '../src/shared/life.ts';
import {levelXP} from '../src/shared/education.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';

const out='/tmp/simourhome-072-careers/salon-business';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim072-business-')),files=openServerFiles(dir);
const s=initialState();s.money=200000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt(20*1440+600);s.world.places.alina='salon';s.world.carDriver='alina';
Object.assign(s.characters.alina,approachFor(stationById('salon','salon-wash'),'alina'));
s.education.characters.alina.xp.practical=levelXP(5);s.education.characters.alina.xp.organization=levelXP(3);
const ids=['care-first','care-budget','care-curly','care-repeat'];
s.salon=initialSalon();
for(const id of ids){clientOutcome(s,'alina',id,gameMinutes(s.clock),95,5000,0,false,false);s.flagship.alina.clients[id].trust=80;}
for(let i=0;i<12;i++){const id=ids[i%4],service=SALON_CLIENTS[id].service,pay=SALON_SERVICES[service].price;s.salon.history.push({client:id,service,at:i*1440+600,before:40,after:70,quality:90,pay});s.salon.completed++;s.salon.revenue+=pay;}
assert.equal(salonRoomProgress(s).loyalClients,4);files.save(s);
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

 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.salonStudioQA??'null')?.owned===false,undefined,{timeout:15000});
 async function studioFrame(view,eye,name){
  await page.evaluate(v=>{document.querySelector('#game-canvas').dataset.salonStudioView=v;document.querySelector('#location-panel').style.visibility='hidden';},view);
  try{await page.waitForFunction(e=>{const c=document.querySelector('#game-canvas'),q=JSON.parse(c.dataset.cameraPose);return q.eye.every((v,i)=>Math.abs(v-e[i])<.025);},eye,{timeout:15000});await page.screenshot({path:join(out,name+'.png')});}
  finally{await page.evaluate(()=>{delete document.querySelector('#game-canvas').dataset.salonStudioView;document.querySelector('#location-panel').style.visibility='';});}
 }
 await studioFrame('overview',[12,15.5,20.7],'00-rented-room');
 await studioFrame('brand',[.6,3.55,3.5],'00b-rented-wall');
 const send=cmd=>page.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),cmd);
 await send({type:'approach',place:'salon',station:'salon-reception'});
 const panel=page.locator('#location-panel');
 await panel.locator('summary').filter({hasText:'Свой кабинет'}).tap({timeout:30000});
 await page.screenshot({path:join(out,'01-room-offer.png')});
 const balance=await page.evaluate(()=>window.__qaPackets.filter(p=>p.type==='snapshot').at(-1).state.money);
 await panel.getByRole('button',{name:/Выкупить кабинет/}).tap();
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.owned),undefined,{timeout:15000});
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.salonStudioQA??'null');return q?.owned&&q.name==='Студия Алины';},undefined,{timeout:15000});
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
 const calendar=panel.locator('details[data-salon-section=calendar]');
 if(!(await calendar.evaluate(el=>el.open)))await calendar.locator('summary').tap();
 const client=panel.getByLabel('Клиентка',{exact:true}),service=panel.getByLabel('Услуга',{exact:true}),slot=panel.getByLabel('Время записи',{exact:true});
 await client.selectOption('care-budget');await service.selectOption(SALON_CLIENTS['care-budget'].service);
 const times=await slot.locator('option').evaluateAll(options=>options.map(o=>o.value));assert.ok(times.length>4);
 const firstAt=times[3];await slot.selectOption(firstAt);
 const search=panel.getByRole('searchbox',{name:'Поиск клиентки'});
 await search.fill('неттакойклиентки');assert.equal(await client.locator('option').count(),0);assert.ok(await panel.getByRole('button',{name:'Записать клиентку',exact:true}).isDisabled());
 await search.fill('');await client.selectOption('care-budget');await service.selectOption(SALON_CLIENTS['care-budget'].service);await slot.selectOption(firstAt);await search.blur();
 const branding=panel.locator('details[data-salon-section=branding]');if(!(await branding.evaluate(el=>el.open)))await branding.locator('summary').tap();
 const input=panel.getByRole('textbox',{name:'Название студии'});await input.fill('Линия света');
 await page.waitForTimeout(2200);
 assert.equal(await input.inputValue(),'Линия света');assert.ok(await input.evaluate(el=>el===document.activeElement));
 await panel.getByRole('button',{name:'Сохранить название'}).tap();
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.salonStudioQA??'null');return q?.owned&&q.name==='Линия света';},undefined,{timeout:15000});
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.owned?.name==='Линия света'),undefined,{timeout:15000});
 assert.equal(await input.inputValue(),'Линия света');assert.equal(await client.inputValue(),'care-budget');assert.equal(await service.inputValue(),SALON_CLIENTS['care-budget'].service);assert.equal(await slot.inputValue(),firstAt);assert.ok(await calendar.evaluate(el=>el.open));
 await page.screenshot({path:join(out,'04-studio-branding.png')});
 await studioFrame('overview',[12,15.5,20.7],'06-owned-room');
 await studioFrame('brand',[.6,3.55,3.5],'07-owned-wall');
 await studioFrame('reception',[-.25,2.9,5.1],'08-owned-reception');
 await studioFrame('equipment',[5.1,2.95,-.2],'09-owned-equipment');
 await studioFrame('waiting',[5,2.7,4.9],'10-owned-waiting');
 const expansion=panel.locator('details[data-salon-section=expansion]');if(!(await expansion.evaluate(el=>el.open)))await expansion.locator('summary').tap();
 await panel.getByRole('button',{name:/Расширить студию/}).tap();
 await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.salonStudioQA??'null')?.expanded===true,undefined,{timeout:15000});
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.owned?.studioDay),undefined,{timeout:15000});
 await calendar.locator('summary').filter({hasText:'0/6'}).waitFor({state:'visible',timeout:15000});
 await page.screenshot({path:join(out,'11-expanded-ui.png')});
 await studioFrame('overview',[12,15.5,20.7],'12-expanded-room');
 await studioFrame('brand',[.6,3.55,3.5],'13-expanded-wall');
 await studioFrame('equipment',[5.1,2.95,-.2],'14-expanded-stock');
 const staffPanel=panel.locator('details[data-salon-section=team]');
 if(!(await staffPanel.evaluate(el=>el.open)))await staffPanel.locator('summary').tap();
 for(const id of ['administrator','assistant']){
  await staffPanel.getByRole('button',{name:'Нанять бесплатно',exact:true}).first().tap();
  await page.waitForFunction(id=>window.__qaPackets.filter(p=>p.type==='snapshot').at(-1).state.salon?.team?.employees?.[id]?.hired===true,id,{timeout:15000});
  await staffPanel.getByRole('button',{name:new RegExp('Начать смену')}).first().tap();
  await page.waitForFunction(id=>{const s=window.__qaPackets.filter(p=>p.type==='snapshot').at(-1).state;return s.salon?.team?.employees?.[id]?.shiftDay===s.clock.day;},id,{timeout:15000});
 }
 await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.salonStaffQA??'null');return q?.administrator?.visible&&q?.assistant?.visible&&!q.administrator.failed&&!q.assistant.failed;},undefined,{timeout:30000});
 const staffCards=staffPanel.locator('[data-salon-employee]');assert.equal(await staffCards.count(),2);
 const staffLayout=await staffCards.evaluateAll(cards=>cards.map(card=>{const children=[...card.children].map(c=>c.getBoundingClientRect());return {width:card.getBoundingClientRect().width,ordered:children.every((r,i)=>i===0||r.top>=children[i-1].bottom-1),overflow:card.scrollWidth>card.clientWidth+1};}));
 assert.ok(staffLayout.every(c=>c.width>0&&c.ordered&&!c.overflow));
 await page.screenshot({path:join(out,'15-team-ui.png')});
 await studioFrame('overview',[12,15.5,20.7],'16-staff-overview');
 await studioFrame('reception',[-.25,2.9,5.1],'17-staff-reception');
 await studioFrame('equipment',[5.1,2.95,-.2],'18-staff-preparation');
 const staffQA=await page.evaluate(()=>JSON.parse(document.querySelector('#game-canvas').dataset.salonStaffQA));
 assert.ok(staffQA.administrator.contact<.08&&staffQA.assistant.contact<.08);

 await panel.getByRole('button',{name:'Записать клиентку',exact:true}).tap();
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.booking?.client==='care-budget'),undefined,{timeout:15000});
 assert.ok(await calendar.evaluate(el=>el.open));
 await page.screenshot({path:join(out,'05-studio-calendar.png')});
 await page.evaluate(()=>document.querySelector('#location-panel').style.visibility='hidden');
 await page.screenshot({path:join(out,'03-upgraded-room.png')});
 const final=files.load();const cost=SALON_ROOM_PRICE+SALON_STUDIO_PRICE+Object.values(SALON_EQUIPMENT).reduce((sum,d)=>sum+d.price,0)+Object.values(SALON_STAFF).reduce((sum,d)=>sum+d.wage,0);assert.equal(final.salon.owned.name,'Линия света');assert.ok(final.salon.owned.studioDay);assert.equal(final.salon.booking?.client,'care-budget');assert.equal(final.salon.spent,cost);assert.equal(final.money,balance-cost);assert.deepEqual(errors,[]);
 writeFileSync(join(out,'report.json'),JSON.stringify({money:final.money,owned:final.salon.owned,spent:final.salon.spent,staff:staffQA},null,2));
} catch(e){if(page)await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});throw e;}
finally{await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
