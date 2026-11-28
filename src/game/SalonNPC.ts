import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {SALON_CLIENTS,type SalonClient} from '../shared/salon';
import {salonPose} from './SalonMotion';

// Reuse original Blender exports; each salon instance owns its geometry/materials.
export const SALON_PILOTS={
 'ref-friend':{index:0,url:new URL('../assets/neighbors/neighbor-01.glb',import.meta.url).href,extraLength:.055,wave:.006,cape:0x92a6a4},
 'care-curly':{index:4,url:new URL('../assets/neighbors/neighbor-05.glb',import.meta.url).href,extraLength:.035,wave:.014,cape:0xa499ad},
} as const;
export type SalonPilot=keyof typeof SALON_PILOTS;
export const isSalonPilot=(id:SalonClient):id is SalonPilot=>Object.hasOwn(SALON_PILOTS,id);
export function releaseSalonAsset(scene:THREE.Object3D){
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),skeletons=new Set<THREE.Skeleton>();
 scene.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}if(o instanceof THREE.SkinnedMesh)skeletons.add(o.skeleton);});
 scene.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const s of skeletons)s.dispose();
}
export const loadSalonPilot=(id:SalonPilot)=>new GLTFLoader().loadAsync(SALON_PILOTS[id].url);
export function createSalonPilot(asset:GLTF,id:SalonPilot){
 const scene=asset.scene,design=SALON_PILOTS[id],root=new THREE.Group();
 if(scene.getObjectByName('Resident')?.userData.neighborIndex!==design.index)throw new Error('Salon NPC identity mismatch');
 const joint=(name:string)=>{const b=scene.getObjectByName(name);if(!(b instanceof THREE.Bone))throw new Error('Salon NPC missing '+name);return b;};
 const chest=joint('Chest'),head=joint('Head'),hip=joint('ThighL').position.y;
 const skins=scene.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[];
 const hair=skins.find(m=>m.name.startsWith('Styled_hair')||m.name.startsWith('Styled hair')||(!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor hair')));
 const face=skins.find(m=>m.morphTargetDictionary?.CloseLids!==undefined);
 if(!hair||!face||!(hair.material instanceof THREE.MeshStandardMaterial))throw new Error('Salon NPC hair/face missing');
 const hairMat=hair.material,positions=hair.geometry.getAttribute('position'),colors=hair.geometry.getAttribute('color');
 if(!colors)throw new Error('Salon NPC missing vertex pigment');
 const base=Float32Array.from(positions.array),headY=head.position.y;
 // Uniform seated scale; retain original proportions and a shared hand target.
 const scale=.73/(headY-hip);scene.scale.setScalar(scale);scene.position.y=-hip*scale;root.add(scene);
 const tint=new THREE.Color(SALON_CLIENTS[id].color),shade=new THREE.Color();
 for(let i=0;i<colors.count;i++){
  const luminance=.2126*colors.getX(i)+.7152*colors.getY(i)+.0722*colors.getZ(i);
  shade.copy(tint).multiplyScalar(THREE.MathUtils.clamp(.56+luminance*2.7,.58,1.22));
  colors.setXYZ(i,shade.r,shade.g,shade.b);
 }
 colors.needsUpdate=true;hairMat.metalness=0;
 for(const mesh of skins){mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;}
 // Light fabric cape follows Chest, not the stationary chair or the head.
 const rings=[[headY-.20,.083,.073],[headY-.28,.19,.12],[headY-.38,.255,.17],[hip+.23,.26,.23],[hip+.10,.235,.25]];
 const vertices:number[]=[],indices:number[]=[],sides=40;
 for(const [i,[y,rx,rz]] of rings.entries())for(let j=0;j<=sides;j++){
  const a=j/sides*Math.PI*2,fold=Math.sin(a*7+i*.42)*.008*i/4;
  vertices.push(Math.sin(a)*(rx+fold),y-.035*Math.max(0,Math.cos(a))*i/4,Math.cos(a)*(rz+fold)+.025*i/4);
  if(i&&j){const k=i*(sides+1)+j;indices.push(k-sides-2,k-1,k,k-sides-2,k,k-sides-1);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
 const cape=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:design.cape,roughness:.92,side:THREE.DoubleSide}));cape.name='Salon fabric cape';cape.receiveShadow=true;chest.add(cape);
 for(const side of ['L','R']){
  joint('Thigh'+side).rotation.x=-1.42;joint('Knee'+side).rotation.x=1.65;joint('Ankle'+side).rotation.x=-.23;
  joint('Arm'+side).rotation.x=-.24;joint('Arm'+side).rotation.z=side==='L'?.10:-.10;joint('Elbow'+side).rotation.x=-1.20;
 }
 const pivot=new THREE.Vector3(0,hip,0),offset=new THREE.Vector3(),target=new THREE.Vector3(),actual=new THREE.Vector3();
 let key='';
 function update(seconds:number,score:number,wash:boolean,working:boolean){
  const pose=salonPose(wash);root.position.set(pose.x,.70,pose.z);
  chest.rotation.x=pose.tilt;offset.copy(pivot).applyQuaternion(chest.quaternion);chest.position.copy(pivot).sub(offset);
  head.rotation.y=working?0:.025*Math.sin(seconds*.65);
  // Align the original head bone to the existing common contact anchor.
  root.updateMatrixWorld(true);target.set(pose.head.x,pose.head.y,pose.head.z);head.getWorldPosition(actual);
  chest.position.add(target.sub(actual).divideScalar(scale));root.updateMatrixWorld(true);
  const smooth=THREE.MathUtils.clamp(score/100,0,1),k=score+':'+wash;
  if(k!==key){key=k;
   for(let i=0;i<positions.count;i++){
    const x=base[3*i],y=base[3*i+1],z=base[3*i+2],tip=THREE.MathUtils.smoothstep(headY+.075-y,.06,.42);
    // Keep scalp/root and wave identity, refine length, silhouette and sheen.
    const fly=(1-smooth)*tip*(wash?.25:1);
    let px=x*(1+.075*fly)+design.wave*Math.sin(y*31+x*9)*fly,py=y-design.extraLength*tip,pz=z*(1+.11*fly)+design.wave*Math.cos(y*26)*fly;
    if(wash){
      // In the reclined pose, untucked long hair otherwise runs towards the
      // chair back and ceramic front lip. Drape the lower length into the bowl.
      const bend=THREE.MathUtils.smoothstep(headY-py,.065,.30);
      const c=Math.cos(pose.tilt),s=Math.sin(pose.tilt),dy=py-headY,dz=pz-head.position.z;
      let wy=pose.head.y+scale*(dy*c-dz*s),wz=pose.head.z+scale*(dy*s+dz*c);
      wz=THREE.MathUtils.lerp(wz,pose.z-.61+THREE.MathUtils.clamp(wz-(pose.z-.61),-.23,.16),bend);
      const radius=Math.hypot(px*scale/.425,(wz-(pose.z-.61))/.32);
      const floor=.77+.14*THREE.MathUtils.smoothstep(radius,.48,.90);
      wy=THREE.MathUtils.lerp(wy,Math.max(wy,floor+.022),bend);
      const a=(wy-pose.head.y)/scale,b=(wz-pose.head.z)/scale;
      py=headY+a*c+b*s;pz=head.position.z-a*s+b*c;
    }
    positions.setXYZ(i,px,py,pz);
   }
   positions.needsUpdate=true;hair!.geometry.computeVertexNormals();hairMat.roughness=wash?.78:.83-.40*smooth;
  }
  const weights=face!.morphTargetInfluences!,dict=face!.morphTargetDictionary!;
  const blink=Math.max(0,1-Math.abs(seconds%4.8-.22)/.13);
  weights[dict.CloseLids]=wash?.8:blink;
  if(dict.Smile!==undefined)weights[dict.Smile]=working?.06:.12+.12*smooth;
 }
 return {root,head,hair,face,scale,update,dispose:()=>{root.removeFromParent();releaseSalonAsset(scene);}};
}
