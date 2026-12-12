import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {nearbyTopicsFor,nearbyRecommendations,nearbyMatches,NEARBY_PAGE_SIZE} from '../../src/shared/nearbyMenu139';
import {EXTENDED_LEGACY_TOPICS,LEGACY_MULTITURN_TOPICS} from '../../src/shared/social/legacyDialogue139';
import {dialogue} from '../../src/shared/social/dialogue';
import {newCareerProgress} from '../../src/shared/careers';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {COUPLE_DIALOGUE_TOPICS,coupleOpening,validCoupleDialogueCursor,coupleFollowup} from '../../src/shared/social/coupleDialogue139';
import {contextAvailable,NEARBY_TALK_TOPICS,SOCIAL_BY_ID,socialText,isNearbyTalk} from '../../src/shared/socialLife';
import {parkConversation,validRelationship} from '../society';

test('couple topics have six distinct choices and different authored openings for both players',()=>{
 const s=initialState();
 assert.equal(COUPLE_DIALOGUE_TOPICS.length,18);
 assert.equal(new Set(COUPLE_DIALOGUE_TOPICS.map(t=>t.id)).size,18);
 for(const a of COUPLE_DIALOGUE_TOPICS){
  assert.equal(SOCIAL_BY_ID.get(a.id),a);assert.ok(NEARBY_TALK_TOPICS.includes(a));
  assert.ok(isNearbyTalk(a.id));assert.equal(a.replies.length,6);assert.equal(new Set(a.replies).size,6);
  assert.equal(new Set(a.lines).size,6);
  for(const role of ['vlad','alina'] as const){
   assert.equal(contextAvailable(a,s,role),!['workResult','recentMoment','foodAtHome'].includes(a.id.split(':').at(-1)!));assert.equal(socialText(a,s,role),coupleOpening(s,a.id,role));
  }
  assert.notEqual(socialText(a,s,'vlad'),socialText(a,s,'alina'));
 }
});

test('completed nearby conversations advance bounded persisted rotation; reading an offer does not',()=>{
 const a=COUPLE_DIALOGUE_TOPICS[0];let s=initialState();
 const first=socialText(a,s,'vlad'),otherFirst=socialText(a,s,'alina');
 assert.equal(socialText(a,s,'vlad'),first);assert.equal(s.relationship.coupleDialogueCursor,undefined);
 const original=structuredClone(s);
 s=parkConversation(s,'vlad',a,5);
 assert.equal(original.relationship.coupleDialogueCursor,undefined);assert.equal(s.relationship.coupleDialogueCursor?.[a.id],1);
 assert.notEqual(socialText(a,s,'vlad'),first);assert.notEqual(socialText(a,s,'alina'),otherFirst);
 s=JSON.parse(JSON.stringify(s));assert.ok(validRelationship(s.relationship));
 const second=socialText(a,s,'vlad');s=parkConversation(s,'alina',a,4);
 assert.notEqual(socialText(a,s,'vlad'),second);s=parkConversation(s,'vlad',a,3);
 assert.equal(socialText(a,s,'vlad'),first);assert.equal(s.money,original.money);
 assert.ok(validRelationship(s.relationship));
});

test('legacy saves and all unrelated topics stay independent of couple rotation',()=>{
 const s=initialState();assert.ok(validRelationship(s.relationship));assert.ok(validCoupleDialogueCursor(undefined));
 const old=SOCIAL_BY_ID.get('nearTalk:day')!;
 const next=parkConversation(s,'vlad',old,0);assert.equal(next.relationship.coupleDialogueCursor,undefined);
 const a=COUPLE_DIALOGUE_TOPICS[0];
 for(const invalid of [{[a.id]:-1},{[a.id]:3},{[a.id]:0.5},{bogus:0},[],null]){
  assert.equal(validCoupleDialogueCursor(invalid),false);
  assert.equal(validRelationship({...s.relationship,coupleDialogueCursor:invalid}),false);
 }
});

test('all six branches of every topic have two distinct, valid followups',()=>{
 for(const a of COUPLE_DIALOGUE_TOPICS){
  const all:string[]=[];
  for(let n=0;n<6;n++){const lines=coupleFollowup(a.id,n);assert.ok(lines);assert.equal(lines.length,2);all.push(...lines);}
  assert.equal(new Set(all).size,12);
  for(const n of [-1,6,0.5,NaN])assert.equal(coupleFollowup(a.id,n),undefined);
  assert.ok(validRelationship({...initialState().relationship,coupleExchangeMemory:{[a.id]:{from:'alina',first:5,last:1,at:0}}}));
  assert.equal(validRelationship({...initialState().relationship,coupleExchangeMemory:{[a.id]:{from:'alina',first:5,last:2,at:0}}}),false);
 }
 assert.equal(coupleFollowup('nearTalk:quiet',0),undefined);
});

test('contextual topics require actual completed events and current food rather than invented details',()=>{
 const s=initialState();s.clock={day:5,minute:800};
 const now=gameMinutes(s.clock),get=(key:string)=>SOCIAL_BY_ID.get('nearTalk:couple139:'+key)!;
 const shift=get('workResult'),moment=get('recentMoment'),meal=get('foodAtHome');
 for(const a of [shift,moment,meal])assert.equal(contextAvailable(a,s,'vlad'),false);
 const p=newCareerProgress();p.history.push({id:1,at:now-30,title:'Смена завершена',text:'Работа окончена'});
 s.careers.residents.alina.progress.marketing=p;
 assert.ok(contextAvailable(shift,s,'vlad'));assert.equal(contextAvailable(shift,s,'alina'),false);
 assert.match(socialText(shift,s,'vlad'),/смена уже закончилась/);
 s.relationship.memories.push({at:now-60,action:'film',title:'Наш вечер с фильмом',description:'Посмотрели вместе.',group:'fun'});
 assert.ok(contextAvailable(moment,s,'alina'));assert.match(socialText(moment,s,'alina'),/Наш вечер с фильмом/);
 s.readyFood.push({kind:'meal',item:'omelette',portions:2,storage:'table',expiresAt:now+60});
 assert.ok(contextAvailable(meal,s,'vlad'));assert.match(socialText(meal,s,'vlad'),/2 порц/);
 s.world.places.alina='park';assert.equal(contextAvailable(meal,s,'vlad'),false);
 s.world.places.alina='home';s.clock=clockAt(now+4321);
 for(const a of [shift,moment,meal])assert.equal(contextAvailable(a,s,'vlad'),false);
});
test('a later conversation recalls the real saved answer, only for the actual original speaker and limited age',()=>{
 const s=initialState();s.clock={day:4,minute:800};
 const a=COUPLE_DIALOGUE_TOPICS[0],now=gameMinutes(s.clock);
 s.relationship.coupleExchangeMemory={[a.id]:{from:'vlad',first:4,last:1,at:now-1440}};
 assert.ok(socialText(a,s,'vlad').includes(a.replies[4]));
 assert.match(socialText(a,s,'vlad'),/ответила/);
 assert.ok(!socialText(a,s,'alina').includes(a.replies[4]));
 s.relationship.coupleExchangeMemory[a.id].at=now-100;
 assert.ok(!socialText(a,s,'vlad').includes(a.replies[4]));
 s.relationship.coupleExchangeMemory[a.id].at=now+100;
 assert.ok(!socialText(a,s,'vlad').includes(a.replies[4]));
});

test('twelve existing conversation topics retain IDs and original replies while gaining six openings and answers',()=>{
 assert.equal(EXTENDED_LEGACY_TOPICS.length,12);
 const s=initialState();
 for(const key of EXTENDED_LEGACY_TOPICS){
  const base=SOCIAL_BY_ID.get(key)!,near=SOCIAL_BY_ID.get('nearTalk:'+key)!;
  const old=Object.values(dialogue).flatMap(rows=>rows.trim().split('\n')).find(row=>row.startsWith(key+'|'))!.split('|');
  for(const a of [base,near,SOCIAL_BY_ID.get('parkTalk:'+key)!]){
   assert.ok(a);assert.equal(a.lines.length,6);assert.equal(a.replies.length,6);
   assert.deepEqual(a.lines.slice(0,2),old.slice(2,4));assert.deepEqual(a.replies.slice(0,3),old.slice(4));
   assert.equal(new Set(a.lines).size,6);assert.equal(new Set(a.replies).size,6);
  }
  assert.notEqual(socialText(near,s,'vlad'),socialText(near,s,'alina'));
  const all=new Set<string>();for(let day=1;day<=6;day++){s.clock.day=day;all.add(socialText(near,s,'vlad'));}
  assert.equal(all.size,6);
 }
 assert.equal(SOCIAL_BY_ID.get('riddle')!.replies.length,3);
});

test('twelve legacy topics have real choice-specific continuations only for nearby conversations',()=>{
 assert.equal(LEGACY_MULTITURN_TOPICS.length,12);
 for(const id of LEGACY_MULTITURN_TOPICS){
  const a=SOCIAL_BY_ID.get(id)!;assert.equal(a.replies.length,6);
  const all:string[]=[];
  for(let i=0;i<6;i++){const lines=coupleFollowup(id,i);assert.ok(lines);assert.equal(lines.length,2);all.push(...lines);}
  assert.equal(new Set(all).size,12);
  assert.equal(coupleFollowup(id,-1),undefined);assert.equal(coupleFollowup(id,6),undefined);
  assert.equal(coupleFollowup(id.slice(9),0),undefined);
  assert.equal(coupleFollowup('parkTalk:'+id.slice(9),0),undefined);
  assert.ok(validRelationship({...initialState().relationship,coupleExchangeMemory:{[id]:{from:'vlad',first:5,last:1,at:0}}}));
 }
});

test('nearby catalogue recommendations are bounded, contextual, unique and searchable across categories',()=>{
 const s=initialState();s.clock={day:5,minute:1100};
 const role='vlad',topics=nearbyTopicsFor(s,role);
 assert.ok(topics.length>40);assert.equal(new Set(topics.map(a=>a.id)).size,topics.length);
 const recommended=nearbyRecommendations(topics,s,role);
 assert.equal(recommended.length,NEARBY_PAGE_SIZE);assert.equal(new Set(recommended.map(a=>a.id)).size,recommended.length);
 assert.ok(recommended.every(a=>topics.includes(a)));
 assert.ok(!topics.some(a=>a.id==='nearTalk:couple139:workResult'));
 const p=newCareerProgress(),now=gameMinutes(s.clock);
 p.history.push({id:1,at:now-30,title:'Смена завершена',text:'Работа окончена'});s.careers.residents.alina.progress.marketing=p;
 const available=nearbyTopicsFor(s,role),suggested=nearbyRecommendations(available,s,role);
 assert.ok(suggested.some(a=>a.id==='nearTalk:couple139:workResult'));
 const found=nearbyMatches(available,s,role,'romance','куборь');
 assert.ok(found.some(a=>a.id==='nearTalk:verdell'));
 assert.deepEqual(nearbyMatches(available,s,role,'home','Как прошел день').map(a=>a.id),['nearTalk:day']);
 assert.equal(nearbyMatches(available,s,role,'talk','неизвестная-тема-123').length,0);
 assert.ok(nearbyMatches(available,s,role,'romance','').every(a=>a.group==='romance'));
});

test('away from home sofa banter refers to returning home, not sitting on a sofa at the venue',()=>{
 const s=initialState(),a=SOCIAL_BY_ID.get('nearTalk:couple139:sofaBanter')!;
 for(const role of ['vlad','alina'] as const){
  s.world.places={vlad:'home',alina:'home'};const home=socialText(a,s,role);
  s.world.places={vlad:'coffeehouse',alina:'coffeehouse'};assert.ok(contextAvailable(a,s,role));
  assert.notEqual(socialText(a,s,role),home);
  for(let i=0;i<3;i++){s.relationship.coupleDialogueCursor={[a.id]:i};assert.match(socialText(a,s,role),/дома|домой|нас нет/);}
  delete s.relationship.coupleDialogueCursor;
 }
});
test('legacy recall shows only the original real answer at a later date and leaves casual jokes unburdened',()=>{
 const s=initialState();s.clock={day:5,minute:800};
 const a=SOCIAL_BY_ID.get('nearTalk:plans')!,j=SOCIAL_BY_ID.get('nearTalk:joke')!,now=gameMinutes(s.clock);
 s.relationship.coupleExchangeMemory={[a.id]:{from:'vlad',first:4,last:1,at:now-1440},[j.id]:{from:'vlad',first:0,last:0,at:now-1440}};
 assert.ok(socialText(a,s,'vlad').includes('«'+a.replies[4]+'»'));
 assert.ok(!socialText(a,s,'alina').includes('«'+a.replies[4]+'»'));
 assert.ok(!socialText(j,s,'vlad').includes('Помнишь наш разговор?'));
 s.relationship.coupleExchangeMemory[a.id].at=now-10081;
 assert.ok(!socialText(a,s,'vlad').includes('Помнишь наш разговор?'));
});
