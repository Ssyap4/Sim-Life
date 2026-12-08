import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {GROUP_TOPICS,groupParty} from '../../src/shared/contactGroup128';
import {applyContactExchange,contactHistory,validContactMailbox} from '../../src/shared/contactPhone125';
import {applyGuestVisit,advanceGuestVisits,guestVisits} from '../../src/shared/guestVisits125';
import {clockAt} from '../../src/shared/life';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

function visitPair(a:string,b:string){
 let s=initialState();s.clock.minute=600;
 for(const contact of [a,b]){const r=applyGuestVisit(s,'vlad',{type:'guest_invite',contact});assert.ok(r.ok);s=r.state;}
 return s;
}
function arrive(s:ReturnType<typeof initialState>){s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad','alina']);return s;}
function groupCommand(s:ReturnType<typeof initialState>,topic='group_life',role:'vlad'|'alina'='vlad'){const p=groupParty(s,role)!;assert.ok(p);return {type:'contact_group_talk',contact:p.guests[0].contact,topic,partyKey:p.key};}
test('all 28 pairs of approved contacts and five group themes produce one shared history entry with two distinct responses',()=>{
 for(let i=0;i<CLOSE_CONTACT_IDS.length;i++)for(let j=i+1;j<CLOSE_CONTACT_IDS.length;j++){
  const a=CLOSE_CONTACT_IDS[i],b=CLOSE_CONTACT_IDS[j],s=arrive(visitPair(a,b));
  for(const role of ['vlad','alina'] as const)for(const topic of GROUP_TOPICS){
   const cmd=groupCommand(s,topic.id,role),r=applyContactExchange(s,role,cmd,true);assert.ok(r.ok);
   const ha=contactHistory(r.state,role,a),hb=contactHistory(r.state,role,b);assert.equal(ha.length,1);assert.deepEqual(ha,hb);assert.equal(ha[0].reply,topic.replies[a][0]);assert.equal(ha[0].group?.reply,topic.replies[b][0]);assert.notEqual(ha[0].reply,ha[0].group?.reply);
   assert.equal(r.state.contactMailbox!.items[role].length,1);assert.ok(validContactMailbox(r.state.contactMailbox));
   for(const id of [a,b])assert.equal(r.state.closeContacts!.bonds[id][role].closeness,Math.min(100,s.closeContacts!.bonds[id][role].closeness+2));
   const other=role==='vlad'?'alina':'vlad';assert.equal(contactHistory(r.state,other,a).length,0);assert.deepEqual(r.state.characters[other],s.characters[other]);
   assert.equal(r.state.money,s.money);assert.deepEqual(r.state.pets,s.pets);assert.deepEqual(r.state.relationship,s.relationship);
  }
 }
});
test('group conversation requires both present, same seating, current party and confirmed actor',()=>{
 const s=visitPair('vityok','vanya');assert.equal(groupParty(s,'vlad'),undefined);
 arrive(s);const c=groupCommand(s);
 for(const cmd of [{...c,partyKey:'stale'},{...c,contact:'alisa'},{...c,topic:'invalid'}])assert.equal(applyContactExchange(s,'vlad',cmd,true).ok,false);
 assert.equal(applyContactExchange(s,'vlad',c).ok,false);
 const moved=structuredClone(s);moved.guestVisits!.items[1].station='yardTable';assert.equal(applyContactExchange(moved,'vlad',c,true).ok,false);
 const busy=structuredClone(s);busy.guestVisits!.items[1].media={role:'alina',taskId:1,kind:'film'};assert.equal(applyContactExchange(busy,'vlad',c,true).ok,false);
 const away=structuredClone(s);away.world.places.vlad='park';assert.equal(applyContactExchange(away,'vlad',c,true).ok,false);
 const departed=applyGuestVisit(s,'vlad',{type:'guest_depart',contact:'vanya'});assert.ok(departed.ok);assert.equal(applyContactExchange(departed.state,'vlad',c,true).ok,false);
});
test('group rewards cannot be farmed or duplicated through either guest card; history survives restart',()=>{
 const s=arrive(visitPair('vityok','vanya')),c=groupCommand(s),r=applyContactExchange(s,'vlad',c,true);assert.ok(r.ok);
 const second=applyContactExchange(r.state,'vlad',{...c,contact:'vanya'},true);assert.ok(second.ok);assert.equal(second.state,r.state);
 const individual=applyContactExchange(r.state,'vlad',{type:'contact_exchange',contact:'vanya',channel:'visit',topic:'welcome'},true);assert.ok(individual.ok);assert.deepEqual(individual.state.characters,r.state.characters);
 const other=applyContactExchange(individual.state,'vlad',{...c,topic:'group_weekend'},true);assert.ok(other.ok);assert.deepEqual(other.state.closeContacts,r.state.closeContacts);assert.deepEqual(other.state.characters,r.state.characters);
 other.state.clock.minute++;const rotated=applyContactExchange(other.state,'vlad',c,true);assert.ok(rotated.ok);assert.notEqual(contactHistory(rotated.state,'vlad','vityok').at(-1)?.reply,contactHistory(r.state,'vlad','vityok')[0].reply);
 const dir=mkdtempSync(join(tmpdir(),'group-talk-128-'));try{
  const files=openServerFiles(dir);files.save(rotated.state);const loaded=files.load();assert.deepEqual(loaded.contactMailbox,rotated.state.contactMailbox);
  const bad=structuredClone(loaded.contactMailbox!);bad.items.vlad[0].group!.other='vityok';assert.equal(validContactMailbox(bad),false);
  delete bad.items.vlad[0].group;assert.equal(validContactMailbox(bad),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
