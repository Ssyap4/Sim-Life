import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Actor} from '../../src/game/Actor';
import {createBlenderCharacter} from '../../src/game/BlenderCharacter';
import {fitWardrobe,fitSpaWardrobe,outfitChoices} from '../../src/game/Wardrobe';

function clothing(actor:Actor){
 const result=new Map<THREE.Object3D,boolean>();
 actor.root.traverse(o=>{if(o.userData.garmentId||o.userData.spaFoot||o.userData.bathAccessory)result.set(o,o.visible);});
 return result;
}
function assertPrivate(actor:Actor){
 const q=actor.bathPrivacyQA();assert.equal(q.active,true);assert.equal(q.covered,actor.id==='alina'?2:1);assert.equal(q.garments,0);
 actor.root.traverse(o=>{
  if(o.userData.garmentId||o.userData.spaFoot||o.userData.bathAccessory)assert.equal(o.visible,false,o.name);
  if(o instanceof THREE.Mesh&&o.userData.bathPrivacy&&o.name.startsWith('Bath mosaic')){
   assert.equal(o.visible,true);assert.equal((o.material as THREE.Material).transparent,false);
   assert.equal((o.material as THREE.Material).opacity,1);
   assert.equal((o.material as THREE.Material).depthWrite,true);
  }
 });
}
function assertRestored(actor:Actor,before:Map<THREE.Object3D,boolean>){
 assert.equal(actor.bathPrivacyQA().active,false);assert.equal(actor.bathPrivacyQA().covered,0);
 for(const [o,visible] of before)assert.equal(o.visible,visible,o.name);
}
for(const role of ['vlad','alina'] as const)for(const variant of ['remake','legacy'] as const){
 test(role+' '+variant+' bathing conceals clothes from all sides and restores the exact outfit',async()=>{
  const path='../../src/assets/characters/'+(variant==='remake'?'remake/':'')+role+'.glb';
  const bytes=await readFile(new URL(path,import.meta.url));
  const loader=new GLTFLoader().register(()=>({name:'HeadlessTexture',loadTexture:async()=>new THREE.Texture()}));
  const actor=new Actor(role,[0,0],createBlenderCharacter(await loader.parseAsync(Uint8Array.from(bytes).buffer,''),role));
  const before=clothing(actor);assert.ok([...before.values()].some(Boolean));
  actor.playDomesticActivity('shower');assertPrivate(actor);
  for(let i=0;i<60;i++)actor.update(1/30);
  assertPrivate(actor);const count=actor.bathPrivacyQA().parts;
  actor.finishActivity();assertRestored(actor,before);
  actor.setFurniturePose('sit',new THREE.Vector3(0,-.36,0),Math.PI);
  actor.playDomesticActivity('bath');assertPrivate(actor);
  if(role==='alina'){actor.playBathCare('bathRitual');actor.syncCareElapsed(24);}
  for(let i=0;i<60;i++)actor.update(1/30);
  assertPrivate(actor);assert.equal(actor.bathPrivacyQA().parts,count);
  actor.root.updateMatrixWorld(true);
  for(const side of ['L','R']){
   const knee=actor.root.getObjectByName('Knee'+side)!;
   const thigh=actor.root.getObjectByName('Thigh'+side)!;
   const ankle=actor.root.getObjectByName('Ankle'+side)!;
   const leg=thigh.children.find(o=>o.name==='Bath continuous leg') as THREE.SkinnedMesh;
   assert.ok(leg?.isSkinnedMesh);
   const bend=leg.skeleton.bones[1];
   assert.ok(bend.quaternion.angleTo(knee.quaternion)<1e-6);
   const p=leg.geometry.getAttribute('position'),w=leg.geometry.getAttribute('skinWeight');
   let lower=0,blended=0;
   for(let v=0;v<p.count;v++){
    const weight=w.getY(v);assert.ok(Math.abs(w.getX(v)+weight-1)<1e-6);
    const actual=leg.getVertexPosition(v,new THREE.Vector3());
    assert.ok(actual.toArray().every(Number.isFinite));
    if(weight>.9999){
     lower++;
     const expected=new THREE.Vector3().fromBufferAttribute(p,v).sub(bend.position).applyQuaternion(knee.quaternion).add(bend.position);
     assert.ok(actual.distanceTo(expected)<.002,'calf follows actual animated knee');
    }else if(weight>.001&&weight<.999)blended++;
   }
   assert.ok(lower>100&&blended>20);
   const foot=ankle.children.find(o=>o.name==='Bath sculpted foot') as THREE.Mesh;
   assert.ok(foot?.isMesh&&foot.visible);
   foot.geometry.computeBoundingBox();const bounds=foot.geometry.boundingBox!;
   assert.ok(bounds.max.z-bounds.min.z>.21&&bounds.max.x-bounds.min.x>.10);
   assert.ok(bounds.min.y<-.06&&bounds.max.y>0);
  }
  actor.suspendBathPrivacy();fitSpaWardrobe(actor.root,role);const spa=clothing(actor);
  actor.syncBathPrivacy();assertPrivate(actor);
  actor.setPose('idle');assertRestored(actor,spa);
  fitWardrobe(actor.root,role,outfitChoices('home'));const home=clothing(actor);
  actor.playDomesticActivity('shower');assertPrivate(actor);
  actor.walkPath([new THREE.Vector3(1,0,0)],()=>{});assertRestored(actor,home);
  actor.playDomesticActivity('washHands');assertRestored(actor,home);
 });
}
test('fallback rig uses the same opaque bath privacy and exits without orphaned geometry',()=>{
 for(const role of ['vlad','alina'] as const){
  const actor=new Actor(role,[0,0]);actor.playDomesticActivity('shower');assertPrivate(actor);
  const count=actor.bathPrivacyQA().parts;
  actor.setPose('idle');assert.equal(actor.bathPrivacyQA().active,false);
  actor.playDomesticActivity('bath');assertPrivate(actor);
  actor.finishActivity();assert.equal(actor.bathPrivacyQA().active,false);
  assert.equal(actor.bathPrivacyQA().parts,count);
 }
});

test('sea swimsuit and life jacket preserve the authored clothes and bathroom materials',()=>{
 for(const role of ['vlad','alina'] as const){
  const actor=new Actor(role,[0,0]);const before=clothing(actor);
  actor.playDomesticActivity('shower');assertPrivate(actor);
  const lap=actor.root.getObjectByName('Bath mosaic lap') as THREE.Mesh;
  const original=lap.material;actor.finishActivity();
  for(const look of ['sea-swim','sea-vest']){
   actor.root.userData.wornLook=look;actor.syncBathPrivacy();
   assert.equal(actor.bathPrivacyQA().look,look==='sea-swim'?'swim':'vest');
   assertPrivate(actor);assert.notEqual(lap.material,original);
   actor.setPose('idle');actor.syncBathPrivacy();assertPrivate(actor);
   delete actor.root.userData.wornLook;actor.syncBathPrivacy();assertRestored(actor,before);assert.equal(lap.material,original);
  }
  actor.playDomesticActivity('shower');assertPrivate(actor);assert.equal(lap.material,original);
 }
});
