import test from 'node:test';
import * as THREE from 'three';
import {buildDistrictFacade} from '../../src/game/DistrictBuildings';
import {DISTRICT_SITES} from '../../src/shared/district';
import assert from 'node:assert/strict';
import {rideLandscape,rideDuration} from '../../src/shared/carRide';
import {weatherAt} from '../../src/shared/weather';
import {CarRideScene} from '../../src/game/CarRideScene';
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
