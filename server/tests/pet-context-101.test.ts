import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,type CharacterId} from '../../src/shared/protocol';
import {PET_ROAM,type PetId} from '../../src/shared/pets';
import {KITCHEN_WORK} from '../../src/shared/home';
import {runPetRoutines} from '../pets';
import {PetActor} from '../../src/game/PetActor';
import {petWish} from '../../src/shared/petWishes';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function scenario(id:PetId){
 const owner:CharacterId='alina';
 const other:PetId=id==='simba'?'verdell':'simba';
 const point=id==='simba'?KITCHEN_WORK.stove.position:PET_ROAM[4];
 const context={cooks:new Map([[owner,point]]),availableOwners:new Set([owner])};
 for(const location of PET_ROAM){
  const s=initialState(),p=s.pets[id];
  s.world.places.vlad='park';
  Object.assign(s.characters[owner],point,{pose:id==='simba'?'work':'idle'});
  Object.assign(p,{position:{...location},satiety:95,energy:95,bladder:95,bond:65,happiness:55});
  runPetRoutines(s,0,600,new Set([other]),()=>.01,undefined,new Map(),context);
  if(p.routine?.event===(id==='simba'?'watchCook':'invitePlay'))return {s,p,other,owner,context};
 }
 throw Error('No safe route to contextual event '+id);
}

for(const id of ['simba','verdell'] as const){
 test(id+' contextual event uses an actual owner route and a distinct visible gesture',()=>{
  const {s,p,other,context}=scenario(id),r=p.routine!;
  assert.equal(r.target,1);assert.equal(r.kind,'event');assert.equal(p.lastEventAt,600);
  assert.ok(r.goal);assert.deepEqual(r.route.path.at(-1)??r.route.from,r.goal);
  assert.equal(petWish(s,id).kind,'play');
  const actor=new PetActor(id);
  actor.followRoute([],'event',undefined,undefined,undefined,false,undefined,undefined,0,undefined,undefined,r.event);
  for(let i=0;i<75;i++)actor.update(1/60);
  assert.equal(actor.currentIdleGesture(),id==='simba'?'observe':'dogInvite');
  const dir=mkdtempSync(join(tmpdir(),'pet-context-101-'));
  try{const files=openServerFiles(dir);files.save(s);assert.equal(files.load().pets[id].routine?.event,r.event);}
  finally{rmSync(dir,{recursive:true,force:true});}
  const before=p.happiness;
  runPetRoutines(s,0,r.until,new Set([other]),()=>.99,undefined,new Map(),context);
  assert.equal(p.happiness,before+3);
  assert.notEqual(p.routine?.event,r.event);
 });
 test(id+' event cancels when owner no longer available, no happiness reward',()=>{
  const {s,p,other}=scenario(id),r=p.routine!;
  const before=p.happiness;runPetRoutines(s,0,r.until,new Set([other]),()=>.99,undefined,new Map(),{});
  assert.equal(p.happiness,before);assert.notEqual(p.routine?.event,r.event);
 });
 test(id+' urgent need and manual occupancy override contextual leisure',()=>{
  const {s,p,other,context}=scenario(id),r=p.routine!;
  p.satiety=5;s.petBowls[id]=3;
  runPetRoutines(s,0,r.startedAt+1,new Set([other]),()=>.99,undefined,new Map(),context);
  assert.equal(p.routine?.kind,'eat');
  const q=scenario(id);
  runPetRoutines(q.s,0,601,new Set([q.other,id]),()=>.01,undefined,new Map(),q.context);
  assert.equal(q.p.routine,undefined);
 });
}
