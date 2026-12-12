import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HOME_FLOOR, HOME_GARDEN_PATHS, HOME_REAR_BEDS, HOME_PERGOLA, HOME_PERGOLA_SEATS, HOME_VERANDA, homeSeat, homeGuestSeats, isOutdoorHomePoint} from '../../src/shared/home';
import {initialState} from '../../src/shared/protocol';
import {checkFurniturePlacement} from '../../src/shared/furnishingPlacement';
import {placeObstacles} from '../../src/shared/locations';
import {pairScenes} from '../society';
import {pointIsClear,findRoute,segmentIsClear} from '../../src/game/navigation';
import {petNavigationGeometry,planPetRoute} from '../../src/game/PetNavigation';
import {PET_ROAM,PET_IDS} from '../../src/shared/pets';
import {lawnAt,pavingCells} from '../../src/game/YardLandscape';
import {buildYard,pergolaRoofVisible} from '../../src/game/YardArt';
import {buildHolidayGarlands} from '../../src/game/HolidayArt';
import {buildFurniture} from '../../src/game/InteriorArt';
test('four independent furniture approaches and all pergola approaches are reachable with and without greenhouse',()=>{
 const s=initialState();
 for(const garden of [false,true]){
  const obs=placeObstacles('home',s.furnishing,undefined,garden);
  for(const id of ['table','sofa','yardTable'] as const){
   const seats=[...(['vlad','alina'] as const).map(role=>homeSeat(id,role)),...homeGuestSeats(id)];
   assert.equal(new Set(seats.map(p=>JSON.stringify(p.position))).size,4);
   for(const role of ['vlad','alina'] as const)for(const p of seats){
    assert.ok(pointIsClear(p.approach,obs,HOME_FLOOR),JSON.stringify({id,p}));
    assert.ok(findRoute(s.characters[role],p.approach,obs,HOME_FLOOR),JSON.stringify({id,p}));
   }
  }
  for(const p of HOME_PERGOLA_SEATS){
   assert.ok(pointIsClear(p.approach,obs,HOME_FLOOR));
   for(const role of ['vlad','alina'] as const)assert.ok(findRoute(s.characters[role],p.approach,obs,HOME_FLOOR));
  }
  const geo=petNavigationGeometry(obs,HOME_FLOOR);
  for(const p of PET_ROAM.slice(-2)){
   assert.ok(isOutdoorHomePoint(p));assert.ok(pointIsClear(p,geo.obstacles,geo.floor));
   for(const id of PET_IDS){const route=planPetRoute(s.pets[id].position,p,geo);assert.ok(route);assert.ok(Math.hypot(route.path.at(-1)!.x-p.x,route.path.at(-1)!.z-p.z)<.03);}
  }
 }
});
test('rear garden paths join the pergola and leave the perimeter and flowers clear',()=>{
 const s=initialState();
 for(const greenhouse of [false,true]){
  const obs=placeObstacles('home',s.furnishing,undefined,greenhouse);
  for(const p of [{x:19.1,z:8.25},{x:19.1,z:-3.5},{x:19.1,z:-10.25},{x:11,z:-10.25},{x:3.15,z:-10.25},{x:-9.5,z:-10.25}]){
    assert.equal(lawnAt(p.x,p.z),false,JSON.stringify(p));
    assert.ok(pointIsClear(p,obs,HOME_FLOOR),JSON.stringify(p));
    assert.ok(findRoute(s.characters.vlad,p,obs,HOME_FLOOR));
    assert.ok(findRoute(s.characters.alina,p,obs,HOME_FLOOR));
  }
  for(const bed of HOME_REAR_BEDS)assert.equal(pointIsClear(bed,obs,HOME_FLOOR),false);
 }
 for(const p of HOME_GARDEN_PATHS)assert.ok(pavingCells().some(c=>c.minX<=(p.minX+p.maxX)/2&&c.maxX>=(p.minX+p.maxX)/2&&c.minZ<=(p.minZ+p.maxZ)/2&&c.maxZ>=(p.minZ+p.maxZ)/2));
 const scene=new THREE.Scene();buildYard(scene);const beds=scene.getObjectByName('Rear garden flower borders');assert.ok(beds);
 let meshes=0;beds.traverse(o=>{if(o instanceof THREE.Mesh)meshes++;assert.equal(o.castShadow,false);assert.ok(!(o instanceof THREE.Light));});assert.ok(meshes<=4);
});
test('garden stroll follows both lanes from the eastern path to the rear quiet nook',()=>{
 for(const installed of [false,true]){
  const s=initialState();if(s.garden)s.garden.installed=installed;
  const scenes=pairScenes(s,'vlad',{type:'together',action:'gardenWalk'});assert.ok(scenes);
  const obs=placeObstacles('home',s.furnishing,undefined,installed);
  for(const role of ['vlad','alina'] as const){
   const h:NonNullable<ReturnType<typeof pairScenes>>['vlad']=scenes[role];let p:{x:number;z:number}=h.route.path.at(-1)??h.route.from;
   assert.ok(Math.abs(p.x-19.1)<.5&&Math.abs(p.z-8.25)<.02);
   let distance=0;
   for(const q of h.pair!.stroll!){assert.ok(segmentIsClear(p,q,obs,HOME_FLOOR));distance+=Math.hypot(q.x-p.x,q.z-p.z);p=q;}
   assert.ok(distance>30&&distance<50);
   assert.ok(Math.abs(p.x)<.02&&Math.abs(p.z+10.25)<.5);
  }
  assert.notDeepEqual(scenes.vlad.pair!.stroll!.at(-1),scenes.alina.pair!.stroll!.at(-1));
 }
});
test('pergola roof slats cut away only for an obstructed close view',()=>{
 const target={x:HOME_PERGOLA.x,y:.8,z:HOME_PERGOLA.z};
 assert.equal(pergolaRoofVisible({...target,y:8},target),false);
 assert.equal(pergolaRoofVisible({...target,x:target.x+4,y:2.1},target),true);
 assert.equal(pergolaRoofVisible({x:25,y:43,z:47},{x:3.25,y:.25,z:1.35}),true);
 assert.equal(pergolaRoofVisible({x:0,y:5,z:-10.25},{x:2.39,y:.65,z:-2.22}),true);
 const scene=new THREE.Scene(),yard=buildYard(scene);
 assert.equal(yard.pergolaRoof.name,'Pergola roof slats');
 assert.equal(yard.pergolaRoof.children.length,1);
});
test('new seat surfaces and holiday garland agree with actual art and no dynamic lights',()=>{
 const scene=new THREE.Scene(),yard=buildYard(scene),items=new Map<string,THREE.Group>();buildFurniture((id,group)=>{items.set(id,group);scene.add(group);});
 scene.updateMatrixWorld(true);
 const pergola=scene.getObjectByName('Home garden pergola');assert.ok(pergola);
 const ray=(x:number,z:number,y:number,group:THREE.Object3D)=>new THREE.Raycaster(new THREE.Vector3(x,y,z),new THREE.Vector3(0,-1,0)).intersectObject(group,true)[0];
 for(const id of ['table','sofa','yardTable'] as const){
  const model=id==='yardTable'?yard.table:items.get(id)!;model.updateMatrixWorld(true);
  for(const seat of homeGuestSeats(id)){const hit=ray(seat.position.x,seat.position.z,seat.seatTop+.13,model);assert.ok(hit&&Math.abs(hit.point.y-seat.seatTop)<.06,JSON.stringify({id,seat,y:hit?.point.y}));}
 }
 const roof=scene.getObjectByName('Lounge transparent roof')!;assert.equal(roof.position.z,HOME_VERANDA.z);
 const garlands=buildHolidayGarlands();garlands.root.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(garlands.groups.winter);assert.ok(Math.abs((bounds.min.z+bounds.max.z)/2-(HOME_VERANDA.front-.025))<.06);
 assert.ok(new THREE.Box3().setFromObject(pergola).containsPoint(new THREE.Vector3(HOME_PERGOLA.x,.2,HOME_PERGOLA.z)));
 let lights=0;pergola.traverse(o=>{if(o instanceof THREE.Light)lights++;});assert.equal(lights,0);
});

test('new guest approaches are protected by placement rules without reserving sold furniture',()=>{
 const s=initialState();
 for(const [fixture,index] of [['sofa',1],['table',0]] as const){
  const guest=homeGuestSeats(fixture)[index];
  const candidate={id:1,sku:'chair-mellow',finish:'oak' as const,...guest.approach,rotation:0 as const};
  const active=structuredClone(s);
  assert.equal(checkFurniturePlacement(active,candidate).valid,false);
  active.furnishing.soldFixtures=[fixture];
  assert.equal(checkFurniturePlacement(active,candidate).valid,true);
 }
});
