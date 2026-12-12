
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {homeSeat} from '../src/shared/home.ts';
import {applyGuestVisit,advanceGuestVisits} from '../src/shared/guestVisits125.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
const role='alina',id=process.argv[2]==='alinaMom'?'alinaMom':'alisa',care=process.argv[3]??'style';
const out='/tmp/simourhome-home-beauty-140',dir=mkdtempSync(join(tmpdir(),'beauty140-'));mkdirSync(out,{recursive:true});
let server,browser,clockStart,p;const errors=[];
const shot=async n=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}await p.screenshot({path:join(out,id+'-'+care+'-'+n+'.jpg'),type:'jpeg',quality:92,timeout:15000});};
try{
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const result=applyGuestVisit(s,role,{type:'guest_invite',contact:id});assert.ok(result.ok);s=result.state;
 s.clock=clockAt(s.guestVisits.items[0].arriveAt+6);advanceGuestVisits(s,[role]);s.contactInbox.lastAt[role]=gameMinutes(s.clock);
 Object.assign(s.characters[role],homeSeat('pergola',role).approach,{pose:'idle'});
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>clockStart===undefined?0:performance.now()-clockStart,tickMs:250}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 p=await browser.newPage({viewport:id==='alisa'?{width:390,height:844}:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync'))this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}};});
 const view=async name=>p.locator('#game-canvas').evaluate((e,name)=>e.dataset.wallView=name,name);
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=alina]').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact===id&&v.visible&&v.seated>.99),id,{timeout:45000});
 await view('home-pergola-mobile');await shot('before');
 await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id='+id+']').click();
 await p.locator('[data-contact-channel=visit]').click();
 const b=p.locator('[data-guest-beauty='+care+']');await b.waitFor();assert.ok(await b.isEnabled());await b.scrollIntoViewIfNeeded();await shot('menu');
 clockStart=performance.now();await b.click();
 await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_active'),undefined,{timeout:60000});
 await view('home-beauty');await shot('approach');
 await p.waitForFunction(()=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.homeBeautyQA||'null');return f&&f.seated>.99&&f.error!==null&&f.error<.055;},undefined,{timeout:60000,polling:'raf'});
 const f=await p.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.homeBeautyQA));writeFileSync(join(out,id+'-'+care+'-contact.json'),JSON.stringify(f,null,2));await shot('care');
 await view('home-beauty-side');await p.waitForTimeout(300);await shot('side');await view('home-beauty-face');await p.waitForTimeout(300);await shot('face');
 await p.waitForFunction(()=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.homeBeautyQA||'null');return f&&f.held&&f.error!==null&&f.error<.055;},undefined,{timeout:20000});await shot('tool');
 await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_ended'&&e.outcome==='completed'),undefined,{timeout:100000});
 assert.ok(files.load().guestVisits.items[0].beautified);assert.equal(files.load().money,100000);assert.ok(files.load().closeContacts.bonds[id][role].memories.some(m=>m.kind==='homeBeauty'));
 await view('home-pergola-mobile');await shot('returned');assert.deepEqual(errors,[]);console.log('HOME_BEAUTY_REAL_CLIENT_OK',id,care,JSON.stringify(f));
}catch(e){if(p){console.log('HOME_BEAUTY_DIAGNOSTICS',JSON.stringify(await p.evaluate(()=>({packets:window.__qaPackets?.filter(e=>['task_started','task_active','task_ended','error'].includes(e.type)),beauty:document.querySelector('#game-canvas')?.dataset.homeBeautyQA,guest:document.querySelector('#game-canvas')?.dataset.guestQA}))));await shot('failure').catch(()=>{});}throw e;}
finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
