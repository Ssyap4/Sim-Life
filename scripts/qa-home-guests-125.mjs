import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import * as THREE from 'three';
import {homeSeat} from '../src/shared/home.ts';
import {addReadyFood} from '../src/shared/readyFood.ts';
import {initialState} from '../src/shared/protocol.ts';
import {checkout} from '../server/market.ts';
import {applyFamilyLife} from '../src/shared/familyLife.ts';
import {pairScenes} from '../server/society.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const action='yardHookah',item=undefined,out='/tmp/simourhome-home-125';mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'couple-'));let server,browser,page,peer;
try{
 let s=initialState();s.clock={day:36,minute:750};s.autonomy.vlad=s.autonomy.alina='off';s.pantry.tea=10;
 s.money=100000;
 for(const recipe of ['omelette','toast','salad']){s.meals[recipe]=2;addReadyFood(s,'meal',recipe,2,'table');}
 for(const recipe of ['blackTeaCup','mintLemonade']){s.meals[recipe]=1;addReadyFood(s,'meal',recipe,1,'table');}
 const purchase=checkout(s,'vlad',[{id:'holiday:verandaLights',quantity:1}],true);assert.ok(purchase.ok);s=purchase.state;
 const installed=applyFamilyLife(s,'vlad',{type:'holiday_decor',id:'verandaLights',install:true});assert.ok(installed.ok);s=installed.state;
 const homes=pairScenes(s,'alina',{type:'together',action,item});assert.ok(homes);
 for(const role of ['vlad','alina']){
  const home=homes[role],end=home.route.path.at(-1)??home.route.from;
  Object.assign(s.characters[role],{x:end.x,z:end.z,pose:home.pair?.seat?'sit':'idle',energy:90,bladder:90,hunger:90});
 }
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,taskTimeScale:.5,lifeClock:{now:()=>0,tickMs:600000}});
 peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');const packets=[];
 peer.on('message',raw=>packets.push(JSON.parse(raw.toString())));
 await once(peer,'open');
 const send=x=>peer.send(JSON.stringify(x));
 const take=async(type,predicate=()=>true)=>{for(let i=0;i<2000;i++){const index=packets.findIndex(p=>p.type===type&&predicate(p));if(index>=0)return packets.splice(index,1)[0];await new Promise(r=>setTimeout(r,30));}throw Error('Missing '+type+' '+packets.map(p=>p.type).join(','));};
 send({type:'auth',role:'alina',code:files.access.alina});await take('ready');
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&sideWallsQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
 await page.locator('.enter-button').waitFor({timeout:60000});
 await page.waitForFunction(()=>!document.querySelector('.enter-button')?.disabled,undefined,{timeout:70000});
 await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.waitForTimeout(1100);
 const shot=async n=>{await page.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90});console.log('CAPTURE',n);};
 const cleanShot=async n=>{
  const style=await page.addStyleTag({content:'#game-canvas ~ * { visibility:hidden !important; } #game-canvas { visibility:visible !important; }'});
  try{await shot(n);}finally{await style.evaluate(e=>e.remove());}
 };
 const view=async name=>{await page.evaluate(name=>document.querySelector('#game-canvas').dataset.wallView=name,name);await page.waitForTimeout(900);await cleanShot(name);};
 await shot('01-mobile-default');await page.setViewportSize({width:900,height:700});
 for(const name of ['perimeter-wide','home-dining','living','home-pergola','home-pergola-seat','home-veranda','home-rear-nook'])await view(name);
 await view('home-dining');
 const spread=await page.locator('#game-canvas').evaluate(el=>JSON.parse(el.dataset.tableSpreadQA||'[]'));
 assert.deepEqual(spread.map(x=>x.item),['omelette','toast','salad']);
 assert.equal(await page.locator('#game-canvas').evaluate(el=>el.dataset.tableSettingsQA),'4');
 await cleanShot('144-table-three-real-dishes');
 await page.evaluate(()=>delete document.querySelector('#game-canvas').dataset.wallView);await page.setViewportSize({width:390,height:844});
 send({type:'social_propose',action,item});
 await take('social_pending');
 await page.locator('[data-social-reply="0"]').click({timeout:15000});
 const start=await take('task_started',p=>p.role==='vlad'&&p.command?.action===action);
 await take('task_active',p=>p.taskId===start.taskId);
 await page.locator('[data-focus-shared]').click();
 if(process.argv.includes('camera')){await page.waitForTimeout(3500);
 const arrows=page.locator('.camera-height-dock');
 const up=page.locator('#camera-height-up'),down=page.locator('#camera-height-down');
 assert.ok(await up.isVisible()&&await down.isVisible());
 const bounds=await arrows.boundingBox(),task=await page.locator('#task-panel').boundingBox();
 assert.ok(bounds.x>300&&bounds.x+bounds.width<=390);
 if(task)assert.ok(bounds.y+bounds.height<=task.y||bounds.x>=task.x+task.width);
 const pose=()=>page.locator('#game-canvas').evaluate(el=>JSON.parse(el.dataset.cameraPose));
 const startPose=await pose();
 const hold=async(button,ms)=>{
   const b=await button.boundingBox();
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2);
   await page.mouse.down();await page.waitForTimeout(ms);await page.mouse.up();
   assert.ok(!(await button.getAttribute('class')).includes('height-held'));
 };
 await page.screenshot({path:join(out,action+'-camera-start.jpg'),type:'jpeg',quality:90});
 await hold(down,1800);
 await page.waitForTimeout(600);
 const lowPose=await pose();assert.ok(lowPose.eye[1]<startPose.eye[1]-0.3);assert.ok(lowPose.pair);
 await page.screenshot({path:join(out,action+'-camera-low.jpg'),type:'jpeg',quality:90});
 await hold(up,2400);
 await page.waitForTimeout(600);
 const highPose=await pose();assert.ok(highPose.eye[1]>lowPose.eye[1]+0.3);assert.ok(highPose.pair);
 await page.screenshot({path:join(out,action+'-camera-high.jpg'),type:'jpeg',quality:90});
 const b=await down.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
 await down.dispatchEvent('pointercancel',{pointerId:1,pointerType:'mouse'});
 await page.mouse.up();assert.ok(!(await down.getAttribute('class')).includes('height-held'));
}
 await page.waitForTimeout(11000);
 await shot('06-hookah-mobile');await page.setViewportSize({width:900,height:700});await view('home-veranda');await cleanShot('07-hookah-day');
 await page.evaluate(()=>document.querySelector('#game-canvas').dataset.qaLightOverride='1320');await page.waitForTimeout(1300);await cleanShot('08-hookah-night-garland');
 await page.evaluate(()=>delete document.querySelector('#game-canvas').dataset.wallView);await page.setViewportSize({width:390,height:844});
 assert.equal(await page.locator('[data-social-finish]').innerText(),'Встать');
 assert.ok(await page.locator('[data-social-finish]').isEnabled());
 assert.match(await page.locator('.running-task').first().innerText(),/Бонус/);
 await page.screenshot({path:join(out,action+(process.argv.includes('night')?'-night':'')+'.jpg'),type:'jpeg',quality:84});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&!!document.querySelector('canvas')&&document.querySelector('canvas').width>250&&!document.querySelector('#graphics-recovery')));
 await page.locator('[data-social-finish]').click();
 await take('task_ended',p=>p.role==='vlad'&&p.taskId===start.taskId&&p.outcome==='completed');
 const aStart=await take('task_started',p=>p.role==='alina'&&p.command?.action===action);
 send({type:'social_finish',taskId:aStart.taskId});await take('task_ended',p=>p.role==='alina'&&p.taskId===aStart.taskId);
 await page.setViewportSize({width:900,height:700});
 await page.evaluate(()=>{const c=document.querySelector('#game-canvas');c.dataset.wallView='home-pergola-seat';c.dataset.qaLightOverride='750';});
 await page.waitForTimeout(1000);
 // Real click through the existing world raycast.
 const pose=await page.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.cameraPose));
 const cam=new THREE.PerspectiveCamera(pose.fov,pose.aspect,.1,pose.far);
 cam.position.fromArray(pose.eye);cam.quaternion.fromArray(pose.quaternion);cam.updateMatrixWorld(true);
 const seat=homeSeat('pergola','vlad').position;
 const point=new THREE.Vector3(seat.x,.57,seat.z).project(cam);
 const bounds=await page.locator('#game-canvas').boundingBox();
 assert.ok(bounds&&Math.abs(point.x)<1&&Math.abs(point.y)<1);
 const hidden=await page.addStyleTag({content:'#game-canvas ~ * { visibility:hidden !important; }'});
 try{await page.mouse.click(bounds.x+(point.x+1)*bounds.width/2,bounds.y+(1-point.y)*bounds.height/2);}finally{await hidden.evaluate(e=>e.remove());}
 const button=page.getByRole('button',{name:/Отдохнуть в перголе/}).first();await button.waitFor({state:'visible',timeout:15000});await shot('09-pergola-menu');await button.click();
 const vRest=await take('task_started',p=>p.role==='vlad'&&p.command?.actionId==='pergolaRest');assert.equal(vRest.home.station,'pergola');
 send({type:'act',actionId:'pergolaRest'});
 const aRest=await take('task_started',p=>p.role==='alina'&&p.command?.actionId==='pergolaRest');assert.equal(aRest.home.station,'pergola');
 await take('task_active',p=>p.taskId===vRest.taskId);await take('task_active',p=>p.taskId===aRest.taskId);
 await page.waitForTimeout(1200);await cleanShot('10-pergola-seated');await view('home-pergola');await cleanShot('11-pergola-overview');
 await page.evaluate(()=>delete document.querySelector('#game-canvas').dataset.wallView);
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-social-finish]').click();await take('task_ended',p=>p.role==='vlad'&&p.taskId===vRest.taskId&&p.outcome==='completed');
 send({type:'social_finish',taskId:aRest.taskId});await take('task_ended',p=>p.role==='alina'&&p.taskId===aRest.taskId&&p.outcome==='completed');
 // Real accepted meal with two distinct selected servings. The residents retain their seats after completion.
 send({type:'social_propose',action:'tableMeal144',item:'meal:omelette|meal:toast'});
 const mealOffer=await take('social_pending',p=>p.offer?.action==='tableMeal144');assert.match(mealOffer.offer.text,/Влад:.*Алина:/);
 await page.locator('[data-social-reply="0"]').click({timeout:15000});
 const mv=await take('task_started',p=>p.role==='vlad'&&p.command?.action==='tableMeal144');const ma=await take('task_started',p=>p.role==='alina'&&p.command?.action==='tableMeal144');
 assert.equal(mv.home.pair.item,'omelette');assert.equal(ma.home.pair.item,'toast');
 await page.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='home-dining');
 await take('task_active',p=>p.taskId===mv.taskId);
 await cleanShot('144-distinct-meals');
 await take('task_ended',p=>p.taskId===mv.taskId&&p.outcome==='completed');await take('task_ended',p=>p.taskId===ma.taskId&&p.outcome==='completed');
 assert.equal(files.load().meals.omelette,1);assert.equal(files.load().meals.toast,1);
 for(const role of ['vlad','alina'])assert.equal(files.load().characters[role].pose,'sit');
 // A separate prepared drink per resident, at the same seats.
 send({type:'social_propose',action:'tableDrink144',item:'meal:blackTeaCup|meal:mintLemonade'});
 const drinkOffer=await take('social_pending',p=>p.offer?.action==='tableDrink144');assert.match(drinkOffer.offer.text,/Влад:.*Алина:/);
 await page.locator('[data-social-reply="0"]').click({timeout:15000});
 const dv=await take('task_started',p=>p.role==='vlad'&&p.command?.action==='tableDrink144');const da=await take('task_started',p=>p.role==='alina'&&p.command?.action==='tableDrink144');
 await take('task_active',p=>p.taskId===dv.taskId);
 await page.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.drink?.visible&&a?.alina?.drink?.visible&&a.vlad.drink.liquid!==a.alina.drink.liquid;},undefined,{timeout:15000});
 await cleanShot('144-distinct-drinks');
 await take('task_ended',p=>p.taskId===dv.taskId&&p.outcome==='completed');await take('task_ended',p=>p.taskId===da.taskId&&p.outcome==='completed');
 assert.equal(files.load().meals.blackTeaCup,0);assert.equal(files.load().meals.mintLemonade,0);
 // Click the actual rear garden bench, then seat both residents in the same scene.
 await page.setViewportSize({width:900,height:700});await view('home-rear-nook');
 const benchPose=await page.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.cameraPose));
 const benchCam=new THREE.PerspectiveCamera(benchPose.fov,benchPose.aspect,.1,benchPose.far);benchCam.position.fromArray(benchPose.eye);benchCam.quaternion.fromArray(benchPose.quaternion);benchCam.updateMatrixWorld(true);
 const benchSeat=homeSeat('gardenBench','vlad').position,benchPoint=new THREE.Vector3(benchSeat.x,.57,benchSeat.z).project(benchCam);
 const benchBounds=await page.locator('#game-canvas').boundingBox();assert.ok(benchBounds&&Math.abs(benchPoint.x)<1&&Math.abs(benchPoint.y)<1);
 const hideBenchUI=await page.addStyleTag({content:'#game-canvas ~ * { visibility:hidden !important; }'});
 try{await page.mouse.click(benchBounds.x+(benchPoint.x+1)*benchBounds.width/2,benchBounds.y+(1-benchPoint.y)*benchBounds.height/2);}finally{await hideBenchUI.evaluate(e=>e.remove());}
 const benchButton=page.getByRole('button',{name:'Отдохнуть на садовой лавочке',exact:true});await benchButton.waitFor({timeout:15000});await benchButton.click();
 const bV=await take('task_started',p=>p.role==='vlad'&&p.command?.actionId==='gardenBenchRest');assert.equal(bV.home.station,'gardenBench');
 send({type:'act',actionId:'gardenBenchRest'});const bA=await take('task_started',p=>p.role==='alina'&&p.command?.actionId==='gardenBenchRest');assert.equal(bA.home.station,'gardenBench');
 await take('task_active',p=>p.taskId===bV.taskId);await take('task_active',p=>p.taskId===bA.taskId);
 await page.waitForFunction(()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return ['vlad','alina'].every(r=>a?.[r]?.pose==='sit'&&a[r].station==='gardenBench');},undefined,{timeout:85000});
 await cleanShot('144-rear-bench-seated');
 assert.deepEqual(errors,[]);
}catch(e){if(page)await page.screenshot({path:join(out,'failure.jpg')}).catch(()=>{});throw e;}finally{peer?.close();await page?.close();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}