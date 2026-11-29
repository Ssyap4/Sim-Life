import test from 'node:test';
import assert from 'node:assert/strict';
import {HOUSE_ENTRY} from '../../src/shared/home';
import {placeObstacles,floorFor} from '../../src/shared/locations';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {doorwayRefuge,inEntryZone} from '../../src/game/DoorwayTraffic';
import {segmentIsClear} from '../../src/game/navigation';
import {newWalkStall,walkStalled,recoveryDestinationClear} from '../../src/game/WalkRecovery';
import {Actor} from '../../src/game/Actor';
import {PET_ROAM} from '../../src/shared/pets';
import {Vector3} from 'three';

test('pet roaming stops never reserve the entrance bottleneck',()=>{
 assert.ok(PET_ROAM.every(p=>!inEntryZone(p,1.1)));
});
test('front entrance: actual house geometry offers a safe pet refuge on both sides',()=>{
 const g=petNavigationGeometry(placeObstacles('home'),floorFor('home'));
 for(const side of [-1,1]){
  const pet={x:HOUSE_ENTRY.x,z:HOUSE_ENTRY.z+side*.12};
  const walker={x:HOUSE_ENTRY.x,z:HOUSE_ENTRY.z-side*.8};
  const path=doorwayRefuge(pet,[walker],g.obstacles,g.floor);
  assert.ok(path,'no refuge on side '+side);
  assert.ok(!inEntryZone(path.at(-1)!,1.4));
  let prev=pet;
  for(const p of path){assert.ok(segmentIsClear(prev,p,g.obstacles,g.floor));prev=p;}
  assert.ok(Math.hypot(prev.x-walker.x,prev.z-walker.z)>=1.05);
 }
});
test('six-second recovery only follows a real stall, not slow progress or a new waypoint',()=>{
 const s=newWalkStall(),target={x:3,z:0};
 assert.equal(walkStalled(s,{x:0,z:0},target,.1),false);
 for(let i=0;i<50;i++)assert.equal(walkStalled(s,{x:i*.02,z:0},target,.1),false);
 const blocked=newWalkStall();walkStalled(blocked,{x:1.04,z:0},target,0);
 for(let i=0;i<59;i++)assert.equal(walkStalled(blocked,{x:1.04,z:0},target,.1),false);
 assert.ok(walkStalled(blocked,{x:1.04,z:0},target,.2));
 assert.equal(walkStalled(s,{x:1,z:0},{x:4,z:0},.2),false);
});
test('fallback refuses occupied or obstructed destination and fires only the current route callback',()=>{
 const floor={minX:-5,maxX:5,minZ:-5,maxZ:5},goal={x:2,z:0};
 assert.equal(recoveryDestinationClear(goal,[],floor,[{position:{x:2.1,z:0},clearance:.68}]),false);
 assert.equal(recoveryDestinationClear(goal,[{minX:1.8,maxX:2.2,minZ:-1,maxZ:1}],floor,[]),false);
 assert.equal(recoveryDestinationClear(goal,[],floor,[]),true);
 const actor=new Actor('vlad',[0,0]);let arrived=0;
 actor.walkPath([new Vector3(1,0,0),new Vector3(2,0,0)],()=>arrived++);
 assert.equal(actor.recoverWalk(),true);assert.equal(arrived,1);
 assert.equal(actor.root.position.x,2);assert.equal(actor.isWalking(),false);
 assert.equal(actor.recoverWalk(),false);assert.equal(arrived,1);
});
