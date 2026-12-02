import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {floorFor,placeObstacles,type Point} from '../shared/locations';
import {findRoute} from './navigation';
type VisitorId='clerk'|'guest-a'|'guest-b';
const ids=['clerk','guest-a','guest-b'] as const;
const floor=floorFor('market'),blocks=placeObstacles('market');
const assets={clerk:new URL('../assets/neighbors/neighbor-09.glb',import.meta.url).href,'guest-a':new URL('../assets/neighbors/neighbor-02.glb',import.meta.url).href,'guest-b':new URL('../assets/neighbors/neighbor-04.glb',import.meta.url).href};
export const MARKET_VISITOR_STOPS={
 'guest-a':[{x:-6,z:-5.39},{x:-2,z:-2.34},{x:0,z:2.71},{x:-2.75,z:3.9}],
 'guest-b':[{x:6,z:-2.34},{x:2,z:-5.39},{x:4.1,z:3.07},{x:6.8,z:.71}]
} satisfies Record<'guest-a'|'guest-b',Point[]>;
export function marketVisitorRoute(from:Point,to:Point){return findRoute(from,to,blocks,floor);}
export function marketVisitorClear(p:Point,people:readonly Point[]){return people.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>.85);}
type Visitor={root:THREE.Group;model:THREE.Group;bones:Map<string,THREE.Bone>;face?:THREE.SkinnedMesh;point:Point;path:Point[];stop:number;rest:number;last:number;pose:number;moving:boolean};
export function buildMarketVisitors(parent:THREE.Group){
 const guests=new Map<VisitorId,Visitor>(),pending=new Set<VisitorId>(),failed=new Set<VisitorId>();let disposed=false;
 const mount=(id:VisitorId,a:GLTF)=>{
  if(disposed||guests.has(id)){releaseSalonAsset(a.scene);return;}
  const root=new THREE.Group(),model=a.scene,bones=new Map<string,THREE.Bone>();let face:THREE.SkinnedMesh|undefined;
  root.name='Supermarket '+id;root.add(model);root.visible=false;
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;
   if(id==='clerk'&&!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position');if(c&&p){const top=new THREE.Color(0x466878),bottom=new THREE.Color(0x354752);for(let i=0;i<c.count;i++){const shade=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=bottom.clone().lerp(top,THREE.MathUtils.smoothstep(p.getY(i),.82,1.05)).multiplyScalar(THREE.MathUtils.clamp(.75+shade,.75,1.12));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}}
  }});
  const point=id==='clerk'?{x:.17,z:.80}:MARKET_VISITOR_STOPS[id][0];root.position.set(point.x,0,point.z);parent.add(root);guests.set(id,{root,model,bones,face,point:{...point},path:[],stop:0,rest:0,last:-1,pose:-Infinity,moving:false});
 };
 const update=(seconds:number,people:readonly Point[]=[],minute=720)=>{
  for(const id of ids){
   const wanted=id==='clerk'||(minute%1440>=480&&minute%1440<1320),m=guests.get(id);
   if(!m){if(wanted&&!pending.has(id)&&!failed.has(id)&&typeof document!=='undefined'){pending.add(id);void new GLTFLoader().loadAsync(assets[id]).then(a=>mount(id,a)).catch(()=>failed.add(id)).finally(()=>pending.delete(id));}continue;}
   const dt=m.last<0?0:Math.min(.10,Math.max(0,seconds-m.last));m.last=seconds;
   if(!wanted){m.root.visible=false;continue;}
   const others=[...guests.values()].filter(o=>o!==m&&o.root.visible).map(o=>o.point),avoid=[...people,...others];
   m.root.visible=id==='clerk'||marketVisitorClear(m.point,avoid);m.moving=false;
   if(id!=='clerk'&&m.root.visible){
    const stops=MARKET_VISITOR_STOPS[id];
    if(!m.path.length&&seconds>=m.rest){const next=(m.stop+1)%stops.length;const path=marketVisitorRoute(m.point,stops[next]);if(path){m.stop=next;m.path=path;m.rest=seconds+9;}else m.rest=seconds+5;}
    if(m.path.length){const p=m.path[0],dx=p.x-m.point.x,dz=p.z-m.point.z,d=Math.hypot(dx,dz),step=1.25*dt;const q=d<=step+.008?{...p}:{x:m.point.x+dx/d*step,z:m.point.z+dz/d*step};if(marketVisitorClear(q,avoid)){m.point=q;m.moving=d>step+.008;if(d<=step+.008){m.path.shift();if(!m.path.length)m.rest=seconds+5;}else m.root.rotation.y=Math.atan2(dx,dz);}}
    else m.root.rotation.y=Math.PI+.10*Math.sin(seconds*.28);
   }
   m.root.position.set(m.point.x,0,m.point.z);
   if(seconds-m.pose<.09&&seconds>=m.pose)continue;m.pose=seconds;
   const t=seconds+(id==='guest-b'?1.5:0),gait=m.moving?Math.sin(t*7):0;
   const rot=(n:string,x:number,z=0)=>m.bones.get(n)?.rotation.set(x,0,z);
   rot('ThighL',-.30*gait);rot('ThighR',.30*gait);rot('KneeL',Math.max(0,gait)*.48);rot('KneeR',Math.max(0,-gait)*.48);
   rot('ArmL',.24*gait,.08);rot('ArmR',id==='clerk'?-.30-.16*Math.sin(t*1.7):m.moving?-.24*gait:-.16-.17*Math.sin(t*.8),-.08);rot('ElbowL',0);rot('ElbowR',id==='clerk'?-.65:m.moving?0:-.23);rot('Head',.035*Math.sin(t*.9));
   if(m.face?.morphTargetInfluences&&m.face.morphTargetDictionary){const p=t%4.5;m.face.morphTargetInfluences[m.face.morphTargetDictionary.CloseLids]=p<.18?Math.sin(p/.18*Math.PI):0;}
  }
 };
 return {update,ready:()=>guests.get('clerk')?.root.visible===true,snapshot:()=>ids.map(id=>({id,ready:guests.has(id),visible:guests.get(id)?.root.visible??false,position:guests.get(id)?.point??null,moving:guests.get(id)?.moving??false,failed:failed.has(id)})),dispose:()=>{disposed=true;for(const m of guests.values()){releaseSalonAsset(m.model);m.root.removeFromParent();}guests.clear();}};
}
