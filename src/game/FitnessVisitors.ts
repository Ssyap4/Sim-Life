import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {approachFor,floorFor,placeObstacles,stationById,type Point} from '../shared/locations';
import {findRoute,nearestClearPoint} from './navigation';
const floor=floorFor('fitness'),blocks=placeObstacles('fitness');
const assets=[new URL('../assets/neighbors/neighbor-02.glb',import.meta.url).href,new URL('../assets/neighbors/neighbor-04.glb',import.meta.url).href];
const choices=['fitness-treadmill-a','fitness-mat-b','fitness-treadmill-b','fitness-mat-a'];
const bases=[nearestClearPoint({x:-.55,z:5.6},blocks,floor)!,nearestClearPoint({x:.65,z:5.6},blocks,floor)!];
export function fitnessVisitorStations(blocked:readonly string[],minute:number,coaches:number,cycle=0){
 if(minute%1440<420||minute%1440>=1320)return [];
 const order=choices.map((_,i)=>choices[(i+cycle%choices.length)%choices.length]);
 return order.filter(id=>!blocked.includes(id)).slice(0,Math.max(0,Math.min(2,3-coaches)));
}
type Visitor={base:Point;root:THREE.Group;model:THREE.Group;bones:Map<string,THREE.Bone>;face?:THREE.SkinnedMesh;current:Point;path:Point[];target?:string;phase:string;last?:number;poseAt:number;restUntil:number};
export function buildFitnessVisitors(parent:THREE.Group){
 const guests=new Map<number,Visitor>(),pending=new Set<number>(),failed=new Set<number>();let disposed=false;
 const mount=(i:number,a:GLTF)=>{
  if(disposed||guests.has(i)){releaseSalonAsset(a.scene);return;}
  const root=new THREE.Group(),model=a.scene,bones=new Map<string,THREE.Bone>();let face:THREE.SkinnedMesh|undefined;
  root.name='PULSE visitor '+i;root.add(model);root.visible=false;model.scale.setScalar(.96);
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;}});
  const base=bases[i];root.position.set(base.x,0,base.z);parent.add(root);guests.set(i,{base,root,model,bones,face,current:{...base},path:[],phase:'idle',poseAt:-Infinity,restUntil:i*3});
 };
 const hide=(m:Visitor,seconds:number)=>{m.root.visible=false;m.target=undefined;m.path=[];m.current={...m.base};m.root.position.set(m.base.x,0,m.base.z);m.phase='idle';m.restUntil=seconds+3;};
 const update=(seconds:number,blocked:readonly string[]=[],minute=720,coaches=0,people:readonly Point[]=[])=>{
  const desired=fitnessVisitorStations(blocked,minute,coaches,Math.floor(seconds/50));
  for(let i=0;i<assets.length;i++){
   const wanted=desired[i],m=guests.get(i);
   if(!m){if(wanted&&!pending.has(i)&&!failed.has(i)&&typeof document!=='undefined'){pending.add(i);void new GLTFLoader().loadAsync(assets[i]).then(a=>mount(i,a)).catch(e=>{failed.add(i);console.warn('PULSE visitor asset',e);}).finally(()=>pending.delete(i));}continue;}
   const dt=m.last===undefined?0:Math.min(.10,Math.max(0,seconds-m.last));m.last=seconds;
   if(m.target&&(!wanted||blocked.includes(m.target)||desired.indexOf(m.target)!==i)){hide(m,seconds);continue;}
   if(!wanted||seconds<m.restUntil)continue;
   if(!m.target){const station=stationById('fitness',wanted)!,approach=approachFor(station,i?'alina':'vlad'),path=findRoute(m.base,approach,blocks,floor);if(!path)continue;m.target=wanted;m.path=path;m.phase='walking';m.root.visible=true;}
   const station=stationById('fitness',m.target)!;
   let moving=false;
   if(m.path.length){const p=m.path[0],dx=p.x-m.current.x,dz=p.z-m.current.z,d=Math.hypot(dx,dz),step=1.45*dt;
    if(d<=step+.008){m.current={...p};m.path.shift();}else{m.current.x+=dx/d*step;m.current.z+=dz/d*step;m.root.rotation.y=Math.atan2(dx,dz);moving=true;}}
   if(!m.path.length&&m.phase==='walking'){m.phase='mounting';}
   const treadmill=m.target.includes('treadmill'),x=station.center.x,z=station.center.z+(treadmill?.1:0),y=treadmill?.28:.04;
   if(m.phase==='mounting'){const dx=x-m.current.x,dz=z-m.current.z,d=Math.hypot(dx,dz),step=dt*1.1;if(d<=step+.01){m.current={x,z};m.phase='exercise';}else{m.current.x+=dx/d*step;m.current.z+=dz/d*step;moving=true;}m.root.rotation.y=treadmill?Math.PI:0;m.root.position.y=THREE.MathUtils.lerp(m.root.position.y,y,dt*4);}
   if(m.phase==='exercise'){m.root.rotation.y=treadmill?Math.PI:0;m.root.position.y=y;}
   // Background guests are expendable; never push through players or coaches.
   const crowded=people.some(p=>Math.hypot(p.x-m.current.x,p.z-m.current.z)<.78)||[...guests.values()].some(other=>other!==m&&other.root.visible&&Math.hypot(other.current.x-m.current.x,other.current.z-m.current.z)<.70);
   if(crowded){hide(m,seconds);continue;}
   m.root.position.x=m.current.x;m.root.position.z=m.current.z;
   if(seconds-m.poseAt<.085&&seconds>=m.poseAt)continue;m.poseAt=seconds;
   const t=seconds+i*1.6,exercise=m.phase==='exercise',gait=moving||exercise&&treadmill?Math.sin(t*(exercise?10:7)):0;
   const rot=(n:string,x:number,z=0)=>m.bones.get(n)?.rotation.set(x,0,z);
   rot('ThighL',-.32*gait);rot('ThighR',.32*gait);rot('KneeL',Math.max(0,gait)*.55);rot('KneeR',Math.max(0,-gait)*.55);rot('AnkleL',-.20*Math.max(0,gait));rot('AnkleR',-.20*Math.max(0,-gait));
   rot('ArmL',.24*gait,.10);rot('ArmR',-.24*gait,-.10);rot('ElbowL',exercise&&treadmill?-.65:0);rot('ElbowR',exercise&&treadmill?-.65:0);
   if(exercise&&!treadmill){const wave=.5+.5*Math.sin(t*.9);rot('ArmL',-.25,.35+wave*.9);rot('ArmR',-.25,-.35-wave*.9);rot('Head',.08*Math.sin(t*.9));}else rot('Head',.04*Math.sin(t*.8));
   if(m.face?.morphTargetInfluences&&m.face.morphTargetDictionary){const p=t%4.5;m.face.morphTargetInfluences[m.face.morphTargetDictionary.CloseLids]=p<.18?Math.sin(p/.18*Math.PI):0;}
  }
 };
 return {mount,update,snapshot:()=>[...guests.entries()].map(([index,m])=>({index,visible:m.root.visible,phase:m.phase,station:m.target,position:{...m.current}})),dispose:()=>{disposed=true;for(const m of guests.values()){releaseSalonAsset(m.model);m.root.removeFromParent();}guests.clear();}};
}
