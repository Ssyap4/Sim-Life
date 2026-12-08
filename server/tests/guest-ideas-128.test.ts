import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS,contactProfile,type CloseContactId} from '../../src/shared/closeContacts125';
import {applyGuestVisit,advanceGuestVisits,guestVisits} from '../../src/shared/guestVisits125';
import {guestIdea} from '../../src/shared/guestIdeas128';
import {clockAt} from '../../src/shared/life';

function visiting(id:CloseContactId){
 const s=initialState(),role=contactProfile(id).circle;s.clock.minute=600;
 const r=applyGuestVisit(s,role,{type:'guest_invite',contact:id});assert.ok(r.ok);
 const a=r.state,v=guestVisits(a).items[0];a.clock=clockAt(v.arriveAt+5);advanceGuestVisits(a,[role]);
 return {a,v,role};
}
test('all eight visitors offer one authored, passive idea, with no side effects or cross-role interference',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const {a,role}=visiting(id),before=structuredClone(a),idea=guestIdea(a,role,id);assert.ok(idea,id);assert.ok(idea.text.length>12);
  assert.match(idea.target,/^\[data-guest-/);assert.deepEqual(guestIdea(a,role,id),idea);
  assert.equal(guestIdea(a,role==='vlad'?'alina':'vlad',id),undefined);assert.deepEqual(a,before);
 }
});
test('ideas respect available coffee, busy guests, departure and remaining time',()=>{
 const {a,v,role}=visiting('alisa');a.pantry.coffeeNescafeGold=1;
 assert.equal(guestIdea(a,role,'alisa')?.kind,'coffee');a.pantry.coffeeNescafeGold=0;
 for(const d of Object.keys(a.pantry) as (keyof typeof a.pantry)[])a.pantry[d]=0;
 assert.notEqual(guestIdea(a,role,'alisa')?.kind,'coffee');
 const original=a.clock;v.drink={item:'blackTeaCup',count:1,until:v.arriveAt+15};assert.equal(guestIdea(a,role,'alisa'),undefined);
 delete v.drink;a.clock=clockAt(v.endAt-10);assert.equal(guestIdea(a,role,'alisa'),undefined);
 a.clock=original;a.characters[role].pose='sleep';assert.equal(guestIdea(a,role,'alisa'),undefined);
 a.characters[role].pose='idle';v.phase='leaving';assert.equal(guestIdea(a,role,'alisa'),undefined);
});
test('mother suggests cooking and Vanya has no sports or PC proposal',()=>{
 const m=visiting('alinaMom');assert.equal(guestIdea(m.a,m.role,'alinaMom')?.kind,'kitchen');
 const v=visiting('vanya');assert.ok(!['dice','console'].includes(guestIdea(v.a,v.role,'vanya')!.kind));
});
