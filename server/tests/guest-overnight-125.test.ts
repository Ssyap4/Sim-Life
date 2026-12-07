import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestVisualPose,guestSofaReserved,guestOvernightReady,validGuestVisits,GUEST_SLEEP_APPROACH,guestMeetingPoint} from '../../src/shared/guestVisits125';
import {HOME_PLACEMENTS,HOME_FLOOR} from '../../src/shared/home';
import {HOME_GATE_INSIDE} from '../../src/shared/district';
import {placeObstacles} from '../../src/shared/locations';
import {segmentIsClear} from '../../src/game/navigation';
import type {CloseContactId} from '../../src/shared/closeContacts125';

function arrived(id:CloseContactId='vityok'){
 const s=initialState();s.clock.minute=20*60+35;
 const r=applyGuestVisit(s,'vlad',{type:'guest_invite',contact:id});assert.ok(r.ok);
 const a=r.state,v=a.guestVisits!.items[0];a.clock=clockAt(Math.max(v.arriveAt+2,21*60));advanceGuestVisits(a,['vlad']);return a;
}
const command={type:'guest_overnight',contact:'vityok'};
function night(s=arrived()){
 const r=applyGuestVisit(s,'vlad',command,true);assert.ok(r.ok,r.ok?'':r.reason);return r.state;
}
test('only Vityok may stay, after 21:00, with consent and vacant original sofa',()=>{
 const s=arrived(),v=s.guestVisits!.items[0];
 assert.ok(guestOvernightReady(s,v));
 assert.equal(applyGuestVisit(s,'vlad',command,false).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',command,true,true).ok,false);
 const sold=structuredClone(s);sold.furnishing.soldFixtures=['sofa'];assert.equal(applyGuestVisit(sold,'vlad',command,true).ok,false);
 const early=structuredClone(s);early.clock=clockAt(20*60+59);assert.equal(applyGuestVisit(early,'vlad',command,true).ok,false);
 assert.equal(applyGuestVisit(arrived('kuzya'),'vlad',{...command,contact:'kuzya'},true).ok,false);
});
test('real safe sofa route, lying pose until morning, returns along route and departs',()=>{
 const s=night(),v=s.guestVisits!.items[0],o=v.overnight!;
 assert.ok(guestSofaReserved(s));assert.ok(validGuestVisits(s.guestVisits));
 assert.deepEqual(o.route.from,guestMeetingPoint(v.slot));assert.deepEqual(o.route.path.at(-1),GUEST_SLEEP_APPROACH);
 let from=o.route.from;for(const to of o.route.path){assert.ok(segmentIsClear(from,to,placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR));from=to;}
 assert.equal(o.returnAt,1440+480);
 s.clock=clockAt(o.arriveAt+1);advanceGuestVisits(s,['vlad']);
 const p=guestVisualPose(v,gameMinutes(s.clock))!;assert.equal(p.sleeping,1);assert.equal(p.moving,false);assert.equal(p.seated,0);
 assert.ok(Math.abs(p.x-HOME_PLACEMENTS.sofa.x)<1.5);
 s.clock=clockAt(o.returnAt);advanceGuestVisits(s,['alina']);assert.equal(guestVisualPose(v,o.returnAt)!.sleeping,1);
 s.clock=clockAt(o.returnAt+2);advanceGuestVisits(s,['alina']);assert.equal(guestVisualPose(v,o.returnAt+2)!.sleeping,0);
 s.clock=clockAt(o.endAt);advanceGuestVisits(s,['vlad']);assert.equal(v.phase,'leaving');assert.equal(guestSofaReserved(s),false);assert.deepEqual(v.route.path.at(-1),HOME_GATE_INSIDE);assert.ok(validGuestVisits(s.guestVisits));
 s.clock=clockAt(v.arriveAt);advanceGuestVisits(s,['vlad']);assert.equal(s.guestVisits!.items.length,0);
});
test('early wake safely returns to seat, no money movement, and repeated invitations rejected',()=>{
 const s=night(),v=s.guestVisits!.items[0],o=v.overnight!;assert.equal(applyGuestVisit(s,'vlad',command,true).ok,false);
 s.clock=clockAt(o.arriveAt+5);advanceGuestVisits(s,['vlad']);
 const r=applyGuestVisit(s,'vlad',{type:'guest_depart',contact:'vityok'});assert.ok(r.ok);
 const a=r.state,guest=a.guestVisits!.items[0];assert.equal(guest.overnight!.returnAt,gameMinutes(a.clock));assert.ok(validGuestVisits(a.guestVisits));assert.equal(a.money,s.money);
 a.clock=clockAt(guest.overnight!.returnAt+1);const again=applyGuestVisit(a,'vlad',{type:'guest_depart',contact:'vityok'});assert.ok(again.ok);assert.deepEqual(again.state.guestVisits!.items[0].overnight,guest.overnight);
 a.clock=clockAt(guest.overnight!.endAt);advanceGuestVisits(a,['vlad']);assert.equal(guest.phase,'leaving');assert.ok(validGuestVisits(a.guestVisits));
});

test('guest retains reservation when both hosts leave home before morning',()=>{
 const s=night(),v=s.guestVisits!.items[0],o=v.overnight!;
 s.world.places.vlad='park';s.world.places.alina='park';s.clock=clockAt(o.arriveAt+2);
 advanceGuestVisits(s,['vlad']);assert.ok(guestSofaReserved(s));assert.equal(guestVisualPose(v,gameMinutes(s.clock))!.sleeping,1);
 s.clock=clockAt(o.endAt);advanceGuestVisits(s,['vlad']);assert.equal(v.phase,'leaving');assert.ok(!guestSofaReserved(s));
});
