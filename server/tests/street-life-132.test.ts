import {pointIsClear} from '../../src/game/navigation';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {StreetLife132,streetActivity} from '../../src/game/StreetLife132';
import {buildDistrictTownscape,buildLocationTownscape} from '../../src/game/Townscape131';
import {PrivateParking132} from '../../src/game/PrivateParking132';
import {initialState} from '../../src/shared/protocol';
import {DISTRICT_CORE_FLOOR,DISTRICT_FLOOR,DISTRICT_OBSTACLES,DISTRICT_OFFSET_Z} from '../../src/shared/district';
const resources=()=>({textures:[] as THREE.Texture[],materials:[] as THREE.Material[]});
test('street traffic varies with time, stays within five batches and follows the road',()=>{
 const scene=new THREE.Scene(),life=new StreetLife132(),data=buildLocationTownscape('pub',resources())!.root.userData;
 const {streetLane:lane,streetWalk:walk}=data;
 assert.equal(streetActivity(120),0);assert.equal(streetActivity(420),1);assert.equal(streetActivity(720),2);assert.equal(streetActivity(1320),1);
 life.update(scene,lane,walk,1,720);
 const meshes=life.root.children as THREE.InstancedMesh[];
 assert.equal(meshes.length,5);assert.ok(meshes.every(m=>!m.castShadow&&!m.receiveShadow));
 assert.deepEqual(meshes.map(m=>m.count),[12,8,2,10,8]);
 const m=new THREE.Matrix4(),v=new THREE.Vector3();meshes[0].getMatrixAt(0,m);v.setFromMatrixPosition(m);
 assert.ok(Math.abs(v.z-lane.z)<2.55);const x=v.x;
 life.update(scene,lane,walk,2,720);meshes[0].getMatrixAt(0,m);v.setFromMatrixPosition(m);assert.ok(v.x>x);
 life.update(scene,lane,walk,2,420);assert.deepEqual(meshes.map(m=>m.count),[6,4,1,5,4]);
 life.update(scene,lane,walk,2,120);assert.equal(life.root.visible,false);
 life.update(scene,undefined,undefined,2,720);assert.equal(life.root.parent,null);
});
test('district bays lie outside active floor, display both cars with world offset, and never overlap',()=>{
 const data=buildDistrictTownscape(resources()).root.userData;
 const bays=data.districtBays;
 for(const p of ['pub','park','cafe']){assert.ok(Math.abs(bays[p].family.x)>DISTRICT_CORE_FLOOR.maxX+3);assert.equal(pointIsClear(bays[p].family,DISTRICT_OBSTACLES,DISTRICT_FLOOR),false);assert.equal(pointIsClear(bays[p].mini,DISTRICT_OBSTACLES,DISTRICT_FLOOR),false);assert.ok(Math.abs(bays[p].family.z-bays[p].mini.z)>=5.79);}
 const s=initialState();s.world.carDriver='vlad';s.world.miniDriver='alina';s.world.carParkedAt='pub';s.world.miniParkedAt='pub';
 const scene=new THREE.Scene(),p=new PrivateParking132();
 p.update(scene,'district',s,undefined,Date.now(),bays);
 const a=p.root.getObjectByName('private-parked-family')!,b=p.root.getObjectByName('private-parked-mini')!;
 assert.ok(a.visible&&b.visible);assert.equal(a.position.z,bays.pub.family.z+DISTRICT_OFFSET_Z);
 assert.ok(new THREE.Box3().setFromObject(a).max.z<new THREE.Box3().setFromObject(b).min.z);
 s.world.miniParkedAt='cafe';p.update(scene,'district',s,undefined,Date.now(),bays);assert.equal(b.position.x,bays.cafe.mini.x);
});
