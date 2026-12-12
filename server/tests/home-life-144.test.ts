import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {HOME_PERGOLA, HOME_PERGOLA_ENTRY, HOME_PERGOLA_SEATS, HOME_FLOOR, HOME_YARD, HOUSE} from '../../src/shared/home';
import {HOME_GATE_INSIDE} from '../../src/shared/district';
import {CAR_APPROACH, MINI_APPROACH, placeObstacles} from '../../src/shared/locations';
import {planWalk, pointIsClear, segmentIsClear} from '../../src/game/navigation';
import {applyGuestVisit, guestMeetingPoint, validGuestVisits} from '../../src/shared/guestVisits125';

test('front pergola is outside both parking bays and house, with open access',()=>{
 const p=HOME_PERGOLA;
 assert.ok(p.z-p.depth/2>HOUSE.maxZ);
 assert.ok(p.x+p.width/2<HOME_YARD.parking.x-1.42);
 for(const installed of [false,true]){
  const s=initialState();s.garden!.installed=installed;
  const obs=placeObstacles('home',s.furnishing,undefined,installed);
  for(const point of [HOME_PERGOLA_ENTRY,CAR_APPROACH,MINI_APPROACH,...HOME_PERGOLA_SEATS.map(x=>x.approach)]){
   assert.ok(pointIsClear(point,obs,HOME_FLOOR),JSON.stringify(point));
   const r=planWalk(HOME_GATE_INSIDE,point,obs,HOME_FLOOR);
   assert.ok(r);assert.deepEqual(r.path.at(-1),point);
  }
  s.clock.minute=600;
  let state=s;
  for(const contact of ['kuzya','alisa']){
   const result=applyGuestVisit(state,'vlad',{type:'guest_invite',contact});
   assert.ok(result.ok,result.ok?'':result.reason);state=result.state;
  }
  assert.ok(validGuestVisits(state.guestVisits));
  for(const visit of state.guestVisits!.items){
   assert.deepEqual(visit.route.path.at(-1),guestMeetingPoint(visit.slot));
   let prev=visit.route.from;
   for(const p of visit.route.path){
    assert.ok(segmentIsClear(prev,p,obs,HOME_FLOOR));
    assert.ok(prev.z>HOUSE.maxZ&&p.z>HOUSE.maxZ);
    prev=p;
   }
  }
 }
});
