import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {startServer} from '../server/server.ts';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt} from '../src/shared/life.ts';
import {clientOutcome} from '../src/shared/flagshipClients.ts';
import {initialSalon,salonCustomerSpec} from '../src/shared/salon.ts';
import {advanceSalonInbox,salonRequestList} from '../src/shared/salonInbox.ts';
import {collectReviews} from '../src/shared/productMarket.ts';
import {allocateGeneratedSalonClient,initialGeneratedSalonDirectory} from '../src/shared/salonGenerated.ts';
import {advanceWorkMessages,workMailbox,workContent} from '../src/shared/workMessages.ts';
import {openServerFiles} from '../server/storage.ts';
const mode=process.argv[2]??'inquiry',role=['review','dev-staff','late','thanks','racing'].includes(mode)?'vlad':'alina';
const out='/tmp/simourhome-work-stories-123-'+mode;mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'sim123-network-'));
const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};s.clock=clockAt(600);
if(mode==='late'||mode==='thanks'){
 s.clock=clockAt(840);clientOutcome(s,'vlad','coffee-site',540,95,5000,0,mode==='late',false);
}else if(mode==='personal'){
 s.clock=clockAt(840);const g=allocateGeneratedSalonClient(initialGeneratedSalonDirectory(123),1);
 const id=g.profile.id;s.salon={...initialSalon(),owned:{day:1},generated:g.directory,inbox:{lastDay:1,pending:[],accepted:[id]},completed:2,revenue:4000};
 const visit={client:id,service:salonCustomerSpec(s.salon,id).service,at:600,before:40,after:80,quality:85,pay:2000};
 s.salon.history=[visit];s.salon.clients={[id]:{visits:2,revenue:4000,last:visit,trust:70}};
}else if(mode==='racing'){
 s.clock=clockAt(2*1440+600);const p={name:'Verdell Racing',feature:0,price:249,status:'live',quality:90,version:1,invested:4500,revenue:2490,sales:10,publishedAt:600,lastDay:3,lastUpdateAt:600,lastSales:5,promoUntil:0,promotedAt:0,review:'Хорошо'};
 collectReviews('custom-racing-small-1',p,3,5);s.flagship.vlad.products={'custom-racing-small-1':p};
}else if(mode==='inquiry'){
 s.salon={...initialSalon(),owned:{day:1},completed:6,stock:12};advanceSalonInbox(s);assert.ok(salonRequestList(s).length);
}else if(mode==='review'){
 s.clock=clockAt(2*1440+600);const p={feature:0,price:399,status:'live',quality:90,version:1,invested:5500,revenue:3990,sales:10,publishedAt:600,lastDay:3,lastUpdateAt:600,lastSales:5,promoUntil:0,promotedAt:0,review:'Хорошо'};
 collectReviews('cozy-pets',p,3,5);s.flagship.vlad.products={'cozy-pets':p};
}else if(mode==='salon-staff'){
 s.salon={...initialSalon(),owned:{day:1,studioDay:1},spent:850,team:{autoContacts:false,payroll:850,employees:{administrator:{hired:true,shiftDay:1,shifts:1,handled:0,handledDay:0,dailyHandled:0,assisted:0}}}};
}else{
 s.flagship.vlad.studio={name:'Куборь Диджитал',foundedAt:0,completed:0,revenue:0,spent:54000,expandedAt:0,team:{frontend:true}};
 s.flagship.vlad.products={'pet-app':{feature:0,price:249,status:'building',quality:0,version:0,invested:2400,revenue:0,sales:0,publishedAt:0,lastDay:0,lastUpdateAt:0,lastSales:0,promoUntil:0,promotedAt:0,review:''}};
 s.flagship.vlad.nextId=2;s.flagship.vlad.project={id:1,contract:'own:pet-app',accepted:600,deadline:15000,scores:[],spent:550,studioHelp:{stage:0,specialist:'frontend',inHouse:true}};
}
advanceWorkMessages(s,[role]);
const message=workMailbox(s,role).items[0],spec=workContent(message);
assert.equal(message.source,mode.endsWith('staff')?'staff':mode==='late'||mode==='thanks'?'delivery':mode==='personal'?'salon':mode==='racing'?'review':mode);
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
 if(message.detail)assert.equal(await panel.locator('.work-message-context').innerText(),message.detail);await shot('02-message');
 const reply=panel.locator('[data-work-reply="0"]');await reply.scrollIntoViewIfNeeded();await shot('03-options');await reply.tap();
 const effect=panel.locator('.work-mail-effect');await effect.waitFor();assert.ok((await effect.innerText()).includes(mode==='inquiry'?'Контакт сохранён':['review','racing'].includes(mode)?'Репутация +1':['late','thanks','personal'].includes(mode)?'Доверие +3':'Ответ передан'));await effect.scrollIntoViewIfNeeded();await fit();await shot('04-answer');
 if(!['late','thanks','personal'].includes(mode)){const section=['review','racing'].includes(mode)?'products':mode==='dev-staff'?'studio':'salon',label=['review','racing'].includes(mode)?'Мои продукты':mode==='dev-staff'?'Моя студия':'Мой салон';
 await panel.getByRole('button',{name:label,exact:true}).tap();await info.locator('[data-career-section="'+section+'"][aria-current="page"]').waitFor();assert.ok(await info.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await shot('05-career-section');}
 const saved=files.load(),stored=workMailbox(saved,role).items.find(x=>x.id===message.id);assert.equal(stored.reply,0);
 if(mode==='inquiry'){assert.ok(saved.salon.inbox.accepted.includes(message.contact));assert.equal(saved.salon.booking,undefined);}
 assert.equal(saved.money,100000);assert.equal(errors.length,0,errors.join('\n'));
 writeFileSync(join(out,'report.json'),JSON.stringify({role,mode,viewport,source:stored.source,trustDelta:stored.trustDelta,reputationDelta:stored.reputationDelta,errors},null,2));
 console.log('WORK_NETWORK_OK',mode,stored.trustDelta,stored.reputationDelta);await page.close();
}finally{await browser?.close();await server.close();rmSync(dir,{recursive:true,force:true});}
