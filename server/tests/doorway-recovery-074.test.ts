import test from 'node:test';
import assert from 'node:assert/strict';
import {HOUSE_ENTRY,HOME_DOORS} from '../../src/shared/home';
import {placeObstacles,floorFor} from '../../src/shared/locations';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {doorwayRefuge,inEntryZone,isPassageStep} from '../../src/game/DoorwayTraffic';
import {residentTraffic,smoothResidentTrafficStep,resetResidentTraffic} from '../../src/game/ResidentFlow';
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


test('front and room doors permit overlap but never crossing solid walls',()=>{
 const obstacles=placeObstacles('home'),floor=floorFor('home');
 const a={x:HOUSE_ENTRY.x,z:HOUSE_ENTRY.z-.2},b={x:HOUSE_ENTRY.x,z:HOUSE_ENTRY.z+.2};
 assert.ok(isPassageStep(a,b,obstacles,floor));
 assert.equal(isPassageStep({x:HOUSE_ENTRY.x-2,z:a.z-.4},{x:HOUSE_ENTRY.x-2,z:b.z+.4},obstacles,floor),false);
 const door=HOME_DOORS.bedroom;
 assert.ok(isPassageStep({x:door.x-.2,z:door.z},{x:door.x+.2,z:door.z},obstacles,floor));
});
test('narrow furniture aisle allows passage, open space retains collisions',()=>{
 const floor={minX:-10,maxX:10,minZ:-10,maxZ:10},a={x:0,z:0},b={x:0,z:.2};
 const sides=[{minX:-2,maxX:-.6,minZ:-3,maxZ:3},{minX:.6,maxX:2,minZ:-3,maxZ:3}];
 assert.equal(isPassageStep(a,b,[],floor),false);
 assert.equal(isPassageStep(a,b,sides,floor),true);
 assert.equal(isPassageStep(a,{x:1,z:0},sides,floor),false);
});
test('two opposing residents cross the actual front entrance occupied by a pet',()=>{
 const obstacles=placeObstacles('home'),floor=floorFor('home');
 const x=HOUSE_ENTRY.x,z=HOUSE_ENTRY.z;
 const v=new Actor('vlad',[x,z-1.25]),a=new Actor('alina',[x,z+1.25]);
 const pet={x,z},flow=[residentTraffic(),residentTraffic()];let arrived=0;
 v.walkPath([new Vector3(x,0,z+1.25)],()=>arrived++);
 a.walkPath([new Vector3(x,0,z-1.25)],()=>arrived++);
 for(let i=0;i<360&&arrived<2;i++)for(const [actor,other,index] of [[v,a,0],[a,v,1]] as const){
  actor.update(1/60,(from,target)=>{
   if(isPassageStep(from,target,obstacles,floor)){resetResidentTraffic(flow[index]);return target;}
   return smoothResidentTrafficStep(from,target,[{position:other.root.position,clearance:.82,person:true,moving:other.isWalking()},{position:pet,clearance:.68}],obstacles,floor,flow[index],1/60);
  });
  assert.ok(segmentIsClear(actor.root.position,actor.root.position,obstacles,floor));
 }
 assert.equal(arrived,2);
});
