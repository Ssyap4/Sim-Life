import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type CharacterId,type ServerPacket} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {advanceLife} from '../life';
import {applyFlagship} from '../flagship';
import {clientOutcome} from '../../src/shared/flagshipClients';
import {validFlagship} from '../../src/shared/flagship';
import {levelXP} from '../../src/shared/education';
import {advanceWorkMessages,applyWorkMessage,workMailbox,unreadWorkMessages,validWorkMessages,workContent,workMessageClosed,workRelatedOffers} from '../../src/shared/workMessages';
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
 assert.equal(count,54);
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
