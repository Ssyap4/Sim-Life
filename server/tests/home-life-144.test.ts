import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {HOME_PERGOLA, HOME_PERGOLA_ENTRY, HOME_PERGOLA_SEATS, HOME_FLOOR, HOME_YARD, HOUSE} from '../../src/shared/home';
import {HOME_GATE_INSIDE} from '../../src/shared/district';
import {CAR_APPROACH, MINI_APPROACH, placeObstacles} from '../../src/shared/locations';
import {planWalk, pointIsClear, segmentIsClear} from '../../src/game/navigation';
import {applyGuestVisit, guestMeetingPoint, validGuestVisits} from '../../src/shared/guestVisits125';

test('front pergola is outside both parking bays and house, with open access',()=>{
 const p=HOME_PERGOLA;
 assert.ok(p.z-p.depth/2>HOUSE.maxZ);
 assert.ok(p.x+p.width/2<HOME_YARD.parking.x-1.42);
 for(const installed of [false,true]){
  const s=initialState();s.garden!.installed=installed;
  const obs=placeObstacles('home',s.furnishing,undefined,installed);
  for(const point of [HOME_PERGOLA_ENTRY,CAR_APPROACH,MINI_APPROACH,...HOME_PERGOLA_SEATS.map(x=>x.approach)]){
   assert.ok(pointIsClear(point,obs,HOME_FLOOR),JSON.stringify(point));
   const r=planWalk(HOME_GATE_INSIDE,point,obs,HOME_FLOOR);
   assert.ok(r);assert.deepEqual(r.path.at(-1),point);
  }
  s.clock.minute=600;
  let state=s;
  for(const contact of ['kuzya','alisa']){
   const result=applyGuestVisit(state,'vlad',{type:'guest_invite',contact});
   assert.ok(result.ok,result.ok?'':result.reason);state=result.state;
  }
  assert.ok(validGuestVisits(state.guestVisits));
  for(const visit of state.guestVisits!.items){
   assert.deepEqual(visit.route.path.at(-1),guestMeetingPoint(visit.slot));
   let prev=visit.route.from;
   for(const p of visit.route.path){
    assert.ok(segmentIsClear(prev,p,obs,HOME_FLOOR));
    assert.ok(prev.z>HOUSE.maxZ&&p.z>HOUSE.maxZ);
    prev=p;
   }
  }
 }
});

import {migrateLegacyPergolaVisits,guestPose} from '../../src/shared/guestVisits125';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {tableSpread144} from '../../src/shared/tableSpread144';
import {diningSurface} from '../../src/shared/diningSurface';
import {addReadyFood} from '../../src/shared/readyFood';

test('legacy seated and expected guests survive disk migration without spending or reward duplication',()=>{
 const s=initialState();s.clock.minute=600;s.money=73123;
 let state=s;
 for(const contact of ['kuzya','alisa']){
  const result=applyGuestVisit(state,'vlad',{type:'guest_invite',contact});
  assert.ok(result.ok);state=result.state;
 }
 const [a,b]=state.guestVisits!.items;
 for(const v of [a,b])v.route={from:HOME_GATE_INSIDE,path:[{x:19.1,z:8.25},{x:19.1,z:-10.25},{x:v.slot===0?-1.86:1.86,z:-10.71}]};
 a.phase='visiting';a.arriveAt=a.startAt+20;a.endAt=a.arriveAt+90;
 b.startAt=a.arriveAt+15;b.arriveAt=b.startAt+20;b.endAt=b.arriveAt+90;
 state.clock=clockAt(a.arriveAt+2);
 assert.ok(validGuestVisits(state.guestVisits,true));
 assert.equal(validGuestVisits(state.guestVisits),false);
 const before=structuredClone(state);
 const dir=mkdtempSync(join(tmpdir(),'pergola-144-'));
 try{
  const path=join(dir,'household.json');writeFileSync(path,JSON.stringify(state));
  const files=openServerFiles(dir),loaded=files.load();
  assert.ok(validGuestVisits(loaded.guestVisits));
  assert.equal(loaded.money,before.money);assert.deepEqual(loaded.pantry,before.pantry);
  assert.deepEqual(loaded.closeContacts,before.closeContacts);
  assert.equal(loaded.guestVisits!.items.length,2);
  assert.equal(loaded.guestVisits!.items[0].phase,'visiting');
  assert.equal(loaded.guestVisits!.items[1].phase,'expected');
  assert.deepEqual(loaded.guestVisits!.items[0].route.path.at(-1),guestMeetingPoint(a.slot));
  assert.deepEqual(loaded.guestVisits!.items[1].route.path.at(-1),guestMeetingPoint(b.slot));
  assert.equal(JSON.parse(readFileSync(join(dir,'household.pre-pergola-144.json'),'utf8')).money,73123);
  assert.deepEqual(files.load().guestVisits,loaded.guestVisits);
  assert.equal(migrateLegacyPergolaVisits(loaded),false);
  const p=guestPose(loaded.guestVisits!.items[0],gameMinutes(loaded.clock));
  assert.ok(p&&p.z>HOUSE.maxZ);
  const departed=applyGuestVisit(loaded,'vlad',{type:'guest_depart',contact:a.contact});
  assert.ok(departed.ok);assert.ok(validGuestVisits(departed.state.guestVisits));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('table spread reflects distinct real unexpired dishes and does not invent food',()=>{
 const s=initialState();const at=gameMinutes(s.clock);
 addReadyFood(s,'meal','omelette',2,'table');addReadyFood(s,'meal','toast',1,'table');
 addReadyFood(s,'meal','omelette',1,'table');addReadyFood(s,'meal','salad',1,'fridge');
 addReadyFood(s,'meal','blackTeaCup',1,'table',at-200);
 const snapshot=structuredClone(s.readyFood),top=diningSurface(s),spread=tableSpread144(s,top);
 assert.equal(spread.length,2);assert.deepEqual(spread.map(x=>[x.item,x.portions]),[['omelette',3],['toast',1]]);
 assert.ok(Math.abs(spread[0].z-spread[1].z)>.3);
 assert.deepEqual(s.readyFood,snapshot);
 s.furnishing.soldFixtures=['table'];assert.equal(tableSpread144(s,diningSurface(s)).length,1);
});

import * as THREE from 'three';
import {ceramicPlate} from '../../src/game/MealArt';
import {buildHomeTableSettings144,HOME_PLACE_SETTINGS144} from '../../src/game/HomeTableSettings144';
import {homeRelaxationFrame144} from '../../src/game/HomeRelaxation144';
import {DINING_TOP,HOME_PLACEMENTS} from '../../src/shared/home';

test('ceramic has a real upward facing surface, and four settings fit the tabletop',()=>{
 const plate=ceramicPlate();plate.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(new THREE.Vector3(.08,.2,0),new THREE.Vector3(0,-1,0));
 assert.ok(ray.intersectObject(plate).length,'plate visible from above');
 const {root,plates}=buildHomeTableSettings144();root.updateMatrixWorld(true);
 assert.equal(plates.size,4);assert.equal(root.children.length,4);
 const box=new THREE.Box3().setFromObject(root);
 assert.ok(box.min.x>=HOME_PLACEMENTS.table.x-.70&&box.max.x<=HOME_PLACEMENTS.table.x+.70);
 assert.ok(box.min.z>=HOME_PLACEMENTS.table.z-.84&&box.max.z<=HOME_PLACEMENTS.table.z+.84);
 assert.ok(box.min.y>=DINING_TOP-.001);
 let meshes=0;root.traverse(o=>{assert.ok(!(o instanceof THREE.Light));if(o instanceof THREE.Mesh)meshes++;});assert.ok(meshes<=16);
 assert.equal(new Set(HOME_PLACE_SETTINGS144.map(p=>p.id)).size,4);
});

test('quiet home relaxation is smooth, varied and bounded without altering world position',()=>{
 const neutral=homeRelaxationFrame144(0,'vlad');
 assert.ok(Object.values(neutral).every(x=>x===0));
 for(const role of ['vlad','alina'] as const){
  let previous=homeRelaxationFrame144(0,role);
  for(let i=1;i<=560;i++){
   const next=homeRelaxationFrame144(i*.05,role);
   assert.ok(Object.values(next).every(x=>Number.isFinite(x)&&Math.abs(x)<=.12));
   for(const key of Object.keys(next) as (keyof typeof next)[])assert.ok(Math.abs(next[key]-previous[key])<.01);
   previous=next;
  }
 }
 assert.notDeepEqual(homeRelaxationFrame144(7,'vlad'),homeRelaxationFrame144(7,'alina'));
});
