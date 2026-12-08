import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {applySocialPlan,advanceSocialPlan} from '../../src/shared/socialPlans130';
import {meetingGuests,socialNotices} from '../../src/shared/socialNotices130';
import {advanceGuestOuting,guestOutings,applyGuestOuting} from '../../src/shared/guestOutings125';
test('meeting reminder crosses threshold once, only for host; expiry clears plan',()=>{
 const s=initialState();s.clock.minute=900;
 const r=applySocialPlan(s,'vlad',{type:'social_pub_plan',place:'park',contacts:['kuzya','yura'],delay:60});assert.ok(r.ok);
 const a=r.state,p=a.pubPlan!;assert.equal(socialNotices(s,a,'vlad').length,1);assert.equal(socialNotices(s,a,'alina').length,0);
 const b=structuredClone(a);b.clock=clockAt(p.startAt-15);assert.match(socialNotices(a,b,'vlad')[0].message,/15 мин/);assert.equal(socialNotices(b,b,'vlad').length,0);
 const c=structuredClone(b);c.clock=clockAt(p.startAt);assert.match(socialNotices(b,c,'vlad')[0].message,/Пора/);
 const expired=structuredClone(c);expired.clock=clockAt(p.expiresAt);advanceSocialPlan(expired,['alina']);assert.equal(expired.pubPlan,undefined);assert.equal(socialNotices(c,expired,'vlad')[0].kind,'warning');assert.equal(socialNotices(expired,expired,'vlad').length,0);
 const cancelled=applySocialPlan(a,'vlad',{type:'social_pub_cancel',startAt:p.startAt});assert.ok(cancelled.ok);assert.match(socialNotices(a,cancelled.state,'vlad')[0].message,/отменена/);
});
test('two guests report real arrival and departure without repeated notifications',()=>{
 const s=initialState();s.clock.minute=900;const r=applySocialPlan(s,'vlad',{type:'social_pub_plan',place:'park',contacts:['kuzya','yura'],delay:30});assert.ok(r.ok);
 const a=r.state;a.clock=clockAt(a.pubPlan!.startAt);a.world.places.vlad='park';
 const b=structuredClone(a);advanceSocialPlan(b,['vlad']);assert.match(socialNotices(a,b,'vlad')[0].message,/Компания собирается/);assert.equal(meetingGuests(b,'vlad').length,2);assert.ok(meetingGuests(b,'vlad').every(g=>g.status==='expected'));
 const c=structuredClone(b);c.clock=clockAt(Math.max(...guestOutings(c).map(g=>g.arriveAt))+1);advanceGuestOuting(c,['vlad']);assert.equal(socialNotices(b,c,'vlad').filter(n=>n.message.includes('на месте')).length,2);assert.equal(socialNotices(c,c,'vlad').length,0);
 const d=applyGuestOuting(c,'vlad',{type:'guest_outing_end',contact:'kuzya'});assert.ok(d.ok);assert.equal(socialNotices(c,d.state,'vlad').filter(n=>n.message.includes('уходит')).length,1);
});
