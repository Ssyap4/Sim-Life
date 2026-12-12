import {VENUE_GAMES} from '../../src/shared/venue';
import {outingVenueGame,outingVenueAction,OUTING_VENUE_STATIONS} from '../../src/shared/guestOutings125';
import {planTask} from '../tasks';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {approachFor,stationById,CAFE_MENU} from '../../src/shared/locations';
import {applyGuestOuting,advanceGuestOuting,outingVisualPose,outingHostSeated,outingSeat,outingSeatReserved,outingMoveReady,outingJoinReady,startOutingBadminton,finishOutingBadminton,startOutingHockey,finishOutingHockey,outingHockeyReady,outingOrderEating,validGuestOuting,type OutingPlace} from '../../src/shared/guestOutings125';
import {applyGuestVisit,validGuestVisits} from '../../src/shared/guestVisits125';
import {applyContactExchange,topicsForContact} from '../../src/shared/contactPhone125';

for(const place of ['cafe','park'] as const)test('real '+place+' invitation, arrival, independent seat, talk and departure',()=>{
 const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place});assert.ok(r.ok,r.ok?'':r.reason);
 const a=r.state,o=a.guestVisits!.outing!;assert.equal(a.money,s.money);assert.ok(validGuestOuting(o));assert.ok(validGuestVisits(a.guestVisits));
 assert.equal(outingVisualPose(o,gameMinutes(a.clock)),null);assert.ok(outingSeatReserved(a,'vlad',place,o.station));
 assert.equal(applyGuestVisit(a,'alina',{type:'guest_invite',contact:'alisa'}).ok,false);
 assert.equal(applyGuestOuting(a,'alina',{type:'guest_outing_invite',contact:'sonya',place}).ok,false);
 a.clock=clockAt(o.startAt);advanceGuestOuting(a,['alina']);assert.equal(o.phase,'walking');assert.ok(outingVisualPose(o,o.startAt)?.moving);
 a.clock=clockAt(o.arriveAt+1);advanceGuestOuting(a,['alina']);assert.equal(o.phase,'meeting');const pose=outingVisualPose(o,gameMinutes(a.clock))!;assert.equal(pose.seated,1);assert.deepEqual({x:pose.x,z:pose.z},outingSeat(o).position);
 const c={type:'contact_exchange',contact:'alisa',channel:'visit',topic:topicsForContact('alisa','visit')[0].id};
 assert.equal(applyContactExchange(a,'alina',c,false,true).ok,false);
 a.world.places.alina=place;Object.assign(a.characters.alina,approachFor(stationById(place,o.station)!,'alina'),{pose:'sit',social:30});assert.ok(outingHostSeated(a,'alina','alisa'));
 assert.equal(outingHostSeated(a,'vlad','alisa'),false);advanceGuestOuting(a,['alina']);assert.equal(o.metAt,gameMinutes(a.clock));
 const talk=applyContactExchange(a,'alina',c,false,true);assert.ok(talk.ok,talk.ok?'':talk.reason);assert.equal(talk.state.characters.alina.social,34);
 const repeat=applyContactExchange(talk.state,'alina',c,false,true);assert.ok(repeat.ok);assert.equal(repeat.state.characters.alina.social,34);
 const e=applyGuestOuting(talk.state,'alina',{type:'guest_outing_end',contact:'alisa'});assert.ok(e.ok);const b=e.state,out=b.guestVisits!.outing!;assert.equal(out.phase,'leaving');assert.ok(validGuestOuting(out));b.clock=clockAt(out.arriveAt);advanceGuestOuting(b,['alina']);assert.equal(b.guestVisits!.outing,undefined);
});
test('invitations obey contact ownership, hours and other occupied seats',()=>{
 const s=initialState();s.clock.minute=500;assert.equal(applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'cafe'}).ok,false);
 s.clock.minute=600;assert.ok(applyGuestOuting(s,'vlad',{type:'guest_outing_invite',contact:'kuzya',place:'cafe'}).ok);assert.equal(applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'kuzya',place:'cafe'}).ok,false);
 s.world.places.vlad='cafe';Object.assign(s.characters.vlad,approachFor(stationById('cafe','cafe-left')!,'vlad'),{pose:'sit'});
 const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'cafe'});assert.ok(r.ok);assert.notEqual(r.state.guestVisits!.outing!.station,'cafe-left');
 const malformed=structuredClone(r.state.guestVisits!);malformed.outing!.route.path[0]={x:1000,z:1000};assert.equal(validGuestVisits(malformed),false);
 const cancelled=applyGuestOuting(r.state,'alina',{type:'guest_outing_end',contact:'alisa'});assert.ok(cancelled.ok);assert.equal(cancelled.state.guestVisits!.outing,undefined);
});
test('unattended meeting expires, leaving location after meeting triggers real return path',()=>{
 for(const place of ['cafe','park'] as OutingPlace[]){
 const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place});assert.ok(r.ok);const a=r.state,o=a.guestVisits!.outing!;
 a.clock=clockAt(o.endAt);advanceGuestOuting(a,['alina']);assert.equal(o.phase,'leaving');assert.ok(validGuestOuting(o));a.clock=clockAt(o.arriveAt);advanceGuestOuting(a,['alina']);assert.equal(a.guestVisits!.outing,undefined);
 }
});

test('guest cafe order requires exact price confirmation, occupied host seat and sufficient funds',()=>{
 const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'cafe'});assert.ok(r.ok);
 const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);
 const price=CAFE_MENU.cafeSalmon.price,c={type:'guest_outing_order',contact:'alisa',item:'cafeSalmon',confirmedPrice:price};
 assert.equal(applyGuestOuting(a,'alina',c).ok,false);
 a.world.places.alina='cafe';Object.assign(a.characters.alina,approachFor(stationById('cafe',o.station)!,'alina'),{pose:'sit'});
 a.money=price-1;assert.equal(applyGuestOuting(a,'alina',c).ok,false);
 a.money=100000;assert.equal(applyGuestOuting(a,'alina',{...c,confirmedPrice:1}).ok,false);assert.equal(applyGuestOuting(a,'vlad',c).ok,false);
 const paid=applyGuestOuting(a,'alina',c);assert.ok(paid.ok);const b=paid.state,v=b.guestVisits!.outing!,d=v.order!;
 assert.equal(b.money,a.money-price);assert.equal(b.ledger.at(-1)?.amount,price);assert.deepEqual(b.world.cafe,a.world.cafe);assert.ok(validGuestVisits(b.guestVisits));assert.equal(applyGuestOuting(b,'alina',c).ok,false);
 assert.equal(outingOrderEating(v,d.readyAt-1),false);assert.equal(outingOrderEating(v,d.readyAt),true);assert.equal(outingOrderEating(v,d.until),false);
 const malformed=structuredClone(b.guestVisits!);malformed.outing!.order!.readyAt++;assert.equal(validGuestVisits(malformed),false);
 b.clock=clockAt(d.until);const second=applyGuestOuting(b,'alina',c);assert.ok(second.ok);assert.equal(second.state.money,b.money-price);
 const end=applyGuestOuting(second.state,'alina',{type:'guest_outing_end',contact:'alisa'});assert.ok(end.ok);assert.equal(end.state.guestVisits!.outing!.order,undefined);
});

test('park swing transfer reserves both seats, uses real route, preserves visit deadline and returns to bench',()=>{
 const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'park'});assert.ok(r.ok);
 const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);
 const command={type:'guest_outing_move',contact:'alisa',station:'park-swing'};
 assert.equal(applyGuestOuting(a,'alina',command).ok,false);
 a.world.places.alina='park';Object.assign(a.characters.alina,approachFor(stationById('park',o.station)!,'alina'),{pose:'sit'});
 assert.ok(outingMoveReady(a,'alina','park-swing'));assert.equal(applyGuestOuting(a,'vlad',command).ok,false);
 const moved=applyGuestOuting(a,'alina',command);assert.ok(moved.ok,moved.ok?'':moved.reason);
 const b=moved.state,v=b.guestVisits!.outing!,at=gameMinutes(b.clock);
 assert.ok(validGuestVisits(b.guestVisits));assert.equal(v.endAt,o.endAt);assert.equal(v.transferFrom,o.station);
 assert.ok(outingSeatReserved(b,'vlad','park',o.station));assert.ok(outingSeatReserved(b,'vlad','park','park-swing'));
 assert.equal(outingVisualPose(v,at)!.seated,1);assert.equal(outingVisualPose(v,at+.5)!.seated,.5);
 b.clock=clockAt(v.arriveAt+1);advanceGuestOuting(b,['alina']);assert.equal(v.phase,'meeting');assert.equal(v.rise,undefined);assert.equal(outingVisualPose(v,gameMinutes(b.clock))!.seatTop,.6575);
 assert.equal(outingSeatReserved(b,'vlad','park',o.station),false);
 Object.assign(b.characters.alina,approachFor(stationById('park','park-swing')!,'alina'),{pose:'sit'});assert.ok(outingHostSeated(b,'alina','alisa'));
 const back=applyGuestOuting(b,'alina',{...command,station:'park-bench'});assert.ok(back.ok);assert.ok(validGuestVisits(back.state.guestVisits));assert.equal(back.state.guestVisits!.outing!.endAt,o.endAt);
 const end=applyGuestOuting(back.state,'alina',{type:'guest_outing_end',contact:'alisa'});assert.ok(end.ok);assert.ok(validGuestVisits(end.state.guestVisits));
});

test('guest badminton requires real court arrival, awards only completed matches and keeps valid routes',()=>{
 const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'park'});assert.ok(r.ok);
 const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);a.world.places.alina='park';Object.assign(a.characters.alina,approachFor(stationById('park',o.station)!,'alina'),{pose:'sit',social:20});
 assert.equal(startOutingBadminton(a,'alina',1),false);
 const r2=applyGuestOuting(a,'alina',{type:'guest_outing_move',contact:'alisa',station:'park-badminton'});assert.ok(r2.ok,r2.ok?'':r2.reason);const b=r2.state,v=b.guestVisits!.outing!;
 assert.ok(validGuestVisits(b.guestVisits));assert.equal(startOutingBadminton(b,'alina',1),false);
 b.clock=clockAt(v.arriveAt+2);advanceGuestOuting(b,['alina']);Object.assign(b.characters.alina,approachFor(stationById('park','park-badminton')!,'alina'),{pose:'idle'});
 assert.ok(outingJoinReady(b,'alina','park-badminton','badminton'));assert.equal(startOutingBadminton(b,'vlad',1),false);assert.ok(startOutingBadminton(b,'alina',1));assert.ok(validGuestVisits(b.guestVisits));assert.equal(startOutingBadminton(b,'alina',2),false);
 assert.equal(outingVisualPose(v,gameMinutes(b.clock)+2)!.seated,0);
 assert.equal(finishOutingBadminton(b,'alina',1,false),undefined);assert.equal(b.characters.alina.social,20);
 assert.ok(startOutingBadminton(b,'alina',2));assert.ok(finishOutingBadminton(b,'alina',2,true));assert.equal(b.characters.alina.social,25);
 finishOutingBadminton(b,'alina',2,true);assert.equal(b.characters.alina.social,25);
 const back=applyGuestOuting(b,'alina',{type:'guest_outing_move',contact:'alisa',station:'park-bench'});assert.ok(back.ok);assert.ok(validGuestVisits(back.state.guestVisits));
});

test('arena meeting preserves travel restrictions and validates consent, price and save state',()=>{
 const s=initialState();s.clock.minute=600;s.money=100000;
 const c={type:'guest_outing_invite',contact:'alisa',place:'venue'};
 assert.equal(applyGuestOuting(s,'alina',c).ok,false);
 s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});
 const r=applyGuestOuting(s,'alina',c);assert.ok(r.ok,r.ok?'':r.reason);
 const b=r.state,o=b.guestVisits!.outing!;assert.ok(validGuestVisits(b.guestVisits));assert.equal(startOutingHockey(b,'alina',1),false);
 b.clock=clockAt(o.arriveAt+2);advanceGuestOuting(b,['alina']);assert.ok(outingHockeyReady(b,'alina'));assert.equal(startOutingHockey(b,'alina',1),false);assert.equal(outingHockeyReady(b,'vlad'),false);
 Object.assign(b.characters.alina,approachFor(stationById('venue',o.station)!,'alina'),{pose:'idle'});
 assert.equal(planTask({type:'local_activity',action:'guestVenueHockey',station:'venue-hockey',confirmedPrice:1}),null);
 assert.ok(planTask({type:'local_activity',action:'guestVenueHockey',station:'venue-hockey',confirmedPrice:650}));
 assert.ok(startOutingHockey(b,'alina',1));assert.equal(o.venueMatch!.match.redLabel,'ALISA');assert.ok(validGuestVisits(b.guestVisits));assert.equal(startOutingHockey(b,'alina',2),false);assert.equal(b.money,100000);
 finishOutingHockey(b,'alina',1,false);assert.equal(b.money,100000);assert.equal(o.venueMatch,undefined);
 const end=applyGuestOuting(b,'alina',{type:'guest_outing_end',contact:'alisa'});assert.ok(end.ok);assert.ok(validGuestVisits(end.state.guestVisits));
});

test('arena billiards transfer reserves both tables, keeps deadline and requires correct payment consent',()=>{
 const s=initialState();s.clock.minute=600;s.money=100000;s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});
 const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);
 const command={type:'guest_outing_move',contact:'alisa',station:'venue-billiards'};
 assert.equal(applyGuestOuting(a,'vlad',command).ok,false);
 const m=applyGuestOuting(a,'alina',command);assert.ok(m.ok,m.ok?'':m.reason);const b=m.state,v=b.guestVisits!.outing!;assert.equal(v.endAt,o.endAt);assert.ok(validGuestVisits(b.guestVisits));assert.ok(outingSeatReserved(b,'vlad','venue','venue-hockey'));assert.ok(outingSeatReserved(b,'vlad','venue','venue-billiards'));assert.equal(b.money,100000);
 b.clock=clockAt(v.arriveAt+2);advanceGuestOuting(b,['alina']);assert.equal(outingSeatReserved(b,'vlad','venue','venue-hockey'),false);Object.assign(b.characters.alina,approachFor(stationById('venue',v.station)!,'alina'),{pose:'idle'});
 assert.equal(planTask({type:'local_activity',action:'guestVenueBilliards',station:'venue-billiards',confirmedPrice:650}),null);assert.equal(planTask({type:'local_activity',action:'guestVenueHockey',station:'venue-billiards',confirmedPrice:850}),null);
 assert.ok(planTask({type:'local_activity',action:'guestVenueBilliards',station:'venue-billiards',confirmedPrice:850}));assert.ok(startOutingHockey(b,'alina',1));assert.ok(validGuestVisits(b.guestVisits));assert.equal(applyGuestOuting(b,'alina',{...command,station:'venue-hockey'}).ok,false);finishOutingHockey(b,'alina',1,false);assert.equal(b.money,100000);
});

for(const station of OUTING_VENUE_STATIONS.filter(s=>s!=='venue-hockey'&&s!=='venue-billiards'))test('existing arena game '+station+' uses valid transfer and confirmed price',()=>{
 const s=initialState();s.clock.minute=600;s.money=100000;s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});
 const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'venue'});assert.ok(r.ok);const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);
 const m=applyGuestOuting(a,'alina',{type:'guest_outing_move',contact:'alisa',station});assert.ok(m.ok,m.ok?'':m.reason);const b=m.state,v=b.guestVisits!.outing!;
 assert.ok(validGuestVisits(b.guestVisits));b.clock=clockAt(v.arriveAt+2);advanceGuestOuting(b,['alina']);Object.assign(b.characters.alina,approachFor(stationById('venue',station)!,'alina'),{pose:'idle'});
 const game=outingVenueGame(station)!,d=VENUE_GAMES[game],action=outingVenueAction(station);
 assert.ok(planTask({type:'local_activity',action,station,confirmedPrice:d.price}));assert.equal(planTask({type:'local_activity',action,station,confirmedPrice:1}),null);
 assert.ok(startOutingHockey(b,'alina',1));assert.ok(validGuestVisits(b.guestVisits));assert.equal(outingVisualPose(v,gameMinutes(b.clock)+1)!.seated,d.seated?1:0);assert.equal(b.money,100000);
 finishOutingHockey(b,'alina',1,false);assert.equal(b.money,100000);assert.equal(v.venueMatch,undefined);
});
