import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {advanceLifeStoryBook,contactLifeStories,applyLifeStoryAnswer} from '../../src/shared/lifeStoryBook138';
import {applyContactExchange,validContactMailbox} from '../../src/shared/contactPhone125';
import {applyGuestVisit,advanceGuestVisits} from '../../src/shared/guestVisits125';
import {applyPub,pubResidentSeat} from '../../src/shared/pubService129';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../../src/shared/coffeehouseService136';
import {storyNearbyReady} from '../../src/shared/storyVisit138';

const command=(s:ReturnType<typeof initialState>)=>{
 const story=contactLifeStories(s,'vlad','vanya')[0];assert.ok(story.node);
 return {type:'contact_story_visit',contact:'vanya',channel:'visit',id:story.id,node:story.nodeId,choice:0};
};
test('story at home uses same run and requires confirmed physical visit',()=>{
 let s=initialState();s.clock.minute=600;advanceLifeStoryBook(s);
 const c=command(s);assert.equal(applyContactExchange(s,'vlad',c,true).ok,false);
 const invited=applyGuestVisit(s,'vlad',{type:'guest_invite',contact:'vanya'});assert.ok(invited.ok);s=invited.state;
 s.clock=clockAt(s.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(s,['vlad']);
 assert.equal(applyContactExchange(s,'vlad',c,false).ok,false);
 const answered=applyContactExchange(s,'vlad',c,true);assert.ok(answered.ok);
 assert.equal(answered.state.money,s.money);assert.deepEqual(answered.state.characters,s.characters);
 assert.ok(validContactMailbox(answered.state.contactMailbox));
 assert.equal(applyLifeStoryAnswer(answered.state,'vlad',{...c,type:'contact_story_answer'}).ok,false);
});
for(const place of ['pub','coffeehouse'] as const)test(place+' story continues only with actual present friend at table',()=>{
 let s=initialState();s.clock.minute=900;advanceLifeStoryBook(s);s.world.places.vlad=place;
 const table=place==='pub'?'pub-company-left':'coffeehouse-company';
 Object.assign(s.characters.vlad,place==='pub'?pubResidentSeat('pub-company-left','vlad').approach:coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const send=(c:Record<string,unknown>)=>{const r=(place==='pub'?applyPub:applyCoffeehouse)(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
 send({type:place+'_sit',table});send({type:place+'_invite',contact:'vanya'});
 const c=command(s);
 assert.equal(storyNearbyReady(s,'vlad','vanya'),false);
 assert.equal(applyContactExchange(s,'vlad',c,false,false,false,true).ok,false);
 s.clock=clockAt((place==='pub'?s.pub!.guests![0]:s.coffeehouse!.guests[0]).arriveAt+2);
 assert.equal(storyNearbyReady(s,'vlad','vanya'),true);
 assert.equal(applyContactExchange(s,'vlad',c).ok,false);
 assert.equal(applyContactExchange(s,'alina',c,false,false,false,true).ok,false);
 assert.equal(applyContactExchange(s,'vlad',{...c,contact:'kuzya'},false,false,false,true).ok,false);
 const r=applyContactExchange(s,'vlad',c,false,false,false,true);assert.ok(r.ok);
 assert.deepEqual(r.state.characters,s.characters);assert.equal(r.state.money,s.money);
 assert.equal(contactLifeStories(r.state,'vlad','vanya')[0].history.length,1);
 assert.equal(applyContactExchange(r.state,'vlad',c,false,false,false,true).ok,false);
 send({type:place+'_leave'});assert.equal(applyContactExchange(s,'vlad',c,false,false,false,true).ok,false);
});
