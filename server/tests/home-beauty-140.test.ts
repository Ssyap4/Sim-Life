
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyGuestVisit,advanceGuestVisits,guestVisualPose,guestAwayFromSeat,validGuestVisits,guestVisits} from '../../src/shared/guestVisits125';
import {homeSeat} from '../../src/shared/home';
import {clockAt} from '../../src/shared/life';
import {HOME_BEAUTY,BEAUTY_SEAT,planHomeBeauty,homeBeautyReady,beginHomeBeauty,finishHomeBeauty,cancelHomeBeauty,type HomeBeautyKind,type HomeBeautyContact} from '../../src/shared/homeBeauty140';
import {planTask,evaluateTask} from '../tasks';
import {usesHomeSession} from '../homeSessions';
function fixture(id:HomeBeautyContact){
 let s=initialState();s.clock.minute=600;
 const result=applyGuestVisit(s,'alina',{type:'guest_invite',contact:id});assert.ok(result.ok);s=result.state;
 s.clock=clockAt(s.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(s,['alina']);
 Object.assign(s.characters.alina,homeSeat('pergola','alina').approach,{pose:'idle'});
 return s;
}
test('real routed home beauty: both invited women, all three choices, seat and memory, no money or career effects',()=>{
 for(const id of ['alisa','alinaMom'] as const)for(const care of Object.keys(HOME_BEAUTY) as HomeBeautyKind[]){
  const s=fixture(id),before=structuredClone(s),v=guestVisits(s).items[0];
  assert.ok(homeBeautyReady(s,'alina',id));assert.equal(planHomeBeauty(s,'vlad',id,care),null);
  const p=planHomeBeauty(s,'alina',id,care);assert.ok(p,'No free vanity route: '+id+' '+care);
  const task=planTask({type:'guest_beauty',contact:id,care});assert.ok(task);assert.ok(usesHomeSession(task.command));assert.equal(evaluateTask(s,'alina',task.command).ok,false);
  assert.ok(beginHomeBeauty(s,p,11));assert.ok(validGuestVisits(s.guestVisits));assert.equal(beginHomeBeauty(s,p,12),false);
  const b=v.beauty!;const pos=guestVisualPose(v,b.arriveAt+1)!;
  assert.equal(pos.seated,1);assert.equal(pos.seatTop,BEAUTY_SEAT.seatTop);assert.equal(pos.x,BEAUTY_SEAT.x);assert.equal(pos.z,BEAUTY_SEAT.z);assert.equal(pos.yaw,BEAUTY_SEAT.yaw);
  assert.ok(guestAwayFromSeat(v,b.arriveAt+1));assert.equal(finishHomeBeauty(s,'alina',11),false);
  s.clock=clockAt(b.endAt);advanceGuestVisits(s,['alina']);
  assert.ok(finishHomeBeauty(s,'alina',11));assert.equal(finishHomeBeauty(s,'alina',11),false);assert.equal(v.beautified,true);assert.ok(validGuestVisits(s.guestVisits));
  assert.equal(s.money,before.money);assert.deepEqual(s.flagship,before.flagship);assert.deepEqual(s.salon,before.salon);assert.deepEqual(s.vanity,before.vanity);
  assert.ok(s.closeContacts!.bonds[id].alina.memories?.some(m=>m.kind==='homeBeauty'&&m.detail===HOME_BEAUTY[care].label));
 }
});
test('cancelled care cannot award or fake a second completed procedure',()=>{
 const s=fixture('alisa'),before=structuredClone(s),v=guestVisits(s).items[0],p=planHomeBeauty(s,'alina','alisa','style')!;
 assert.ok(p);assert.ok(beginHomeBeauty(s,p,21));cancelHomeBeauty(s,'alina',21);
 const b=v.beauty!;s.clock=clockAt(b.endAt);assert.equal(finishHomeBeauty(s,'alina',21),false);assert.deepEqual(s.closeContacts,before.closeContacts);assert.equal(v.beautified,undefined);
 s.clock=clockAt(b.endAt+3);advanceGuestVisits(s,['alina']);assert.equal(v.beauty,undefined);
 assert.equal(planTask({type:'guest_beauty',contact:'kuzya',care:'style'}),undefined);
 assert.equal(planTask({type:'guest_beauty',contact:'alisa',care:'unknown'}),undefined);
});
