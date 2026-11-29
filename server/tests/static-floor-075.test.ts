import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {batchRigidParts,cube,finish} from '../../src/game/ArtKit';
import {createLocation,STATIC_FLOOR_PLACES} from '../../src/game/LocationScene';
function stats(root:THREE.Object3D){
 let meshes=0,triangles=0,frozen=0;
 root.traverse(o=>{if(!o.matrixAutoUpdate)frozen++;if(o instanceof THREE.Mesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3*(o instanceof THREE.InstancedMesh?o.count:1);}});
 return {meshes,triangles,frozen};
}
test('075 strict floor batching preserves altered finishes and instance children',()=>{
 const group=new THREE.Group(),red=new THREE.Mesh(cube,finish(0x7e2301,'fabric')),blue=new THREE.Mesh(cube,finish(0x234d81,'fabric'));
 blue.position.x=2;
 const special=finish(0x8b329a,'fabric');const oldSide=special.side;special.side=THREE.DoubleSide;
 const separate=new THREE.Mesh(cube,special);separate.position.x=4;
 const instance=new THREE.InstancedMesh(cube,red.material,2);instance.position.x=6;
 const hidden=new THREE.Mesh(cube,red.material);hidden.visible=false;
 group.add(red,blue,separate,instance,hidden);
 try{
  batchRigidParts(group,true,true);
  assert.equal(group.children.length,4);assert.ok(group.children.includes(separate)&&group.children.includes(instance)&&group.children.includes(hidden));
  const merged=group.children.find(o=>o!==separate&&o!==instance&&o!==hidden) as THREE.Mesh;
  assert.ok(merged.geometry.hasAttribute('color'));assert.equal(merged.geometry.index!.count,cube.index!.count*2);
  const c=merged.geometry.getAttribute('color');
  for(const [i,m] of [[0,red],[cube.getAttribute('position').count,blue]] as const){
   assert.ok(Math.abs(c.getX(i)-m.material.color.r)<1e-6);
   assert.ok(Math.abs(c.getY(i)-m.material.color.g)<1e-6);
   assert.ok(Math.abs(c.getZ(i)-m.material.color.b)<1e-6);
  }
  merged.geometry.dispose();
 }finally{special.side=oldSide;instance.dispose();}
});
for(const place of STATIC_FLOOR_PLACES)test('075 static floor '+place+' preserves geometry, bounds and stations',()=>{
 const before=createLocation(place,false),after=createLocation(place,true);
 try{
  const a=stats(before.root),b=stats(after.root);
  assert.equal(b.triangles,a.triangles,place+' triangle count');
  assert.ok(b.meshes<=a.meshes,place+' mesh count');
  assert.ok(b.frozen>0,place+' immutable matrices');
  assert.deepEqual([...before.stations.keys()],[...after.stations.keys()]);
  for(const [id,g] of after.stations){assert.ok(g.matrixAutoUpdate,place+' station '+id);assert.deepEqual(g.position.toArray(),before.stations.get(id)!.position.toArray());}
  const ba=new THREE.Box3().setFromObject(before.root),bb=new THREE.Box3().setFromObject(after.root);
  assert.ok(ba.min.distanceTo(bb.min)<1e-4&&ba.max.distanceTo(bb.max)<1e-4,place+' bounds');
  if(['electronics','buildshop','spa'].includes(place))assert.ok(b.meshes<a.meshes,place+' expected reduction');
  console.log('STATIC_FLOOR_075 '+JSON.stringify({place,before:a,after:b}));
 }finally{before.dispose();after.dispose();}
});
