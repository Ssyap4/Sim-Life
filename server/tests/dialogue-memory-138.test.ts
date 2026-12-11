import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshDialogueLine,dialogueLine,validDialogueMemory,DIALOGUE_MEMORY_LIMIT} from '../../src/shared/dialogueMemory138';
import {EXTRA_CONTACT_TOPICS,EXTRA_GROUP_TOPICS,GROUP_VARIANTS} from '../../src/shared/dialogueContent138';
import type {GameState} from '../../src/shared/protocol';
test('unseen lines before repeats, then oldest, across overlapping pools',()=>{
 assert.equal(freshDialogueLine(['a','b','c'],[]),'a');
 assert.equal(freshDialogueLine(['a','b','c'],['a','b']),'c');
 assert.equal(freshDialogueLine(['a','b','c'],['b','c','a']),'b');
 assert.equal(freshDialogueLine(['a','b'],['Алло! a'].map(x=>x.replace('Алло! ',''))),'b');
});
test('memory survives JSON and is per player and contact, bounded',()=>{
 const s={} as GameState;
 assert.equal(dialogueLine(s,'vlad','kuzya',['a','b']),'a');
 assert.equal(dialogueLine(s,'alina','kuzya',['a','b']),'a');
 assert.equal(dialogueLine(s,'vlad','vanya',['a','b']),'a');
 const restored=JSON.parse(JSON.stringify(s)) as GameState;
 assert.equal(dialogueLine(restored,'vlad','kuzya',['a','b']),'b');
 for(let i=0;i<200;i++)dialogueLine(restored,'vlad','kuzya',['line '+i]);
 assert.equal(restored.contactMailbox!.dialogueMemory!.vlad!.kuzya!.length,DIALOGUE_MEMORY_LIMIT);
 assert.ok(validDialogueMemory(restored.contactMailbox!.dialogueMemory));
 assert.equal(validDialogueMemory({vlad:{kuzya:['x','x']}}),false);
 assert.equal(validDialogueMemory({bad:{}}),false);
});
test('all eight contacts have six authored variants per new personal topic; mom has no profanity',()=>{
 const bad=/(?:бля|сука|хер|нахер|еба|пизд)/iu;
 for(const [id,topics] of Object.entries(EXTRA_CONTACT_TOPICS)){
  assert.equal(topics.length,3);
  assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);
  for(const t of topics){assert.equal(t.replies.length,6);assert.equal(new Set(t.replies).size,6);}
  if(id==='alinaMom')assert.ok(topics.every(t=>t.replies.every(l=>!bad.test(l))));
  else assert.ok(topics.some(t=>t.replies.some(l=>bad.test(l)||/блин|чёрт/i.test(l))));
 }
 for(const t of EXTRA_GROUP_TOPICS)assert.ok(t.replies.alinaMom.every(l=>!bad.test(l)));
 for(const t of Object.values(GROUP_VARIANTS))assert.ok(t.alinaMom.every(l=>!bad.test(l)));
});

import {initialState} from '../../src/shared/protocol';
import {applyContactExchange,contactHistory,validContactMailbox} from '../../src/shared/contactPhone125';
import {applyWorld} from '../locations';
import {pubResidentSeat,validPub} from '../../src/shared/pubService129';
import {clockAt} from '../../src/shared/life';
test('real SMS, call and pub use one persistent pool, with distinct texts and no money mutations',()=>{
 let s=initialState();s.clock.minute=900;
 const topic=EXTRA_CONTACT_TOPICS.vanya[0];
 const send=(channel:'sms'|'call')=>{
  const r=applyContactExchange(s,'vlad',{type:'contact_exchange',contact:'vanya',topic:topic.id,channel});
  assert.ok(r.ok);s=r.state;
  return contactHistory(s,'vlad','vanya').at(-1)!.reply.replace(/^Алло! /,'');
 };
 const a=send('sms');s.clock.minute+=1;const b=send('call');assert.notEqual(a,b);
 s=JSON.parse(JSON.stringify(s));assert.ok(validContactMailbox(s.contactMailbox));
 s.world.places.vlad='pub';Object.assign(s.characters.vlad,pubResidentSeat('pub-company-left','vlad').approach,{pose:'idle'});
 const world=(c:Record<string,unknown>)=>{const r=applyWorld(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
 world({type:'pub_sit',table:'pub-company-left'});world({type:'pub_invite',contact:'vanya'});
 s.clock=clockAt(s.pub!.guests![0].arriveAt+2);const money=s.money;
 world({type:'pub_talk',contact:'vanya',topic:'visit:'+topic.id});
 const c=s.pub!.talks!.at(-1)!.replies[0].text;
 assert.equal(new Set([a,b,c]).size,3);
 assert.equal(s.money,money);assert.ok(validPub(s.pub));assert.ok(validContactMailbox(s.contactMailbox));
 assert.equal(s.contactMailbox!.dialogueMemory!.alina,undefined);
});
