import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type CharacterId,type GameState} from '../../src/shared/protocol';
import {applyWorld} from '../locations';
import {advancePub,pubSeated,pubResidentSeat,validPub,pubPresentGuests,pubGuestPose,pubFriendTopics,pairPending} from '../../src/shared/pubService129';
import {PUB_BEERS,PUB_FOOD} from '../../src/shared/pub129';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';import {tmpdir} from 'node:os';
function apply(s:GameState,role:CharacterId,c:Record<string,unknown>){const r=applyWorld(s,role,{sequence:s.world.sequence[role],...c});assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
function seated(){let s=initialState();s.clock.minute=900;s.money=100000;for(const role of ['vlad','alina'] as const){s.world.places[role]='pub';Object.assign(s.characters[role],pubResidentSeat('pub-company-left',role).approach,{pose:'idle'});s=apply(s,role,{type:'pub_sit',table:'pub-company-left'});}return s;}
test('both residents occupy independent seats; ordering is confirmed, charged exactly once and persisted',()=>{
 let s=seated();assert.notEqual(s.pub!.seats.vlad!.seat,s.pub!.seats.alina!.seat);assert.ok(validPub(s.pub));const before=structuredClone(s),seq=s.world.sequence.vlad;
 assert.equal(applyWorld(s,'vlad',{type:'pub_order',item:'pils',confirmedPrice:1,sequence:seq}).ok,false);
 assert.equal(applyWorld(s,'vlad',{type:'pub_order',item:'snackBoard',confirmedPrice:1,sequence:seq}).ok,false);
 s=apply(s,'vlad',{type:'pub_order',item:'pils',confirmedPrice:PUB_BEERS.pils.price});assert.equal(s.money,before.money-PUB_BEERS.pils.price);
 assert.deepEqual(s.pub!.seats.alina,before.pub!.seats.alina);
 assert.equal(applyWorld(s,'vlad',{type:'pub_order',item:'pils',confirmedPrice:PUB_BEERS.pils.price,sequence:seq}).ok,false);
 assert.deepEqual(before.characters,s.characters);
 const id=s.pub!.seats.vlad!.orders[0].id;
 assert.equal(applyWorld(s,'alina',{type:'pub_consume',id,sequence:s.world.sequence.alina}).ok,false);
 assert.equal(applyWorld(s,'vlad',{type:'pub_consume',id,sequence:s.world.sequence.vlad}).ok,false);
 assert.ok(validPub(s.pub));
 const dir=mkdtempSync(join(tmpdir(),'pub129-'));try{const f=openServerFiles(dir);f.save(s);assert.deepEqual(f.load().pub,s.pub);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('ready order must be started, completes only while seated online; no second charge or double reward',()=>{
 let s=seated();s.characters.vlad.hunger=20;s=apply(s,'vlad',{type:'pub_order',item:'burger',confirmedPrice:PUB_FOOD.burger.price});const o=s.pub!.seats.vlad!.orders[0],balance=s.money;
 s.clock=clockAt(o.readyAt);advancePub(s,['vlad']);assert.equal(s.characters.vlad.hunger,20);
 s=apply(s,'vlad',{type:'pub_consume',id:o.id});const until=s.pub!.seats.vlad!.orders[0].until!;
 s.clock=clockAt(until);advancePub(s,[]);assert.equal(s.characters.vlad.hunger,20);
 advancePub(s,['vlad']);assert.equal(s.characters.vlad.hunger,85);assert.equal(s.money,balance);assert.equal(s.pub!.seats.vlad!.orders.length,0);
 advancePub(s,['vlad']);assert.equal(s.characters.vlad.hunger,85);assert.ok(validPub(s.pub));
});
test('shared daily alcohol cap includes pending orders; leaving with unpaid-in-time courses needs confirmation',()=>{
 let s=seated();s.dailyAlcohol={vlad:{day:s.clock.day,count:2}};
 s=apply(s,'vlad',{type:'pub_order',item:'pils',confirmedPrice:PUB_BEERS.pils.price});
 assert.equal(applyWorld(s,'vlad',{type:'pub_order',item:'stout',confirmedPrice:PUB_BEERS.stout.price,sequence:s.world.sequence.vlad}).ok,false);
 s=apply(s,'vlad',{type:'pub_order',item:'zero',confirmedPrice:PUB_BEERS.zero.price});
 assert.equal(applyWorld(s,'vlad',{type:'pub_leave',sequence:s.world.sequence.vlad}).ok,false);
 assert.equal(applyWorld(s,'vlad',{type:'walk',place:'pub',x:0,z:0}).ok,false);
 s=apply(s,'vlad',{type:'pub_leave',confirmed:true});assert.equal(pubSeated(s,'vlad'),undefined);assert.ok(pubSeated(s,'alina'));assert.equal(s.dailyAlcohol!.vlad!.count,2);
});
test('remote and closed venue seating rejected; invalid state fields rejected',()=>{
 const s=initialState();assert.equal(applyWorld(s,'vlad',{type:'pub_sit',table:'pub-pair-left',sequence:0}).ok,false);
 let a=seated();a.clock.minute=200;assert.equal(applyWorld(a,'vlad',{type:'pub_order',item:'water',confirmedPrice:180,sequence:a.world.sequence.vlad}).ok,false);
 const bad=structuredClone(a.pub!);bad.seats.vlad!.seat=99;assert.equal(validPub(bad),false);
 assert.ok(gameMinutes(a.clock)>=0);
});

test('six-person party: four independent friends arrive, talk during meals and leave without cross-role charges',()=>{
 let s=seated(),money=s.money;
 for(const [role,id] of [['vlad','kuzya'],['alina','alisa'],['vlad','vityok'],['alina','sonya']] as const)s=apply(s,role,{type:'pub_invite',contact:id});
 const guests=s.pub!.guests!;assert.equal(guests.length,4);assert.equal(new Set(guests.map(g=>g.seat)).size,4);assert.ok(validPub(s.pub));assert.equal(s.money,money);
 assert.equal(applyWorld(s,'vlad',{type:'pub_invite',contact:'vanya',sequence:s.world.sequence.vlad}).ok,false);
 assert.equal(applyWorld(s,'alina',{type:'pub_dismiss',contact:'kuzya',sequence:s.world.sequence.alina}).ok,false);
 assert.equal(applyWorld(s,'vlad',{type:'pub_talk',topic:'group_life',sequence:s.world.sequence.vlad}).ok,false);
 s.clock=clockAt(Math.max(...guests.map(g=>g.arriveAt))+2);advancePub(s,['vlad','alina']);
 assert.equal(pubPresentGuests(s,'pub-company-left').length,4);for(const g of guests)assert.equal(pubGuestPose(g,gameMinutes(s.clock))?.seated,1);
 s=apply(s,'vlad',{type:'pub_order',item:'burger',confirmedPrice:PUB_FOOD.burger.price});
 const o=s.pub!.seats.vlad!.orders[0];s.clock=clockAt(o.readyAt);s=apply(s,'vlad',{type:'pub_consume',id:o.id});
 const orders=structuredClone(s.pub!.seats.vlad!.orders),balance=s.money;
 s=apply(s,'vlad',{type:'pub_talk',topic:'group_life'});assert.equal(s.pub!.talks!.at(-1)!.replies.length,4);assert.deepEqual(s.pub!.seats.vlad!.orders,orders);assert.equal(s.money,balance);
 assert.ok(validPub(s.pub));const dir=mkdtempSync(join(tmpdir(),'pub-party129-'));try{const f=openServerFiles(dir);f.save(s);assert.deepEqual(f.load().pub,s.pub);}finally{rmSync(dir,{recursive:true,force:true});}
 s=apply(s,'vlad',{type:'pub_dismiss',contact:'kuzya'});const leaving=s.pub!.guests!.find(g=>g.contact==='kuzya')!;assert.ok(leaving.leaving);assert.ok(validPub(s.pub));s.clock=clockAt(leaving.arriveAt);advancePub(s,['vlad','alina']);assert.equal(s.pub!.guests!.length,3);
});

test('shared platter is paid once, portions are finite, both residents and friends can partake',()=>{
 let s=seated();s=apply(s,'vlad',{type:'pub_invite',contact:'kuzya'});s=apply(s,'alina',{type:'pub_invite',contact:'alisa'});s.clock=clockAt(Math.max(...s.pub!.guests!.map(g=>g.arriveAt))+2);
 const money=s.money;s=apply(s,'vlad',{type:'pub_order',item:'snackBoard',confirmedPrice:PUB_FOOD.snackBoard.price});assert.equal(s.money,money-PUB_FOOD.snackBoard.price);
 const o=s.pub!.shared![0],id=o.id;
 assert.equal(applyWorld(s,'alina',{type:'pub_take',id,sequence:s.world.sequence.alina}).ok,false);
 assert.equal(applyWorld(s,'alina',{type:'pub_order',item:'snackBoard',confirmedPrice:PUB_FOOD.snackBoard.price,sequence:s.world.sequence.alina}).ok,false);
 s.clock=clockAt(o.readyAt);assert.equal(applyWorld(s,'alina',{type:'pub_take',id,contact:'kuzya',sequence:s.world.sequence.alina}).ok,false);
 s=apply(s,'vlad',{type:'pub_take',id});s=apply(s,'alina',{type:'pub_take',id});s=apply(s,'vlad',{type:'pub_take',id,contact:'kuzya'});
 assert.equal(s.pub!.shared![0].remaining,1);assert.equal(applyWorld(s,'vlad',{type:'pub_take',id,contact:'kuzya',sequence:s.world.sequence.vlad}).ok,false);
 assert.ok(validPub(s.pub));s=apply(s,'alina',{type:'pub_take',id,contact:'alisa'});assert.equal(s.pub!.shared!.length,0);assert.equal(s.money,money-PUB_FOOD.snackBoard.price);assert.ok(validPub(s.pub));
 assert.equal(applyWorld(s,'vlad',{type:'pub_take',id,sequence:s.world.sequence.vlad}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'pub-shared129-'));try{const f=openServerFiles(dir);f.save(s);assert.deepEqual(f.load().pub,s.pub);}finally{rmSync(dir,{recursive:true,force:true});}
 s.characters.vlad.hunger=10;s.clock=clockAt(o.readyAt+PUB_FOOD.snackBoard.minutes);advancePub(s,['vlad','alina']);assert.equal(s.characters.vlad.hunger,46);assert.equal(s.pub!.seats.vlad!.orders.length,0);assert.equal(s.pub!.guests![0].snack,undefined);assert.equal(s.money,money-PUB_FOOD.snackBoard.price);
});

test('guest meals and drinks have explicit confirmation, role ownership, finite serving time and safe departure',()=>{
 let s=seated();s=apply(s,'vlad',{type:'pub_invite',contact:'kuzya'});s=apply(s,'alina',{type:'pub_invite',contact:'alisa'});s.clock=clockAt(Math.max(...s.pub!.guests!.map(g=>g.arriveAt))+2);
 const money=s.money,deny=(role:CharacterId,c:Record<string,unknown>)=>assert.equal(applyWorld(s,role,{...c,sequence:s.world.sequence[role]}).ok,false);
 deny('alina',{type:'pub_guest_order',contact:'kuzya',item:'pils',confirmedPrice:PUB_BEERS.pils.price});
 deny('vlad',{type:'pub_guest_order',contact:'kuzya',item:'pils',confirmedPrice:1});
 deny('vlad',{type:'pub_guest_order',contact:'kuzya',item:'snackBoard',confirmedPrice:PUB_FOOD.snackBoard.price});
 const seq=s.world.sequence.vlad;
 s=apply(s,'vlad',{type:'pub_guest_order',contact:'kuzya',item:'pils',confirmedPrice:PUB_BEERS.pils.price});
 assert.equal(s.money,money-PUB_BEERS.pils.price);assert.equal(applyWorld(s,'vlad',{type:'pub_guest_order',contact:'kuzya',item:'pils',confirmedPrice:PUB_BEERS.pils.price,sequence:seq}).ok,false);
 deny('vlad',{type:'pub_guest_order',contact:'kuzya',item:'water',confirmedPrice:180});
 deny('vlad',{type:'pub_dismiss',contact:'kuzya'});deny('vlad',{type:'pub_leave'});
 s=apply(s,'alina',{type:'pub_guest_order',contact:'alisa',item:'burger',confirmedPrice:PUB_FOOD.burger.price});
 assert.ok(validPub(s.pub));const guests=s.pub!.guests!,first=guests[0].order!,second=guests[1].order!,balance=s.money;assert.notEqual(first.id,second.id);
 const dir=mkdtempSync(join(tmpdir(),'pub-treat129-'));try{const f=openServerFiles(dir);f.save(s);assert.deepEqual(f.load().pub,s.pub);}finally{rmSync(dir,{recursive:true,force:true});}
 s.clock=clockAt(first.until);advancePub(s,['vlad','alina']);assert.equal(s.pub!.guests![0].order,undefined);assert.ok(s.pub!.guests![1].order);assert.equal(s.money,balance);
 s=apply(s,'vlad',{type:'pub_guest_order',contact:'kuzya',item:'stout',confirmedPrice:PUB_BEERS.stout.price});const until=s.pub!.guests![0].order!.until;s.clock=clockAt(until);advancePub(s,['vlad','alina']);deny('vlad',{type:'pub_guest_order',contact:'kuzya',item:'ipa',confirmedPrice:PUB_BEERS.ipa.price});
 s=apply(s,'vlad',{type:'pub_guest_order',contact:'kuzya',item:'zero',confirmedPrice:PUB_BEERS.zero.price});assert.ok(validPub(s.pub));assert.equal(s.pub!.guests![0].beerCount,2);
});

test('personal conversations reuse real individual topics, and extensions preserve orders and cap at 90 minutes',()=>{
 let s=seated();s=apply(s,'vlad',{type:'pub_invite',contact:'kuzya'});s=apply(s,'alina',{type:'pub_invite',contact:'alisa'});s.clock=clockAt(Math.max(...s.pub!.guests!.map(g=>g.arriveAt))+2);
 const money=s.money,relation=structuredClone(s.relationship),topic=pubFriendTopics('kuzya').find(t=>t.id==='visit:games')!,end=s.pub!.guests![0].endAt;
 s=apply(s,'vlad',{type:'pub_talk',contact:'kuzya',topic:topic.id});
 assert.deepEqual(s.pub!.talks!.at(-1)!.replies,[{contact:'kuzya',text:topic.replies[0]}]);assert.ok(validPub(s.pub));
 assert.equal(applyWorld(s,'vlad',{type:'pub_talk',contact:'kuzya',topic:topic.id,sequence:s.world.sequence.vlad}).ok,false);
 assert.equal(applyWorld(s,'alina',{type:'pub_extend',contact:'kuzya',sequence:s.world.sequence.alina}).ok,false);
 s=apply(s,'vlad',{type:'pub_extend',contact:'kuzya'});s=apply(s,'vlad',{type:'pub_extend',contact:'kuzya'});s=apply(s,'vlad',{type:'pub_extend',contact:'kuzya'});
 assert.equal(s.pub!.guests![0].endAt,end+90);assert.equal(s.pub!.guests![0].extended,90);
 assert.equal(applyWorld(s,'vlad',{type:'pub_extend',contact:'kuzya',sequence:s.world.sequence.vlad}).ok,false);assert.equal(s.money,money);assert.deepEqual(s.relationship,relation);assert.ok(validPub(s.pub));
 s=apply(s,'vlad',{type:'pub_dismiss',contact:'kuzya'});assert.ok(validPub(s.pub));assert.equal(s.pub!.guests![0].extended,undefined);
});
test('pub pair talks need both real players; consent and rejection do not alter orders or money',()=>{
 let s=seated();s=apply(s,'vlad',{type:'pub_order',item:'zero',confirmedPrice:PUB_BEERS.zero.price});const before=structuredClone(s),topic='cafeCare';
 const send=(role:CharacterId,c:Record<string,unknown>,online=true)=>applyWorld(s,role,{...c,sequence:s.world.sequence[role]},online);
 assert.equal(send('vlad',{type:'pub_pair_talk',topic},false).ok,false);
 let r=send('vlad',{type:'pub_pair_talk',topic});assert.ok(r.ok);s=r.state;const t=s.pub!.pairTalk!;assert.ok(pairPending(s,t));assert.ok(validPub(s.pub));assert.deepEqual(s.relationship,before.relationship);
 assert.equal(send('vlad',{type:'pub_pair_answer',id:t.id,reply:0}).ok,false);assert.equal(send('alina',{type:'pub_pair_answer',id:t.id,reply:99}).ok,false);
 r=send('alina',{type:'pub_pair_answer',id:t.id,reply:0});assert.ok(r.ok);s=r.state;assert.equal(s.pub!.pairTalk!.reply,0);assert.equal(pairPending(s,s.pub!.pairTalk!),false);assert.ok(validPub(s.pub));assert.equal(s.money,before.money);assert.deepEqual(s.pub!.seats,before.pub!.seats);assert.notDeepEqual(s.relationship,before.relationship);
 assert.equal(send('alina',{type:'pub_pair_answer',id:t.id,reply:0}).ok,false);
 const relationship=structuredClone(s.relationship);r=send('alina',{type:'pub_pair_talk',topic:'cafePlans'});assert.ok(r.ok);s=r.state;r=send('vlad',{type:'pub_pair_answer',id:s.pub!.pairTalk!.id,reply:-1});assert.ok(r.ok);s=r.state;assert.deepEqual(s.relationship,relationship);assert.ok(validPub(s.pub));
 r=send('vlad',{type:'pub_pair_talk',topic:'cafeTalk'});assert.ok(r.ok);s=r.state;advancePub(s,['vlad']);assert.equal(s.pub!.pairTalk!.closed,'expired');assert.ok(validPub(s.pub));
});

test('leaving a table immediately expires unanswered pair talk and clears only abandoned shared orders',()=>{
 let s=seated();s=apply(s,'vlad',{type:'pub_order',item:'snackBoard',confirmedPrice:PUB_FOOD.snackBoard.price});
 const balance=s.money;
 const r=applyWorld(s,'vlad',{type:'pub_pair_talk',topic:'cafePlans',sequence:s.world.sequence.vlad},true);assert.ok(r.ok);s=r.state;
 s=apply(s,'alina',{type:'pub_leave'});assert.equal(s.pub!.pairTalk!.closed,'expired');assert.equal(s.pub!.shared!.length,1);
 s=apply(s,'alina',{type:'pub_sit',table:'pub-company-left'});assert.equal(pairPending(s,s.pub!.pairTalk!),false);
 s=apply(s,'alina',{type:'pub_leave'});assert.equal(applyWorld(s,'vlad',{type:'pub_leave',sequence:s.world.sequence.vlad}).ok,false);
 s=apply(s,'vlad',{type:'pub_leave',confirmed:true});assert.equal(s.pub!.shared!.length,0);assert.equal(s.money,balance);
 s=apply(s,'vlad',{type:'pub_sit',table:'pub-company-left'});assert.equal(s.pub!.shared!.length,0);assert.ok(validPub(s.pub));
});
test('pending guest is cancelled on host departure; arrived guests remain safely serialized during departure',()=>{
 let s=seated();s=apply(s,'vlad',{type:'pub_invite',contact:'kuzya'});s=apply(s,'alina',{type:'pub_invite',contact:'alisa'});s=apply(s,'vlad',{type:'pub_leave'});
 assert.equal(s.pub!.guests!.length,1);assert.equal(s.pub!.guests![0].contact,'alisa');
 s.clock=clockAt(s.pub!.guests![0].arriveAt+2);s=apply(s,'alina',{type:'pub_leave'});assert.ok(s.pub!.guests![0].leaving);assert.ok(validPub(s.pub));
 const d=mkdtempSync(join(tmpdir(),'pub-depart129-'));try{const f=openServerFiles(d);f.save(s);s=f.load();assert.ok(validPub(s.pub));}finally{rmSync(d,{recursive:true,force:true});}
 s.clock=clockAt(s.pub!.guests![0].arriveAt);advancePub(s,['vlad','alina']);assert.equal(s.pub!.guests!.length,0);
});
