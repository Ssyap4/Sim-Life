import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {validContactMailbox,contactHistory,applyContactExchange,type ContactExchange} from '../../src/shared/contactPhone125';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';

test('retired stage 125–127 topic IDs remain readable on disk, but cannot be sent again',()=>{
 const s=initialState(),old=[
 ['vityok','sms','fishing'],['vityok','call','sports'],['vityok','visit','fishing_tales'],['vityok','visit','team_sport'],
 ['vanya','sms','pc_help'],['vanya','call','volleyball'],['vanya','visit','pc_chat'],['vanya','visit','sports_evening']
 ] as const;
 const items:ContactExchange[]=old.map(([contact,channel,topic],i)=>({id:i+1,at:480,contact,channel,topic,question:'Старая тема '+topic,reply:'Старый ответ '+topic}));
 s.contactMailbox={nextId:items.length+1,items:{vlad:items,alina:[]}};
 assert.ok(validContactMailbox(s.contactMailbox));
 const dir=mkdtempSync(join(tmpdir(),'contact-legacy-128-'));try{
  const files=openServerFiles(dir);files.save(s);const loaded=files.load();
  assert.deepEqual(loaded.contactMailbox,s.contactMailbox);
  assert.equal(contactHistory(loaded,'vlad','vityok').length,4);assert.equal(contactHistory(loaded,'vlad','vanya').length,4);
  for(const [contact,channel,topic] of old)assert.equal(applyContactExchange(loaded,'vlad',{type:'contact_exchange',contact,channel,topic},true).ok,false);
  const bad=structuredClone(loaded.contactMailbox!);bad.items.vlad[0].contact='kuzya';assert.equal(validContactMailbox(bad),false);
  const result=applyContactExchange(loaded,'vlad',{type:'contact_exchange',contact:'vanya',channel:'sms',topic:'business_ideas'});assert.ok(result.ok);
  assert.equal(contactHistory(result.state,'vlad','vanya').length,5);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
