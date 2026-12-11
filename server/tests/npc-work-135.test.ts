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
