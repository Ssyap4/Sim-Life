import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {advanceLifeStoryBook,applyLifeStoryAnswer,readyLifeStoryNews,newLifeStoryNews} from '../../src/shared/lifeStoryBook138';
import {NoticeQueue} from '../../src/shared/notices';
test('story notices appear only at new ready nodes, are private and stop when answered',()=>{
 const s=initialState(),old=structuredClone(s),at=gameMinutes(s.clock);
 advanceLifeStoryBook(s);
 const news=newLifeStoryNews(old,s,'vlad');
 assert.equal(news.length,1);assert.equal(news[0].contact,'vanya');
 assert.deepEqual(newLifeStoryNews(s,structuredClone(s),'vlad'),[]);
 assert.deepEqual(readyLifeStoryNews(s,'alina'),[]);
 const n=news[0],r=applyLifeStoryAnswer(s,'vlad',{id:n.id,node:n.node,choice:0});assert.ok(r.ok);
 assert.deepEqual(readyLifeStoryNews(r.state,'vlad'),[]);
 const previous=structuredClone(r.state);r.state.clock=clockAt(at+1440);advanceLifeStoryBook(r.state);
 const next=newLifeStoryNews(previous,r.state,'vlad');assert.equal(next.length,1);assert.notEqual(next[0].key,n.key);
 assert.equal(readyLifeStoryNews(r.state,'alina')[0].contact,'alisa');
 assert.equal(newLifeStoryNews(r.state,r.state,'vlad').length,0);
});
test('routine contact notice keeps direct destination in history and resolves pending without losing archive',()=>{
 const q=new NoticeQueue();
 const contact={id:'vanya',channel:'sms',storyId:'story138:vanya_console_138'} as const;
 const n=q.add({message:'Новости о покупке',kind:'info',target:'contacts',contact,key:'story'},1000)!;
 assert.deepEqual(n.contact,contact);assert.equal(q.add({message:'Новости о покупке',key:'story'},2000),undefined);
 q.resolve('story');assert.equal(q.pending.length,0);assert.deepEqual(q.history[0].contact,contact);
});
