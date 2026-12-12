
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS,contactProfile} from '../../src/shared/closeContacts125';
import {activeContactInvitations,advanceContactInbox,applyIncomingContact,validContactInbox,canContinueIncoming} from '../../src/shared/contactInbox125';
import {proposeFriendMeeting,invitationText,validContactInvitation} from '../../src/shared/contactInvitations128';
import {MEETING_REASONS_141} from '../../src/shared/meetingReasons141';
import {applySocialPlan,socialPlanContact,socialPlanDenial,planPlace} from '../../src/shared/socialPlans130';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyPub,pubResidentSeat,pubFriendTopics} from '../../src/shared/pubService129';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../../src/shared/coffeehouseService136';

test('all seven friends support personal plans at all three social venues, without spending or teleporting',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const role=contactProfile(id).circle;
  assert.equal(new Set(MEETING_REASONS_141[id]).size,6);
  for(const place of ['pub','coffeehouse','cafe'] as const){
   const s=initialState();s.clock.minute=900;
   if(id==='alinaMom'&&place!=='coffeehouse'){assert.equal(socialPlanContact(role,id,place),false);continue;}
   assert.ok(socialPlanContact(role,id,place),id+' '+place);
   if(socialPlanDenial(s,role,[id],60,place))continue;
   const r=applySocialPlan(s,role,{type:'social_pub_plan',contacts:[id],delay:60,place});assert.ok(r.ok);
   assert.equal(planPlace(r.state.pubPlan!),place);assert.deepEqual(r.state.pubPlan!.contacts,[id]);
   assert.equal(r.state.money,s.money);assert.deepEqual(r.state.world,s.world);
   assert.ok(socialPlanDenial(r.state,role,[id],60,place));
   assert.ok(socialPlanDenial(s,role==='vlad'?'alina':'vlad',[id],60,place));
  }
 }
});
test('afternoon initiative arrives even behind five unread messages, with one active invitation, authentic motive and no unrelated answer',()=>{
 const s=initialState();s.clock={day:5,minute:930};
 const at=gameMinutes(s.clock),box=s.contactInbox!;
 for(let i=0;i<5;i++)box.items.vlad.push({id:i+1,at:at-1440-i+5,contact:'vanya',channel:'sms',scenario:0,status:'new'});
 box.nextId=6;box.lastAt.vlad=at-180;
 const before=structuredClone(s);
 advanceContactInbox(s,['vlad']);
 const e=activeContactInvitations(s,'vlad')[0];assert.ok(e?.invitation&&e.invitation.reason!==undefined);
 assert.ok(e.invitation.planned);assert.match(invitationText(e.contact,e.invitation),/через час/);
 assert.equal(box.items.vlad.length,6);assert.equal(box.items.alina.length,0);assert.ok(validContactInbox(box));
 assert.equal(s.money,before.money);assert.deepEqual(s.world,before.world);assert.deepEqual(s.closeContacts,before.closeContacts);
 assert.equal(canContinueIncoming(e),false);
 assert.equal(applyIncomingContact(s,'vlad',{type:'contact_incoming_reply',id:e.id,choice:0}).ok,false);
 assert.equal(applyIncomingContact(s,'alina',{type:'contact_invitation_answer',id:e.id,accept:true}).ok,false);
 const accepted=applyIncomingContact(s,'vlad',{type:'contact_invitation_answer',id:e.id,accept:true});assert.ok(accepted.ok);
 assert.deepEqual(accepted.state.pubPlan?.contacts,[e.contact]);assert.equal(accepted.state.money,s.money);
 assert.equal(applyIncomingContact(accepted.state,'vlad',{type:'contact_invitation_answer',id:e.id,accept:true}).ok,false);
 const declined=applyIncomingContact(s,'vlad',{type:'contact_invitation_answer',id:e.id,accept:false});assert.ok(declined.ok);
 assert.equal(activeContactInvitations(declined.state,'vlad').length,0);
 assert.equal(declined.state.pubPlan,undefined);
 for(let i=0;i<50;i++)advanceContactInbox(s,['vlad']);assert.equal(box.items.vlad.length,6);
 s.clock=clockAt(e.invitation.expiresAt);advanceContactInbox(s,['vlad']);assert.equal(e.invitation.status,'expired');assert.equal(e.status,'read');assert.equal(activeContactInvitations(s,'vlad').length,0);
 assert.equal(box.items.vlad.filter(v=>v.invitation?.reason!==undefined).length,1);
});
test('initiative reasons rotate, cannot be forged, old invitations remain valid',()=>{
 const s=initialState();s.clock={day:1,minute:900};const id='vanya',at=gameMinutes(s.clock);
 const a=proposeFriendMeeting(s,'vlad',id,[]);assert.ok(a&&a.reason===0);
 const b=proposeFriendMeeting(s,'vlad',id,[a]);assert.ok(b&&b.reason===1);assert.notEqual(a.place,b.place);
 assert.ok(validContactInvitation(b,id,at,'vlad'));
 assert.equal(validContactInvitation({...b,reason:999},id,at,'vlad'),false);
 assert.equal(validContactInvitation({...b,planned:undefined},id,at,'vlad'),false);
 assert.ok(validContactInvitation({...b,reason:undefined},id,at,'vlad'));
 assert.equal(proposeFriendMeeting(s,'alina',id,[]),undefined);
 s.characters.vlad.pose='sleep';assert.equal(proposeFriendMeeting(s,'vlad',id,[]),undefined);
});
test('invite here uses actual existing venue guest mechanics and validates ownership, location and money',()=>{
 for(const place of ['pub','coffeehouse'] as const){
  let s=initialState();s.clock.minute=900;s.world.places.vlad=place;
  const seat=place==='pub'?pubResidentSeat('pub-company-left','vlad'):coffeehouseResidentSeat('coffeehouse-company','vlad');
  Object.assign(s.characters.vlad,seat.approach,{pose:'idle'});
  const seated=place==='pub'?applyPub(s,'vlad',{type:'pub_sit',table:'pub-company-left',sequence:s.world.sequence.vlad}):applyCoffeehouse(s,'vlad',{type:'coffeehouse_sit',table:'coffeehouse-company',sequence:s.world.sequence.vlad});assert.ok(seated.ok);s=seated.state;
  const cmd={type:'contact_meet_here',contact:'vanya',place};
  const r=applyIncomingContact(s,'vlad',cmd);assert.ok(r.ok);
  assert.equal((place==='pub'?r.state.pub!.guests:r.state.coffeehouse!.guests)![0].contact,'vanya');
  assert.equal(r.state.money,s.money);assert.equal(applyIncomingContact(r.state,'vlad',cmd).ok,false);
  assert.equal(applyIncomingContact(s,'alina',cmd).ok,false);
  assert.equal(applyIncomingContact(s,'vlad',{...cmd,contact:'alisa'}).ok,false);
  assert.equal(applyIncomingContact(initialState(),'vlad',cmd).ok,false);
 }
});

test('coffeehouse personal talk targets only the tapped friend and does not create group thread',()=>{
 let s=initialState();s.clock.minute=900;s.world.places.vlad='coffeehouse';
 Object.assign(s.characters.vlad,coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const send=(command:Record<string,unknown>)=>{const r=applyCoffeehouse(s,'vlad',{...command,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
 send({type:'coffeehouse_sit',table:'coffeehouse-company'});
 for(const contact of ['kuzya','vanya'])send({type:'coffeehouse_invite',contact});
 s.clock=clockAt(Math.max(...s.coffeehouse!.guests.map(g=>g.arriveAt))+2);
 const before=structuredClone(s),topic=pubFriendTopics('kuzya')[0];
 assert.equal(applyCoffeehouse(s,'vlad',{type:'coffeehouse_talk',topic:topic.id,contact:'alisa',sequence:s.world.sequence.vlad}).ok,false);
 send({type:'coffeehouse_talk',topic:topic.id,contact:'kuzya'});
 assert.deepEqual(s.coffeehouse!.lastTalk!.replies.map(r=>r.contact),['kuzya']);
 assert.equal(s.coffeehouse!.lastTalk!.question,topic.question);assert.equal(s.money,before.money);
 assert.deepEqual(s.closeContacts!.bonds.vanya,before.closeContacts!.bonds.vanya);
 assert.deepEqual(s.coffeehouse!.guests,before.coffeehouse!.guests);
});
