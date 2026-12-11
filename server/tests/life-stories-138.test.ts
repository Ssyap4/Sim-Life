import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceLifeStory,chooseLifeStory,startLifeStory,validStoryDefinition,validLifeStoryRun} from '../../src/shared/lifeStories138';
import {LIFE_STORIES_138,VANYA_CONSOLE_STORY as story} from '../../src/shared/lifeStoryContent138';
test('every authored node has six different answers and a finite reachable graph',()=>{
 for(const s of LIFE_STORIES_138)assert.ok(validStoryDefinition(s));
});
test('advice changes next node and different outcomes persist',()=>{
 const initial=startLifeStory(story,'vlad','vanya:1',100);
 const inspect=chooseLifeStory(initial,story,'vlad','offer',0,101)!;
 const pass=chooseLifeStory(initial,story,'vlad','offer',3,101)!;
 assert.equal(inspect.node,'inspect');assert.equal(pass.node,'pass');
 assert.equal(chooseLifeStory(inspect,story,'vlad','inspect',0,102),undefined);
 const sold=chooseLifeStory(inspect,story,'vlad','inspect',0,1541)!;
 assert.equal(sold.node,'sold');
 const finished=chooseLifeStory(sold,story,'vlad','sold',4,4421)!;
 assert.equal(finished.node,null);assert.ok(validLifeStoryRun(JSON.parse(JSON.stringify(finished)),story));
});
test('private ownership, stale steps and invalid choices are rejected',()=>{
 const initial=startLifeStory(story,'vlad','vanya:1',100);
 assert.equal(chooseLifeStory(initial,story,'alina','offer',0,101),undefined);
 assert.equal(chooseLifeStory(initial,story,'vlad','offer',6,101),undefined);
 const next=chooseLifeStory(initial,story,'vlad','offer',5,101)!;
 assert.equal(chooseLifeStory(next,story,'vlad','offer',0,101),undefined);
 assert.ok(validLifeStoryRun(next,story));assert.equal(validLifeStoryRun({...next,node:'sold'},story),false);
});
test('unanswered story advances deterministically and cannot grant repeated turns',()=>{
 const initial=startLifeStory(story,'vlad','vanya:1',100);
 const done=advanceLifeStory(initial,story,20000);
 assert.equal(done.node,null);assert.ok(done.history.every(t=>t.actor==='npc'));
 assert.deepEqual(advanceLifeStory(done,story,30000),done);
 assert.ok(validLifeStoryRun(done,story));assert.deepEqual(done,advanceLifeStory(initial,story,20000));
 assert.equal(validLifeStoryRun({...done,history:done.history.map((t,i)=>i===0?{...t,choice:0}:t)},story),false);
});

test('all eight contacts have authored stories and all paths are replayable',()=>{
 assert.equal(new Set(LIFE_STORIES_138.map(s=>s.contact)).size,8);
 assert.equal(LIFE_STORIES_138.length,16);
 assert.equal(new Set(LIFE_STORIES_138.map(s=>s.id)).size,16);
 for(const id of new Set(LIFE_STORIES_138.map(s=>s.contact)))assert.equal(LIFE_STORIES_138.filter(s=>s.contact===id).length,2);
 for(const d of LIFE_STORIES_138){
  const first=startLifeStory(d,'vlad','test:'+d.id,100);
  let leaves=0;
  const explore=(r:typeof first)=>{
   assert.ok(validLifeStoryRun(r,d),d.id);
   if(r.node===null){leaves++;return;}
   const node=d.nodes[r.node];assert.equal(node.choices.length,6);
   for(let i=0;i<node.choices.length;i++){
    const next=chooseLifeStory(r,d,'vlad',r.node,i,r.readyAt);
    assert.ok(next);explore(next);
   }
  };
  explore(first);assert.ok(leaves>=36);
  const end=advanceLifeStory(first,d,100+30*1440);
  assert.equal(end.node,null);assert.ok(validLifeStoryRun(end,d));
 }
});

test('second wave offers distinct outcomes, not only different phrasing',()=>{
 for(const story of LIFE_STORIES_138.slice(8)){
  const endings=new Set<string>();
  const walk=(key:string)=>{const node=story.nodes[key];for(const choice of node.choices){if(choice.next===null)endings.add(key);else walk(choice.next);}};
  walk(story.first);assert.ok(endings.size>=2,story.id);
 }
});
