import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {SALON_CLIENTS,type SalonClient,type SalonCustomer} from '../shared/salon';
import {salonPose} from './SalonMotion';
import {validGeneratedSalonClient,type GeneratedSalonClient,type GeneratedSalonAppearance} from '../shared/salonGenerated';
import {buildSalonHairGeometry,salonCheekClearance,type SalonHairStyle} from './SalonHair';

// Reuse original Blender exports; each salon instance owns its geometry/materials.
export type SalonDesign={index:number;url:string;extraLength:number;wave:number;cape:number;hair:SalonHairStyle;tint:number;headWidth:number;clothTint?:number};
export const SALON_PILOTS={
 'studio-nina':{index:2,url:new URL('../assets/neighbors/neighbor-03.glb',import.meta.url).href,extraLength:.022,wave:.006,cape:0xb4a7b3,hair:{length:.44,wave:.005,hem:.007,volume:-.004,part:.027,frequency:2.1},tint:0xbba16d,headWidth:.95},
 'studio-liza':{index:8,url:new URL('../assets/neighbors/neighbor-09.glb',import.meta.url).href,extraLength:.024,wave:.014,cape:0x9fa7ae,hair:{length:.56,wave:.024,hem:.018,volume:.009,part:-.018,frequency:4.2},tint:0x493b32,headWidth:1.04},
 'studio-irina':{index:10,url:new URL('../assets/neighbors/neighbor-11.glb',import.meta.url).href,extraLength:.020,wave:.007,cape:0x96a89e,hair:{length:.43,wave:.009,hem:.014,volume:.004,part:-.027,frequency:2.6},tint:0x9b624c,headWidth:1.04},
 'ref-friend':{index:0,url:new URL('../assets/neighbors/neighbor-01.glb',import.meta.url).href,extraLength:.055,wave:.006,cape:0x92a6a4,hair:{length:.305,wave:.007,hem:.009,volume:0,part:0,frequency:3.1},tint:0x805a44,headWidth:1},
 'care-curly':{index:4,url:new URL('../assets/neighbors/neighbor-05.glb',import.meta.url).href,extraLength:.035,wave:.014,cape:0xa499ad,hair:{length:.53,wave:.020,hem:.022,volume:0,part:0,frequency:3.1},tint:0x5d4537,headWidth:1},
 'care-first':{index:2,url:new URL('../assets/neighbors/neighbor-03.glb',import.meta.url).href,extraLength:.018,wave:.008,cape:0xb8a89b,hair:{length:.38,wave:.011,hem:.012,volume:.006,part:-.018,frequency:2.4},tint:0x947651,headWidth:1},
 'care-budget':{index:8,url:new URL('../assets/neighbors/neighbor-09.glb',import.meta.url).href,extraLength:.022,wave:.006,cape:0x8caaa3,hair:{length:.48,wave:.006,hem:.008,volume:-.006,part:.012,frequency:2.1},tint:0x694d3c,headWidth:1},
 'care-color':{index:10,url:new URL('../assets/neighbors/neighbor-11.glb',import.meta.url).href,extraLength:.028,wave:.006,cape:0xbda091,hair:{length:.57,wave:.007,hem:.008,volume:-.008,part:.006,frequency:2.0},tint:0xd3b080,headWidth:1},
 'care-repeat':{index:0,url:new URL('../assets/neighbors/neighbor-01.glb',import.meta.url).href,extraLength:.012,wave:.005,cape:0x9cadbd,hair:{length:.255,wave:.004,hem:.005,volume:-.012,part:-.018,frequency:2.2},tint:0xbba16d,headWidth:.94},
 'care-return':{index:12,url:new URL('../assets/neighbors/neighbor-13.glb',import.meta.url).href,extraLength:.022,wave:.016,cape:0x9a8d7e,hair:{length:.59,wave:.026,hem:.025,volume:.015,part:-.008,frequency:4.7},tint:0x805a42,headWidth:1},
 'care-bridal':{index:6,url:new URL('../assets/neighbors/neighbor-07.glb',import.meta.url).href,extraLength:.025,wave:.007,cape:0xc0adbb,hair:{length:.58,wave:.012,hem:.010,volume:.001,part:.020,frequency:2.5},tint:0x634737,headWidth:1},
} as const satisfies Record<SalonClient,SalonDesign>;
export type SalonPilot=keyof typeof SALON_PILOTS;
export const isSalonPilot=(id:SalonCustomer):id is SalonPilot=>Object.hasOwn(SALON_PILOTS,id);
export function releaseSalonAsset(scene:THREE.Object3D){
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),skeletons=new Set<THREE.Skeleton>();
 scene.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}if(o instanceof THREE.SkinnedMesh)skeletons.add(o.skeleton);});
 scene.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const s of skeletons)s.dispose();
}
export const loadSalonPilot=(id:SalonPilot)=>new GLTFLoader().loadAsync(SALON_PILOTS[id].url);
const hairColors={black:0x282126,espresso:0x49332c,chestnut:0x70472e,chocolate:0x684037,copper:0xac603c,auburn:0x863e34,darkBlond:0x9b805b,honey:0xbba16d,lightBlond:0xd9bf8e} satisfies Record<GeneratedSalonAppearance['color'],number>;
const clothesColors={cream:0xe4d6be,sage:0x839d8b,navy:0x3f506b,charcoal:0x66636a,rose:0xb98791,denim:0x6080a1,sand:0xb59a7d,plum:0x80627e} satisfies Record<GeneratedSalonAppearance['clothes'],number>;
const lengths={bob:.27,shoulder:.37,medium:.48,long:.59} satisfies Record<GeneratedSalonAppearance['length'],number>;
const forms={
 straight:{wave:.003,hem:.006,volume:-.009,frequency:1.9,opening:0},
 softWave:{wave:.010,hem:.012,volume:.001,frequency:2.7,opening:-.025},
 wave:{wave:.019,hem:.019,volume:.006,frequency:3.8,opening:.025},
 curl:{wave:.026,hem:.023,volume:.010,frequency:4.7,opening:.07},
 volume:{wave:.008,hem:.012,volume:.015,frequency:2.4,opening:-.07}
} satisfies Record<GeneratedSalonAppearance['shape'],{wave:number;hem:number;volume:number;frequency:number;opening:number}>;
export function generatedSalonDesign(profile:GeneratedSalonClient):SalonDesign{
 if(!validGeneratedSalonClient(profile))throw new Error('Invalid generated salon profile');
 const a=profile.appearance,base=Object.values(SALON_PILOTS).find(p=>p.index===a.base);
 if(!base)throw new Error('Missing generated salon base');
 const shape=forms[a.shape],density=a.density==='fine'?-.007:a.density==='thick'?.007:0,part=[-.027,-.015,0,.015,.027][profile.serial%5];
 return {index:base.index,url:base.url,extraLength:.012,wave:shape.wave*.48,cape:clothesColors[a.clothes],clothTint:clothesColors[a.clothes],
  hair:{length:lengths[a.length],wave:shape.wave,hem:shape.hem,volume:shape.volume+density,part,frequency:shape.frequency,opening:shape.opening},
  tint:hairColors[a.color],headWidth:a.faceWidth==='narrow'?.95:a.faceWidth==='wide'?1.04:1};
}
export function loadGeneratedSalonPilot(profile:GeneratedSalonClient){return new GLTFLoader().loadAsync(generatedSalonDesign(profile).url);}
export function createGeneratedSalonPilot(asset:GLTF,profile:GeneratedSalonClient){
 const design=generatedSalonDesign(profile);return createSalonModel(asset,design,design.tint,true,.012);
}
export function createSalonPilot(asset:GLTF,id:SalonPilot){
 return createSalonModel(asset,SALON_PILOTS[id],SALON_CLIENTS[id].color,id!=='ref-friend'&&id!=='care-curly',id==='care-curly'?.015:.012);
}
function createSalonModel(asset:GLTF,design:SalonDesign,color:number,refineEdge:boolean,cheekAmount:number){
 const scene=asset.scene,root=new THREE.Group();
 if(scene.getObjectByName('Resident')?.userData.neighborIndex!==design.index)throw new Error('Salon NPC identity mismatch');
 const joint=(name:string)=>{const b=scene.getObjectByName(name);if(!(b instanceof THREE.Bone))throw new Error('Salon NPC missing '+name);return b;};
 const chest=joint('Chest'),head=joint('Head'),hip=joint('ThighL').position.y;
 const skins=scene.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[];
 const hair=skins.find(m=>m.name.startsWith('Styled_hair')||m.name.startsWith('Styled hair')||(!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor hair')));
 const face=skins.find(m=>m.morphTargetDictionary?.CloseLids!==undefined);
 if(!hair||!face||!(hair.material instanceof THREE.MeshStandardMaterial))throw new Error('Salon NPC hair/face missing');
 const hairDetail=buildSalonHairGeometry(hair,head,design.hair,refineEdge);head.scale.x=design.headWidth;
 const facePos=face.geometry.getAttribute('position'),faceColor=face.geometry.getAttribute('color');
 const bell=(v:number)=>Math.exp(-v*v);
 // Reduce the strong baked-in NPC cheek relief only below the eye socket.
 // Keep original lips, eyes, eyelids and morph targets intact.
 let softened=0;
 for(let i=0;i<facePos.count;i++){
  const x=facePos.getX(i),y=facePos.getY(i)-head.position.y-.016,z=facePos.getZ(i);
  if(z<.065||y>-.028||y<-.101||Math.abs(x)<.062)continue;
  const mask=bell((Math.abs(x)-.105)/.032)*bell((y+.054)/.027)*THREE.MathUtils.smoothstep(z,.065,.115);
  const amount=mask*cheekAmount;
  facePos.setZ(i,z-amount);softened+=Number(amount>.002);
  if(faceColor){
   const r=faceColor.getX(i),g=faceColor.getY(i),b=faceColor.getZ(i);
   faceColor.setXYZ(i,r*(1+.025*mask),g*(1+.065*mask),b*(1+.065*mask));
  }
 }
 facePos.needsUpdate=true;faceColor&&(faceColor.needsUpdate=true);
 face.geometry.computeVertexNormals();face.geometry.computeBoundingSphere();
 if(face.material instanceof THREE.MeshStandardMaterial)face.material.roughness=.82;
 const hairMat=hair.material,positions=hair.geometry.getAttribute('position'),colors=hair.geometry.getAttribute('color');
 if(!colors)throw new Error('Salon NPC missing vertex pigment');
 const base=Float32Array.from(positions.array),headY=head.position.y;
 const cheekClearance=salonCheekClearance(face,headY);
 // Uniform seated scale; retain original proportions and a shared hand target.
 const scale=.73/(headY-hip);scene.scale.setScalar(scale);scene.position.y=-hip*scale;root.add(scene);
 const tint=new THREE.Color(color).lerp(new THREE.Color(design.tint),.22),shade=new THREE.Color();
 for(let i=0;i<colors.count;i++){
  const luminance=.2126*colors.getX(i)+.7152*colors.getY(i)+.0722*colors.getZ(i);
  shade.copy(tint).multiplyScalar(THREE.MathUtils.clamp(.64+luminance*1.95,.64,1.10));
  colors.setXYZ(i,shade.r,shade.g,shade.b);
 }
 const basePigment=Float32Array.from(colors.array);colors.needsUpdate=true;hairMat.metalness=0;
 for(const mesh of skins){mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;
  if(design.clothTint!==undefined&&!Array.isArray(mesh.material)&&mesh.material.name.startsWith('Neighbor cloth')&&mesh.material instanceof THREE.MeshStandardMaterial){
   // Preserve the authored fabric shading and shoe details; tint only the clothing region.
   const pigment=mesh.geometry.getAttribute('color'),p=mesh.geometry.getAttribute('position'),t=new THREE.Color(design.clothTint);
   if(pigment){for(let i=0;i<pigment.count;i++){if(p.getY(i)<.16)continue;const lum=.2126*pigment.getX(i)+.7152*pigment.getY(i)+.0722*pigment.getZ(i),k=THREE.MathUtils.clamp(.65+lum*1.25,.65,1.15);pigment.setXYZ(i,t.r*k,t.g*k,t.b*k);}pigment.needsUpdate=true;}
  }
 }
 // Light fabric cape follows Chest, not the stationary chair or the head.
 const sides=48,rows=7,vertices=new Float32Array(rows*(sides+1)*3),indices:number[]=[];
 for(let i=1;i<rows;i++)for(let j=1;j<=sides;j++){const k=i*(sides+1)+j;indices.push(k-sides-2,k-1,k,k-sides-2,k,k-sides-1);}
 const geo=new THREE.BufferGeometry();const capePosition=new THREE.BufferAttribute(vertices,3);geo.setAttribute('position',capePosition);geo.setIndex(indices);
 const cape=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:design.cape,roughness:.93,side:THREE.DoubleSide}));cape.name='Salon fabric cape';cape.receiveShadow=true;chest.add(cape);
 function dressCape(wash:boolean){
  const rings=[
   [headY-.212,.084,.085,.075],
   [headY-.254,.145,.135,.109],
   [headY-.335,.325+(refineEdge?.026:0),.207+(refineEdge?.016:0),.142+(refineEdge?.012:0)],
   [hip+.33,.332+(refineEdge?.024:0),.244+(refineEdge?.016:0),.125+(refineEdge?.012:0)],
   [hip+.21,.337+(refineEdge?.016:0),(wash?.25:.31)+(refineEdge?.012:0),.107],
   [hip+.10,.315,wash?.23:.39,.095],
   [hip+.046,.294,wash?.21:.44,.082],
  ];
  for(const [i,[y,rx,front,back]] of rings.entries())for(let j=0;j<=sides;j++){
   const a=j/sides*Math.PI*2,c=Math.cos(a),fold=Math.sin(a*7+i*.42)*.008*i/6;
   capePosition.setXYZ(i*(sides+1)+j,Math.sin(a)*(rx+fold),y-.012*Math.max(0,c)*i/6,c*((c>0?front:back)+fold));
  }
  capePosition.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 }
 const joints=['L','R'].map(side=>({side,arm:joint('Arm'+side),elbow:joint('Elbow'+side),thigh:joint('Thigh'+side),knee:joint('Knee'+side),ankle:joint('Ankle'+side)}));
 for(const limb of joints){
  limb.thigh.rotation.x=-1.42;limb.knee.rotation.x=1.65;limb.ankle.rotation.x=-.23;
  limb.arm.rotation.z=limb.side==='L'?.10:-.10;
 }
 let capeWash:boolean|undefined;
 const pivot=new THREE.Vector3(0,hip,0),offset=new THREE.Vector3(),target=new THREE.Vector3(),actual=new THREE.Vector3();
 let key='';
 function update(seconds:number,score:number,wash:boolean,working:boolean){
  const pose=salonPose(wash);
  // Static chair/wash alignment depends only on station, not animation time.
  // Leave the per-frame pass to the renderer; recompute the full rig only
  // when the pose changes, preserving the original head contact anchor.
  if(capeWash!==wash){
   capeWash=wash;root.position.set(pose.x,.70,pose.z);dressCape(wash);
   for(const limb of joints){limb.arm.rotation.x=wash?.55:-.15;limb.elbow.rotation.x=wash?-1.0:-.95;}
   chest.rotation.x=pose.tilt;offset.copy(pivot).applyQuaternion(chest.quaternion);chest.position.copy(pivot).sub(offset);
   root.updateMatrixWorld(true);target.set(pose.head.x,pose.head.y,pose.head.z);head.getWorldPosition(actual);
   chest.position.add(target.sub(actual).divideScalar(scale));root.updateMatrixWorld(true);
  }
  head.rotation.y=working?0:.025*Math.sin(seconds*.65);
  const smooth=THREE.MathUtils.clamp(score/100,0,1),k=score+':'+wash;
  if(k!==key){key=k;
   for(let i=0;i<positions.count;i++){
    const x=base[3*i],y=base[3*i+1],z=base[3*i+2];
    if(i<hairDetail.scalp){positions.setXYZ(i,x,y,z);continue;}
    const tip=THREE.MathUtils.smoothstep(headY+.075-y,.06,.42);
    // Keep scalp/root and wave identity, refine length, silhouette and sheen.
    const fly=(1-smooth)*tip*(wash?.25:1);
    // Dry, unconditioned ends have more irregular spread; retain the
    // individual wave profile and length instead of straightening everyone.
    const texture=design.wave+.008;
    let px=x*(1+.22*fly)+texture*Math.sin(y*41+x*23)*fly,py=y-design.extraLength*tip,pz=z*(1+.19*fly)+texture*Math.cos(y*37+x*17)*fly;
    const polish=1-.12*(1-smooth)*tip;
    colors.setXYZ(i,basePigment[i*colors.itemSize]*polish,basePigment[i*colors.itemSize+1]*polish,basePigment[i*colors.itemSize+2]*polish);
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
    // Adapt the side of each curtain to its own actual face.
    // Evaluate after wash/treatment deformation so every pose is protected.
    if(cheekClearance){
     const push=cheekClearance(px,py,pz,i-hairDetail.scalp<hairDetail.curtainVertices/2);
     if(push>0){const radius=Math.hypot(px,pz+.02);px+=px/radius*push;pz+=(pz+.02)/radius*push;}
    }
    positions.setXYZ(i,px,py,pz);
   }
   positions.needsUpdate=true;colors.needsUpdate=true;hair!.geometry.computeVertexNormals();hairMat.roughness=wash?.75:.91-.52*smooth;
  }
  const weights=face!.morphTargetInfluences!,dict=face!.morphTargetDictionary!;
  const blink=Math.max(0,1-Math.abs(seconds%4.8-.22)/.13);
  weights[dict.CloseLids]=wash?.8:blink;
  if(dict.Smile!==undefined)weights[dict.Smile]=working?.06:.12+.12*smooth;
 }
 return {root,head,hair,face,scale,hairDetail,softened,update,dispose:()=>{root.removeFromParent();releaseSalonAsset(scene);}};
}
