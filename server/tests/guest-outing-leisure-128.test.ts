import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyGuestOuting,advanceGuestOuting,outingCanExtend,validGuestOuting,OUTING_EXTENSION_MINUTES,OUTING_RELAX_MINUTES} from '../../src/shared/guestOutings125';
import {approachFor,stationById,CAFE_MENU} from '../../src/shared/locations';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
function meeting(place:'cafe'|'park'|'venue'){
 const s=initialState();s.clock.minute=600;s.money=100000;s.world.places.alina=place;
 const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place});assert.ok(r.ok);
 const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);
 Object.assign(a.characters.alina,approachFor(stationById(place,o.station)!,'alina'),{pose:place==='venue'?'idle':'sit',social:30});
 advanceGuestOuting(a,['alina']);return a;
}
const extend={type:'guest_outing_extend',contact:'alisa'};
test('three free extensions preserve the original visit, route, balance and save validity',()=>{
 for(const place of ['cafe','park','venue'] as const){
  let s=meeting(place);const old=structuredClone(s),end=s.guestVisits!.outing!.endAt;
  for(let n=1;n<=3;n++){assert.ok(outingCanExtend(s,'alina'));assert.equal(applyGuestOuting(s,'vlad',extend).ok,false);const r=applyGuestOuting(s,'alina',extend);assert.ok(r.ok);s=r.state;assert.equal(s.guestVisits!.outing!.endAt,end+n*OUTING_EXTENSION_MINUTES);assert.deepEqual(s.guestVisits!.outing!.route,old.guestVisits!.outing!.route);assert.ok(validGuestOuting(s.guestVisits!.outing));}
  assert.equal(outingCanExtend(s,'alina'),false);assert.equal(applyGuestOuting(s,'alina',extend).ok,false);assert.equal(s.money,old.money);assert.deepEqual(s.closeContacts,old.closeContacts);
  const r=applyGuestOuting(s,'alina',{type:'guest_outing_end',contact:'alisa'});assert.ok(r.ok);assert.ok(validGuestOuting(r.state.guestVisits!.outing));
 }
});
test('continuous seated leisure grants one real memory, interrupted leisure cannot earn credit',()=>{
 for(const place of ['cafe','park'] as const){
  const s=meeting(place),o=s.guestVisits!.outing!,at=gameMinutes(s.clock),memories=()=>s.closeContacts!.bonds.alisa.alina.memories;
  s.clock=clockAt(at+5);s.characters.alina.pose='idle';advanceGuestOuting(s,['alina']);assert.equal(o.relaxSince,undefined);
  s.clock=clockAt(at+10);s.characters.alina.pose='sit';advanceGuestOuting(s,['alina']);assert.equal(memories(),undefined);
  const started=o.relaxSince!;s.clock=clockAt(started+OUTING_RELAX_MINUTES);advanceGuestOuting(s,['alina']);
  assert.equal(memories()?.[0]?.kind,place==='cafe'?'cafeRest':'parkRest');assert.equal(s.characters.alina.social,32);assert.ok(validGuestOuting(o));
  s.clock.minute+=10;advanceGuestOuting(s,['alina']);assert.equal(s.characters.alina.social,32);
 }
});
test('extended park outing retains duration across transfers and persists safely',()=>{
 const s=meeting('park'),r=applyGuestOuting(s,'alina',extend);assert.ok(r.ok);const end=r.state.guestVisits!.outing!.endAt;
 const m=applyGuestOuting(r.state,'alina',{type:'guest_outing_move',contact:'alisa',station:'park-swing'});assert.ok(m.ok);assert.ok(validGuestOuting(m.state.guestVisits!.outing));
 assert.equal(m.state.guestVisits!.outing!.endAt,end);assert.equal(m.state.guestVisits!.outing!.relaxSince,undefined);
 const dir=mkdtempSync(join(tmpdir(),'outing128-'));try{const f=openServerFiles(dir);f.save(m.state);assert.deepEqual(f.load().guestVisits,m.state.guestVisits);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('cafe treat becomes a memory only after the actual order ends with host present',()=>{
 const s=meeting('cafe');const r=applyGuestOuting(s,'alina',{type:'guest_outing_order',contact:'alisa',item:'cafeSalmon',confirmedPrice:CAFE_MENU.cafeSalmon.price});assert.ok(r.ok);
 const a=r.state,o=a.guestVisits!.outing!,d=o.order!;
 a.clock=clockAt(d.readyAt);advanceGuestOuting(a,['alina']);assert.ok(!a.closeContacts!.bonds.alisa.alina.memories?.some(m=>m.kind==='cafeTreat'));
 a.clock=clockAt(d.until);advanceGuestOuting(a,['alina']);assert.equal(a.closeContacts!.bonds.alisa.alina.memories?.filter(m=>m.kind==='cafeTreat').length,1);assert.equal(d.remembered,true);assert.ok(validGuestOuting(o));
 advanceGuestOuting(a,['alina']);assert.equal(a.closeContacts!.bonds.alisa.alina.memories?.filter(m=>m.kind==='cafeTreat').length,1);
});
