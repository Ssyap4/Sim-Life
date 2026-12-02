import {marketBasket,disposeMarketProp} from './MarketProps106';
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
 'guest-a':[{x:-6,z:-5.39},{x:-2,z:-2.34},{x:-.65,z:3.85},{x:0,z:2.71},{x:-2.75,z:3.9}],
 'guest-b':[{x:6,z:-2.34},{x:2,z:-5.39},{x:1.55,z:3.85},{x:0,z:2.71},{x:-2.75,z:3.9}]
} satisfies Record<'guest-a'|'guest-b',Point[]>;
export const MARKET_REGULAR={x:0,z:2.71},MARKET_SELF={x:3.85,z:3.02};
export function marketLane(people:readonly Point[],regularReserved:boolean,selfReserved:boolean){if(!regularReserved&&marketVisitorClear(MARKET_REGULAR,people))return 'regular';if(!selfReserved&&marketVisitorClear(MARKET_SELF,people))return 'self';return null;}
export function marketVisitorRoute(from:Point,to:Point,people:readonly Point[]=[]){const dynamic=people.filter(p=>Math.hypot(from.x-p.x,from.z-p.z)>.94&&Math.hypot(to.x-p.x,to.z-p.z)>.94).map(p=>({minX:p.x-.87,maxX:p.x+.87,minZ:p.z-.87,maxZ:p.z+.87}));return findRoute(from,to,[...blocks,...dynamic],floor)??findRoute(from,to,blocks,floor);}
export function marketVisitorClear(p:Point,people:readonly Point[]){return people.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>.85);}
type Visitor={root:THREE.Group;model:THREE.Group;bones:Map<string,THREE.Bone>;face?:THREE.SkinnedMesh;point:Point;path:Point[];stop:number;rest:number;last:number;pose:number;moving:boolean;basket?:ReturnType<typeof marketBasket>;lane?:'regular'|'self';blockedSince?:number;goal?:Point};
export function buildMarketVisitors(parent:THREE.Group){
 const hand=new THREE.Vector3();
 const guests=new Map<VisitorId,Visitor>(),pending=new Set<VisitorId>(),failed=new Set<VisitorId>();let disposed=false;
 const mount=(id:VisitorId,a:GLTF)=>{
  if(disposed||guests.has(id)){releaseSalonAsset(a.scene);return;}
  const root=new THREE.Group(),model=a.scene,bones=new Map<string,THREE.Bone>();let face:THREE.SkinnedMesh|undefined;
  root.name='Supermarket '+id;root.add(model);root.visible=false;
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;
   if(id==='clerk'&&!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position');if(c&&p){const top=new THREE.Color(0x466878),bottom=new THREE.Color(0x354752);for(let i=0;i<c.count;i++){const shade=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=bottom.clone().lerp(top,THREE.MathUtils.smoothstep(p.getY(i),.82,1.05)).multiplyScalar(THREE.MathUtils.clamp(.75+shade,.75,1.12));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}}
  }});
  const point=id==='clerk'?{x:.17,z:.80}:MARKET_VISITOR_STOPS[id][0];root.position.set(point.x,0,point.z);parent.add(root);const basket=id==='clerk'?undefined:marketBasket();if(basket){basket.root.visible=false;parent.add(basket.root);basket.setCount(1);}guests.set(id,{root,model,bones,face,point:{...point},path:[],stop:0,rest:id==='guest-a'?4:id==='guest-b'?7:0,last:-1,pose:-Infinity,moving:false,basket});
 };
 const update=(seconds:number,people:readonly Point[]=[],minute=720)=>{
  for(const id of ids){
   const wanted=id==='clerk'||(minute%1440>=480&&minute%1440<1320),m=guests.get(id);
   if(!m){if(wanted&&!pending.has(id)&&!failed.has(id)&&typeof document!=='undefined'){pending.add(id);void new GLTFLoader().loadAsync(assets[id]).then(a=>mount(id,a)).catch(()=>failed.add(id)).finally(()=>pending.delete(id));}continue;}
   const dt=m.last<0?0:Math.min(.10,Math.max(0,seconds-m.last));m.last=seconds;
   if(!wanted){m.root.visible=false;if(m.basket)m.basket.root.visible=false;continue;}
   const others=[...guests.values()].filter(o=>o!==m&&o.root.visible).map(o=>o.point),avoid=[...people,...others];
   m.root.visible=id==='clerk'||marketVisitorClear(m.point,avoid);m.moving=false;
   if(id!=='clerk'&&m.root.visible){
    const stops=MARKET_VISITOR_STOPS[id];
    if(!m.path.length&&seconds>=m.rest){
      const next=(m.stop+1)%stops.length;
      let target=stops[next];
      if(next===3){
        const all=[...guests.values()].filter(o=>o!==m&&o.root.visible);
        const lane=marketLane(avoid,all.some(o=>o.lane==='regular'),all.some(o=>o.lane==='self'));
        if(lane){m.lane=lane;target=lane==='regular'?MARKET_REGULAR:MARKET_SELF;}
        else{m.rest=seconds+1;target=m.point;}
      }
      if(next!==3||m.lane){
        const path=marketVisitorRoute(m.point,target,avoid);if(path){m.stop=next;m.path=path;m.goal=target;m.blockedSince=undefined;m.rest=seconds+9;if(next!==3)m.lane=undefined;}else{m.lane=undefined;m.rest=seconds+2;}
      }
    }
    if(m.path.length){const p=m.path[0],dx=p.x-m.point.x,dz=p.z-m.point.z,d=Math.hypot(dx,dz),step=1.25*dt;const q=d<=step+.008?{...p}:{x:m.point.x+dx/d*step,z:m.point.z+dz/d*step};if(marketVisitorClear(q,avoid)){m.blockedSince=undefined;m.point=q;m.moving=d>step+.008;if(d<=step+.008){m.path.shift();if(!m.path.length)m.rest=seconds+(m.stop===2?2:m.stop===3?4.5:5);}else m.root.rotation.y=Math.atan2(dx,dz);}else{m.blockedSince??=seconds;if(seconds-m.blockedSince>.85&&m.goal){const next=marketVisitorRoute(m.point,m.goal,avoid);if(next?.length)m.path=next;m.blockedSince=seconds;}}}
    else m.root.rotation.y=m.stop===4?0:Math.PI+.10*Math.sin(seconds*.28);
   }
   m.root.position.set(m.point.x,0,m.point.z);
   if(m.basket){m.basket.root.visible=m.root.visible&&m.stop!==4;m.basket.setCount(m.stop===0?1:m.stop===1?3:m.stop===3&&!m.path.length?Math.max(0,Math.ceil((m.rest-seconds)*.8)):4);const wrist=m.bones.get('WristL');if(wrist){wrist.localToWorld(hand.set(0,-.055,0));m.basket.root.position.copy(hand);m.basket.root.rotation.y=m.root.rotation.y+Math.PI/2;}}
   if(seconds-m.pose<.09&&seconds>=m.pose)continue;m.pose=seconds;
   const t=seconds+(id==='guest-b'?1.5:0),gait=m.moving?Math.sin(t*7):0;
   const rot=(n:string,x:number,z=0)=>m.bones.get(n)?.rotation.set(x,0,z);
   rot('ThighL',-.30*gait);rot('ThighR',.30*gait);rot('KneeL',Math.max(0,gait)*.48);rot('KneeR',Math.max(0,-gait)*.48);
   const paying=people.some(p=>Math.hypot(p.x-MARKET_REGULAR.x,p.z-MARKET_REGULAR.z)<.65)||[...guests.values()].some(o=>o.lane==='regular'&&!o.path.length&&o.root.visible);const atRegister=!m.moving&&!m.path.length&&m.stop===3;
   rot('ArmL',id==='clerk'?(paying?-.48:0):.10*gait,.08);rot('ArmR',id==='clerk'?(paying?-.56-.24*Math.sin(t*3):-.18):m.moving?-.24*gait:atRegister?-.52-.22*Math.sin(t*3):-.16-.17*Math.sin(t*.8),-.08);rot('ElbowL',id==='clerk'&&paying?-.55:-.10);rot('ElbowR',id==='clerk'?-.65:m.moving?0:atRegister?-.64:-.23);rot('Head',atRegister?.16:.035*Math.sin(t*.9));
   if(m.face?.morphTargetInfluences&&m.face.morphTargetDictionary){const p=t%4.5;m.face.morphTargetInfluences[m.face.morphTargetDictionary.CloseLids]=p<.18?Math.sin(p/.18*Math.PI):0;}
  }
 };
 return {update,busy:()=>[...guests.values()].some(m=>m.root.visible&&(m.lane==='regular'||m.stop===2)),ready:()=>guests.get('clerk')?.root.visible===true,snapshot:()=>ids.map(id=>({id,ready:guests.has(id),visible:guests.get(id)?.root.visible??false,position:guests.get(id)?.point??null,moving:guests.get(id)?.moving??false,stop:guests.get(id)?.stop??null,arrived:guests.has(id)&&guests.get(id)!.path.length===0,lane:guests.get(id)?.lane??null,basket:guests.get(id)?.basket?.root.visible??false,failed:failed.has(id)})),dispose:()=>{disposed=true;for(const m of guests.values()){releaseSalonAsset(m.model);m.root.removeFromParent();if(m.basket)disposeMarketProp(m.basket.root);}guests.clear();}};
}
