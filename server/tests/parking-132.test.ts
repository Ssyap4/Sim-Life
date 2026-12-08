import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {initialState} from '../../src/shared/protocol';
import {recordCarRide,rideDuration} from '../../src/shared/carRide';
import {privateCarPlace} from '../../src/shared/parking132';
import {PrivateParking132} from '../../src/game/PrivateParking132';
import {buildLocationTownscape} from '../../src/game/Townscape131';
test('private parking follows authoritative reservation, not the current driver or taxi',()=>{
 const s=initialState();assert.equal(privateCarPlace(s,'family'), 'home');
 s.world.carDriver='vlad';s.world.miniDriver='alina';s.world.places.vlad='pub';s.world.places.alina='cafe';
 assert.equal(privateCarPlace(s,'family'),'pub');assert.equal(privateCarPlace(s,'mini'),'cafe');
 s.world.carParkedAt='pub';s.world.places.vlad='home';s.world.miniParkedAt='cafe';s.world.places.alina='pub';
 assert.equal(privateCarPlace(s,'family'),'pub');assert.equal(privateCarPlace(s,'mini'),'cafe');
 delete s.world.carParkedAt;delete s.world.carDriver;assert.equal(privateCarPlace(s,'family'),'home');
});
test('private car does not appear before its ride ends',()=>{
 const before=initialState(),after=structuredClone(before);after.world.carDriver='vlad';after.world.places.vlad='pub';
 recordCarRide(before,after,['vlad'],1000);assert.equal(privateCarPlace(after,'family',2000),undefined);
 assert.equal(privateCarPlace(after,'family',1000+rideDuration('home','pub')),'pub');
});
test('reserved bays are separated and visual models are reused across locations',()=>{
 const s=initialState();s.world.carDriver='vlad';s.world.miniDriver='alina';s.world.carParkedAt='pub';s.world.miniParkedAt='pub';
 const scene=new THREE.Scene(),other=new THREE.Scene(),parking=new PrivateParking132();
 const r={textures:[] as THREE.Texture[],materials:[] as THREE.Material[]};
 const bays=buildLocationTownscape('pub',r)!.root.userData.privateBays;
 assert.ok(bays.mini.x-bays.family.x>2.7);
 parking.update(scene,'pub',s,bays);assert.equal(parking.root.children.length,2);
 const family=parking.root.getObjectByName('private-parked-family')!;
 const mini=parking.root.getObjectByName('private-parked-mini')!;
 assert.ok(family.visible&&mini.visible);
 assert.ok(new THREE.Box3().setFromObject(family).max.x<new THREE.Box3().setFromObject(mini).min.x);
 assert.ok(family.position.distanceTo(mini.position)>2.7);
 parking.update(other,'cafe',s,bays);assert.equal(parking.root.parent,other);assert.equal(family.visible,false);assert.equal(mini.visible,false);
 parking.update(scene,'pub',s,bays);assert.equal(parking.root.getObjectByName('private-parked-family'),family);assert.equal(parking.root.children.length,2);
 parking.update(other,'home',s,undefined);assert.equal(parking.root.parent,null);
});
