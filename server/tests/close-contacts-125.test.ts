import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {CLOSE_CONTACT_IDS,CLOSE_CONTACTS,contactProfile,contactRelation,initialCloseContacts,validCloseContacts,guestDogCareDenial,MOM_DOG_CARE,HOME_GUEST_LIMIT} from '../../src/shared/closeContacts125';
import {initialState} from '../../src/shared/protocol';
import {NEIGHBORS} from '../../src/shared/neighbors';
import {openServerFiles} from '../storage';

test('only eight approved close contacts; old background neighbours remain unchanged',()=>{
 assert.deepEqual(CLOSE_CONTACT_IDS.map(id=>CLOSE_CONTACTS[id].name),['Кузя','Юра','Витёк','Ваня','Алиса','Мама Алины','Ксюша','Соня']);
 assert.equal(NEIGHBORS.length,14);assert.equal(NEIGHBORS[7].name,'Максим');
 assert.equal(CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle==='vlad').length,4);
 assert.equal(CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle==='alina').length,4);
 assert.deepEqual(CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).loanRequests),['vityok','sonya']);
 assert.deepEqual(CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).overnight),['vityok']);
 assert.equal(HOME_GUEST_LIMIT,2);
 for(const id of CLOSE_CONTACT_IDS)for(const role of ['vlad','alina'] as const)assert.equal(contactRelation(id,role),id==='alinaMom'?'family':'friendship');
 assert.match(CLOSE_CONTACTS.vanya.look.clothes,/Олимпийка, джинсы, кеды/);
 assert.match(CLOSE_CONTACTS.alinaMom.look.hair,/Каре утверждённой модели/);
});
test('separate platonic bonds, strict save validation and no shared object references',()=>{
 const s=initialCloseContacts();assert.ok(validCloseContacts(s));
 s.bonds.kuzya.vlad.closeness=100;assert.equal(s.bonds.kuzya.alina.closeness,45);
 assert.equal(initialCloseContacts().bonds.kuzya.vlad.closeness,75);
 assert.equal(validCloseContacts({...s,bonds:{...s.bonds,random:s.bonds.kuzya}}),false);
 assert.equal(validCloseContacts({...s,bonds:{...s.bonds,kuzya:{...s.bonds.kuzya,alina:{closeness:45,romance:100}}}}),false);
 assert.equal(validCloseContacts({...s,bonds:{...s.bonds,kuzya:{...s.bonds.kuzya,vlad:{closeness:101}}}}),false);
});
test('old saves gain only default independent contacts; existing contacts survive restart',()=>{
 const dir=mkdtempSync(join(tmpdir(),'close-contacts-125-'));
 try{
  const files=openServerFiles(dir),s=initialState();s.money=87654;delete s.closeContacts;files.save(s);
  const loaded=files.load();assert.deepEqual(loaded.closeContacts,initialCloseContacts());assert.equal(loaded.money,87654);assert.deepEqual(loaded.relationship,s.relationship);
  loaded.closeContacts!.bonds.alinaMom.alina.closeness=99;loaded.closeContacts!.bonds.yura.vlad.lastContact=120;files.save(loaded);
  assert.deepEqual(openServerFiles(dir).load().closeContacts,loaded.closeContacts);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('only mum can plan full dog care; other contacts may pet or treat, uses real needs and daily treat allowance without mutating state',()=>{
 const s=initialState();const d=s.pets.verdell;Object.assign(d,{satiety:65,energy:65,bladder:65});delete d.routine;
 const before=structuredClone(s);
 for(const action of MOM_DOG_CARE){assert.equal(guestDogCareDenial(s,'alinaMom',action,true),undefined);assert.ok(guestDogCareDenial(s,'alinaMom',action,false));if(action==='pet'||action==='treat')assert.equal(guestDogCareDenial(s,'kuzya',action,true),undefined);else assert.ok(guestDogCareDenial(s,'kuzya',action,true));}
 assert.deepEqual(s,before);
 d.treats={day:s.clock.day,used:3};assert.ok(guestDogCareDenial(s,'alinaMom','treat',true));
 d.treats.day--;assert.equal(guestDogCareDenial(s,'alinaMom','treat',true),undefined);
 s.petBowls.verdell=2;assert.ok(guestDogCareDenial(s,'alinaMom','feed',true));
 d.satiety=10;assert.ok(guestDogCareDenial(s,'alinaMom','bathe',true));
 assert.ok(guestDogCareDenial(s,'alinaMom','romance',true));
});
