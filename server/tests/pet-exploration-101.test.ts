import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {PET_ROAM,PET_IDS} from '../../src/shared/pets';
import {HOME_FLOOR,isOutdoorHomePoint} from '../../src/shared/home';
import {placeObstacles} from '../../src/shared/locations';
import {petNavigationGeometry,planPetRoute} from '../../src/game/PetNavigation';
import {pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {createPetReturnTracker,extendPetWander,petRouteDistance} from '../petExploration';
import {runPetRoutines} from '../pets';
import {catYardWeather} from '../catYard133';
import {clockAt} from '../../src/shared/life';

test('all twenty-two appended patrol destinations are physically reachable in the starter house without greenhouse',()=>{
 const s=initialState(),g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,false),HOME_FLOOR);
 assert.equal(PET_ROAM.length,37);
 for(let i=15;i<PET_ROAM.length;i++){
  const p=PET_ROAM[i];assert.ok(pointIsClear(p,g.obstacles,g.floor),'blocked '+i);
  for(const id of PET_IDS){const r=planPetRoute(s.pets[id].position,p,g);assert.ok(r,'no route '+i);const end=r.path.at(-1)??r.from;assert.ok(Math.hypot(end.x-p.x,end.z-p.z)<.035,'snapped '+i);}
 }
});

test('multi-stop circuits remain collision-free, bounded, and do not revisit the previous target',()=>{
 const s=initialState(),g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,false),HOME_FLOOR);
 for(const id of PET_IDS){
  const first=id==='verdell'?9:15,point=PET_ROAM[first],r=planPetRoute(point,point,g);assert.ok(r);
  const extended=extendPetWander(id,r,first,g,{x:20,z:10},id==='verdell'?8:16,false,()=>.4);
  assert.ok(extended.stops.length>=1);
  assert.ok(extended.stops.length<=(id==='verdell'?2:1));
  assert.equal(new Set(extended.stops).size,extended.stops.length);
  assert.ok(!extended.stops.includes(first));assert.ok(!extended.stops.includes(id==='verdell'?8:16));
  assert.ok(petRouteDistance(extended.route)<=19);assert.ok(extended.route.path.length<=60);
  let prev=extended.route.from;
  for(const p of extended.route.path){assert.ok(segmentIsClear(prev,p,g.obstacles,g.floor));prev=p;}
  assert.deepEqual(prev,extended.goal);
  assert.ok(extended.stops.every(i=>isOutdoorHomePoint(PET_ROAM[i])===isOutdoorHomePoint(point)));
 }
});

test('return tracker records genuine transition, expires, and never invents login greetings',()=>{
 const s=initialState(),track=createPetReturnTracker(s.world.places);
 assert.equal(track(s.world.places,500).size,0);
 s.world.places.alina='district';assert.equal(track(s.world.places,510).size,0);
 s.world.places.alina='home';assert.equal(track(s.world.places,520).get('alina'),520);
 assert.equal(track(s.world.places,550).get('alina'),520);
 assert.equal(track(s.world.places,596).size,0);
 s.world.places.alina='district';track(s.world.places,600);
 s.world.places.alina='home';assert.equal(track(s.world.places,601).get('alina'),601);
 assert.equal(track(s.world.places,1).size,0);
});

for(const id of PET_IDS)test(id+' greets returning resident only once, without overriding hunger or sleep',()=>{
 const s=initialState(),p=s.pets[id],other=id==='verdell'?'simba':'verdell';
 s.world.places.vlad='district';
 Object.assign(s.characters.alina,PET_ROAM[4],{pose:'idle'});
 Object.assign(p,{position:{...PET_ROAM[2]},satiety:95,energy:95,bladder:95,happiness:55,bond:65});
 const ctx={returns:new Map([['alina' as const,600]]),availableOwners:new Set(['alina' as const])};
 runPetRoutines(s,0,601,new Set([other]),()=>.99,undefined,new Map(),ctx);
 const r=p.routine!;assert.equal(r.event,id==='verdell'?'welcome':'blink');assert.equal(r.target,1);
 assert.equal(p.lastEventAt,601);
 runPetRoutines(s,0,r.until,new Set([other]),()=>.99,undefined,new Map(),ctx);
 assert.notEqual(p.routine?.event,r.event);
 p.satiety=5;s.petBowls[id]=3;delete p.routine;p.lastEventAt=0;
 runPetRoutines(s,0,610,new Set([other]),()=>.99,undefined,new Map(),ctx);
 assert.equal(s.pets[id].routine?.kind,'eat');
});

test('a completed visit to a new home/yard destination pauses to explore instead of immediately walking away',()=>{
 for(const id of PET_IDS){
  const s=initialState(),p=s.pets[id],other=id==='verdell'?'simba':'verdell',index=id==='verdell'?24:15,point=PET_ROAM[index];
  Object.assign(p,{position:{...point},satiety:95,energy:95,bladder:95,bond:65,happiness:55,routine:{kind:'wander',target:index,startedAt:590,until:600,route:{from:{...point},path:[]},goal:{...point}}});
  runPetRoutines(s,0,600,new Set([other]),()=>.01,undefined,new Map(),{availableOwners:new Set()});
  assert.equal(p.routine?.event,id==='verdell'?'yardSniff':'houseSurvey');
  assert.deepEqual(p.routine?.route.path,[]);assert.deepEqual(p.routine?.goal,point);
 }
});

test('one pet approaches its real resting companion without replacing their sleep',()=>{
 const s=initialState(),dog=s.pets.verdell,cat=s.pets.simba;
 let now=600;for(;now<1440*400;now+=360){s.clock=clockAt(now);if(catYardWeather(s,'sleep'))break;}
 const a=PET_ROAM[9],b=PET_ROAM[10];
 Object.assign(dog,{position:{...a},satiety:95,energy:95,bladder:95,bond:65,happiness:60});
 Object.assign(cat,{position:{...b},satiety:95,energy:50,bladder:95,bond:65,happiness:60,routine:{kind:'sleep',target:0,startedAt:now-10,until:now+30,route:{from:{...b},path:[]},goal:{...b}}});
 const sleep=structuredClone(cat.routine),ctx={availableOwners:new Set<import('../../src/shared/protocol').CharacterId>()};
 runPetRoutines(s,0,now,new Set(),()=>.01,undefined,new Map(),ctx);
 assert.equal(dog.routine?.event,'visitFriend');assert.deepEqual(cat.routine,sleep);
 const goal=dog.routine!.goal!;assert.ok(Math.hypot(goal.x-b.x,goal.z-b.z)>.62&&Math.hypot(goal.x-b.x,goal.z-b.z)<2.1);
 const until=dog.routine!.until,before=dog.happiness;
 runPetRoutines(s,0,until,new Set(['simba']),()=>.99,undefined,new Map(),ctx);
 assert.equal(dog.happiness,before);assert.notEqual(dog.routine?.event,'visitFriend');
});
