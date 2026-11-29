import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {StaticSurfaceRay} from '../../src/game/StaticSurfaceRay';
import {headSurface} from '../../scripts/read-head-surface-078';
import {eachRoot,rootDirection,rootDistance,rootSurfaceKey} from '../../src/game/HairRootSamples';
import bakedRoots from '../../src/game/hair-root-distances-078.json';
for(const file of ['src/assets/characters/remake/alina.glb','src/assets/characters/alina.glb'])test('baked and indexed roots equal original Three including seam fallback: '+file,()=>{
 const {g,y}=headSurface(file);
 const source=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 const center=new THREE.Vector3(0,y+.025,-.02),dir=new THREE.Vector3(),raycaster=new THREE.Raycaster();
 const start=performance.now(),surface=new StaticSurfaceRay(g),build=performance.now()-start;
 const points:number[][]=[];eachRoot((a,t)=>points.push([a,t]));
 const calc=(cast:(ray:THREE.Ray)=>number|undefined)=>points.map(([a,t])=>rootDistance(a,rootDirection(a,t,'alina',dir),dir,center,cast));
 const before=performance.now(),expected=calc(ray=>{raycaster.ray.copy(ray);return raycaster.intersectObject(source).at(-1)?.distance;});
 const oldMs=performance.now()-before,after=performance.now(),actual=calc(ray=>surface.farthest(ray)),newMs=performance.now()-after;
 const bakedStart=performance.now(),key=rootSurfaceKey(g),baked=bakedRoots.find(b=>b.key===key&&Math.abs(b.y-y)<1e-10),bakedMs=performance.now()-bakedStart;
 assert.ok(baked);assert.equal(baked.distances.length,1281);
 for(let i=0;i<expected.length;i++){
  assert.ok(expected[i]!==undefined&&actual[i]!==undefined&&Math.abs(actual[i]!-expected[i]!)<1e-8,'ray '+i);
  assert.ok(Math.abs(baked.distances[i]-expected[i]!)<1e-8,'baked '+i);
 }
 const pos=g.getAttribute('position');pos.setX(0,pos.getX(0)+.001);assert.notEqual(rootSurfaceKey(g),key);
 console.log('HAIR_RAY_COMPARE',JSON.stringify({file,rays:points.length,buildMs:build,oldMs,newMs,bakedLookupMs:bakedMs}));
 source.material.dispose();g.dispose();
});
