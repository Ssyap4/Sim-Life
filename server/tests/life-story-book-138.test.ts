import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {advanceLifeStoryBook,applyLifeStoryAnswer,contactLifeStories,validLifeStoryBook} from '../../src/shared/lifeStoryBook138';
import {validContactMailbox} from '../../src/shared/contactPhone125';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('legacy saves get optional book and one canonical story per contact, no partner access',()=>{
 const s=initialState(),at=gameMinutes(s.clock);assert.equal(s.contactMailbox!.lifeStories,undefined);
 advanceLifeStoryBook(s);advanceLifeStoryBook(s);
 assert.equal(s.contactMailbox!.lifeStories!.runs.length,1);assert.ok(validContactMailbox(s.contactMailbox));
 const v=contactLifeStories(s,'vlad','vanya')[0];assert.equal(v.node!.choices.length,6);
 assert.equal(contactLifeStories(s,'alina','vanya').length,0);
 assert.equal(applyLifeStoryAnswer(s,'alina',{id:v.id,node:v.nodeId,choice:0}).ok,false);
 assert.equal(applyLifeStoryAnswer(s,'vlad',{id:v.id,node:v.nodeId,choice:6}).ok,false);
 const r=applyLifeStoryAnswer(s,'vlad',{id:v.id,node:v.nodeId,choice:0});assert.ok(r.ok);
 assert.equal(r.state.money,s.money);assert.equal(contactLifeStories(r.state,'vlad','vanya')[0].waiting,true);
 assert.equal(applyLifeStoryAnswer(r.state,'vlad',{id:v.id,node:v.nodeId,choice:0}).ok,false);
 r.state.clock=clockAt(at+1440);advanceLifeStoryBook(r.state);
 assert.equal(contactLifeStories(r.state,'vlad','vanya')[0].nodeId,'inspect');
 assert.equal(contactLifeStories(r.state,'alina','alisa')[0].node!.choices.length,6);
 const dir=mkdtempSync(join(tmpdir(),'life-story-138-'));try{
  const f=openServerFiles(dir);f.save(r.state);const loaded=f.load();
  assert.deepEqual(loaded.contactMailbox!.lifeStories,r.state.contactMailbox!.lifeStories);
  assert.ok(validLifeStoryBook(loaded.contactMailbox!.lifeStories));advanceLifeStoryBook(loaded);
  assert.equal(loaded.contactMailbox!.lifeStories!.runs.length,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('unanswered stories progress without rewards and never repeat',()=>{
 const s=initialState(),money=s.money,at=gameMinutes(s.clock);advanceLifeStoryBook(s);
 s.clock=clockAt(at+1440);advanceLifeStoryBook(s);
 for(let day=2;day<=7;day++){s.clock=clockAt(at+day*1440);advanceLifeStoryBook(s);}
 assert.equal(s.contactMailbox!.lifeStories!.runs.length,8);
 for(let day=8;day<=40;day++){s.clock=clockAt(at+day*1440);advanceLifeStoryBook(s);}
 assert.equal(s.contactMailbox!.lifeStories!.runs.length,16);
 assert.ok(s.contactMailbox!.lifeStories!.runs.every(r=>r.node===null));
 assert.ok(s.contactMailbox!.lifeStories!.runs.every(r=>r.history.every(t=>t.actor==='npc')));
 assert.equal(s.money,money);const before=structuredClone(s.contactMailbox!.lifeStories);
 s.clock=clockAt(at+60*1440);advanceLifeStoryBook(s);
 assert.deepEqual(s.contactMailbox!.lifeStories,before);
});

test('large time jump starts at most one new event, never a flood',()=>{
 const s=initialState(),at=gameMinutes(s.clock);advanceLifeStoryBook(s);
 s.clock=clockAt(at+40*1440);advanceLifeStoryBook(s);advanceLifeStoryBook(s);
 assert.equal(s.contactMailbox!.lifeStories!.runs.length,2);
 assert.equal(s.contactMailbox!.lifeStories!.runs[1].startedAt,at+40*1440);
});

test('second wave is spaced out and does not overlap stories per contact; old runs are preserved',()=>{
 const s=initialState(),at=gameMinutes(s.clock);
 for(let day=0;day<=11;day++){s.clock=clockAt(at+day*1440);advanceLifeStoryBook(s);}
 assert.equal(s.contactMailbox!.lifeStories!.runs.length,8);
 const saved=JSON.parse(JSON.stringify(s)) as typeof s;
 const oldIds=saved.contactMailbox!.lifeStories!.runs.map(r=>r.id);
 for(let day=12;day<=40;day++){
  saved.clock=clockAt(at+day*1440);advanceLifeStoryBook(saved);advanceLifeStoryBook(saved);
  const runs=saved.contactMailbox!.lifeStories!.runs;
  for(const id of ['vanya','alisa','kuzya','yura','vityok','alinaMom','ksyusha','sonya'] as const){
   const role=['vanya','kuzya','yura','vityok'].includes(id)?'vlad':'alina';
   assert.ok(contactLifeStories(saved,role,id).filter(x=>!x.finished).length<=1);
  }
  assert.ok(validLifeStoryBook(saved.contactMailbox!.lifeStories));
  assert.deepEqual(runs.slice(0,8).map(r=>r.id),oldIds);
 }
 const runs=saved.contactMailbox!.lifeStories!.runs;
 assert.equal(runs.length,16);assert.equal(new Set(runs.map(r=>r.id)).size,16);
 for(let i=8;i<runs.length;i++)assert.ok(runs[i].startedAt>=at+(12+2*(i-8))*1440);
});
