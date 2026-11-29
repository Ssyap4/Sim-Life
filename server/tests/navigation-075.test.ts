import assert from 'node:assert/strict';
import test from 'node:test';
import {segmentIsClear,pointIsClear,findRoute,type FloorPoint,type FloorRect} from '../../src/game/navigation';
import {floorFor,placeObstacles,PLACES} from '../../src/shared/locations';
import type {PlaceId} from '../../src/shared/locations';
// 0.74 exact slab reference, including its endpoint checks.
function original(a:FloorPoint,b:FloorPoint,obstacles:readonly FloorRect[],room:FloorRect){
 const clear=(p:FloorPoint)=>!(p.x<room.minX||p.x>room.maxX||p.z<room.minZ||p.z>room.maxZ)&&!obstacles.some(o=>p.x>=o.minX&&p.x<=o.maxX&&p.z>=o.minZ&&p.z<=o.maxZ);
 if(!clear(a)||!clear(b))return false;
 const dx=b.x-a.x,dz=b.z-a.z;
 for(const o of obstacles){
  let enter=0,exit=1;
  if(Math.abs(dx)<1e-12){if(a.x<o.minX||a.x>o.maxX)continue;}
  else{const t0=(o.minX-a.x)/dx,t1=(o.maxX-a.x)/dx;enter=Math.max(enter,Math.min(t0,t1));exit=Math.min(exit,Math.max(t0,t1));if(enter>exit)continue;}
  if(Math.abs(dz)<1e-12){if(a.z<o.minZ||a.z>o.maxZ)continue;}
  else{const t0=(o.minZ-a.z)/dz,t1=(o.maxZ-a.z)/dz;enter=Math.max(enter,Math.min(t0,t1));exit=Math.min(exit,Math.max(t0,t1));}
  if(enter<=exit&&enter<=1&&exit>=0)return false;
 }
 return true;
}
test('075 broadphase retains exact segment checks across every active place',()=>{
 let seed=45075;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let cases=0;
 for(const place of Object.keys(PLACES) as PlaceId[]){
  const room=floorFor(place),blocks=placeObstacles(place);
  const point=()=>({x:room.minX+(room.maxX-room.minX)*rand(),z:room.minZ+(room.maxZ-room.minZ)*rand()});
  for(let i=0;i<500;i++){
   const a=point(),b=i%3===0?{x:a.x+.08*(rand()-.5),z:a.z+.08*(rand()-.5)}:point();
   assert.equal(segmentIsClear(a,b,blocks,room),original(a,b,blocks,room),place);
   cases++;
  }
  for(const o of blocks.slice(0,12)){
   const a={x:o.minX-1,z:o.minZ},b={x:o.maxX+1,z:o.minZ};
   assert.equal(segmentIsClear(a,b,blocks,room),original(a,b,blocks,room),place+' tangent');
  }
 }
 assert.ok(cases>=10000);
});
test('075 A* retains deterministic clear routing around obstacles and unreachable walls',()=>{
 const room={minX:-8,maxX:8,minZ:-8,maxZ:8},blocks=[{minX:-2,maxX:2,minZ:-3,maxZ:3}];
 const from={x:-6,z:0},to={x:6,z:0};
 const route=findRoute(from,to,blocks,room);assert.ok(route);assert.deepEqual(route.at(-1),to);
 assert.deepEqual(findRoute(from,to,blocks,room),route);
 let p=from;for(const q of route){assert.ok(pointIsClear(q,blocks,room));assert.ok(original(p,q,blocks,room));p=q;}
 assert.equal(findRoute(from,to,[{minX:-.3,maxX:.3,minZ:-8,maxZ:8}],room),null);
});
