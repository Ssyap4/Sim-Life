import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import type {DevStudioSpecialist} from '../shared/devStudio';
import {releaseSalonAsset} from './SalonNPC';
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
 // Refine the original curls into a closer cropped silhouette; the bun gets
 // a narrower, tidier contour. Keep original scalp/face edge and skin weights.
 let shaped=0;for(let i=0;i<hp.count;i++){let x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i);const top=THREE.MathUtils.smoothstep(y-head.position.y,.07,.29),rear=id==='qa'?THREE.MathUtils.smoothstep(-z,.12,.24):0;if(top+rear>.01)shaped++;hp.setXYZ(i,x*(1-.09*top-.06*rear),y-.033*top,z*(1-.045*top-.10*rear));}
 hp.needsUpdate=true;hair.geometry.computeVertexNormals();hair.geometry.computeBoundingSphere();
 for(const m of skins){m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);m.castShadow=false;m.receiveShadow=true;}
 root.name='studio-employee-'+id;root.add(scene);root.position.set(design.x,.625-hip*design.scale,2.15+.54);root.rotation.y=Math.PI;scene.scale.setScalar(design.scale);
 const limbs=['L','R'].map(side=>({arm:joint('Arm'+side),elbow:joint('Elbow'+side),wrist:joint('Wrist'+side),thigh:joint('Thigh'+side),knee:joint('Knee'+side),ankle:joint('Ankle'+side)}));
 for(const l of limbs){l.thigh.rotation.x=-1.12;l.knee.rotation.x=1.20;l.ankle.rotation.x=-.08;}
 let last=-Infinity;const report={source:'neighbor-'+String(design.index+1).padStart(2,'0')+'.glb',shaped,meshes:skins.length,contact:0,feet:0};
 const update=(seconds:number,working=false)=>{if(seconds-last<.075&&seconds>=last)return;last=seconds;head.rotation.x=.075+.026*Math.sin(seconds*.74);head.rotation.y=.035*Math.sin(seconds*.45+(id==='qa'?1.7:0));root.updateMatrixWorld(true);let error=0;
  limbs.forEach((l,i)=>{const t=seconds*(working?9:5)+i*1.8;const target=new THREE.Vector3(design.x+(i===0?.135:-.135)+.012*Math.sin(t*.7),.954+.012*Math.max(0,Math.sin(t)),2.15+.15+.013*Math.cos(t));error=Math.max(error,solveArm(l.arm,l.elbow,l.wrist,target));});
  root.updateMatrixWorld(true);report.contact=error;report.feet=Math.min(...limbs.map(l=>l.ankle.getWorldPosition(new THREE.Vector3()).y));
  const weights=face.morphTargetInfluences!,dict=face.morphTargetDictionary!,phase=(seconds+(id==='qa'?1.4:0))%4.7;weights[dict.CloseLids]=phase<.2?Math.sin(phase/.2*Math.PI):0;if(dict.Smile!==undefined)weights[dict.Smile]=.06;
 };
 update(0);return {root,update,report,dispose:()=>releaseSalonAsset(root)};
}
export function buildDevStudioEmployees(parent:THREE.Group){
 const models=new Map<DevStudioSpecialist,ReturnType<typeof createDevStudioEmployee>>(),pending=new Set<DevStudioSpecialist>(),failed=new Set<DevStudioSpecialist>();let disposed=false;
 const mount=(id:DevStudioSpecialist,asset:GLTF)=>{if(disposed){releaseSalonAsset(asset.scene);return;}let model:ReturnType<typeof createDevStudioEmployee>;try{model=createDevStudioEmployee(asset,id);}catch(e){releaseSalonAsset(asset.scene);failed.add(id);throw e;}models.set(id,model);parent.add(model.root);};
 const update=(seconds:number,expanded:boolean,team:Partial<Record<DevStudioSpecialist,true>>|undefined,working:boolean)=>{for(const id of Object.keys(designs) as DevStudioSpecialist[]){const active=expanded&&team?.[id]===true,m=models.get(id);if(m){m.root.visible=active;if(active)m.update(seconds,working);}else if(active&&typeof document!=='undefined'&&!pending.has(id)&&!failed.has(id)){pending.add(id);void new GLTFLoader().loadAsync(designs[id].url).then(a=>mount(id,a)).catch(e=>{failed.add(id);console.warn('Studio NPC asset',id,e);}).finally(()=>pending.delete(id));}}};
 const snapshot=()=>Object.fromEntries((Object.keys(designs) as DevStudioSpecialist[]).map(id=>[id,{ready:models.has(id),visible:models.get(id)?.root.visible===true,failed:failed.has(id),...models.get(id)?.report}]));
 return {update,mount,snapshot,dispose:()=>{disposed=true;for(const m of models.values())m.dispose();models.clear();}};
}
