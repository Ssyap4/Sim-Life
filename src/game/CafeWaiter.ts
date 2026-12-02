import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {ceramicPlate,selectIndoorDish} from './MealArt';
import {floorFor,placeObstacles,stationById,isCafeWine,type CafeOrder} from '../shared/locations';
import {findRoute,nearestClearPoint} from './navigation';

type Guest='vlad'|'alina';
type Orders=Partial<Record<Guest,CafeOrder>>;
type Point={x:number;z:number};
type Job={role:Guest;order:CafeOrder;key:string};
const asset=new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href;
const room=floorFor('cafe'),blocks=placeObstacles('cafe');
const base=nearestClearPoint({x:0,z:-2.95},blocks,room)!;
function destination(table:string,role:Guest){
 const s=stationById('cafe',table);
 if(s?.action.kind!=='dine')return null;
 return nearestClearPoint({x:s.center.x+(role==='vlad'?-1.25:1.25),z:s.center.z-.18},blocks,room);
}
export function cafeWaiterRoute(table:string,role:Guest='vlad'){
 const target=destination(table,role);
 return target&&base?findRoute(base,target,blocks,room):null;
}
const down=new THREE.Vector3(0,-1,0);
function solveArm(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Bone,target:THREE.Vector3){
 const dir=arm.parent!.worldToLocal(target.clone()).sub(arm.position),l1=elbow.position.length(),l2=wrist.position.length();
 const distance=THREE.MathUtils.clamp(dir.length(),Math.abs(l1-l2)+.0001,l1+l2-.0001);dir.normalize();
 const along=(distance*distance+l1*l1-l2*l2)/(2*distance),height=Math.sqrt(Math.max(0,l1*l1-along*along));
 const bend=down.clone().addScaledVector(dir,-down.dot(dir)).normalize();
 arm.quaternion.setFromUnitVectors(down,dir.clone().multiplyScalar(along).addScaledVector(bend,height).normalize());arm.updateMatrixWorld(true);
 elbow.quaternion.setFromUnitVectors(down,arm.worldToLocal(target.clone()).sub(elbow.position).normalize());elbow.updateMatrixWorld(true);
 return wrist.getWorldPosition(new THREE.Vector3()).distanceTo(target);
}
const keyOf=(role:Guest,o:CafeOrder)=>role+':'+o.item+':'+o.table+':'+o.readyAt;
export function buildCafeWaiter(parent:THREE.Group){
 const root=new THREE.Group();root.name='Официант · Тёплый угол';parent.add(root);
 root.position.set(base.x,0,base.z);
 let model:THREE.Group|undefined,disposed=false,loading=false,failed=false;
 const bones=new Map<string,THREE.Bone>();let face:THREE.SkinnedMesh|undefined;
 let current:Point={...base},path:Point[]=[],last:number|undefined,job:Job|undefined,phase='idle',servedAt=0,contact=0;
 const served=new Set<string>(),queued=new Set<string>();
 const tray=new THREE.Group();tray.name='Waiter tray';root.add(tray);tray.visible=false;
 const platter=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.024,24),new THREE.MeshStandardMaterial({color:0x49382d,roughness:.7}));
 const food=new THREE.Group();food.position.y=.019;const plate=ceramicPlate();food.add(plate);const dish=new THREE.Group();dish.position.y=.042;food.add(dish);tray.add(platter,food);
 const routeTo=(target:Point)=>{const route=findRoute(current,target,blocks,room);path=route??[];return !!route;};
 const returnHome=()=>{job=undefined;tray.visible=false;routeTo(base);phase='returning';};
 const mount=(a:GLTF)=>{
  if(disposed||model){releaseSalonAsset(a.scene);return;}
  if(a.scene.getObjectByName('Resident')?.userData.neighborIndex!==5){releaseSalonAsset(a.scene);throw new Error('Cafe waiter asset identity mismatch');}
  model=a.scene;root.add(model);
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);});
  model.traverse(o=>{if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;
   if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position'),hip=bones.get('ThighL')?.position.y??.85;
    if(c)for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=new THREE.Color(p.getY(i)>hip+.10?0xece2d2:0x35463c).multiplyScalar(THREE.MathUtils.clamp(.65+light*1.35,.65,1.15));c.setXYZ(i,t.r,t.g,t.b);}if(c)c.needsUpdate=true;}
  }});
 };
 const tableReady=(role:Guest,order:CafeOrder,minute:number)=>order.readyAt<=minute&&(!model||!queued.has(keyOf(role,order))||served.has(keyOf(role,order)));
 const update=(seconds:number,orders:Orders={},minute=0,claimed:readonly Guest[]=[])=>{
  if(!model){if(!loading&&!failed&&typeof document!=='undefined'){loading=true;void new GLTFLoader().loadAsync(asset).then(mount).catch(e=>{failed=true;console.warn('Cafe waiter asset',e);}).finally(()=>loading=false);}return;}
  const dt=last===undefined?0:Math.max(0,Math.min(.10,seconds-last));last=seconds;
  const active=(Object.entries(orders) as [Guest,CafeOrder][]).filter(([,o])=>o.table&&!o.pickedUp).map(([role,order])=>({role,order,key:keyOf(role,order)}));
  for(const k of served)if(!active.some(j=>j.key===k))served.delete(k);
  for(const k of queued)if(!active.some(j=>j.key===k))queued.delete(k);
  for(const j of active)if(j.order.readyAt-minute<=8&&j.order.readyAt>=minute-2)queued.add(j.key);
  for(const j of active)if(claimed.includes(j.role)&&j.order.readyAt<=minute)served.add(j.key);
  if(job&&(!active.some(j=>j.key===job!.key)||claimed.includes(job.role)))returnHome();
  if(!job&&phase!=='returning'){
   const next=active.filter(j=>!served.has(j.key)&&queued.has(j.key)).sort((a,b)=>a.order.readyAt-b.order.readyAt||a.role.localeCompare(b.role))[0];
   if(next){const target=destination(next.order.table!,next.role);if(target&&routeTo(target)){job=next;phase='walkingToTable';selectIndoorDish(dish,next.order.item);plate.visible=!isCafeWine(next.order.item);dish.position.y=isCafeWine(next.order.item)?.002:.042;}}
  }
  let moving=false;
  if(path.length){const target=path[0],dx=target.x-current.x,dz=target.z-current.z,d=Math.hypot(dx,dz),step=dt*1.45;
   if(d<=step+.008){current={...target};path.shift();}else{current.x+=dx/d*step;current.z+=dz/d*step;root.rotation.y=Math.atan2(dx,dz);moving=true;}}
  root.position.set(current.x,0,current.z);
  if(job&&!path.length){
   const s=stationById('cafe',job.order.table!)!;
   root.rotation.y=Math.atan2(s.center.x-current.x,s.center.z-.18-current.z);
   if(minute>=job.order.readyAt){
    if(phase!=='serving'){phase='serving';servedAt=seconds;}
    if(seconds-servedAt>=.65)served.add(job.key);
    if(seconds-servedAt>=1.15)returnHome();
   }else phase='waiting';
  }else if(!job&&!path.length){phase='idle';root.rotation.y=0;}
  const gait=moving?Math.sin(seconds*8):0;
  const rot=(name:string,x:number,z=0)=>{const b=bones.get(name);if(b)b.rotation.set(x,0,z);};
  rot('ThighL',-.27*gait);rot('ThighR',.27*gait);rot('KneeL',Math.max(0,gait)*.40);rot('KneeR',Math.max(0,-gait)*.40);
  rot('AnkleL',-Math.max(0,gait)*.25);rot('AnkleR',-Math.max(0,-gait)*.25);
  rot('ArmL',gait*.16,.10);rot('ArmR',-gait*.16,-.10);rot('ElbowL',0);rot('ElbowR',0);
  rot('Head',phase==='serving'?.12:Math.sin(seconds*.65)*.025);
  tray.visible=!!job;
  // Presentation follows the actual delivery, including a queued second guest.
  food.visible=!!job&&!served.has(job.key);
  if(job){
   tray.position.set(0,1.10,phase==='serving'?.39:.34);root.updateMatrixWorld(true);contact=0;
   for(const [side,x] of [['L',-.16],['R',.16]] as const){
    const arm=bones.get('Arm'+side),elbow=bones.get('Elbow'+side),wrist=bones.get('Wrist'+side);
    if(arm&&elbow&&wrist)contact=Math.max(contact,solveArm(arm,elbow,wrist,root.localToWorld(new THREE.Vector3(x,tray.position.y-.035,tray.position.z))));
   }
  }else contact=0;
  if(face?.morphTargetInfluences&&face.morphTargetDictionary){const blink=seconds%4.8;face.morphTargetInfluences[face.morphTargetDictionary.CloseLids]=blink<.2?Math.sin(blink/.2*Math.PI):0;}
 };
 return {root,mount,update,tableReady,snapshot:()=>({ready:!!model,failed,phase,position:{...current},contact,role:job?.role,item:job?.order.item,tray:tray.visible,food:food.visible&&tray.visible,served:served.size}),dispose:()=>{disposed=true;if(model)releaseSalonAsset(model);platter.geometry.dispose();platter.material.dispose();dish.clear();root.removeFromParent();}};
}
