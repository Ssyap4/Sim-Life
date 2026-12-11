import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {npcWorkDay,npcWorkAt,npcWorkOverlaps} from '../../src/shared/npcWork135';

test('individual work schedules stay within the day and do not overlap including travel',()=>{
 for(const id of CLOSE_CONTACT_IDS)for(let day=1;day<=126;day++){
  let previous=0;
  for(const block of npcWorkDay(id,day)){
   assert.ok(block.start-block.travel>=previous,id+' '+day);
   assert.ok(block.end>block.start&&block.end+block.travel<=1440);
   if(block.breakStart!==undefined)assert.ok(block.breakStart>block.start&&block.breakEnd!>block.breakStart&&block.breakEnd!<block.end);
   previous=block.end+block.travel;
  }
 }
});
test('Yura has one career at a time; Mom has no invented profession',()=>{
 assert.equal(npcWorkDay('yura',1)[0].job,'sberEngineer');
 assert.equal(npcWorkDay('yura',43)[0].job,'sberManager');
 assert.equal(npcWorkDay('yura',85)[0].job,'sberSupport');
 assert.equal(npcWorkDay('yura',6).length,0);
 for(let day=1;day<=126;day++)assert.equal(npcWorkDay('alinaMom',day).length,0);
});
test('Kuzya works at home and has uninterrupted three-day regional trips',()=>{
 assert.equal(npcWorkAt('kuzya',600)?.block.mode,'remote');
 for(let day=16;day<=18;day++)for(const minute of [0,720,1439])assert.equal(npcWorkAt('kuzya',(day-1)*1440+minute)?.phase,'trip');
 assert.notEqual(npcWorkAt('kuzya',18*1440)?.phase,'trip');
});
test('commute, break and end boundaries use actual simulated clock',()=>{
 assert.equal(npcWorkAt('yura',439),undefined);
 assert.equal(npcWorkAt('yura',440)?.phase,'commuteOut');
 assert.equal(npcWorkAt('yura',480)?.phase,'working');
 assert.equal(npcWorkAt('yura',720)?.phase,'break');
 assert.equal(npcWorkAt('yura',750)?.phase,'working');
 assert.equal(npcWorkAt('yura',990)?.phase,'commuteHome');
 assert.equal(npcWorkAt('yura',1030),undefined);
 assert.equal(npcWorkOverlaps('yura',400,440),false);
 assert.equal(npcWorkOverlaps('yura',400,441),true);
 assert.equal(npcWorkOverlaps('yura',1030,1100),false);
 assert.equal(npcWorkOverlaps('kuzya',15*1440-1,15*1440+1),true);
});
test('unstable jobs, secondary resale and store shifts are individualized',()=>{
 const jobs=(id:typeof CLOSE_CONTACT_IDS[number])=>new Set(Array.from({length:21},(_,i)=>npcWorkDay(id,i+1)).flat().map(b=>b.job));
 for(const job of ['jobSearch','renovation','kitchenHelper'] as const)assert.ok(jobs('vityok').has(job));
 assert.equal(npcWorkDay('vityok',5).length,0);
 assert.equal(npcWorkDay('vanya',1).length,2);
 for(const job of ['kb','bristol','winlab'] as const)assert.ok(jobs('sonya').has(job));
 for(const job of ['cleaning','petSitting','jobSearch'] as const)assert.ok(jobs('ksyusha').has(job));
 assert.deepEqual(npcWorkDay('alisa',2),npcWorkDay('alisa',2));
});

test('social work policy is relaxed, with no ordinary shift hard lock',async()=>{
 const {npcSocialWorkOffer}=await import('../../src/shared/npcWork135');
 assert.equal(npcSocialWorkOffer('kuzya',600).kind,'interrupt');
 assert.equal(npcSocialWorkOffer('vityok',700).readyAt,700);
 assert.deepEqual(npcSocialWorkOffer('yura',600),{kind:'finishSoon',readyAt:615});
 assert.deepEqual(npcSocialWorkOffer('yura',1027),{kind:'finishSoon',readyAt:1030});
 assert.equal(npcSocialWorkOffer('yura',600,true).kind,'alreadyTogether');
 assert.deepEqual(npcSocialWorkOffer('kuzya',15*1440+600),{kind:'away',readyAt:18*1440});
 assert.equal(npcSocialWorkOffer('kuzya',36*1440+600).kind,'interrupt');
 for(const id of CLOSE_CONTACT_IDS)for(let day=1;day<=84;day++)for(const minute of [480,720,960,1200]){
  const at=(day-1)*1440+minute,offer=npcSocialWorkOffer(id,at);
  if(offer.kind!=='away')assert.ok(offer.readyAt>=at&&offer.readyAt<=at+15);
 }
});

test('actual home visits remain possible during ordinary jobs but not regional trips',async()=>{
 const {initialState}=await import('../../src/shared/protocol');
 const {applyGuestVisit}=await import('../../src/shared/guestVisits125');
 const {residentialOwnerStatus,residentialVisitDenial}=await import('../../src/shared/residentialLife134');
 const {residentialPlace}=await import('../../src/shared/residentialHomes');
 const state=initialState();state.clock={day:1,minute:600};
 assert.equal(residentialOwnerStatus(state,'yura').presence,'away');
 assert.equal(residentialVisitDenial(state,'vlad','yura'),undefined);
 const visit=applyGuestVisit(state,'vlad',{type:'guest_invite',contact:'yura'});
 assert.ok(visit.ok);
 assert.equal(visit.state.guestVisits!.items[0].startAt,615);
 assert.equal(residentialOwnerStatus(visit.state,'yura').presence,'busy');
 assert.equal(visit.state.money,state.money);
 state.world.places.vlad=residentialPlace('yura');
 assert.equal(residentialOwnerStatus(state,'yura').presence,'home');
 state.world.places.vlad='home';state.clock={day:16,minute:600};
 assert.equal(residentialOwnerStatus(state,'kuzya').presence,'away');
 assert.ok(residentialVisitDenial(state,'vlad','kuzya'));
 assert.equal(applyGuestVisit(state,'vlad',{type:'guest_invite',contact:'kuzya'}).ok,false);
});
