import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {initialSalon} from '../src/shared/salon.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {gameMinutes,clockAt} from '../src/shared/life.ts';
import {levelXP} from '../src/shared/education.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';
const out='/tmp/simourhome-072-careers/salon';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim072-salon-')),files=openServerFiles(dir);
const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt(10*60);s.world.places.alina='salon';s.world.carDriver='alina';
Object.assign(s.characters.alina,approachFor(stationById('salon','salon-wash'),'alina'));
s.education.characters.alina.xp.practical=levelXP(4);s.education.characters.alina.xp.communication=levelXP(3);s.education.characters.alina.xp.attention=levelXP(3);
clientOutcome(s,'alina','ref-friend',gameMinutes(s.clock),95,8100,0,false,false);
s.salon={...initialSalon(),rentDay:s.clock.day,stock:3,materials:{color:3},booking:{client:'ref-friend',service:'salonColor',at:gameMinutes(s.clock)}};
files.save(s);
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
 await page.screenshot({path:join(out,'00-overview.png')});
 const send=cmd=>page.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),cmd);
 const waitSnapshot=phase=>page.waitForFunction(phase=>window.__qaPackets.some(p=>p.type==='snapshot'&&(phase===3?p.state.salon?.completed===1:p.state.salon?.booking?.phase===phase)),phase,{timeout:120000});
 async function capture(step,tool,name){
  await page.waitForFunction(({step,tool})=>{const el=document.querySelector('#game-canvas');if(!el?.dataset.yardQA)return false;const q=JSON.parse(el.dataset.yardQA).actors.alina.salon;return q?.step===step&&q.tool===tool&&Number.isFinite(q.error)&&q.error<.09;},{step,tool},{timeout:20000});
  const focus=page.locator('[data-focus-shared]');await focus.tap();await page.waitForFunction(({step,tool})=>{const el=document.querySelector('#game-canvas'),q=JSON.parse(el.dataset.cameraPose),a=JSON.parse(el.dataset.yardQA).actors.alina.salon;const x=step==='salonWash'?-3.6:1.8,z=step==='salonWash'?-3.34:-1.89;return q.place==='salon'&&!q.moving&&Math.abs(q.target[0]-x)<.15&&Math.abs(q.target[2]-z)<.15&&Math.hypot(...q.eye.map((v,i)=>v-q.target[i]))<5.4&&a?.step===step&&a.tool===tool;},{step,tool},{timeout:20000});
  const qa=await page.locator('#game-canvas').evaluate(el=>JSON.parse(el.dataset.yardQA).actors.alina.salon);samples.push({step,tool,...qa});await page.screenshot({path:join(out,name+'.png')});
 }
 await send({type:'local_activity',station:'salon-wash',action:'salonWash'});await capture('salonWash','hands','01-wash');await waitSnapshot(1);
 await send({type:'approach',place:'salon',station:'salon-chair'});
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&Math.abs(p.state.characters.alina.z-(-2.47))<.08),undefined,{timeout:30000});
 const decisions=page.locator('#location-panel [data-salon-decision]');
 await decisions.first().waitFor({state:'visible',timeout:30000});
 assert.equal(await decisions.count(),3);
 await page.screenshot({path:join(out,'01b-decision.png')});
 await page.locator('#location-panel [data-salon-decision="1"]').tap();
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.booking?.decision===1),undefined,{timeout:15000});
 await page.getByText('Согласовано: Внимательно разобрать особенности цвета',{exact:true}).waitFor({state:'visible',timeout:15000});
 await page.locator('#location-panel').getByRole('button',{name:'Косметический уход за окрашенными волосами',exact:true}).tap();
 await capture('salonColor','hands','02-care');await capture('salonColor','brush','03-brush');await waitSnapshot(2);
 await send({type:'local_activity',station:'salon-chair',action:'salonFinish'});
 await capture('salonFinish','dryer','04-dryer');await capture('salonFinish','brush','05-style');await waitSnapshot(3);
 await page.screenshot({path:join(out,'06-result.png')});
 const final=files.load();assert.equal(final.salon.stock,3);assert.equal(final.salon.materials.color,0);assert.equal(final.salon.history[0].decision,1);assert.equal(final.salon.completed,1);assert.equal(final.salon.history[0].service,'salonColor');assert.equal(final.salon.history[0].client,'ref-friend');assert.equal(final.money,100000+final.salon.history[0].pay);assert.deepEqual(errors,[]);
 writeFileSync(join(out,'report.json'),JSON.stringify({samples,result:final.salon.history[0]},null,2));
} catch(e){if(page){await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});console.error(await page.evaluate(()=>({qa:document.querySelector('#game-canvas')?.dataset.yardQA,packets:window.__qaPackets?.filter(m=>['task_started','task_ended','error'].includes(m.type)).slice(-8)})).catch(()=>null));}throw e;}
finally{await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
