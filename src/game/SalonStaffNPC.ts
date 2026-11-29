import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {createSalonLoadGate} from './SalonLoadGate';
import type {SalonStaffRole} from '../shared/salonStaff';
export const SALON_STAFF_DESIGNS={
 administrator:{index:2,url:new URL('../assets/neighbors/neighbor-03.glb',import.meta.url).href,x:-4.3,z:1.32,yaw:0,scale:.94,top:0xe1c6b7,bottom:0x43584e,hair:0x51382b,deskZ:1.76,deskY:1.045},
 assistant:{index:12,url:new URL('../assets/neighbors/neighbor-13.glb',import.meta.url).href,x:4.65,z:-3.05,yaw:Math.PI,scale:.92,top:0x91aea2,bottom:0x505465,hair:0x8e674b,deskZ:-3.49,deskY:1.00}
} as const;
const down=new THREE.Vector3(0,-1,0);
function solve(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Bone,target:THREE.Vector3){
 const desired=arm.parent!.worldToLocal(target.clone()),dir=desired.sub(arm.position),l1=elbow.position.length(),l2=wrist.position.length(),dist=THREE.MathUtils.clamp(dir.length(),Math.abs(l1-l2)+.0001,l1+l2-.0001);dir.normalize();
 const along=(dist*dist+l1*l1-l2*l2)/(2*dist),height=Math.sqrt(Math.max(0,l1*l1-along*along)),bend=down.clone().addScaledVector(dir,-down.dot(dir)).normalize();
 arm.quaternion.setFromUnitVectors(down,dir.clone().multiplyScalar(along).addScaledVector(bend,height).normalize());arm.updateMatrixWorld(true);
 elbow.quaternion.setFromUnitVectors(down,arm.worldToLocal(target.clone()).sub(elbow.position).normalize());elbow.updateMatrixWorld(true);
 return wrist.getWorldPosition(new THREE.Vector3()).distanceTo(target);
}
export function createSalonStaffModel(asset:GLTF,id:SalonStaffRole){
 const d=SALON_STAFF_DESIGNS[id],scene=asset.scene,root=new THREE.Group(),resident=scene.getObjectByName('Resident');
 if(resident?.userData.neighborIndex!==d.index)throw Error('Salon staff identity mismatch');
 const bone=(n:string)=>{const b=scene.getObjectByName(n);if(!(b instanceof THREE.Bone))throw Error('Missing staff bone '+n);return b;};
 const skins=scene.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[],head=bone('Head'),hip=bone('ThighL').position.y;
 const cloth=skins.find(m=>!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor cloth')),hair=skins.find(m=>m.name.startsWith('Styled_hair')||m.name.startsWith('Styled hair')||(!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor hair'))),face=skins.find(m=>m.morphTargetDictionary?.CloseLids!==undefined);
 if(!cloth||!hair||!face)throw Error('Missing staff authored meshes');
 const cp=cloth.geometry.getAttribute('position'),top=new THREE.Color(d.top),bottom=new THREE.Color(d.bottom),tint=new THREE.Color(d.hair);
 for(const m of [cloth,hair]){const color=m.geometry.getAttribute('color');if(!color)throw Error('Missing staff pigments');for(let i=0;i<color.count;i++){const light=.2126*color.getX(i)+.7152*color.getY(i)+.0722*color.getZ(i),c=m===cloth?bottom.clone().lerp(top,THREE.MathUtils.smoothstep(cp.getY(i),hip-.025,hip+.16)):tint.clone();c.multiplyScalar(THREE.MathUtils.clamp(.68+light*1.35,.68,1.22));color.setXYZ(i,c.r,c.g,c.b);}color.needsUpdate=true;}
 // Preserve the authored scalp and hairstyle geometry, not a proxy head.
 for(const m of skins){m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);m.castShadow=false;m.receiveShadow=true;}
 root.name='salon-staff-'+id;root.add(scene);root.position.set(d.x,0,d.z);root.rotation.y=d.yaw;scene.scale.setScalar(d.scale);
 const arms=['L','R'].map(side=>({arm:bone('Arm'+side),elbow:bone('Elbow'+side),wrist:bone('Wrist'+side)}));
 root.updateMatrixWorld(true);const v=new THREE.Vector3();let sole=Infinity;
 for(let i=0;i<cp.count;i++){cloth.getVertexPosition(i,v);cloth.localToWorld(v);sole=Math.min(sole,v.y);}
 root.position.y+=.029-sole;root.updateMatrixWorld(true);
 const report={source:'neighbor-'+String(d.index+1).padStart(2,'0')+'.glb',meshes:skins.length,sole:.029,contact:0,mode:'idle'};let last=-Infinity;
 const update=(seconds:number,working=false)=>{if(seconds-last<.075&&seconds>=last)return;last=seconds;
  const phase=((seconds+(id==='assistant'?2.4:0))%10+10)%10,rest=THREE.MathUtils.smoothstep(phase,6.8,7.4)*(1-THREE.MathUtils.smoothstep(phase,9,10));
  report.mode=rest>.5?'idle':id==='administrator'?'desk':'preparation';head.rotation.x=.075+.025*Math.sin(seconds*.72)-rest*.05;head.rotation.y=.045*Math.sin(seconds*.43);
  root.updateMatrixWorld(true);let error=0;
  arms.forEach((a,i)=>{const side=i===0?-1:1,sign=id==='administrator'?1:-1,t=seconds*(working?6:3)+i*1.8;
   const target=new THREE.Vector3(d.x+side*.135*sign+.014*Math.sin(t)*(1-rest),d.deskY+.012*Math.sin(t)*Math.sin(t),d.deskZ+.018*Math.cos(t)*(1-rest)*sign);
   // Rest hands at the nearest edge of the work surface.
   target.z-=sign*.05*rest;error=Math.max(error,solve(a.arm,a.elbow,a.wrist,target));});
  root.updateMatrixWorld(true);report.contact=error;
  const dict=face.morphTargetDictionary!,weights=face.morphTargetInfluences!,blink=(seconds+(id==='assistant'?1.5:0))%4.7;weights[dict.CloseLids]=blink<.2?Math.sin(blink/.2*Math.PI):0;if(dict.Smile!==undefined)weights[dict.Smile]=.06;
 };
 update(0);return {root,update,report,dispose:()=>releaseSalonAsset(root)};
}
export type SalonDuty=Partial<Record<SalonStaffRole,boolean>>;
export function buildSalonStaff(parent:THREE.Group){
 const models=new Map<SalonStaffRole,ReturnType<typeof createSalonStaffModel>>(),loading=createSalonLoadGate<SalonStaffRole,GLTF>(a=>releaseSalonAsset(a.scene));let disposed=false;
 const mount=(id:SalonStaffRole,asset:GLTF)=>{if(disposed||models.has(id)){releaseSalonAsset(asset.scene);return;}try{const m=createSalonStaffModel(asset,id);m.root.visible=false;models.set(id,m);parent.add(m.root);}catch(e){releaseSalonAsset(asset.scene);throw e;}};
 const update=(seconds:number,duty:SalonDuty|undefined,working:boolean)=>{if(disposed)return;loading.retain((Object.keys(SALON_STAFF_DESIGNS) as SalonStaffRole[]).filter(id=>duty?.[id]===true));for(const id of Object.keys(SALON_STAFF_DESIGNS) as SalonStaffRole[]){const active=duty?.[id]===true,m=models.get(id);if(m){m.root.visible=active;if(active)m.update(seconds,working);}else if(active&&typeof document!=='undefined'){loading.request(id,seconds,()=>new GLTFLoader().loadAsync(SALON_STAFF_DESIGNS[id].url),a=>mount(id,a));}}};
 const snapshot=()=>Object.fromEntries((Object.keys(SALON_STAFF_DESIGNS) as SalonStaffRole[]).map(id=>[id,{ready:models.has(id),visible:models.get(id)?.root.visible===true,failed:loading.status(id).failed,...models.get(id)?.report}]));
 return {mount,update,snapshot,dispose:()=>{disposed=true;loading.dispose();for(const m of models.values())m.dispose();models.clear();}};
}
