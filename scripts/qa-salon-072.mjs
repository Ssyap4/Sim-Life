import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {initialSalon,SALON_CLIENTS,SALON_SERVICES,salonMaterial,salonRequiredUnits,isSalonClient,isSalonLead} from '../src/shared/salon.ts';
import {salonCase} from '../src/shared/salonCases.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {gameMinutes,clockAt} from '../src/shared/life.ts';
import {levelXP} from '../src/shared/education.ts';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {openServerFiles} from '../server/storage.ts';
import {finishCare} from '../src/shared/vanity.ts';
const client=process.env.SALON_QA_CLIENT??'ref-friend';assert.ok(isSalonClient(client),'Unknown QA client');
const returnCase=client==='care-repeat'?'progress':undefined,priorCount=returnCase?1:0;
const signature=client==='studio-liza',service=signature?'salonSignatureWave':SALON_CLIENTS[client].service,decision=salonCase(client,returnCase,service).choices[1],material=salonMaterial(service),required=salonRequiredUnits({client,service,at:0,decision:1,returnCase});
const out='/tmp/simourhome-072-careers/'+(client==='ref-friend'?'salon':client==='care-curly'?'salon-waves':'salon-'+client);mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim072-salon-')),files=openServerFiles(dir);
const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt((returnCase?5*1440:0)+10*60);s.world.places.alina='salon';s.world.carDriver='alina';
Object.assign(s.characters.alina,approachFor(stationById('salon','salon-wash'),'alina'));
s.education.characters.alina.xp.practical=levelXP(signature?5:4);s.education.characters.alina.xp.communication=levelXP(3);s.education.characters.alina.xp.attention=levelXP(signature?4:3);
if(!isSalonLead(client))clientOutcome(s,'alina',client,gameMinutes(s.clock),95,8100,0,false,false);
s.salon={...initialSalon(),...(isSalonLead(client)?{owned:{day:s.clock.day,...(signature?{studioDay:s.clock.day}:{})},leads:{[client]:s.clock.day}}:{}),rentDay:s.clock.day,stock:material==='basic'?required:3,materials:{moisture:3,color:3,repair:3,...(material==='basic'?{}:{[material]:required})},booking:{client,service,at:gameMinutes(s.clock)}};
if(returnCase){const prior={client,service,at:600,before:SALON_CLIENTS[client].before,after:78,quality:85,pay:SALON_SERVICES[service].price};s.salon.completed=1;s.salon.revenue=prior.pay;s.salon.clients={[client]:{visits:1,revenue:prior.pay,last:prior,best:prior}};}
const hairMode={'care-first':null,'care-budget':'hairDry','care-color':'hairStraight','care-repeat':'hairCurl','care-return':'bathHairWash','care-bridal':'fancy','studio-nina':'style'}[client];
if(hairMode)finishCare(s,hairMode);
files.save(s);
const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:1.4});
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
 await page.waitForFunction(client=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.salonModelQA??'null');return q?.client===client&&q.model==='blender';},client,{timeout:30000});
 await page.screenshot({path:join(out,'00-overview.png')});
 if(['care-first','care-budget','care-color','care-repeat','care-return','care-bridal','studio-nina'].includes(client)){
  for(const view of ['front','side','top','back']){
   await page.evaluate(v=>{const el=document.querySelector('#game-canvas');delete el.dataset.hairPortraitReady;el.dataset.hairPortraitQA=v;document.querySelector('#location-panel').style.visibility='hidden';},view);
   await page.waitForFunction(v=>document.querySelector('#game-canvas').dataset.hairPortraitReady===v,view,{timeout:15000});
   await page.screenshot({path:join(out,'alina-hair-'+view+'.png')});
  }
  await page.evaluate(()=>{const el=document.querySelector('#game-canvas');delete el.dataset.hairPortraitQA;delete el.dataset.hairPortraitReady;document.querySelector('#location-panel').style.visibility='';});
 }
 async function portrait(view,name){
  await page.evaluate(v=>{document.querySelector('#game-canvas').dataset.salonPortraitQA=v;const p=document.querySelector('#location-panel');p.style.visibility='hidden';},view);
  try{
   await page.waitForFunction(v=>{const el=document.querySelector('#game-canvas'),q=JSON.parse(el.dataset.cameraPose),m=JSON.parse(el.dataset.salonModelQA??'null');const e=v==='wash'?[-2.15,1.90,-2.62]:v==='front'?[2.36,1.52,-.54]:[2.62,1.62,-2.58];return m?.model==='blender'&&q.eye.every((n,i)=>Math.abs(n-e[i])<.025);},view,{timeout:10000});
   await page.screenshot({path:join(out,name+'.png')});
  }finally{await page.evaluate(()=>{delete document.querySelector('#game-canvas').dataset.salonPortraitQA;document.querySelector('#location-panel').style.visibility='';});}
 }
 await page.evaluate(repeat=>{window.__qaRepeat=repeat;},!!returnCase);
 const send=cmd=>page.evaluate(c=>window.__qaSocket.send(JSON.stringify(c)),cmd);
 const waitSnapshot=phase=>page.waitForFunction(phase=>window.__qaPackets.some(p=>p.type==='snapshot'&&(phase===3?p.state.salon?.completed===(phase===3&&window.__qaRepeat?2:1):p.state.salon?.booking?.phase===phase)),phase,{timeout:120000});
 async function capture(step,tool,name){
  await page.waitForFunction(({step,tool})=>{const el=document.querySelector('#game-canvas');if(!el?.dataset.yardQA)return false;const q=JSON.parse(el.dataset.yardQA).actors.alina.salon;return q?.step===step&&q.tool===tool&&Number.isFinite(q.error)&&q.error<.09;},{step,tool},{timeout:20000});
  const focus=page.locator('[data-focus-shared]');await focus.tap();await page.waitForFunction(({step,tool})=>{const el=document.querySelector('#game-canvas'),q=JSON.parse(el.dataset.cameraPose),a=JSON.parse(el.dataset.yardQA).actors.alina.salon;const x=step==='salonWash'?-3.6:1.8,z=step==='salonWash'?-3.34:-1.89;return q.place==='salon'&&!q.moving&&Math.abs(q.target[0]-x)<.15&&Math.abs(q.target[2]-z)<.15&&Math.hypot(...q.eye.map((v,i)=>v-q.target[i]))<5.4&&a?.step===step&&a.tool===tool;},{step,tool},{timeout:20000});
  if(step==='salonWash'){
   await page.evaluate(()=>window.__qaSocket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'billing_event',messages:['QA salon close-up notification']})})));
   assert.equal(await page.locator('#message .notice-card:is([data-kind=info],[data-kind=success])').count(),0,
    'routine notifications must stay off a user-selected activity close-up');
  }
  const qa=await page.locator('#game-canvas').evaluate(el=>({motion:JSON.parse(el.dataset.yardQA).actors.alina.salon,model:JSON.parse(el.dataset.salonModelQA??'null')}));assert.equal(qa.model?.model,'blender');assert.equal(qa.model?.client,client);samples.push({step,tool,...qa.motion,model:qa.model});await page.screenshot({path:join(out,name+'.png')});
  const view=step==='salonWash'?'wash':'contact',eye=view==='wash'?[-2.15,1.90,-2.62]:[3.5,1.98,-2.34];
  await page.evaluate(v=>{document.querySelector('#game-canvas').dataset.salonPortraitQA=v;document.querySelector('#location-panel').style.visibility='hidden';},view);
  try{
   await page.waitForFunction(({eye,step,tool})=>{const el=document.querySelector('#game-canvas'),q=JSON.parse(el.dataset.cameraPose),a=JSON.parse(el.dataset.yardQA).actors.alina.salon;return q.eye.every((n,i)=>Math.abs(n-eye[i])<.025)&&a.step===step&&a.tool===tool;},{eye,step,tool},{timeout:20000});
   await page.screenshot({path:join(out,name+'-contact.png')});
  }finally{await page.evaluate(()=>{delete document.querySelector('#game-canvas').dataset.salonPortraitQA;document.querySelector('#location-panel').style.visibility='';});}
 }
 await send({type:'local_activity',station:'salon-wash',action:'salonWash'});await capture('salonWash','hands','01-wash');await waitSnapshot(1);
 await send({type:'approach',place:'salon',station:'salon-chair'});
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&Math.abs(p.state.characters.alina.z-(-2.47))<.08),undefined,{timeout:30000});
 const decisions=page.locator('#location-panel [data-salon-decision]');
 await decisions.first().waitFor({state:'visible',timeout:30000});
 assert.equal(await decisions.count(),3);
 if(returnCase)await page.getByText('Повторный визит · '+SALON_CLIENTS[client].name,{exact:true}).waitFor({state:'visible',timeout:15000});
 await portrait('front','01c-before-face');await portrait('back','01d-before-hair');
 await page.screenshot({path:join(out,'01b-decision.png')});
 await page.locator('#location-panel [data-salon-decision="1"]').tap();
 await page.waitForFunction(()=>window.__qaPackets.some(p=>p.type==='snapshot'&&p.state.salon?.booking?.decision===1),undefined,{timeout:15000});
 await page.getByText('Согласовано: '+decision.title,{exact:true}).waitFor({state:'visible',timeout:15000});
 await page.locator('#location-panel').getByRole('button',{name:SALON_SERVICES[service].name,exact:true}).tap();
 await capture(service,'hands','02-care');await capture(service,'brush','03-brush');await waitSnapshot(2);
 // The finish task is only 14 game-action seconds. Set the close camera
 // before starting, then sample each real tool phase without two redundant
 // camera transitions/screenshot round trips per phase on software WebGL.
 // Preserve the original task duration, arrival gate and outcome assertions.
 await page.evaluate(()=>{document.querySelector('#game-canvas').dataset.salonPortraitQA='contact';document.querySelector('#location-panel').style.visibility='hidden';});
 try{
  await send({type:'local_activity',station:'salon-chair',action:'salonFinish'});
  for(const [tool,name] of [['dryer','04-dryer'],['brush','05-style']]){
   const qa=await page.waitForFunction(tool=>{
    const el=document.querySelector('#game-canvas'),q=JSON.parse(el.dataset.cameraPose),a=JSON.parse(el.dataset.yardQA).actors.alina.salon,m=JSON.parse(el.dataset.salonModelQA??'null');
    return q.eye.every((n,i)=>Math.abs(n-[3.5,1.98,-2.34][i])<.025)&&a.step==='salonFinish'&&a.tool===tool&&a.held&&Number.isFinite(a.error)&&a.error<.09?{motion:a,model:m}:null;
   },tool,{timeout:20000}).then(h=>h.jsonValue());
   assert.equal(qa.model?.model,'blender');assert.equal(qa.model?.client,client);
   samples.push({step:'salonFinish',tool,...qa.motion,model:qa.model});
   await page.screenshot({path:join(out,name+'-contact.png')});
  }
 }finally{await page.evaluate(()=>{delete document.querySelector('#game-canvas').dataset.salonPortraitQA;document.querySelector('#location-panel').style.visibility='';});}
 await waitSnapshot(3);
 await page.waitForFunction(client=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.salonModelQA??'null');return q?.client===client&&q.model==='blender'&&q.phase===3;},client,{timeout:10000});
 await page.screenshot({path:join(out,'06-result.png')});
 await portrait('front','07-after-face');await portrait('back','08-after-hair');
 const final=files.load();assert.equal(final.salon.stock,material==='basic'?0:3);for(const m of ['moisture','color','repair'])assert.equal(final.salon.materials[m],m===material?0:3);assert.equal(final.salon.history[0].decision,1);assert.equal(final.salon.completed,priorCount+1);assert.equal(final.salon.history[0].returnCase,returnCase);assert.equal(final.salon.history[0].service,service);assert.equal(final.salon.history[0].client,client);assert.equal(final.money,100000+final.salon.history[0].pay);assert.deepEqual(errors,[]);
 writeFileSync(join(out,'report.json'),JSON.stringify({samples,result:final.salon.history[0]},null,2));
} catch(e){if(page){await page.screenshot({path:join(out,'failure.png')}).catch(()=>{});console.error(await page.evaluate(()=>({qa:document.querySelector('#game-canvas')?.dataset.yardQA,packets:window.__qaPackets?.filter(m=>['task_started','task_ended','error'].includes(m.type)).slice(-8)})).catch(()=>null));}throw e;}
finally{await browser.close();await server.close();rmSync(dir,{recursive:true,force:true});}
