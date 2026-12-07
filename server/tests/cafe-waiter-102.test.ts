import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {cafeWaiterRoute,buildCafeWaiter,type CafeServiceGuest} from '../../src/game/CafeWaiter';
import {STATIONS,approachFor,placeObstacles,floorFor,type CafeOrder} from '../../src/shared/locations';
import {pointIsClear,segmentIsClear,findRoute} from '../../src/game/navigation';
test('every cafe table is reachable from both sides; guest approaches stay clear',()=>{
 const blocks=placeObstacles('cafe'),room=floorFor('cafe');
 const start={x:-2.75,z:3.56};
 for(const t of STATIONS.cafe.filter(t=>t.action.kind==='dine'))for(const role of ['vlad','alina'] as const){
  const route=cafeWaiterRoute(t.id,role);assert.ok(route?.length,t.id+' '+role);
  assert.ok(route.every(p=>pointIsClear(p,blocks,room)));for(let i=1;i<route.length;i++)assert.ok(segmentIsClear(route[i-1],route[i],blocks,room));
  assert.ok(findRoute(start,approachFor(t,role),blocks,room),t.id+' guest route');
 }
 assert.equal(cafeWaiterRoute('terminal'),null);
});
test('real Blender waiter routes, carries the selected dish and completes two simultaneous orders once',async()=>{
 const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-06.glb',import.meta.url));
 const waiter=buildCafeWaiter(new THREE.Group());
 try{
  waiter.mount(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));
  const orders:Partial<Record<CafeServiceGuest,CafeOrder>>={vlad:{item:'cafeSalmon',table:'cafe-window',readyAt:8,pickedUp:false},alina:{item:'cafeFondant',table:'cafe-date',readyAt:8,pickedUp:false}};
  const phases=new Set<string>(),guests=new Set<string>();let maxContact=0,sawFood=false,sawLateFood=false;
  for(let i=0;i<800;i++){
   waiter.update(i*.05,orders,i*.025);const s=waiter.snapshot();
   phases.add(s.phase);if(s.role)guests.add(s.role);sawFood||=s.food;if(s.role==='vlad'&&i*.025>8&&s.food)sawLateFood=true;if(s.food&&s.role)assert.equal(waiter.tableReady(s.role,orders[s.role]!,i*.025),false);maxContact=Math.max(maxContact,s.contact);
   assert.ok(pointIsClear(s.position,placeObstacles('cafe'),floorFor('cafe')));
  }
  assert.ok(sawFood);assert.ok(sawLateFood,'second ready order must still carry food');assert.ok(phases.has('serving'));assert.ok(phases.has('returning'));assert.equal(guests.size,2);
  assert.equal(waiter.snapshot().served,2);assert.equal(waiter.snapshot().tray,false);assert.ok(maxContact<.025,'wrist target error '+maxContact);
 }finally{waiter.dispose();}
});

test('waiter greets a seated guest, records the order, then clears a consumed serving',async()=>{
 const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-06.glb',import.meta.url));
 const waiter=buildCafeWaiter(new THREE.Group());
 try{
  waiter.mount(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));
  const guests={vlad:'cafe-center'},orders:Partial<Record<CafeServiceGuest,CafeOrder>>={};let pad=false,dirty=false;
  for(let i=0;i<1800;i++){
   const t=i*.05;
   if(i===240)orders.vlad={item:'cafeSalmon',table:'cafe-center',readyAt:22,pickedUp:false};
   if(i===1100)delete orders.vlad;
   waiter.update(t,orders,t*.5,[],guests);const s=waiter.snapshot();pad||=s.pad;dirty||=s.dirty;
   assert.ok(pointIsClear(s.position,placeObstacles('cafe'),floorFor('cafe')));
  }
  assert.deepEqual(waiter.snapshot().service,{greeting:1,takingOrder:1,clearing:1});assert.ok(pad&&dirty);
 }finally{waiter.dispose();}
});

test('waiter independently serves an actual player and a visiting friend at the same table',async()=>{
 const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-06.glb',import.meta.url));
 const waiter=buildCafeWaiter(new THREE.Group());
 try{
  waiter.mount(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));
  const orders:Partial<Record<CafeServiceGuest,CafeOrder>>={alina:{item:'cappuccino',table:'cafe-left',readyAt:8,pickedUp:false},'guest-vlad':{item:'cafeSalmon',table:'cafe-left',readyAt:8,pickedUp:false}};
  const served=new Set<string>();
  for(let i=0;i<1200;i++){waiter.update(i*.05,orders,i*.025,[],{alina:'cafe-left','guest-vlad':'cafe-left'});const snap=waiter.snapshot();if(snap.food&&snap.role)served.add(snap.role);}
  assert.deepEqual([...served].sort(),['alina','guest-vlad']);assert.equal(waiter.snapshot().served,2);
  assert.ok(waiter.tableReady('guest-vlad',orders['guest-vlad']!,30));
 }finally{waiter.dispose();}
});
