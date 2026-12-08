import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applySocialPlan,advanceSocialPlan} from '../../src/shared/socialPlans130';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {guestOutings,advanceGuestOuting,applyGuestOuting,groupBowlingReady,startOutingHockey,finishOutingHockey,outingGroupBowling,GROUP_BOWLING_SECONDS} from '../../src/shared/guestOutings125';
import {validGuestVisits} from '../../src/shared/guestVisits125';
import {approachFor,stationById} from '../../src/shared/locations';
import {planTask,evaluateTask} from '../tasks';
const command={type:'local_activity',action:'guestVenueBowling',station:'venue-bowling',confirmedPrice:1200,groupBowling:true};
function company(){
 let s=initialState();s.clock.minute=900;s.money=100000;
 const p=applySocialPlan(s,'vlad',{type:'social_pub_plan',place:'venue',contacts:['kuzya','yura'],delay:30});assert.ok(p.ok);s=p.state;s.clock=clockAt(s.pubPlan!.startAt);s.world.places.vlad='venue';advanceSocialPlan(s,['vlad']);
 const advance=()=>{s.clock=clockAt(Math.max(...guestOutings(s).map(g=>g.arriveAt))+2);advanceGuestOuting(s,['vlad']);};advance();
 const first=s.guestVisits!.outing!,second=s.guestVisits!.secondOuting!;
 if(second.station==='venue-bowling'){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_switch',contact:second.contact});assert.ok(r.ok);s=r.state;}
 else if(first.station!=='venue-bowling'){const r=applyGuestOuting(s,'vlad',{type:'guest_outing_move',contact:first.contact,station:'venue-bowling'});assert.ok(r.ok);s=r.state;advance();}
 Object.assign(s.characters.vlad,approachFor(stationById('venue','venue-bowling')!,'vlad'),{pose:'idle',energy:100});
 for(const o of guestOutings(s))o.endAt=o.arriveAt+90;
 // A real extension is needed if the company has less than 78 minutes left.
 const b=s.guestVisits!.secondOuting!;const a=s.guestVisits!.outing!;if(Math.min(a.endAt,b.endAt)-gameMinutes(s.clock)<=78){a.endAt+=30;a.extensionMinutes=30;b.endAt+=30;b.extensionMinutes=30;}
 assert.ok(validGuestVisits(s.guestVisits));return s;
}
test('group mode is explicit and uses the existing lane resource',()=>{
 const p=planTask(command)!;assert.ok(p);assert.equal(p.durationMs,GROUP_BOWLING_SECONDS*1000);assert.equal(p.resource,'venue:venueBowling');
 assert.equal(planTask({...command,confirmedPrice:1}),null);assert.equal(planTask({...command,action:'guestVenueUno',station:'venue-uno',confirmedPrice:450}),null);
 assert.equal(planTask({...command,groupBowling:undefined})?.durationMs,75000);
});
test('group bowling uses three distinct participants and settles once, with one fee and both memories',()=>{
 const s=company();assert.ok(groupBowlingReady(s,'vlad'));assert.equal(groupBowlingReady(s,'alina'),false);assert.ok(startOutingHockey(s,'vlad',42,true));assert.ok(validGuestVisits(s.guestVisits));
 const m=outingGroupBowling(s)!;assert.equal(m.players.length,3);assert.equal(new Set(m.players).size,3);
 assert.equal(startOutingHockey(s,'vlad',43,true),false);
 s.clock=clockAt(gameMinutes(s.clock)+75);const p=planTask(command)!;const old=s.money;
 const r=evaluateTask(s,'vlad',p.command);assert.ok(r.ok);assert.equal(r.state.money,old-1200);
 const names=guestOutings(r.state).map(g=>g.contact);const result=finishOutingHockey(r.state,'vlad',42,true);assert.ok(result);assert.equal(finishOutingHockey(r.state,'vlad',42,true),undefined);
 for(const id of names)assert.equal(r.state.closeContacts!.bonds[id].vlad.memories?.filter(m=>m.detail?.startsWith('Боулинг компанией')).length,1);
 assert.ok(validGuestVisits(r.state.guestVisits));
});
test('leaving second guest cancels group session and does not settle fee',()=>{
 const s=company();assert.ok(startOutingHockey(s,'vlad',42,true));const old=s.money;const r=applyGuestOuting(s,'vlad',{type:'guest_outing_end',contact:s.guestVisits!.secondOuting!.contact});assert.ok(r.ok);assert.equal(r.state.guestVisits!.outing!.venueMatch,undefined);assert.equal(r.state.money,old);
 assert.equal(finishOutingHockey(r.state,'vlad',42,true),undefined);assert.equal(groupBowlingReady(r.state,'vlad'),false);
});
