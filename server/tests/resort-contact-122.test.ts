import {resortLieAnchor,RESORT_CABANA,RESORT_LOUNGER_SEAT,RESORT_MASSAGE_TABLE} from '../../src/shared/resort';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createBlenderCharacter} from '../../src/game/BlenderCharacter';
import {Actor} from '../../src/game/Actor';
import {fitSpaWardrobe,fitWardrobe,outfitChoices} from '../../src/game/Wardrobe';
test('resort loungers, cabana and massage tables support both actual skinned residents',async()=>{
 for(const role of ['vlad','alina'] as const){
  const bytes=await readFile(new URL('../../src/assets/characters/remake/'+role+'.glb',import.meta.url));
  const loader=new GLTFLoader().register(()=>({name:'HeadlessTexture',loadTexture:async()=>new THREE.Texture()}));
  const gltf=await loader.parseAsync(Uint8Array.from(bytes).buffer,'');
  const actor=new Actor(role,[0,0],createBlenderCharacter(gltf,role,outfitChoices(role==='vlad'?'home':'pink')));
  fitSpaWardrobe(actor.root,role);
  const feet=actor.root.getObjectsByProperty('name','SPA barefoot');assert.equal(feet.length,2);assert.ok(feet.every(f=>f.visible));
  assert.ok(actor.root.getObjectsByProperty('isSkinnedMesh',true).filter(m=>m.userData.garmentSlot==='footwear').every(m=>!m.visible));
  for(const action of ['resortLounger','resortCabana','resortMassage'] as const){
   const p=resortLieAnchor({x:0,z:0},role,action),m=action==='resortMassage'?RESORT_MASSAGE_TABLE:action==='resortCabana'?RESORT_CABANA:RESORT_LOUNGER_SEAT;
   actor.setFurniturePose('idle',new THREE.Vector3(p.x,p.y,p.z),p.yaw);actor.snapFurnitureOffset();actor.playDomesticActivity(action==='resortMassage'?'spaMassage':'spaRecline');
   for(let f=0;f<120;f++){
    actor.update(1/30);
    if(f<60||f%15!==0)continue;actor.root.updateMatrixWorld(true);
    const all=new THREE.Box3(),temp=new THREE.Vector3();
    for(const mesh of actor.root.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[]){
     if(!mesh.visible)continue;
     for(let i=0;i<mesh.geometry.attributes.position.count;i+=4){mesh.getVertexPosition(i,temp);mesh.localToWorld(temp);all.expandByPoint(temp);}
    }
    const half=action==='resortCabana'?m.width/2-.59:m.width/2;
    assert.ok(all.min.y>=m.top-.004,role+' '+action+' penetration '+all.min.y);
    assert.ok(all.min.y<=m.top+.055,role+' '+action+' floating '+all.min.y);
    assert.ok(all.min.z>=-m.length/2&&all.max.z<=m.length/2,role+' '+action+' overhang '+all.min.z+','+all.max.z);
    assert.ok(all.min.x>=p.x-half&&all.max.x<=p.x+half,role+' '+action+' side overhang');
   }
   actor.finishActivity();actor.setPose('idle');
  }
  actor.finishActivity();actor.setPose('idle');
  fitWardrobe(actor.root,role,outfitChoices('signature'));assert.ok(feet.every(f=>!f.visible));assert.ok(actor.root.getObjectsByProperty('isSkinnedMesh',true).some(m=>m.visible&&m.userData.garmentSlot==='footwear'));
 }
});
