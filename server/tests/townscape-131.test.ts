import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildLocationTownscape,buildDistrictTownscape,TOWNSCAPE_PLACES} from '../../src/game/Townscape131';
import {createLocation} from '../../src/game/LocationScene';
import {floorFor} from '../../src/shared/locations';
import {DISTRICT_CORE_FLOOR} from '../../src/shared/district';
const resources=()=>({textures:[] as THREE.Texture[],materials:[] as THREE.Material[]});
function check(root:THREE.Group,f:{minX:number;maxX:number;minZ:number;maxZ:number}){
 const meshes=root.children as THREE.InstancedMesh[];assert.ok(meshes.length>=4&&meshes.length<=5);
 assert.ok(meshes.every(m=>m instanceof THREE.InstancedMesh&&!m.castShadow&&!m.receiveShadow));
 const mat=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3(),bounds=new THREE.Box3();
 for(const mesh of meshes)for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,mat);mat.decompose(v,q,scale);assert.ok(v.toArray().every(Number.isFinite));mesh.geometry.computeBoundingBox();bounds.copy(mesh.geometry.boundingBox!).applyMatrix4(mat);if(bounds.max.y>.15)assert.ok(bounds.max.x<=f.minX+.03||bounds.min.x>=f.maxX-.03||bounds.max.z<=f.minZ+.03||bounds.min.z>=f.maxZ-.03,'whole vertical context outside active floor');}
 assert.ok(meshes.reduce((n,m)=>n+m.count,0)<1500);
}
test('all urban locations stay outside gameplay, batch into at most five draws and support night tint',()=>{for(const place of TOWNSCAPE_PLACES){const r=resources(),s=buildLocationTownscape(place,r)!;check(s.root,floorFor(place));s.setNight(true);assert.ok(r.materials.some(m=>m instanceof THREE.MeshStandardMaterial&&m.emissiveIntensity===.38));s.setNight(false);assert.ok(r.materials.every(m=>!(m instanceof THREE.MeshStandardMaterial)||m.emissiveIntensity===0));for(const m of r.materials)m.dispose();}});
test('district extension is outside original district floor and uses at most five batches',()=>{const r=resources(),s=buildDistrictTownscape(r);check(s.root,DISTRICT_CORE_FLOOR);for(const m of r.materials)m.dispose();});
test('new backdrop is attached after camera bounds and does not add pickable stations',()=>{for(const place of TOWNSCAPE_PLACES){const scene=createLocation(place);try{const g=scene.root.getObjectByName('Townscape 131 · decorative context');assert.ok(g);const bounds=new THREE.Box3().setFromObject(g);assert.ok(bounds.max.z>Math.max(...scene.vertical.map(v=>v[2]))+5);assert.equal([...scene.stations.values()].includes(g as THREE.Group),false);}finally{scene.dispose();}}assert.equal(buildLocationTownscape('resort',resources()),undefined);});
