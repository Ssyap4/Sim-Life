import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applySocialPlan,advanceSocialPlan} from '../../src/shared/socialPlans130';
import {clockAt} from '../../src/shared/life';
import {guestOutings,advanceGuestOuting,outingSeat} from '../../src/shared/guestOutings125';
import {outingGroupParty,OUTING_GROUP_RANGE} from '../../src/shared/contactGroup128';
import {applyContactExchange,validContactMailbox} from '../../src/shared/contactPhone125';
import {floorFor,placeObstacles} from '../../src/shared/locations';
import {pointIsClear} from '../../src/game/navigation';
test('two friends can exchange authored replies near the player in all three venues, with bounded rewards',()=>{
 for(const [place,role,ids] of [['cafe','alina',['alisa','sonya']],['park','vlad',['kuzya','yura']],['venue','vlad',['kuzya','yura']]] as const){
 const start=initialState();start.clock.minute=900;
 const plan=applySocialPlan(start,role,{type:'social_pub_plan',place,contacts:[...ids],delay:30});assert.ok(plan.ok);
 const s=plan.state;s.clock=clockAt(s.pubPlan!.startAt);s.world.places[role]=place;advanceSocialPlan(s,[role]);
 const guests=guestOutings(s);assert.equal(guests.length,2);
 s.clock=clockAt(Math.max(...guests.map(g=>g.arriveAt))+2);advanceGuestOuting(s,[role]);
 const [a,b]=guests.map(g=>outingSeat(g).position),floor=floorFor(place),obs=placeObstacles(place);let spot:{x:number,z:number}|undefined;
 for(let x=Math.min(a.x,b.x)-1;x<=Math.max(a.x,b.x)+1&&!spot;x+=.2)for(let z=Math.min(a.z,b.z)-1;z<=Math.max(a.z,b.z)+1;z+=.2){if(pointIsClear({x,z},obs,floor)&&[a,b].every(p=>Math.hypot(p.x-x,p.z-z)<=OUTING_GROUP_RANGE)){spot={x,z};break;}}
 assert.ok(spot,place+' requires reachable group space');Object.assign(s.characters[role],spot,{pose:'idle'});
 const p=outingGroupParty(s,role)!;assert.ok(p?.ready,place);
 const cmd={type:'contact_group_talk',contact:ids[0],topic:'group_life',partyKey:p.key};
 assert.equal(applyContactExchange(s,role,cmd,false).ok,false);
 assert.equal(applyContactExchange(s,role,{...cmd,partyKey:'stale'},true).ok,false);
 const r=applyContactExchange(s,role,cmd,true);assert.ok(r.ok);assert.ok(validContactMailbox(r.state.contactMailbox));const entry=r.state.contactMailbox!.items[role].at(-1)!;assert.ok(entry.group);assert.notEqual(entry.reply,entry.group.reply);
 const repeat=applyContactExchange(r.state,role,cmd,true);assert.ok(repeat.ok);assert.equal(repeat.state,r.state);
 const spam=applyContactExchange(r.state,role,{...cmd,topic:'group_funny'},true);assert.equal(spam.ok,false);
 const later=structuredClone(r.state);later.clock.minute+=4;const next=applyContactExchange(later,role,{...cmd,topic:'group_funny'},true);assert.ok(next.ok);assert.equal(next.state.characters[role].social,r.state.characters[role].social);for(const id of ids){const before:import('./../../src/shared/closeContacts125').ContactBond=r.state.closeContacts!.bonds[id][role];const after:import('./../../src/shared/closeContacts125').ContactBond=next.state.closeContacts!.bonds[id][role];assert.equal(after.closeness,before.closeness);assert.deepEqual(after.memories,before.memories);assert.equal(after.dailyCredit,before.dailyCredit);}
 Object.assign(later.characters[role],{x:100,z:100});assert.equal(applyContactExchange(later,role,{...cmd,topic:'group_weekend'},true).ok,false);
 }
});
