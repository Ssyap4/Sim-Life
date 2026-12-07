import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {nearestPickHit} from '../../src/game/NearestPickHit';
import {guardPointLightChunk,rangePointLightChunk,configureLightingExperiment} from '../../src/game/LightingExperiment';
import {buildCottageLights} from '../../src/game/CottageLights';
import {buildYard} from '../../src/game/YardArt';
import {buildFurniture} from '../../src/game/InteriorArt';
import {cube} from '../../src/game/ArtKit';
import {HOME_VERANDA} from '../../src/shared/home';
import {decorateHome} from '../../src/game/HomeStyling';
import {visibleRayTarget} from '../../src/game/VisibleRayTargets';

const hitKey=(h:THREE.Intersection|undefined)=>h&&({object:h.object.uuid,distance:h.distance,point:h.point.toArray(),face:h.faceIndex,uv:h.uv?.toArray(),instance:h.instanceId});
test('nearest pick matches native intersections for home furniture, ties, layers, transforms, and finite ray limits',()=>{
 const scene=new THREE.Scene(),targets:THREE.Object3D[]=[];
 buildFurniture((_id,model)=>{scene.add(model);model.traverse(o=>{if(o instanceof THREE.Mesh)targets.push(o);});});
 const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const a=new THREE.Mesh(cube,material),b=new THREE.Mesh(cube,material);a.position.set(0,8,0);b.position.copy(a.position);scene.add(a,b);targets.unshift(a,b);
 const excluded=new THREE.Mesh(cube,material);excluded.position.set(0,9,0);excluded.layers.set(3);scene.add(excluded);targets.unshift(excluded);
 const instances=new THREE.InstancedMesh(cube,material,2);instances.setMatrixAt(0,new THREE.Matrix4().makeTranslation(3,5,0));instances.setMatrixAt(1,new THREE.Matrix4().makeScale(.4,2,.8).setPosition(-3,6,0));scene.add(instances);targets.push(instances);
 scene.updateMatrixWorld(true);
 const ray=new THREE.Raycaster(new THREE.Vector3(0,15,0),new THREE.Vector3(0,-1,0),.1,30);
 assert.equal(nearestPickHit(ray,targets)?.object,a);
 for(const far of [6,12,30,Infinity])for(let i=0;i<60;i++){
  const x=(i%10-4.5)*2,z=(Math.floor(i/10)-2.5)*2;
  ray.far=far;ray.set(new THREE.Vector3(x,15,z),new THREE.Vector3(.08,-1,.07).normalize());
  assert.deepEqual(hitKey(nearestPickHit(ray,targets)),hitKey(ray.intersectObjects(targets,false)[0]));assert.equal(ray.far,far);
 }
 const broken=new THREE.Object3D();broken.raycast=()=>{throw Error('ray failure');};
 ray.far=30;assert.throws(()=>nearestPickHit(ray,[a,broken]),/ray failure/);assert.equal(ray.far,30);
});
test('near hit prunes distant dense native meshes without changing the result',()=>{
 const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),near=new THREE.Mesh(cube,mat);
 near.position.z=3;near.updateMatrixWorld(true);
 const dense=new THREE.Mesh(new THREE.PlaneGeometry(2,2,100,100),mat);dense.updateMatrixWorld(true);
 let calls=0;const native=dense.getVertexPosition;dense.getVertexPosition=function(i,t){calls++;return native.call(this,i,t);};
 const ray=new THREE.Raycaster(new THREE.Vector3(.1,.1,8),new THREE.Vector3(0,0,-1));
 const t=performance.now(),expected=ray.intersectObjects([near,dense],false)[0],oldMs=performance.now()-t,oldCalls=calls;calls=0;
 const t2=performance.now(),actual=nearestPickHit(ray,[near,dense]),newMs=performance.now()-t2;
 assert.deepEqual(hitKey(actual),hitKey(expected));assert.ok(oldCalls>50000);assert.equal(calls,0);
 console.log('NEAREST_PICK_COMPARE',JSON.stringify({oldCalls,newCalls:calls,oldMs,newMs}));
 dense.geometry.dispose();mat.dispose();
});
test('stable candidate preserves original thresholds, replacement behavior and stock shaders',()=>{
 const lamps=buildCottageLights(new THREE.Scene());
 for(const amount of [0,.02,.04,.05,.5,1]){
  lamps.setLevel(amount);const original=lamps.bedroom.visible?lamps.bedroom.intensity:0;
  lamps.setLevel(amount,true);assert.equal(lamps.bedroom.visible,true);assert.equal(lamps.bedroom.intensity,original);
  lamps.setReplaced(id=>id==='bedroom');assert.equal(lamps.bedroom.visible,true);assert.equal(lamps.bedroom.intensity,0);
  lamps.setReplaced(()=>false);assert.equal(lamps.bedroom.intensity,original);
 }
 lamps.setLevel(0);assert.equal(lamps.bedroom.visible,false);
 const chunk=THREE.ShaderChunk.lights_fragment_begin;
 assert.equal(configureLightingExperiment(false,'?lightingExperiment=guarded'),'economy');
 assert.equal(configureLightingExperiment(false,''),'economy');
 assert.equal(configureLightingExperiment(false,'?lightingExperiment=baseline'),'economy');
 assert.equal(configureLightingExperiment(false,'?diagnostics=1&lightingExperiment=baseline'),'baseline');assert.equal(THREE.ShaderChunk.lights_fragment_begin,chunk);
 const patched=guardPointLightChunk(chunk);
 assert.equal(patched.replace('if ( directLight.visible ) { RE_Direct','RE_Direct').replace('material, reflectedLight ); }','material, reflectedLight );'),chunk);
 assert.throws(()=>guardPointLightChunk('different'));
 const pars=THREE.ShaderChunk.lights_pars_begin,range=rangePointLightChunk(pars);
 assert.ok(range.includes('lightDistance >= pointLight.distance'));
 assert.ok(range.includes('light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );'));
 assert.throws(()=>rangePointLightChunk('different'));
 assert.equal(configureLightingExperiment(false,'?lightingExperiment=range'),'economy');assert.equal(THREE.ShaderChunk.lights_pars_begin,pars);
 assert.equal(configureLightingExperiment(false,'?diagnostics=1&lightingExperiment=range'),'range');assert.equal(THREE.ShaderChunk.lights_pars_begin,range);
 assert.equal(configureLightingExperiment(false,''),'economy');assert.equal(THREE.ShaderChunk.lights_pars_begin,pars);assert.equal(THREE.ShaderChunk.lights_fragment_begin,chunk);
});
test('four warm strips are one non-clickable mesh with exactly the original triangles and world vertices',()=>{
 const yard=buildYard(new THREE.Scene());yard.night.updateMatrixWorld(true);
 const strips=yard.night.children.filter(o=>o.name==='Warm evening strip') as THREE.Mesh[];
 assert.equal(strips.length,1);const mesh=strips[0];assert.equal(mesh.geometry.index?.count,4*cube.index!.count);
 assert.equal((mesh.material as THREE.MeshBasicMaterial).color.getHex(),0xffdfac);
 const expected:number[][]=[];
 for(const [x,z,sx,sz] of [[-3.38,HOME_VERANDA.back+.02,4.50,.028],[-3.38,HOME_VERANDA.front-.02,4.50,.028],[-5.65,HOME_VERANDA.z,.028,HOME_VERANDA.depth-.09],[-1.11,HOME_VERANDA.z,.028,HOME_VERANDA.depth-.09]]){
  const m=new THREE.Matrix4().compose(new THREE.Vector3(x,2.40,z),new THREE.Quaternion(),new THREE.Vector3(sx,.022,sz));
  const attr=cube.getAttribute('position');for(let i=0;i<attr.count;i++)expected.push(new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(m).toArray());
 }
 const attr=mesh.geometry.getAttribute('position');assert.equal(attr.count,expected.length);
 for(let i=0;i<attr.count;i++)assert.ok(new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld).distanceTo(new THREE.Vector3(...expected[i] as [number,number,number]))<1e-6);
 assert.equal(new THREE.Raycaster(new THREE.Vector3(-3.38,6,5.29),new THREE.Vector3(0,-1,0)).intersectObject(mesh).length,0);
});

test('invisible window target remains pickable and pane uses one draw pass',()=>{
 const scene=new THREE.Scene();decorateHome(scene);scene.updateMatrixWorld(true);
 const hit=scene.getObjectByName('Kitchen window touch surface') as THREE.Mesh;
 assert.ok(hit&&hit.visible&&visibleRayTarget(hit));assert.equal((hit.material as THREE.Material).visible,false);
 const center=hit.getWorldPosition(new THREE.Vector3());
 const ray=new THREE.Raycaster(center.clone().add(new THREE.Vector3(0,0,3)),new THREE.Vector3(0,0,-1));
 assert.equal(nearestPickHit(ray,[hit])?.object,hit);
 const sash=scene.getObjectByName('WindowSash')!;
 const pane=sash.children.find(o=>o instanceof THREE.Mesh&&(o.material as THREE.Material).transparent) as THREE.Mesh;
 assert.ok(pane);assert.equal((pane.material as THREE.Material).forceSinglePass,true);
 const yardScene=new THREE.Scene();buildYard(yardScene);
 const roof=yardScene.getObjectByName('Lounge transparent roof') as THREE.Mesh;
 assert.equal((roof.material as THREE.Material).forceSinglePass,true);
});
