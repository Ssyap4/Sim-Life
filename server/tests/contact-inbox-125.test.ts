import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {advanceLife} from '../life';
import {applyGuestVisit,advanceGuestVisits} from '../../src/shared/guestVisits125';
import {clockAt} from '../../src/shared/life';
import {advanceContactInbox,applyIncomingContact,contactInbox,validContactInbox,continuationContent,INCOMING_CONTACTS,unreadContacts,initialContactInbox} from '../../src/shared/contactInbox125';
import {contactProfile,CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('authored incoming scenarios for all eight contacts and mom cooking',()=>{
 assert.equal(Object.keys(INCOMING_CONTACTS).length,8);
 for(const id of CLOSE_CONTACT_IDS)for(const p of INCOMING_CONTACTS[id]){
 assert.ok(p.text.length>10);assert.equal(p.branches.length,3);assert.equal(new Set(p.branches.map(b=>b[0])).size,3);
 }
 assert.equal(Object.values(INCOMING_CONTACTS).flat().length,57);
 assert.ok(contactProfile('alinaMom').activities.includes('cookTogether'));
 assert.ok(INCOMING_CONTACTS.alinaMom.some(p=>p.text.includes('приготовим')));
});
test('online life clock delivers bounded contacts and no offline or sleeping spam',()=>{
 let s=initialState();s.clock.minute=600;const original=structuredClone(s.closeContacts);
 s=advanceLife(s,1,['alina']);assert.equal(contactInbox(s).items.alina.length,1);assert.equal(contactInbox(s).items.vlad.length,0);
 for(let i=0;i<600;i++)advanceContactInbox(s,['alina']);assert.equal(contactInbox(s).items.alina.length,1);
 for(const minute of [800,1000,1200,1250]){s.clock.minute=minute;advanceContactInbox(s,['alina']);}
 const routine=contactInbox(s).items.alina.filter(e=>e.invitation?.reason===undefined),initiative=contactInbox(s).items.alina.filter(e=>e.invitation?.reason!==undefined);assert.equal(routine.length,3);assert.equal(new Set(routine.map(e=>e.contact)).size,3);assert.ok(initiative.length<=1);
 assert.deepEqual(s.closeContacts,original);
 s.clock.day++;s.clock.minute=600;s.characters.vlad.pose='sleep';advanceContactInbox(s,['vlad']);assert.equal(contactInbox(s).items.vlad.length,0);
 assert.ok(validContactInbox(s.contactInbox));
});
test('incoming calls become missed, can be answered or dismissed once, no negative penalties or money movement',()=>{
 const s=initialState();s.clock.minute=600;s.contactInbox=initialContactInbox();
 s.contactInbox.items.alina.push({id:1,at:580,contact:'alinaMom',channel:'call',scenario:2,status:'new'});s.contactInbox.nextId=2;s.contactInbox.lastAt.alina=580;
 advanceContactInbox(s,['alina']);assert.equal(s.contactInbox.items.alina[0].status,'missed');assert.equal(unreadContacts(s,'alina').length,1);
 assert.equal(applyIncomingContact(s,'vlad',{type:'contact_incoming_reply',id:1,choice:0}).ok,false);
 assert.equal(applyIncomingContact(s,'alina',{type:'contact_incoming_reply',id:1,choice:3}).ok,false);
 const r=applyIncomingContact(s,'alina',{type:'contact_incoming_reply',id:1,choice:0});assert.ok(r.ok);
 assert.equal(r.state.contactInbox!.items.alina[0].status,'answered');assert.equal(unreadContacts(r.state,'alina').length,0);
 assert.equal(r.state.closeContacts!.bonds.alinaMom.alina.closeness,96);assert.equal(r.state.closeContacts!.bonds.alinaMom.vlad.closeness,75);
 assert.equal(r.state.money,s.money);assert.deepEqual(r.state.pantry,s.pantry);assert.deepEqual(r.state.pets,s.pets);assert.deepEqual(r.state.relationship,s.relationship);
 assert.equal(applyIncomingContact(r.state,'alina',{type:'contact_incoming_reply',id:1,choice:1}).ok,false);
 assert.equal(applyIncomingContact(s,'alina',{type:'contact_incoming_continue',id:1,choice:0}).ok,false);
 assert.equal(applyIncomingContact(r.state,'vlad',{type:'contact_incoming_continue',id:1,choice:0}).ok,false);
 const continued=applyIncomingContact(r.state,'alina',{type:'contact_incoming_continue',id:1,choice:1});assert.ok(continued.ok);
 assert.equal(continued.state.contactInbox!.items.alina[0].continuation,1);assert.ok(validContactInbox(continued.state.contactInbox));
 assert.deepEqual(continued.state.closeContacts,r.state.closeContacts);assert.equal(continued.state.money,r.state.money);
 assert.equal(applyIncomingContact(continued.state,'alina',{type:'contact_incoming_continue',id:1,choice:2}).ok,false);
 const d=applyIncomingContact(s,'alina',{type:'contact_incoming_decline',id:1});assert.ok(d.ok);assert.deepEqual(d.state.closeContacts,s.closeContacts);assert.ok(validContactInbox(d.state.contactInbox));
});
test('old saves gain empty inbox and new branches persist',()=>{
 const dir=mkdtempSync(join(tmpdir(),'contact-inbox-125-'));try{
 const files=openServerFiles(dir),s=initialState();delete s.contactInbox;files.save(s);let loaded=files.load();assert.deepEqual(loaded.contactInbox,initialContactInbox());
 loaded.clock.minute=600;advanceContactInbox(loaded,['vlad','alina']);assert.ok(validContactInbox(loaded.contactInbox));
 const r=applyIncomingContact(loaded,'alina',{type:'contact_incoming_reply',id:loaded.contactInbox!.items.alina[0].id,choice:1});assert.ok(r.ok);files.save(r.state);assert.deepEqual(files.load().contactInbox,r.state.contactInbox);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('a contact already visiting the household never initiates remote messages during that visit',()=>{
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:'alinaMom'});assert.ok(r.ok);
 const v=r.state.guestVisits!.items[0];r.state.clock=clockAt(v.arriveAt+1);advanceGuestVisits(r.state,['alina','vlad']);
 advanceContactInbox(r.state,['alina','vlad']);assert.equal(contactInbox(r.state).items.alina.length,1);assert.equal(contactInbox(r.state).items.vlad.length,1);assert.ok([...contactInbox(r.state).items.alina,...contactInbox(r.state).items.vlad].every(e=>e.contact!=='alinaMom'));
});

test('every appended scenario supports its authored replies, independent roles and safe continuation',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const scenarios=INCOMING_CONTACTS[id];
  assert.equal(scenarios.length,id==='alinaMom'?8:7);
  for(const scenario of [scenarios.length-2,scenarios.length-1]){
   for(const role of ['vlad','alina'] as const)for(const choice of [0,1,2]){
    const s=initialState();s.clock.minute=600;s.contactInbox=initialContactInbox();
    const item={id:1,at:580,contact:id,channel:'sms',scenario,status:'new'} as const;
    s.contactInbox.items[role].push(item);s.contactInbox.nextId=2;
    assert.ok(validContactInbox(s.contactInbox));
    const r=applyIncomingContact(s,role,{type:'contact_incoming_reply',id:1,choice});assert.ok(r.ok);
    assert.equal(r.state.money,s.money);assert.deepEqual(r.state.relationship,s.relationship);
    assert.deepEqual(r.state.closeContacts!.bonds[id][role==='vlad'?'alina':'vlad'],s.closeContacts!.bonds[id][role==='vlad'?'alina':'vlad']);
    assert.ok(validContactInbox(r.state.contactInbox));
    const branches=continuationContent(item);assert.equal(branches.length,3);
    const continued=applyIncomingContact(r.state,role,{type:'contact_incoming_continue',id:1,choice:0});
    assert.equal(continued.ok,choice!==2);
    if(continued.ok){assert.ok(validContactInbox(continued.state.contactInbox));assert.equal(continued.state.money,s.money);}
   }
  }
 }
});
