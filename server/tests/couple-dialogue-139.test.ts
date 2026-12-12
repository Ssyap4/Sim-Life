import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {COUPLE_DIALOGUE_TOPICS,coupleOpening,validCoupleDialogueCursor,coupleFollowup} from '../../src/shared/social/coupleDialogue139';
import {contextAvailable,NEARBY_TALK_TOPICS,SOCIAL_BY_ID,socialText,isNearbyTalk} from '../../src/shared/socialLife';
import {parkConversation,validRelationship} from '../society';

test('couple topics have six distinct choices and different authored openings for both players',()=>{
 const s=initialState();
 assert.equal(COUPLE_DIALOGUE_TOPICS.length,12);
 assert.equal(new Set(COUPLE_DIALOGUE_TOPICS.map(t=>t.id)).size,12);
 for(const a of COUPLE_DIALOGUE_TOPICS){
  assert.equal(SOCIAL_BY_ID.get(a.id),a);assert.ok(NEARBY_TALK_TOPICS.includes(a));
  assert.ok(isNearbyTalk(a.id));assert.equal(a.replies.length,6);assert.equal(new Set(a.replies).size,6);
  assert.equal(new Set(a.lines).size,6);
  for(const role of ['vlad','alina'] as const){
   assert.ok(contextAvailable(a,s,role));assert.equal(socialText(a,s,role),coupleOpening(s,a.id,role));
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
 assert.equal(coupleFollowup('nearTalk:day',0),undefined);
});
