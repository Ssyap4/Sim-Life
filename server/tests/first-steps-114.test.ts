import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {levelXP} from '../../src/shared/education';
import {GuideSeen,guideNotice,todayNotices,progressNotices} from '../../src/shared/firstSteps';
import {NoticeQueue,noticeDuration} from '../../src/shared/notices';
import {occasionsAhead,OCCASIONS} from '../../src/shared/familyLife';
test('first steps are separate for each resident and save, survive refresh, tolerate blocked localStorage',()=>{
 const s=initialState(),store=new Map<string,string>(),storage={getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>{store.set(k,v);}};
 const a=new GuideSeen(storage);
 assert.equal(a.once(s,'vlad','topic:career'),true);assert.equal(a.once(s,'vlad','topic:career'),false);
 assert.equal(new GuideSeen(storage).once(s,'vlad','topic:career'),false);assert.equal(a.once(s,'alina','topic:career'),true);
 s.householdGeneration='a'.repeat(32);assert.equal(a.once(s,'vlad','topic:career'),true);
 const broken=new GuideSeen({getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}});
 assert.ok(broken.once(s,'vlad','topic:career'));assert.equal(broken.once(s,'vlad','topic:career'),false);
 assert.notEqual(guideNotice('career',s,'vlad').message,guideNotice('career',s,'alina').message);
 assert.match(guideNotice('garden',s,'vlad').message,/Комплект теплицы/);
});
test('all skill level changes of either character and new completed projects are surfaced once from state diff',()=>{
 const before=initialState(),after=structuredClone(before);
 after.education.characters.vlad.xp.technology=levelXP(2);after.education.characters.alina.xp.practical=levelXP(1);
 after.education.characters.alina.events.push({title:'Практические навыки · уровень 1',at:10,skill:'practical',milestone:true},{title:'Цель выполнена',at:10,milestone:true});
 after.flagship.vlad.history.push({id:1,contract:'coffee-site',finished:100,quality:90,pay:6800,spent:0,cancelled:false});
 after.flagship.alina.history.push({id:2,contract:'care-first',finished:100,quality:50,pay:0,spent:0,cancelled:true});
 const notices=progressNotices(before,after);
 assert.equal(notices.length,4);assert.ok(notices.every(n=>n.important&&n.kind==='success'));
 assert.ok(notices.some(n=>n.title?.includes('Алина')&&n.message.includes('Практические навыки')));
 assert.ok(notices.some(n=>n.title?.includes('заказ завершён')&&n.message.includes('Сайт кофейни')));
 assert.deepEqual(progressNotices(after,structuredClone(after)),[]);
});
test('actual holidays use game calendar and stable day keys',()=>{
 const s=initialState();let today=occasionsAhead(s,0);
 for(let d=1;d<37&&!today.length;d++){s.clock.day=d;today=occasionsAhead(s,0);}
 assert.ok(today.length);const notices=todayNotices(s);
 assert.equal(notices.length,today.length);
 assert.ok(notices.every(n=>n.important&&n.target==='holidays'));
 assert.ok(notices.some(n=>n.message.includes(OCCASIONS[today[0].id].title)));
 const seen=new GuideSeen();assert.ok(seen.once(s,'vlad',notices[0].key!));assert.equal(seen.once(s,'vlad',notices[0].key!),false);
});
test('important events outrank routine but not critical alerts, survive a full routine history',()=>{
 const q=new NoticeQueue();
 const routine=q.add({message:'Быт',kind:'success'},0)!;
 const important=q.add({message:'Технологии: 0 → 1',kind:'success',important:true},1)!;
 const warning=q.add({message:'Внимание',kind:'warning'},2)!;
 assert.ok(q.outranks(important,routine));assert.ok(q.outranks(warning,important));
 assert.equal(q.take(),warning);assert.equal(q.take(),important);assert.ok(noticeDuration(important)>noticeDuration(routine));
 for(let i=0;i<100;i++)q.add({message:'routine '+i},5000+i);
 assert.ok(q.history.includes(important));assert.equal(q.history.length,80);
});

import {familyPurchaseNotices,partnerRideNotice} from '../../src/shared/firstSteps';
import {applyWorld} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
import {recordCarRide} from '../../src/shared/carRide';
import {addLedger} from '../../src/shared/economy';

test('paid family purchases carry the real buyer, model and price; ordinary grocery receipts do not spam',()=>{
 const before=initialState();before.money=100000;
 before.world.places.vlad='electronics';
 Object.assign(before.characters.vlad,approachFor(stationById('electronics','tech-cash')!,'vlad'));
 const bought=applyWorld(before,'vlad',{type:'electronics_buy',model:'laptopPlus'});assert.ok(bought.ok);
 const notices=familyPurchaseNotices(before,bought.state);assert.equal(notices.length,1);
 assert.equal(notices[0].title,'Влад купил');assert.match(notices[0].message,/MacBook Air/);assert.match(notices[0].message,/45\s900/);assert.ok(notices[0].important);
 assert.deepEqual(familyPurchaseNotices(bought.state,bought.state),[]);
 const next=structuredClone(bought.state);addLedger(next,'alina','expense','groceries',99,'Молоко');addLedger(next,'alina','expense','furniture',4000,'Кресло');
 const n=familyPurchaseNotices(bought.state,next);assert.equal(n.length,1);assert.equal(n[0].title,'Алина купила');
});
test('partner sees one departure and return for either vehicle, not walking or travelling together',()=>{
 for(const role of ['vlad','alina'] as const){
  const before=initialState(),viewer=role==='vlad'?'alina':'vlad';
  Object.assign(before.characters[role],approachFor(stationById('home',role==='alina'?'alina-car':'family-car')!,role));
  const result=applyWorld(before,role,{type:'car_travel',place:'market',...(role==='alina'?{car:'mini'}:{})});assert.ok(result.ok);
  const after=result.state;recordCarRide(before,after,[role],1000);
  const n=partnerRideNotice(before,after,viewer);assert.ok(n?.important);assert.match(n.title??'',/уехал/);assert.ok(n.message.includes(role==='alina'?'Mini Cooper':'семейная машина'));
  assert.equal(partnerRideNotice(before,after,role),undefined);assert.equal(partnerRideNotice(after,after,viewer),undefined);
  Object.assign(after.characters[role],approachFor(stationById('market','market-exit')!,role));
  const back=applyWorld(after,role,{type:'travel',place:'district',via:'market-exit'});assert.ok(back.ok);
  recordCarRide(after,back.state,[role],20000);assert.match(partnerRideNotice(after,back.state,viewer)!.title??'',/едет домой/);
  const walked=structuredClone(before);walked.world.places[role]='market';assert.equal(partnerRideNotice(before,walked,viewer),undefined);
  const pair=structuredClone(after);pair.world.places[viewer]='market';recordCarRide(before,pair,[role,viewer],30000);assert.equal(partnerRideNotice(before,pair,viewer),undefined);
 }
});

test('partner taxi notice identifies the correct vehicle',()=>{const before=initialState(),after=structuredClone(before);after.world.places.vlad='pub';recordCarRide(before,after,['vlad'],1000,true);const n=partnerRideNotice(before,after,'alina');assert.match(n?.title??'',/на такси/);assert.match(n?.message??'',/такси/);assert.doesNotMatch(n?.message??'',/семейная машина/);});
