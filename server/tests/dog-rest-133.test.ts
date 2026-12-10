import test from 'node:test';
import assert from 'node:assert/strict';
import {PetActor} from '../../src/game/PetActor';
import {dogGroundRoll,dogRollSupport,dogGroundRest} from '../../src/game/PetMotion';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {newPetPerformance,samplePetPerformance} from '../../src/game/PetPerformance';

test('floor sleep varies by authoritative seed, with calm phases and no changes to navigation',()=>{
 for(const seed of [0,1,2,3]){
  const dog=new PetActor('verdell'),root=dog.root.position.clone();
  dog.followRoute([],'sleep',undefined,undefined,undefined,false,undefined,undefined,seed);
  for(let i=0;i<60*15;i++)dog.update(1/60);
  const a=dog.root.children[0].rotation.z;
  if(seed%3===0)assert.ok(Math.abs(a)<.1);else assert.ok(Math.abs(a)>1.1&&Math.sign(a)===(seed%2===0?1:-1));
  assert.ok(dog.root.position.equals(root));
  dog.followRoute([],'eat');for(let i=0;i<60;i++)dog.update(1/60);
  assert.ok(Math.abs(dog.root.children[0].rotation.z)<.2);
 }
 assert.equal(dogGroundRest(4,1,false).angle,0);
 assert.ok(dogGroundRest(10,0,false).stretch>.8);
 assert.ok(dogGroundRest(14,0,false).watch>.9);
});
test('roll has neutral boundaries, anatomically supported midpoint and resets on cancellation',()=>{
 for(const park of [false,true]){
  const duration=park?6:9;
  assert.equal(dogGroundRoll(0,park).weight,0);
  assert.equal(dogGroundRoll(duration,park).weight,0);
  assert.ok(dogGroundRoll(2.5,park).angle>3);
  assert.ok(dogRollSupport(Math.PI)>.82);
  const dog=new PetActor('verdell'),root=dog.root.position.clone();
  if(park)dog.parkRoll();else dog.followRoute([],'event',undefined,undefined,undefined,false,undefined,undefined,0,undefined,undefined,'yardRoll');
  for(let i=0;i<60*3;i++)dog.update(1/60);
  assert.ok(Math.abs(dog.root.children[0].rotation.z)>2.8);
  assert.ok(dog.root.children[0].position.y>.75);assert.ok(dog.root.position.equals(root));
 }
});
test('new owner welcome phrases differ by species and keep all transforms finite',()=>{
 assert.equal(petEventGesture('verdell','welcome',0),'dogHappyDance');
 assert.equal(petEventGesture('verdell','welcome',4),'dogOwnerPaw');
 assert.equal(petEventGesture('simba','blink',0),'catOwnerRub');
 for(const [id,g] of [['verdell','dogHappyDance'],['verdell','dogOwnerPaw'],['simba','catOwnerRub']] as const){
  const p=newPetPerformance();let active=false;
  for(let t=0;t<3.4;t+=.05){
   samplePetPerformance(p,id,g,t,1);
   const v=Object.values(p).flat();assert.ok(v.every(Number.isFinite));active||=v.some(x=>Math.abs(x)>.05);
  }
  assert.ok(active);
 }
});