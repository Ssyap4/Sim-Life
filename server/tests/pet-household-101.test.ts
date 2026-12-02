import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type CharacterId} from '../../src/shared/protocol';
import {PET_IDS,PET_ROAM,type PetId} from '../../src/shared/pets';
import {HOUSE_ENTRY} from '../../src/shared/home';
import {HOME_GATE_INSIDE} from '../../src/shared/district';
import {parcelObservationPoint,petHouseholdTarget} from '../../src/shared/petHouseholdEvents';
import {runPetRoutines} from '../pets';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {toyPhrase} from '../../src/game/PetToyMotion';
import type {PetEvent} from '../../src/shared/petPreferences';
function fixture(id:PetId,event:PetEvent){
 const other:PetId=id==='verdell'?'simba':'verdell';
 for(const position of PET_ROAM){
  const s=initialState(),pet=s.pets[id];
  s.world.places.vlad='district';s.world.places.alina='home';
  Object.assign(s.characters.alina,{x:1.9,z:2.5,pose:'work'});
  Object.assign(pet,{position:{...position},satiety:95,energy:95,bladder:95,happiness:60,bond:65});
  const context={availableOwners:new Set<CharacterId>(),departing:new Map<CharacterId,{x:number;z:number}>()};
  if(event==='parcelLook')s.world.deliveries=[{id:'qa',role:'alina',lines:[{id:'grocery:milk',quantity:1}],cost:90,readyAt:590,handedAt:595}];
  if(event==='bagLook')s.world.bags.alina=1;
  if(event==='seeOff')context.departing.set('alina',HOME_GATE_INSIDE);
  runPetRoutines(s,0,600,new Set([other]),()=>.01,undefined,new Map(),context);
  if(pet.routine?.event===event)return {s,pet,other,context};
 }
 throw Error('No safe point for '+id+' '+event);
}
for(const id of PET_IDS)for(const event of ['parcelLook','bagLook'] as const)test(id+' reacts to a real '+event+' and stops after removal without changing inventory',()=>{
 const {s,pet,other,context}=fixture(id,event),r=pet.routine!,goal=r.goal!;
 assert.ok(Math.abs(goal.z-HOUSE_ENTRY.z)>=1.15||Math.abs(goal.x-HOUSE_ENTRY.x)>=HOUSE_ENTRY.width/2+.5);
 const stock=structuredClone(s.pantry),money=s.money,happiness=pet.happiness;
 if(event==='parcelLook')s.world.deliveries=[];else s.world.bags.alina=0;
 runPetRoutines(s,0,r.until,new Set([other]),()=>.99,undefined,new Map(),context);
 assert.notEqual(pet.routine?.event,event);assert.equal(pet.happiness,happiness);
 assert.deepEqual(s.pantry,stock);assert.equal(s.money,money);
});
test('Verdell watches actual exit approach and stops when the approach ends',()=>{
 const {s,pet,other,context}=fixture('verdell','seeOff');
 const until=pet.routine!.until;
 context.departing.clear();
 runPetRoutines(s,0,until,new Set([other]),()=>.99,undefined,new Map(),context);
 assert.notEqual(pet.routine?.event,'seeOff');assert.equal(pet.happiness,60);
});
test('unhanded delivery and ordinary idle resident are not household stimuli',()=>{
 const s=initialState();
 s.world.deliveries=[{id:'qa',role:'alina',lines:[],cost:90,readyAt:590}];
 assert.equal(petHouseholdTarget(s,'parcelLook','alina'),undefined);
 s.world.deliveries[0].handedAt=595;
 assert.deepEqual(petHouseholdTarget(s,'parcelLook','alina'),parcelObservationPoint());
 assert.equal(petHouseholdTarget(s,'seeOff','alina',new Map()),undefined);
 assert.equal(petHouseholdTarget(s,'bagLook','alina'),undefined);
});
test('household events use distinct gestures and pauses',()=>{
 for(const id of PET_IDS)for(const e of ['parcelLook','bagLook','seeOff'] as const){
  const g=Array.from({length:6},(_,i)=>petEventGesture(id,e,i*3.4+.1));
  assert.ok(new Set(g).size>=4);assert.ok(g.includes(null));
 }
});
test('autonomous toy phases vary, pause and keep manual toy motion unchanged',()=>{
 for(const kind of ['rope','mouse','ball','spring','puzzle']){
  assert.deepEqual(toyPhrase(1.2,kind),toyPhrase(6,kind));
  const a=toyPhrase(1.2,kind,true),b=toyPhrase(6,kind,true);
  assert.notDeepEqual(a,b);
  assert.equal(toyPhrase(12.1,kind,true).activity,0);
  assert.equal(toyPhrase(12.1,kind).activity,1);
 }
});
