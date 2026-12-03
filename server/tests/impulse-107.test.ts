import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {IMPULSE_TV_MODELS,IMPULSE_TV_WIDTH,impulseTV} from '../../src/game/ImpulseShowroom107';
import {electronicsDisplay,buildElectronicsModel} from '../../src/game/ElectronicsArt';
import {electronicsComparison} from '../../src/shared/electronics';
import {STATIONS,approachFor,floorFor,placeObstacles} from '../../src/shared/locations';
import {findRoute} from '../../src/game/navigation';

test('43, 55 and 65 inch showroom panels have correct scale and separate footprint',()=>{
 const station=STATIONS.electronics.find(s=>s.id==='tech-tv')!;
 assert.equal(station.width,IMPULSE_TV_WIDTH);
 const boxes:THREE.Box3[]=[];
 for(const {id,inches} of IMPULSE_TV_MODELS){
  const g=impulseTV(id),screen=electronicsDisplay(g)!,scale=screen.getWorldScale(new THREE.Vector3());
  assert.ok(Math.abs(Math.hypot(scale.x,scale.y)/.0254-inches)<1e-5);
  assert.ok(Math.abs(scale.x/scale.y-16/9)<1e-6);
  const b=new THREE.Box3().setFromObject(g);
  assert.ok(b.min.x>=-station.width/2&&b.max.x<=station.width/2,id);
  assert.ok(b.min.z>=-station.depth/2&&b.max.z<=station.depth/2,id);
  assert.ok(Math.abs(b.min.y-.924)<.005);
  for(const prev of boxes)assert.ok(!b.intersectsBox(prev));
  boxes.push(b);
  assert.deepEqual(buildElectronicsModel(id).scale.toArray(),[1,1,1],'household unaffected');
 }
});
test('all pairs of electronics stations remain reachable for both residents',()=>{
 const stations=STATIONS.electronics;
 for(const role of ['vlad','alina'] as const)for(const a of stations)for(const b of stations)
  assert.ok(findRoute(approachFor(a,role),approachFor(b,role),placeObstacles('electronics'),floorFor('electronics')),role+' '+a.id+' '+b.id);
});
test('relative comparisons preserve existing bonuses including starter coffee and downgrades',()=>{
 assert.deepEqual(electronicsComparison('pcOffice','pcPro'),{speed:15,bonus:6,comfort:4,study:0});
 assert.deepEqual(electronicsComparison('tvOLED','tvHD'),{speed:0,bonus:-8,comfort:-6,study:-10});
 assert.equal(electronicsComparison('coffeeStart','coffeeBasic').bonus,5);
 assert.equal(electronicsComparison('coffeeBasic','coffeePremium').bonus,10);
 assert.throws(()=>electronicsComparison('tvHD','pcOffice'));
});

import {createLocation} from '../../src/game/LocationScene';
import {impulseReceiptPhase,impulseReceiptTarget,IMPULSE_RECEIPT_SECONDS} from '../../src/game/ImpulseCheckout107';
test('showroom demos are local, switchable, scoped to station and cleaned on close',()=>{
 const scene=createLocation('electronics');
 try{
  const select=scene.root.userData.impulseDemoSelect;
  const tv=scene.root.getObjectByName('Impulse demo tvHD') as THREE.Mesh;
  const pc=scene.root.getObjectByName('Impulse demo pcPro') as THREE.Mesh;
  assert.ok(tv.visible&&!pc.visible);
  const old=tv.material;
  assert.equal(select({station:'tech-tv',id:'tvHD',mode:'test'}),true);
  assert.notEqual(tv.material,old);
  assert.equal(select({station:'tech-desktop',id:'tvHD',mode:'sample'}),false);
  assert.equal(tv.material,old);
  assert.equal(select({station:'tech-desktop',id:'pcPro',mode:'sample'}),true);assert.ok(pc.visible);
  select();assert.ok(!pc.visible&&tv.visible);
  const vacuum=scene.stations.get('tech-vacuum')!.children.find(o=>o.userData.impulseDemoId==='vacuum-roborock')!.getObjectByName('Vacuum moving body')!;
  assert.equal(select({station:'tech-vacuum',id:'vacuum-roborock',mode:'test'}),true);
  scene.animate?.(.3);assert.notEqual(vacuum.rotation.y,0);assert.ok(vacuum.position.z>=.18&&vacuum.position.z<=.21501);
  const bounds=new THREE.Box3().setFromObject(vacuum),station=STATIONS.electronics.find(s=>s.id==='tech-vacuum')!;
  assert.ok(bounds.max.z<=station.center.z+station.depth/2+.03);
  select();assert.equal(vacuum.position.z,.18);assert.equal(vacuum.rotation.y,0);
  assert.equal(select({station:'tech-speaker',id:'speaker-alice',mode:'sample'}),true);
  const ring=scene.root.getObjectByName('Impulse speaker status speaker-alice')!;
  assert.ok(ring.visible);scene.animate?.(.3);assert.notEqual(ring.scale.x,1);select();assert.ok(!ring.visible);
  assert.equal(select({station:'tech-ps5',id:'tech-ps5',mode:'sample'}),true);
  assert.ok(scene.root.getObjectByName('Impulse demo tech-ps5')!.visible);
  select();assert.ok(!scene.root.getObjectByName('Impulse demo tech-ps5')!.visible);
 }finally{scene.dispose();}
});
test('checkout reach has card, receipt and box phases with continuous endpoints',()=>{
 const station=STATIONS.electronics.find(s=>s.id==='tech-cash')!,p=station.approach;
 assert.equal(impulseReceiptPhase(.56),'card');assert.equal(impulseReceiptPhase(1.6),'receipt');assert.equal(impulseReceiptPhase(2.65),'box');
 const out=new THREE.Vector3();
 impulseReceiptTarget(station,p,.56,out);
 assert.ok(out.distanceTo(new THREE.Vector3(station.center.x+.52,1.12,station.center.z+.22))<1e-6);
 for(const t of [0,1.12,2.1,IMPULSE_RECEIPT_SECONDS]){
  impulseReceiptTarget(station,p,t,out);assert.ok(out.distanceTo(new THREE.Vector3(p.x-.14,.96,p.z-.08))<1e-6);
 }
});
