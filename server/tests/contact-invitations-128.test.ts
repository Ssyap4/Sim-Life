import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS,contactProfile} from '../../src/shared/closeContacts125';
import {CONTACT_INVITATIONS,proposeContactInvitation,invitationText,INVITATION_MINUTES,type InvitationPlace} from '../../src/shared/contactInvitations128';
import {advanceContactInbox,applyIncomingContact,validContactInbox} from '../../src/shared/contactInbox125';
import {applyCoffeehouse,coffeehouseResidentSeat,validCoffeehouse} from '../../src/shared/coffeehouseService136';
import {applyPub,pubResidentSeat,validPub} from '../../src/shared/pubService129';
import {applyGuestVisit} from '../../src/shared/guestVisits125';
import {gameMinutes,clockAt} from '../../src/shared/life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
function offered(id:typeof CLOSE_CONTACT_IDS[number],place:InvitationPlace='home'){
 const role=contactProfile(id).circle;let s=initialState();s.clock.minute=place==='pub'?900:600;s.world.places[role]=place;
 if(place==='pub'){Object.assign(s.characters[role],pubResidentSeat('pub-company-left',role).approach,{pose:'idle'});const r=applyPub(s,role,{type:'pub_sit',table:'pub-company-left',sequence:s.world.sequence[role]});assert.ok(r.ok);s=r.state;}
 if(place==='coffeehouse'){Object.assign(s.characters[role],coffeehouseResidentSeat('coffeehouse-company',role).approach,{pose:'idle'});const r=applyCoffeehouse(s,role,{type:'coffeehouse_sit',table:'coffeehouse-company',sequence:s.world.sequence[role]});assert.ok(r.ok);s=r.state;}
 const invitation=proposeContactInvitation(s,role,id,);assert.ok(invitation,id+' '+place);
 s.contactInbox!.items[role].push({id:1,at:gameMinutes(s.clock),contact:id,channel:'sms',scenario:0,status:'new',invitation});s.contactInbox!.nextId=2;return {s,role};
}
const answer={type:'contact_invitation_answer',id:1,accept:true};
test('all authored invitations use real visit or outing routes, no money or needs change and no repeat acceptance',()=>{
 for(const id of CLOSE_CONTACT_IDS)for(const place of Object.keys(CONTACT_INVITATIONS[id]) as InvitationPlace[]){
  const {s,role}=offered(id,place),other=role==='vlad'?'alina':'vlad';assert.ok(validContactInbox(s.contactInbox));
  assert.ok(invitationText(id,s.contactInbox!.items[role][0].invitation!).length>10);
  assert.equal(applyIncomingContact(s,other,answer).ok,false);
  const r=applyIncomingContact(s,role,answer);assert.ok(r.ok,id+' '+place);
  assert.equal(r.state.contactInbox!.items[role][0].invitation!.status,'accepted');
  if(place==='home')assert.equal(r.state.guestVisits!.items[0].contact,id);else if(place==='pub'){assert.equal(r.state.pub!.guests![0].contact,id);assert.ok(validPub(r.state.pub));}else if(place==='coffeehouse'){assert.equal(r.state.coffeehouse!.guests[0].contact,id);assert.ok(validCoffeehouse(r.state.coffeehouse));}else assert.equal(r.state.guestVisits!.outing!.contact,id);
  assert.equal(r.state.money,s.money);assert.deepEqual(r.state.characters,s.characters);assert.deepEqual(r.state.closeContacts,s.closeContacts);assert.deepEqual(r.state.relationship,s.relationship);if(place==='pub'||place==='coffeehouse'){const expected=structuredClone(s.world);expected.sequence[role]++;assert.deepEqual(r.state.world,expected);}else assert.deepEqual(r.state.world,s.world);
  assert.ok(validContactInbox(r.state.contactInbox));assert.equal(applyIncomingContact(r.state,role,answer).ok,false);
 }
});
test('refusal, expiration, changed location and occupied guest capacity never create a meeting',()=>{
 const {s,role}=offered('vityok'),r=applyIncomingContact(s,role,{...answer,accept:false});assert.ok(r.ok);assert.equal(r.state.contactInbox!.items[role][0].invitation!.status,'declined');assert.deepEqual(r.state.guestVisits,s.guestVisits);assert.deepEqual(r.state.closeContacts,s.closeContacts);
 const moved=structuredClone(s);moved.world.places.vlad='park';assert.equal(applyIncomingContact(moved,role,answer).ok,false);
 const busy=structuredClone(s);busy.characters.vlad.pose='work';assert.equal(applyIncomingContact(busy,role,answer).ok,false);
 let full=structuredClone(s);for(const id of ['kuzya','yura']){const i=applyGuestVisit(full,role,{type:'guest_invite',contact:id});assert.ok(i.ok);full=i.state;}assert.equal(applyIncomingContact(full,role,answer).ok,false);
 s.clock=clockAt(gameMinutes(s.clock)+INVITATION_MINUTES);assert.equal(applyIncomingContact(s,role,answer).ok,false);advanceContactInbox(s,[role]);assert.equal(s.contactInbox!.items[role][0].invitation!.status,'expired');
});
test('incoming invitation scheduling is bounded and passive, ordinary replies do not accept it',()=>{
 const s=initialState();s.clock.minute=600;const before=structuredClone(s);advanceContactInbox(s,['vlad','alina']);
 for(const role of ['vlad','alina'] as const){const e=s.contactInbox!.items[role][0];assert.ok(e.invitation);const r=applyIncomingContact(s,role,{type:'contact_incoming_reply',id:e.id,choice:0});assert.ok(r.ok);assert.equal(r.state.contactInbox!.items[role][0].invitation!.status,'offered');assert.deepEqual(r.state.guestVisits,before.guestVisits);}
 for(const minute of [800,1000,1200]){s.clock.minute=minute;advanceContactInbox(s,['vlad','alina']);}
 for(const role of ['vlad','alina'] as const){const offers=s.contactInbox!.items[role].filter(e=>e.invitation);assert.equal(offers.filter(e=>e.invitation?.reason===undefined).length,1);assert.ok(offers.filter(e=>e.invitation?.reason!==undefined).length<=1);}
 assert.deepEqual(s.guestVisits,before.guestVisits);assert.deepEqual(s.closeContacts,before.closeContacts);assert.ok(validContactInbox(s.contactInbox));
});
test('old inbox remains valid, invitations persist and malformed proposals are rejected',()=>{
 const {s,role}=offered('alisa','cafe');const d=mkdtempSync(join(tmpdir(),'invite128-'));try{const f=openServerFiles(d);f.save(s);assert.deepEqual(f.load().contactInbox,s.contactInbox);}finally{rmSync(d,{recursive:true,force:true});}
 const broken=structuredClone(s.contactInbox!);broken.items[role][0].invitation!.expiresAt++;assert.equal(validContactInbox(broken),false);delete broken.items[role][0].invitation;assert.ok(validContactInbox(broken));
});

test('pub invitation requires a seated host, never travels or pays, and expires or declines safely',()=>{
 const {s,role}=offered('vityok','pub'),money=s.money;
 assert.equal(s.pub!.guests,undefined);
 const denied=structuredClone(s);denied.characters[role].pose='idle';assert.equal(applyIncomingContact(denied,role,answer).ok,false);
 const late=structuredClone(s);late.clock.minute=1370;assert.equal(proposeContactInvitation(late,role,'vityok'),undefined);
 const refusal=applyIncomingContact(s,role,{...answer,accept:false});assert.ok(refusal.ok);assert.deepEqual(refusal.state.pub,s.pub);assert.equal(refusal.state.money,money);assert.equal(refusal.state.contactInbox!.items[role][0].status,'read');
 const accepted=applyIncomingContact(s,role,answer);assert.ok(accepted.ok);assert.ok(validPub(accepted.state.pub));assert.equal(accepted.state.money,money);assert.equal(accepted.state.contactInbox!.items[role][0].status,'read');assert.equal(proposeContactInvitation(accepted.state,role,'vityok'),undefined);
 const full=structuredClone(s);for(const contact of ['kuzya','yura','vanya','vityok']){const result=applyPub(full,role,{type:'pub_invite',contact,sequence:full.world.sequence[role]});assert.ok(result.ok);Object.assign(full,result.state);}assert.equal(applyIncomingContact(full,role,answer).ok,false);
 const away=structuredClone(s);away.world.places[role]='home';assert.equal(applyIncomingContact(away,role,answer).ok,false);
 s.clock=clockAt(gameMinutes(s.clock)+INVITATION_MINUTES);assert.equal(applyIncomingContact(s,role,answer).ok,false);
});
