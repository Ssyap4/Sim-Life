import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HOME_PERGOLA} from '../../src/shared/home';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestDiceScore,guestDiceRolling,validGuestVisits,guestLikesDice,guestSeat} from '../../src/shared/guestVisits125';
import {createGuestDiceArt,poseGuestDiceArt} from '../../src/game/GuestDiceArt';
import type {CloseContactId} from '../../src/shared/closeContacts125';

function arrived(id:CloseContactId='yura'){
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'vlad',{type:'guest_invite',contact:id});assert.ok(r.ok);
 const a=r.state,v=a.guestVisits!.items[0];a.clock=clockAt(v.arriveAt+2);advanceGuestVisits(a,['vlad']);a.characters.vlad.fun=35;a.characters.vlad.social=35;return a;
}
function start(s:ReturnType<typeof initialState>,id:CloseContactId='yura'){
 const r=applyGuestVisit(s,'vlad',{type:'guest_dice_start',contact:id},true);assert.ok(r.ok,r.ok?'':r.reason);return r.state;
}
test('real guest preferences and confirmed host seating gate dice sessions',()=>{
 const s=arrived();
 assert.ok(guestLikesDice('yura'));assert.ok(guestLikesDice('alisa'));assert.equal(guestLikesDice('alinaMom'),false);
 assert.equal(applyGuestVisit(s,'vlad',{type:'guest_dice_start',contact:'yura'},false).ok,false);
 assert.equal(applyGuestVisit(arrived('alinaMom'),'vlad',{type:'guest_dice_start',contact:'alinaMom'},true).ok,false);
 const a=start(s);assert.ok(validGuestVisits(a.guestVisits));assert.equal(a.money,s.money);
 assert.equal(applyGuestVisit(a,'vlad',{type:'guest_move',contact:'yura',station:'yardTable'},true).ok,false);
});
test('three server-owned rounds, correct actor, no duplicate clicks, reward only on completion',()=>{
 let s=start(arrived());const money=s.money;
 for(let i=0;i<3;i++){
  const c={type:'guest_dice_roll',contact:'yura',round:i};
  assert.equal(applyGuestVisit(s,'alina',c,true).ok,false);
  assert.equal(applyGuestVisit(s,'vlad',{...c,round:i+1},true).ok,false);
  const r=applyGuestVisit(s,'vlad',c,true);assert.ok(r.ok);s=r.state;const v=s.guestVisits!.items[0],g=v.dice!,last=g.rounds.at(-1)!;
  assert.ok(guestDiceRolling(v,gameMinutes(s.clock)));assert.equal(applyGuestVisit(s,'vlad',c,true).ok,false);
  assert.equal(applyGuestVisit(s,'vlad',{...c,round:i+1},true).ok,false);
  assert.ok([last.player,last.guest].every(n=>n>=1&&n<=6));assert.ok(validGuestVisits(s.guestVisits));
  assert.equal(s.characters.vlad.fun,35);
  s.clock=clockAt(last.until);advanceGuestVisits(s,['vlad']);
 }
 const v=s.guestVisits!.items[0];assert.equal(v.dice!.status,'done');assert.equal(s.characters.vlad.fun,43);assert.equal(s.characters.vlad.social,40);assert.equal(s.money,money);
 assert.ok(guestDiceScore(v.dice!).player+guestDiceScore(v.dice!).guest<=3);
 advanceGuestVisits(s,['vlad']);assert.equal(s.characters.vlad.fun,43);assert.ok(validGuestVisits(s.guestVisits));
 assert.equal(applyGuestVisit(s,'vlad',{type:'guest_dice_start',contact:'yura'},true).ok,false);
});
test('cancel, leaving home and stale sessions grant no reward',()=>{
 const a=start(arrived()),r=applyGuestVisit(a,'vlad',{type:'guest_dice_cancel',contact:'yura'},true);assert.ok(r.ok);assert.equal(r.state.guestVisits!.items[0].dice!.status,'cancelled');assert.equal(r.state.characters.vlad.fun,35);
 const s=start(arrived());s.world.places.vlad='park';advanceGuestVisits(s,['vlad']);assert.equal(s.guestVisits!.items[0]?.dice?.status,'cancelled');assert.equal(s.characters.vlad.fun,35);
 const b=start(arrived());b.clock=clockAt(b.guestVisits!.items[0].dice!.expiresAt);advanceGuestVisits(b,['vlad']);assert.equal(b.guestVisits!.items[0].dice!.status,'cancelled');assert.ok(validGuestVisits(b.guestVisits));
});
test('six-sided geometry lands with the exact result face up and both cubes on real tables',()=>{
 const art=createGuestDiceArt(),normals=[[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]];
 for(const station of ['pergola','yardTable'] as const)for(const slot of [0,1] as const)for(let value=1;value<=6;value++){
  poseGuestDiceArt(art,{player:value,guest:7-value,startAt:600,until:603},603,slot,station);
  for(const [d,n] of [[art.player,value],[art.guest,7-value]] as const){
   assert.ok(new THREE.Vector3(...normals[n-1] as [number,number,number]).applyQuaternion(d.quaternion).distanceTo(new THREE.Vector3(0,1,0))<.00001);
   assert.ok(Math.abs(d.position.y- .061-(station==='pergola'?.5225:.86))<.00001);
   const seat=guestSeat(slot,station);assert.ok(Math.abs(seat.position.x+d.position.x-(station==='pergola'?HOME_PERGOLA.x:-3.38))<1.2);
  }
 }
});
