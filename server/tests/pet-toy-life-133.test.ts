import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {homeToysFor,homeToyApproach} from '../../src/shared/pets';
import {toysFor} from '../../src/shared/petToys';
import {isOutdoorHomePoint,HOME_FLOOR} from '../../src/shared/home';
import {weatherAt} from '../../src/shared/weather';
import {placeObstacles} from '../../src/shared/locations';
import {pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {petNavigationGeometry,planPetRoute} from '../../src/game/PetNavigation';
import {chooseAutonomousToy,autonomousToyWeather} from '../petToyChoice133';
import {catYardSpotClear} from '../catYard133';
import {PetActor} from '../../src/game/PetActor';
import {toyPhrase} from '../../src/game/PetToyMotion';
import {runPetRoutines} from '../pets';

test('new lawn toys append to saved indices, need purchase and are reachable with greenhouse or without',()=>{
 for(const installed of [false,true]){
  const s=initialState();s.garden!.installed=installed;
  const toys=homeToysFor('simba'),old=toysFor('simba');
  assert.deepEqual(toys.slice(0,old.length),old);
  const g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,installed),HOME_FLOOR);
  for(const i of [old.length+1,old.length+2]){
   const toy=toys[i],goal=homeToyApproach('simba',i);
   assert.ok(isOutdoorHomePoint(toy));assert.ok(pointIsClear(toy,g.obstacles,g.floor));
   assert.ok(segmentIsClear(goal,toy,g.obstacles,g.floor));
   assert.ok(planPetRoute(s.pets.simba.position,goal,g));
  }
  assert.equal(chooseAutonomousToy(s,'simba',600,()=>.1,true),undefined);
 }
});
test('a live cat favors nearby owned outdoor toy, avoids rain and does not rest on it',()=>{
 const s=initialState(),p=s.pets.simba,toys=homeToysFor('simba'),index=toys.length-1,goal=homeToyApproach('simba',index);
 let now=600;for(;now<1440*400;now+=360){s.clock=clockAt(now);if(autonomousToyWeather(s,index,'simba')&&weatherAt(s.clock).temp>=10)break;}
 p.ownedToys=['cat-spring'];p.position=goal;
 assert.equal(chooseAutonomousToy(s,'simba',now,()=>.1,true)?.index,index);
 assert.equal(catYardSpotClear(s,toys[index],now,'roll'),false);
 for(let m=600;m<1440*400;m+=360){s.clock=clockAt(m);if(!autonomousToyWeather(s,index,'simba'))break;}
 assert.equal(autonomousToyWeather(s,index,'simba'),false);
 assert.notEqual(chooseAutonomousToy(s,'simba',now,()=>.1,true)?.index,index);
});
test('rain invalidates active lawn toy and does not teach a preference',()=>{
 const s=initialState(),p=s.pets.simba,index=homeToysFor('simba').length-1,goal=homeToyApproach('simba',index);
 for(let m=600;m<1440*400;m+=360){s.clock=clockAt(m);if(!autonomousToyWeather(s,index,'simba'))break;}
 Object.assign(p,{position:goal,ownedToys:['cat-spring'],satiety:95,energy:90,bladder:95,happiness:50,routine:{kind:'toy',target:index,startedAt:590,until:600,goal,route:{from:goal,path:[]}}});
 runPetRoutines(s,0,600,new Set(['verdell']),()=>.99,undefined,new Map(),{availableOwners:new Set()});
 assert.equal(p.happiness,50);assert.equal(p.toyPreferences,undefined);
});
test('ball center stays at constant floor height during rotation and pause',()=>{
 const s=initialState(),dog=new PetActor('verdell'),i=homeToysFor('verdell').findIndex(t=>t.kind==='ball'),goal=homeToyApproach('verdell',i),g=petNavigationGeometry(placeObstacles('home',s.furnishing),HOME_FLOOR);
 dog.setHomeToyAvailability(g.obstacles,g.floor,[]);dog.root.position.set(goal.x,0,goal.z);
 dog.followRoute([],'toy',0,undefined,undefined,false,undefined,undefined,0,i);
 const prop=dog.homeToys.children[i];
 for(let f=0;f<60*19;f++){dog.update(1/60);assert.ok(Math.abs(prop.localToWorld(new THREE.Vector3(0,.095,0)).y-.110)<.001);}
 assert.equal(toyPhrase(11,'ball',true).activity,0);assert.ok(toyPhrase(11,'ball',true).inspect>.9);
 assert.equal(toyPhrase(11,'ball',false).inspect,0);
});