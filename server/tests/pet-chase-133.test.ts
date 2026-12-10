import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {PET_IDS,PET_SPEED} from '../../src/shared/pets';
import {clockAt} from '../../src/shared/life';
import {weatherAt} from '../../src/shared/weather';
import {startPetTease,settlePetPair} from '../petPairPlay';
import {runPetRoutines} from '../pets';
import {sampleWalk,segmentIsClear} from '../../src/game/navigation';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {HOME_FLOOR} from '../../src/shared/home';
import {placeObstacles} from '../../src/shared/locations';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function fixture(leader:number){
 const s=initialState();
 for(let m=600;m<1440*20;m+=360){s.clock=clockAt(m);if(!['rain','storm','snow'].includes(weatherAt(s.clock).kind))break;}
 for(const id of PET_IDS){Object.assign(s.pets[id],{satiety:95,energy:95,bladder:95,happiness:60,bond:65});delete s.pets[id].routine;}
 for(const x of [-4,-3,-2,-1,0,1,2,3,4,5,6])for(const z of [7.6,8.5,9.3,10])for(const [dx,dz] of [[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[1.9,0],[-1.9,0],[0,1.9],[0,-1.9],[2.1,0],[-2.1,0],[0,2.1],[0,-2.1]]){
  const c=structuredClone(s);c.pets.verdell.position={x,z};c.pets.simba.position={x:x+dx,z:z+dz};
  const copy=structuredClone(c);
  if(startPetTease(copy,600,new Set(),()=>leader===0?.20:.30)&&copy.pets.verdell.routine?.target===leader)return c;
 }
 throw Error('No safe chase fixture for '+leader);
}
for(const leader of [0,1])test('normal tick starts invitation and real trail chase, leader '+leader,()=>{
 const s=fixture(leader),origins=PET_IDS.map(id=>({...s.pets[id].position}));
 runPetRoutines(s,0,600,new Set(),()=>leader===0?.20:.30,undefined,new Map(),{availableOwners:new Set()});
 for(const [i,id] of PET_IDS.entries()){
  const p=s.pets[id];assert.equal(p.routine?.event,'pairTease');assert.equal(p.routine?.target,leader);
  assert.deepEqual(p.position,origins[i]);assert.equal(p.routine?.route.path.length,0);
 }
 const dir=mkdtempSync(join(tmpdir(),'pet-chase133-'));
 try{const files=openServerFiles(dir);files.save(s);const back=files.load();assert.deepEqual(back.pets,s.pets);}
 finally{rmSync(dir,{recursive:true,force:true});}
 assert.ok(settlePetPair(s,606,new Set()));
 const a=s.pets[PET_IDS[leader]].routine!,b=s.pets[PET_IDS[1-leader]].routine!;
 assert.equal(a.event,'pairChase');assert.equal(b.event,'pairChase');
 assert.deepEqual(b.route.path,[a.route.from,...a.route.path.slice(0,2)]);
 const nav=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
 for(const id of PET_IDS){const r=s.pets[id].routine!;let from=r.route.from;for(const p of r.route.path){assert.ok(segmentIsClear(from,p,nav.obstacles,nav.floor));from=p;}}
 for(let t=0;t<10;t+=.05){
  const [d,c]=PET_IDS.map(id=>sampleWalk(s.pets[id].routine!.route,t*PET_SPEED[id]).from);
  assert.ok(Math.hypot(d.x-c.x,d.z-c.z)>1.18);
 }
 let end=a.until;
 if(settlePetPair(s,end,new Set())){assert.equal(s.pets.verdell.routine?.event,'pairPlayReturn');end=s.pets.verdell.routine!.until;assert.equal(settlePetPair(s,end,new Set()),false);}
 for(const id of PET_IDS){assert.equal(s.pets[id].happiness,66);assert.equal(s.pets[id].energy,91);}
 settlePetPair(s,end+1,new Set());assert.equal(s.pets.simba.happiness,66);
});
test('invitation or chase interruption grants no reward; manual task survives',()=>{
 for(const phase of ['pairTease','pairChase'])for(const cause of ['manual','hunger','away','missing'] as const){
  const s=fixture(0);assert.ok(startPetTease(s,600,new Set(),()=>.20));
  if(phase==='pairChase')assert.ok(settlePetPair(s,606,new Set()));
  const now=s.pets.verdell.routine!.startedAt+1;
  if(cause==='hunger')s.pets.simba.satiety=10;
  if(cause==='away')s.world.dogWalker='vlad';
  if(cause==='missing')delete s.pets.simba.routine;
  if(cause==='manual'){const p=s.pets.simba,point=p.position;p.routine={kind:'come',target:0,startedAt:now,until:now+10,route:{from:point,path:[]},goal:point};}
  assert.equal(settlePetPair(s,now,new Set(cause==='manual'?['simba']:[])),false);
  assert.equal(s.pets.verdell.routine,undefined);
  assert.equal(s.pets.simba.routine?.kind,cause==='manual'?'come':undefined);
  for(const id of PET_IDS){assert.equal(s.pets[id].happiness,60);assert.equal(s.pets[id].energy,95);}
 }
});
test('invitation needs two healthy available pets and compatible terrain',()=>{
 for(const mode of ['occupied','tired','cooldown','distant','rain'] as const){
  const s=fixture(0);
  if(mode==='tired')s.pets.simba.energy=65;
  if(mode==='cooldown')s.pets.verdell.lastEventAt=599;
  if(mode==='distant')s.pets.simba.position={x:0,z:-5};
  if(mode==='rain'){for(let m=600;m<1440*100;m+=360){s.clock=clockAt(m);if(['rain','storm','snow'].includes(weatherAt(s.clock).kind))break;}}
  assert.equal(startPetTease(s,600,new Set(mode==='occupied'?['verdell']:[]),()=>.20),false);
 }
});
test('invitation has different species gestures and pauses',()=>{
 assert.equal(petEventGesture('verdell','pairTease',.1),'dogInvite');
 assert.equal(petEventGesture('simba','pairTease',.1),'catAmbush');
 assert.equal(petEventGesture('verdell','pairTease',3.5),'dogPlayFeint');
 assert.equal(petEventGesture('simba','pairTease',7),null);
});
test('a mismatched saved leader cancels both records without rewards',()=>{
 const s=fixture(0);assert.ok(startPetTease(s,600,new Set(),()=>.20));
 s.pets.simba.routine!.target=1;
 assert.equal(settlePetPair(s,601,new Set()),false);
 for(const id of PET_IDS){assert.equal(s.pets[id].routine,undefined);assert.equal(s.pets[id].happiness,60);}
});
