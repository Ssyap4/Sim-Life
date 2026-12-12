import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {HOME_PERGOLA, HOME_PERGOLA_ENTRY, HOME_PERGOLA_SEATS, HOME_FLOOR, HOME_YARD, HOUSE} from '../../src/shared/home';
import {HOME_GATE_INSIDE} from '../../src/shared/district';
import {GARDEN_FOOTPRINT,GARDEN_ENTRY,GARDEN_WATER,GARDEN_BEDS} from '../../src/shared/garden';
import {HOME_GARDEN_SWING} from '../../src/shared/home';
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
import {homeRelaxationFrame144,wakeStretchFrame144,WAKE_STRETCH_SECONDS144} from '../../src/game/HomeRelaxation144';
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

import {HOME_REAR_NOOK,HOME_REAR_NOOK_FLOWERS,HOME_REAR_NOOK_APPROACH,homeSeat} from '../../src/shared/home';
import {pairScenes,completeTogether} from '../society';
import {SOCIAL_BY_ID,activityItems,socialRestriction} from '../../src/shared/socialLife';
import {buildYard} from '../../src/game/YardArt';
import {lawnAt} from '../../src/game/YardLandscape';

test('rear quiet nook leaves both existing garden lanes open and contains no new lights',()=>{
 const scene=new THREE.Scene();buildYard(scene);const nook=scene.getObjectByName('Rear garden quiet nook');assert.ok(nook);
 let meshes=0;nook.traverse(o=>{assert.ok(!(o instanceof THREE.Light));if(o instanceof THREE.Mesh)meshes++;});assert.ok(meshes<=8);
 assert.equal(lawnAt(0,-11.5),false);
 for(const installed of [false,true]){
  const s=initialState(),obs=placeObstacles('home',s.furnishing,undefined,installed);
  assert.equal(pointIsClear(HOME_REAR_NOOK,obs,HOME_FLOOR),false);
  for(const p of HOME_REAR_NOOK_FLOWERS)assert.equal(pointIsClear(p,obs,HOME_FLOOR),false);
  for(const lane of [-.47,.47]){
   const a={x:3.15,z:-10.25+lane},b={x:-3.15,z:-10.25+lane};
   assert.ok(segmentIsClear(a,b,obs,HOME_FLOOR));assert.ok(planWalk(a,HOME_REAR_NOOK_APPROACH,obs,HOME_FLOOR));
  }
 }
});

test('pergola tea and coffee use the new seats and actual household ingredients',()=>{
 const s=initialState();s.pantry.tea=2;s.pantry.coffeeNescafeGold=2;
 for(const role of ['vlad','alina'] as const)s.characters[role].energy=50;
 const tea={type:'together' as const,action:'pergolaTea144'};
 const scenes=pairScenes(s,'vlad',tea);assert.ok(scenes);
 for(const role of ['vlad','alina'] as const){
  assert.equal(scenes[role].pair?.seat,'pergola');
  assert.deepEqual(scenes[role].route.path.at(-1),homeSeat('pergola',role).approach);
 }
 const done=completeTogether(s,'vlad',tea,['vlad','alina'],0,scenes);assert.ok(done.ok);
 assert.equal(done.state.pantry.tea,0);assert.equal(s.pantry.tea,2);
 assert.equal(done.state.dirtyDishes.yardTable,s.dirtyDishes.yardTable+2);
 assert.ok(socialRestriction(SOCIAL_BY_ID.get(tea.action)!,done.state,'vlad'));
 const coffeeAction=SOCIAL_BY_ID.get('pergolaCoffee144')!;
 const opts=activityItems(coffeeAction,s,'vlad');assert.ok(opts.length);
 const coffee={type:'together' as const,action:coffeeAction.id,item:opts[0].id};
 const coffeeScenes=pairScenes(s,'vlad',coffee);assert.ok(coffeeScenes);
 assert.equal(coffeeScenes.vlad.pair?.seat,'pergola');
 const result=completeTogether(s,'vlad',coffee,['vlad','alina'],0,coffeeScenes);assert.ok(result.ok);
 assert.equal(result.state.pantry.coffeeNescafeGold,0);
 assert.equal(result.state.money,s.money);
});

import {cooperationDenial} from '../society';
test('pergola ready meals and drinks consume exactly two real portions and use the outdoor route',()=>{
 for(const [action,item] of [['pergolaMeal144','toast'],['pergolaDrink144','mintLemonade']] as const){
  const s=initialState();s.meals[item]=2;addReadyFood(s,'meal',item,2,'table');
  s.characters.vlad.hunger=s.characters.alina.hunger=35;
  const command={type:'together' as const,action,item};
  assert.equal(cooperationDenial(s,'vlad',command),undefined);
  assert.ok(cooperationDenial(s,'vlad',command,true));
  const homes=pairScenes(s,'vlad',command);assert.ok(homes);
  for(const role of ['vlad','alina'] as const){
   assert.equal(homes[role].pair?.seat,'pergola');assert.equal(homes[role].pair?.carry,'food');assert.ok(homes[role].pickup!==undefined);
   assert.deepEqual(homes[role].route.path.at(-1),homeSeat('pergola',role).approach);
  }
  const result=completeTogether(s,'vlad',command,['vlad','alina'],0,homes);assert.ok(result.ok);
  assert.equal(result.state.meals[item],0);assert.equal(result.state.readyFood.filter(b=>b.kind==='meal'&&b.item===item).reduce((n,b)=>n+b.portions,0),0);
  assert.equal(s.meals[item],2);assert.equal(result.state.money,s.money);
  assert.equal(result.state.dirtyDishes.yardTable,s.dirtyDishes.yardTable+2);
  assert.equal(result.state.dirtyDishes.table,s.dirtyDishes.table);
  for(const role of ['vlad','alina'] as const){assert.equal(result.state.characters[role].pose,'sit');assert.equal(result.state.characters[role].z,homeSeat('pergola',role).approach.z);}
  assert.ok(cooperationDenial(result.state,'vlad',command));
 }
});
test('pergola delivery uses existing food stock and cannot duplicate or charge for it',()=>{
 const s=initialState();s.takeout.burgerCombo=2;addReadyFood(s,'takeout','burgerCombo',2,'table');
 const command={type:'together' as const,action:'pergolaTakeout144',item:'burgerCombo'};
 const homes=pairScenes(s,'vlad',command);assert.ok(homes);
 const result=completeTogether(s,'vlad',command,['vlad','alina'],0,homes);assert.ok(result.ok);
 assert.equal(result.state.takeout.burgerCombo,0);
 assert.equal(result.state.dirtyDishes.yardTable,s.dirtyDishes.yardTable+2);
 assert.equal(result.state.money,s.money);assert.equal(s.takeout.burgerCombo,2);
});

import {parsePairMeal144,pairMealOptions144} from '../../src/shared/pairMeal144';
test('family table supports distinct individual home and takeout portions, without invented stock',()=>{
 const s=initialState();s.meals.toast=1;s.takeout.burgerCombo=1;
 addReadyFood(s,'meal','toast',1,'table');addReadyFood(s,'takeout','burgerCombo',1,'table');
 const item='meal:toast|takeout:burgerCombo',command={type:'together' as const,action:'tableMeal144',item};
 assert.equal(pairMealOptions144(s).length,2);
 assert.ok(pairMealOptions144(s).some(o=>o.id===item));
 assert.equal(parsePairMeal144('meal:mintLemonade|meal:toast'),undefined);
 assert.ok(cooperationDenial(s,'vlad',{...command,item:'meal:toast|meal:toast'}));
 assert.ok(cooperationDenial(s,'vlad',command,true));
 const homes=pairScenes(s,'vlad',command);assert.ok(homes);
 assert.equal(homes.vlad.pair?.item,'toast');assert.equal(homes.alina.pair?.item,'burgerCombo');
 for(const role of ['vlad','alina'] as const)assert.deepEqual(homes[role].route.path.at(-1),homeSeat('table',role).approach);
 const result=completeTogether(s,'vlad',command,['vlad','alina'],0,homes);assert.ok(result.ok);
 assert.equal(result.state.meals.toast,0);assert.equal(result.state.takeout.burgerCombo,0);
 assert.equal(result.state.money,s.money);assert.equal(result.state.dirtyDishes.table,s.dirtyDishes.table+2);
 assert.equal(s.meals.toast,1);assert.equal(s.takeout.burgerCombo,1);
 for(const role of ['vlad','alina'] as const)assert.equal(result.state.characters[role].pose,'sit');
 assert.ok(cooperationDenial(result.state,'vlad',command));
});

 test('personal table drinks use distinct fresh portions, never substitute food or double count the same cup',()=>{
 const s=initialState();s.meals.blackTeaCup=1;s.meals.mintLemonade=1;s.meals.toast=1;
 for(const id of ['blackTeaCup','mintLemonade','toast'] as const)addReadyFood(s,'meal',id,1,'table');
 const action='tableDrink144',item='meal:blackTeaCup|meal:mintLemonade',command={type:'together' as const,action,item};
 assert.equal(pairMealOptions144(s,true).length,2);
 assert.equal(parsePairMeal144(item),undefined);assert.ok(parsePairMeal144(item,true));
 assert.ok(cooperationDenial(s,'vlad',{...command,item:'meal:blackTeaCup|meal:blackTeaCup'}));
 assert.ok(cooperationDenial(s,'vlad',{...command,item:'meal:blackTeaCup|meal:toast'}));
 const homes=pairScenes(s,'vlad',command);assert.ok(homes);
 assert.equal(homes.vlad.pair?.item,'blackTeaCup');assert.equal(homes.alina.pair?.item,'mintLemonade');
 const result=completeTogether(s,'vlad',command,['vlad','alina'],0,homes);assert.ok(result.ok);
 assert.equal(result.state.meals.blackTeaCup,0);assert.equal(result.state.meals.mintLemonade,0);assert.equal(result.state.meals.toast,1);
 assert.equal(result.state.money,s.money);assert.equal(result.state.dirtyDishes.table,s.dirtyDishes.table+2);
 for(const role of ['vlad','alina'] as const)assert.equal(result.state.characters[role].pose,'sit');
});

test('home garden swing approaches preserve the gate, parking, greenhouse and guest paths',()=>{
 for(const installed of [false,true]){
  const s=initialState();s.garden!.installed=installed;
  const obs=placeObstacles('home',s.furnishing,undefined,installed);
  for(const role of ['vlad','alina'] as const){
   const seat=homeSeat('gardenSwing',role);
   assert.ok(pointIsClear(seat.approach,obs,HOME_FLOOR));
   for(const from of [HOME_GATE_INSIDE,CAR_APPROACH,MINI_APPROACH,...HOME_PERGOLA_SEATS.map(x=>x.approach)]){
    const route=planWalk(from,seat.approach,obs,HOME_FLOOR);assert.ok(route);assert.deepEqual(route.path.at(-1),seat.approach);
    let p=route.from;for(const to of route.path){assert.ok(segmentIsClear(p,to,obs,HOME_FLOOR));p=to;}
   }
  }
  assert.notDeepEqual(homeSeat('gardenSwing','vlad').position,homeSeat('gardenSwing','alina').position);
 }
});
test('wake stretch begins and ends at neutral, is bounded and differs by resident',()=>{
 for(const role of ['vlad','alina'] as const){
  const first=wakeStretchFrame144(0,role),last=wakeStretchFrame144(WAKE_STRETCH_SECONDS144,role);
  for(const n of Object.values(first))assert.equal(Math.abs(n),0);
  for(const n of Object.values(last))assert.equal(Math.abs(n),0);
  for(let t=0;t<4;t+=.01){const f=wakeStretchFrame144(t,role);assert.ok(f.weight>=0&&f.weight<=1&&Math.abs(f.lean)<=.07&&Math.abs(f.headRoll)<=.055&&f.leftY<=.32);}
 }
 assert.notEqual(wakeStretchFrame144(2.7,'vlad').headRoll,wakeStretchFrame144(2.7,'alina').headRoll);
});

test('swing stays outside reserved greenhouse site and keeps all eight beds reachable from the yard',()=>{
 const swing=HOME_GARDEN_SWING;
 // Include the complete navigation collision envelope, not just the visible model.
 assert.ok(swing.x-1.43-GARDEN_FOOTPRINT.maxX>=2.5);
 const front=HOME_GATE_INSIDE;
 for(const installed of [false,true]){
  const s=initialState();s.garden!.installed=installed;
  const obs=placeObstacles('home',s.furnishing,undefined,installed);
  assert.ok(pointIsClear(GARDEN_ENTRY,obs,HOME_FLOOR));
  assert.ok(segmentIsClear(front,GARDEN_ENTRY,obs,HOME_FLOOR),'direct front access to greenhouse must remain unobstructed');
  const starts=[front,CAR_APPROACH,MINI_APPROACH,...HOME_PERGOLA_SEATS.map(p=>p.approach),...(['vlad','alina'] as const).flatMap(role=>[homeSeat('gardenSwing',role).approach,homeSeat('gardenBench',role).approach])];
  for(const from of starts){
   const route=planWalk(from,GARDEN_ENTRY,obs,HOME_FLOOR);
   assert.ok(route,JSON.stringify({from,installed}));
   let p=route.from;for(const to of route.path){assert.ok(segmentIsClear(p,to,obs,HOME_FLOOR));p=to;}
  }
  if(installed)for(const to of [GARDEN_WATER,...GARDEN_BEDS.map(b=>b.approach)]){
   const route=planWalk(GARDEN_ENTRY,to,obs,HOME_FLOOR);assert.ok(route,JSON.stringify(to));assert.deepEqual(route.path.at(-1),to);
   let p=route.from;for(const step of route.path){assert.ok(segmentIsClear(p,step,obs,HOME_FLOOR));p=step;}
  }
 }
});

test('relocating the pergola preserves legacy guests who are still walking or already leaving',()=>{
 for(const phase of ['walking','leaving'] as const)for(const installed of [false,true]){
  const base=initialState();base.clock.minute=600;base.garden!.installed=installed;
  const invited=applyGuestVisit(base,'vlad',{type:'guest_invite',contact:'kuzya'});assert.ok(invited.ok);
  const s=invited.state,v=s.guestVisits!.items[0],old={x:-1.86,z:-10.71};
  const previous=[{x:19.1,z:8.25},{x:19.1,z:-10.25},old];
  v.phase=phase;
  if(phase==='walking'){v.route={from:HOME_GATE_INSIDE,path:previous};v.arriveAt=v.startAt+20;v.endAt=v.arriveAt+90;s.clock=clockAt(v.startAt+5);}
  else{v.route={from:old,path:[{x:19.1,z:-10.25},{x:19.1,z:8.25},HOME_GATE_INSIDE]};v.rise=true;v.arriveAt=v.startAt+20;v.endAt=v.arriveAt;s.clock=clockAt(v.startAt+1);}
  assert.ok(validGuestVisits(s.guestVisits,true));assert.equal(validGuestVisits(s.guestVisits),false);
  const balance=s.money,bond=structuredClone(s.closeContacts),end=v.endAt;
  assert.equal(migrateLegacyPergolaVisits(s),true);assert.ok(validGuestVisits(s.guestVisits));assert.equal(v.phase,phase);
  assert.equal(s.money,balance);assert.deepEqual(s.closeContacts,bond);
  const target=phase==='leaving'?HOME_GATE_INSIDE:guestMeetingPoint(v.slot);
  assert.deepEqual(v.route.path.at(-1)??v.route.from,target);
  const obs=placeObstacles('home',s.furnishing,undefined,installed);let from=v.route.from;
  for(const to of v.route.path){assert.ok(segmentIsClear(from,to,obs,HOME_FLOOR));from=to;}
  if(phase==='walking')assert.ok(v.endAt>=end);
  assert.equal(migrateLegacyPergolaVisits(s),false);
 }
});
