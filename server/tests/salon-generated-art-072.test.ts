import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createGeneratedSalonPilot,generatedSalonDesign} from '../../src/game/SalonNPC';
import {salonPose} from '../../src/game/SalonMotion';
import {SALON_FOOTREST} from '../../src/game/SalonFixtures';
import {allocateGeneratedSalonClient,initialGeneratedSalonDirectory,GENERATED_BASES,GENERATED_HAIR_SHAPES,GENERATED_LENGTHS,GENERATED_HAIR_COLORS,GENERATED_DENSITIES,GENERATED_CLOTHES,GENERATED_FACE_WIDTHS,type GeneratedSalonClient} from '../../src/shared/salonGenerated';

test('Generated profiles build on actual Blender rigs and preserve seated and washing contact',async()=>{
 const template=allocateGeneratedSalonClient(initialGeneratedSalonDirectory(72),1)!.profile;
 const cache=new Map<number,ArrayBuffer>();
 for(const base of GENERATED_BASES){const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+String(base+1).padStart(2,'0')+'.glb',import.meta.url));cache.set(base,Uint8Array.from(bytes).buffer);}
 const loader=new GLTFLoader(),profiles:GeneratedSalonClient[]=[];
 for(let i=0;i<21;i++){
  const shape=GENERATED_HAIR_SHAPES[i%5],base=GENERATED_BASES[i%7];
  profiles.push({...template,id:`salon-gen-${i+1}`,serial:i+1,goal:'softness',budget:4100,before:45,appearance:{base,shape,length:GENERATED_LENGTHS[i%4],density:GENERATED_DENSITIES[i%3],color:GENERATED_HAIR_COLORS[i%9],clothes:GENERATED_CLOTHES[i%8],faceWidth:GENERATED_FACE_WIDTHS[Math.floor(i/7)]}});
 }
 const designs=new Set<string>();let checked=0,minGap=Infinity;
 for(const profile of profiles){
  const design=generatedSalonDesign(profile);designs.add(JSON.stringify(design));assert.deepEqual(design,generatedSalonDesign(profile));
  const model=createGeneratedSalonPilot(await loader.parseAsync(cache.get(profile.appearance.base)!.slice(0),''),profile);
  const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),proxy=new THREE.Mesh(model.face.geometry,mat),ray=new THREE.Raycaster(),origin=new THREE.Vector3(),direction=new THREE.Vector3(),v=new THREE.Vector3();
  try{
   assert.ok(model.hairDetail.scalp>600&&model.hairDetail.triangles<10000);
   const hair=model.hair.geometry.attributes.position,h=model.head.position.y;assert.ok(hair instanceof THREE.BufferAttribute);
   for(const wash of [false,true]){
    model.update(0,35,wash,true);const p=salonPose(wash);
    assert.ok(model.head.getWorldPosition(v).distanceTo(new THREE.Vector3(p.head.x,p.head.y,p.head.z))<1e-5);
    const old:Float32Array=Float32Array.from(hair.array);const version:number=hair.version;
    model.update(3,35,wash,true);assert.equal(hair.version,version);
    model.update(0,90,wash,true);assert.ok(old.some((x,i)=>Math.abs(x-hair.array[i])>.0001));
    assert.deepEqual(Array.from(hair.array.slice(0,model.hairDetail.scalp*3)),Array.from(old.slice(0,model.hairDetail.scalp*3)));
    assert.ok(Array.from(hair.array).every(Number.isFinite));
    for(const score of [20,100]){
     model.update(0,score,wash,true);
     for(let i=0;i<hair.count;i++){
      if(wash){model.hair.getVertexPosition(i,v);model.hair.localToWorld(v);assert.ok(v.y>.78,profile.id+' hair below basin '+v.y);assert.ok(v.z<p.z+.06,profile.id+' hair outside bowl '+v.z);}
      if(i<model.hairDetail.scalp||i%7!==0)continue;
      const x=hair.getX(i),y=hair.getY(i),z=hair.getZ(i),radius=Math.hypot(x,z+.02),angle=Math.atan2(Math.abs(x),z+.02);
      if(y<h-.17||y>h+.045||angle<.62||angle>1.55)continue;
      origin.set(x/radius*.4,y,-.02+(z+.02)/radius*.4);direction.set(-x/radius,0,-(z+.02)/radius);ray.set(origin,direction);
      const hit=ray.intersectObject(proxy)[0];if(!hit)continue;
      const gap=radius-(.4-hit.distance);minGap=Math.min(minGap,gap);checked++;assert.ok(gap>=.004,profile.id+' cheek gap '+gap);
     }
    }
    const cloth=(model.root.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[]).find(m=>!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor cloth'))!;
    const shoe=new THREE.Box3(),pos=cloth.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)if(pos.getY(i)<.14){cloth.getVertexPosition(i,v);cloth.localToWorld(v);shoe.expandByPoint(v);}
    assert.ok(Math.abs(shoe.min.y-SALON_FOOTREST.top)<.012);
   }
  }finally{model.dispose();mat.dispose();}
 }
 assert.equal(designs.size,profiles.length);assert.ok(checked>1000);
 console.log('GENERATED_NPC_GEOMETRY',JSON.stringify({profiles:profiles.length,cheekSamples:checked,minGap}));
});
