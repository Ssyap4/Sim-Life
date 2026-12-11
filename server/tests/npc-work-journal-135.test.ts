import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type GameState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {npcWorkDay} from '../../src/shared/npcWork135';
import {advanceNpcWorkJournal,npcShiftOutcome,validNpcWorkJournal} from '../../src/shared/npcWorkJournal135';
import {npcWorkStoryTopics} from '../../src/shared/npcWorkStories135';
import {applyGuestVisit} from '../../src/shared/guestVisits125';
import {advanceLife} from '../life';
import {applyContactExchange,pendingOutgoingFollowup,validContactMailbox} from '../../src/shared/contactPhone125';
import {initialContactInbox,incomingContent,validContactInbox} from '../../src/shared/contactInbox125';
import {npcWorkRecall} from '../../src/shared/npcWorkRecall135';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

function advance(s:GameState,to:number){const next=structuredClone(s);next.clock=clockAt(to);advanceNpcWorkJournal(next,s);return next;}
const yuraShift=npcWorkDay('yura',1)[0];
test('actual clock progression tracks work, including all split steps, without touching the old state',()=>{
 const s=initialState();s.clock=clockAt(0);
 const one=advance(s,1100);
 let split=s;for(const to of [440,480,600,720,750,990,1030,1100])split=advance(split,to);
 assert.deepEqual(one.npcWorkJournal,split.npcWorkJournal);
 assert.equal(s.npcWorkJournal,undefined);
 assert.ok(validNpcWorkJournal(one.npcWorkJournal));
 assert.equal(npcShiftOutcome(one,'yura',1,yuraShift),'completed');
 assert.ok(npcWorkStoryTopics(one,'yura')[0].id.startsWith('npc135_sberEngineer'));
 assert.ok(!one.npcWorkJournal!.shifts.some(r=>r.contact==='alinaMom'));
 assert.equal(npcShiftOutcome(advance(s,600),'yura',1,yuraShift),'pending');
 const life=advanceLife(s,1,[]);assert.ok(validNpcWorkJournal(life.npcWorkJournal));
});
test('a guest accepted during work interrupts that shift even after the guest is gone; no false completed story',()=>{
 const initial=initialState();initial.clock=clockAt(0);
 const s=advance(initial,600);
 const visit=applyGuestVisit(s,'vlad',{type:'guest_invite',contact:'yura'});assert.ok(visit.ok);
 const r=advance(visit.state,1100);r.guestVisits!.items=[];
 assert.equal(npcShiftOutcome(r,'yura',1,yuraShift),'interrupted');
 assert.ok(npcWorkStoryTopics(r,'yura')[0].id.startsWith('npc135_paused_yura'));
 assert.ok(!npcWorkStoryTopics(r,'yura').some(t=>t.id.startsWith('npc135_sberEngineer')));
 assert.equal(r.money,s.money);
 const folder=mkdtempSync(join(tmpdir(),'npc-journal-135-'));
 try{const files=openServerFiles(folder);files.save(r);const loaded=files.load();assert.deepEqual(loaded.npcWorkJournal,r.npcWorkJournal);assert.deepEqual(npcWorkStoryTopics(loaded,'yura'),npcWorkStoryTopics(r,'yura'));}
 finally{rmSync(folder,{recursive:true,force:true});}
});
test('home visit within lunch only leaves the shift intact; partial observation does not fabricate completion',()=>{
 const s=initialState();s.clock=clockAt(0);let r=advance(s,720);
 r.world.places.vlad='residence-yura';r=advance(r,750);r.world.places.vlad='home';r=advance(r,1100);
 assert.equal(npcShiftOutcome(r,'yura',1,yuraShift),'completed');
 const old=initialState();old.clock=clockAt(600);const partial=advance(old,1100);
 assert.equal(npcShiftOutcome(partial,'yura',1,yuraShift),'unobserved');assert.equal(npcWorkStoryTopics(partial,'yura').length,0);
 const forged=structuredClone(r.npcWorkJournal!);forged.shifts[0].endAt++;assert.equal(validNpcWorkJournal(forged),false);
});
test('a clock jump starts a new coverage period and journal stays bounded',()=>{
 const s=initialState();s.clock=clockAt(0);let r=advance(s,1100);
 r.clock=clockAt(14400);r=advance(r,14401);
 assert.equal(r.npcWorkJournal!.trackedFrom,14400);
 assert.ok(validNpcWorkJournal(r.npcWorkJournal));
 for(let day=11;day<=30;day++)r=advance(r,day*1440);
 assert.ok(r.npcWorkJournal!.shifts.length<=100);
 assert.ok(validNpcWorkJournal(r.npcWorkJournal));
});
test('answered work stories are remembered once in later events, only for the player who answered',()=>{
 const s=initialState();s.clock=clockAt(1100);
 const topic=npcWorkStoryTopics(s,'yura')[0],c={type:'contact_exchange',contact:'yura',channel:'sms',topic:topic.id,contextKey:topic.key};
 const r=applyContactExchange(s,'vlad',c);assert.ok(r.ok);
 r.state.clock.minute++;
 const repeated=applyContactExchange(r.state,'vlad',c);assert.ok(repeated.ok);assert.equal(repeated.state,r.state);
 const pending=pendingOutgoingFollowup(r.state,'vlad','yura','sms');assert.ok(pending);
 const f=applyContactExchange(r.state,'vlad',{type:'contact_exchange_continue',contact:'yura',channel:'sms',id:pending.id,choice:0});assert.ok(f.ok);
 f.state.clock=clockAt(1440+1100);
 const next=npcWorkStoryTopics(f.state,'yura')[0];
 const recall=npcWorkRecall(f.state,'vlad','yura',next.eventAt);assert.ok(recall);
 assert.equal(npcWorkRecall(f.state,'alina','yura',next.eventAt),undefined);
 const incoming={id:1,at:1440+1100,contact:'yura',channel:'sms',scenario:0,status:'new',workStory:next.id,workEventAt:next.eventAt,workRecall:recall} as const;
 const inbox=initialContactInbox();inbox.items.vlad.push(incoming);inbox.nextId=2;assert.ok(validContactInbox(inbox));assert.match(incomingContent(incoming).text,/помню твои слова/);
 const n=applyContactExchange(f.state,'vlad',{...c,topic:next.id,contextKey:next.key});assert.ok(n.ok);
 assert.match(n.state.contactMailbox!.items.vlad.at(-1)!.reply,/помню твои слова/);
 assert.ok(validContactMailbox(n.state.contactMailbox));
 assert.equal(npcWorkRecall(n.state,'vlad','yura',next.eventAt+1440),undefined);
 assert.equal(n.state.money,s.money);
});
