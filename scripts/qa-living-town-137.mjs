const {chromium}=await import(process.env.TOWN_PLAYWRIGHT_MODULE??'playwright');
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {clockAt,GAME_MINUTES_PER_REAL_SECOND} from '../src/shared/life.ts';
import {CLOSE_CONTACT_IDS,contactProfile} from '../src/shared/closeContacts125.ts';
import {advanceTown,townPose,townCoffeehouseOrders,townWalkRoute,townWalkSession,townWalkNext,TOWN_WALK_SPEED} from '../src/shared/townLife137.ts';
import {weatherAt} from '../src/shared/weather.ts';
import {spawn,placeObstacles,floorFor} from '../src/shared/locations.ts';
import {pointIsClear} from '../src/game/navigation.ts';
import {advanceContactInbox} from '../src/shared/contactInbox125.ts';
import {proposeTownInvitation} from '../src/shared/contactInvitations128.ts';
import {openPhoneApp} from './qa-phone-navigation.mjs';
import {coffeehouseResidentSeat,applyCoffeehouse} from '../src/shared/coffeehouseService136.ts';
import {coffeehouseStaffPlan} from '../src/shared/coffeehouseStaff136.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
const names=['morning','day','evening','night','depart','return','market-enter','market-shop','crossing','cafe-meal','park-friends','coffee-friends','barista','pub-friends','alisa-friends','mom-walk','greeting','join','walk-together','live-invite'];
const fixtures=new Map(),seed=initialState();
for(let at=0;at<1440*60&&fixtures.size<names.length;at++){
 seed.clock=clockAt(at);advanceTown(seed,at);
 const minute=at%1440;
 const actual=CLOSE_CONTACT_IDS.flatMap(id=>{const p=townPose(seed,id,at);return p?[{...p,id,v:seed.townLife.visits[id]}]:[]});
 const street=actual.filter(p=>p.place==='district'&&p.pose.moving);
 const pair=street.flatMap((a,i)=>street.slice(i+1).map(b=>[a,b])).find(([a,b])=>Math.hypot(a.pose.x-b.pose.x,a.pose.z-b.pose.z)<5);
 const cafe=actual.find(p=>p.place==='cafe'&&p.pose.seated>.99&&at-p.v.start>24);
 const coffee=actual.filter(p=>p.place==='coffeehouse'&&p.pose.seated>.99&&p.v.party!==undefined);
 const park=actual.filter(p=>p.place==='park'&&p.pose.seated>.99&&p.v.party!==undefined);
 const pub=actual.filter(p=>p.place==='pub'&&p.pose.seated>.99&&p.v.party!==undefined);
 const staff=townCoffeehouseOrders(seed).find(job=>{const plan=coffeehouseStaffPlan(job.order.item,job.table);return plan?.steps.some(step=>step.phase==='serve'&&at>=job.order.prepAt+step.start&&at<job.order.prepAt+step.end);});
 const add=(name,place,ids,role='vlad',extra={})=>{
   if(fixtures.has(name))return;
   const s=structuredClone(seed);s.money=100000;s.autonomy={vlad:'off',alina:'off'};
   for(const r of ['vlad','alina'])s.contactInbox.lastAt[r]=at;
   s.world.places[role]=place;Object.assign(s.characters[role],spawn(place,role));
   fixtures.set(name,{s,ids,place,role,...extra});
 };
 if(street.length>=2&&minute<680&&weatherAt(seed.clock).kind!=='fog')add('morning','district',street.map(p=>p.id));
 if(street.length>=2&&minute>695&&minute<1050)add('day','district',street.map(p=>p.id));
 if(street.length>=2&&minute>1080&&minute<1260)add('evening','district',street.map(p=>p.id));
 if(minute===1390)add('night','district',[]);
 const out=street.find(p=>p.pose.moving&&at===p.v.start&&p.id!=='alinaMom');
 if(out)add('depart','district',[out.id]);
 const back=street.find(p=>p.v.end-at<=2);if(back)add('return','district',[back.id]);
 const entering=actual.find(p=>p.place==='market'&&p.pose.moving&&!p.pose.basket);
 if(entering)add('market-enter','market',[entering.id]);
 const shopper=actual.find(p=>p.place==='market'&&p.pose.moving&&p.pose.basket);
 if(shopper)add('market-shop','market',[shopper.id]);
 if(pair)add('crossing','district',pair.map(p=>p.id));
 if(cafe)add('cafe-meal','cafe',[cafe.id]);
 if(park.length>=2)add('park-friends','park',park.map(p=>p.id));
 if(coffee.length>=2)add('coffee-friends','coffeehouse',coffee.map(p=>p.id));
 if(staff)add('barista','coffeehouse',[]);
 if(pub.length>=2)add('pub-friends','pub',pub.map(p=>p.id));
 if(coffee.length>=2&&coffee.some(p=>p.id==='alisa'))add('alisa-friends','coffeehouse',coffee.map(p=>p.id),'alina');
 if(street.some(p=>p.id==='alinaMom'))add('mom-walk','district',['alinaMom']);
 const friend=street.find(p=>['kuzya','yura','vanya','vityok'].includes(p.id));
 if(friend&&minute>570&&!fixtures.has('greeting')){
  add('greeting','district',[friend.id],'vlad',{interact:true});
  Object.assign(fixtures.get('greeting').s.characters.vlad,{x:friend.pose.x+.76,z:friend.pose.z+.50});
 }
 if(!fixtures.has('walk-together')){
  for(const p of street){
   const role=contactProfile(p.id).circle;
   const trial=structuredClone(seed);trial.world.places[role]='district';
   for(const side of [1,-1]){
    const position={x:p.pose.x+Math.cos(p.pose.yaw)*.82*side,z:p.pose.z-Math.sin(p.pose.yaw)*.82*side};
    if(!pointIsClear(position,placeObstacles('district'),floorFor('district')))continue;
    Object.assign(trial.characters[role],position,{pose:'idle'});
    const session=townWalkSession(trial,p.id,role,at),first=session&&townWalkNext(trial,session,role,at);if(!first)continue;
    const length=first.path.reduce((sum,q,i)=>{const prev=first.path[i-1]??first.from;return sum+Math.hypot(q.x-prev.x,q.z-prev.z);},0);
    Object.assign(trial.characters[role],first.path.at(-1));if(![0,.05,.1,.2,.3].every(delay=>townWalkNext(trial,session,role,at+length/TOWN_WALK_SPEED*GAME_MINUTES_PER_REAL_SECOND+delay)))continue;
    add('walk-together','district',[p.id],role,{walk:true});Object.assign(fixtures.get('walk-together').s.characters[role],position,{pose:'idle'});break;
   }
   if(fixtures.has('walk-together'))break;
  }
 }
 if(!fixtures.has('live-invite')&&minute>=570&&minute<1260){
  const id=CLOSE_CONTACT_IDS.find(id=>proposeTownInvitation(seed,contactProfile(id).circle,id));
  if(id){
   const role=contactProfile(id).circle,trial=structuredClone(seed);advanceContactInbox(trial,[role]);
   const e=trial.contactInbox.items[role].find(e=>e.invitation?.townVisitStart!==undefined);
   if(e){add('live-invite','home',[],role,{invite:e.contact});fixtures.get('live-invite').s.contactInbox=trial.contactInbox;}
  }
 }
 if(coffee.length>=2&&!fixtures.has('join')){
   const table=coffee[0].v.seat.table;
   add('join','coffeehouse',coffee.map(p=>p.id),'alina');
   const f=fixtures.get('join'),seat=coffeehouseResidentSeat(table,'alina');
   Object.assign(f.s.characters.alina,seat.approach,{pose:'idle'});
   const result=applyCoffeehouse(f.s,'alina',{type:'coffeehouse_sit',table,sequence:f.s.world.sequence.alina});
   if(result.ok)f.s=result.state;else fixtures.delete('join');
 }
}
console.log('FIXTURES',JSON.stringify([...fixtures].map(([n,f])=>[n,f.s.clock,f.ids])));
const out=process.env.TOWN_CAPTURE_DIR??join(tmpdir(),'simourhome-town-137');mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.TOWN_CHROMIUM_PATH,headless:true,
 args:['--no-sandbox','--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
const results={};
try{
 for(const name of (process.argv.slice(2).length?process.argv.slice(2):names)){
  const f=fixtures.get(name);if(!f){results[name]={error:'No deterministic fixture found'};continue;}
  const dir=mkdtempSync(join(tmpdir(),'town137-'));let server,page,clockStart=0;const errors=[];
  try{
   openServerFiles(dir).save(f.s);
   server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,lifeClock:{now:()=>clockStart?Date.now()-clockStart:0,tickMs:350}});
   page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   page.on('pageerror',e=>errors.push(e.message));
   if(f.walk)page.on('websocket',ws=>ws.on('framesent',event=>{try{if(JSON.parse(event.payload.toString()).type==='town_walk'&&!clockStart)clockStart=Date.now();}catch{}}));
   if(f.walk)await page.addInitScript(()=>{const Native=window.WebSocket;window.WebSocket=class extends Native{constructor(...a){super(...a);this.addEventListener('message',e=>{try{const p=JSON.parse(e.data);if(p.type==='world_path'){window.townWalkPath=p;window.townWalkCount=(window.townWalkCount??0)+1;}}catch{}});}};});
   await page.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1&perfQA=1',{waitUntil:'domcontentloaded'});
   await page.locator('.enter-button:enabled').waitFor({timeout:65000});
   await page.evaluate(role=>{
     document.querySelector('[data-role='+role+']').click();
     document.querySelector('.enter-button').click();
   },f.role);
   await page.locator('#auth').waitFor({state:'hidden',timeout:45000});
   await page.locator('#game-canvas').evaluate((e,{ids,name})=>{
    if(name==='walk-together')e.dataset.townCompanionQA='1';
    if(ids.length&&!['morning','day','evening'].includes(name))e.dataset.townFocus=ids.join(',');
    else e.dataset.wallView=name==='barista'?'coffeehouse-counter':['morning','evening'].includes(name)?'coffeehouse-exterior':'townscape-overview';
   },{ids:f.ids,name});
   const expected=name==='barista'?true:false;
   if(!f.invite)await page.waitForFunction(({ids,expected})=>{
    const d=document.querySelector('#game-canvas').dataset;
    const visible=JSON.parse(d.townQA??'[]').filter(v=>v.visible&&v.loaded);
    return (!!d.townQA&&ids.every(id=>visible.some(v=>v.contact===id)))&&(!expected||JSON.parse(d.coffeehouseBaristaQA??'null')?.phase==='serve');
   },{ids:f.ids,expected},{timeout:42000});
   await page.evaluate(()=>{
     for(let i=0;i<8;i++){
       const close=[...document.querySelectorAll('.notice-close')].find(e=>e.getClientRects().length);
       if(!close)break;
       close.click();
     }
   });
   const info=await page.locator('#game-canvas').evaluate(e=>{
    const d=e.dataset,r=JSON.parse(d.resourceReport??'{}');
    return {ambient:JSON.parse(d.townAmbientQA??'[]'),visible:JSON.parse(d.townQA??'[]').filter(v=>v.visible).map(v=>({contact:v.contact,seated:v.seated,drinking:v.drinking,phase:v.phase,position:v.position,footHeights:v.footHeights,hip:v.hip})),barista:JSON.parse(d.coffeehouseBaristaQA??'null')?.phase,
     calls:r.calls,triangles:r.triangles,buffer:r.buffer,renderAndChecksMs:r.renderAndChecksMs};
   });
   assert.equal(new Set(info.visible.map(v=>v.contact)).size,info.visible.length);
   if(f.place==='district'||f.place==='park')assert.deepEqual(info.ambient,[],'No ambient pedestrians in live district or park without a delivery');
   await page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:90});
   if(name==='park-friends'){
    const seated=info.visible.filter(v=>v.seated>.99);
    assert.ok(seated.length>=2);
    for(const v of seated){assert.ok(v.footHeights?.every(y=>Number.isFinite(y)&&y>=.035&&y<=.13),'Park ankle height: '+v.contact+' '+JSON.stringify(v.footHeights));}
    await page.locator('#game-canvas').evaluate(e=>e.dataset.townSeatSide='1');
    await page.waitForTimeout(500);await page.screenshot({path:join(out,'park-friends-side.jpg'),type:'jpeg',quality:90});
   }
   if(f.invite){
    await page.locator('#phone-btn').click();await page.locator('[data-phone-search]').fill('контакты');await openPhoneApp(page,'contacts','click');
    await page.locator('[data-contact-id='+f.invite+']').click();
    const card=page.locator('[data-contact-invitation]');await card.waitFor();
    await card.getByRole('button',{name:'Хорошо, подойду'}).scrollIntoViewIfNeeded();
    await page.screenshot({path:join(out,'live-invite-offer.jpg'),type:'jpeg',quality:90});
    await card.getByRole('button',{name:'Хорошо, подойду'}).click();
    await card.getByText(/Друг ещё на месте до/).waitFor({timeout:12000});
    await page.screenshot({path:join(out,'live-invite-accepted.jpg'),type:'jpeg',quality:90});
    const saved=openServerFiles(dir).load();assert.equal(saved.contactInbox.items[f.role].find(e=>e.contact===f.invite).invitation.status,'accepted');assert.deepEqual(saved.townLife,f.s.townLife);assert.equal(saved.money,f.s.money);
   }
   if(f.walk){
    // Use real contact UI rather than clicking a possibly occluded projection.
    await page.locator('#phone-btn').click();await page.locator('[data-phone-search]').fill('контакты');await openPhoneApp(page,'contacts','click');
    await page.locator('[data-contact-id='+f.ids[0]+']').click();
    const option=page.getByRole('button',{name:'Пройтись вместе',exact:true});await option.scrollIntoViewIfNeeded({timeout:12000});
    await page.screenshot({path:join(out,'walk-together-menu.jpg'),type:'jpeg',quality:90});
    await option.click();
    await page.waitForFunction(()=>window.townWalkPath?.path?.length>0,undefined,{timeout:10000});
    assert.ok(clockStart,'Clock starts with actual outgoing walk command');await page.waitForTimeout(1200);
    await page.screenshot({path:join(out,'walk-together-motion.jpg'),type:'jpeg',quality:90});
    await page.waitForFunction(()=>window.townWalkCount>=2,undefined,{timeout:18000});
    await page.waitForTimeout(500);
    const gap=await page.locator('#game-canvas').evaluate(e=>Number(e.dataset.townCompanionGap));
    assert.ok(Number.isFinite(gap)&&gap<3.0,'Rendered companion gap: '+gap);info.companionGap=gap;
    await page.screenshot({path:join(out,'walk-together-continuation.jpg'),type:'jpeg',quality:90});
   }
   if(f.interact){
    await page.locator('#game-canvas').click({position:{x:195,y:423}});
    const option=page.getByRole('button',{name:'Спросить о планах',exact:true});
    await option.waitFor({timeout:12000});
    await page.screenshot({path:join(out,'phone.jpg'),type:'jpeg',quality:90});
    await option.click();
    await page.locator('#message').getByText(/Сейчас иду по делам|возвращаюсь домой|Хорошо, что встретились/).waitFor({timeout:10000});
   }
   assert.deepEqual(errors,[]);
   results[name]=info;
   console.log('PASS',name,JSON.stringify(info));
  }catch(e){results[name]={error:String(e),pages:errors};console.log('FAIL',name,String(e));if(page)await page.screenshot({path:join(out,name+'-error.jpg')}).catch(()=>{});}
  finally{await page?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
 }
}finally{await browser.close();writeFileSync(join(out,'results.json'),JSON.stringify(results,null,2));}

if(Object.values(results).some(r=>r.error))process.exitCode=1;
