import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialGeneratedSalonDirectory,allocateGeneratedSalonClient,generatedSalonClient,validGeneratedSalonDirectory} from '../../src/shared/salonGenerated';
import {salonListPage,salonNameMatches,initialSalon,validSalon} from '../../src/shared/salon';
import {initialState} from '../../src/shared/protocol';
import {clientOutcome} from '../../src/shared/flagshipClients';
import {advanceSalonInbox,validSalonInbox} from '../../src/shared/salonInbox';
test('Large directory remains searchable after pruning and every page is bounded',()=>{
 let d=initialGeneratedSalonDirectory(5602);for(let i=0;i<1000;i++){const r=allocateGeneratedSalonClient(d,1+Math.floor(i/3));assert.ok(r);d=r.directory;}
 d={...d,profiles:d.profiles.filter((_,i)=>i%3!==0)};assert.ok(validGeneratedSalonDirectory(d));
 for(let i=1;i<=1000;i++)assert.equal(generatedSalonClient(d,'salon-gen-'+i),d.profiles.find(p=>p.serial===i));
 for(const id of ['care-first','salon-gen-0','salon-gen-0002','salon-gen-1001','salon-gen-2x'])assert.equal(generatedSalonClient(d,id),undefined);
 const list=Array.from({length:1000},(_,i)=>i),all=[];for(let i=0;i<50;i++){const page=salonListPage(list,i);assert.equal(page.items.length,20);all.push(...page.items);}
 assert.deepEqual(all,list);assert.equal(salonListPage([],99).index,0);assert.equal(salonListPage(list,100).index,49);assert.ok(salonNameMatches('Алёна Соколова','сокол АЛЕНА'));assert.ok(!salonNameMatches('Алёна Соколова','Мария'));
});
test('Referrals from historical works are valid even before durable record backfill',()=>{
 const s=initialState();s.salon={...initialSalon(),owned:{day:1},completed:6,revenue:2700,history:[{client:'care-first',service:'salonLight',at:1,before:43,after:80,quality:95,pay:2700}]};
 clientOutcome(s,'alina','care-first',1,95,5000,0,false,false);s.flagship.alina.clients!['care-first'].trust=90;
 s.clock.day=3;advanceSalonInbox(s);const p=s.salon,r=p.inbox!.pending[0];assert.equal(r.source,'referral');assert.equal(r.referrer,'care-first');assert.ok(validSalonInbox(p.inbox,p.generated,p));assert.ok(validSalon(p));
 r.referrer='care-budget';assert.equal(validSalonInbox(p.inbox,p.generated,p),false);
});
