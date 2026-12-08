import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {spawn} from '../src/shared/locations.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {applyPub,pubResidentSeat} from '../src/shared/pubService129.ts';
import {PUB_BEERS,PUB_FOOD} from '../src/shared/pub129.ts';
import {districtArrival} from '../src/shared/district.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-pub-129';mkdirSync(out,{recursive:true});
for(const scenario of ['pub','district','pub-service','pub-party']){
 const place=scenario.startsWith('pub-')?'pub':scenario;
 const dir=mkdtempSync(join(tmpdir(),'pub129-'));let server,browser;const errors=[];
 try{
  let s=initialState();s.clock.minute=1140;s.autonomy={vlad:'off',alina:'off'};s.money=100000;
  s.world.places.vlad=place;Object.assign(s.characters.vlad,place==='pub'?spawn(place,'vlad'):districtArrival('pub','vlad'),{pose:'idle'});
  if(scenario==='pub-service'){Object.assign(s.characters.vlad,pubResidentSeat('pub-company-left','vlad').approach);for(const command of [{type:'pub_sit',table:'pub-company-left'},{type:'pub_order',item:'stout',confirmedPrice:PUB_BEERS.stout.price},{type:'pub_order',item:'burger',confirmedPrice:PUB_FOOD.burger.price}]){const r=applyPub(s,'vlad',{...command,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;}s.clock=clockAt(gameMinutes(s.clock)+7);}
  if(scenario==='pub-party'){
   for(const role of ['vlad','alina']){s.world.places[role]='pub';Object.assign(s.characters[role],pubResidentSeat('pub-company-left',role).approach,{pose:'idle'});const r=applyPub(s,role,{type:'pub_sit',table:'pub-company-left',sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;}
   for(const [role,id] of [['vlad','kuzya'],['alina','alisa'],['vlad','vityok'],['alina','sonya']]){const r=applyPub(s,role,{type:'pub_invite',contact:id,sequence:s.world.sequence[role]});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;}
   s.clock=clockAt(Math.max(...s.pub.guests.map(g=>g.arriveAt))+2);
  }
  s.contactInbox.lastAt.vlad=gameMinutes(s.clock);
  openServerFiles(dir).save(s);
  server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:350}});
  browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
  await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=vlad]').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
  const dismiss=async()=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}};
  if(scenario==='pub-service'){await p.locator('#game-canvas').evaluate(e=>e.dataset.wallView='pub-company');await p.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.pubWaiterQA??'null');return q?.ready&&q?.tray;},undefined,{timeout:45000});await dismiss();await p.screenshot({path:join(out,'pub-serving.jpg'),type:'jpeg',quality:92});await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.pubWaiterQA??'null')?.tableServings===2,undefined,{timeout:45000});await dismiss();await p.screenshot({path:join(out,'pub-table-served.jpg'),type:'jpeg',quality:92});}
  if(scenario==='pub-party'){await p.locator('#game-canvas').evaluate(e=>e.dataset.wallView='pub-company');await p.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#game-canvas').dataset.guestQA??'[]');return q.length===4&&q.every(g=>g.loaded&&g.visible&&g.seated>.99&&g.hip?.every(Number.isFinite));},undefined,{timeout:90000});await dismiss();await p.screenshot({path:join(out,'pub-party-six.jpg'),type:'jpeg',quality:92});}
  for(const view of ['pub-service','pub-party'].includes(scenario)?[]:place==='pub'?['pub-overview','pub-bar','pub-company']:['pub-exterior']){
   await p.locator('#game-canvas').evaluate((e,v)=>e.dataset.wallView=v,view);await p.waitForTimeout(1000);
   await dismiss();await p.screenshot({path:join(out,view+'.jpg'),type:'jpeg',quality:92});
  }
  assert.equal(openServerFiles(dir).load().world.places.vlad,place);assert.deepEqual(errors,[]);
 }finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
}
console.log('PUB_REAL_BROWSER_LAYOUT_OK');
