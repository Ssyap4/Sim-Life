import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import type {DevStudioSpecialist} from '../shared/devStudio';
import {releaseSalonAsset} from './SalonNPC';
import {fitHairRoots} from './HairRoots';
import {deskHandRotation} from './DeskHandPose';
const designs={
 frontend:{name:'Михаил',index:5,url:new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href,x:2.35,scale:.90,top:0x355d78,bottom:0x363e49,hair:0x392f2a},
 qa:{name:'Дарья',index:6,url:new URL('../assets/neighbors/neighbor-07.glb',import.meta.url).href,x:4.45,scale:.95,top:0xc2aa92,bottom:0x3e4c5a,hair:0x6a4835},
} as const;
export const DEV_STUDIO_NPC_DESIGNS=designs;
const down=new THREE.Vector3(0,-1,0);
// A two-link elbow solve against the actual Blender skeleton, not a separate
// proxy hand. Keep the elbow below the shoulder and wrists above the keys.
function solveArm(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Bone,target:THREE.Vector3){
 const shoulder=arm.position,desired=arm.parent!.worldToLocal(target.clone()),dir=desired.sub(shoulder),l1=elbow.position.length(),l2=wrist.position.length();
 const distance=THREE.MathUtils.clamp(dir.length(),Math.abs(l1-l2)+.0001,l1+l2-.0001);dir.normalize();
 const along=(distance*distance+l1*l1-l2*l2)/(2*distance),height=Math.sqrt(Math.max(0,l1*l1-along*along));
 const bend=down.clone().addScaledVector(dir,-down.dot(dir)).normalize();
 arm.quaternion.setFromUnitVectors(down,dir.clone().multiplyScalar(along).addScaledVector(bend,height).normalize());arm.updateMatrixWorld(true);
 const lower=arm.worldToLocal(target.clone()).sub(elbow.position).normalize();elbow.quaternion.setFromUnitVectors(down,lower);elbow.updateMatrixWorld(true);
 return wrist.getWorldPosition(new THREE.Vector3()).distanceTo(target);
}
export function createDevStudioEmployee(asset:GLTF,id:DevStudioSpecialist){
 const design=designs[id],scene=asset.scene,root=new THREE.Group(),resident=scene.getObjectByName('Resident');
 if(resident?.userData.neighborIndex!==design.index)throw new Error('Studio NPC identity mismatch');
 const joint=(name:string)=>{const j=scene.getObjectByName(name);if(!(j instanceof THREE.Bone))throw new Error('Studio NPC bone '+name);return j;};
 const head=joint('Head'),hip=joint('ThighL').position.y,skins=scene.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[];
 const cloth=skins.find(m=>!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor cloth')),hair=skins.find(m=>m.name.startsWith('Styled_hair')||m.name.startsWith('Styled hair')||(!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor hair'))),face=skins.find(m=>m.morphTargetDictionary?.CloseLids!==undefined);
 if(!cloth||!hair||!face)throw new Error('Studio NPC missing authored meshes');
 const pigment=(mesh:THREE.SkinnedMesh,paint:(i:number,v:number)=>THREE.Color)=>{const c=mesh.geometry.getAttribute('color');if(!c)throw new Error('Studio NPC missing baked pigments');for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=paint(i,light);c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;};
 const cp=cloth.geometry.getAttribute('position'),top=new THREE.Color(design.top),bottom=new THREE.Color(design.bottom);
 pigment(cloth,(i,v)=>bottom.clone().lerp(top,THREE.MathUtils.smoothstep(cp.getY(i),hip-.025,hip+.16)).multiplyScalar(THREE.MathUtils.clamp(.66+v*1.35,.67,1.22)));
 const hp=hair.geometry.getAttribute('position'),hairTint=new THREE.Color(design.hair);
 pigment(hair,(_i,v)=>hairTint.clone().multiplyScalar(THREE.MathUtils.clamp(.70+v*2,.70,1.18)));
 // Preserve and refine the connected Blender scalp independently of its
 // disconnected curl/bun locks. Compressing the entire hairstyle exposes skin.
 const index=hair.geometry.index;if(!index)throw new Error('Studio NPC requires indexed hair');
 const parents=Array.from({length:hp.count},(_,i)=>i),find=(i:number):number=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;};
 for(let i=0;i<index.count;i+=3){const a=find(index.getX(i));parents[find(index.getX(i+1))]=a;parents[find(index.getX(i+2))]=a;}
 const components=new Map<number,number[]>();for(let i=0;i<hp.count;i++){const k=find(i),list=components.get(k);if(list)list.push(i);else components.set(k,[i]);}
 const groups=[...components.values()].sort((a,b)=>b.length-a.length),scalp=groups[0],h=head.position.y;
 const center=new THREE.Vector3(0,h+.025,-.02);let shaped=0;
 for(const i of scalp){const x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i),crown=THREE.MathUtils.smoothstep(y-h,.045,.165);const swell=1+.025+.065*crown;hp.setXYZ(i,x*swell,center.y+(y-center.y)*swell+.010*crown,center.z+(z-center.z)*swell);shaped++;}
 for(const lock of groups.slice(1)){const c=new THREE.Vector3();for(const i of lock)c.add(new THREE.Vector3(hp.getX(i),hp.getY(i),hp.getZ(i)));c.divideScalar(lock.length);const crop=id==='frontend'?.72:.90;
  const cy=id==='frontend'?c.y-.016:c.y-.002,cz=id==='frontend'?c.z:c.z+.006;
  for(const i of lock){hp.setXYZ(i,c.x+(hp.getX(i)-c.x)*crop,cy+(hp.getY(i)-c.y)*crop,cz+(hp.getZ(i)-c.z)*crop);shaped++;}
 }
 // A small fixed crown lift protects the original scalp surface, not the
 // cheeks or face. All original skin weights, UVs and vertex pigment remain.
 hp.needsUpdate=true;hair.geometry.computeVertexNormals();hair.geometry.computeBoundingSphere();
 if(id==='qa')fitHairRoots(face,hair,head,'qa');
 for(const m of skins){m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);m.castShadow=false;m.receiveShadow=true;}
 root.name='studio-employee-'+id;root.add(scene);root.position.set(design.x,.625-hip*design.scale,2.15+.54);root.rotation.y=Math.PI;scene.scale.setScalar(design.scale);
 const limbs=['L','R'].map(side=>({arm:joint('Arm'+side),elbow:joint('Elbow'+side),wrist:joint('Wrist'+side),thigh:joint('Thigh'+side),knee:joint('Knee'+side),ankle:joint('Ankle'+side)}));
 for(const l of limbs){l.thigh.rotation.x=-1.12;l.knee.rotation.x=1.20;l.ankle.rotation.x=-.08;}
 // The actual shoe mesh is used to establish the sole offset, rather than
 // assuming that the ankle height equals the floor. Keep the pelvis fixed.
 root.updateMatrixWorld(true);const vertex=new THREE.Vector3();
 const soleY=()=>{root.updateMatrixWorld(true);let min=Infinity;for(let i=0;i<cp.count;i++){cloth.getVertexPosition(i,vertex);cloth.localToWorld(vertex);min=Math.min(min,vertex.y);}return min;};
 const soleOffset=limbs[0].ankle.getWorldPosition(new THREE.Vector3()).y-soleY(),floor=.029;
 for(const l of limbs){const upper=l.knee.position.length()*design.scale,lower=l.ankle.position.length()*design.scale,dy=.625-(floor+soleOffset),dz=.38,d=Math.hypot(dy,dz),a=Math.atan2(dz,dy);const bend=Math.acos(THREE.MathUtils.clamp((d*d-upper*upper-lower*lower)/(2*upper*lower),-1,1));const lead=Math.acos(THREE.MathUtils.clamp((upper*upper+d*d-lower*lower)/(2*upper*d),-1,1));l.thigh.rotation.x=-a-lead;l.knee.rotation.x=bend;l.ankle.rotation.x=-(l.thigh.rotation.x+bend);}
 const sole=soleY();
 const wristWorld=new THREE.Quaternion(),wristParent=new THREE.Quaternion();
 let last=-Infinity;const report={source:'neighbor-'+String(design.index+1).padStart(2,'0')+'.glb',shaped,scalpVertices:scalp.length,lockCount:groups.length-1,meshes:skins.length,contact:0,feet:0,sole,mode:'typing' as 'typing'|'mouse'|'reading',mouseWeight:0};
 const update=(seconds:number,working=false)=>{if(seconds-last<.075&&seconds>=last)return;last=seconds;const cycle=((seconds+(id==='qa'?3.1:0))%12+12)%12,mouse=THREE.MathUtils.smoothstep(cycle,5.8,6.6)*(1-THREE.MathUtils.smoothstep(cycle,9.0,9.8)),reading=THREE.MathUtils.smoothstep(cycle,10.0,10.5)*(1-THREE.MathUtils.smoothstep(cycle,11.3,12));report.mode=mouse>.5?'mouse':reading>.5?'reading':'typing';report.mouseWeight=mouse;
 head.rotation.x=.075+.026*Math.sin(seconds*.74)-reading*.045;head.rotation.y=.035*Math.sin(seconds*.45+(id==='qa'?1.7:0))-.055*mouse;root.updateMatrixWorld(true);let error=0;
  limbs.forEach((l,i)=>{const t=seconds*(working?9:5)+i*1.8,typing=(1-reading)*(i===1?1-mouse:1),target=new THREE.Vector3(design.x+(i===0?.135:-.135)+.012*Math.sin(t*.7)*typing,.954+.012*Math.max(0,Math.sin(t))*typing,2.15+.15+.013*Math.cos(t)*typing);if(i===1)target.lerp(new THREE.Vector3(design.x-.34+.010*Math.sin(seconds*2.6),.966,2.15+.19+.009*Math.cos(seconds*2)),mouse);error=Math.max(error,solveArm(l.arm,l.elbow,l.wrist,target));l.elbow.getWorldQuaternion(wristParent).invert();l.wrist.quaternion.copy(deskHandRotation(root.rotation.y,.15,wristWorld).premultiply(wristParent));});
  root.updateMatrixWorld(true);report.contact=error;report.feet=Math.min(...limbs.map(l=>l.ankle.getWorldPosition(new THREE.Vector3()).y));
  const weights=face.morphTargetInfluences!,dict=face.morphTargetDictionary!,phase=(seconds+(id==='qa'?1.4:0))%4.7;weights[dict.CloseLids]=phase<.2?Math.sin(phase/.2*Math.PI):0;if(dict.Smile!==undefined)weights[dict.Smile]=.06;
 };
 update(0);return {root,update,report,dispose:()=>releaseSalonAsset(root)};
}
export function buildDevStudioEmployees(parent:THREE.Group){
 const models=new Map<DevStudioSpecialist,ReturnType<typeof createDevStudioEmployee>>(),pending=new Set<DevStudioSpecialist>(),failed=new Set<DevStudioSpecialist>();let disposed=false;
 const mount=(id:DevStudioSpecialist,asset:GLTF)=>{if(disposed||models.has(id)){releaseSalonAsset(asset.scene);return;}let model:ReturnType<typeof createDevStudioEmployee>;try{model=createDevStudioEmployee(asset,id);}catch(e){releaseSalonAsset(asset.scene);failed.add(id);throw e;}models.set(id,model);parent.add(model.root);};
 const update=(seconds:number,expanded:boolean,team:Partial<Record<DevStudioSpecialist,true>>|undefined,working:boolean)=>{for(const id of Object.keys(designs) as DevStudioSpecialist[]){const active=expanded&&team?.[id]===true,m=models.get(id);if(m){m.root.visible=active;if(active)m.update(seconds,working);}else if(active&&typeof document!=='undefined'&&!pending.has(id)&&!failed.has(id)){pending.add(id);void new GLTFLoader().loadAsync(designs[id].url).then(a=>mount(id,a)).catch(e=>{failed.add(id);console.warn('Studio NPC asset',id,e);}).finally(()=>pending.delete(id));}}};
 const snapshot=()=>Object.fromEntries((Object.keys(designs) as DevStudioSpecialist[]).map(id=>[id,{ready:models.has(id),visible:models.get(id)?.root.visible===true,failed:failed.has(id),...models.get(id)?.report}]));
 return {update,mount,snapshot,dispose:()=>{disposed=true;for(const m of models.values())m.dispose();models.clear();}};
}
