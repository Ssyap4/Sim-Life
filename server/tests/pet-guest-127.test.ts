import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS,type CloseContactId} from '../../src/shared/closeContacts125';
import {applyGuestVisit,advanceGuestVisits,guestSeat,guestStation} from '../../src/shared/guestVisits125';
import {guestPetStyle,petGuestTarget} from '../../src/shared/petGuest127';
import {PET_IDS,PET_ROAM,type PetId} from '../../src/shared/pets';
import {clockAt} from '../../src/shared/life';
import {HOME_FLOOR} from '../../src/shared/home';
import {placeObstacles} from '../../src/shared/locations';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {segmentIsClear} from '../../src/game/navigation';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {runPetRoutines} from '../pets';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function fixture(id:PetId,contact:CloseContactId){
 const base=initialState();base.clock.minute=600;
 const result=applyGuestVisit(base,contact==='alinaMom'||['alisa','ksyusha','sonya'].includes(contact)?'alina':'vlad',{type:'guest_invite',contact});
 assert.ok(result.ok);
 const s=result.state,v=s.guestVisits!.items[0],at=v.arriveAt+3;
 s.clock=clockAt(at);advanceGuestVisits(s,['vlad','alina']);assert.equal(v.phase,'visiting');
 const other:PetId=id==='verdell'?'simba':'verdell',seat=guestSeat(v.slot,guestStation(v));
 for(const position of [...PET_ROAM].sort((a,b)=>Math.hypot(a.x-seat.position.x,a.z-seat.position.z)-Math.hypot(b.x-seat.position.x,b.z-seat.position.z))){
  const state=structuredClone(s),pet=state.pets[id];
  Object.assign(pet,{position:{...position},satiety:95,energy:95,bladder:95,happiness:60,bond:65});
  runPetRoutines(state,0,at,new Set<PetId>([other]),()=>.01,undefined,new Map(),{availableOwners:new Set()});
  if(pet.routine?.guestInterest)return {state,pet,at,other};
 }
 throw Error('No safe guest approach '+id+' '+contact);
}
test('both pets respond to all eight real contacts with safe routes and species-specific distance',()=>{
 for(const id of PET_IDS)for(const contact of CLOSE_CONTACT_IDS){
  const {state,pet,at}=fixture(id,contact),r=pet.routine!,target=petGuestTarget(state,r.guestInterest!,at)!;
  assert.equal(r.event,guestPetStyle(id,contact));assert.equal(r.guestInterest!.contact,contact);
  const gap=Math.hypot(r.goal!.x-target.x,r.goal!.z-target.z);
  assert.ok(gap>=1.04&&gap<=2.36);
  const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  let from=r.route.from;for(const to of r.route.path){assert.ok(segmentIsClear(from,to,nav.obstacles,nav.floor));from=to;}
  assert.deepEqual(from,r.goal);assert.ok(r.until<target.endAt);
 }
});
test('guest departure, urgent needs, busy guest or occupied pet cancel without rewards or spending',()=>{
 for(const id of PET_IDS)for(const reason of ['departure','hunger','busy','occupied'] as const){
  const {state,pet,at,other}=fixture(id,'alisa'),old=pet.routine!,money=state.money,stock=structuredClone(state.petFood),happy=pet.happiness,bond=pet.bond;
  if(reason==='departure')state.guestVisits!.items[0].phase='leaving';
  if(reason==='hunger'){pet.satiety=10;state.petBowls[id]=1;}
  if(reason==='busy')state.guestVisits!.items[0].meal={kind:'meal',item:'omelette',until:at+40};
  runPetRoutines(state,0,at+1,new Set<PetId>(reason==='occupied'?[id,other]:[other]),()=>.99,undefined,new Map(),{availableOwners:new Set()});
  assert.notEqual(pet.routine?.guestInterest,old.guestInterest);assert.ok(!pet.routine?.guestInterest);
  assert.equal(pet.happiness,happy);assert.equal(pet.bond,bond);assert.equal(state.money,money);assert.deepEqual(state.petFood,stock);
 }
});
test('guest reaction has calm pauses, survives isolated save and does not award repeated rewards',()=>{
 for(const id of PET_IDS){
  const {state,pet,other}=fixture(id,'vanya'),r=pet.routine!;
  const gestures=Array.from({length:6},(_,i)=>petEventGesture(id,r.event!,i*3.4+.1));
  assert.ok(new Set(gestures).size>=4);assert.ok(gestures.includes(null));
  const dir=mkdtempSync(join(tmpdir(),'pet-guest127-'));try{const files=openServerFiles(dir);files.save(state);assert.deepEqual(files.load().pets[id].routine?.guestInterest,r.guestInterest);}finally{rmSync(dir,{recursive:true,force:true});}
  const h=pet.happiness,b=pet.bond;runPetRoutines(state,0,r.until,new Set<PetId>([other]),()=>.99,undefined,new Map(),{availableOwners:new Set()});
  assert.equal(pet.happiness,h);assert.equal(pet.bond,b);assert.ok(!pet.routine?.guestInterest);
 }
});
