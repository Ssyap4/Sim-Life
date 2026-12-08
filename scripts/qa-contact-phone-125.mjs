import {offerContactLoan,contactLoan} from '../src/shared/closeContacts125.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {contactHistory} from '../src/shared/contactPhone125.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const dir=mkdtempSync(join(tmpdir(),'contacts125-')),out='/tmp/simourhome-125-contacts';mkdirSync(out,{recursive:true});
let server,browser;const errors=[];
try{
 const s=initialState();s.autonomy={vlad:'off',alina:'off'};s.money=100000;s.pets.verdell.satiety=20;s.contactInbox.items.alina.push({id:1,at:480,contact:'alinaMom',channel:'call',scenario:2,status:'new'});s.contactInbox.nextId=2;s.contactInbox.lastAt.alina=480;
 offerContactLoan(s,'vityok','vlad',2,2);offerContactLoan(s,'sonya','alina',3,2);s.contactInbox.nextId=4;const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 async function login(role,width,height){const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe',{waitUntil:'domcontentloaded',timeout:60000});await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').first().click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});return p;}
 async function shot(p,n){for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(el=>el.click());}assert.ok(await p.locator('.close-contact-phone').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90});}
 async function open(p){await p.locator('#phone-btn').click();await p.locator('[data-phone-search]').fill('контакты');await openPhoneApp(p,'contacts','click');await p.locator('.close-contact-phone').waitFor();assert.equal(await p.locator('[data-contact-id]').count(),8);}
 const v=await login('vlad',390,844);await open(v);assert.equal(await v.locator('[data-contact-id]').first().getAttribute('data-contact-id'),'kuzya');await shot(v,'vlad-contacts');
 await v.locator('[data-contact-id=kuzya]').click();await v.locator('[data-contact-topic=games]').click();await v.locator('.contact-bubble.theirs').waitFor();await shot(v,'kuzya-sms');await v.locator('[data-outgoing-followup]').waitFor();await v.locator('[data-outgoing-followup]').scrollIntoViewIfNeeded();await shot(v,'kuzya-followup-options');await v.locator('[data-outgoing-choice="0"]').click();await v.locator('[data-outgoing-followup]').waitFor({state:'hidden'});assert.equal(await v.locator('.contact-bubble.theirs').count(),2);assert.equal(contactHistory(files.load(),'vlad','kuzya')[0].followup.choice,0);await v.locator('.contact-bubble.theirs').last().scrollIntoViewIfNeeded();await shot(v,'kuzya-followup-complete');
 await v.locator('[data-contact-channel=call]').click();await v.locator('[data-contact-topic=tech]').click();await v.locator('.contact-bubble.theirs').waitFor();await shot(v,'kuzya-call');assert.equal(contactHistory(files.load(),'vlad','kuzya').length,2);
 await v.locator('.contact-context-topics summary').click();await v.locator('[data-context-topic=share_day]').scrollIntoViewIfNeeded();await shot(v,'context-topics');const disclosed=await v.locator('[data-context-topic=share_day]').textContent();await v.locator('[data-context-topic=share_day]').click();await v.waitForFunction(()=>document.querySelectorAll('.contact-bubble.mine').length===2);assert.equal(contactHistory(files.load(),'vlad','kuzya').at(-1).question,disclosed);assert.equal(contactHistory(files.load(),'vlad','kuzya').at(-1).topic,'share_day');await v.locator('.contact-bubble.theirs').last().scrollIntoViewIfNeeded();await shot(v,'context-reply');
 await v.locator('[data-phone-back]').click();await v.locator('[data-contact-id=vityok]').click();await v.locator('[data-loan-offer]').waitFor();await shot(v,'vityok-loan-offer');
 const before=files.load().money,amount=contactLoan(files.load(),'vityok').amount;
 await v.locator('[data-loan-offer]').click();assert.equal(files.load().money,before);await shot(v,'vityok-loan-confirm');
 await v.locator('[data-loan-confirm]').click();await v.locator('[data-contact-loan=active]').waitFor();assert.equal(files.load().money,before-amount);await shot(v,'vityok-loan-active');
 await v.close();
 const a=await login('alina',320,568);await open(a);assert.equal(await a.locator('[data-contact-id]').first().getAttribute('data-contact-id'),'alisa');await shot(a,'alina-contacts');
 await a.locator('[data-contact-id=alinaMom]').click();await a.locator('[data-contact-topic=dog]').click();await a.locator('.contact-bubble.theirs').waitFor();assert.match(await a.locator('.contact-bubble.theirs').textContent(),/проголодался/);await shot(a,'mom-verdell-sms');
 await a.locator('[data-contact-channel=call]').click();await a.locator('[data-incoming-contact]').waitFor();await shot(a,'mom-incoming-call');await a.locator('[data-contact-reply="0"]').click();await a.locator('[data-incoming-contact]').waitFor({state:'hidden'});assert.match(await a.locator('.contact-bubble.theirs').last().textContent(),/Выберем блюдо/);await shot(a,'mom-incoming-reply');await a.locator('[data-contact-continue="1"]').click();await a.waitForFunction(()=>!document.querySelector('[data-contact-continue]'));assert.match(await a.locator('.contact-bubble.theirs').last().textContent(),/Верделла/);await shot(a,'mom-continuation');await a.locator('[data-contact-topic=support]').click();await a.locator('.contact-bubble.theirs').last().waitFor();await a.waitForFunction(()=>document.querySelectorAll('.contact-bubble.theirs').length===4);await shot(a,'mom-call');
 assert.equal(contactHistory(files.load(),'alina','alinaMom').length,2);assert.equal(files.load().contactInbox.items.alina[0].status,'answered');assert.equal(files.load().contactInbox.items.alina[0].continuation,1);assert.equal(contactHistory(files.load(),'alina','kuzya').length,0);
 await a.locator('[data-phone-back]').click();assert.equal(await a.locator('[data-contact-id]').count(),8);
 await a.locator('[data-contact-id=alinaMom]').click();await a.locator('.contact-bubble.theirs').waitFor();assert.match(await a.locator('.contact-bubble.theirs').textContent(),/проголодался/);
 await a.locator('[data-phone-back]').click();await a.locator('[data-contact-id=sonya]').click();await a.locator('[data-loan-offer]').waitFor();await shot(a,'sonya-loan-offer');const beforeDecline=files.load().money;
 await a.locator('[data-contact-loan] button').last().click();await a.locator('[data-contact-loan=declined]').waitFor();assert.equal(files.load().money,beforeDecline);await shot(a,'sonya-loan-declined');
 assert.deepEqual(errors,[]);console.log('CONTACT_PHONE_REAL_CLIENTS_OK');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
