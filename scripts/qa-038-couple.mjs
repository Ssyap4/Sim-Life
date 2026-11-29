import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {initialState} from '../src/shared/protocol.ts';
import {pairScenes} from '../server/society.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const action=process.argv[2],android=process.argv.includes('android'),gated=process.argv.includes('--gated'),out=process.env.SIM_COUPLE_QA_OUT??'/tmp/simlife-038-couple';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'couple-'));let server,browser,page,peer;
try{
 const s=initialState();s.money=100000;s.clock.minute=750;s.autonomy.vlad=s.autonomy.alina='off';s.pantry.tea=10;
 const homes=pairScenes(s,'alina',{type:'together',action});assert.ok(homes);
 for(const role of ['vlad','alina']){
  const home=homes[role],end=home.route.path.at(-1)??home.route.from;
  Object.assign(s.characters[role],{x:end.x,z:end.z,pose:home.pair?.seat?'sit':'idle',energy:90,bladder:90,hunger:90});
 }
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requirePairArrival:gated,lifeClock:{now:()=>0,tickMs:600000}});
 peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const packets=[];
 peer.on('message',raw=>packets.push(JSON.parse(raw.toString())));
 await once(peer,'open');
 const send=x=>peer.send(JSON.stringify(x));
 const take=async(type,predicate=()=>true)=>{for(let i=0;i<900;i++){const index=packets.findIndex(p=>p.type===type&&predicate(p));if(index>=0)return packets.splice(index,1)[0];await new Promise(r=>setTimeout(r,30));}throw Error('Missing '+type+' '+packets.map(p=>p.type).join(','));};
 send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:android?{width:412,height:915}:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.port+(gated?'/?cameraQA=1':'/'),{waitUntil:'domcontentloaded',timeout:60000});
 await page.locator('.enter-button').waitFor({timeout:60000});
 await page.waitForFunction(()=>!document.querySelector('.enter-button')?.disabled,undefined,{timeout:70000});
 await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.waitForTimeout(1100);
 send({type:'social_propose',action});
 await take('social_pending');
 await page.locator('[data-social-reply="0"]').click({timeout:15000});
 const start=await take('task_started',p=>p.role==='vlad'&&p.command?.action===action);
 if(gated){
  const partner=await take('task_started',p=>p.role==='alina'&&p.command?.action===action);
  assert.ok(start.arrivalGroup!==undefined&&partner.arrivalGroup===start.arrivalGroup);
  await page.locator('.running-task[data-role=vlad] [data-focus-shared]').tap();
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').pair===true,undefined,{timeout:15000});
  assert.equal(packets.some(p=>p.type==='task_active'&&p.taskId===start.taskId),false);
  send({type:'pair_arrival',taskId:partner.taskId,group:partner.arrivalGroup});
 }
 await take('task_active',p=>p.taskId===start.taskId);
 if(!gated){await page.locator('#showcase-toggle').click();await page.locator('[data-showcase=alina]').click();}
 else{
  await page.waitForFunction(()=>{
   const c=document.querySelector('#game-canvas');
   const p=JSON.parse(c.dataset.cameraPose||'{}'),a=JSON.parse(c.dataset.yardQA||'{}').actors;
   if(!p.pair||!a)return false;
   const mid=a.vlad.body.map((x,i)=>(x+a.alina.body[i])/2);
   return Math.hypot(p.target[0]-mid[0],p.target[2]-mid[2])<.25;
  },undefined,{timeout:12000});
 }
 await page.waitForTimeout(action==='sofaKiss'?700:350);
 await page.screenshot({path:join(out,action+'.jpg'),type:'jpeg',quality:84});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&!!document.querySelector('canvas')&&document.querySelector('canvas').width>250&&!document.querySelector('#graphics-recovery')));
 if(gated){
  await page.locator('.running-task[data-role=vlad] .task-cancel').tap();
  await take('task_ended',p=>p.taskId===start.taskId&&p.outcome==='cancelled');
  await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}').pair===false,undefined,{timeout:12000});
  console.log('GATED_PAIR_CAMERA_OK',action,android?'android':'portrait');
 }
 assert.deepEqual(errors,[]);
}finally{peer?.close();await page?.close();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}