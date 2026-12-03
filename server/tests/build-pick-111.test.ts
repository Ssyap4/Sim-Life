import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {pickBuildFurniture} from '../../src/game/BuildPick111';
import {CanvasGestureGate,type PointerContact} from '../../src/game/CanvasGestureGate';
import type {PlacedFurniture} from '../../src/shared/furniture';
const wardrobe:PlacedFurniture={id:1,sku:'wardrobe-tall',finish:'sage',x:14.94,z:-7.15,rotation:0};
test('111 build picker hits tall furniture at its visible top, rejects empty floor and respects rotation',()=>{
 const top=new THREE.Ray(new THREE.Vector3(wardrobe.x,17,wardrobe.z),new THREE.Vector3(0,-1,0));
 assert.equal(pickBuildFurniture(top,[wardrobe]),1);
 const side=new THREE.Ray(new THREE.Vector3(wardrobe.x+.45,17,wardrobe.z),new THREE.Vector3(0,-1,0));
 assert.equal(pickBuildFurniture(side,[wardrobe]),1);
 assert.equal(pickBuildFurniture(side,[{...wardrobe,rotation:1}]),undefined);
 assert.equal(pickBuildFurniture(new THREE.Ray(new THREE.Vector3(0,17,0),new THREE.Vector3(0,-1,0)),[wardrobe]),undefined);
 assert.equal(pickBuildFurniture(top,[wardrobe,{...wardrobe,id:2}],p=>p.id===2?3:0),2);
});
test('111 selection tolerates slow rendering but not swipes or multitouch',()=>{
 const g=new CanvasGestureGate();
 const p:PointerContact={id:1,x:80,y:110,type:'touch',primary:true,button:0,time:0};
 g.down(p);assert.equal(g.up({...p,time:1500}),false);
 g.down({...p,time:2000});assert.equal(g.up({...p,time:3500},Infinity),true);
 g.down({...p,time:4000});g.move({...p,x:120,time:4500});assert.equal(g.up({...p,x:120,time:5000},Infinity),false);
 g.down({...p,time:6000});g.down({...p,id:2,primary:false,time:6100});assert.equal(g.up({...p,time:7000},Infinity),false);
});
