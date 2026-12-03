import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {DUST_ROOMS,advanceDust,initialDust,roomAt} from '../../src/shared/homeDust';
import {CLEANING_PRICE,validCleaning,advanceCleaning,cleaningFacing,type CleaningVisit} from '../../src/shared/cleaning';
import {applyWorld} from '../locations';
import {advanceLife} from '../life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('paid cleaning visits all ten rooms, cleans on arrival and completion, and pays once',()=>{
 for(const role of ['vlad','alina'] as const){
  const original=initialState();original.money=100000;original.homeDust=advanceDust(initialDust(),4320);
  const result=applyWorld(original,role,{type:'cleaning_order'});assert.ok(result.ok,result.ok?'':result.reason);
  const s=result.state;assert.equal(s.money,100000-CLEANING_PRICE);assert.equal(original.money,100000);
  assert.equal(s.ledger.at(-1)?.category,'services');assert.equal(s.ledger.at(-1)?.amount,CLEANING_PRICE);
  assert.equal(applyWorld(s,role==='vlad'?'alina':'vlad',{type:'cleaning_order'}).ok,false);
  assert.equal(s.cleaning?.phase,'waiting');assert.equal(s.homeDust!.bedroom,4320);
  let count=0;const workPositions=new Set<string>();for(let i=0;i<500&&(s.cleaning?.phase as string)!=='finished';i++){
   const before=s.cleaning!.done.length;advanceCleaning(s,1);const a:CleaningVisit=s.cleaning!;
   assert.ok(validCleaning(a),JSON.stringify(a));if(a.phase==='cleaning'){assert.equal(roomAt(a.position)?.id,DUST_ROOMS[a.index].id);assert.ok(cleaningFacing(s,a.position,DUST_ROOMS[a.index].id));workPositions.add(a.index+':'+a.position.x+':'+a.position.z);}
   if(a.done.length>before){count++;assert.equal(s.homeDust![a.done.at(-1)!],0);}
  }
  assert.equal(count,10);assert.ok(workPositions.size>10,'multiple working positions');assert.equal(s.cleaning?.phase,'finished');assert.equal(s.cleaning?.skipped.length,0);
  assert.deepEqual(new Set(s.cleaning?.done),new Set(['bedroom','spare','toilet','kitchen','living','office','bathroom','wingNorth','wingMiddle','wingSouth']));
  assert.ok(Object.values(s.homeDust!).every(v=>v===0));assert.equal(s.money,100000-CLEANING_PRICE);
  advanceCleaning(s,600);assert.equal(s.money,100000-CLEANING_PRICE);
 }
});
test('cleaning persists; offline clock does not advance the visit; unaffordable and away orders rejected',()=>{
 const s=initialState();s.money=100;assert.equal(applyWorld(s,'vlad',{type:'cleaning_order'}).ok,false);s.money=100000;
 s.world.places.vlad='park';assert.equal(applyWorld(s,'vlad',{type:'cleaning_order'}).ok,false);s.world.places.vlad='home';
 const r=applyWorld(s,'vlad',{type:'cleaning_order'});assert.ok(r.ok);
 const a=advanceLife(r.state,12,['vlad']);assert.deepEqual(advanceLife(a,40,[]).cleaning,a.cleaning);
 const dir=mkdtempSync(join(tmpdir(),'cleaning-118-'));
 try{const files=openServerFiles(dir);files.save(a);assert.deepEqual(openServerFiles(dir).load().cleaning,a.cleaning);}finally{rmSync(dir,{recursive:true,force:true});}
});
