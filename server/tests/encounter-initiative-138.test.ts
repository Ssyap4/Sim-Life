import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyPub,pubResidentSeat} from '../../src/shared/pubService129';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../../src/shared/coffeehouseService136';
import {advanceEncounterPrompts,activeEncounterPrompt,answerEncounterPrompt,encounterContent,validEncounterPrompts,ENCOUNTER_REPLY_MINUTES} from '../../src/shared/encounterInitiative138';
import {validContactMailbox} from '../../src/shared/contactPhone125';
import {ENCOUNTER_TOPICS} from '../../src/shared/encounterTopics138';
function fixture(place:'pub'|'coffeehouse'){
 let s=initialState();s.clock.minute=900;s.money=100000;s.world.places.vlad=place;
 const table=place==='pub'?'pub-company-left':'coffeehouse-company';
 Object.assign(s.characters.vlad,place==='pub'?pubResidentSeat('pub-company-left','vlad').approach:coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const send=(c:Record<string,unknown>)=>{const r=(place==='pub'?applyPub:applyCoffeehouse)(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
 send({type:place+'_sit',table});send({type:place+'_invite',contact:'vanya'});
 return s;
}
for(const place of ['pub','coffeehouse'] as const)test(place+' initiative respects presence, role, time and does not change needs',()=>{
 const s=fixture(place);
 advanceEncounterPrompts(s,['vlad']);assert.equal(activeEncounterPrompt(s,'vlad'),undefined);
 s.clock=clockAt((place==='pub'?s.pub!.guests![0]:s.coffeehouse!.guests[0]).arriveAt+2);
 advanceEncounterPrompts(s,[]);assert.equal(activeEncounterPrompt(s,'vlad'),undefined);
 const before=structuredClone(s);advanceEncounterPrompts(s,['vlad']);
 const p=activeEncounterPrompt(s,'vlad')!;assert.ok(p);assert.equal(p.contact,'vanya');assert.equal(encounterContent(p).choices.length,6);
 advanceEncounterPrompts(s,['vlad']);assert.equal(s.contactMailbox!.encounterPrompts!.vlad!.length,1);
 assert.ok(validContactMailbox(JSON.parse(JSON.stringify(s.contactMailbox))));
 assert.equal(answerEncounterPrompt(s,'alina',{id:p.id,choice:0},true).ok,false);
 assert.equal(answerEncounterPrompt(s,'vlad',{id:p.id,choice:0},false).ok,false);
 assert.equal(answerEncounterPrompt(s,'vlad',{id:p.id,choice:6},true).ok,false);
 const r=answerEncounterPrompt(s,'vlad',{id:p.id,choice:4},true);assert.ok(r.ok);
 assert.deepEqual(r.state.characters,before.characters);assert.equal(r.state.money,before.money);assert.deepEqual(r.state.closeContacts,before.closeContacts);
 assert.equal(answerEncounterPrompt(r.state,'vlad',{id:p.id,choice:0},true).ok,false);
 advanceEncounterPrompts(r.state,['vlad']);assert.equal(r.state.contactMailbox!.encounterPrompts!.vlad!.length,1);
 const legacy=structuredClone(s);legacy.contactMailbox!.encounterPrompts!.vlad![0].until=p.at+12;assert.ok(validContactMailbox(legacy.contactMailbox));
 assert.equal(p.until-p.at,ENCOUNTER_REPLY_MINUTES);
 const expired=structuredClone(s);expired.clock=clockAt(p.until);advanceEncounterPrompts(expired,['vlad']);assert.equal(activeEncounterPrompt(expired,'vlad'),undefined);
 assert.equal(answerEncounterPrompt(expired,'vlad',{id:p.id,choice:0},true).ok,false);
 const departed=structuredClone(s);departed.world.places.vlad='home';advanceEncounterPrompts(departed,['vlad']);assert.equal(activeEncounterPrompt(departed,'vlad'),undefined);
 assert.ok(validEncounterPrompts(departed.contactMailbox!.encounterPrompts));
});
test('all eight friends have two distinct authored prompts, six answers each, no profanity for mother',()=>{
 assert.equal(Object.keys(ENCOUNTER_TOPICS).length,8);
 for(const topics of Object.values(ENCOUNTER_TOPICS)){assert.equal(topics.length,2);for(const t of topics)assert.equal(new Set(t.choices.map(c=>c[0])).size,6);}
 assert.doesNotMatch(JSON.stringify(ENCOUNTER_TOPICS.alinaMom),/бля|пизд|ху[йея]|нахер|сука|блин/i);
});
