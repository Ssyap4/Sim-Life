import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import WebSocket from 'ws';
import * as THREE from 'three';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt} from '../src/shared/life.ts';
import {residentialDaySteps} from '../src/shared/residentialLife134.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
import {stationById,approachFor} from '../src/shared/locations.ts';
import {RESIDENTIAL_LOTS,RESIDENTIAL_EXIT,residentialGate,residentialPlan,residentialPlace} from '../src/shared/residentialHomes.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';

if(!process.env.CI)throw Error('Stage 134 browser runs belong in cloud');
const {chromium}=await import(process.env.RES_PLAYWRIGHT??'playwright');
const out=resolve(process.env.QA_OUT??'/tmp/residential-134');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.RES_CHROMIUM,headless:true,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
const choices=(process.env.RES_CONTACTS??RESIDENTIAL_LOTS.map(l=>l.contact).join(',')).split(',');
const frameMode=process.env.RES_FRAMES??'full',errors=[],metrics={},checks=[];
async function run(contact,n){
  const dir=mkdtempSync(join(tmpdir(),'residential-134-'));let server,page,peer,pairPage;
  const place=residentialPlace(contact),gate=residentialGate(contact);
  const ownerMinute=frameMode.startsWith('hospitality')?800:contact==='alinaMom'?1200:contact==='vityok'?1350:contact==='yura'?1270:contact==='vanya'?1320:contact==='kuzya'?1290:contact==='alisa'?1320:1240;
  try{
    console.log('Starting',contact);
    const state=initialState();
    state.money=100000;state.autonomy={vlad:'off',alina:'off'};state.clock=clockAt(ownerMinute);
    state.world.places.vlad='district';
    const pairTest=process.env.RES_PAIR==='1'&&contact==='kuzya';
    if(pairTest){state.world.places.alina='district';Object.assign(state.characters.alina,approachFor(stationById('district',gate),'alina'),{pose:'idle'});}
    const approach=approachFor(stationById('district',gate),'vlad');
    Object.assign(state.characters.vlad,approach,{pose:'idle'});
    openServerFiles(dir).save(state);
    server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve(process.env.RES_DIST_DIR??'dist'),testNoCodes:true,
      requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:9e8,careCooldownMs:9e8,leisureCooldownMs:9e8}});
    page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
    page.setDefaultTimeout(75000);
    page.on('pageerror',e=>errors.push(contact+': '+e.message));
    page.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGL/i.test(m.text()))errors.push(contact+': '+m.text());});
    await page.addInitScript(()=>{const Native=window.WebSocket;window.__resPackets=[];window.WebSocket=class extends Native{
      constructor(...a){super(...a);if(!this.url.includes('/sync'))return;window.__resSocket=this;
        this.addEventListener('message',e=>{window.__resPackets.push(JSON.parse(e.data));});}
    };});
    await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
    async function until(label,probe,arg,timeout=90000){
      const deadline=Date.now()+timeout;
      do{
        if(await page.evaluate(probe,arg))return;
        await delay(250);
      }while(Date.now()<deadline);
      throw new Error('Timed out waiting for '+label);
    }
    await until('login',()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled);
    await page.locator('#auth [data-role=vlad]').first().evaluate(button=>button.click());
    await page.locator('.enter-button').evaluate(button=>button.click());
    await page.locator('#auth').waitFor({state:'hidden',timeout:45000});

    const canvas=page.locator('#game-canvas');
    async function where(where){
      await page.locator('#app[data-place="'+where+'"]').waitFor({state:'attached',timeout:90000});
      await until('render in '+where,place=>{
        const r=JSON.parse(document.querySelector('#game-canvas').dataset.resourceReport||'null');
        return r?.place===place&&r.calls>0;
      },where);
    }
    function report(){return canvas.evaluate(el=>{
      const r=JSON.parse(el.dataset.resourceReport);
      const {place,lightMinute,calls,triangles,geometries,textures,activeMaterials,lit,sceneSwitchMs,sceneSwitches,buffer,quality}=r;
      return {place,lightMinute,calls,triangles,geometries,textures,activeMaterials,lit,sceneSwitchMs,sceneSwitches,buffer,quality};
    });}
    async function frame(name,view,minute=720){
      await canvas.evaluate((el,[view,minute])=>{delete el.dataset.residentialFrame;el.dataset.residentialView=view;el.dataset.qaLightOverride=String(minute);},[view,minute]);
      await until('camera '+view,([view,minute])=>{
        const el=document.querySelector('#game-canvas');
        return el.dataset.residentialFrame===view&&JSON.parse(el.dataset.resourceReport||'null')?.lightMinute===minute;
      },[view,minute]);
      await delay(350);
      // Dismiss hints through the real HUD so they do not obscure the capture.
      for(let i=0;i<5;i++){
        const close=page.locator('.notice-close:visible').first();
        if(!(await close.count()))break;
        await close.evaluate(button=>button.click()).catch(()=>{});
      }
      const path=(name.startsWith('street')?name:contact+'-'+name)+'.jpg';
      await page.screenshot({path:join(out,path),type:'jpeg',quality:81});
      metrics[path]=await report();
    }
    async function go(station,goal){
      await page.locator('#map-btn').evaluate(button=>button.click());
      const choice=page.locator('[data-residential-station="'+station+'"]');
      await choice.waitFor({state:'visible',timeout:45000});
      await choice.evaluate(button=>button.click());
      await where(goal);
    }
    await where('district');
    if(process.env.RES_STREET&&n===0){
      await frame('street','street');
      await page.setViewportSize({width:1280,height:720});
      await frame('street-wide','street-wide');
      await page.setViewportSize({width:390,height:844});
    }
    if(frameMode!=='dining')await frame('exterior',place);
    if(frameMode==='full'||frameMode==='roof'){
      await frame('exterior-evening',place,1115);
      await frame('exterior-night',place,1320);
      await canvas.evaluate(el=>{el.dataset.qaLightOverride='720';});
    }
    if(frameMode==='roof')return;
    const before=await report();
    const packets=[];
    if(process.env.RES_REPEAT&&n===0&&!pairTest){
      peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
      peer.on('message',raw=>packets.push(JSON.parse(String(raw))));
      await once(peer,'open');
      peer.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));
    }
    await go(gate,place);
    if(frameMode.startsWith('hospitality')){
      await page.locator('#map-btn').evaluate(b=>b.click());
      await page.getByText('Посидеть в гостях',{exact:true}).click();
      const seatKey=place+'/dining-2';await page.locator('[data-residential-seat="'+seatKey+'"]').click();
      await until('visitor seated at table',key=>{const packets=window.__resPackets,task=packets.filter(p=>p.type==='task_started'&&p.role==='vlad'&&p.command.station===key).at(-1);return task&&packets.some(p=>p.type==='task_active'&&p.taskId===task.taskId)&&JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.pose==='sit';},seatKey);
      await until('host food menu enabled',()=>Array.from(document.querySelectorAll('[data-rest-drink-choice] option')).some(o=>o.value.startsWith('residentialMeal:')&&!o.disabled));
      if(frameMode==='hospitality-bbq'){
        const button=page.locator('[data-residential-bbq-start]');
        await until('host accepts barbecue',()=>{const b=document.querySelector('[data-residential-bbq-start]');return b&&!b.disabled;});
        await button.click();
        await until('barbecue accepted',id=>window.__resPackets.some(p=>p.type==='snapshot'&&p.state.world.residentialGatherings?.[id]?.barbecue),contact);
        const bbq=await page.evaluate(id=>window.__resPackets.filter(p=>p.type==='snapshot').at(-1).state.world.residentialGatherings[id].barbecue,contact);
        await canvas.evaluate((el,minute)=>{el.dataset.residentialOwnerMinute=String(minute);},bbq.startedAt+20);
        await until('host grilling for visitors',()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return p?.domestic?.mode==='grill'&&p.actors?.some(a=>a.preparing&&a.prepGap<.15);});
        await frame('hospitality-bbq','grill-close',800);
        await canvas.evaluate(el=>delete el.dataset.residentialOwnerMinute);
        await page.locator('[data-social-finish]').click();
        await until('guest can stand during cooking',()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.pose==='idle');
        checks.push({contact,barbecue:true,recipe:bbq.recipe});return;
      }
      const item=await page.locator('[data-rest-drink-choice]').evaluate(e=>Array.from(e.options).find(o=>o.value.startsWith('residentialMeal:')&&!o.disabled).value);
      await page.locator('[data-rest-drink-choice]').selectOption(item);await page.locator('[data-rest-drink-order]').click();
      await until('meal started and host eats',([id,item])=>{const el=document.querySelector('#game-canvas'),q=JSON.parse(el.dataset.residentialOwnerQA||'null');return q?.domestic?.kind==='meal'&&q.actors?.some(a=>a.eating&&a.plateVisible)&&window.__resPackets.some(p=>p.type==='resort_rest_drink'&&p.drink===item&&p.remainingMs>0)&&window.__resPackets.some(p=>p.type==='snapshot'&&p.state.world.residentialGatherings?.[id]?.meal?.served.includes('vlad'));},[contact,item]);
      await page.locator('[data-focus-shared]').click();await frame('hospitality-meal','owner-close',800);
      await page.locator('[data-residential-talk]').click();await page.locator('[data-residential-talk-hint=ready]').waitFor({state:'visible',timeout:15000});
      await page.locator('[data-contact-topic]').last().click();
      await until('meal conversation recorded',id=>window.__resPackets.some(p=>p.type==='snapshot'&&p.state.contactMailbox?.items.vlad.some(e=>e.contact===id&&e.channel==='visit')),contact);
      await page.screenshot({path:join(out,contact+'-hospitality-talk.jpg'),type:'jpeg',quality:81});
      await page.locator('[data-phone-close]').click();
      await page.locator('[data-social-finish]').click();
      await until('meal seat released',()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.pose==='idle');
      checks.push({contact,hospitality:true,item});return;
    }
    if(frameMode==='domestic'||frameMode==='grill'){
      const grilling=frameMode==='grill';
      let selected;
      for(let day=1;day<=28&&!selected;day++){
        const steps=residentialDaySteps(contact,day),index=steps.findIndex(s=>s.kind==='cook'&&(s.socket==='grill')===grilling);
        if(index>=0)selected={base:(day-1)*1440,cook:steps[index],meal:steps[index+1]};
      }
      assert.ok(selected,'missing domestic cooking slot');
      for(const [name,elapsed] of grilling?[['grill',20]]:[['chop',10],['main',17],['plate',23]]){
        const cookMinute=selected.base+selected.cook.minute+elapsed;
        await canvas.evaluate((el,minute)=>{el.dataset.residentialOwnerMinute=String(minute);},cookMinute);
        await until('owner cooking '+name,({name})=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return p?.domestic?.kind==='cook'&&(name==='main'?['pan','mix'].includes(p.domestic.mode):p.domestic.mode===name)&&p.actors?.some(a=>a.loaded&&a.preparing&&a.prepMode===p.domestic.mode&&a.prepGap<.15);},{name},30000);
        await frame('domestic-'+name,grilling?'grill-close':'kitchen',720);
      }
      const mealMinute=selected.base+selected.meal.minute+18;
      await canvas.evaluate((el,minute)=>{el.dataset.residentialOwnerMinute=String(minute);},mealMinute);
      await until('owner eats at dining table',()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return p?.domestic?.kind==='meal'&&p.actors?.some(a=>a.loaded&&a.eating&&a.plateVisible&&a.seated===1);},undefined,30000);
      await frame('domestic-meal','dining',720);
      checks.push({contact,domestic:true,recipe:selected.meal.recipe});
      return;
    }
    if(frameMode==='dining'){
      await frame('dining','dining');
      return;
    }
    const plan=residentialPlan(place),at=plan.rooms.hall.point;
    await page.evaluate(p=>window.__resSocket.send(JSON.stringify({type:'walk',place:document.querySelector('#app').dataset.place,...p})),at);
    await until('walk to the hall',([x,z])=>window.__resPackets.some(p=>p.type==='snapshot'&&Math.abs(p.state.characters.vlad.x-x)<.012&&Math.abs(p.state.characters.vlad.z-z)<.012),[at.x,at.z]);
    await frame('plan','plan');
    for(const view of frameMode==='full'?['living','kitchen','dining','bedroom','bath','studio','yard','yard-detail','hall']:['living','studio','yard'])await frame(view,view);
    await frame('evening','living',1115);
    await frame('night','plan',1320);
    await canvas.evaluate((el,minute)=>{el.dataset.residentialOwnerMinute=String(minute);},ownerMinute);
    await until('owner model seated',()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return p?.status==='home'&&p.pose?.seated===1&&p.actors?.some(a=>a.loaded&&a.visible&&a.seated===1);});
    await frame('owner-living','owner-close',1115);
    await canvas.evaluate(el=>{el.dataset.residentialOwnerMinute='120';});
    await until('host stays while visitor is present',()=>{const p=JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null');return p?.status==='home'&&p.actors?.some(a=>a.loaded&&a.visible);});
    await canvas.evaluate(el=>{delete el.dataset.residentialOwnerMinute;});
    // Real client walks to the owner, opens the existing phone and speaks in person.
    const near=plan.sockets.find(s=>s.id==='sofa-1').approach;
    await page.evaluate(p=>window.__resSocket.send(JSON.stringify({type:'walk',place:document.querySelector('#app').dataset.place,...p})),near);
    await until('visitor reaches owner',([x,z])=>window.__resPackets.some(p=>p.type==='snapshot'&&Math.hypot(p.state.characters.vlad.x-x,p.state.characters.vlad.z-z)<.03),[near.x,near.z]);
    const path=await page.evaluate(()=>window.__resPackets.filter(p=>p.type==='world_path'&&p.role==='vlad').at(-1)?.path??[]);
    const length=path.reduce((sum,p,i)=>sum+Math.hypot(p.x-(path[i-1]??at).x,p.z-(path[i-1]??at).z),0);
    await delay(Math.ceil(length/1.3*1000)+1200);
    await frame('owner-approach','owner-close',1115);
    await page.locator('#phone-btn').evaluate(b=>b.click());
    await page.locator('[data-phone-search]').fill('контакты');
    await openPhoneApp(page,'contacts','click');
    await page.locator('[data-contact-id="'+contact+'"]').click();
    await page.locator('[data-contact-channel=visit]').click();
    await page.locator('[data-residential-talk-hint=ready]').waitFor({state:'visible',timeout:15000});
    assert.equal(await page.locator('[data-guest-sit],[data-guest-invite],[data-guest-outing]').count(),0,'Host home must not expose own-home guest controls');
    const topicFold=page.locator('details[data-contact-fold="topics"]');
    if(!await topicFold.evaluate(el=>el.open))await topicFold.locator('summary').click();
    const topic=topicFold.locator('[data-contact-topic]').first();
    await topic.waitFor({state:'visible'});await topic.scrollIntoViewIfNeeded();
    await topic.click();
    await until('personal reply recorded',id=>window.__resPackets.some(p=>p.type==='snapshot'&&p.state.contactMailbox?.items.vlad.some(e=>e.contact===id&&e.channel==='visit')),contact);
    await page.locator('.contact-bubble.theirs').last().scrollIntoViewIfNeeded();
    await page.screenshot({path:join(out,contact+'-owner-talk.jpg'),type:'jpeg',quality:81});
    await page.locator('[data-phone-close]').click();
    await page.locator('[data-phone-close]').waitFor({state:'hidden'});

    // Exercise the real map controls, client arrival gate and standing cancellation.
    await page.locator('#map-btn').evaluate(b=>b.click());
    await page.getByText('Посидеть в гостях',{exact:true}).click();
    const seatKey=place+'/sofa-2';
    await page.locator('[data-residential-seat="'+seatKey+'"]').click();
    await until('visitor seat reserved',key=>window.__resPackets.some(p=>p.type==='task_started'&&p.role==='vlad'&&p.command.station===key),seatKey);
    const seatTask=await page.evaluate(key=>window.__resPackets.findLast(p=>p.type==='task_started'&&p.role==='vlad'&&p.command.station===key).taskId,seatKey);
    await until('visitor seated after actual arrival',id=>window.__resPackets.some(p=>p.type==='task_active'&&p.taskId===id)&&JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.pose==='sit',seatTask);
    await frame('visitor-seated','owner-close',1115);
    if(pairTest){
      pairPage=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});pairPage.setDefaultTimeout(75000);
      pairPage.on('pageerror',e=>errors.push(contact+' peer: '+e.message));
      await pairPage.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&perfQA=1',{waitUntil:'domcontentloaded'});
      await pairPage.locator('.enter-button:enabled').waitFor({state:'visible'});
      await pairPage.locator('#auth [data-role=alina]').first().click();await pairPage.locator('.enter-button').click();
      await pairPage.locator('#auth').waitFor({state:'hidden'});
      await pairPage.locator('#app[data-place=district]').waitFor({state:'attached'});
      await pairPage.locator('#map-btn').evaluate(b=>b.click());await pairPage.locator('[data-residential-station="'+gate+'"]').click();
      await pairPage.locator('#app[data-place="'+place+'"]').waitFor({state:'attached'});
      await pairPage.locator('#map-btn').evaluate(b=>b.click());await pairPage.getByText('Посидеть в гостях',{exact:true}).click();
      assert.equal(await pairPage.locator('[data-residential-seat="'+seatKey+'"]').isDisabled(),true);
      await pairPage.locator('[data-residential-join-partner]').click();
      await until('two seated residents',()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.pose==='sit'&&a?.alina?.pose==='sit';});
      await page.locator('[data-focus-shared]').click();
      await frame('company','owner-close',1115);
      const view=await canvas.evaluate(el=>({camera:JSON.parse(el.dataset.cameraPose),actors:JSON.parse(el.dataset.yardQA).actors,host:JSON.parse(el.dataset.residentialOwnerQA).pose}));
      const camera=new THREE.PerspectiveCamera(view.camera.fov,view.camera.aspect,.01,view.camera.far);camera.position.fromArray(view.camera.eye);camera.quaternion.fromArray(view.camera.quaternion);camera.updateMatrixWorld(true);
      for(const p of [view.actors.vlad.body,view.actors.alina.body,[view.host.x,0,view.host.z]]){const screen=new THREE.Vector3(p[0],.85,p[2]).project(camera);assert.ok(Math.abs(screen.x)<.86&&Math.abs(screen.y)<.80,'Company member must remain within portrait frame: '+screen.toArray());}
      await pairPage.locator('[data-social-finish]').click();
      await until('partner stands independently',()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors;return a?.vlad?.pose==='sit'&&a?.alina?.pose==='idle';});
      await pairPage.locator('#map-btn').evaluate(b=>b.click());await pairPage.locator('[data-residential-station="'+RESIDENTIAL_EXIT+'"]').click();await pairPage.locator('#app[data-place=district]').waitFor({state:'attached'});
      await pairPage.close();pairPage=undefined;
    }
    await page.locator('[data-residential-talk]').click();
    await page.locator('[data-residential-talk-hint=ready]').waitFor({state:'visible',timeout:15000});
    const countBefore=await page.evaluate(id=>window.__resPackets.filter(p=>p.type==='snapshot').at(-1).state.contactMailbox.items.vlad.filter(e=>e.contact===id&&e.channel==='visit').length,contact);
    if(!await topicFold.evaluate(el=>el.open))await topicFold.locator('summary').click();
    const lastTopic=topicFold.locator('[data-contact-topic]').last();
    await lastTopic.scrollIntoViewIfNeeded();await lastTopic.click();
    await until('seated personal reply recorded',([id,count])=>window.__resPackets.some(p=>p.type==='snapshot'&&p.state.contactMailbox?.items.vlad.filter(e=>e.contact===id&&e.channel==='visit').length>count),[contact,countBefore]);
    await page.screenshot({path:join(out,contact+'-visitor-dialogue.jpg'),type:'jpeg',quality:81});
    await page.locator('[data-phone-close]').click();
    await page.locator('[data-phone-close]').waitFor({state:'hidden'});
    await page.locator('[data-residential-tv-start]').click();
    await until('shared TV visible',()=>!!JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null')?.tv);
    await page.locator('[data-focus-shared]').click();
    await frame('visitor-tv','visitor-tv',1115);
    const tvView=await canvas.evaluate(el=>JSON.parse(el.dataset.cameraPose));
    const tvCamera=new THREE.PerspectiveCamera(tvView.fov,tvView.aspect,.01,tvView.far);tvCamera.position.fromArray(tvView.eye);tvCamera.quaternion.fromArray(tvView.quaternion);tvCamera.updateMatrixWorld(true);
    const tvItem=plan.items.find(i=>i.kind==='tv');const tvPoint=new THREE.Vector3(tvItem.x,.382+tvItem.w*.256,tvItem.z).project(tvCamera);assert.ok(Math.abs(tvPoint.x)<.85&&Math.abs(tvPoint.y)<.8,'TV screen inside portrait frame');
    await page.locator('[data-residential-tv-stop]').click();
    await until('shared TV switched off',()=>JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null')?.tv===null);
    await page.locator('[data-rest-drink-choice]').selectOption('tea');
    await page.locator('[data-rest-drink-order]').click();
    await until('visitor drink started',id=>window.__resPackets.some(p=>p.type==='resort_rest_drink'&&p.taskId===id&&p.drink==='tea'&&p.remainingMs>0),seatTask);
    await until('host joins tea',id=>window.__resPackets.some(p=>p.type==='snapshot'&&p.state.world.residentialGatherings?.[id]?.drinkUntil>0),contact);
    await until('resident holds ceramic mug',()=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad;return a?.drink?.glass==='ceramicMug'&&a.drink.glassVisible&&a.drink.sip>.85;},undefined,25000);
    await frame('visitor-tea','owner-close',1115);
    metrics[contact+'-seat-contact']=await canvas.evaluate(el=>JSON.parse(el.dataset.yardQA).actors.vlad.residentialSeat);
    assert.ok(metrics[contact+'-seat-contact'].ankles.every(y=>y>.035&&y<.14),'Visitor feet remain on the floor');
    await until('host drinking animation',()=>JSON.parse(document.querySelector('#game-canvas').dataset.residentialOwnerQA||'null')?.actors?.some(a=>a.drinking===true),undefined,15000);
    await page.locator('[data-social-finish]').click();
    await until('visitor stands and releases seat',id=>window.__resPackets.some(p=>p.type==='task_ended'&&p.taskId===id&&p.outcome==='cancelled')&&JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.pose==='idle',seatTask);
    await frame('visitor-standing','owner-close',1115);

    // Verify the same hospitality loop outside the living room, using actual travel and host motion.
    if(contact==='alinaMom'||contact==='vityok')for(const [room,key,view] of [['kitchen','dining-2','dining'],['yard','terrace-2','yard-detail']]){
      await page.locator('#map-btn').evaluate(b=>b.click());await page.getByText('Посидеть в гостях',{exact:true}).click();
      await page.locator('[data-residential-seat="'+place+'/'+key+'"]').click();
      const seat=plan.sockets.find(s=>s.id===key);assert.ok(seat);
      await until('visitor seated in '+room,({key,seat})=>{const a=JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad,packets=window.__resPackets,task=packets.filter(p=>p.type==='task_started'&&p.role==='vlad'&&p.command.station===key).at(-1),s=packets.filter(p=>p.type==='snapshot').at(-1)?.state.characters.vlad;return !!task&&packets.some(p=>p.type==='task_active'&&p.taskId===task.taskId)&&s?.pose==='sit'&&Math.hypot(s.x-seat.approach.x,s.z-seat.approach.z)<.15&&a?.pose==='sit'&&a.residentialSeat?.active&&a.residentialSeat.blend>.98&&Math.hypot(a.body[0]-seat.position.x,a.body[2]-seat.position.z)<.15;},{key:place+'/'+key,seat});
      const host=plan.sockets.find(s=>s.id===(room==='kitchen'?'dining-1':'terrace-1'));assert.ok(host);
      await until('host joins '+room,({id,host})=>{const el=document.querySelector('#game-canvas'),qa=JSON.parse(el.dataset.residentialOwnerQA||'null'),s=window.__resPackets.filter(p=>p.type==='snapshot').at(-1)?.state;return qa?.pose?.seated===1&&Math.hypot(qa.pose.x-host.position.x,qa.pose.z-host.position.z)<.1&&s?.world.residentialGatherings?.[id]?.to===host.id;},{id:contact,host});
      await page.locator('[data-focus-shared]').click();
      try{await until('actual company camera settles',({seat,host})=>{const el=document.querySelector('#game-canvas'),v=JSON.parse(el.dataset.residentialCamera||'null');return v&&!v.moving&&Math.hypot(v.target[0]-(seat.position.x+host.position.x)/2,v.target[2]-(seat.position.z+host.position.z)/2)<.18;},{seat,host},15000);}catch(e){console.error('Company camera mismatch',room,seat.position,host.position,await canvas.evaluate(el=>el.dataset.residentialCamera));await page.screenshot({path:join(out,contact+'-camera-failure-'+room+'.jpg'),type:'jpeg',quality:81});throw e;}
      const view=await canvas.evaluate(el=>JSON.parse(el.dataset.residentialCamera));
      await page.screenshot({path:join(out,contact+'-visitor-'+room+'.jpg'),type:'jpeg',quality:81});
      if(room==='yard')assert.ok(view.eye[2]>plan.front+.35,'Terrace camera stays outside the house');
      const cam=new THREE.PerspectiveCamera(view.fov,view.aspect,.01,view.far);cam.position.fromArray(view.eye);cam.quaternion.fromArray(view.quaternion);cam.updateMatrixWorld(true);
      for(const s of [seat,host]){const p=new THREE.Vector3(s.position.x,.95,s.position.z).project(cam);assert.ok(Math.abs(p.x)<.88&&Math.abs(p.y)<.8,'Room guest visible in frame: '+p.toArray());}
      await page.locator('[data-social-finish]').click();await until('visitor leaves '+room,()=>JSON.parse(document.querySelector('#game-canvas').dataset.yardQA||'{}').actors?.vlad?.pose==='idle');
    }

    const repeat=[];
    if(peer){
      assert.ok(packets.some(p=>p.type==='snapshot'&&p.state.world.places.vlad===place&&p.state.world.places.alina==='home'));
      for(let i=0;i<3;i++){
        await go(RESIDENTIAL_EXIT,'district');
        const street=await report();
        await go(gate,place);
        const inside=await report();repeat.push([street,inside]);
      }
      const resourceCounts=(row)=>row.map(r=>[r.geometries,r.textures]);
      assert.deepEqual(resourceCounts(repeat[2]),resourceCounts(repeat[1]),'same-resource round trip once shaders and models are warm');
    }
    await go(RESIDENTIAL_EXIT,'district');
    const after=await report();
    assert.equal(after.place,'district');
    checks.push({contact,entered:place,returned:'district',before,after,repeat});
    console.log('Checked',contact,place,after.geometries,after.textures);
  }catch(error){
    if(page){
      await page.screenshot({path:join(out,contact+'-failure.jpg')}).catch(()=>{});
      console.error(await page.evaluate(()=>({place:document.querySelector('#app')?.dataset.place,scene:document.querySelector('#game-canvas')?.dataset.resourceReport,
        packets:window.__resPackets?.filter(p=>!['snapshot','time_status','clock_sync'].includes(p.type)).slice(-10)})).catch(()=>null));
    }
    throw error;
  }finally{peer?.close();await pairPage?.close();await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}

try{
  for(const [n,contact] of choices.entries())await run(contact,n);
  assert.deepEqual(errors,[]);
}finally{
  writeFileSync(join(out,'report.json'),JSON.stringify({metrics,errors,checks},null,2));
  await browser.close();
}
