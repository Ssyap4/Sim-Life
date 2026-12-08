import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Actor} from '../../src/game/Actor';
import {createNeighborModel} from '../../src/game/NeighborModel';
import {GUEST_RIGS} from '../../src/game/NeighborPeople';
import {poseGuestGreeting} from '../../src/game/GuestGreetingPose128';
import {guestGreetingKind, type GuestGreetingPlan} from '../../src/shared/guestGreeting128';
import type {CloseContactId} from '../../src/shared/closeContacts125';
test('all seven actual guest rigs reach the greeting contacts without changing the resident or guest positions',async()=>{
 const loader=new GLTFLoader();
 for(const id of ['kuzya','yura','vityok','vanya','alisa','ksyusha','sonya'] as CloseContactId[]){
  const role=guestGreetingKind('vlad',id)?'vlad':'alina',kind=guestGreetingKind(role,id)!;
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));
  const rig=createNeighborModel(await loader.parseAsync(Uint8Array.from(raw).buffer,''),GUEST_RIGS[id],id);
  const separation=kind==='handshake'?.79:.46;
  const actor=new Actor(role,[0,0]);actor.root.position.set(0,0,0);actor.root.rotation.y=0;
  rig.root.position.set(0,0,separation);rig.root.rotation.y=Math.PI;
  const p:GuestGreetingPlan={kind,role,contact:id,host:{x:0,z:0},guest:{x:0,z:separation},hostYaw:0,guestYaw:Math.PI,hostRoute:{from:{x:0,z:0},path:[]},guestRoute:{from:{x:0,z:separation},path:[]}};
  actor.update(1/30);
  const host=actor.root.position.clone(),guest=rig.root.position.clone();
  for(const time of [.75,1,1.4,1.8,2.1]){
   const f=poseGuestGreeting(actor,rig,p,time)!;
   assert.ok(f.weight>.99);
   assert.ok(f.hostGap<.055,id+' host gap '+f.hostGap);
   assert.ok(f.guestGap<.055,id+' guest gap '+f.guestGap);
   assert.ok(f.leftHostGap<.055&&f.leftGuestGap<.055,id+' left hand gaps '+f.leftHostGap+' / '+f.leftGuestGap);
   if(kind==='handshake')assert.ok(f.hostPalm.distanceTo(f.guestPalm)<.07,id+' palm distance '+f.hostPalm.distanceTo(f.guestPalm));
   assert.ok(actor.root.position.equals(host));assert.ok(rig.root.position.equals(guest));
  }
  assert.equal(poseGuestGreeting(actor,rig,p,0),null);
 }
});
