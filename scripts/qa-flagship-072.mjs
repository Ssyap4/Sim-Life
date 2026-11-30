import {openPhoneApp} from './qa-phone-navigation.mjs';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
const out='/tmp/simourhome-072-careers';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim072-'));const initial=initialState();
initial.money=100000;initial.autonomy={vlad:'off',alina:'off'};const files=openServerFiles(dir);
for(const [role,id] of [['vlad','portfolio-web'],['alina','care-budget']]){initial.flagship[role].completed=1;clientOutcome(initial,role,id,gameMinutes(initial.clock),92,7000,0,false,false);}
files.save(initial);
const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[],reports=[];
try{
 for(const [role,width,height,contract,job,device] of [['vlad',390,844,'coffee-site','vibeSite','desktop'],['alina',320,568,'care-first','hairConsult','laptop']]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
  try{
   await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded'});
   await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role='+role+']').click();await page.locator('.enter-button').click();
   await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   await page.locator('#phone-btn').tap();await openPhoneApp(page,'career','tap');
   const firstTab=page.locator('#phone-overlay .career-tabs button').first();
   await firstTab.waitFor();
   assert.equal(await firstTab.getAttribute('data-career-tab'),'projects');
   assert.equal(await firstTab.getAttribute('aria-current'),'page');
   assert.equal(await firstTab.textContent(),'Профессиональная карьера');
   const panel=page.locator('#phone-overlay .career-phone');await panel.waitFor({state:'visible'});
   assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   await page.screenshot({path:join(out,role+'-offers.png')});
   if(role==='vlad'){await panel.getByRole('button',{name:'Моя студия',exact:true}).tap();await panel.getByText('Путь к своей студии',{exact:true}).waitFor();await panel.getByRole('button',{name:'Открыть студию · 24 000 ₽',exact:true}).waitFor();assert.equal(await panel.getByRole('button',{name:'Открыть студию · 24 000 ₽',exact:true}).isEnabled(),false);assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);await page.screenshot({path:join(out,'vlad-studio-career.png')});await panel.getByRole('button',{name:'← К заказам',exact:true}).tap();}
   if(role==='alina'){await panel.getByRole('button',{name:'Мой салон',exact:true}).tap();await panel.getByText('Путь к своей студии',{exact:true}).waitFor();await panel.getByText('Знакомых клиенток 1 · доступно к записи сейчас 0',{exact:true}).waitFor();assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);await page.screenshot({path:join(out,'alina-salon-career.png')});await panel.getByRole('button',{name:'← К заказам',exact:true}).tap();}
   await panel.getByRole('button',{name:'Клиенты и рекомендации',exact:true}).tap();
   await panel.getByText('Клиентская база',{exact:true}).waitFor();
   await panel.getByText(role==='vlad'?'Ателье «Нить»':'Дарья',{exact:true}).waitFor();
   assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
   await page.screenshot({path:join(out,role+'-clients.png')});
   await panel.getByRole('button',{name:'← К проектам',exact:true}).tap();
   await panel.getByRole('button',{name:'Принять проект',exact:true}).first().tap();
   await page.waitForFunction(([r,c])=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.flagship[r].project?.contract===c),[role,contract]);
   await panel.getByRole('button',{name:'Отказаться от проекта',exact:true}).waitFor();
   await page.screenshot({path:join(out,role+'-accepted.png')});
   const id=files.load().flagship[role].project.id;
   // Actual authenticated socket, same job_start payload as the computer UI.
   await page.evaluate(command=>window.__qaSocket.send(JSON.stringify(command)),{type:'job_start',job,device,flagship:{id,stage:0,approach:2}});
   await page.waitForFunction(r=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.activeShifts[r]?.flagship),role);
   assert.equal(files.load().flagship[role].project.spent,450);
   await page.screenshot({path:join(out,role+'-working.png')});
   await page.evaluate(()=>window.__qaSocket.send(JSON.stringify({type:'job_leave_early'})));
   await page.waitForFunction(r=>window.__qaPackets.some(p=>p.type==='job_event'&&p.role===r&&p.outcome==='left_early'),role);
   await page.waitForFunction(r=>{const s=window.__qaPackets.filter(p=>p.type==='snapshot').at(-1)?.state;return s&&!s.activeShifts[r];},role,{timeout:15000});
   assert.deepEqual(files.load().flagship[role].project.scores,[]);
   if(role==='alina'){
    const phone=page.locator('#phone-overlay [data-phone-close]');if(await phone.isVisible())await phone.tap();
    await page.evaluate(()=>{document.querySelector('#game-canvas').dataset.parkingQA='both';});
    await page.waitForFunction(()=>{const el=document.querySelector('#game-canvas'),v=JSON.parse(el.dataset.parkingVisible??'null');return v?.family===true&&v?.mini===true;},undefined,{timeout:30000});
    await page.screenshot({path:join(out,'both-cars-parked.png')});
    await page.evaluate(()=>{document.querySelector('#game-canvas').dataset.parkingQA='mini';});
    await page.waitForFunction(()=>Math.abs(JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose).target[0]-17.15)<.03);
    await page.screenshot({path:join(out,'alina-mini-cooper.png')});
    await page.evaluate(()=>{delete document.querySelector('#game-canvas').dataset.parkingQA;});
    const loc=page.locator('#location-panel');
    const approachCar=async(station,label)=>{
     const marker=await page.evaluate(station=>{const n=window.__qaPackets.length;window.__qaSocket.send(JSON.stringify({type:'approach',place:'home',station}));return n;},station);
     await page.waitForFunction(([n,station])=>window.__qaPackets.slice(n).some(p=>p.type==='error'||p.type==='world_path'&&p.role==='alina'&&p.station===station),[marker,station],{timeout:15000});
     const reply=await page.evaluate(([n,station])=>window.__qaPackets.slice(n).find(p=>p.type==='error'||p.type==='world_path'&&p.role==='alina'&&p.station===station),[marker,station]);
     assert.equal(reply.type,'world_path',JSON.stringify(reply));console.log('CAR_ROUTE',station,JSON.stringify(reply.path));
     try{await loc.getByText(label,{exact:true}).waitFor({timeout:90000});}catch(e){const detail=await page.evaluate(n=>({panel:document.querySelector('#location-panel')?.textContent?.slice(0,500),hidden:document.querySelector('#location-panel')?.hidden,actor:document.querySelector('#game-canvas')?.dataset.carRouteQA,packets:window.__qaPackets.slice(n).filter(p=>p.type==='error'||p.type==='world_path'||p.type==='job_event')}),marker);console.log('CAR_ROUTE_FAILURE',station,JSON.stringify(detail));await page.screenshot({path:join(out,station+'-route-failure.png')}).catch(()=>{});throw e;}
    };
    await approachCar('alina-car','Куда поедем на Mini Cooper?');await page.screenshot({path:join(out,'alina-mini-menu.png')});
    const menu=()=>loc.locator('.car-destination-options button').allTextContents();
    const miniDestinations=await menu();assert.ok(miniDestinations.length>=15);
    await loc.locator('[data-car-page=lake]').tap();
    const miniLake=await loc.locator('[data-lake-party=single]').allTextContents();
    assert.ok(miniLake.length>=4);assert.equal(await loc.locator('[data-lake-party=pair]').count(),0);
    await page.screenshot({path:join(out,'alina-mini-lake.png')});
    await loc.locator('[data-car-page=destinations]').tap();
    await loc.getByRole('button',{name:'Закрыть',exact:true}).tap();
    await approachCar('family-car','Куда поедем?');
    const familyDestinations=await menu();for(const label of miniDestinations)assert.ok(familyDestinations.includes(label),label);
    await loc.locator('[data-car-page=lake]').tap();assert.deepEqual(await loc.locator('[data-lake-party=single]').allTextContents(),miniLake);assert.ok(await loc.locator('[data-lake-party=pair]').count()>0);
    await loc.getByRole('button',{name:'Закрыть',exact:true}).tap();
    await approachCar('alina-car','Куда поедем на Mini Cooper?');
    await loc.locator('details[data-location-section=car-business] summary').tap();await loc.getByRole('button',{name:/Студия|салон/i}).first().tap();
    await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.world.miniDriver==='alina'&&p.state.world.places.alina==='salon'),undefined,{timeout:30000});
    assert.equal(files.load().world.carDriver,undefined);assert.equal(files.load().world.carRides.alina.vehicle,'mini');
    await page.locator('#car-ride').waitFor({state:'hidden',timeout:30000});
    await page.evaluate(()=>window.__qaSocket.send(JSON.stringify({type:'approach',place:'salon',station:'salon-exit'})));
    await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='world_path'&&p.station==='salon-exit'),undefined,{timeout:30000});
    await page.evaluate(()=>window.__qaSocket.send(JSON.stringify({type:'travel',place:'district',via:'salon-exit'})));
    await page.waitForFunction(()=>window.__qaPackets.filter(p=>p.type==='snapshot').at(-1)?.state.world.places.alina==='home',undefined,{timeout:30000});
    assert.equal(files.load().world.miniDriver,undefined);
   }
   reports.push({role,width,height,accepted:true,started:true,earlyLeavePreserved:true,clientCard:true});
  }finally{await page.close();}
 }
 assert.deepEqual(errors,[]);writeFileSync(join(out,'report.json'),JSON.stringify(reports,null,2));console.log(JSON.stringify(reports));
}finally{await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
