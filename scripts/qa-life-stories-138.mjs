import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {INCOMING_CONTACTS} from '../src/shared/contactInbox125.ts';
import {advanceLifeStoryBook,applyLifeStoryAnswer} from '../src/shared/lifeStoryBook138.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
const out='/tmp/simourhome-life-138';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const errors=[];
try{
 for(const [role,id,width,height] of [['vlad','vanya',390,844],['alina','alisa',320,568]]){
  const dir=mkdtempSync(join(tmpdir(),'life138-'));let server,page;
  try{
   let s=initialState();s.autonomy={vlad:'off',alina:'off'};s.money=100000;
   const at=gameMinutes(s.clock);advanceLifeStoryBook(s);
   if(role==='alina'){s.clock=clockAt(at+1440);advanceLifeStoryBook(s);s.contactInbox.items.alina.push({id:1,at:gameMinutes(s.clock),contact:id,channel:'sms',scenario:INCOMING_CONTACTS[id].length,status:'new'});s.contactInbox.nextId=2;}
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
   page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe',{waitUntil:'domcontentloaded',timeout:60000});
   await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role='+role+']').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   if(role==='vlad'){
    await page.locator('#notice-bell').click();
    const digest=page.locator('#notice-history .notice-card').filter({hasText:'Новости друзей: 1'});
    await digest.locator('.notice-link').click();
    await page.locator('[data-life-story][open]').waitFor();
    assert.equal(await page.locator('[data-contact-channel=sms]').getAttribute('aria-pressed'),'true');
    await page.waitForFunction(()=>!document.querySelector('#message .notice-card[data-kind="info"],#message .notice-card[data-kind="success"]'));
    await page.screenshot({path:join(out,'vlad-notification-deep-link.png')});
    await page.locator('.contact-header button').click();
   }else{await page.locator('#phone-btn').click();await page.locator('[data-phone-search]').fill('контакты');await openPhoneApp(page,'contacts','click');}
   await page.locator('.contact-people-list').waitFor();
   assert.equal(await page.locator('[data-contact-id]').count(),8);
   assert.equal(await page.locator('[data-contact-fold="utilities"]').getAttribute('open'),null);
   await page.screenshot({path:join(out,role+'-compact-contacts.png')});
   await page.locator('[data-contact-id='+id+']').click();
   const topics=page.locator('[data-contact-fold="topics"]');
   assert.equal(await topics.getAttribute('open'),null);
   assert.equal(await page.locator('[data-contact-fold="meeting-actions"]').getAttribute('open'),null);
   await page.screenshot({path:join(out,role+'-compact-profile.png')});
   await topics.locator('summary').click();
   const search=topics.locator('input');await search.fill('zzzz-no-match');
   assert.equal(await topics.locator('[data-contact-topic]:visible').count(),0);
   await search.fill('');assert.ok(await topics.locator('[data-contact-topic]:visible').count()>0);
   await topics.locator('summary').click();
   const card=page.locator('[data-life-story]');await card.locator('summary').click();
   const options=card.locator('[data-life-story-choice]');assert.equal(await options.count(),6);
   for(let i=0;i<8;i++){const c=page.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(el=>el.click());}
   const check=async()=>assert.ok(await page.locator('.close-contact-phone').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await options.first().scrollIntoViewIfNeeded();await check();await page.screenshot({path:join(out,role+'-choices-top.png')});
   await options.last().scrollIntoViewIfNeeded();await check();await page.screenshot({path:join(out,role+'-choices-bottom.png')});
   await options.last().click();await card.getByText('Друг расскажет, когда появятся новости.').waitFor();
   assert.equal(files.load().contactMailbox.lifeStories.runs.find(r=>r.owner===role).history[0].choice,5);
   await card.locator('.contact-bubble.mine').scrollIntoViewIfNeeded();await check();await page.screenshot({path:join(out,role+'-answer.png')});
   await page.locator('[data-contact-channel=call]').click();
   const reopened=page.locator('[data-life-story]');if(!await reopened.locator('.contact-bubble.mine').isVisible())await reopened.locator('summary').click();
   assert.equal(await reopened.locator('.contact-bubble.mine').count(),1);
   if(role==='alina'){
    await page.locator('[data-contact-channel=sms]').click();
    const incoming=page.locator('[data-incoming-contact]');
    assert.equal(await incoming.locator('[data-contact-reply]').count(),6);
    await incoming.locator('[data-contact-reply="4"]').scrollIntoViewIfNeeded();
    await check();await page.screenshot({path:join(out,'alina-incoming-choices.png')});
    await incoming.locator('[data-contact-reply="4"]').click();
    const cont=page.locator('[data-contact-continue]');
    await cont.last().waitFor();assert.equal(await cont.count(),6);
    await cont.last().scrollIntoViewIfNeeded();await check();await page.screenshot({path:join(out,'alina-incoming-followups.png')});
    await cont.last().click();await cont.last().waitFor({state:'hidden'});
    assert.equal(files.load().contactInbox.items.alina[0].choice,4);
    assert.equal(files.load().contactInbox.items.alina[0].continuation,5);
   }
   console.log('PASS',role,width,height,'compact sections, topic search, six choices, same history in call');
  }finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 // Second wave must not create another long visible history on a compact phone.
 {
  const dir=mkdtempSync(join(tmpdir(),'life138-archive-'));let server,page;
  try{
   const s=initialState();s.autonomy={vlad:'off',alina:'off'};s.money=100000;
   const at=gameMinutes(s.clock);
   for(let day=0;day<=12;day++){s.clock=clockAt(at+day*1440);advanceLifeStoryBook(s);}
   assert.equal(s.contactMailbox.lifeStories.runs.filter(r=>r.story==='vanya_bike_offer_138').length,1);
   const files=openServerFiles(dir);files.save(s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
   page=await browser.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe',{waitUntil:'domcontentloaded',timeout:60000});
   await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   await page.locator('#phone-btn').click();await page.locator('[data-phone-search]').fill('контакты');await openPhoneApp(page,'contacts','click');
   await page.locator('[data-contact-id=vanya]').click();
   const archive=page.locator('[data-contact-fold="story-archive"]'),old=page.locator('[data-life-story="story138:vanya_console_138"]'),current=page.locator('[data-life-story="story138:vanya_bike_offer_138"]');
   assert.equal(await archive.getAttribute('open'),null);
   assert.equal(await old.isVisible(),false);assert.equal(await current.isVisible(),true);
   assert.match(await current.locator(':scope > summary').textContent(),/Сделка с велосипедом/);
   await page.screenshot({path:join(out,'vanya-story-archive-collapsed.png')});
   await archive.locator(':scope > summary').click();await old.locator(':scope > summary').click();
   const past=old.locator('[data-contact-fold]');await past.locator('summary').click();
   assert.ok(await old.locator('.contact-bubble.theirs:visible').count()>0);
   await page.screenshot({path:join(out,'vanya-story-archive-open.png')});
   await archive.locator(':scope > summary').click();
   await current.locator(':scope > summary').click();const choices=current.locator('[data-life-story-choice]');
   assert.equal(await choices.count(),6);await choices.first().scrollIntoViewIfNeeded();
   assert.ok(await page.locator('.close-contact-phone').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await page.screenshot({path:join(out,'vanya-second-story-choices.png')});
   await choices.nth(1).click();
   await current.getByText('Друг расскажет, когда появятся новости.').waitFor();
   const runs=files.load().contactMailbox.lifeStories.runs;
   assert.equal(runs.find(r=>r.story==='vanya_bike_offer_138').history[0].choice,1);
   assert.equal(runs.find(r=>r.story==='vanya_console_138').node,null);
   console.log('PASS compact archive and new story');
  }finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
