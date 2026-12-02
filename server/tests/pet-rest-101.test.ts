import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {PET_IDS} from '../../src/shared/pets';
import {HOME_FLOOR} from '../../src/shared/home';
import {placeObstacles} from '../../src/shared/locations';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {runPetRoutines} from '../pets';
import {petRestPhase} from '../../src/game/PetMotion';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {catPerchCandidates,currentCatPerch} from '../../src/shared/CatPerches';

const context={availableOwners:new Set<import('../../src/shared/protocol').CharacterId>()};
for(const id of PET_IDS)test(id+' chooses safe varied floor rests without buying furniture and wakes before ordinary wandering',()=>{
 const goals=new Set<string>();
 for(const value of [.05,.48,.65,.95]){
  const s=initialState(),p=s.pets[id],other=id==='verdell'?'simba':'verdell';
  s.furnishing.placed=[];s.furnishing.soldFixtures=['sofa','bed'];
  Object.assign(p,{satiety:95,energy:48,bladder:95,happiness:60,bond:65});delete p.routine;
  runPetRoutines(s,0,600,new Set([other]),()=>value,undefined,new Map(),context);
  const r=p.routine!;assert.equal(r.kind,'sleep');assert.ok(r.goal);assert.equal(r.equipment,undefined);
  const nav=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,false),HOME_FLOOR);
  assert.ok(pointIsClear(r.goal,nav.obstacles,nav.floor));
  let prev=r.route.from;for(const point of r.route.path){assert.ok(segmentIsClear(prev,point,nav.obstacles,nav.floor));prev=point;}
  goals.add(JSON.stringify(r.goal));
  runPetRoutines(s,0,r.until,new Set([other]),()=>.05,undefined,new Map(),context);
  assert.equal(p.energy,81);assert.equal(s.pets[id].routine?.event,'wakeUp');
  assert.equal(s.pets[id].routine?.route.path.length,0);
  const until=s.pets[id].routine!.until;
  runPetRoutines(s,0,until,new Set([other]),()=>.99,undefined,new Map(),context);
  assert.equal(p.energy,81);assert.equal(p.happiness,60);
 }
 assert.ok(goals.size>=2);
});
test('sleeping cat chooses another real reachable surface after completing a perch',()=>{
 const s=initialState(),p=s.pets.simba;
 s.world.places.vlad='district';s.world.places.alina='district';
 const site=catPerchCandidates(s.furnishing).find(v=>v.key==='starter:sofa')!;
 Object.assign(p,{position:{...site.approach},energy:80,satiety:95,bladder:95,happiness:60});
 p.routine={kind:'perch',target:0,perch:site,startedAt:580,until:600,route:{from:site.approach,path:[]}};
 runPetRoutines(s,0,600,new Set(['verdell']),()=>.01,undefined,new Map(),context);
 const next=p.routine!;assert.equal(next.kind,'perch');assert.notEqual(next.perch?.key,site.key);
 assert.ok(next.perch&&currentCatPerch(s.furnishing,next.perch));assert.deepEqual(next.route.from,site.approach);
});
test('sold perch cannot grant rest or start a transfer to missing furniture',()=>{
 const s=initialState(),p=s.pets.simba,site=catPerchCandidates(s.furnishing)[0];
 s.furnishing.soldFixtures=['sofa','bed'];s.furnishing.placed=[];
 Object.assign(p,{position:site.approach,energy:75,satiety:95,bladder:95,happiness:60,routine:{kind:'perch',target:0,perch:site,startedAt:580,until:600,route:{from:site.approach,path:[]}}});
 runPetRoutines(s,0,600,new Set(['verdell']),()=>.01,undefined,new Map(),context);
 assert.notEqual(p.routine?.kind,'perch');assert.equal(p.energy,75);
});
test('rest breathing and alert phases are bounded, wake phrases differ by species',()=>{
 for(const cat of [true,false]){
  const values=Array.from({length:220},(_,i)=>petRestPhase(i/10,1,cat,true));
  assert.ok(values.every(p=>Math.abs(p.headYaw)<=.35&&Math.abs(p.breath)<=.013));
  assert.ok(values.some(p=>Math.abs(p.headYaw)>.1));assert.ok(values.some(p=>Math.abs(p.headYaw)<.001));
  assert.ok(Object.values(petRestPhase(5,0,cat)).every(v=>v===0));
 }
 assert.notEqual(petEventGesture('verdell','wakeUp',3.6),petEventGesture('simba','wakeUp',3.6));
});
