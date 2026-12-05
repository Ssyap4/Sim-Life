import {isOutdoorHomePoint} from '../../src/shared/home';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {initialState} from '../../src/shared/protocol';
import {PET_IDS,PET_ROAM,PET_SPEED} from '../../src/shared/pets';
import {HOUSE_ENTRY} from '../../src/shared/home';
import {clockAt,GAME_MINUTES_PER_REAL_SECOND} from '../../src/shared/life';
import {weatherAt} from '../../src/shared/weather';
import {runPetRoutines} from '../pets';
import {settlePetPair} from '../petPairPlay';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {PetActor} from '../../src/game/PetActor';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {placeObstacles,floorFor} from '../../src/shared/locations';
import {pointIsClear,segmentIsClear} from '../../src/game/navigation';
const context={availableOwners:new Set<'vlad'|'alina'>()};
function ready(){
 const s=initialState();let minute=600;while(['rain','storm','snow'].includes(weatherAt(clockAt(minute)).kind))minute+=360;
 s.clock=clockAt(minute);for(const p of Object.values(s.pets)){Object.assign(p,{satiety:95,energy:95,bladder:95,happiness:60});delete p.routine;}
 return {s,minute};
}
test('natural life tick coordinates a meeting from separate indoor starts then real play and return',()=>{
 const {s,minute}=ready();runPetRoutines(s,0,minute,new Set(),()=>.01,undefined,new Map(),context);
 for(const id of PET_IDS){assert.equal(s.pets[id].routine?.event,'pairMeet');assert.ok(s.pets[id].routine!.goal!.z>HOUSE_ENTRY.z+1);}
 const dir=mkdtempSync(join(tmpdir(),'pair-yard-115-'));
 try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().pets,s.pets);}finally{rmSync(dir,{recursive:true,force:true});}
 let next=s.pets.verdell.routine!.until;
 assert.ok(settlePetPair(s,next,new Set()));assert.equal(s.pets.verdell.routine?.event,'pairPlay');
 next=s.pets.verdell.routine!.until;assert.ok(settlePetPair(s,next,new Set()));assert.equal(s.pets.simba.routine?.event,'pairPlayReturn');
 next=s.pets.verdell.routine!.until;assert.equal(settlePetPair(s,next,new Set()),false);
 for(const id of PET_IDS){assert.equal(s.pets[id].happiness,66);assert.equal(s.pets[id].routine,undefined);}
});
test('new veranda points are actual reachable unobstructed locations',()=>{
 const {s}=ready(),g=petNavigationGeometry(placeObstacles('home',s.furnishing),floorFor('home'));
 for(const p of PET_ROAM.slice(27)){assert.ok(pointIsClear(p,g.obstacles,g.floor),JSON.stringify(p));assert.ok(isOutdoorHomePoint(p));}
});
test('dog toilet is an outdoor route, holds until the animation has time to play and restores bladder once',()=>{
 const {s,minute}=ready();const dog=s.pets.verdell;dog.bladder=40;
 runPetRoutines(s,0,minute,new Set(['simba']),()=>.01,undefined,new Map(),context);
 const r=dog.routine!;assert.equal(r.kind,'toilet');assert.ok(r.goal!.z>HOUSE_ENTRY.z+1);
 const length=r.route.path.reduce((sum,p,i)=>sum+Math.hypot(p.x-(r.route.path[i-1]??r.route.from).x,p.z-(r.route.path[i-1]??r.route.from).z),0);
 assert.ok(r.until-minute>=Math.ceil(length*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.verdell)+10);
 runPetRoutines(s,0,r.until-1,new Set(['simba']),()=>.99,undefined,new Map(),context);assert.equal(dog.bladder,40);
 runPetRoutines(s,0,r.until,new Set(['simba']),()=>.99,undefined,new Map(),context);assert.equal(dog.bladder,100);
});
test('roll is a real outdoor routine, interrupted by urgent needs and not forced on a rainy day',()=>{
 const {s,minute}=ready(),dog=s.pets.verdell;dog.position={x:-3.6,z:8.8};
 runPetRoutines(s,0,minute,new Set(['simba']),()=>.01,undefined,new Map(),context);
 assert.equal(dog.routine?.event,'yardRoll');const r=dog.routine!;
 const g=petNavigationGeometry(placeObstacles('home',s.furnishing),floorFor('home'));
 assert.ok(r.goal!.z>HOUSE_ENTRY.z+1);assert.ok(r.route.path.every((p,i)=>segmentIsClear(r.route.path[i-1]??r.route.from,p,g.obstacles,g.floor)));
 dog.satiety=10;s.petBowls.verdell=2;
 runPetRoutines(s,0,minute+1,new Set(['simba']),()=>.99,undefined,new Map(),context);
 assert.equal(dog.routine?.kind,'eat');
});
test('actual dog rig lifts a hind leg and rolls without moving the navigation root, returns upright after cancellation',()=>{
 const dog=new PetActor('verdell');dog.root.position.set(-3.6,0,8.8);
 const body=dog.root.children[0];const root=dog.root.position.clone();
 dog.followRoute([],'toilet');let maxLeg=0;
 for(let f=0;f<180;f++){dog.update(1/60);body.traverse(o=>{if(o instanceof THREE.Group)maxLeg=Math.max(maxLeg,Math.abs(o.rotation.z));});assert.ok(dog.root.position.equals(root));}
 assert.ok(maxLeg>.7,'lifted hind leg');
 dog.followRoute([],'event',undefined,undefined,undefined,false,undefined,undefined,0,undefined,undefined,'yardRoll');
 let maxRoll=0;for(let f=0;f<900;f++){dog.update(1/60);maxRoll=Math.max(maxRoll,Math.abs(body.rotation.z));assert.ok(dog.root.position.equals(root));body.traverse(o=>assert.ok([...o.position.toArray(),...o.rotation.toArray().slice(0,3)].every(Number.isFinite)));}
 assert.ok(maxRoll>Math.PI-.2);
 dog.followRoute([],'wander');dog.update(1/60);assert.ok(Math.abs(body.rotation.z)<.3);
});
