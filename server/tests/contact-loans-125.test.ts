import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {offerContactLoan,contactLoan,advanceContactLoans,validCloseContacts,LOAN_TERMS} from '../../src/shared/closeContacts125';
import {applyIncomingContact,advanceContactInbox} from '../../src/shared/contactInbox125';
import {clockAt} from '../../src/shared/life';

test('only money-related messages from the two eligible friends create offers, without charging',()=>{
 const s=initialState(),money=s.money;
 offerContactLoan(s,'kuzya','vlad',1,2);
 offerContactLoan(s,'vityok','alina',2,2);
 offerContactLoan(s,'vityok','vlad',3,1);
 assert.equal(s.closeContacts!.loans,undefined);
 offerContactLoan(s,'vityok','vlad',4,2);
 offerContactLoan(s,'sonya','alina',5,2);
 assert.equal(s.money,money);assert.equal(s.ledger.length,0);
 assert.equal(contactLoan(s,'vityok')!.id,4);
 assert.equal(contactLoan(s,'sonya')!.id,5);
 assert.ok(validCloseContacts(s.closeContacts));
 offerContactLoan(s,'vityok','vlad',6,2);
 assert.equal(contactLoan(s,'vityok')!.id,4);
});
test('explicit consent, correct recipient and current offer required; expense and repayment each happen once',()=>{
 const s=initialState();s.clock=clockAt(600);offerContactLoan(s,'vityok','vlad',3,2);
 const loan=contactLoan(s,'vityok')!,money=s.money,c={type:'contact_loan_answer',contact:'vityok',id:loan.id,accept:true};
 assert.equal(applyIncomingContact(s,'alina',c).ok,false);
 assert.equal(applyIncomingContact(s,'vlad',{...c,id:99}).ok,false);
 assert.equal(applyIncomingContact({...s,money:loan.amount-1},'vlad',c).ok,false);
 const r=applyIncomingContact(s,'vlad',c);assert.ok(r.ok);
 const a=r.state,l=contactLoan(a,'vityok')!;
 assert.equal(a.money,money-loan.amount);assert.equal(l.status,'active');
 assert.equal(a.ledger.at(-1)!.category,'loans');assert.equal(a.ledger.at(-1)!.kind,'expense');
 assert.equal(applyIncomingContact(a,'vlad',c).ok,false);
 assert.equal(l.dueAt,600+LOAN_TERMS.vityok.days*1440);
 a.clock=clockAt(l.dueAt!-1);advanceContactLoans(a);assert.equal(a.money,money-loan.amount);
 a.clock=clockAt(l.dueAt!);advanceContactLoans(a);advanceContactLoans(a);
 assert.equal(a.money,money);assert.equal(a.ledger.length,2);assert.equal(a.ledger.at(-1)!.kind,'income');assert.equal(l.status,'repaid');assert.ok(validCloseContacts(a.closeContacts));
});
test('declining or letting the offer expire leaves the family balance and friendship unchanged',()=>{
 const s=initialState();s.clock=clockAt(600);offerContactLoan(s,'sonya','alina',5,2);
 const r=applyIncomingContact(s,'alina',{type:'contact_loan_answer',contact:'sonya',id:5,accept:false});assert.ok(r.ok);
 assert.equal(r.state.money,s.money);assert.deepEqual(r.state.closeContacts!.bonds,s.closeContacts!.bonds);assert.equal(contactLoan(r.state,'sonya')!.status,'declined');
 offerContactLoan(r.state,'sonya','alina',6,2);assert.equal(contactLoan(r.state,'sonya')!.id,5);
 s.clock=clockAt(contactLoan(s,'sonya')!.expiresAt);advanceContactInbox(s,['alina']);
 assert.equal(contactLoan(s,'sonya')!.status,'expired');
 assert.equal(applyIncomingContact(s,'alina',{type:'contact_loan_answer',contact:'sonya',id:5,accept:true}).ok,false);
 assert.ok(validCloseContacts(s.closeContacts));
});
test('older saves remain valid and malformed loan records are rejected',()=>{
 const s=initialState();assert.ok(validCloseContacts(s.closeContacts));offerContactLoan(s,'sonya','alina',1,2);
 const copy=structuredClone(s.closeContacts!);copy.loans!.sonya!.amount=100000;
 assert.equal(validCloseContacts(copy),false);
 copy.loans!.sonya!.amount=500;copy.loans!.sonya!.role='vlad';assert.equal(validCloseContacts(copy),false);
});

import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('active debt and ledger survive server restart, with repayment once',()=>{
 const dir=mkdtempSync(join(tmpdir(),'contact-loans-125-'));
 try{
  const s=initialState();s.clock=clockAt(600);offerContactLoan(s,'sonya','alina',1,2);
  const r=applyIncomingContact(s,'alina',{type:'contact_loan_answer',contact:'sonya',id:1,accept:true});assert.ok(r.ok);
  openServerFiles(dir).save(r.state);
  const loaded=openServerFiles(dir).load();assert.equal(loaded.money,r.state.money);assert.deepEqual(loaded.closeContacts!.loans,r.state.closeContacts!.loans);
  loaded.clock=clockAt(contactLoan(loaded,'sonya')!.dueAt!);advanceContactLoans(loaded);openServerFiles(dir).save(loaded);
  const again=openServerFiles(dir).load();advanceContactLoans(again);assert.equal(again.money,s.money);assert.equal(again.ledger.length,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
