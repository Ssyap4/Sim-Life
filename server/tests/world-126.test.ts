import test from 'node:test';
import * as THREE from 'three';
import {buildDistrictFacade} from '../../src/game/DistrictBuildings';
import {DISTRICT_SITES} from '../../src/shared/district';
import assert from 'node:assert/strict';
import {rideLandscape,rideDuration} from '../../src/shared/carRide';
import {weatherAt} from '../../src/shared/weather';
import {CarRideScene,rideCameraPose} from '../../src/game/CarRideScene';
import {initialState} from '../../src/shared/protocol';
import {currentWardrobePieces,defaultWardrobe,validWardrobe} from '../../src/shared/previewWardrobe';

test('route landscapes follow the destination and are symmetric on return home',()=>{
 for(const [place,landscape] of [['lake','forest'],['resort','forest'],['snow-valley','winter'],['sea-breeze','coast'],['market','district']] as const){
  assert.equal(rideLandscape('home',place),landscape);
  assert.equal(rideLandscape(place,'home'),landscape);
  assert.equal(rideDuration('home',place),rideDuration(place,'home'));
 }
});
test('cached road scene clears destination scenery between successive trips',()=>{
 const scene=new CarRideScene();
 const coast=scene.scene.getObjectByName('ride-coast')!;
 const warmDay=Array.from({length:1000},(_,i)=>i+1).find(day=>weatherAt({day,minute:720}).snow<.4)!;
 assert.ok(warmDay);
 for(const [i,to] of (['sea-breeze','snow-valley','market','lake','sea-breeze'] as const).entries()){
  const startedAt=i*20000;
  scene.frame({from:'home',to,startedAt,endsAt:startedAt+rideDuration('home',to)},{day:warmDay,minute:720},.46,startedAt+1000);
  assert.equal(coast.visible,to==='sea-breeze');
  scene.scene.traverse(o=>{
   if(o.name==='ride-winter-caps')assert.equal(o.visible,to==='snow-valley');
   if(o.name==='ride-forest-detail')assert.equal(o.visible,to==='lake');
   if(o.name==='ride-coast-detail')assert.equal(o.visible,to==='sea-breeze');
   if(o.name==='ride-coast-rail')assert.equal(o.visible,to==='sea-breeze');
   if(o.name==='roadside-house')assert.equal(o.visible,to==='market');
   if(o.name==='roadside-forest')assert.equal(o.visible,to==='snow-valley'||to==='lake');
  });
 }
});
test('partial modular wardrobe preserves remaining purchased worn pieces',()=>{
 for(const role of ['vlad','alina'] as const){
  const state=initialState();
  state.world.wardrobe=defaultWardrobe();
  const wardrobe=state.world.wardrobe[role];
  wardrobe.owned.push('denim','home');wardrobe.worn='denim';
  wardrobe.equipped={upper:role+'-home-upper'};
  assert.ok(validWardrobe(state.world.wardrobe));
  assert.deepEqual(currentWardrobePieces(state,role),{upper:role+'-home-upper',lower:role+'-denim-lower',footwear:role+'-denim-footwear'});
 }
});

test('road variants have finite geometry outside the driving lane and stay decorative',()=>{
 const scene=new CarRideScene(),variants=new Set();
 scene.scene.updateMatrixWorld(true);
 scene.scene.traverse(o=>{
  if(o.name!=='roadside-house'||o.userData.roadsideVariant===undefined)return;
  variants.add(o.userData.roadsideVariant);
  const bounds=new THREE.Box3().setFromObject(o);
  assert.ok(Number.isFinite(bounds.min.x)&&Number.isFinite(bounds.max.x));
  assert.ok(bounds.min.x>=3.7||bounds.max.x<=-3.7);
 });
 assert.deepEqual([...variants].sort(),[0,1,2,'shelter'].sort());
});
test('district side facades remain attached to existing shells and preserve park entrance',()=>{
 const resources={textures:[],materials:[]},lamp=new THREE.MeshStandardMaterial();
 for(const site of DISTRICT_SITES){
  const facade=buildDistrictFacade(site,resources,lamp);
  assert.equal(facade.children.filter(o=>o.name==='District side facade').length,site.place==='park'?0:2);
  assert.equal(facade.position.x,site.x);assert.equal(facade.position.z,site.z);
  for(const side of facade.children.filter(o=>o.name==='District side facade')){
   assert.equal(Math.abs(side.position.x),site.w/2);
   side.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(side);
   assert.ok(Number.isFinite(bounds.min.x)&&Number.isFinite(bounds.max.z));
  }
 }
});

test('camera easing is deterministic, smooth at ends, and respects reduced motion',()=>{
 for(const a of [.35,.46,.8,1.8])for(const mini of [false,true]){
  const start=rideCameraPose(0,a,false,mini),end=rideCameraPose(1,a,false,mini);
  assert.ok(Math.abs(rideCameraPose(.001,a,false,mini).angle-start.angle)<.00001);
  assert.ok(Math.abs(rideCameraPose(.999,a,false,mini).angle-end.angle)<.00001);
  let last=start.angle;
  for(let n=0;n<=100;n++){
   const p=n/100,pose=rideCameraPose(p,a,false,mini);
   assert.ok(pose.angle<=last+1e-10);last=pose.angle;
   assert.deepEqual(rideCameraPose(p,a,true,mini),rideCameraPose(0,a,true,mini));
  }
 }
});
test('both cars remain inside portrait camera framing throughout the orbit',()=>{
 const scene=new CarRideScene();
 for(const vehicle of [undefined,'mini'] as const)for(const aspect of [.35,.46,.75]){
  const ride={from:'home',to:'market',startedAt:1000,endsAt:7000,vehicle} as const;
  for(let n=0;n<=20;n++){
   scene.frame(ride,{day:10,minute:720},aspect,1000+n*300);
   scene.scene.updateMatrixWorld(true);scene.camera.updateMatrixWorld(true);
   const car=scene.scene.children.find(o=>o.visible&&o.children.some(c=>c.name==='travel-wheel'))!;
   assert.ok(car);
   const bounds=new THREE.Box3().setFromObject(car);
   for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
    const q=new THREE.Vector3(x,y,z).project(scene.camera);
    assert.ok(Math.abs(q.x)<.99&&Math.abs(q.y)<.99,'Car outside frame '+vehicle+' '+aspect+' '+n+' '+q.toArray());
   }
  }
 }
});

test('night lights and atmosphere reset to clear daylight on a cached scene',()=>{
 const scene=new CarRideScene(),day=Array.from({length:1000},(_,i)=>i+1).find(day=>weatherAt({day,minute:720}).kind==='clear')!;
 assert.ok(day);
 const miniLamps:THREE.Object3D[]=[];scene.scene.traverse(o=>{if(o.name.startsWith('ride-mini-'))miniLamps.push(o);});
 assert.equal(miniLamps.length,4);
 scene.frame({from:'home',to:'market',startedAt:0,endsAt:6000,vehicle:'mini'},{day,minute:1260},.46,2000);
 assert.ok(miniLamps.every(o=>o.visible));
 scene.frame({from:'market',to:'home',startedAt:10000,endsAt:16000,vehicle:'mini'},{day,minute:720},.46,12000);
 assert.ok(miniLamps.every(o=>!o.visible));
 assert.equal(scene.scene.getObjectByName('ride-sunset')?.visible,false);
 assert.equal(scene.scene.children.filter(o=>o instanceof THREE.SpotLight).length,2);
});
