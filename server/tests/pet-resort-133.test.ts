import test from 'node:test';
import assert from 'node:assert/strict';
import {PET_IDS} from '../../src/shared/pets';
import {RESORT_PET_LEISURE,SNOW_PET_GESTURES,keepPetLeisure,outdoorDogCue,OUTDOOR_DOG_CUES} from '../../src/game/ResortPetLeisure133';
import {SEA_PET_STOPS} from '../../src/shared/seaLife';
import {SNOW_PET_IDLE,SNOW_PETS} from '../../src/shared/snowValley';
import {RESORT_PET_ANCHORS} from '../../src/shared/resort';
import {PET_PERFORMANCES} from '../../src/game/PetPerformance';
import {floorFor,placeObstacles} from '../../src/shared/locations';
import {findRoute,nearestClearPoint,segmentIsClear} from '../../src/game/navigation';
test('leisure survives a clock boundary until arrival and a real pause; care takes priority',()=>{
 for(const prefix of ['home:','rest:','wander:']){
  assert.ok(keepPetLeisure(prefix+'1',prefix+'2',true,0,false,prefix));
  assert.ok(keepPetLeisure(prefix+'1',prefix+'2',false,2,false,prefix));
  assert.ok(keepPetLeisure(prefix+'1',prefix+'2',false,5,true,prefix));
  assert.equal(keepPetLeisure(prefix+'1',prefix+'2',false,4,false,prefix),false);
  assert.equal(keepPetLeisure(prefix+'1','eat',true,0,false,prefix),false);
  assert.equal(keepPetLeisure('sleep',prefix+'2',true,0,false,prefix),false);
 }
});
test('all resort cues are real supported species gestures and all destinations have a route',()=>{
 for(const id of PET_IDS){
  const valid=PET_PERFORMANCES[id] as readonly string[];
  for(const stop of SEA_PET_STOPS[id])if(stop.gesture)assert.ok(valid.includes(stop.gesture),stop.gesture);
  assert.equal(SNOW_PET_GESTURES[id].length,SNOW_PET_IDLE[id].length);
  for(const cue of SNOW_PET_GESTURES[id])assert.ok(valid.includes(cue),cue);
  const snowBlocks=placeObstacles('snow-valley'),snowFloor=floorFor('snow-valley');
  let winterStart=nearestClearPoint(SNOW_PETS[id].bed,snowBlocks,snowFloor)!;
  assert.ok(winterStart);
  for(const point of SNOW_PET_IDLE[id]){
   const goal=nearestClearPoint(point,snowBlocks,snowFloor);
   assert.ok(goal);
   assert.ok(findRoute(winterStart,goal,snowBlocks,snowFloor),JSON.stringify({id,point}));
   winterStart=goal;
  }
  const blocks=placeObstacles('resort').filter(b=>!(b.minX< -13&&b.maxX> -13&&b.minZ< -5&&b.maxZ> -5)),floor=floorFor('resort');
  let start=nearestClearPoint(RESORT_PET_ANCHORS[id].bed,blocks,floor)!;
  for(const stop of RESORT_PET_LEISURE[id]){
   if(stop.gesture)assert.ok(valid.includes(stop.gesture),stop.gesture);
   const p=nearestClearPoint(stop.point,blocks,floor)!;
   assert.ok(p&&Math.hypot(p.x-stop.point.x,p.z-stop.point.z)<1.2);
   for(const anchor of Object.values(RESORT_PET_ANCHORS).flatMap(a=>Object.values(a)))
    assert.ok(Math.hypot(p.x-anchor.x,p.z-anchor.z)>=1.0,JSON.stringify({id,stop,anchor,p}));
   const path=findRoute(start,p,blocks,floor);assert.ok(path);
   for(const [i,q] of path.entries())assert.ok(segmentIsClear(i?path[i-1]:start,q,blocks,floor));
   start=p;
  }
  assert.ok(RESORT_PET_LEISURE[id].some(s=>s.groundRest));
 }
 assert.ok(SEA_PET_STOPS.simba.some(s=>s.groundRest));
});
test('outdoor dog leisure is bounded by owner and a clear ground envelope',()=>{
 const floor={minX:-5,maxX:5,minZ:-5,maxZ:5},point={x:0,z:0};
 for(const place of ['park','lake'] as const)for(let t=0;t<77;t+=11){
  assert.ok(OUTDOOR_DOG_CUES.includes(outdoorDogCue(place,t,false,1,false,point,[],floor)!));
  assert.equal(outdoorDogCue(place,t,true,1,false,point,[],floor),undefined);
  assert.equal(outdoorDogCue(place,t,false,3,false,point,[],floor),undefined);
  assert.equal(outdoorDogCue(place,t,false,1,true,point,[],floor),undefined);
  assert.equal(outdoorDogCue(place,t,false,1,false,point,[{minX:.45,maxX:.9,minZ:-.2,maxZ:.2}],floor),undefined);
 }
});
