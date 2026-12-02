import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {levelXP} from '../src/shared/education.ts';
import {growthMinutes} from '../src/shared/garden.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {weatherAt} from '../src/shared/weather.ts';
import {PET_IDS} from '../src/shared/pets.ts';
import {catPerchCandidates} from '../src/shared/CatPerches.ts';
import {startPetPair} from '../server/petPairPlay.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
const out=join(tmpdir(),'simourhome-food-pet-101');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[],summary=[];
try{
 for(const installed of [false,true]){
  const dir=mkdtempSync(join(tmpdir(),'food-pet-101-'));let server,page;
  try{
   let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};
   for(let m=600;m<1440*20;m+=360){s.clock=clockAt(m);if(!['rain','storm','snow'].includes(weatherAt(s.clock).kind))break;}
   s.education.characters.vlad.xp.cooking=levelXP(3);s.education.characters.alina.xp.cooking=levelXP(8);
   s.mealPlan={version:1,lines:[{recipe:'omelette',batches:2},{recipe:'lasagna',batches:1}]};
   s.garden.installed=installed;
   if(installed){s.garden.equipment.kit=true;s.garden.beds[0].plant={crop:'tomato',grown:growthMinutes('tomato'),remaining:5};}
   for(const id of PET_IDS){Object.assign(s.pets[id],{satiety:95,energy:95,bladder:95,happiness:60,bond:65});delete s.pets[id].routine;}
   if(!installed){
    let chosen;
    for(const x of [-4,-3,-2,-1,0,1,2,3,4,5,6]){for(const z of [7.6,8.5,9.3,10]){
     const c=structuredClone(s);c.pets.verdell.position={x,z};c.pets.simba.position={x:x+1.6,z};
     if(startPetPair(c,gameMinutes(c.clock),new Set(),()=>.01)){chosen=c;break;}
    }if(chosen)break;}
    assert.ok(chosen,'real pair route');s=chosen;
   }
   if(installed){
    const perch=catPerchCandidates(s.furnishing).find(p=>p.key==='starter:sofa');
    assert.ok(perch);const goal=perch.approach,now=gameMinutes(s.clock);
    Object.assign(s.pets.simba,{position:goal,routine:{kind:'perch',target:0,perch,goal,startedAt:now,until:now+60,route:{from:goal,path:[]}}});
   }
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
   page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text());});
   await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&petMotionQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:70000});
   await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:45000});
   const canvas=page.locator('#game-canvas');
   await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets?.simba?.visible,undefined,{timeout:40000});
   async function shot(name){const b=await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:75});if(['pair-home','pair-simba','simba-sofa','plan-no-garden','plan-garden-bottom','cart'].includes(name)){const x=b.toString('base64');for(let i=0;i<x.length;i+=3000)console.log('QA_IMAGE '+name+' '+x.slice(i,i+3000));}}
   if(!installed){
    const goals=Object.fromEntries(PET_IDS.map(id=>[id,s.pets[id].routine.goal]));
    await page.waitForFunction(goals=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').pets;return Object.keys(goals).every(id=>p?.[id]?.motion?.routine==='event'&&!p[id].motion.walking&&Math.hypot(p[id].position[0]-goals[id].x,p[id].position[2]-goals[id].z)<.18);},goals,{timeout:40000});
    await page.locator('#showcase-toggle').click();await page.locator('[data-showcase=verdell]').click();
    await page.waitForFunction(()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}');return p.inspected==='verdell'&&!p.moving;},undefined,{timeout:35000});
    await shot('pair-home');await page.locator('#showcase-return').click();
    await page.locator('#showcase-toggle').click();await page.locator('[data-showcase=simba]').click();
    await page.waitForFunction(()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}');return p.inspected==='simba'&&!p.moving;},undefined,{timeout:35000});
    await shot('pair-simba');await page.locator('#showcase-return').click();
   }else{
    await page.locator('#showcase-toggle').click();await page.locator('[data-showcase=simba]').click();
    await page.waitForFunction(()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose||'{}'),q=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}');return p.inspected==='simba'&&!p.moving&&q.pets?.simba?.motion?.settled>3;},undefined,{timeout:35000});
    await shot('simba-sofa');await page.locator('#showcase-return').click();
   }
   await page.locator('#phone-btn').click();await openPhoneApp(page,'delivery','click');
   const market=page.locator('.market-card').filter({visible:true});
   await market.locator('[data-market-tab=plan]').click();
   await market.locator('.meal-plan-recipe').first().waitFor();
   assert.equal(await market.locator('.meal-plan-recipe').count(),2);
   assert.equal(await market.locator('option[value=beefWellington]').isDisabled(),true);
   assert.equal(await market.getByText('Теплица · ближайшие 3 дня',{exact:true}).count(),installed?1:0);
   for(const [w,h] of [[320,568],[390,844]]){
    await page.setViewportSize({width:w,height:h});
    assert.ok(await market.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'market horizontal overflow '+w);
   }
   await shot(installed?'plan-garden':'plan-no-garden');
   if(installed){await market.getByText('Теплица · ближайшие 3 дня',{exact:true}).scrollIntoViewIfNeeded();await shot('plan-garden-bottom');}
   await market.locator('.meal-plan-recipe').first().locator('.market-adjust').last().click();
   await page.waitForFunction(()=>document.querySelector('.meal-plan-recipe .meal-plan-stepper span')?.textContent==='3',undefined,{timeout:15000});
   assert.equal(files.load().mealPlan.lines[0].batches,3);
   await market.getByRole('button',{name:'Добавить недостающее в корзину',exact:true}).click();
   await market.locator('.market-cart-checkout').waitFor({state:'visible',timeout:15000});
   assert.equal(files.load().money,100000);
   assert.ok(await market.locator('.market-scroll').evaluate(el=>el.scrollTop<2),'cart starts at top');
   await shot(installed?'cart-garden':'cart');
   summary.push({installed,plan:files.load().mealPlan,resources:await canvas.evaluate(e=>JSON.parse(e.dataset.resourceReport||'{}'))});
   assert.deepEqual(errors,[]);
  }finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 writeFileSync(join(out,'summary.json'),JSON.stringify(summary,null,2));
 console.log('FOOD_PET_FULL_GAME_OK');
}finally{await browser.close();}
