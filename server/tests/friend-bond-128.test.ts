import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {recordContactBond,contactBondLabel,validCloseContacts} from '../../src/shared/closeContacts125';
import {applyContactExchange} from '../../src/shared/contactPhone125';
import {completeGuestMedia} from '../../src/shared/guestVisits125';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('daily contact credit is the best event, not cumulative or dependent on order',()=>{
 for(const sequence of [['phone','meeting','activity'],['activity','phone','meeting'],['meeting','phone','activity']] as const){
  const s=initialState(),b=s.closeContacts!.bonds.kuzya.vlad;
  for(const kind of sequence){recordContactBond(s,'kuzya','vlad',kind);recordContactBond(s,'kuzya','vlad',kind);}
  assert.equal(b.closeness,78);assert.equal(b.dailyCredit,3);
  assert.equal(s.closeContacts!.bonds.kuzya.alina.closeness,45);assert.ok(validCloseContacts(s.closeContacts));
  assert.equal(recordContactBond(s,'kuzya','vlad','phone'),0);
  s.clock.day+=20;assert.equal(b.closeness,78);assert.equal(recordContactBond(s,'kuzya','vlad','meeting'),2);
  assert.equal(b.closeness,80);
 }
});
test('legacy saves preserve earned credit and daily state survives disk roundtrip',()=>{
 const dir=mkdtempSync(join(tmpdir(),'friend-bond-128-'));
 try{
  const files=openServerFiles(dir),s=initialState(),b=s.closeContacts!.bonds.kuzya.vlad;
  b.closeness=76;b.lastContact=480;assert.ok(validCloseContacts(s.closeContacts));
  assert.equal(recordContactBond(s,'kuzya','vlad','phone'),0);
  assert.equal(recordContactBond(s,'kuzya','vlad','activity'),2);
  files.save(s);const loaded=files.load();assert.deepEqual(loaded.closeContacts,s.closeContacts);
  assert.equal(recordContactBond(loaded,'kuzya','vlad','activity'),0);
  loaded.clock.minute=479;assert.equal(recordContactBond(loaded,'kuzya','vlad','activity'),0);
  const malformed=structuredClone(s.closeContacts!);Object.assign(malformed.bonds.kuzya.vlad,{dailyCredit:4});assert.equal(validCloseContacts(malformed),false);
  const noTime=structuredClone(s.closeContacts!);delete noTime.bonds.kuzya.vlad.lastContact;assert.equal(validCloseContacts(noTime),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('phone commands still award one point, no changes to romantic bond or family budget',()=>{
 const s=initialState(),r=applyContactExchange(s,'vlad',{type:'contact_exchange',contact:'kuzya',channel:'sms',topic:'games'});
 assert.ok(r.ok);assert.equal(r.state.closeContacts!.bonds.kuzya.vlad.dailyCredit,1);
 assert.deepEqual(r.state.relationship,s.relationship);assert.equal(r.state.money,s.money);
 assert.equal(contactBondLabel('alinaMom',95),'Очень близкая семья');assert.equal(contactBondLabel('kuzya',95),'Крепкая дружба');
});
test('credit caps at 100 and invalid completion cannot grant points',()=>{
 const s=initialState(),b=s.closeContacts!.bonds.kuzya.vlad;b.closeness=99;
 assert.equal(recordContactBond(s,'kuzya','vlad','activity'),1);assert.equal(b.closeness,100);
 s.clock.day++;assert.equal(recordContactBond(s,'kuzya','vlad','activity'),0);
 const old=structuredClone(s.closeContacts);completeGuestMedia(s,'alina',123);assert.deepEqual(s.closeContacts,old);
});
