import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {APPROVED_MOM_RIG,GUEST_RIGS} from '../../src/game/NeighborPeople';
import {CLOSE_CONTACT_IDS,CLOSE_CONTACTS} from '../../src/shared/closeContacts125';

test('every temporary close contact uses a different eyewear-free source design, no hats',()=>{
 const source=readFileSync(new URL('../../art/characters/neighbors.py',import.meta.url),'utf8');
 const lines=source.split(/\r?\n/).filter(l=>l.trim().startsWith("Design('"));
 assert.equal(lines.length,14);
 assert.equal(new Set(Object.values(GUEST_RIGS)).size,8);
 for(const id of CLOSE_CONTACT_IDS){
  const line=lines[GUEST_RIGS[id]],fields=line.slice(line.indexOf('(')+1,line.lastIndexOf(')')).split(',');
  assert.notEqual(fields[17]?.trim(),'True',id+' has eyewear');
  assert.ok(!line.includes("'cap'"),id+' has a hat');
 }
 assert.ok(!CLOSE_CONTACTS.alinaMom.look.details.includes('солнцезащитные'));
});
test('authored separate contact model source includes all approved IDs, tracksuit and no eyewear',()=>{
 const source=readFileSync(new URL('../../art/characters/close_contacts125.py',import.meta.url),'utf8');
 for(const id of CLOSE_CONTACT_IDS.filter(id=>id!=='alinaMom'))assert.ok(source.includes("('"+id+"',Design("));
 assert.ok(source.includes("('alinaMom',None)"));
 assert.equal(GUEST_RIGS.alinaMom,APPROVED_MOM_RIG);assert.equal(APPROVED_MOM_RIG,0);
 const original=readFileSync(new URL('../../src/assets/neighbors/neighbor-01.glb',import.meta.url));
 assert.equal(createHash('sha256').update(original).digest('hex'),'99d12cfba7d61d19a431b7b8f12807e9f19ee6fbfedeea6189b0009b6f68ad67');
 assert.ok(source.includes('assert not design.glasses'));
 assert.ok(source.includes("rig['eyewear']=False"));
 assert.ok(source.includes("'track-stripes'"));
});
