import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {recordContactMemory,contactMemoryLabel,validCloseContacts,CONTACT_MEMORY_LIMIT} from '../../src/shared/closeContacts125';
import {applyGuestVisit,advanceGuestVisits,completeGuestMedia,guestVisits} from '../../src/shared/guestVisits125';
import {applyContactExchange} from '../../src/shared/contactPhone125';
import {contextTopics} from '../../src/shared/contactContext128';
import {groupParty} from '../../src/shared/contactGroup128';
import {outingLikesBadminton} from '../../src/shared/guestOutings125';
import {clockAt} from '../../src/shared/life';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('memories are bounded, role-local, persistent and independent of friendship credit',()=>{
 const s=initialState(),old=structuredClone(s.closeContacts!),b=s.closeContacts!.bonds.kuzya.vlad;
 recordContactMemory(s,'kuzya','vlad','console','It Takes Two');recordContactMemory(s,'kuzya','vlad','console','It Takes Two');
 assert.equal(b.memories?.length,1);assert.equal(contactMemoryLabel(b.memories![0]),'Поиграли на приставке · It Takes Two');
 assert.equal(b.closeness,old.bonds.kuzya.vlad.closeness);assert.deepEqual(s.closeContacts!.bonds.kuzya.alina,old.bonds.kuzya.alina);
 for(let i=0;i<20;i++){s.clock.day++;recordContactMemory(s,'kuzya','vlad','film');}
 assert.equal(b.memories!.length,CONTACT_MEMORY_LIMIT);assert.ok(validCloseContacts(s.closeContacts));
 const invalid=structuredClone(s.closeContacts!);invalid.bonds.kuzya.vlad.memories!.push(invalid.bonds.kuzya.vlad.memories![0]);assert.equal(validCloseContacts(invalid),false);
 const dir=mkdtempSync(join(tmpdir(),'memories-128-'));try{const f=openServerFiles(dir);f.save(s);assert.deepEqual(f.load().closeContacts,s.closeContacts);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('group conversation records shared moments once, ordinary phone conversation does not invent a meeting',()=>{
 let s=initialState();s.clock.minute=600;
 for(const contact of ['kuzya','vanya']){const r=applyGuestVisit(s,'vlad',{type:'guest_invite',contact});assert.ok(r.ok);s=r.state;}
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad']);
 const p=groupParty(s,'vlad')!;assert.ok(p);
 const r=applyContactExchange(s,'vlad',{type:'contact_group_talk',contact:'kuzya',topic:'group_life',partyKey:p.key},true);assert.ok(r.ok);
 for(const id of ['kuzya','vanya'] as const){assert.equal(r.state.closeContacts!.bonds[id].vlad.memories?.[0].kind,'groupTalk');assert.equal(r.state.closeContacts!.bonds[id].alina.memories,undefined);}
 const t=applyContactExchange(r.state,'vlad',{type:'contact_group_talk',contact:'vanya',topic:'group_weekend',partyKey:p.key},true);assert.ok(t.ok);assert.deepEqual(t.state.closeContacts,r.state.closeContacts);
 const sms=applyContactExchange(t.state,'vlad',{type:'contact_exchange',contact:'vityok',channel:'sms',topic:'life_problems'});assert.ok(sms.ok);assert.equal(sms.state.closeContacts!.bonds.vityok.vlad.memories,undefined);
 assert.ok(validCloseContacts(t.state.closeContacts));
});
test('only completed guest media creates an activity memory, and cannot be replayed',()=>{
 let s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:'alisa'});assert.ok(r.ok);s=r.state;
 s.clock=clockAt(guestVisits(s).items[0].arriveAt+2);advanceGuestVisits(s,['alina']);
 const v=guestVisits(s).items[0];v.station='sofa';v.media={role:'alina',taskId:17,kind:'console',game:'itTakesTwo'};
 const memories=()=>s.closeContacts!.bonds.alisa.alina.memories;
 completeGuestMedia(s,'alina',18);assert.equal(memories(),undefined);
 completeGuestMedia(s,'alina',17);assert.deepEqual(memories()?.map(m=>[m.kind,m.detail]),[['console','It Takes Two']]);
 completeGuestMedia(s,'alina',17);assert.equal(memories()?.length,1);
});
test('recall is based on actual personal memories, rejects stale previews and persists the original message',()=>{
 const s=initialState(),find=(role:'vlad'|'alina',id:'kuzya'|'vanya'='kuzya')=>contextTopics(s,role,id).find(t=>t.id==='share_memory');
 assert.equal(find('vlad'),undefined);
 recordContactMemory(s,'kuzya','vlad','console','It Takes Two');
 const t=find('vlad')!;assert.match(t.question,/It Takes Two/);assert.equal(find('alina'),undefined);assert.equal(find('vlad','vanya'),undefined);
 const cmd={type:'contact_exchange',contact:'kuzya',channel:'sms',topic:t.id,contextKey:t.key};
 const r=applyContactExchange(s,'vlad',cmd);assert.ok(r.ok);assert.equal(r.state.contactMailbox!.items.vlad[0].question,t.question);
 assert.equal(applyContactExchange(s,'alina',cmd).ok,false);
 recordContactMemory(s,'kuzya','vlad','film');assert.equal(applyContactExchange(s,'vlad',cmd).ok,false);
});
test('retired sports preferences cannot initiate new badminton matches',()=>{
 assert.equal(outingLikesBadminton('vityok'),false);assert.equal(outingLikesBadminton('vanya'),false);assert.equal(outingLikesBadminton('yura'),true);
});
