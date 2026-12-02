import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {PET_IDS,PET_SPEED} from '../../src/shared/pets';
import {clockAt,GAME_MINUTES_PER_REAL_SECOND} from '../../src/shared/life';
import {weatherAt} from '../../src/shared/weather';
import {startPetPair,settlePetPair} from '../petPairPlay';
import {runPetRoutines} from '../pets';
import {sampleWalk} from '../../src/game/navigation';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function scene(){
 const s=initialState();
 for(let m=600;m<1440*20;m+=360){s.clock=clockAt(m);if(!['rain','storm','snow'].includes(weatherAt(s.clock).kind))break;}
 for(const id of PET_IDS){Object.assign(s.pets[id],{satiety:95,energy:95,bladder:95,happiness:60,bond:65});delete s.pets[id].routine;}
 // Search bounded real yard space: never make an impossible fixture succeed by disabling geometry.
 for(const x of [-4,-3,-2,-1,0,1,2,3,4,5,6])for(const z of [7.6,8.5,9.3,10]){
  const candidate=structuredClone(s);
  candidate.pets.verdell.position={x,z};candidate.pets.simba.position={x:x+1.6,z};
  if(startPetPair(candidate,600,new Set(),()=>.01))return candidate;
 }
 throw Error('No safe pair play in starter yard');
}
test('real pair play has two separated, synchronized three-leg paths and saves both routines',()=>{
 const s=scene(),d=s.pets.verdell.routine!,c=s.pets.simba.routine!;
 assert.equal(d.event,'pairPlay');assert.equal(c.event,'pairPlay');assert.equal(d.until,c.until);assert.equal(d.startedAt,c.startedAt);
 assert.equal(d.route.path.length,3);assert.equal(c.route.path.length,3);
 for(let t=0;t<=6;t+=.1){const a=sampleWalk(d.route,t*PET_SPEED.verdell).from,b=sampleWalk(c.route,t*PET_SPEED.simba).from;assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.80);}
 const dir=mkdtempSync(join(tmpdir(),'pair-play-101-'));
 try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.deepEqual(back.pets.verdell.routine,d);assert.deepEqual(back.pets.simba.routine,c);}
 finally{rmSync(dir,{recursive:true,force:true});}
});
test('both pets receive a completion reward once, after reaching their distinct destinations',()=>{
 const s=scene(),until=s.pets.verdell.routine!.until;
 assert.equal(settlePetPair(s,601,new Set()),true);
 assert.equal(s.pets.verdell.happiness,60);
 assert.equal(settlePetPair(s,until,new Set()),true);
 assert.equal(s.pets.verdell.routine?.event,'pairPlayReturn');assert.equal(s.pets.verdell.happiness,60);
 const end=s.pets.verdell.routine!.until;
 assert.equal(settlePetPair(s,end,new Set()),false);
 for(const id of PET_IDS){assert.equal(s.pets[id].routine,undefined);assert.equal(s.pets[id].happiness,66);assert.equal(s.pets[id].energy,91);}
 settlePetPair(s,end+1,new Set());assert.equal(s.pets.verdell.happiness,66);
});
test('manual interruption, one missing routine and urgent hunger cancel both without reward',()=>{
 for(const mode of ['manual','missing','hunger','away'] as const){
  const s=scene();const until=s.pets.verdell.routine!.until;
  if(mode==='missing')delete s.pets.simba.routine;
  if(mode==='hunger'){s.pets.verdell.satiety=10;s.petBowls.verdell=2;}
  if(mode==='away')s.world.dogWalker='vlad';
  runPetRoutines(s,0,until,new Set(mode==='manual'?['simba']:[]),()=>.99,undefined,new Map(),{availableOwners:new Set()});
  for(const id of PET_IDS){assert.notEqual(s.pets[id].routine?.event,'pairPlay');assert.equal(s.pets[id].happiness,60);}
  if(mode==='hunger')assert.equal(s.pets.verdell.routine?.kind,'eat');
 }
});
test('paired play cannot start while either pet is busy, tired, distant or on cooldown',()=>{
 for(const mode of ['occupied','tired','distant','cooldown'] as const){
  const s=scene();for(const id of PET_IDS){delete s.pets[id].routine;delete s.pets[id].lastEventAt;}
  if(mode==='tired')s.pets.simba.energy=30;
  if(mode==='distant')s.pets.simba.position={x:0,z:-5};
  if(mode==='cooldown')s.pets.verdell.lastEventAt=599;
  assert.equal(startPetPair(s,600,new Set(mode==='occupied'?['verdell']:[]),()=>.01),false);
 }
});
test('pair and exploration phrases have multiple visible movements and real pauses',()=>{
 for(const id of PET_IDS)for(const event of ['pairPlay','quietRest'] as const){
  const gestures=Array.from({length:6},(_,i)=>petEventGesture(id,event,i*3.4+.1));
  assert.ok(new Set(gestures).size>=4);assert.ok(gestures.includes(null));
 }
});
test('pair play is advanced by the ordinary life tick, not by a client command',()=>{
 const s=scene(),until=s.pets.verdell.routine!.until;
 const before=s.pets.verdell.position;
 runPetRoutines(s,1,601,new Set(),()=>.99,undefined,new Map(),{availableOwners:new Set()});
 assert.equal(s.pets.verdell.routine?.event,'pairPlay');assert.notDeepEqual(s.pets.verdell.position,before);
 runPetRoutines(s,1,until,new Set(),()=>.99,undefined,new Map(),{availableOwners:new Set()});
 assert.equal(s.pets.verdell.routine?.event,'pairPlayReturn');
 const end=s.pets.verdell.routine!.until;
 runPetRoutines(s,1,end,new Set(),()=>.99,undefined,new Map(),{availableOwners:new Set()});
 assert.notEqual(s.pets.verdell.routine?.event,'pairPlay');assert.equal(s.pets.verdell.happiness,66);
 assert.ok(GAME_MINUTES_PER_REAL_SECOND>0);
});

test('ordinary life tick starts a pair game from two settled roaming pets',()=>{
 const s=scene();
 for(const id of PET_IDS){const p=s.pets[id],point={...p.position};delete p.lastEventAt;
  p.routine={kind:'wander',target:0,startedAt:590,until:610,route:{from:point,path:[]},goal:point};
 }
 runPetRoutines(s,0,600,new Set(),()=>.01,undefined,new Map(),{availableOwners:new Set()});
 assert.equal(s.pets.verdell.routine?.event,'pairPlay');assert.equal(s.pets.simba.routine?.event,'pairPlay');
});
test('second round can be interrupted without rewarding either pet or changing the manual task',()=>{
 const s=scene(),until=s.pets.verdell.routine!.until;
 assert.equal(settlePetPair(s,until,new Set()),true);
 const cat=s.pets.simba,point={...cat.position};
 cat.routine={kind:'come',target:0,startedAt:until,until:until+15,route:{from:point,path:[]},goal:point};
 const manual=structuredClone(cat.routine);
 assert.equal(settlePetPair(s,until+1,new Set(['simba'])),false);
 assert.equal(s.pets.verdell.routine,undefined);assert.deepEqual(cat.routine,manual);
 assert.equal(cat.happiness,60);assert.equal(s.pets.verdell.happiness,60);
});
test('optional quiet rest uses a real clear position and restores only a little energy on completion',()=>{
 const s=initialState(),p=s.pets.simba,point={x:-.25,z:1.32};
 Object.assign(p,{position:point,satiety:95,energy:70,bladder:95,happiness:55,bond:65,routine:{kind:'wander',target:2,startedAt:590,until:600,route:{from:point,path:[]},goal:point}});
 runPetRoutines(s,0,600,new Set(['verdell']),()=>.01,undefined,new Map(),{availableOwners:new Set()});
 assert.equal(p.routine?.event,'quietRest');assert.deepEqual(p.routine?.goal,point);
 const until=p.routine!.until;assert.equal(until,628);
 runPetRoutines(s,0,until,new Set(['verdell']),()=>.99,undefined,new Map(),{availableOwners:new Set()});
 assert.equal(p.energy,75);assert.equal(p.happiness,58);
});
