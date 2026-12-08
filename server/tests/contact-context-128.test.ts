import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {contextTopics} from '../../src/shared/contactContext128';
import {applyContactExchange,contactHistory,validContactMailbox} from '../../src/shared/contactPhone125';
import {gameMinutes} from '../../src/shared/life';
import {initialGarden,growthMinutes} from '../../src/shared/garden';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

const command=(t:ReturnType<typeof contextTopics>[number],id:typeof CLOSE_CONTACT_IDS[number],channel:'sms'|'call'|'visit'='sms')=>({type:'contact_exchange',contact:id,channel,topic:t.id,contextKey:t.key});
test('all eight friends receive only explicit contextual disclosures, with individual responses and unchanged needs',()=>{
 const s=initialState();
 for(const role of ['vlad','alina'] as const)for(const id of CLOSE_CONTACT_IDS){
  const topics=contextTopics(s,role,id);assert.equal(topics.length,3);assert.ok(!topics.some(t=>t.id==='share_garden'));
  for(const t of topics){
   assert.equal(new Set(t.replies).size,3);
   const c=command(t,id);
   assert.equal(applyContactExchange(s,role,{...c,contextKey:undefined}).ok,false);
   assert.equal(applyContactExchange(s,role,{...c,contextKey:'forged',question:'forged'}).ok,false);
   const r=applyContactExchange(s,role,{...c,question:'forged',reply:'forged'});assert.ok(r.ok);
   const e=contactHistory(r.state,role,id)[0];assert.equal(e.question,t.question);assert.equal(e.reply,t.replies[0]);
   assert.deepEqual(r.state.characters,s.characters);assert.deepEqual(r.state.pets,s.pets);assert.equal(r.state.money,s.money);assert.deepEqual(r.state.relationship,s.relationship);assert.ok(validContactMailbox(r.state.contactMailbox));
   assert.equal(contactHistory(r.state,role==='vlad'?'alina':'vlad',id).length,0);
   assert.equal(applyContactExchange(s,role,command(t,id,'visit')).ok,false);
  }
 }
 assert.equal(new Set(CLOSE_CONTACT_IDS.map(id=>contextTopics(s,'vlad',id)[0].replies[0])).size,8);
});
test('context uses only the sending player, real recent work and actual pet and garden conditions',()=>{
 const s=initialState(),find=(id:string,role:'vlad'|'alina'='vlad')=>contextTopics(s,role,'alinaMom').find(t=>t.id===id)!;
 s.characters.vlad.energy=20;s.characters.alina.energy=95;s.characters.alina.mood=90;
 assert.match(find('share_day').question,/мало сил/);assert.match(find('share_day','alina').question,/нормально/);
 s.characters.vlad.energy=80;s.characters.vlad.mood=10;assert.match(find('share_day').question,/настроение/);
 const at=gameMinutes(s.clock);
 s.flagship.vlad.history.push({id:1,contract:'coffee-site',finished:at,quality:90,pay:6800,spent:0,cancelled:false});
 assert.match(find('share_work').question,/закончить рабочий заказ/);assert.doesNotMatch(find('share_work','alina').question,/закончить/);
 s.clock.day++;assert.doesNotMatch(find('share_work').question,/закончить/);
 s.pets.verdell.satiety=10;assert.match(find('share_pets').replies[0],/проголодался/);
 s.pets.verdell.satiety=95;s.pets.verdell.energy=15;assert.match(find('share_pets').question,/Верделл устал/);
 s.pets.verdell.energy=95;s.pets.simba.satiety=10;assert.match(find('share_pets').question,/Симба проголодался/);assert.match(find('share_pets').replies[0],/Симб/);
 s.pets.simba.satiety=95;s.pets.simba.energy=95;assert.match(find('share_pets').question,/Верделла и Симбы/);
 s.garden=initialGarden();assert.equal(find('share_garden'),undefined);s.garden.installed=true;assert.match(find('share_garden').question,/пустые/);
 s.garden.beds[0].plant={crop:'tomato',grown:0};assert.match(find('share_garden').question,/растут/);
 s.garden.beds[0].plant={crop:'tomato',grown:growthMinutes('tomato'),remaining:8};assert.match(find('share_garden').question,/созревший/);
});
test('stale preview cannot disclose a new state, repeats rotate, and saved history remains exact',()=>{
 const s=initialState();s.characters.vlad.energy=20;
 const get=()=>contextTopics(s,'vlad','vityok').find(t=>t.id==='share_day')!;
 const old=get();s.characters.vlad.energy=95;s.characters.vlad.mood=95;
 assert.equal(applyContactExchange(s,'vlad',command(old,'vityok')).ok,false);
 const t=get(),c=command(t,'vityok'),r=applyContactExchange(s,'vlad',c);assert.ok(r.ok);
 const repeat=applyContactExchange(r.state,'vlad',c);assert.ok(repeat.ok);assert.equal(repeat.state,r.state);
 r.state.clock.minute++;const second=applyContactExchange(r.state,'vlad',c);assert.ok(second.ok);
 assert.notEqual(contactHistory(second.state,'vlad','vityok')[0].reply,contactHistory(second.state,'vlad','vityok')[1].reply);
 assert.equal(second.state.closeContacts!.bonds.vityok.vlad.closeness,r.state.closeContacts!.bonds.vityok.vlad.closeness);
 const dir=mkdtempSync(join(tmpdir(),'context-128-'));try{
  const f=openServerFiles(dir);f.save(second.state);const loaded=f.load();
  assert.deepEqual(loaded.contactMailbox,second.state.contactMailbox);loaded.characters.vlad.energy=5;assert.deepEqual(loaded.contactMailbox,second.state.contactMailbox);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
