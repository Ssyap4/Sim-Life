import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import WebSocket from 'ws';
import {approachFor,stationById} from '../src/shared/locations.ts';
import {initialState} from '../src/shared/protocol.ts';
import {SEA_PLACE,seaAction,seaPair,seaPrice,seaStation} from '../src/shared/seaBreeze.ts';
import {seaTrip,seaRent} from '../server/seaBreeze.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';

const {chromium}=await import(process.env.SEA_PLAYWRIGHT??'playwright');
const out=resolve(process.env.SEA_CAPTURE_DIR??'/tmp/simourhome-sea');
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({
  headless:true,executablePath:process.env.SEA_CHROMIUM,
  args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--no-sandbox','--disable-renderer-backgrounding'],
});
const mode=process.env.SEA_QA_MODE??'all',selected=process.env.SEA_QA_SELECT?.split(',');
const roles=['vlad','alina'];
const errors=[],checks=[],metrics={};
async function scene(station,body,{minute=745,pair=false,home=false,width=390,height=844,scale=.48}={}){
  const dir=mkdtempSync(join(tmpdir(),'sea-breeze-qa-'));
  let page,server,peer;
  try{
    let s=initialState();
    s.money=100_000;s.autonomy={vlad:'off',alina:'off'};s.clock.day=2;s.clock.minute=minute;
    for(const role of roles){
      s.characters[role].energy=100;s.characters[role].mood=100;s.education.characters[role].xp.fitness=800;
    }
    if(!home){
      const trip=seaTrip(s,'vlad',true,false);assert.ok(trip.ok);s=trip.state;
      const rent=seaRent(s,'vlad',{days:1,previousUntil:0},true);assert.ok(rent.ok);s=rent.state;
    }
    if(station||home)for(const role of roles)Object.assign(s.characters[role],approachFor(stationById(home?'home':SEA_PLACE,home?'family-car':station),role));
    openServerFiles(dir).save(s);
    server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve(process.env.SEA_DIST_DIR??'dist'),testNoCodes:true,
      requireSoloArrival:true,requirePairArrival:true,taskTimeScale:scale,
      lifeClock:{now:()=>0,tickMs:600000},autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
    page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&/Shader Error|GL_INVALID_OPERATION|THREE.WebGLProgram|Не загрузилась модель Морского бриза/i.test(m.text()))errors.push(m.text());});
    await page.addInitScript(()=>{const Native=window.WebSocket;window.__seaPackets=[];window.WebSocket=class extends Native{
      constructor(...args){super(...args);if(!this.url.includes('/sync'))return;window.__seaSocket=this;
        this.addEventListener('message',e=>{try{window.__seaPackets.push(JSON.parse(e.data));}catch{}});}
    };});
    await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1&perfQA=1',{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>!!document.querySelector('.enter-button')&&!document.querySelector('.enter-button').disabled,undefined,{timeout:60000});
    await page.locator('[data-role=vlad]').first().tap();await page.locator('.enter-button').tap();
    await page.locator('#auth').waitFor({state:'hidden',timeout:45000});
    if(!home)await page.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.seaQA||'{}').assets===6,undefined,{timeout:60000});
    const peerPackets=[];
    if(pair){
      peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
      peer.on('message',raw=>{
        const packet=JSON.parse(String(raw));peerPackets.push(packet);
        if(packet.type==='task_started'&&packet.role==='alina'&&packet.arrivalGroup!==undefined){
          const route=packet.home?.route, path=route?[route.from,...route.path]:[];
          const length=path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);
          const socket=peer;
          setTimeout(()=>{
            if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify({type:'pair_arrival',taskId:packet.taskId,group:packet.arrivalGroup}));
          },Math.ceil(length/1.8*1000)+400).unref();
        }
      });
      await once(peer,'open');peer.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));
    }
    const send=(command)=>page.evaluate(command=>window.__seaSocket.send(JSON.stringify(command)),command);
    const canvas=page.locator('#game-canvas');
    async function view(viewName){
      await canvas.evaluate((el,name)=>{delete el.dataset.seaViewSettled;el.dataset.seaView=name;},viewName);
      await page.waitForFunction(name=>{
        const canvas=document.querySelector('#game-canvas');
        return canvas.dataset.seaViewSettled===name&&JSON.parse(canvas.dataset.cameraPose||'{}').moving===false;
      },viewName,{timeout:35000});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    }
    async function shot(name){
      await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:90});
      metrics[name]=await canvas.evaluate(el=>{
        const r=JSON.parse(el.dataset.resourceReport||'{}'),sea=JSON.parse(el.dataset.seaQA||'{}');
        const {place,calls,triangles,geometries,textures,buffer,cpuFrameMs,renderAndChecksMs}=r;
        return {place,calls,triangles,geometries,textures,buffer,cpuFrameMs,renderAndChecksMs,sea,camera:JSON.parse(el.dataset.cameraPose||'{}')};
      });
    }
    async function start(action,{progress=.36,pose,focus=true,underwater=false,drink=false,still=false}={}){
      const pairAction=seaPair(action), expected=pairAction?.[0]??action;
      if(pairAction){
        await send({type:'social_propose',action});
        let offer, deadline=Date.now()+14000;
        while(!offer&&Date.now()<deadline){
          offer=peerPackets.findLast(p=>p.type==='social_pending'&&p.offer?.action===action)?.offer;
          if(!offer)await delay(60);
        }
        assert.ok(offer,'pair invitation');
        peer.send(JSON.stringify({type:'social_reply',inviteId:offer.id,choice:0}));
      }else await send({type:'local_activity',station,action,confirmedPrice:seaPrice(action,false)});
      await page.waitForFunction(action=>window.__seaPackets.some(p=>p.type==='task_started'&&p.role==='vlad'&&p.command?.action===action),action,{timeout:24000});
      const task=await page.evaluate(action=>window.__seaPackets.findLast(p=>p.type==='task_started'&&p.role==='vlad'&&p.command?.action===action),action);
      console.log('Started',action,task.taskId);
      await page.waitForFunction(id=>window.__seaPackets.some(p=>p.type==='task_active'&&p.taskId===id&&p.role==='vlad'),task.taskId,{timeout:50000});
      if(focus)await page.locator('[data-focus-shared]').first().click({timeout:15000});
      if(drink)await page.waitForFunction(()=>{const data=JSON.parse(document.querySelector('#game-canvas').dataset.seaQA||'{}');return data.drinks?.vlad?.visible&&data.drinks.vlad.sip>.35;},undefined,{timeout:32000});
      else if(still)await delay(1600);
      else await page.waitForFunction(([expected,progress,pose,underwater])=>{
        const data=JSON.parse(document.querySelector('#game-canvas').dataset.seaQA||'{}'),row=data.frames?.vlad;
        return row?.action===expected&&row.frame.progress>=progress&&(!pose||row.frame.pose===pose)&&(!underwater||data.underwater);
      },[expected,progress,pose??null,underwater],{timeout:Math.max(32000,Math.ceil(task.durationMs*(progress??.3)+12000))});
      return async()=>{
        const n=task.taskId;
        await page.waitForFunction(n=>window.__seaPackets.some(p=>p.type==='task_ended'&&p.taskId===n&&p.role==='vlad'),n,{timeout:80000});
        const end=await page.evaluate(n=>window.__seaPackets.findLast(p=>p.type==='task_ended'&&p.taskId===n&&p.role==='vlad'),n);
        if(expected==='seaVolley'){assert.match(end.message,/\d : \d/);const points=end.message.match(/(\d) : (\d)/);assert.equal(Number(points[1])+Number(points[2]),5);}
        assert.equal(end.outcome,'completed',end.message);
        checks.push(action);
      };
    }
    console.log('Sea QA',station??'view',minute,width,pair?'pair':'solo');
    await body({page,view,shot,start,send});
  }catch(error){
    if(page){
      console.error(await page.evaluate(()=>({packets:window.__seaPackets?.filter(m=>!['snapshot','time_status','clock_sync'].includes(m.type)).slice(-8),
        sea:document.querySelector('#game-canvas')?.dataset.seaQA,camera:document.querySelector('#game-canvas')?.dataset.cameraPose})).catch(()=>null));
      await page.screenshot({path:join(out,'last-failure.jpg')}).catch(()=>{});
    }
    throw error;
  }finally{peer?.close();await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}

function targets(name){return !selected||selected.includes(name);}
try{
  if(mode==='scenes'||mode==='all'){
    if(!selected||selected.some(v=>!['sunset','night','menu'].includes(v)))await scene(undefined,async({view,shot})=>{
      for(const [name,frame] of [
        ['01-overview','overview'],['02-coast','coast'],['02b-water-detail','waves'],['03-beach','sun'],['04-cottage-exterior','exterior'],
        ['03b-beach-guests','walk'],['03c-pets','pets'],['05-cottage-interior','cottage'],['05b-cottage-kitchen','kitchen'],['05c-cottage-bath','bath'],['05d-cottage-terrace','terrace'],['10-cliff','cliff'],['13-bar','bar'],
      ])if(targets(frame)){await view(frame);await shot(name);}
    });
    if(targets('roof'))await scene(undefined,async({page,view,shot})=>{await view('exterior');await page.locator('#rental-roof').click();assert.equal(await page.locator('#rental-roof').getAttribute('aria-pressed'),'true');await shot('roof-hidden');await page.locator('#rental-roof').click();assert.equal(await page.locator('#rental-roof').getAttribute('aria-pressed'),'false');});
    if(targets('sunset'))await scene(undefined,async({view,shot})=>{await view('sunset');await shot('14-sunset');},{minute:1140});
    if(targets('night'))await scene(undefined,async({view,shot})=>{await view('coast');await shot('15-night');},{minute:1310});
    if(targets('menu'))for(const [width,height] of [[320,568],[390,844]]){
      await scene(undefined,async({page,send,shot})=>{
        await send({type:'approach',place:'home',station:'family-car'});
        await page.locator('[data-car-page=sea-breeze]').tap({timeout:28000});
        assert.equal(await page.locator('[data-sea-trip]').count(),4);
        const overflow=await page.locator('[data-station=family-car]').first().evaluate(el=>el.scrollWidth-el.clientWidth);
        assert.ok(overflow<3);
        await shot('menu-'+width);
      },{width,height,home:true});
    }
  }
  if(mode==='actions'||mode==='all')for(const [action,name,opts] of [
    ['seaTogetherSwim','06-swimming',{progress:.36,pose:'breast'}],
    ['seaSun','07-sunbathing',{progress:.37,pose:'sun',focus:false}],
    ['seaSleep','05e-cottage-sleep',{still:true,focus:false}],
    ['seaTurn','07b-turn',{progress:.64,pose:'turn',focus:false}],
    ['seaSurfLesson','08b-instructor',{progress:.53}],
    ['seaSurf','08-surfing',{progress:.52,manual:true}],
    ['seaTogetherSki','09-jet-ski',{progress:.21,pose:'driver',manual:true}],
    ['seaSki','09b-ski-solo',{progress:.21,pose:'driver',manual:true}],
    ['seaJumpTuck','10b-cliff-jump',{progress:.486,pose:'jump'}],
    ['seaJumpDive','10c-cliff-dive',{progress:.486,pose:'jump'}],
    ['seaJumpFlip','10d-cliff-flip',{progress:.486,pose:'jump'}],
    ['seaDive','11-underwater',{progress:.42,pose:'dive',underwater:true}],
    ['seaTogetherDive','11b-underwater-pair',{progress:.52,pose:'dive',underwater:true}],
    ['seaTogetherYacht','12-yacht',{progress:.25,pose:'yacht',yachtSequence:true}],
    ['seaTogetherYachtLong','12b-yacht-cove',{progress:.55,pose:'breast'}],
    ['seaTogetherYachtSunset','12c-yacht-drinks',{progress:.42,pose:'yachtDrink'}],
    ['seaCoffee','16-cottage-coffee',{drink:true,freeRest:true,focus:true}],
    ['seaBarMocktail','17-bar-mocktail',{drink:true}],
    ['seaTogetherVolley','18-volleyball',{progress:.08,pose:'volley',volley:true}],
    ['seaTogetherCastle','19-sandcastle',{progress:.8,pose:'kneel'}],
  ]){
    if(!targets(action))continue;
    const pair=seaPair(action),d=seaAction(pair?.[0]??action);
    await scene(seaStation(d.facility),async({view,shot,start,page})=>{
      await view(['seaSun','seaProne','seaTurn'].includes(action)?'sunSeat':d.facility);
      const phases=[{name:'seated',pose:'yacht',from:.22,to:.36},{name:'rise',pose:'yachtView',from:.385,to:.405},{name:'standing',pose:'yachtView',from:.415,to:.465},{name:'sit',pose:'yachtView',from:.478,to:.50},{name:'drink',pose:'yachtDrink',from:.56,to:.78}];
      if(opts.yachtSequence)await page.locator('#game-canvas').evaluate((el,p)=>{el.dataset.seaCapturePhases=JSON.stringify(p);el.dataset.seaCaptured='{}';},phases);
      const finish=await start(action,opts);
      if(opts.yachtSequence){
        await page.waitForFunction(n=>Object.keys(JSON.parse(document.querySelector('#game-canvas').dataset.seaCaptured||'{}')).length===n,phases.length,{timeout:85000});
        const captures=await page.locator('#game-canvas').evaluate(el=>{const out=JSON.parse(el.dataset.seaCaptured||'{}');delete el.dataset.seaCapturePhases;delete el.dataset.seaCaptured;return out;});
        for(const phase of phases){
          const c=captures[phase.name],f=c.sea.frames.vlad.frame;
          assert.equal(f.pose,phase.pose);assert.ok(f.progress>=phase.from&&f.progress<=phase.to);
          if(phase.name==='standing')assert.ok(f.seatBlend<.05);
          if(phase.name==='rise'||phase.name==='sit')assert.ok(f.seatBlend>0&&f.seatBlend<1);
          if(phase.name==='drink')assert.ok(c.sea.drinks.vlad.visible&&c.sea.drinks.alina.visible);
          const file=name+'-'+phase.name;writeFileSync(join(out,file+'.jpg'),Buffer.from(c.image.split(',')[1],'base64'));metrics[file]={sea:c.sea,camera:c.camera};
        }
      }else if(opts.volley){
        await page.waitForFunction(()=>{const data=JSON.parse(document.querySelector('#game-canvas').dataset.seaQA||'{}');return Object.values(data.frames??{}).some(s=>s.frame.volley?.ball&&s.frame.volley.kind==='serve'&&s.frame.volley.hit>.5);},undefined,{timeout:16000});
        await shot(name+'-serve');
        await page.waitForFunction(()=>{const data=JSON.parse(document.querySelector('#game-canvas').dataset.seaQA||'{}');return Object.values(data.frames??{}).some(s=>s.frame.volley?.kind==='spike'&&s.frame.volley.hit>.6);},undefined,{timeout:18000});
        await shot(name+'-spike');
        await page.waitForFunction(()=>{const s=JSON.parse(document.querySelector('#game-canvas').dataset.seaQA||'{}').frames?.vlad?.frame?.volley?.score;return s&&s.vlad+s.alina>=2;},undefined,{timeout:25000});
        await shot(name+'-score');
      }else if(opts.manual){
        const button=page.locator('[data-sea-move=left]');await button.waitFor({state:'visible'});await button.click({timeout:8000});
        await page.waitForFunction(()=>window.__seaPackets.some(p=>p.type==='sea_control_state'&&p.role==='vlad'&&p.controls.some(c=>c.move==='left')),undefined,{timeout:5000});
        await shot(name+'-manual');
      }else await shot(name);
      if(opts.freeRest){
        await page.locator('[data-rest-drink-order]').waitFor({state:'visible'});
        await page.waitForFunction(()=>!document.querySelector('[data-rest-drink-order]').disabled,undefined,{timeout:70000});
        assert.ok(await page.locator('[data-social-finish]').isVisible());
        await shot(name+'-rest');
        await page.locator('[data-rest-drink-choice]').selectOption('water');
        await page.locator('[data-rest-drink-order]').click();
        await page.waitForFunction(()=>window.__seaPackets.some(p=>p.type==='resort_rest_drink'&&p.role==='vlad'&&p.remainingMs>0),undefined,{timeout:5000});
        await page.locator('[data-social-finish]').click();
      }
      await finish();
    },{pair:!!pair,scale:opts.yachtSequence?1.35:d.mode==='jump'||opts.manual||opts.volley?1:.48});
  }
  assert.deepEqual(errors,[]);
}finally{
  writeFileSync(join(out,'report.json'),JSON.stringify({metrics,errors,checks},null,2));
  await browser.close();
}
