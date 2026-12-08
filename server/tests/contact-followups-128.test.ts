import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {outgoingFollowups} from '../../src/shared/contactFollowups128';
import {topicsForContact,applyContactExchange,pendingOutgoingFollowup,contactHistory,validContactMailbox} from '../../src/shared/contactPhone125';
import {applyGuestVisit,advanceGuestVisits} from '../../src/shared/guestVisits125';
import {clockAt} from '../../src/shared/life';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('24 authored themes have three distinct and relevant followups across all eight contacts',()=>{
 let total=0;
 for(const id of CLOSE_CONTACT_IDS){
  const found=new Set<string>();
  for(const channel of ['sms','call','visit'] as const)for(const topic of topicsForContact(id,channel)){
   const branches=outgoingFollowups(id,topic.id);if(!branches)continue;
   found.add(topic.id);assert.equal(new Set(branches.map(b=>b[0])).size,3);
   assert.equal(new Set(branches.map(b=>b[1])).size,3);
   if(channel==='visit')continue;
   for(const role of ['vlad','alina'] as const)for(const choice of [0,1,2]){
    const s=initialState(),r=applyContactExchange(s,role,{type:'contact_exchange',contact:id,channel,topic:topic.id});assert.ok(r.ok);
    const latest:import('../../src/shared/contactPhone125').ContactExchange=pendingOutgoingFollowup(r.state,role,id,channel)!;assert.ok(latest);
    const command:import('../../src/shared/contactPhone125').ContactCommand={type:'contact_exchange_continue',contact:id,channel,id:latest.id,choice};
    assert.equal(applyContactExchange(r.state,role==='vlad'?'alina':'vlad',command).ok,false);
    const f=applyContactExchange(r.state,role,command);assert.ok(f.ok);
    assert.deepEqual(contactHistory(f.state,role,id)[0].followup,{choice,question:branches[choice][0],reply:branches[choice][1]});
    assert.ok(validContactMailbox(f.state.contactMailbox));assert.equal(f.state.money,r.state.money);
    assert.deepEqual(f.state.closeContacts,r.state.closeContacts);assert.deepEqual(f.state.characters,r.state.characters);
    assert.equal(applyContactExchange(f.state,role,command).ok,false);
   }
  }
  assert.equal(found.size,3);total+=found.size;
 }
 assert.equal(total,24);
});
test('new topic supersedes an older followup; malformed choices, channel spoofing and saved replay are rejected',()=>{
 const s=initialState(),r=applyContactExchange(s,'vlad',{type:'contact_exchange',contact:'kuzya',channel:'sms',topic:'games'});assert.ok(r.ok);
 const cmd={type:'contact_exchange_continue',contact:'kuzya',channel:'sms',id:1,choice:0};
 for(const c of [{...cmd,choice:-1},{...cmd,choice:3},{...cmd,choice:0.5},{...cmd,channel:'call'},{...cmd,contact:'vanya'}])assert.equal(applyContactExchange(r.state,'vlad',c).ok,false);
 const newer=applyContactExchange(r.state,'vlad',{type:'contact_exchange',contact:'kuzya',channel:'sms',topic:'debugging'});assert.ok(newer.ok);
 assert.equal(applyContactExchange(newer.state,'vlad',cmd).ok,false);
 const result=applyContactExchange(newer.state,'vlad',{...cmd,id:2});assert.ok(result.ok);
 const dir=mkdtempSync(join(tmpdir(),'followups-128-'));try{
  const files=openServerFiles(dir);files.save(result.state);const loaded=files.load();
  assert.deepEqual(loaded.contactMailbox,result.state.contactMailbox);assert.equal(applyContactExchange(loaded,'vlad',{...cmd,id:2}).ok,false);
  const bad=structuredClone(loaded.contactMailbox!);Object.assign(bad.items.vlad[1].followup!,{choice:3});assert.equal(validContactMailbox(bad),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('personal followup requires a current visit and confirmed seating, cannot be continued after departure',()=>{
 const s=initialState();s.clock.minute=600;const invited=applyGuestVisit(s,'vlad',{type:'guest_invite',contact:'vityok'});assert.ok(invited.ok);
 const v=invited.state.guestVisits!.items[0];invited.state.clock=clockAt(v.arriveAt+2);advanceGuestVisits(invited.state,['vlad']);
 const first=applyContactExchange(invited.state,'vlad',{type:'contact_exchange',contact:'vityok',channel:'visit',topic:'relationship_rant'},true);assert.ok(first.ok);
 const cmd={type:'contact_exchange_continue',contact:'vityok',channel:'visit',id:1,choice:0};
 assert.equal(applyContactExchange(first.state,'vlad',cmd).ok,false);
 const second=applyContactExchange(first.state,'vlad',cmd,true);assert.ok(second.ok);assert.deepEqual(second.state.closeContacts,first.state.closeContacts);
 const departed=applyGuestVisit(first.state,'vlad',{type:'guest_depart',contact:'vityok'});assert.ok(departed.ok);
 assert.equal(applyContactExchange(departed.state,'vlad',cmd,true).ok,false);
});
