import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {approachFor,floorFor,placeObstacles,stationById,type Point} from '../shared/locations';
import {fitnessExercise} from '../shared/fitness';
import {findRoute,nearestClearPoint,pointIsClear} from './navigation';
import type {CharacterId} from '../shared/protocol';

export type CoachTargets=Partial<Record<CharacterId,string>>;
const roles=['vlad','alina'] as const;
const floor=floorFor('fitness'),obstacles=placeObstacles('fitness');
const assets={vlad:new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href,alina:new URL('../assets/neighbors/neighbor-07.glb',import.meta.url).href};
const bases={vlad:nearestClearPoint({x:-4.8,z:5.0},obstacles,floor)!,alina:nearestClearPoint({x:3.1,z:5.0},obstacles,floor)!};
export function fitnessCoachSpot(id:string,role:CharacterId):Point|undefined{
 const station=stationById('fitness',id);
 if(station?.action.kind!=='fitness'||!fitnessExercise(station.action.facility))return;
 const p=approachFor(station,role),side=role==='vlad'?-1:1;
 const candidates=[{x:p.x+side*.95,z:p.z+.42},{x:p.x-side*.95,z:p.z+.42},{x:p.x,z:p.z+1.15},{x:p.x,z:p.z-1.15}];
 return candidates.find(c=>pointIsClear(c,obstacles,floor)&&Math.hypot(c.x-station.center.x,c.z-station.center.z)>.85&&!!findRoute(bases[role],c,obstacles,floor));
}
export function buildFitnessCoaches(parent:THREE.Group){
 const models=new Map<CharacterId,{root:THREE.Group;model:THREE.Group;bones:Map<string,THREE.Bone>;face?:THREE.SkinnedMesh;current:Point;path:Point[];target?:string;phase:string;last?:number;poseAt:number}>();
 const pending=new Set<CharacterId>(),failed=new Set<CharacterId>();let disposed=false;
 const mount=(role:CharacterId,a:GLTF)=>{
  if(disposed||models.has(role)){releaseSalonAsset(a.scene);return;}
  const root=new THREE.Group(),model=a.scene,bones=new Map<string,THREE.Bone>();root.name='PULSE personal coach '+role;root.add(model);root.visible=false;
  let face:THREE.SkinnedMesh|undefined;
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);});
  model.traverse(o=>{if(!(o instanceof THREE.SkinnedMesh))return;o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);
   if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;
   if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){
    const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position'),hip=bones.get('ThighL')?.position.y??.85;
    if(c){const top=new THREE.Color(role==='vlad'?0x267d75:0x536e9a),bottom=new THREE.Color(0x26373e);
     for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=bottom.clone().lerp(top,THREE.MathUtils.smoothstep(p.getY(i),hip-.025,hip+.16)).multiplyScalar(THREE.MathUtils.clamp(.68+light*1.35,.68,1.18));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}
   }
  });
  const current={...bases[role]};root.position.set(current.x,0,current.z);parent.add(root);
  models.set(role,{root,model,bones,face,current,path:[],phase:'idle',poseAt:-Infinity});
 };
 const update=(seconds:number,targets:CoachTargets={})=>{
  for(const role of roles){
   const wanted=targets[role],m=models.get(role);
   if(!m){if(wanted&&!pending.has(role)&&!failed.has(role)&&typeof document!=='undefined'){pending.add(role);void new GLTFLoader().loadAsync(assets[role]).then(a=>mount(role,a)).catch(e=>{failed.add(role);console.warn('PULSE coach asset',e);}).finally(()=>pending.delete(role));}continue;}
   const dt=m.last===undefined?0:Math.min(.10,Math.max(0,seconds-m.last));m.last=seconds;
   if(wanted!==m.target){m.target=wanted;const spot=wanted?fitnessCoachSpot(wanted,role):bases[role];m.path=spot?findRoute(m.current,spot,obstacles,floor)??[]:[];m.root.visible=!!wanted||m.root.visible;m.phase=wanted?'approaching':'returning';}
   let moving=false;
   if(m.path.length){const target=m.path[0],dx=target.x-m.current.x,dz=target.z-m.current.z,d=Math.hypot(dx,dz),step=1.6*dt;
    if(d<=step+.008){m.current={...target};m.path.shift();}else{m.current.x+=dx/d*step;m.current.z+=dz/d*step;m.root.rotation.y=Math.atan2(dx,dz);moving=true;}}
   m.root.position.set(m.current.x,0,m.current.z);
   if(!m.path.length){if(!wanted){m.root.visible=false;m.phase='idle';}else{m.phase='coaching';const s=stationById('fitness',wanted)!;m.root.rotation.y=Math.atan2(s.center.x-m.current.x,s.center.z-m.current.z);}}
   if(!m.root.visible||seconds-m.poseAt<.075&&seconds>=m.poseAt)continue;m.poseAt=seconds;
   const t=seconds+(role==='alina'?1.1:0),gait=moving?Math.sin(t*8):0;
   const rot=(n:string,x:number,z=0,y=0)=>{m.bones.get(n)?.rotation.set(x,y,z);};
   rot('ThighL',-.28*gait);rot('ThighR',.28*gait);rot('KneeL',Math.max(0,gait)*.42);rot('KneeR',Math.max(0,-gait)*.42);
   rot('AnkleL',-Math.max(0,gait)*.24);rot('AnkleR',-Math.max(0,-gait)*.24);rot('Head',.045*Math.sin(t*.8));
   rot('ArmL',.15*gait,.08);rot('ArmR',-.15*gait,-.08);rot('ElbowL',0);rot('ElbowR',0);
   if(m.phase==='coaching'){
    const s=stationById('fitness',wanted),e=s?.action.kind==='fitness'?fitnessExercise(s.action.facility):undefined;
    const rep=.5+.5*Math.sin(t*1.7),cue=Math.sin(t*2.7),demo=(t%8)<4;
    const legs=s?.action.kind==='fitness'&&['legpress','legextension','legcurl','rack'].includes(s.action.facility);
    if(demo&&legs){rot('ThighL',-.19*rep);rot('ThighR',-.19*rep);rot('KneeL',.38*rep);rot('KneeR',.38*rep);rot('ArmL',-.48,.16);rot('ArmR',-.48,-.16);rot('ElbowL',-.32);rot('ElbowR',-.32);}
    else if(demo&&e?.axis==='strength'){rot('ArmL',-.30,.15);rot('ArmR',-.30,-.15);rot('ElbowL',-.55-.72*rep);rot('ElbowR',-.55-.72*rep);}
    else if(demo&&e?.axis==='flexibility'){rot('ArmL',-.2,.48+.4*rep);rot('ArmR',-.2,-.48-.4*rep);}
    else if(demo&&e?.axis==='endurance'){const pace=Math.sin(t*4.5);rot('ArmL',-.30+.27*pace,.10);rot('ArmR',-.30-.27*pace,-.10);rot('ElbowL',-.8);rot('ElbowR',-.8);}
    else{rot('ArmR',-.60+.14*cue,-.14);rot('ElbowR',-.55-.2*cue);rot('ArmL',-.1,.1);}
    rot('Head',.085+.05*Math.sin(t*2.0));
   }
   if(m.face?.morphTargetInfluences&&m.face.morphTargetDictionary){const p=t%4.6;m.face.morphTargetInfluences[m.face.morphTargetDictionary.CloseLids]=p<.18?Math.sin(p/.18*Math.PI):0;}
  }
 };
 return {mount,update,snapshot:()=>Object.fromEntries(roles.map(role=>{const m=models.get(role);return [role,{ready:!!m,visible:m?.root.visible??false,phase:m?.phase??'unloaded',target:m?.target,position:m?.current,failed:failed.has(role)}]})),dispose:()=>{disposed=true;for(const m of models.values()){releaseSalonAsset(m.model);m.root.removeFromParent();}models.clear();}};
}
