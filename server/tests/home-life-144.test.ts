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

import {migrateLegacyPergolaVisits,guestPose} from '../../src/shared/guestVisits125';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {tableSpread144} from '../../src/shared/tableSpread144';
import {diningSurface} from '../../src/shared/diningSurface';
import {addReadyFood} from '../../src/shared/readyFood';

test('legacy seated and expected guests survive disk migration without spending or reward duplication',()=>{
 const s=initialState();s.clock.minute=600;s.money=73123;
 let state=s;
 for(const contact of ['kuzya','alisa']){
  const result=applyGuestVisit(state,'vlad',{type:'guest_invite',contact});
  assert.ok(result.ok);state=result.state;
 }
 const [a,b]=state.guestVisits!.items;
 for(const v of [a,b])v.route={from:HOME_GATE_INSIDE,path:[{x:19.1,z:8.25},{x:19.1,z:-10.25},{x:v.slot===0?-1.86:1.86,z:-10.71}]};
 a.phase='visiting';a.arriveAt=a.startAt+20;a.endAt=a.arriveAt+90;
 b.startAt=a.arriveAt+15;b.arriveAt=b.startAt+20;b.endAt=b.arriveAt+90;
 state.clock=clockAt(a.arriveAt+2);
 assert.ok(validGuestVisits(state.guestVisits,true));
 assert.equal(validGuestVisits(state.guestVisits),false);
 const before=structuredClone(state);
 const dir=mkdtempSync(join(tmpdir(),'pergola-144-'));
 try{
  const path=join(dir,'household.json');writeFileSync(path,JSON.stringify(state));
  const files=openServerFiles(dir),loaded=files.load();
  assert.ok(validGuestVisits(loaded.guestVisits));
  assert.equal(loaded.money,before.money);assert.deepEqual(loaded.pantry,before.pantry);
  assert.deepEqual(loaded.closeContacts,before.closeContacts);
  assert.equal(loaded.guestVisits!.items.length,2);
  assert.equal(loaded.guestVisits!.items[0].phase,'visiting');
  assert.equal(loaded.guestVisits!.items[1].phase,'expected');
  assert.deepEqual(loaded.guestVisits!.items[0].route.path.at(-1),guestMeetingPoint(a.slot));
  assert.deepEqual(loaded.guestVisits!.items[1].route.path.at(-1),guestMeetingPoint(b.slot));
  assert.equal(JSON.parse(readFileSync(join(dir,'household.pre-pergola-144.json'),'utf8')).money,73123);
  assert.deepEqual(files.load().guestVisits,loaded.guestVisits);
  assert.equal(migrateLegacyPergolaVisits(loaded),false);
  const p=guestPose(loaded.guestVisits!.items[0],gameMinutes(loaded.clock));
  assert.ok(p&&p.z>HOUSE.maxZ);
  const departed=applyGuestVisit(loaded,'vlad',{type:'guest_depart',contact:a.contact});
  assert.ok(departed.ok);assert.ok(validGuestVisits(departed.state.guestVisits));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('table spread reflects distinct real unexpired dishes and does not invent food',()=>{
 const s=initialState();const at=gameMinutes(s.clock);
 addReadyFood(s,'meal','omelette',2,'table');addReadyFood(s,'meal','toast',1,'table');
 addReadyFood(s,'meal','omelette',1,'table');addReadyFood(s,'meal','salad',1,'fridge');
 addReadyFood(s,'meal','blackTeaCup',1,'table',at-200);
 const snapshot=structuredClone(s.readyFood),top=diningSurface(s),spread=tableSpread144(s,top);
 assert.equal(spread.length,2);assert.deepEqual(spread.map(x=>[x.item,x.portions]),[['omelette',3],['toast',1]]);
 assert.ok(Math.abs(spread[0].z-spread[1].z)>.3);
 assert.deepEqual(s.readyFood,snapshot);
 s.furnishing.soldFixtures=['table'];assert.equal(tableSpread144(s,diningSurface(s)).length,1);
});
