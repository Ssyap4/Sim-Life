import {createRequire} from 'node:module';
const {chromium}=createRequire(process.env.QA_PLAYWRIGHT_ROOT??import.meta.url)('playwright');
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {initialState} from '../src/shared/protocol.ts';
import {applySocialPlan,advanceSocialPlan} from '../src/shared/socialPlans130.ts';
import {clockAt,gameMinutes} from '../src/shared/life.ts';
import {guestOutings,advanceGuestOuting,applyGuestOuting,outingGroupBowling,outingTeamPool,outingGroupTable} from '../src/shared/guestOutings125.ts';
import {validGuestVisits} from '../src/shared/guestVisits125.ts';
import {approachFor,stationById} from '../src/shared/locations.ts';
import {groupBowlingFrame,GROUP_BOWL_TRAVEL,GROUP_BOWL_DURATION} from '../src/shared/groupBowling132.ts';
import {openServerFiles} from '../server/storage.ts';
import {startServer} from '../server/server.ts';
import WebSocket from 'ws';
import {once} from 'node:events';
import {groupTableView} from '../src/shared/groupTableView132.ts';
import {GROUP_TABLE_SECONDS,GROUP_TABLE_TRAVEL} from '../src/shared/groupTable132.ts';
import {companyReaction} from '../src/shared/venueReactions132.ts';
import {teamPoolFrame,GROUP_POOL_SECONDS,GROUP_POOL_TRAVEL,POOL_CONTACT,POOL_RESULT} from '../src/shared/teamPool132.ts';
function company(station='venue-bowling'){
 let s=initialState();s.clock.minute=900;s.money=100000;
 const p=applySocialPlan(s,'vlad',{type:'social_pub_plan',place:'venue',contacts:['kuzya','yura'],delay:30});assert.ok(p.ok);s=p.state;s.clock=clockAt(s.pubPlan.startAt);s.world.places.vlad='venue';advanceSocialPlan(s,['vlad']);
 const advance=()=>{s.clock=clockAt(Math.max(...guestOutings(s).map(g=>g.arriveAt))+2);advanceGuestOuting(s,['vlad']);};advance();
 const first=s.guestVisits.outing,second=s.guestVisits.secondOuting;
 if(second.station===station){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_switch',contact:second.contact});assert.ok(r.ok);s=r.state;}
 else if(first.station!==station){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_move',contact:first.contact,station});assert.ok(r.ok);s=r.state;advance();}
 Object.assign(s.characters.vlad,approachFor(stationById('venue',station),'vlad'),{pose:'idle',energy:100});
 for(const o of guestOutings(s))o.endAt=o.arriveAt+90;
 // A real extension is needed if the company has less than 78 minutes left.
 const b=s.guestVisits.secondOuting;const a=s.guestVisits.outing;if(Math.min(a.endAt,b.endAt)-gameMinutes(s.clock)<=78){a.endAt+=30;a.extensionMinutes=30;b.endAt+=30;b.extensionMinutes=30;}
 assert.ok(validGuestVisits(s.guestVisits));return s;
}
const out=process.env.QA_OUT??join(tmpdir(),'simourhome-bowling132');mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(tmpdir(),'bowling132-'));let server,browser,peer,now=0;const pool=process.env.QA_GAME==='pool',table=['uno','jenga'].includes(process.env.QA_GAME),pair=pool||table,station=pool?'venue-billiards':table?'venue-'+process.env.QA_GAME:'venue-bowling';const errors=[];
try{
 const s=company(station);if(pair){s.world.places.alina='venue';Object.assign(s.characters.alina,approachFor(stationById('venue',station),'alina'),{pose:'idle',energy:100});}s.autonomy={vlad:'off',alina:'off'};const files=openServerFiles(dir);files.save(s);
 server=await startServer({port:0,host:'127.0.0.1',dataDir:dir,distDir:resolve('dist'),testNoCodes:true,requireSoloArrival:true,taskTimeScale:3,lifeClock:{now:()=>now,tickMs:350}});
 let packets=[];
 if(pair){peer=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');peer.on('message',m=>packets.push(JSON.parse(m.toString())));await once(peer,'open');peer.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));for(let i=0;i<200&&!packets.some(p=>p.type==='ready');i++){const error=packets.find(p=>p.type==='error');if(error)throw Error(JSON.stringify(error));await new Promise(r=>setTimeout(r,100));}assert.ok(packets.some(p=>p.type==='ready'),'peer ready');console.log('QA_PEER_READY');}
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{const Native=window.WebSocket;window.__qaPackets=[];window.__qaSocket=undefined;window.WebSocket=class extends Native{constructor(...a){super(...a);if(this.url.includes('/sync')){window.__qaSocket=this;this.addEventListener('message',e=>{try{window.__qaPackets.push(JSON.parse(e.data));}catch{}});}}};});
 await p.goto('http://127.0.0.1:'+server.port+'/?gfx=safe&cameraQA=1&sideWallsQA=1',{waitUntil:'commit',timeout:120000});
 await p.locator('.enter-button:enabled').waitFor({timeout:90000});await p.locator('[data-role=vlad]').evaluate(e=>e.click());await p.locator('.enter-button').evaluate(e=>e.click());await p.locator('#auth').waitFor({state:'hidden',timeout:120000});await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.cameraPose??'null')?.place==='venue',undefined,{timeout:120000});
 const dismiss=async()=>{for(let i=0;i<8;i++){const c=p.locator('.notice-close').first();if(!await c.isVisible())break;await c.evaluate(el=>el.click());}};
 const shot=async n=>{await dismiss();if(!n.startsWith('01-')){const active=files.load().guestVisits?.outing?.venueMatch;assert.ok(active,'Match ended before capture '+n);const data=await p.evaluate(()=>{const canvas=document.querySelector('#game-canvas');return {guests:canvas.dataset.guestQA,camera:canvas.dataset.cameraPose,actors:JSON.parse(canvas.dataset.yardQA||'{}').actors};});await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:92,timeout:90000,style:'body * {visibility:hidden!important} #game-canvas {visibility:visible!important}'});assert.equal(files.load().guestVisits?.outing?.venueMatch?.taskId,active.taskId,'Match ended during capture '+n);writeFileSync(join(out,n+'.json'),JSON.stringify({guests:data.guests,camera:data.camera,actors:data.actors},null,2));}else await p.screenshot({path:join(out,n+'.jpg'),type:'jpeg',quality:90,timeout:90000});};
 const wait=async(fn,label)=>{for(let i=0;i<400;i++){if(fn())return;await new Promise(r=>setTimeout(r,150));}throw Error('Missing '+label);};
 const advance=async(target)=>{for(let i=0;i<100;i++){const before=gameMinutes(files.load().clock);if(before>=target)return;now+=Math.min(8,target-before)*2000;await wait(()=>gameMinutes(files.load().clock)>before,'clock advance');}throw Error('Clock stalled');};
 console.log('QA_SCENE_READY');await dismiss();await p.locator('#phone-btn').evaluate(e=>e.click());await p.locator('[data-phone-search]').fill('Контакты');await p.locator('[data-phone-app=contacts]').evaluate(e=>e.click());const cupStart=p.locator('[data-venue-cup-start="'+(pair?4:3)+'"]');await cupStart.evaluate(e=>{e.closest('details').open=true;});await cupStart.evaluate(e=>e.click());await wait(()=>files.load().guestVisits?.venueCup?.players.length===(pair?4:3),'cup started');assert.equal(files.load().money,100000);await shot('01-cup');await p.locator('[data-contact-id='+s.guestVisits.outing.contact+']').evaluate(e=>e.click());
 if(pair){
  console.log('QA_CONTACT_READY');await shot(table?'01-table-offer':'01-pool-offer');await p.locator('[data-bowling-company-offer]:enabled').evaluate(e=>e.click());await wait(()=>!!files.load().guestVisits?.bowlingOffer,'pool offer');
  const offer=files.load().guestVisits.bowlingOffer;assert.equal(offer.station,station);peer.send(JSON.stringify({type:'group_bowling_answer',createdAt:offer.createdAt,accept:true}));await wait(()=>packets.some(p=>p.type==='task_started'&&p.role==='alina'),'partner task');const task=packets.find(p=>p.type==='task_started'&&p.role==='alina');peer.send(JSON.stringify({type:'pair_arrival',taskId:task.taskId,group:-task.taskId}));
 }else{ await p.locator('[data-group-bowling]:enabled').evaluate(e=>e.click());await shot('01-confirm');await p.locator('[data-outing-hockey-confirm]:enabled').evaluate(e=>e.click());await p.locator('[data-phone-close]').waitFor({state:'hidden',timeout:60000}); }
 console.log('QA_TASK_REQUESTED');await p.waitForFunction(()=>window.__qaPackets.some(e=>e.type==='task_active'&&e.role==='vlad'),undefined,{timeout:60000});
 console.log('QA_TASK_ACTIVE');const snapshot=files.load(),match=snapshot.guestVisits.outing.venueMatch,group=table?outingGroupTable(snapshot):pool?outingTeamPool(snapshot):outingGroupBowling(snapshot);assert.ok(match?.groupGuest&&group);assert.equal(snapshot.money,100000);
 await p.setViewportSize({width:820,height:650});await p.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='guest-outing');
 const setFrame=async(seconds,player,reach)=>{await p.evaluate(t=>document.querySelector('#game-canvas').dataset.venueTimeQA=String(t),seconds);await p.waitForFunction(({seconds,player,reach})=>{const f=JSON.parse(document.querySelector('#game-canvas').dataset.venueFrameQA||'null');return f&&Math.abs(f.seconds-seconds)<.001&&(!player||f.player===player)&&(reach===undefined||f.reach===reach);},{seconds,player,reach},{timeout:30000});await p.waitForTimeout(450);};
 await setFrame(21);
 await p.waitForFunction(()=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').filter(v=>v.visible).length===2,undefined,{timeout:30000});await shot('02-company');
 if(table){const span=(GROUP_TABLE_SECONDS-2*GROUP_TABLE_TRAVEL)/group.turns.length;assert.equal(group.players.length,4);for(const id of group.players){const i=group.turns.findIndex(r=>r.player===id);if(i<0)continue;const t=GROUP_TABLE_TRAVEL+(i+.36)*span;await setFrame(t,id,true);if(id.startsWith('guest:'))await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact===id.slice(6)&&v.arenaReach&&v.seated>.99),id,{timeout:15000});const gap=await p.evaluate(id=>{const c=document.querySelector('#game-canvas');return id.startsWith('guest:')?JSON.parse(c.dataset.guestQA||'[]').find(g=>g.contact===id.slice(6))?.arenaGap:JSON.parse(c.dataset.yardQA||'{}').actors?.[id]?.tableGrip;},id);assert.ok(Number.isFinite(gap),'Missing table hand telemetry for '+id);console.log('TABLE132_HAND',id,gap);await shot('03-table-'+id.replace(':','-'));}await setFrame(GROUP_TABLE_TRAVEL+(group.turns.length-.08)*span);await shot('04-table-result');console.log('TABLE132_RESULT',JSON.stringify(groupTableView(group,GROUP_TABLE_TRAVEL+(group.turns.length-.08)*span)));}else if(pool){const span=(GROUP_POOL_SECONDS-2*GROUP_POOL_TRAVEL)/group.shots.length;
 const gripCheck=async(id,contact=false)=>{
  const grip=await p.evaluate(id=>{const c=document.querySelector('#game-canvas');return id.startsWith('guest:')?JSON.parse(c.dataset.guestQA||'[]').find(g=>g.contact===id.slice(6))?.cueGrip:JSON.parse(c.dataset.yardQA||'{}').actors?.[id]?.poolGrip;},id);
  assert.ok(grip,'Missing rendered grip for '+id);assert.ok(grip.palmDown<-.95,'Bridge palm rotated up: '+id);assert.ok(grip.grip<.015,'Cue detached from rear palm: '+id);assert.ok(grip.bridge<.095,'Cue misses support hand: '+id);assert.ok(grip.bridgeHeight>.87&&grip.bridgeHeight<1.10,'Support hand above/below table: '+id);assert.ok(grip.tip>=.035&&grip.tip<(contact?.09:.14),'Cue tip misses ball: '+id+' '+grip.tip);console.log('POOL_GRIP132',id,contact?'contact':'aim',JSON.stringify(grip));
 };
 for(const id of group.teams.flat()){const i=group.shots.findIndex(r=>r.player===id);if(i<0)continue;const seconds=GROUP_POOL_TRAVEL+(i+.52)*span;await setFrame(seconds,id,true);if(id.startsWith('guest:'))await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact===id.slice(6)&&v.cue),id,{timeout:15000});await gripCheck(id);await shot('03-pool-aim-'+id.replace(':','-'));await p.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='guest-outing-side');await p.waitForTimeout(500);await shot('03-pool-grip-'+id.replace(':','-'));await p.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='guest-outing');}const shooter=group.shots[0].player;await setFrame(GROUP_POOL_TRAVEL+span*(POOL_CONTACT-.0001),shooter,true);await gripCheck(shooter,true);await p.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='guest-outing-side');await p.waitForTimeout(500);await shot('04-pool-contact');await p.evaluate(()=>document.querySelector('#game-canvas').dataset.wallView='guest-outing');const seconds=GROUP_POOL_TRAVEL+span*.72;await setFrame(seconds);await shot('04-pool-motion');}else{const step=(GROUP_BOWL_DURATION-2*GROUP_BOWL_TRAVEL)/group.turns.length;
 for(const id of group.players){const i=group.turns.findIndex(r=>r.player===id),seconds=GROUP_BOWL_TRAVEL+(i+.15)*step;await setFrame(seconds,id,true);if(id.startsWith('guest:'))await p.waitForFunction(id=>JSON.parse(document.querySelector('#game-canvas').dataset.guestQA||'[]').some(v=>v.contact===id.slice(6)&&v.arenaReach),id,{timeout:15000});await shot('03-'+id.replace(':','-'));console.log('BOWLING132_FRAME',id,JSON.stringify(groupBowlingFrame(group,seconds)),await p.evaluate(()=>document.querySelector('#game-canvas').dataset.guestQA));}
 }
 // Result-phase captures use the exact same deterministic match as the scene.
 const participants=pool?group.teams.flat():group.players,turns=pool?group.shots:group.turns,span=110/turns.length,threshold=pool?POOL_RESULT:table?.65:.68;
 const verifyReaction=async(t,name)=>{
  await setFrame(t);
  const expected=Object.fromEntries(participants.map(id=>[id,companyReaction(group,t,id)?.kind??null]));
  await p.waitForFunction(expected=>{
   const c=document.querySelector('#game-canvas'),a=JSON.parse(c.dataset.yardQA||'{}').actors,g=JSON.parse(c.dataset.guestQA||'[]');
   return Object.entries(expected).every(([id,kind])=>(id.startsWith('guest:')?g.find(x=>x.contact===id.slice(6))?.venueReaction:a?.[id]?.venueReaction)===kind);
  },expected,{timeout:15000});
  console.log('COMPANY_REACTION132',name,JSON.stringify(expected));await shot(name);
 };
 const mid=turns.findIndex((turn,i)=>i>1&&i<turns.length-1&&(pool?turn.points>0&&!turn.scratch:table?process.env.QA_GAME==='jenga'?!turn.collapsed:typeof turn.card?.value==='string'||turn.calledUno:turn.pins===10));
 if(mid>=0){await verifyReaction(20+(mid+(threshold+1)/2)*span,'05-reaction-turn');}
 if(table&&process.env.QA_GAME==='jenga')await verifyReaction(20+(turns.length-1+.4)*span,'06-reaction-suspense');
 await verifyReaction(20+(turns.length-1+(threshold+1)/2)*span,'07-reaction-final');
 assert.deepEqual(errors,[]);console.log(table?'TABLE132_BROWSER_OK':pool?'POOL132_BROWSER_OK':'BOWLING132_BROWSER_OK');
}finally{peer?.terminate();await browser?.close();await server?.close();rmSync(dir,{recursive:true,force:true});}
