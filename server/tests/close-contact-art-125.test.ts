import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestSeat} from '../../src/shared/guestVisits125';
import {APPROVED_MOM_RIG,GUEST_RIGS,NeighborPeople} from '../../src/game/NeighborPeople';
import {CLOSE_CONTACT_IDS,CLOSE_CONTACTS} from '../../src/shared/closeContacts125';

test('motion profiles stay distinct and approved mother remains eyewear-free',()=>{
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

test('all eight actual GLBs have the expected identity, shared rig, stable seating and independent guest mounts',async()=>{
 const crowd=new NeighborPeople(),loader=new GLTFLoader();
 for(const id of CLOSE_CONTACT_IDS){
  const original=id==='alinaMom',file=original?'../../src/assets/neighbors/neighbor-01.glb':'../../src/assets/close-contacts/'+id+'.glb';
  const raw=readFileSync(new URL(file,import.meta.url));
  assert.ok(raw.length<650000,id+' asset budget');
  const asset=await loader.parseAsync(Uint8Array.from(raw).buffer,'');
  const meta=asset.scene.getObjectByName('Resident')!.userData;
  if(!original){assert.equal(meta.closeContactId,id);assert.equal(meta.eyewear,false);}
  const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:id});assert.ok(r.ok);
  const v=r.state.guestVisits!.items[0];r.state.clock=clockAt(v.arriveAt+2);advanceGuestVisits(r.state,['alina']);
  crowd.mountGuest(id,asset);
  crowd.updateCourier(v.arriveAt+2,null);crowd.updateGuests(v.arriveAt+2,[v]);
  const t=crowd.guestTelemetry([v])[0];assert.ok(t.loaded&&t.visible);assert.equal(t.asset,original?'approved-mom':'individual');assert.equal(t.seated,1);
  assert.ok(Math.abs(t.hip![1]-(guestSeat(v.slot).seatTop+.113))<.035,id+' hip height');
  assert.equal(crowd.group.children.length,15);
  crowd.update(v.arriveAt+2);assert.equal(crowd.guestTelemetry([v])[0].visible,false);
  crowd.updateCourier(v.arriveAt+2,null);crowd.updateGuests(v.arriveAt+2,[]);assert.equal(crowd.group.children.length,14);
 }
});
