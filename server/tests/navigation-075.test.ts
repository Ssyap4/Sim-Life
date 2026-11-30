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

test('single obstacle scan retains exact endpoints including microscopic displacements',()=>{
 const room={minX:-4,maxX:4,minZ:-4,maxZ:4},obstacles=[{minX:0,maxX:1,minZ:0,maxZ:1}];
 for(const x of [-1,-1e-13,0,1e-13,1,1+1e-13,2])for(const z of [-1,-1e-13,0,1e-13,1,1+1e-13,2]){
  const a={x,z};
  for(const dx of [-1,-1e-13,0,1e-13,1])for(const dz of [-1,-1e-13,0,1e-13,1]){
   const b={x:x+dx,z:z+dz};assert.equal(segmentIsClear(a,b,obstacles,room),original(a,b,obstacles,room),JSON.stringify({a,b}));
  }
 }
});
function previous078(a: FloorPoint, b: FloorPoint, obstacles: readonly FloorRect[], room: FloorRect): boolean {
  if (!pointIsClear(a, obstacles, room) || !pointIsClear(b, obstacles, room)) return false;
  const dx = b.x - a.x, dz = b.z - a.z;
  // Exact continuous 2D segment/AABB intersection. The old .12m sampling
  // silently missed narrow corner crossings between sample points, so a
  // route could pass a planning check yet be blocked by frame-by-frame steps.
  // This is also cheaper than sampling dozens of points for long routes.
  // A segment cannot intersect a rectangle outside its axis-aligned bounds.
  // Strict comparisons preserve touching edges and the exact slab test.
  const minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x);
  const minZ=Math.min(a.z,b.z),maxZ=Math.max(a.z,b.z);
  for (const o of obstacles) {
    if(o.maxX<minX||o.minX>maxX||o.maxZ<minZ||o.minZ>maxZ)continue;
    let enter = 0, exit = 1;
    if (Math.abs(dx) < 1e-12) {
      if (a.x < o.minX || a.x > o.maxX) continue;
    } else {
      const t0 = (o.minX - a.x) / dx, t1 = (o.maxX - a.x) / dx;
      enter = Math.max(enter, Math.min(t0, t1));
      exit = Math.min(exit, Math.max(t0, t1));
      if (enter > exit) continue;
    }
    if (Math.abs(dz) < 1e-12) {
      if (a.z < o.minZ || a.z > o.maxZ) continue;
    } else {
      const t0 = (o.minZ - a.z) / dz, t1 = (o.maxZ - a.z) / dz;
      enter = Math.max(enter, Math.min(t0, t1));
      exit = Math.min(exit, Math.max(t0, t1));
    }
    if (enter <= exit && enter <= 1 && exit >= 0) return false;
  }
  return true;
}

test('short movement segment cost on the real home obstacle set',()=>{
 const room=floorFor('home'),obstacles=placeObstacles('home'),pairs:[FloorPoint,FloorPoint][]=[];
 for(let i=0;i<2000;i++){
  const a={x:room.minX+(room.maxX-room.minX)*(i*73%2003)/2003,z:room.minZ+(room.maxZ-room.minZ)*(i*97%2011)/2011};
  pairs.push([a,{x:a.x+.034,z:a.z-.027}]);
 }
 const run=(fn:typeof original)=>{
  let hits=0;const start=performance.now();
  for(let i=0;i<15;i++)for(const [a,b] of pairs)if(fn(a,b,obstacles,room))hits++;
  return {hits,ms:performance.now()-start};
 };
 const before=run(previous078),after=run(segmentIsClear);assert.equal(before.hits,after.hits);
 console.log('NAV_SHORT_COMPARE',JSON.stringify({segments:30000,obstacles:obstacles.length,before,after}));
});
