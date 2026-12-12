
import {chromium} from 'playwright';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {gameMinutes} from '../src/shared/life.ts';
import {proposeFriendMeeting,invitationText} from '../src/shared/contactInvitations128.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';

const dir=mkdtempSync(join(tmpdir(),'meet141-')),out='/tmp/simourhome-friend-meetings-141';mkdirSync(out,{recursive:true});
let server,browser;const errors=[];
try{
 const s=initialState();s.clock.minute=900;s.money=100000;s.autonomy={vlad:'off',alina:'off'};
 const invitation=proposeFriendMeeting(s,'alina','alisa',[]);assert.ok(invitation);
 s.contactInbox.items.alina.push({id:1,at:gameMinutes(s.clock),contact:'alisa',channel:'sms',scenario:0,status:'new',invitation});s.contactInbox.nextId=2;s.contactInbox.lastAt={vlad:gameMinutes(s.clock),alina:gameMinutes(s.clock)};
 const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>0,tickMs:600000}});
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 async function login(role,width,height){const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe',{waitUntil:'domcontentloaded'});await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role='+role+']').click();await p.locator('.enter-button').click();await p.locator('#auth').waitFor({state:'hidden',timeout:30000});await p.locator('#phone-btn').tap();await p.locator('.phone-quick-grid [data-phone-app=contacts]').waitFor();if(role==='alina'){assert.ok(await p.locator('[data-phone-today-app=contacts]').first().isVisible());assert.ok(await p.locator('.phone-quick-grid [data-phone-app=contacts] [data-contact-unread]').isVisible());}await p.screenshot({path:join(out,'launcher-'+role+'.jpg'),type:'jpeg',quality:92});await p.locator('.phone-quick-grid [data-phone-app=contacts]').tap();return p;}
 async function shot(p,n){for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(e=>e.click());}assert.ok(await p.locator('.close-contact-phone').evaluate(e=>e.scrollWidth<=e.clientWidth+1));await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:92});}
 const v=await login('vlad',390,844);
 assert.ok(await v.locator('[data-meeting-inbox]').isVisible());assert.ok(await v.locator('[data-contact-fold=meeting-planner] summary').isVisible());await shot(v,'01-contacts');
 await v.locator('[data-contact-id=kuzya]').tap();
 const quick=v.locator('[data-personal-meeting=kuzya]');await quick.locator('summary').tap();assert.equal(await quick.locator('[data-meeting-place=pub],[data-meeting-place=coffeehouse],[data-meeting-place=cafe]').count(),3);
 for(const place of ['cafe','coffeehouse','pub']){
  await quick.locator('[data-meeting-place='+place+']').tap();await quick.locator('[data-meeting-delay="30"]').tap();
  const confirm=quick.locator('[data-meeting-confirm]');assert.ok(await confirm.isEnabled());await confirm.scrollIntoViewIfNeeded();await shot(v,'02-'+place);await confirm.tap();
  await quick.getByText('Уже запланировано на',{exact:false}).waitFor();assert.equal(files.load().pubPlan?.place??'pub',place);assert.deepEqual(files.load().pubPlan.contacts,['kuzya']);assert.equal(files.load().money,100000);await shot(v,'03-planned-'+place);
  await quick.getByRole('button',{name:'Отменить встречу'}).tap();await quick.locator('[data-meeting-confirm]').waitFor();assert.equal(files.load().pubPlan,undefined);
 }
 await v.close();
 const a=await login('alina',320,568),offer=a.locator('[data-meeting-offer="1"]');await offer.waitFor();
 assert.match(await offer.innerText(),/через час/);assert.ok(await offer.getByText(invitationText('alisa',invitation),{exact:true}).isVisible());await shot(a,'04-incoming-320');
 await offer.getByRole('button',{name:'Открыть переписку'}).tap();await a.locator('[data-contact-invitation]').waitFor();assert.equal(await a.locator('[data-incoming-contact]').count(),0);await shot(a,'05-invitation-dialogue');
 await a.locator('[data-phone-back]').tap();await offer.waitFor();await offer.locator('[data-meeting-accept]').tap();await offer.waitFor({state:'detached'});assert.deepEqual(files.load().pubPlan.contacts,['alisa']);assert.equal(files.load().money,100000);await shot(a,'06-accepted-plan');
 assert.deepEqual(errors,[]);console.log('FRIEND_MEETINGS_141_REAL_CLIENTS_OK');
}finally{await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
