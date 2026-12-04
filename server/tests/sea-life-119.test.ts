import * as THREE from 'three';
import {Actor} from '../../src/game/Actor';
import {seaMotion} from '../../src/shared/seaMotion';
import test from 'node:test';
import assert from 'node:assert/strict';
import {SEA_GUEST_STOPS,SEA_PET_STOPS,seaGuestPoint,seaPetStop,sandCastleStage} from '../../src/shared/seaLife';
import {SEA_PLACE,SEA_PETS} from '../../src/shared/seaBreeze';
import {floorFor,placeObstacles} from '../../src/shared/locations';
import {findRoute,nearestClearPoint,segmentIsClear} from '../../src/game/navigation';
import {seaShore} from '../../src/shared/seaMotion';
const floor=floorFor(SEA_PLACE),blocks=placeObstacles(SEA_PLACE);
test('all pet resort goals stay on dry accessible ground and include rest',()=>{
 for(const id of ['verdell','simba'] as const){
  const stops=SEA_PET_STOPS[id];assert.equal(stops.length,6);assert.ok(stops.some(s=>s.bed&&s.kind==='sleep'));
  const start=nearestClearPoint(SEA_PETS[id].bed,blocks,floor)!;assert.ok(start);
  for(const s of stops){
   assert.ok(s.z>seaShore(s.x)+.4);
   const p=nearestClearPoint(s,blocks,floor)!;assert.ok(p);
   assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<1.2,JSON.stringify(s));
   assert.ok(findRoute(start,p,blocks,floor),JSON.stringify(s));
  }
  assert.equal(new Set(Array.from({length:6},(_,i)=>seaPetStop(id,i*18))).size,6);
 }
});
test('guest paths are dry, obstacle-free and include distinct pauses and gait',()=>{
 for(const [index,route] of SEA_GUEST_STOPS.entries()){
  for(const [i,p] of route.entries()){
   const q=route[(i+1)%route.length];assert.ok(segmentIsClear(p,q,blocks,floor),JSON.stringify([index,p,q]));
  }
  const modes=new Set<string>();
  for(let i=0;i<1200;i++){
   const p=seaGuestPoint(index,i*.1);assert.ok(p.z>seaShore(p.x)+.4);modes.add(p.motion);
   assert.ok(Number.isFinite(p.yaw)&&p.gait>=0&&p.gait<=1);
  }
  assert.ok(modes.has('walk')&&modes.size>=3);
 }
});

test('sandcastle develops in three stages and completed variant matches saved result',()=>{for(let seed=0;seed<100;seed++){assert.equal(sandCastleStage(undefined,seed,.1).stage,0);assert.equal(sandCastleStage(undefined,seed,.3).stage,1);assert.equal(sandCastleStage(undefined,seed,.6).stage,2);assert.deepEqual(sandCastleStage(undefined,seed,1),sandCastleStage(seed%3+1));}});

test('beach guest route leaves sandcastle players room',()=>{for(let i=0;i<1200;i++){const p=seaGuestPoint(0,i*.1);assert.ok(Math.hypot(p.x+5.3,p.z-5.05)>2.5);}});

test('sandcastle crouch plants the feet for both residents without moving the navigation root',()=>{for(const role of ['vlad','alina'] as const){const a=new Actor(role,[0,0]);const f=seaMotion('seaCastle',role,.8,5,75,true)!;a.updateWaterAnchor(new THREE.Vector3(f.x,f.y,f.z),f.yaw,false);const before=a.root.position.clone();a.poseSea(f,5);a.root.updateMatrixWorld(true);const soles=['leftAnkle','rightAnkle'].map(n=>a.root.getObjectByName(n)!.localToWorld(new THREE.Vector3(0,-.045,.055)).y);assert.ok(Math.abs(Math.min(...soles)-before.y)<.015);assert.ok(a.root.position.equals(before));}});
