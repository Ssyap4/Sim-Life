import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt} from '../src/shared/life.ts';
import {applyFlagship} from '../server/flagship.ts';
import {advanceLife} from '../server/life.ts';
import {advanceWorkMessages,applyWorkMessage,workMailbox,workContent} from '../src/shared/workMessages.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {levelXP} from '../src/shared/education.ts';
import {openServerFiles} from '../server/storage.ts';
const role=process.argv[2]==='alina'?'alina':'vlad';
const out='/tmp/simourhome-work-threads-123-'+role;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim123-thread-'));
let s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt(600);
if(role==='vlad'){
 s.flagship.vlad.completed=1;clientOutcome(s,'vlad','coffee-site',600,95,5000,0,false,false);
 s.education.characters.vlad.xp.technology=levelXP(2);s.clock=clockAt(2040);advanceWorkMessages(s,[role]);
 assert.equal(workMailbox(s,role).items[0].offer,'ref-bakery');
}else{
 const accepted=applyFlagship(s,role,{type:'flagship_accept',contract:'care-first'});assert.ok(accepted.ok);s=advanceLife(accepted.state,31,[role]);
 const first=workMailbox(s,role).items[0];const r=applyWorkMessage(s,role,{type:'work_message_reply',id:first.id,choice:2});assert.ok(r.ok);s=r.state;s.clock=clockAt(first.at+1440);advanceWorkMessages(s,[role]);assert.equal(workMailbox(s,role).items[1].parent,first.id);
}
const message=workMailbox(s,role).items.at(-1),spec=workContent(message);
const files=openServerFiles(dir);files.save(s);const server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true});let browser;
try{
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const viewport=role==='vlad'?{width:390,height:844}:{width:320,height:568};const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.port+'/?cameraQA=1',{waitUntil:'domcontentloaded'});
 await page.locator('.enter-button:enabled').waitFor({timeout:90000});await page.locator('[data-role='+role+']').click();await page.locator('.enter-button').click();
 await page.locator('#auth').waitFor({state:'hidden',timeout:30000});
 await page.locator('#phone-btn').tap();await page.locator('[data-phone-folder=work]').tap();
 const app=message.channel==='mail'?'workMail':'workSms';await page.locator('[data-phone-app='+app+']').tap();
 const panel=page.locator('.work-mailbox'),info=page.locator('.phone-info');await panel.waitFor({state:'visible'});
 const fit=async()=>{assert.ok(await info.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'horizontal overflow');assert.ok(await panel.locator('button:visible').evaluateAll(els=>els.every(e=>e.getBoundingClientRect().height>=43)));};
 const shot=async n=>page.screenshot({path:join(out,n+'.png')});
 await fit();await shot('01-inbox');
 await panel.locator('[data-work-message="'+message.id+'"]').tap();await panel.getByText(spec[1],{exact:true}).waitFor();await fit();
 if(role==='alina'){
  const history=panel.locator('.work-thread-history');await history.locator('summary').tap();assert.equal(await history.getAttribute('open'),'');
  await shot('02-previous-conversation');await history.locator('summary').tap();
 }else{await panel.getByText('Базовая оплата 9 100 ₽',{exact:false}).waitFor();}
 await shot('03-current-message');const reply=panel.locator('[data-work-reply="0"]');await reply.scrollIntoViewIfNeeded();await shot('04-options');await reply.tap();
 const effect=panel.locator('.work-mail-effect');await effect.waitFor();assert.ok((await effect.innerText()).includes(role==='vlad'?'Доверие +3':'Доверие +2'));await effect.scrollIntoViewIfNeeded();await fit();await shot('05-answer');
 if(role==='vlad'){
  await panel.getByRole('button',{name:'К заказам',exact:true}).tap();const career=info.locator('.career-phone');await career.getByText('Сайт по рекомендации кофейни',{exact:true}).waitFor();assert.ok(await info.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await shot('06-real-offer');
 }else{
  await panel.getByRole('button',{name:'← Входящие',exact:true}).tap();await panel.locator('[data-work-message="1"]').tap();await panel.getByRole('button',{name:'Продолжение разговора →',exact:true}).tap();await panel.getByText(spec[1],{exact:true}).waitFor();await fit();await shot('06-linked-thread');
 }
 const saved=files.load(),stored=workMailbox(saved,role).items.find(x=>x.id===message.id);assert.equal(stored.reply,0);assert.equal(saved.money,100000);assert.equal(saved.flagship[role].project?.contract??null,role==='vlad'?null:'care-first');assert.equal(errors.length,0,errors.join('\n'));
 writeFileSync(join(out,'report.json'),JSON.stringify({role,viewport,source:stored.source,offer:stored.offer,parent:stored.parent,trustDelta:stored.trustDelta,reputationDelta:stored.reputationDelta,errors},null,2));
 console.log('WORK_THREADS_OK',role,stored.trustDelta,stored.reputationDelta);await page.close();
}finally{await browser?.close();await server.close();rmSync(dir,{recursive:true,force:true});}
