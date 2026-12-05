import {advanceSalonInbox,salonRequestList,salonRequestDecision} from '../../src/shared/salonInbox';
import {collectReviews,audienceReviewText,focusTopic,UPDATE_FOCUSES} from '../../src/shared/productMarket';
import {customProductId,type Product} from '../../src/shared/ownProducts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type CharacterId,type ServerPacket} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {advanceLife} from '../life';
import {applyFlagship} from '../flagship';
import {clientOutcome} from '../../src/shared/flagshipClients';
import {validFlagship} from '../../src/shared/flagship';
import {levelXP} from '../../src/shared/education';
import {advanceWorkMessages,applyWorkMessage,workMailbox,unreadWorkMessages,validWorkMessages,workContent,workMessageClosed,workRelatedOffers,deliveryMessageGroup} from '../../src/shared/workMessages';
import {WORK_MESSAGE_SCENARIOS} from '../../src/shared/workMessageContent';
import {openServerFiles} from '../storage';
import {startServer} from '../server';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import WebSocket from 'ws';
import {initialSalon,validSalon,salonTrust,salonCustomerSpec} from '../../src/shared/salon';
import {initialGeneratedSalonDirectory,allocateGeneratedSalonClient} from '../../src/shared/salonGenerated';

const accepted=(role:CharacterId)=>{const s=initialState();s.clock=clockAt(600);const r=applyFlagship(s,role,{type:'flagship_accept',contract:role==='vlad'?'coffee-site':'care-first'});assert.ok(r.ok);return r.state;};
const incoming=(role:CharacterId)=>advanceLife(accepted(role),31,[role]);
test('Work inbox starts empty, only online owner receives one real project message after delay during business hours',()=>{
 const s=accepted('vlad');assert.equal(workMailbox(s,'vlad').items.length,0);
 const offline=advanceLife(s,31,[]);assert.equal(workMailbox(offline,'vlad').items.length,0);
 const early=advanceLife(s,29,['vlad']);assert.equal(workMailbox(early,'vlad').items.length,0);
 const t=advanceLife(early,1,['vlad']);const m=workMailbox(t,'vlad').items[0];assert.equal(m.contact,'coffee-site');assert.equal(m.channel,'mail');assert.equal(m.source,'project');assert.equal(unreadWorkMessages(t,'vlad','mail').length,1);assert.equal(workMailbox(t,'alina').items.length,0);
 const later=advanceLife(t,1440,['vlad']);assert.equal(workMailbox(later,'vlad').items.length,1);assert.ok(validWorkMessages(later.workMessages));
 assert.equal(applyWorkMessage(t,'alina',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
 assert.equal(t.money,s.money);
});
test('Read, three answer outcomes, bounded deltas, no money or deadline effects, repeated answer rejected',()=>{
 for(const role of ['vlad','alina'] as const)for(const choice of [0,1,2]){
  let s=incoming(role);const m=workMailbox(s,role).items[0],project=structuredClone(s.flagship[role].project);
  const read=applyWorkMessage(s,role,{type:'work_message_read',id:m.id});assert.ok(read.ok);s=read.state;assert.equal(unreadWorkMessages(s,role).length,0);
  assert.equal(applyWorkMessage(s,role,{type:'work_message_reply',id:m.id,choice:3}).ok,false);
  const result=applyWorkMessage(s,role,{type:'work_message_reply',id:m.id,choice,trust:1000,reputation:1000});assert.ok(result.ok);
  const t=result.state,reply=workMailbox(t,role).items[0];assert.equal(reply.reply,choice);assert.equal(reply.trustDelta,[3,0,-4][choice]);assert.equal(reply.reputationDelta,[1,0,-1][choice]);
  assert.equal(t.flagship[role].clients![m.contact].trust,50+[3,0,-4][choice]);assert.equal(t.flagship[role].clients![m.contact].completed,0);assert.equal(t.flagship[role].reputation,50+[1,0,-1][choice]);assert.deepEqual(t.flagship[role].project,project);assert.equal(t.money,s.money);
  assert.ok(validFlagship(t.flagship));assert.ok(validWorkMessages(t.workMessages));assert.equal(applyWorkMessage(t,role,{type:'work_message_reply',id:m.id,choice:0}).ok,false);
 }
});
test('Completed client message, actual trust at cap, no false job completion, expiry and cancellation neutral',()=>{
 let s=initialState();s.clock=clockAt(800);clientOutcome(s,'vlad','portfolio-web',600,90,7000,0,false,false);s.flagship.vlad.clients!['portfolio-web'].trust=99;s.flagship.vlad.reputation=100;
 advanceWorkMessages(s,['vlad']);const m=workMailbox(s,'vlad').items[0];assert.equal(m.source,'delivery');assert.equal(m.channel,'sms');
 const r=applyWorkMessage(s,'vlad',{type:'work_message_reply',id:m.id,choice:0});assert.ok(r.ok);assert.equal(workMailbox(r.state,'vlad').items[0].trustDelta,1);assert.equal(workMailbox(r.state,'vlad').items[0].reputationDelta,0);
 s.clock=clockAt(m.at+7*1440);assert.ok(workMessageClosed(s,'vlad',m));assert.equal(applyWorkMessage(s,'vlad',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
 const t=incoming('alina'),id=workMailbox(t,'alina').items[0].id;t.flagship.alina.project=null;assert.ok(workMessageClosed(t,'alina',workMailbox(t,'alina').items[0]));assert.equal(applyWorkMessage(t,'alina',{type:'work_message_reply',id,choice:0}).ok,false);
});
test('Real generated salon customer receives SMS and trust change uses existing salon record',()=>{
 const s=initialState();s.clock=clockAt(800);
 const g=allocateGeneratedSalonClient(initialGeneratedSalonDirectory(123),1)!;
 const id=g.profile.id;s.salon={...initialSalon(),owned:{day:1},generated:g.directory,inbox:{lastDay:1,pending:[],accepted:[id]},completed:1,revenue:2000};
 const service=salonCustomerSpec(s.salon,id).service;
 const visit={client:id,service,at:600,before:40,after:80,quality:90,pay:2000};
 s.salon.history=[visit];s.salon.clients={[id]:{visits:1,revenue:2000,last:visit,trust:70}};
 assert.ok(validSalon(s.salon));advanceWorkMessages(s,['alina']);const m=workMailbox(s,'alina').items[0];assert.equal(m.contact,id);assert.equal(m.source,'salon');assert.equal(m.channel,'sms');
 const r=applyWorkMessage(s,'alina',{type:'work_message_reply',id:m.id,choice:0});assert.ok(r.ok);assert.equal(salonTrust(r.state,id),73);assert.ok(validSalon(r.state.salon!));assert.equal(r.state.money,s.money);
});
test('Save reload preserves message identity and reply, legacy state restores empty mailbox',()=>{
 const s=incoming('vlad'),m=workMailbox(s,'vlad').items[0],dir=mkdtempSync(join(tmpdir(),'work-msg-123-'));
 try{const files=openServerFiles(dir);files.save(s);let loaded=files.load();assert.deepEqual(loaded.workMessages,s.workMessages);assert.deepEqual(workContent(workMailbox(loaded,'vlad').items[0]),workContent(m));
 const r=applyWorkMessage(loaded,'vlad',{type:'work_message_reply',id:m.id,choice:2});assert.ok(r.ok);files.save(r.state);loaded=files.load();assert.equal(workMailbox(loaded,'vlad').items[0].reply,2);assert.equal(applyWorkMessage(loaded,'vlad',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
 const old=initialState();delete old.workMessages;files.save(old);assert.equal(workMailbox(files.load(),'vlad').items.length,0);}
 finally{rmSync(dir,{recursive:true,force:true});}
});
test('All authored templates have distinctive text and three complete dialogue branches',()=>{
 const prompts=new Set<string>();let count=0;
 for(const entries of Object.values(WORK_MESSAGE_SCENARIOS))for(const [subject,prompt,replies,feedback] of entries){assert.ok(subject.length>5&&prompt.length>25&&!prompts.has(prompt));prompts.add(prompt);assert.equal(new Set(replies).size,3);assert.equal(new Set(feedback).size,3);count++;}
 assert.equal(count,83);
});
function wait(ws:WebSocket,predicate:(p:ServerPacket)=>boolean){return new Promise<ServerPacket>((resolve,reject)=>{const timer=setTimeout(()=>{ws.off('message',on);reject(Error('Packet timeout'));},5000);function on(raw:WebSocket.RawData){const p=JSON.parse(raw.toString()) as ServerPacket;if(predicate(p)){clearTimeout(timer);ws.off('message',on);resolve(p);}}ws.on('message',on);});}
test('Real authenticated sockets: partner cannot answer, owner reads and replies, both snapshots and disk reflect only one mutation',async()=>{
 const s=incoming('vlad'),m=workMailbox(s,'vlad').items[0],dir=mkdtempSync(join(tmpdir(),'work-mail-socket-'));openServerFiles(dir).save(s);
 const server=await startServer({port:0,dataDir:dir,testNoCodes:true});const sockets:WebSocket[]=[];
 async function connect(role:CharacterId){const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');sockets.push(ws);await once(ws,'open');const ready=wait(ws,p=>p.type==='ready');ws.send(JSON.stringify({type:'auth',role,code:'TEST-LOCAL-NO-CODES'}));await ready;return ws;}
 try{const v=await connect('vlad'),a=await connect('alina');const denied=wait(a,p=>p.type==='error');a.send(JSON.stringify({type:'work_message_reply',id:m.id,choice:0,role:'vlad'}));await denied;
 const seen=wait(v,p=>p.type==='snapshot'&&workMailbox(p.state,'vlad').items[0].read);v.send(JSON.stringify({type:'work_message_read',id:m.id}));await seen;
 const reply=wait(a,p=>p.type==='snapshot'&&workMailbox(p.state,'vlad').items[0].reply===0);v.send(JSON.stringify({type:'work_message_reply',id:m.id,choice:0}));await reply;
 const rejected=wait(v,p=>p.type==='error');v.send(JSON.stringify({type:'work_message_reply',id:m.id,choice:0}));await rejected;
 const saved=openServerFiles(dir).load();assert.equal(saved.flagship.vlad.clients![m.contact].trust,53);assert.equal(saved.flagship.vlad.reputation,51);
 }finally{for(const socket of sockets)socket.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('One delayed continuation follows a real answer, repairs trust, remains in same channel, and cannot repeat',()=>{
 for(const role of ['vlad','alina'] as const)for(const choice of [0,2]){
  let s=incoming(role),root=workMailbox(s,role).items[0];
  const reply=applyWorkMessage(s,role,{type:'work_message_reply',id:root.id,choice});assert.ok(reply.ok);s=reply.state;root=workMailbox(s,role).items[0];
  assert.ok(root.answeredAt!==undefined);
  s=advanceLife(s,120,[role]);assert.equal(workMailbox(s,role).items.length,1,'same day limit');
  s.clock=clockAt(root.at+1440);advanceWorkMessages(s,[role]);
  const child=workMailbox(s,role).items[1];assert.equal(child.parent,root.id);assert.equal(child.channel,root.channel);assert.equal(child.contact,root.contact);assert.equal(child.group.includes('Repair'),choice===2);assert.ok(validWorkMessages(s.workMessages));
  const before=s.flagship[role].clients![root.contact].trust,rep=s.flagship[role].reputation;
  const r=applyWorkMessage(s,role,{type:'work_message_reply',id:child.id,choice:0});assert.ok(r.ok);s=r.state;
  assert.equal(s.flagship[role].clients![root.contact].trust,before+2);assert.equal(s.flagship[role].reputation,rep);
  assert.equal(applyWorkMessage(s,role,{type:'work_message_reply',id:child.id,choice:0}).ok,false);
  const dir=mkdtempSync(join(tmpdir(),'thread-123-'));try{const files=openServerFiles(dir);files.save(s);s=files.load();assert.ok(validWorkMessages(s.workMessages));assert.equal(workMailbox(s,role).items[1].parent,root.id);}finally{rmSync(dir,{recursive:true,force:true});}
  s.clock=clockAt(root.at+2880);advanceWorkMessages(s,[role]);assert.equal(workMailbox(s,role).items.length,2,'no third round');
  const corrupt=structuredClone(s.workMessages!);corrupt[role].items[1].parent=99;assert.equal(validWorkMessages(corrupt),false);
 }
});
test('Eligible real referral arrives by mail, links to gated career offer, never accepts or charges by replying',()=>{
 const s=initialState();s.clock=clockAt(1440+600);s.flagship.vlad.completed=1;
 clientOutcome(s,'vlad','coffee-site',600,95,5000,0,false,false);
 s.education.characters.vlad.xp.technology=levelXP(2);
 advanceWorkMessages(s,['vlad']);const m=workMailbox(s,'vlad').items[0];assert.equal(m.source,'offer');assert.equal(m.offer,'ref-bakery');assert.equal(m.channel,'mail');assert.ok(validWorkMessages(s.workMessages));
 const money=s.money,rep=s.flagship.vlad.reputation,trust=s.flagship.vlad.clients!['coffee-site'].trust;
 const reply=applyWorkMessage(s,'vlad',{type:'work_message_reply',id:m.id,choice:0});assert.ok(reply.ok);
 const t=reply.state;assert.equal(t.money,money);assert.equal(t.flagship.vlad.project,null);assert.equal(t.flagship.vlad.reputation,rep+1);assert.equal(t.flagship.vlad.clients!['coffee-site'].trust,Math.min(100,trust+3));
 assert.deepEqual(workRelatedOffers(t,'vlad',workMailbox(t,'vlad').items[0]).map(c=>c.id),['ref-bakery']);
 const accepted=applyFlagship(t,'vlad',{type:'flagship_accept',contract:'ref-bakery'});assert.ok(accepted.ok);assert.equal(accepted.state.flagship.vlad.project?.contract,'ref-bakery');
 const bad=structuredClone(t);bad.education.characters.vlad.xp.technology=0;
 assert.equal(workRelatedOffers(bad,'vlad',workMailbox(bad,'vlad').items[0]).length,0);
 const forged=structuredClone(t.workMessages!);forged.vlad.items[0].offer='ref-friend';assert.equal(validWorkMessages(forged),false);
});
test('Skills and trust gate offers, with no unsolicited contact from unknown clients',()=>{
 const s=initialState();s.clock=clockAt(3*1440+600);s.flagship.alina.completed=1;
 clientOutcome(s,'alina','care-first',600,95,5000,0,false,false);
 advanceWorkMessages(s,['alina']);assert.ok(workMailbox(s,'alina').items.every(m=>m.source!=='offer'));
 s.education.characters.alina.xp.practical=levelXP(2);s.clock=clockAt(4*1440+600);advanceWorkMessages(s,['alina']);assert.ok(workMailbox(s,'alina').items.some(m=>m.source==='offer'));
});

test('Salon SMS uses real generated inquiry, saves or declines exactly once without booking or payment; defer preserves request',()=>{
 for(const choice of [0,1,2]){
  const s=initialState();s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1},completed:6,stock:12};
  advanceSalonInbox(s);const request=salonRequestList(s)[0];assert.ok(request);advanceWorkMessages(s,['alina']);
  const m=workMailbox(s,'alina').items[0];assert.equal(m.source,'inquiry');assert.equal(m.contact,request.id);assert.ok(m.detail?.includes(String(request.profile.budget)));assert.ok(validWorkMessages(s.workMessages));
  assert.equal(applyWorkMessage(s,'vlad',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
  const r=applyWorkMessage(s,'alina',{type:'work_message_reply',id:m.id,choice});assert.ok(r.ok);
  const t=r.state;assert.equal(t.money,s.money);assert.equal(t.salon?.booking,undefined);assert.deepEqual(t.salon?.queue,s.salon?.queue);
  assert.equal(t.salon?.inbox?.accepted.includes(request.id),choice===0);assert.equal(salonRequestList(t).some(x=>x.id===request.id),choice===1);
  assert.equal(t.flagship.alina.reputation,s.flagship.alina.reputation);assert.ok(validSalon(t.salon!));assert.ok(validWorkMessages(t.workMessages));
  assert.equal(applyWorkMessage(t,'alina',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
  const external=structuredClone(s);assert.equal(salonRequestDecision(external,'alina',request.id,true),undefined);assert.ok(workMessageClosed(external,'alina',m));assert.equal(applyWorkMessage(external,'alina',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
  const expired=structuredClone(s);expired.clock=clockAt(5*1440+600);assert.ok(workMessageClosed(expired,'alina',m));
 }
});
test('Actual product reviews generate mail from the existing author; reply changes reputation but not sales, rating or requests',()=>{
 for(const choice of [0,1,2]){
  const s=initialState();s.clock=clockAt(2*1440+600);const p:Product={feature:0,price:399,status:'live',quality:90,version:1,invested:5500,revenue:3990,sales:10,publishedAt:600,lastDay:2,lastUpdateAt:600,lastSales:5,promoUntil:0,promotedAt:0,review:'Хорошо'};
  collectReviews('cozy-pets',p,2,5);s.flagship.vlad.products={'cozy-pets':p};assert.ok(validFlagship(s.flagship));
  advanceWorkMessages(s,['vlad']);const m=workMailbox(s,'vlad').items[0],review=p.market!.reviews.at(-1)!;assert.equal(m.source,'review');assert.equal(m.contact,'cozy-pets');assert.equal(m.name,review.author);assert.ok(m.detail?.includes(review.text));assert.ok(validWorkMessages(s.workMessages));
  const result=applyWorkMessage(s,'vlad',{type:'work_message_reply',id:m.id,choice});assert.ok(result.ok);const t=result.state;
  assert.deepEqual(t.flagship.vlad.products,s.flagship.vlad.products);assert.equal(t.money,s.money);assert.equal(t.flagship.vlad.reputation,s.flagship.vlad.reputation+[1,0,-1][choice]);assert.ok(validWorkMessages(t.workMessages));
  t.clock=clockAt(3*1440+600);advanceWorkMessages(t,['vlad']);assert.equal(workMailbox(t,'vlad').items.length,1);
  const closed=structuredClone(s);closed.flagship.vlad.products!['cozy-pets']!.status='retired';assert.ok(workMessageClosed(closed,'vlad',m));assert.equal(applyWorkMessage(closed,'vlad',{type:'work_message_reply',id:m.id,choice:0}).ok,false);
 }
});
test('Paid salon staff and assigned in-house specialist send contextual messages with no new cost or hidden task mutation',()=>{
 const s=initialState();s.clock=clockAt(600);s.salon={...initialSalon(),owned:{day:1,studioDay:1},spent:850,team:{autoContacts:false,payroll:850,employees:{administrator:{hired:true,shiftDay:1,shifts:1,handled:0,handledDay:0,dailyHandled:0,assisted:0}}}};
 advanceWorkMessages(s,['alina']);const m=workMailbox(s,'alina').items[0];assert.equal(m.source,'staff');assert.equal(m.name,'Мария');assert.ok(validWorkMessages(s.workMessages));
 const r=applyWorkMessage(s,'alina',{type:'work_message_reply',id:m.id,choice:0});assert.ok(r.ok);assert.deepEqual(r.state.salon,s.salon);assert.equal(r.state.money,s.money);
 const off=structuredClone(s);delete off.workMessages;off.clock=clockAt(1440+600);advanceWorkMessages(off,['alina']);assert.equal(workMailbox(off,'alina').items.length,0);
 const v=initialState();v.clock=clockAt(600);v.flagship.vlad.studio={name:'Куборь Диджитал',foundedAt:0,completed:0,revenue:0,spent:54000,expandedAt:0,team:{frontend:true}};
 v.flagship.vlad.project={id:1,contract:'own:pet-app',accepted:600,deadline:15000,scores:[],spent:550,studioHelp:{stage:0,specialist:'frontend',inHouse:true}};
 advanceWorkMessages(v,['vlad']);const mail=workMailbox(v,'vlad').items[0];assert.equal(mail.source,'staff');assert.equal(mail.name,'Михаил');assert.ok(validWorkMessages(v.workMessages));
 const done=applyWorkMessage(v,'vlad',{type:'work_message_reply',id:mail.id,choice:0});assert.ok(done.ok);assert.deepEqual(done.state.flagship.vlad,v.flagship.vlad);assert.equal(done.state.money,v.money);
 const noAssignment=structuredClone(v);delete noAssignment.workMessages;delete noAssignment.flagship.vlad.project!.studioHelp;advanceWorkMessages(noAssignment,['vlad']);assert.equal(workMailbox(noAssignment,'vlad').items.length,0);
});

test('Recorded missed deadlines, dissatisfaction and rare gratitude determine real delivery messages, never imaginary outcomes',()=>{
 for(const role of ['vlad','alina'] as const){
  const cases=[{quality:95,late:true,expected:role+'LateAfter'},{quality:55,late:false,expected:role+'ProblemAfter'},{quality:95,late:false,expected:role+'ThanksAfter'}];
  for(const entry of cases){
   const s=initialState();s.clock=clockAt(840);const contract=role==='vlad'?'coffee-site':'care-first';
   clientOutcome(s,role,contract,540,entry.quality,5000,0,entry.late,false);advanceWorkMessages(s,[role]);
   const m=workMailbox(s,role).items[0];assert.equal(m.group,entry.expected);assert.ok(validWorkMessages(s.workMessages));
   const previous=s.flagship[role].clients![contract].trust;
   const r=applyWorkMessage(s,role,{type:'work_message_reply',id:m.id,choice:0});assert.ok(r.ok);assert.equal(r.state.flagship[role].clients![contract].trust,Math.min(100,previous+3));assert.equal(r.state.money,s.money);
  }
 }
 assert.equal(deliveryMessageGroup('alina',true,60,'',540),'alinaTrainingProblemAfter');
 assert.equal(deliveryMessageGroup('alina',true,95,'срок был нарушен',540),'alinaTrainingLateAfter');
 assert.equal(deliveryMessageGroup('alina',true,95,'',540),'alinaTrainingThanksAfter');
 assert.equal(deliveryMessageGroup('vlad',false,85,'В следующий раз хотелось бы лучше учесть мои приоритеты.',540),'vladPriorityAfter');
});
test('Personal salon stories require actual repeat visits; no imaginary gratitude after poor result',()=>{
 for(const [visits,quality,group] of [[1,95,'salonAfter'],[2,85,'salonPersonalAfter'],[3,95,'salonThanksAfter'],[3,50,'salonProblemAfter']] as const){
  const s=initialState();s.clock=clockAt(840);const g=allocateGeneratedSalonClient(initialGeneratedSalonDirectory(123),1)!;
  const id=g.profile.id;s.salon={...initialSalon(),owned:{day:1},generated:g.directory,inbox:{lastDay:1,pending:[],accepted:[id]},completed:visits,revenue:2000*visits};
  const visit={client:id,service:salonCustomerSpec(s.salon,id).service,at:600,before:40,after:80,quality,pay:2000};
  s.salon.history=[visit];s.salon.clients={[id]:{visits,revenue:2000*visits,last:visit,trust:70}};
  advanceWorkMessages(s,['alina']);const m=workMailbox(s,'alina').items[0];assert.equal(m.group,group);assert.ok(validWorkMessages(s.workMessages));
 }
});
test('Repeated same category rotates scenario rather than repeating same text; cancelled delivery never gets a congratulatory message',()=>{
 const s=initialState();s.clock=clockAt(840);clientOutcome(s,'vlad','coffee-site',540,95,5000,0,false,false);advanceWorkMessages(s,['vlad']);const first=workMailbox(s,'vlad').items[0];
 s.clock=clockAt(1440+840);clientOutcome(s,'vlad','coffee-site',1440+540,95,5000,0,false,false);advanceWorkMessages(s,['vlad']);
 const second=workMailbox(s,'vlad').items[1];assert.equal(first.group,second.group);assert.notEqual(first.variant,second.variant);assert.notEqual(workContent(first)[1],workContent(second)[1]);
 const cancelled=initialState();cancelled.clock=clockAt(840);clientOutcome(cancelled,'vlad','coffee-site',300,95,5000,0,false,false);clientOutcome(cancelled,'vlad','coffee-site',540,90,0,0,false,true);advanceWorkMessages(cancelled,['vlad']);assert.equal(workMailbox(cancelled,'vlad').items.length,0);
});
test('All ten custom genres have distinct review topics; every rating has four voices, no market accounting changes',()=>{
 const genres=['sim','strategy','racing','adventure','puzzle','coop','utility','finance','learning','social'] as const;
 for(const f of UPDATE_FOCUSES)assert.equal(new Set(genres.map(g=>focusTopic(customProductId(g,'small',1),f))).size,10);
 for(const genre of genres)for(const stars of [1,2,3,4,5])for(const f of UPDATE_FOCUSES){
  const id=customProductId(genre,'small',1),texts=[0,1,2,3].map(seed=>audienceReviewText(id,f,stars,seed));assert.equal(new Set(texts).size,4);assert.ok(texts.every(t=>t.includes(focusTopic(id,f))&&t.length<=240));
 }
});
