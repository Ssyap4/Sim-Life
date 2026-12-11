import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {INCOMING_CONTACTS,incomingContent,continuationContent,canContinueIncoming,chooseIncomingScenario,validContactInbox,applyIncomingContact,type IncomingContact} from '../../src/shared/contactInbox125';
test('all eight appended threads have six distinct choices and six followups; legacy IDs unchanged',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const scenario=INCOMING_CONTACTS[id].length;
  const item:IncomingContact={id:1,at:580,contact:id,channel:'sms',scenario,status:'new'};
  assert.equal(new Set(incomingContent(item).branches.map(b=>b[0])).size,6);
  assert.equal(new Set(continuationContent(item).map(b=>b[0])).size,6);
  for(let choice=0;choice<6;choice++){
   const s=initialState();s.clock.minute=600;s.contactInbox!.items.vlad=[item];s.contactInbox!.nextId=2;
   assert.ok(validContactInbox(s.contactInbox));
   assert.equal(applyIncomingContact(s,'alina',{type:'contact_incoming_reply',id:1,choice}).ok,false);
   const r=applyIncomingContact(s,'vlad',{type:'contact_incoming_reply',id:1,choice});assert.ok(r.ok);
   const e=r.state.contactInbox!.items.vlad[0];assert.equal(canContinueIncoming(e),choice!==5);
   const f=applyIncomingContact(r.state,'vlad',{type:'contact_incoming_continue',id:1,choice:5});
   assert.equal(f.ok,choice!==5);
   if(f.ok){assert.ok(validContactInbox(JSON.parse(JSON.stringify(f.state.contactInbox))));assert.equal(f.state.money,s.money);}
  }
 }
});
test('new scenarios are inserted without remapping existing saves and exhausted pools use oldest',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const previous:IncomingContact[]=[];
  const total=INCOMING_CONTACTS[id].length+1;
  for(let i=0;i<total;i++){const scenario=chooseIncomingScenario(id,previous);assert.ok(!previous.some(e=>e.scenario===scenario));previous.push({id:i+1,at:600+i,contact:id,channel:'sms',scenario,status:'new'});}
  assert.deepEqual(previous.slice(0,3).map(e=>e.scenario),[0,1,2]);
  assert.equal(previous[3].scenario,INCOMING_CONTACTS[id].length);
  assert.equal(chooseIncomingScenario(id,previous),0);
 }
});
