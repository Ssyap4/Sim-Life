import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CONTACT_TOPICS,VISIT_TOPICS,applyContactExchange,contactHistory,validContactMailbox,orderedContacts,CONTACT_HISTORY_LIMIT} from '../../src/shared/contactPhone125';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {phoneSearch} from '../../src/phoneLauncher';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';
import {startServer} from '../server';
import WebSocket from 'ws';
import {once} from 'node:events';
import type {ServerPacket} from '../../src/shared/protocol';
test('each approved contact has eleven unique topics, three distinct replies, and works for both players',()=>{
 assert.equal(Object.keys(CONTACT_TOPICS).length,8);
 for(const id of CLOSE_CONTACT_IDS){
  const t=CONTACT_TOPICS[id];assert.equal(t.length,11);assert.equal(new Set(t.map(x=>x.id)).size,11);
  for(const x of t){assert.equal(new Set(x.replies).size,3);
   for(const role of ['vlad','alina'] as const)for(const channel of ['sms','call'] as const){
    const s=initialState(),r=applyContactExchange(s,role,{type:'contact_exchange',contact:id,topic:x.id,channel});
    assert.ok(r.ok);assert.ok(validContactMailbox(r.state.contactMailbox));assert.equal(contactHistory(r.state,role,id).length,1);assert.equal(contactHistory(r.state,role==='vlad'?'alina':'vlad',id).length,0);
    assert.deepEqual(r.state.characters,s.characters);assert.equal(r.state.money,s.money);assert.deepEqual(r.state.relationship,s.relationship);
   }
  }
 }
 assert.equal(orderedContacts('vlad')[0],'kuzya');assert.equal(orderedContacts('alina')[0],'alisa');assert.ok(phoneSearch('позвонить').includes('contacts'));
});
test('invalid actions, spoofing, repetition and bond farming do not affect other roles',()=>{
 const s=initialState(),c={type:'contact_exchange',contact:'kuzya',channel:'sms',topic:'games',role:'alina'};
 for(const command of [{...c,contact:'random'},{...c,topic:'romance'},{...c,channel:'video'},{...c,topic:'money'}])assert.equal(applyContactExchange(s,'vlad',command).ok,false);
 const r=applyContactExchange(s,'vlad',c);assert.ok(r.ok);
 assert.equal(r.state.closeContacts!.bonds.kuzya.vlad.closeness,76);assert.equal(r.state.closeContacts!.bonds.kuzya.alina.closeness,45);
 const same=applyContactExchange(r.state,'vlad',c);assert.ok(same.ok);assert.equal(same.state,r.state);
 const other=applyContactExchange(r.state,'vlad',{...c,topic:'tech'});assert.ok(other.ok);assert.equal(other.state.closeContacts!.bonds.kuzya.vlad.closeness,76);
});
test('mum responds to real dog hunger and hygiene without altering needs, stock or relationship',()=>{
 const s=initialState();s.pets.verdell.satiety=20;
 const c={type:'contact_exchange',contact:'alinaMom',channel:'call',topic:'dog'};
 const r=applyContactExchange(s,'alina',c);assert.ok(r.ok);assert.match(contactHistory(r.state,'alina','alinaMom')[0].reply,/проголодался/);assert.deepEqual(r.state.pets,s.pets);
 s.pets.verdell.satiety=80;s.pets.verdell.cleanliness=20;
 const clean=applyContactExchange(s,'vlad',c);assert.ok(clean.ok);assert.match(contactHistory(clean.state,'vlad','alinaMom')[0].reply,/искупать/);
});
test('bounded history and save migration; histories remain independent on restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'contact-phone-125-'));try{
  const files=openServerFiles(dir);let s=initialState();delete s.contactMailbox;files.save(s);s=files.load();assert.ok(validContactMailbox(s.contactMailbox));
  for(let i=0;i<CONTACT_HISTORY_LIMIT+3;i++){s.clock.minute=i;const r=applyContactExchange(s,'vlad',{type:'contact_exchange',contact:'kuzya',channel:'sms',topic:'games'});assert.ok(r.ok);s=r.state;}
  assert.equal(s.contactMailbox!.items.vlad.length,CONTACT_HISTORY_LIMIT);assert.equal(s.contactMailbox!.items.alina.length,0);assert.ok(validContactMailbox(s.contactMailbox));files.save(s);assert.deepEqual(files.load().contactMailbox,s.contactMailbox);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
function wait(ws:WebSocket,predicate:(p:ServerPacket)=>boolean){return new Promise<ServerPacket>((resolve,reject)=>{const timeout=setTimeout(()=>{ws.off('message',on);reject(Error('Packet timeout'));},5000);function on(raw:WebSocket.RawData){const p=JSON.parse(raw.toString()) as ServerPacket;if(predicate(p)){clearTimeout(timeout);ws.off('message',on);resolve(p);}}ws.on('message',on);});}
test('real socket command sends authored reply, authenticated role cannot be spoofed, persistence is real',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'contact-socket-125-'));const server=await startServer({port:0,dataDir:dir,testNoCodes:true});const ws=new WebSocket('ws://127.0.0.1:'+server.port+'/sync');
 try{await once(ws,'open');const ready=wait(ws,p=>p.type==='ready');ws.send(JSON.stringify({type:'auth',role:'alina',code:'TEST-LOCAL-NO-CODES'}));await ready;
 const snap=wait(ws,p=>p.type==='snapshot'&&contactHistory(p.state,'alina','alinaMom').length===1);
 ws.send(JSON.stringify({type:'contact_exchange',contact:'alinaMom',channel:'sms',topic:'dog',role:'vlad'}));await snap;
 const follow=wait(ws,p=>p.type==='snapshot'&&!!contactHistory(p.state,'alina','alinaMom')[0]?.followup);
 ws.send(JSON.stringify({type:'contact_exchange_continue',contact:'alinaMom',channel:'sms',id:1,choice:2,role:'vlad'}));await follow;
 const s=openServerFiles(dir).load();assert.equal(contactHistory(s,'alina','alinaMom').length,1);assert.equal(contactHistory(s,'alina','alinaMom')[0].followup?.choice,2);assert.equal(contactHistory(s,'vlad','alinaMom').length,0);
 }finally{ws.terminate();await server.close();rmSync(dir,{recursive:true,force:true});}
});

test('corrected interests are authored for both conversation channels',()=>{
 const expected={vityok:{phone:['life_problems','crazy_stories'],visit:['relationship_rant','absurd_evening']},vanya:{phone:['business_ideas','business_models'],visit:['profitable_business','side_business']}} as const;
 for(const id of ['vityok','vanya'] as const){
  for(const [topics,ids] of [[CONTACT_TOPICS[id],expected[id].phone],[VISIT_TOPICS[id],expected[id].visit]] as const){
   for(const topicId of ids)assert.ok(topics.some(t=>t.id===topicId));
   assert.ok(topics.every(t=>!/рыбал|рыбац|баскетбол|футбол|волейбол|спортивн|компьютер|проблемы с ПК/i.test([t.question,...t.replies].join(' '))));
  }
 }
});
