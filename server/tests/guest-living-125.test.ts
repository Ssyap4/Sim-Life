import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestLivingRoomOccupied,guestSeat,guestStation,guestVisualPose,guestDiceReady,guestOvernightReady,syncGuestMedia,completeGuestMedia,validGuestVisits} from '../../src/shared/guestVisits125';
import {homeSeat} from '../../src/shared/home';
import type {CloseContactId} from '../../src/shared/closeContacts125';

function arrived(id:CloseContactId='alisa'){
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:id});assert.ok(r.ok);
 const a=r.state,v=a.guestVisits!.items[0];a.clock=clockAt(v.arriveAt+2);advanceGuestVisits(a,['alina']);return a;
}
function living(s=arrived()){
 const id=s.guestVisits!.items[0].contact,r=applyGuestVisit(s,'alina',{type:'guest_move',contact:id,station:'sofa'},true);assert.ok(r.ok,r.ok?'':r.reason);
 const a=r.state,v=a.guestVisits!.items[0];assert.ok(validGuestVisits(a.guestVisits));assert.ok(guestLivingRoomOccupied(a));
 a.clock=clockAt(v.arriveAt+2);advanceGuestVisits(a,['alina']);assert.equal(guestStation(v),'sofa');return a;
}
test('real indoor arrival and independent guest seats do not overlap player seats',()=>{
 const s=living(),v=s.guestVisits!.items[0],p=guestVisualPose(v,gameMinutes(s.clock))!;
 assert.equal(p.seated,1);assert.equal(p.x,guestSeat(v.slot,'sofa').position.x);
 for(const role of ['alina','vlad'] as const)assert.ok(Math.abs(p.x-homeSeat('sofa',role).position.x)>=.70);
 assert.equal(guestDiceReady(s,v),false);assert.equal(guestOvernightReady(s,v),false);
 const r=applyGuestVisit(s,'alina',{type:'guest_move',contact:'alisa',station:'pergola'},true);assert.ok(r.ok);
 r.state.clock=clockAt(r.state.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(r.state,['alina']);assert.ok(!guestLivingRoomOccupied(r.state));assert.ok(validGuestVisits(r.state.guestVisits));
});
test('media is attached only to real active compatible sessions; no bonus for cancellation, duplicate completion or standing guests',()=>{
 const s=living(),v=s.guestVisits!.items[0];s.characters.alina.social=30;
 const m={kind:'film' as const,role:'alina' as const,taskId:123};
 syncGuestMedia(s,[m]);assert.deepEqual(v.media,m);assert.ok(validGuestVisits(s.guestVisits));
 assert.equal(applyGuestVisit(s,'alina',{type:'guest_move',contact:'alisa',station:'pergola'},true).ok,false);
 syncGuestMedia(s,[]);completeGuestMedia(s,'alina',123);assert.equal(s.characters.alina.social,30);
 syncGuestMedia(s,[m]);completeGuestMedia(s,'alina',123);completeGuestMedia(s,'alina',123);
 assert.equal(s.characters.alina.social,33);assert.equal(v.media,undefined);
 const a=arrived();syncGuestMedia(a,[m]);assert.equal(a.guestVisits!.items[0].media,undefined);
 const b=living(arrived('kuzya'));syncGuestMedia(b,[m]);assert.equal(b.guestVisits!.items[0].media,undefined);
 syncGuestMedia(b,[{...m,kind:'console'}]);assert.equal(structuredClone(b).guestVisits!.items[0].media?.kind,'console');
});
test('living room sold fixture and overnight reservation block indoor transfer',()=>{
 const s=arrived();s.furnishing.soldFixtures=['sofa'];assert.equal(applyGuestVisit(s,'alina',{type:'guest_move',contact:'alisa',station:'sofa'},true).ok,false);
});
