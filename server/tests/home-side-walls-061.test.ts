import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HOUSE,HOUSE_WING,HOME_WALLS,HOME_STRUCTURE_OBSTACLES,HOME_FLOOR} from '../../src/shared/home';
import {buildHomeSideWalls,HOME_WALL_HEIGHT,SIDE_CUT_HEIGHT,sideWallCutaway} from '../../src/game/HomeSideWalls';
import {timberWall} from '../../src/game/CottageArt';
import {segmentIsClear} from '../../src/game/navigation';

test('both actual outer walls match rear timber and height without closing the wing connector',()=>{
 const scene=new THREE.Scene(),walls=buildHomeSideWalls(scene);
 const ref=timberWall(new THREE.Group(),[1,HOME_WALL_HEIGHT,.24],[0,HOME_WALL_HEIGHT/2,0]);
 for(const wall of walls.walls){
  const box=new THREE.Box3().setFromObject(wall.root);
  const x=wall.side==='west'?HOUSE.minX:HOUSE_WING.maxX;
  // Sills project past the timber on both sides; measure the structural panels only.
  const timber=new THREE.Box3();
  wall.root.traverse(o=>{if(o instanceof THREE.Mesh&&o.material===ref.material)timber.union(new THREE.Box3().setFromObject(o));});
  assert.ok(Math.abs((timber.min.x+timber.max.x)/2-x)<.001);
  assert.ok(Math.abs(timber.max.x-timber.min.x-.24)<.001);
  assert.ok(box.min.x>=x-.33&&box.max.x<=x+.33);
  assert.ok(Math.abs(box.max.y-(HOME_WALL_HEIGHT+.05))<.001);
  assert.ok(Math.abs(box.max.z-HOUSE.maxZ)<.001);
  assert.ok(wall.upper.children.some(o=>o instanceof THREE.Mesh&&o.material===ref.material));
 }
 const z=HOUSE_WING.connector.z;
 assert.ok(!HOME_WALLS.some(w=>w.minX<=HOUSE.maxX&&w.maxX>=HOUSE.maxX&&w.minZ<=z&&w.maxZ>=z));
 assert.ok(segmentIsClear({x:HOUSE.maxX-.8,z},{x:HOUSE.maxX+.8,z},HOME_STRUCTURE_OBSTACLES,HOME_FLOOR));
});
test('camera reveals far timber wall and keeps the foreground cutaway independently',()=>{
 const {walls,update}=buildHomeSideWalls(new THREE.Scene());
 const check=(eye:number,target:number,west:boolean,east:boolean)=>{
  update(eye,target);
  assert.deepEqual(walls.map(w=>w.upper.visible),[west,east]);
  assert.deepEqual(walls.map(w=>w.cutCap.visible),[!west,!east]);
 };
 check(3,3,true,true);check(-21,-5,false,true);check(26,11,true,false);check(-7,-6,true,true);
 assert.equal(sideWallCutaway('west',-21,-25),false);
 assert.ok(SIDE_CUT_HEIGHT<1);
});
test('three new side windows have transparent glazing and unobstructed apertures on both faces',()=>{
 const scene=new THREE.Scene(),{walls}=buildHomeSideWalls(scene);scene.updateMatrixWorld(true);
 for(const wall of walls){
  const panes:THREE.Mesh[]=[],solid:THREE.Mesh[]=[];
  wall.root.traverse(o=>{if(!(o instanceof THREE.Mesh)||Array.isArray(o.material))return;if(o.name==='Clear window glazing')panes.push(o);else if(!o.material.transparent)solid.push(o);});
  assert.equal(panes.length,wall.side==='west'?2:4);
  for(const p of panes){const c=p.getWorldPosition(new THREE.Vector3()),m=p.material as THREE.MeshBasicMaterial;assert.ok(m.transparent&&m.opacity<.15&&!m.depthWrite);
   for(const sign of [-1,1]){const ray=new THREE.Raycaster(new THREE.Vector3(c.x+sign*.52,c.y,c.z),new THREE.Vector3(-sign,0,0),0,1.04);assert.equal(ray.intersectObjects(solid,false).length,0,'opaque surface across side glazing '+c.toArray());}
  }
 }
});
