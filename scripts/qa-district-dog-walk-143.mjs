import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { initialState } from '../src/shared/protocol.ts';
import { DOG_LEASHES } from '../src/shared/petShop.ts';
import { DOG_WALK_ROUTES, dogWalkDuration } from '../src/shared/districtDogWalk.ts';
import { approachFor, stationById } from '../src/shared/locations.ts';
import { HOME_GATE_APPROACH } from '../src/shared/district.ts';
import { openServerFiles } from '../server/storage.ts';
import { startServer } from '../server/server.ts';
import { advanceDistrictDogWalk, startDistrictDogWalk } from '../server/districtDogWalk.ts';

const {chromium}=await import(process.env.DOG_WALK_PLAYWRIGHT??'playwright');
const output=process.env.DOG_WALK_CAPTURES??join(tmpdir(),'simourhome-dog143');
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.DOG_WALK_CHROMIUM,headless:true,
  args:['--no-sandbox','--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[];
const records={};
const base=()=>{
  const state=initialState();
  state.autonomy={vlad:'off',alina:'off'};
  state.money=100000;
  state.clock={day:95,minute:630};
  return state;
};
const giveLeashes=state=>state.world.dogWalkInventory={owned:DOG_LEASHES.map(p=>p.id),selected:{vlad:'flexi-new-classic',alina:'hunter-premium'}};
const screenshot=async (page,name)=>{
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  records[name]=await page.locator('#game-canvas').evaluate(e=>{
    const f=JSON.parse(e.dataset.districtDogQA??'null');
    return f;
  }).catch(()=>null);
  await page.screenshot({path:join(output,name+'.jpg'),type:'jpeg',quality:92,timeout:14000});
  console.log('CAPTURE',name);
};
const send=(page,packet)=>page.evaluate(value=>window.__dogSocket.send(JSON.stringify(value)),packet);
const waitState=(page,fn,value)=>page.waitForFunction(fn,value,{timeout:28000});
const pose=(page,phase,range=[0,Infinity])=>page.waitForFunction(({phase,range})=>{
  const data=JSON.parse(document.querySelector('#game-canvas').dataset.districtDogQA||'null');
  return data?.phase===phase&&data.time>=range[0]&&data.time<=range[1];
},{phase,range},{timeout:190000});
async function withGame(seed,run){
  const dir=mkdtempSync(join(tmpdir(),'dog143-browser-'));
  const files=openServerFiles(dir);
  const pages=[];
  let server;
  try{
    files.save(seed);
    server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,
      requireSoloArrival:true,lifeClock:{now:()=>0,tickMs:600000},
      autonomyTiming:{idleMs:99999999,careCooldownMs:99999999,leisureCooldownMs:99999999}});
    const joinAs=async (role,width=390,height=844)=>{
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
      pages.push(page);
      page.on('pageerror',error=>errors.push(String(error)));
      await page.addInitScript(()=>{
        const Native=window.WebSocket;
        window.__dogPackets=[];
        window.__dogTransitions=[];
        window.WebSocket=class extends Native{
          constructor(...args){
            super(...args);
            if(!this.url.includes('/sync'))return;
            window.__dogSocket=this;
            this.addEventListener('message',event=>{
              const p=JSON.parse(event.data);
              if(p.state){
                window.__dogState=p.state;
                const w=p.state.world.districtDogWalk;
                if(w){
                  let t=w.elapsed,i=0;
                  while(i<w.legs.length-1&&t>=w.legs[i].ms)t-=w.legs[i++].ms;
                  const phase=w.legs[i].phase;
                  const prior=window.__dogTransitions.at(-1);
                  if(prior?.id!==w.id||prior?.index!==i||prior?.returning!==w.returning){
                    window.__dogTransitions.push({id:w.id,index:i,phase,stops:w.completedStops,returning:w.returning,elapsed:w.elapsed});
                  }
                }
              }
              window.__dogPackets.push(p.type==='snapshot'?p.type:p);
            });
          }
        };
      });
      await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&shopDetailQA=1',{waitUntil:'domcontentloaded'});
      await page.locator('.enter-button:enabled').waitFor({timeout:50000});
      await page.locator('[data-role='+role+']').first().evaluate(e=>e.click());
      await page.locator('.enter-button').evaluate(e=>e.click());
      await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
      await page.locator('#game-canvas').waitFor();
      return page;
    };
    await run(joinAs,files);
  }finally{
    await Promise.all(pages.map(page=>page.close()));
    await server?.close();
    rmSync(dir,{recursive:true,force:true});
  }
}

async function shop(){
  const state=base();
  state.world.places.vlad='petshop';
  Object.assign(state.characters.vlad,approachFor(stationById('petshop','pet-furniture'),'vlad'));
  await withGame(state,async joinAs=>{
    const page=await joinAs('vlad',320,568);
    const budget=await page.evaluate(()=>window.__dogState.money);
    await page.locator('#game-canvas').evaluate(e=>e.dataset.shopDetailView='leashes');
    await send(page,{type:'walk',place:'petshop',x:2.6,z:3.3});
    await page.waitForTimeout(600);
    await screenshot(page,'shop-models-320');
    await send(page,{type:'approach',place:'petshop',station:'pet-furniture'});
    const panel=page.locator('#location-panel[data-station=pet-furniture]:not([hidden])');
    await panel.waitFor();
    await panel.getByText('Поводки',{exact:true}).scrollIntoViewIfNeeded();
    await screenshot(page,'shop-catalog-320');
    for(const product of DOG_LEASHES)await panel.locator('[data-dog-leash-product='+product.id+']').getByRole('button').tap();
    await panel.getByRole('button',{name:/К кассе/}).tap();
    const checkout=page.locator('#location-panel[data-station=pet-cash]:not([hidden])');
    await checkout.waitFor({timeout:25000});
    await checkout.getByRole('button',{name:'Перейти к оплате'}).tap();
    await checkout.getByRole('button',{name:'Подтвердить оплату'}).tap();
    await waitState(page,()=>window.__dogState?.world.dogWalkInventory?.owned.length===3);
    assert.equal(await page.evaluate(()=>window.__dogState.money),budget-4470);
    await screenshot(page,'shop-receipt-320');
  });
}

async function full(){
  const state=base();
  giveLeashes(state);
  state.world.places.alina='district';
  Object.assign(state.characters.alina,{x:HOME_GATE_APPROACH.x+4,z:HOME_GATE_APPROACH.z+25});
  await withGame(state,async (joinAs,files)=>{
    const page=await joinAs('vlad');
    const peer=await joinAs('alina');
    for(const client of [page,peer]){
      await client.locator('#game-canvas').evaluate(e=>e.dataset.districtDogView='close');
    }
    await page.locator('#pets-btn').first().evaluate(e=>e.click());
    await page.locator('.pet-tab').filter({hasText:'Верделл'}).tap();
    await page.locator('[data-dog-leash-choice]').selectOption('trixie-classic');
    await waitState(page,()=>window.__dogState?.world.dogWalkInventory?.selected.vlad==='trixie-classic');
    await page.locator('[data-district-dog-start]').scrollIntoViewIfNeeded();
    await screenshot(page,'owned-leash');
    await page.locator('[data-district-dog-start]').tap();
    await waitState(page,()=>!!window.__dogState?.world.districtDogWalk);
    await page.locator('[data-district-dog-task]').waitFor();
    await page.locator('.notice-close').evaluateAll(nodes=>nodes.forEach(node=>node.click()));
    const plan=await page.evaluate(()=>window.__dogState.world.districtDogWalk);
    const chosen=plan.route,planned=dogWalkDuration(plan);
    assert.ok(planned>=120000&&planned<=180000,'planned active walking time');
    const started=Date.now();
    // Two software-rendered clients can spend longer than a short phase on
    // a screenshot. Do not serialize short-phase waits with screenshot IO.
    await pose(page,'walk');
    await screenshot(page,'vlad-walking-'+chosen);
    await page.locator('#game-canvas').evaluate(e=>delete e.dataset.districtDogView);
    await page.locator('#camera-follow').evaluate(e=>{if(e.getAttribute('aria-pressed')==='true')e.click();e.click();});
    await page.waitForTimeout(700);
    await screenshot(page,'vlad-follow-gameplay');
    await screenshot(peer,'second-client');
    for(const client of [page,peer]){
      await client.waitForFunction(()=>window.__dogState?.world.places.vlad==='home'&&!window.__dogState.world.districtDogWalk,undefined,{timeout:260000});
      const trace=await client.evaluate(id=>window.__dogTransitions.filter(t=>t.id===id),plan.id);
      records[client===page?'full-owner-transitions':'full-peer-transitions']=trace;
      for(const phase of ['notice','sniff','mark','scratch','resume']){
        assert.equal(trace.filter(t=>t.phase===phase).length,3,phase+' must occur three times');
      }
      assert.equal(trace.at(-1)?.phase,'unclip');
      assert.equal(trace.at(-1)?.stops,3);
    }
    assert.equal(files.load().world.dogWalker,null);
    assert.ok(Date.now()-started>=planned-12000);
    console.log('FULL WALK',chosen,'planned',Math.round(planned/1000)+'s','observed',Math.round((Date.now()-started)/1000)+'s');
  });
}
async function recordScene(page,name,run){
  if(process.env.DOG_WALK_RECORD!=='1')return run();
  const folder=mkdtempSync(join(tmpdir(),'dog143-motion-'));
  const session=await page.context().newCDPSession(page);
  const frames=[];
  session.on('Page.screencastFrame',event=>{
    void session.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
    const stamp=event.metadata.timestamp;
    if(stamp===undefined)return;
    const file=frames.length+'.jpg';
    writeFileSync(join(folder,file),Buffer.from(event.data,'base64'));
    frames.push({file,stamp});
  });
  await session.send('Page.startScreencast',{format:'jpeg',quality:84,everyNthFrame:1,maxWidth:390,maxHeight:844});
  try{await run();}
  finally{
    await session.send('Page.stopScreencast');
    await session.detach();
    try{
      assert.ok(frames.length>4,name+' needs live browser frames');
      const list=frames.map((frame,i)=>"file '"+frame.file+"'\nduration "+
        Math.max(.034,((frames[i+1]?.stamp??frame.stamp+.1)-frame.stamp)).toFixed(4)).join('\n');
      writeFileSync(join(folder,'frames.txt'),list+"\nfile '"+frames.at(-1).file+"'\n");
      const video=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','1',
        '-i','frames.txt','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-r','24','-an','-c:v','libx264','-preset','fast',
        '-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',resolve(output,name+'.mp4')],{cwd:folder,encoding:'utf8'});
      assert.equal(video.status,0,video.stderr);
    }finally{rmSync(folder,{recursive:true,force:true});}
  }
}

async function phaseStill(page,name,phase,range=[0,Infinity]){
  await page.waitForFunction(({phase,range})=>{
    const f=JSON.parse(document.querySelector('#game-canvas').dataset.districtDogQA||'null');
    if(f?.phase!==phase||f.time<range[0]||f.time>range[1])return false;
    window.__dogSocket.send(JSON.stringify({type:'pause_toggle'}));
    return true;
  },{phase,range},{timeout:190000});
  await page.waitForFunction(()=>window.__dogPackets.filter(p=>p.type==='time_status').at(-1)?.status.paused===true);
  try{
    assert.equal(await page.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.districtDogQA||'null')?.phase),phase,name+' must show expected phase');
    // Keep the genuine pause active, but hide its modal only in the isolated
    // QA browser so it cannot obscure the rendered pose. Never hide scenery.
    const style=await page.addStyleTag({content:'#pause-sheet{display:none!important} .thought-dock{visibility:hidden!important}'});
    const canvas=page.locator('#game-canvas');
    try{
      await page.locator('.notice-close').evaluateAll(nodes=>nodes.forEach(node=>node.click()));
      const angles=phase==='mark'||phase==='scratch'?[0,Math.PI/2,Math.PI,-Math.PI/2]:[0,Math.PI/2,Math.PI];
      for(const [index,angle] of angles.entries()){
        await canvas.evaluate((e,a)=>{e.dataset.districtDogAngle=String(a);},angle);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        assert.equal(await canvas.evaluate(e=>JSON.parse(e.dataset.districtDogQA||'null')?.phase),phase);
        await screenshot(page,name+(index?'-angle-'+index:''));
      }
    }finally{
      await canvas.evaluate(e=>delete e.dataset.districtDogAngle);
      await style.evaluate(e=>e.remove());
    }
  }finally{
    await send(page,{type:'pause_toggle'});
    await page.waitForFunction(()=>window.__dogPackets.filter(p=>p.type==='time_status').at(-1)?.status.paused===false);
  }
}

async function happyReview(){
  const s=base();
  giveLeashes(s);
  const walk=startDistrictDogWalk(s,'vlad',()=>0);
  assert.ok(typeof walk!=='string');
  await withGame(s,async joinAs=>{
    const page=await joinAs('vlad');
    await page.locator('#game-canvas').evaluate(e=>e.dataset.districtDogView='close');
    await page.locator('.notice-close').evaluateAll(nodes=>nodes.forEach(node=>node.click()));
    await recordScene(page,'verdell-ready-to-walk',async()=>{
      await phaseStill(page,'joy-verdell','clip',[650,1900]);
      await phaseStill(page,'exit-after-joy','exit',[1000,6800]);
    });
  });
}

async function stopReview(){
  const s=base();
  giveLeashes(s);
  const walk=startDistrictDogWalk(s,'vlad',()=>0);
  assert.ok(typeof walk!=='string');
  const stop=walk.legs.findIndex(leg=>leg.phase==='notice');
  const at=walk.legs.slice(0,stop).reduce((sum,leg)=>sum+leg.ms,0);
  advanceDistrictDogWalk(s,at-7500);
  await withGame(s,async joinAs=>{
    const page=await joinAs('vlad');
    const canvas=page.locator('#game-canvas');
    await canvas.evaluate(e=>e.dataset.districtDogView='close');
    await recordScene(page,'verdell-sniff-mark-scratch',async()=>{
      await phaseStill(page,'notice-grass','notice',[180,1050]);
      await phaseStill(page,'sniff-grass','sniff',[450,1900]);
      await canvas.evaluate(e=>e.dataset.districtDogView='paw');
      await phaseStill(page,'mark-paw-contact','mark',[1450,3000]);
      await phaseStill(page,'scratch-paw-contact','scratch',[720,1900]);
      await canvas.evaluate(e=>e.dataset.districtDogView='close');
      await phaseStill(page,'regroup-with-vlad','resume',[0,800]);
      await phaseStill(page,'walk-after-stop','walk',[350,4200]);
    });
  });
}

async function routes(){
  for(const [index,route] of DOG_WALK_ROUTES.entries()){
    const s=base();
    giveLeashes(s);
    let draws=0;
    const walk=startDistrictDogWalk(s,'alina',()=>draws++===0?.8:(index+.15)/3);
    assert.ok(typeof walk!=='string'&&walk.route===route,String(walk));
    const first=walk.legs.findIndex(leg=>leg.place==='district');
    const t=walk.legs.slice(0,first).reduce((sum,leg)=>sum+leg.ms,0);
    advanceDistrictDogWalk(s,t+6900);
    await withGame(s,async joinAs=>{
      const page=await joinAs('alina',route==='green'?320:390,route==='green'?568:844);
      await page.locator('#game-canvas').evaluate(e=>e.dataset.districtDogView='close');
      await pose(page,'walk');
      await screenshot(page,'alina-route-'+route);
      if(route==='neighbors'){
        for(let i=1;i<=3;i++){
          await page.waitForTimeout(170);
          await screenshot(page,'alina-gait-'+i);
        }
      }
      await page.locator('[data-district-dog-return]').tap();
      await waitState(page,()=>window.__dogState?.world.districtDogWalk?.returning===true);
      await phaseStill(page,'alina-unclip-'+route,'unclip',[400,1800]);
      await page.waitForFunction(()=>window.__dogState?.world.places.alina==='home'&&!window.__dogState.world.districtDogWalk,undefined,{timeout:28000});
      console.log('ROUTE',route,dogWalkDuration(walk));
    });
  }
}
try{
  const args=process.argv.slice(2);
  if(!args.length||args.includes('shop'))await shop();
  if(!args.length||args.includes('full'))await full();
  if(!args.length||args.includes('routes'))await routes();
  if(!args.length||args.includes('stop'))await stopReview();
  if(!args.length||args.includes('happy'))await happyReview();
  assert.deepEqual(errors,[]);
}finally{
  writeFileSync(join(output,'browser-observations.json'),JSON.stringify(records,null,2));
  await browser.close();
}
