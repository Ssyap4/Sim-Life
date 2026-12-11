import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyPub,pubResidentSeat} from '../../src/shared/pubService129';
import {applyCoffeehouse,coffeehouseResidentSeat} from '../../src/shared/coffeehouseService136';
import {advanceAmbientChats,ambientChatView,validAmbientChats} from '../../src/shared/ambientChat138';
import {validContactMailbox} from '../../src/shared/contactPhone125';
function fixture(place:'pub'|'coffeehouse'){
 let s=initialState();s.clock.minute=900;s.money=100000;s.world.places.vlad=place;
 const table=place==='pub'?'pub-company-left':'coffeehouse-company';
 Object.assign(s.characters.vlad,place==='pub'?pubResidentSeat('pub-company-left','vlad').approach:coffeehouseResidentSeat('coffeehouse-company','vlad').approach,{pose:'idle'});
 const send=(c:Record<string,unknown>)=>{const r=(place==='pub'?applyPub:applyCoffeehouse)(s,'vlad',{...c,sequence:s.world.sequence.vlad});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;};
 send({type:place+'_sit',table});for(const contact of ['kuzya','vanya'])send({type:place+'_invite',contact});
 s.clock=clockAt(Math.max(...(place==='pub'?s.pub!.guests!:s.coffeehouse!.guests).map(g=>g.arriveAt))+2);
 return s;
}
for(const place of ['pub','coffeehouse'] as const)test(place+' friends exchange three timed lines without any player reply',()=>{
 const s=fixture(place),before=structuredClone(s),at=gameMinutes(s.clock);
 advanceAmbientChats(s,[]);assert.equal(ambientChatView(s,'vlad'),undefined);
 advanceAmbientChats(s,['vlad']);const first=ambientChatView(s,'vlad')!;assert.equal(first.lines.length,1);
 advanceAmbientChats(s,['vlad']);assert.equal(s.contactMailbox!.ambientChats!.length,1);
 s.clock=clockAt(at+2);advanceAmbientChats(s,['vlad']);
 const second=ambientChatView(s,'vlad')!;assert.equal(second.lines.length,2);
 assert.notEqual(second.lines[0].contact,second.lines[1].contact);assert.equal(second.lines[1].to,second.lines[0].contact);
 s.clock=clockAt(at+4);advanceAmbientChats(s,['vlad']);
 const third=ambientChatView(s,'vlad')!;assert.equal(third.lines.length,3);assert.equal(third.lines[2].to,third.lines[1].contact);
 assert.deepEqual(ambientChatView(JSON.parse(JSON.stringify(s)),'vlad'),third);assert.ok(validContactMailbox(s.contactMailbox));
 assert.deepEqual(s.characters,before.characters);assert.equal(s.money,before.money);assert.deepEqual(s.closeContacts,before.closeContacts);
 assert.equal(ambientChatView(s,'alina'),undefined);
 const moved=structuredClone(s);moved.world.places.vlad='home';assert.equal(ambientChatView(moved,'vlad'),undefined);
 s.clock=clockAt(at+18);advanceAmbientChats(s,['vlad']);assert.equal(ambientChatView(s,'vlad'),undefined);assert.equal(s.contactMailbox!.ambientChats!.length,1);
});
test('ambient save validation rejects impossible speakers and stages',()=>{
 const s=fixture('pub');advanceAmbientChats(s,['vlad']);const item=s.contactMailbox!.ambientChats![0];
 assert.ok(validAmbientChats([item]));assert.equal(validAmbientChats([{...item,step:4}]),false);assert.equal(validAmbientChats([{...item,people:['kuzya','kuzya']}]),false);
});

test('two residents at one table see one shared conversation, then a different topic after cooldown',()=>{
 let s=fixture('pub');s.world.places.alina='pub';
 Object.assign(s.characters.alina,pubResidentSeat('pub-company-left','alina').approach,{pose:'idle'});
 const seated=applyPub(s,'alina',{type:'pub_sit',table:'pub-company-left',sequence:s.world.sequence.alina});assert.ok(seated.ok);s=seated.state;
 const at=gameMinutes(s.clock);advanceAmbientChats(s,['vlad','alina']);
 assert.equal(s.contactMailbox!.ambientChats!.length,1);const first=ambientChatView(s,'vlad')!;assert.deepEqual(first,ambientChatView(s,'alina'));
 s.clock=clockAt(at+4);advanceAmbientChats(s,['alina','vlad']);
 assert.deepEqual(ambientChatView(s,'vlad'),ambientChatView(s,'alina'));
 s.clock=clockAt(at+44);advanceAmbientChats(s,['alina','vlad']);assert.equal(s.contactMailbox!.ambientChats!.length,1);
 s.clock=clockAt(at+45);advanceAmbientChats(s,['alina','vlad']);assert.equal(s.contactMailbox!.ambientChats!.length,2);
 const second=ambientChatView(s,'vlad')!;assert.notEqual(first.title,second.title);assert.notEqual(first.lines[0].contact,second.lines[0].contact);
 assert.deepEqual(second,ambientChatView(s,'alina'));assert.ok(validContactMailbox(s.contactMailbox));
});
