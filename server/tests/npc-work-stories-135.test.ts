import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {npcWorkStoryTopics,npcStory,NPC_WORK_STORIES} from '../../src/shared/npcWorkStories135';
import {applyContactExchange,pendingOutgoingFollowup,validContactMailbox} from '../../src/shared/contactPhone125';
import {initialContactInbox,incomingContent,applyIncomingContact,validContactInbox,advanceContactInbox} from '../../src/shared/contactInbox125';
test('all work stories have permanent unique IDs, three distinct responses and a single owner',()=>{
 assert.ok(NPC_WORK_STORIES.length>=37);
 assert.equal(new Set(NPC_WORK_STORIES.map(x=>x.id)).size,NPC_WORK_STORIES.length);
 for(const story of NPC_WORK_STORIES){
  assert.equal(CLOSE_CONTACT_IDS.filter(id=>npcStory(id,story.id)).length,1);
  assert.equal(new Set(story.branches.map(b=>b[0])).size,3);
  assert.ok(!npcStory('alinaMom',story.id));
 }
});
test('job stories follow the game clock; Mom never has a profession',()=>{
 const s=initialState();
 s.clock={day:1,minute:600};assert.equal(npcWorkStoryTopics(s,'yura').length,0);
 s.clock.minute=1100;assert.ok(npcWorkStoryTopics(s,'yura')[0].id.startsWith('npc135_sberEngineer'));
 s.clock={day:43,minute:1200};assert.ok(npcWorkStoryTopics(s,'yura')[0].id.startsWith('npc135_sberManager'));
 s.clock={day:16,minute:600};assert.ok(npcWorkStoryTopics(s,'kuzya')[0].id.startsWith('npc135_trip_'));
 s.clock={day:19,minute:600};assert.ok(npcWorkStoryTopics(s,'kuzya')[0].id.startsWith('npc135_tripReturn'));
 for(let day=1;day<=90;day++){s.clock={day,minute:1390};assert.deepEqual(npcWorkStoryTopics(s,'alinaMom'),[]);}
});
test('work conversations validate context and persist authored branching without cost',()=>{
 const s=initialState();s.clock.minute=1100;
 const t=npcWorkStoryTopics(s,'yura')[0],c={type:'contact_exchange',contact:'yura',channel:'sms',topic:t.id,contextKey:t.key};
 assert.equal(applyContactExchange(s,'vlad',{...c,contextKey:'forged'}).ok,false);
 assert.equal(applyContactExchange(s,'vlad',{...c,contact:'alinaMom'}).ok,false);
 const r=applyContactExchange(s,'vlad',c);assert.ok(r.ok);
 const entry=pendingOutgoingFollowup(r.state,'vlad','yura','sms');assert.ok(entry);
 const f=applyContactExchange(r.state,'vlad',{type:'contact_exchange_continue',contact:'yura',channel:'sms',id:entry.id,choice:1});assert.ok(f.ok);
 assert.ok(validContactMailbox(f.state.contactMailbox));assert.equal(f.state.money,s.money);
 assert.equal(f.state.contactMailbox!.items.alina.length,0);
 assert.equal(applyContactExchange(f.state,'vlad',{type:'contact_exchange_continue',contact:'yura',channel:'sms',id:entry.id,choice:1}).ok,false);
});
test('incoming work stories preserve existing inbox schema and cannot impersonate another contact',()=>{
 const s=initialState();s.clock.minute=1100;s.contactInbox=initialContactInbox();
 const t=npcWorkStoryTopics(s,'yura')[0],item={id:1,at:1100,contact:'yura',channel:'sms',scenario:0,status:'new',workStory:t.id,workEventAt:t.eventAt} as const;
 s.contactInbox.items.vlad.push(item);s.contactInbox.nextId=2;assert.ok(validContactInbox(s.contactInbox));
 assert.equal(incomingContent(item).text,t.replies[0]);
 assert.equal(validContactInbox({...s.contactInbox,items:{vlad:[{...item,contact:'alinaMom'}],alina:[]}}),false);
 const r=applyIncomingContact(s,'vlad',{type:'contact_incoming_reply',id:1,choice:0});assert.ok(r.ok);
 const f=applyIncomingContact(r.state,'vlad',{type:'contact_incoming_continue',id:1,choice:1});assert.ok(f.ok);assert.ok(validContactInbox(f.state.contactInbox));assert.equal(f.state.money,s.money);
});
test('normal inbox still bounded, and work messages occur without replacing the invitation system',()=>{
 const s=initialState();s.world.places.vlad='district';
 for(let day=1;day<=21;day++){
  s.clock={day,minute:1120};advanceContactInbox(s,['vlad']);
  for(const entry of s.contactInbox!.items.vlad)if(entry.status==='new'||entry.status==='missed')entry.status='read';
 }
 assert.ok(s.contactInbox!.items.vlad.some(e=>e.workStory));
 assert.ok(validContactInbox(s.contactInbox));
});

test('all eight contacts gain unique personal topics in every conversational channel',async()=>{
 const {topicsForContact}=await import('../../src/shared/contactPhone125');
 const {NPC_PERSONAL_TOPICS}=await import('../../src/shared/npcPersonalTopics135');
 const {pubFriendTopics}=await import('../../src/shared/pubService129');
 assert.equal(Object.values(NPC_PERSONAL_TOPICS).flat().length,26);
 for(const id of CLOSE_CONTACT_IDS){
  for(const channel of ['sms','call','visit'] as const){
   const topics=topicsForContact(id,channel);assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);
   for(const topic of NPC_PERSONAL_TOPICS[id])assert.ok(topics.some(t=>t.id===topic.id)&&new Set(topic.replies).size===3);
  }
  for(const topic of NPC_PERSONAL_TOPICS[id])assert.ok(pubFriendTopics(id).some(t=>t.id==='visit:'+topic.id));
 }
});
