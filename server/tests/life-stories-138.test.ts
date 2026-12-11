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
