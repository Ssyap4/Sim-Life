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
const role=process.argv[2]==='alina'?'alina':'vlad',id=role==='vlad'?'kuzya':'alisa';
const out='/tmp/simourhome-128-greeting',dir=mkdtempSync(join(tmpdir(),'greeting128-'));mkdirSync(out,{recursive:true});
let server,browser,clockStart;const errors=[];
try{
 let s=initialState();s.clock.minute=600;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const result=applyGuestVisit(s,role,{type:'guest_invite',contact:id});assert.ok(result.ok);s=result.state;
 s.clock=clockAt(s.guestVisits.items[0].arriveAt+6);advanceGuestVisits(s,[role]);s.contactInbox.lastAt[role]=gameMinutes(s.clock);
 Object.assign(s.characters[role],homeSeat('pergola',role).approach,{pose:'idle'});
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,lifeClock:{now:()=>clockStart===undefined?0:performance.now()-clockStart,tickMs:250}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync'))this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}};});
 const shot=async n=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}await p.screenshot({path:join(out,role+'-'+n+'.jpg'),type:'jpeg',quality:92,timeout:15000});};
 const view=async name=>p.locator('#game-canvas').evaluate((e,name)=>e.dataset.wallView=name,name);
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'domcontentloaded'});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact===id&&v.visible&&v.seated>.99),id,{timeout:45000});
 if(role==='alina'){for(const angle of ['front','left','right']){await view('alisa-face-'+angle);await p.waitForTimeout(300);await shot('face-'+angle);}}
 await view('home-pergola-mobile');await shot('before');
 await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id='+id+']').click();
 const idea=p.locator('[data-guest-idea]');await idea.waitFor();const beforeIdea=files.load();await idea.scrollIntoViewIfNeeded();await shot('guest-idea');await idea.getByRole('button',{name:'К совместному действию'}).click();await p.locator('[data-contact-channel=visit][aria-pressed=true]').waitFor();await shot('guest-idea-action');assert.deepEqual(files.load().guestVisits,beforeIdea.guestVisits);assert.equal(files.load().money,beforeIdea.money);await idea.getByRole('button',{name:'Пока не будем'}).click();await idea.waitFor({state:'detached'});
 const b=p.locator('[data-guest-greeting]');await b.waitFor();assert.ok(await b.isEnabled());await b.scrollIntoViewIfNeeded();await shot('button');
 await view('guest-greeting-side');clockStart=performance.now();await b.click();
 try{await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_active'),undefined,{timeout:45000});}catch(e){console.log('GREETING_DIAGNOSTICS',JSON.stringify(await p.evaluate(()=>window.__qaPackets.filter(e=>['task_started','task_active','task_ended','task_queue','error'].includes(e.type)))));await shot('arrival-failure');throw e;}
 await p.waitForFunction(()=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.guestGreetingQA||'null');return f&&f.weight>.99;},undefined,{timeout:45000,polling:'raf'});
 const f=await p.locator('#game-canvas').evaluate(e=>JSON.parse(e.dataset.guestGreetingQA));writeFileSync(join(out,role+'-contact.json'),JSON.stringify(f,null,2));await shot('contact-side');
 await view('guest-greeting-reverse');await shot('contact-reverse');
 assert.ok(f.hostGap<.09&&f.guestGap<.09&&f.leftHostGap<.09&&f.leftGuestGap<.09,JSON.stringify(f));
 await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_ended'&&e.outcome==='completed'),undefined,{timeout:60000});
 assert.ok(files.load().guestVisits.items[0].greeted);await view('home-pergola-mobile');await p.waitForTimeout(500);await shot('returned');
 assert.ok(files.load().closeContacts.bonds[id][role].memories.some(m=>m.kind===f.kind));
 await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('[data-contact-id='+id+']').click();await p.locator('[data-contact-memories] summary').click();await p.locator('.contact-memory-row').waitFor({state:'visible'});await p.locator('.contact-memory-row').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await shot('memories');
 assert.deepEqual(errors,[]);console.log('GREETING_128_REAL_CLIENT_OK',role,JSON.stringify(f));
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
