
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {CLOSE_CONTACT_IDS,contactProfile} from '../../src/shared/closeContacts125';
import {residentialPlace,residentialSpawn,residentialVisitorSeats,residentialPlan,residentialRoute} from '../../src/shared/residentialHomes';
import {residentialHostChoices,residentialTalkReady,residentialGathering,joinResidentialGathering,residentialOwnerPose,residentialOwnerStatus,residentialDomesticActivity,activeResidentialPreparation,startResidentialPreparation,finishResidentialPreparation,cancelResidentialPreparation,validResidentialGatherings,residentialMealMenu,serveResidentialMeal} from '../../src/shared/residentialLife134';

test('all eight houses expose only reachable unoccupied visitor seats and a valid approach to the owner',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const s=initialState(),role=contactProfile(id).circle,other=role==='vlad'?'alina':'vlad',place=residentialPlace(id);
  s.clock=clockAt(id==='alinaMom'?1200:id==='vityok'?1350:id==='yura'?1270:id==='vanya'?1320:id==='kuzya'?1290:id==='alisa'?1320:1240);
  s.world.places[role]=place;Object.assign(s.characters[role],residentialSpawn(place,role),{pose:'idle'});
  const choices=residentialHostChoices(s,role,id);assert.ok(choices.present,id);assert.equal(choices.seats.length,3,id);
  for(const seat of choices.seats){assert.ok(residentialRoute(place,s.characters[role],seat.approach));assert.ok(residentialVisitorSeats(place).some(x=>x.reservationKey===seat.reservationKey));}
  if(choices.approach){Object.assign(s.characters[role],choices.approach);assert.ok(residentialTalkReady(s,role,id),id+' approach');}
  const dining=choices.seats.find(x=>x.room==='kitchen')!;s.world.places[other]=place;Object.assign(s.characters[other],dining.approach,{pose:'sit'});
  assert.ok(!residentialHostChoices(s,role,id).seats.some(x=>x.reservationKey===dining.reservationKey));
  s.world.places[role]='home';assert.equal(residentialHostChoices(s,role,id).seats.length,0);
 }
});
test('real preparation at every house and every seating area: leave seat, prepare at counter, return, only then serve',()=>{
 for(const id of CLOSE_CONTACT_IDS)for(const room of ['living','kitchen','yard'] as const){
  const s=initialState(),role=contactProfile(id).circle,place=residentialPlace(id);
  s.clock=clockAt(1200);s.world.places[role]=place;
  const seat=residentialVisitorSeats(place).find(x=>x.room===room)!;Object.assign(s.characters[role],seat.approach,{pose:'sit'});
  // Established visit; owner has already joined visitors.
  const to=room==='living'?'sofa-1':room==='kitchen'?'dining-1':'terrace-1';
  s.world.residentialGatherings={[id]:{from:to,to,startedAt:1100}};
  const before=structuredClone(s),g=residentialGathering(s,id)!;
  assert.ok(residentialTalkReady(s,role,id),id+' '+room);
  const item=room==='kitchen'?residentialMealMenu(s,role)[0].item:room==='living'?'coffee':'tea';
  const p=startResidentialPreparation(s,role,item);assert.ok(p,id+' '+room);
  assert.ok(validResidentialGatherings(s.world.residentialGatherings));
  assert.equal(startResidentialPreparation(s,role,item),undefined);
  assert.equal(finishResidentialPreparation(s,role,item,p.startedAt),false);
  assert.equal(s.money,before.money);assert.deepEqual(s.characters,before.characters);assert.deepEqual(s.closeContacts,before.closeContacts);
  const counter=residentialPlan(place).sockets.find(x=>x.id==='cook-right')!;
  const cooking=residentialDomesticActivity(s,id,p.atCounter+1);
  assert.equal(cooking?.kind,'cook',id+' '+room);assert.equal(residentialOwnerStatus(s,id,p.atCounter).step.socket,'cook-right');
  const pose=residentialOwnerPose(s,id,p.atCounter+1);assert.ok(pose&&!pose.moving);assert.ok(Math.hypot(pose.x-counter.approach.x,pose.z-counter.approach.z)<.03);
  assert.equal(residentialOwnerStatus(s,id,p.returnAt).step.socket,to);
  assert.ok(!activeResidentialPreparation(s,id,p.serveAt));
  s.clock=clockAt(p.serveAt);assert.ok(finishResidentialPreparation(s,role,item,p.startedAt));
  assert.equal(g.preparation,undefined);assert.ok(residentialTalkReady(s,role,id));
  assert.equal(finishResidentialPreparation(s,role,item,p.startedAt),false);
  if(room==='kitchen')assert.ok(serveResidentialMeal(s,role,item));
  assert.equal(s.money,before.money);
 }
});
test('cancelled preparations return the host without an award, and malformed preparation cannot enter a save',()=>{
 const s=initialState();s.clock=clockAt(1200);const role='alina',id='alinaMom',place=residentialPlace(id);
 s.world.places[role]=place;Object.assign(s.characters[role],residentialVisitorSeats(place).find(x=>x.room==='living')!.approach,{pose:'sit'});
 s.world.residentialGatherings={[id]:{from:'sofa-1',to:'sofa-1',startedAt:1100}};
 const p=startResidentialPreparation(s,role,'tea')!;assert.ok(p);const before=structuredClone(s.characters);
 assert.ok(!validResidentialGatherings({[id]:{...residentialGathering(s,id),preparation:{...p,serveAt:p.serveAt-1}}}));
 cancelResidentialPreparation(s,role);assert.equal(p.cancelled,true);assert.ok(activeResidentialPreparation(s,id));
 s.clock=clockAt(p.serveAt);assert.equal(finishResidentialPreparation(s,role,'tea',p.startedAt),false);assert.equal(activeResidentialPreparation(s,id),undefined);assert.deepEqual(s.characters,before);
 assert.ok(joinResidentialGathering(s,role));assert.ok(startResidentialPreparation(s,role,'coffee'));
});
