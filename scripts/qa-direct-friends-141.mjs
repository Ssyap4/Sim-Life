
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {homeSeat} from '../src/shared/home.ts';
import {applyGuestVisit,advanceGuestVisits} from '../src/shared/guestVisits125.ts';
import {applyPub,pubResidentSeat} from '../src/shared/pubService129.ts';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../src/shared/coffeehouseService136.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-friend-meetings-141';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[];
async function login(server,role,w=390,h=844){
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.__smsOscillators=0;const Native=window.AudioContext;const original=Native?.prototype.createOscillator;if(original)Native.prototype.createOscillator=function(...a){window.__smsOscillators++;return original.apply(this,a);};});
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').click();await p.locator('.enter-button').tap();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});return p;
}
async function clear(p){for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}}
async function shot(p,n){await clear(p);await p.screenshot({path:join(out,'direct-'+n+'.jpg'),type:'jpeg',quality:92,timeout:15000});}
async function tapModel(p,id,view){
 const canvas=p.locator('#game-canvas');await canvas.evaluate((e,v)=>e.dataset.wallView=v,view);
 await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.friendPickQA||'[]').some(v=>v.contact===id),id,{timeout:45000});
 await p.waitForTimeout(500);await clear(p);const points=await canvas.evaluate((e,id)=>JSON.parse(e.dataset.friendPickQA).filter(x=>x.contact===id).map(x=>x.screen),id);
 console.log('FRIEND_PROJECTED',id,JSON.stringify(points));
 for(const [x,y] of points){
  if(!await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id==='game-canvas',[x,y]))continue;
  await p.touchscreen.tap(x,y);
  if(await p.locator('[data-friend-world='+id+']').isVisible({timeout:1000}))return;
  const close=p.locator('#actions .close-actions');if(await close.isVisible())await close.click();
 }
 throw new Error('NPC model did not open local menu: '+id+' '+JSON.stringify(points));
}
try{
 for(const place of ['home','pub','coffeehouse']){
  const dir=mkdtempSync(join(tmpdir(),'friend-pick-'));let server,p,a;
  try{
   let s=initialState();s.clock.minute=900;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
   const role=place==='home'?'alina':'vlad',id=place==='home'?'alisa':'kuzya';
   if(place==='home'){const r=applyGuestVisit(s,role,{type:'guest_invite',contact:id});assert.ok(r.ok);s=r.state;s.clock=clockAt(s.guestVisits.items[0].arriveAt+6);advanceGuestVisits(s,[role]);Object.assign(s.characters[role],homeSeat('pergola',role).approach,{pose:'idle'});}
   else{const pub=place==='pub',table=pub?'pub-company-left':'coffeehouse-company',apply=pub?applyPub:applyCoffeehouse;s.world.places[role]=place;Object.assign(s.characters[role],(pub?pubResidentSeat(table,role):coffeehouseResidentSeat(table,role)).approach,{pose:'idle'});let result=apply(s,role,{type:place+'_sit',table,sequence:s.world.sequence[role]});assert.ok(result.ok);s=result.state;result=apply(s,role,{type:place+'_invite',contact:id,sequence:s.world.sequence[role]});assert.ok(result.ok,result.reason);s=result.state;s.clock=clockAt(s[place].guests[0].arriveAt+2);}
   for(const r of ['vlad','alina'])s.contactInbox.lastAt[r]=gameMinutes(s.clock);
   const files=openServerFiles(dir);files.save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
   p=await login(server,role,place==='coffeehouse'?320:390,place==='coffeehouse'?568:844);
   await tapModel(p,id,place==='home'?'home-pergola-mobile':place==='pub'?'pub-company':'coffeehouse-table');
   const menu=p.locator('[data-friend-world='+id+']');assert.ok(await p.locator('#phone-overlay').isHidden());assert.ok(await menu.isVisible());await shot(p,place+'-menu');
   if(place==='home'){
    assert.equal(await menu.locator('[data-personal-meeting]').count(),0);
    assert.ok(await menu.locator('[data-contact-fold=topics]').isVisible());
    const beauty=menu.locator('[data-guest-beauty=style]');await beauty.scrollIntoViewIfNeeded();assert.ok(await beauty.isEnabled());await shot(p,'home-beauty');
    await p.locator('#actions .close-actions').click();
    // Real WebAudio preview and volume setting, no old-message replay on entry.
    await p.locator('#phone-btn').tap();assert.ok(await p.locator('.phone-quick-grid [data-phone-app=contacts]').isVisible());await shot(p,'phone-home');
    await p.locator('[data-phone-search]').fill('звук');await p.locator('[data-phone-app=audio]').tap();
    const before=await p.evaluate(()=>window.__smsOscillators);await p.locator('[data-sms-sound-preview]').tap();await p.waitForFunction(n=>window.__smsOscillators>=n+2,before);await shot(p,'sms-sound');
    await p.locator('[data-phone-close]').tap();await p.waitForTimeout(900);a=await login(server,'vlad');await a.locator('#phone-btn').tap();await a.locator('.phone-quick-grid [data-phone-app=messages]').tap();
    const n=await p.evaluate(()=>window.__smsOscillators);await a.getByRole('textbox',{name:'Сообщение'}).fill('Проверка сигнала СМС');await a.getByRole('button',{name:'Отправить'}).tap();await p.waitForFunction(n=>window.__smsOscillators>=n+2,n,{timeout:15000});
    await p.locator('#phone-btn').tap();await p.locator('[data-phone-search]').fill('звук');await p.locator('[data-phone-app=audio]').tap();await p.locator('[data-sms-sound-toggle]').tap();assert.equal(await p.locator('[data-sms-sound-preview]').isDisabled(),true);
    assert.equal(await p.evaluate(()=>localStorage.getItem('simlife.message-volume.v1')),'0');await p.waitForTimeout(900);const muted=await p.evaluate(()=>window.__smsOscillators);await a.getByRole('textbox',{name:'Сообщение'}).fill('Тихое сообщение');await a.getByRole('button',{name:'Отправить'}).tap();await p.waitForTimeout(1200);assert.equal(await p.evaluate(()=>window.__smsOscillators),muted);
   }else{
    await menu.locator('[data-section=personal] summary').tap();const topic=menu.locator('[data-friend-topic]').first();await topic.tap();await menu.locator('[data-friend-reply]').waitFor();await shot(p,place+'-reply');assert.equal(files.load().money,100000);
    const replies=place==='pub'?files.load().pub.talks.at(-1).replies:files.load().coffeehouse.lastTalk.replies;assert.deepEqual(replies.map(r=>r.contact),[id]);
    await menu.locator('[data-friend-treat]').tap();await p.getByText('Заказ для: Кузя',{exact:true}).waitFor();await shot(p,place+'-treat');assert.equal(files.load().money,100000);
   }
   console.log('DIRECT_FRIEND_OK',place);
  }catch(e){if(p){await shot(p,place+'-failure').catch(()=>{});console.log('DIRECT_FAILURE',place,await p.locator('#game-canvas').evaluate(e=>e.dataset.friendPickQA));}throw e;}
  finally{await a?.close();await p?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 assert.deepEqual(errors,[]);console.log('DIRECT_FRIENDS_AND_SMS_OK');
}finally{await browser.close();}
