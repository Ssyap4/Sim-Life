import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {advanceAmbientChats,ambientChatView} from '../src/shared/ambientChat138.ts';
import {advanceEncounterPrompts,activeEncounterPrompt} from '../src/shared/encounterInitiative138.ts';
import {advanceLifeStoryBook} from '../src/shared/lifeStoryBook138.ts';
import {initialState} from '../src/shared/protocol.ts';
import {applyPub,pubResidentSeat} from '../src/shared/pubService129.ts';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../src/shared/coffeehouseService136.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const out='/tmp/simourhome-life-138';mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
 for(const [place,topic] of [['pub','group_weekend'],['coffeehouse','group_weekend'],['pub','group_life'],['coffeehouse','group_food']]){
  const dir=mkdtempSync(join(tmpdir(),'group138-'));let server,page;const errors=[];
  try{
   let s=initialState();s.clock.minute=900;advanceLifeStoryBook(s);s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.world.places.vlad=place;
   const table=place==='pub'?'pub-company-left':'coffeehouse-company';
   Object.assign(s.characters.vlad,(place==='pub'?pubResidentSeat(table,'vlad'):coffeehouseResidentSeat(table,'vlad')).approach,{pose:'idle'});
   const send=c=>{const r=(place==='pub'?applyPub:applyCoffeehouse)(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
   send({type:place+'_sit',table});for(const contact of ['kuzya','vanya'])send({type:place+'_invite',contact});
   s.clock=clockAt(Math.max(...(place==='pub'?s.pub.guests:s.coffeehouse.guests).map(g=>g.arriveAt))+2);
   s.contactInbox.lastAt.vlad=gameMinutes(s.clock);
   if(topic==='group_food'){advanceEncounterPrompts(s,['vlad']);assert.ok(activeEncounterPrompt(s,'vlad'));}
   if(topic==='group_life'){advanceAmbientChats(s,['vlad']);s.clock=clockAt(gameMinutes(s.clock)+4);advanceAmbientChats(s,['vlad']);assert.equal(ambientChatView(s,'vlad')?.lines.length,3);}
   const files=openServerFiles(dir);files.save(s);server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
   page=await browser.newPage({viewport:{width:place==='pub'?390:320,height:place==='pub'?844:568},deviceScaleFactor:1,isMobile:true,hasTouch:true});page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe',{waitUntil:'domcontentloaded',timeout:60000});
   await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role=vlad]').first().click();await page.locator('.enter-button').click();await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
   for(let i=0;i<8;i++){const c=page.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}
   if(topic==='group_food'){
    await page.locator('#notice-bell').click();
    const notice=page.locator('#notice-history .notice-card').filter({hasText:'хочет поговорить'});await notice.locator('.notice-link').click();
    const card=page.locator('[data-encounter-prompt]');await card.waitFor();const answers=card.locator('[data-encounter-choice]');assert.equal(await answers.count(),6);
    await answers.first().scrollIntoViewIfNeeded();await page.screenshot({path:join(out,'coffeehouse-initiative.png')});
    await answers.nth(4).click();await card.locator('.contact-bubble.mine').waitFor();
    assert.equal(files.load().contactMailbox.encounterPrompts.vlad.at(-1).choice,4);
    await page.screenshot({path:join(out,'coffeehouse-initiative-reply.png')});
    await page.locator('[data-phone-close]').click();
   }
   await page.locator('#venue-table-btn').click({timeout:15000});
   const talk=page.locator('details[data-location-section="'+place+'-talk"]');await talk.locator(':scope > summary').click();
   if(topic==='group_life'){const ambient=talk.locator('[data-ambient-chat]');await ambient.locator('summary').click();await ambient.locator('small').first().waitFor();assert.equal(await ambient.locator('small').count(),3);assert.match(await ambient.locator('small').nth(1).textContent(),/→/);await ambient.scrollIntoViewIfNeeded();await page.screenshot({path:join(out,'pub-ambient-company.png')});await ambient.locator('summary').click();}
   const label={group_weekend:'Придумать планы на выходные',group_life:'Поговорить о жизни и будущих планах',group_food:'Обсудить любимую еду и домашние посиделки'}[topic];
   await talk.getByText(label,{exact:true}).click();
   const choices=talk.locator('[data-group-thread-choice]');await choices.first().waitFor();assert.equal(await choices.count(),6);
   await choices.first().scrollIntoViewIfNeeded();await page.screenshot({path:join(out,place+'-'+topic+'-choices.png')});
   await choices.nth(1).click();await page.waitForFunction(expected=>document.querySelector('[data-group-thread-choice="0"]')?.textContent===expected,{group_weekend:'Главное, чтобы всем подошло время.',group_life:'Начать с одного небольшого шага.',group_food:'Сначала посмотрим, какие продукты есть дома.'}[topic]);
   if(topic!=='group_weekend'){
    const reaction=talk.locator('[data-npc-reaction]');await reaction.waitFor();assert.match(await reaction.textContent(),/→/);
    await reaction.scrollIntoViewIfNeeded();
    await page.screenshot({path:join(out,place+'-'+topic+'-npc-reactions.png')});
   }
   await choices.first().scrollIntoViewIfNeeded();await page.screenshot({path:join(out,place+'-'+topic+'-replies.png')});
   await choices.last().click();await choices.first().waitFor({state:'hidden'});
   assert.deepEqual(files.load().contactMailbox.groupThreads.vlad.choices,[1,5]);assert.equal(files.load().contactMailbox.groupThreads.vlad.topic,topic);assert.equal(files.load().money,s.money);assert.deepEqual(errors,[]);
   if(topic!=='group_weekend'){console.log('PASS new group topic and reactions',place,topic);continue;}
   await page.locator('[data-venue-story="vanya"]').click();
   await page.locator('[data-contact-channel=visit][aria-pressed=true]').waitFor();
   const story=page.locator('[data-life-story]');
   await story.locator('summary').click();
   const answers=story.locator('[data-life-story-choice]');
   assert.equal(await answers.count(),6);
   await answers.first().scrollIntoViewIfNeeded();
   await page.screenshot({path:join(out,place+'-personal-story.png')});
   await answers.first().click();
   await story.getByText('Друг расскажет, когда появятся новости.').waitFor();
   assert.equal(files.load().contactMailbox.lifeStories.runs.find(r=>r.owner==='vlad').history[0].choice,0);
   await page.locator('[data-contact-channel=sms]').click();
   if(!await story.locator('.contact-bubble.mine').isVisible())await story.locator('summary').click();
   assert.equal(await story.locator('.contact-bubble.mine').count(),1);
   console.log('PASS group thread and shared personal story',place);
  }finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser.close();}
