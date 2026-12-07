import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {ceramicPlate,selectIndoorDish} from './MealArt';
import {floorFor,placeObstacles,stationById,isCafeWine,type CafeOrder} from '../shared/locations';
import {findRoute,nearestClearPoint} from './navigation';

export type CafeServiceGuest='vlad'|'alina'|'guest-vlad'|'guest-alina';
type Guest=CafeServiceGuest;
const guestIds=['vlad','alina','guest-vlad','guest-alina'] as const;
type Orders=Partial<Record<Guest,CafeOrder>>;
type Point={x:number;z:number};
type Job={role:Guest;order:CafeOrder;key:string};
export type CafeGuests=Partial<Record<Guest,string>>;
type Cue={role:Guest;table:string;kind:'greeting'|'takingOrder'|'clearing';key:string};
const asset=new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href;
const room=floorFor('cafe'),blocks=placeObstacles('cafe');
const base=nearestClearPoint({x:0,z:-2.95},blocks,room)!;
function destination(table:string,role:Guest){
 const s=stationById('cafe',table);
 if(s?.action.kind!=='dine')return null;
 return nearestClearPoint({x:s.center.x+(role==='vlad'||role==='guest-vlad'?-1.25:1.25),z:s.center.z-.18},blocks,room);
}
export function cafeWaiterRoute(table:string,role:Guest='vlad'){
 const target=destination(table,role);
 return target&&base?findRoute(base,target,blocks,room):null;
}
const down=new THREE.Vector3(0,-1,0);
export function solveCafeArm(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Bone,target:THREE.Vector3){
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
 const cues:Cue[]=[];let cue:Cue|undefined,cueAt:number|undefined;let previousOrders:Orders={},previousGuests:CafeGuests={};let initialized=false;
 const counts={greeting:0,takingOrder:0,clearing:0};
 const tray=new THREE.Group();tray.name='Waiter tray';root.add(tray);tray.visible=false;
 const platter=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.024,24),new THREE.MeshStandardMaterial({color:0x49382d,roughness:.7}));
 const food=new THREE.Group();food.position.y=.019;const plate=ceramicPlate();food.add(plate);const dish=new THREE.Group();dish.position.y=.042;food.add(dish);tray.add(platter,food);
 const pad=new THREE.Group();pad.name='Waiter order pad';root.add(pad);pad.visible=false;
 const cover=new THREE.Mesh(new THREE.BoxGeometry(.145,.025,.19),new THREE.MeshStandardMaterial({color:0x54443b}));pad.add(cover);
 const paper=new THREE.Mesh(new THREE.BoxGeometry(.127,.008,.17),new THREE.MeshStandardMaterial({color:0xe9e0ca}));paper.position.y=.017;pad.add(paper);
 const dirty=new THREE.Group();dirty.name='Used dishes';dirty.add(ceramicPlate());dirty.position.y=.02;tray.add(dirty);dirty.visible=false;
 const routeTo=(target:Point)=>{const route=findRoute(current,target,blocks,room);path=route??[];return !!route;};
 const returnHome=()=>{job=undefined;cue=undefined;cueAt=undefined;tray.visible=false;pad.visible=false;routeTo(base);phase='returning';};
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
 const update=(seconds:number,orders:Orders={},minute=0,claimed:readonly Guest[]=[],guests:CafeGuests={})=>{
  if(!model){if(!loading&&!failed&&typeof document!=='undefined'){loading=true;void new GLTFLoader().loadAsync(asset).then(mount).catch(e=>{failed=true;console.warn('Cafe waiter asset',e);}).finally(()=>loading=false);}return;}
  const dt=last===undefined?0:Math.max(0,Math.min(.10,seconds-last));last=seconds;
  const active=(Object.entries(orders) as [Guest,CafeOrder][]).filter(([,o])=>o.table&&!o.pickedUp).map(([role,order])=>({role,order,key:keyOf(role,order)}));
  if(initialized){
   for(const role of guestIds){
    const before=previousOrders[role],after=orders[role],table=guests[role];
    if(table&&previousGuests[role]!==table&&!after)cues.push({role,table,kind:'greeting',key:'hello:'+role+':'+table});
    if(after?.table&&table===after.table&&(!before||keyOf(role,before)!==keyOf(role,after))){
     if(!before)cues.push({role,table,kind:'takingOrder',key:'order:'+keyOf(role,after)});
    }
    if(before?.table&&(!after||keyOf(role,before)!==keyOf(role,after))&&served.has(keyOf(role,before)))cues.push({role,table:before.table,kind:'clearing',key:'clear:'+keyOf(role,before)});
   }
  }else for(const role of guestIds){const table=guests[role];if(table&&!orders[role])cues.push({role,table,kind:'greeting',key:'hello:'+role+':'+table});}
  initialized=true;previousOrders={...orders};previousGuests={...guests};
  for(let i=cues.length-1;i>=0;i--)if(cues[i].kind!=='clearing'&&(guests[cues[i].role]!==cues[i].table||cues[i].kind==='takingOrder'&&(!orders[cues[i].role]||orders[cues[i].role]!.readyAt<=minute)))cues.splice(i,1);
  for(const k of served)if(!active.some(j=>j.key===k))served.delete(k);
  for(const k of queued)if(!active.some(j=>j.key===k))queued.delete(k);
  for(const j of active)if(j.order.readyAt-minute<=8&&j.order.readyAt>=minute-2)queued.add(j.key);
  for(const j of active)if(claimed.includes(j.role)&&j.order.readyAt<=minute)served.add(j.key);
  if(job&&(!active.some(j=>j.key===job!.key)||claimed.includes(job.role)))returnHome();
  if(cue&&cue.kind!=='clearing'&&guests[cue.role]!==cue.table)returnHome();
  if(!job&&phase!=='returning'){
   const next=active.filter(j=>!served.has(j.key)&&queued.has(j.key)).sort((a,b)=>a.order.readyAt-b.order.readyAt||a.role.localeCompare(b.role))[0];
   if(next){if(cue?.kind==='clearing')cues.unshift(cue);cue=undefined;cueAt=undefined;dirty.visible=false;const target=destination(next.order.table!,next.role);if(target&&routeTo(target)){job=next;phase='walkingToTable';selectIndoorDish(dish,next.order.item);plate.visible=!isCafeWine(next.order.item);dish.position.y=isCafeWine(next.order.item)?.002:.042;}}
   else if(!cue&&cues.length){const nextCue=cues.shift()!,target=destination(nextCue.table,nextCue.role);if(target&&routeTo(target)){cue=nextCue;cueAt=undefined;phase='approachingGuest';}}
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
  }else if(cue&&!path.length){
   const table=stationById('cafe',cue.table)!;root.rotation.y=Math.atan2(table.center.x-current.x,table.center.z-.18-current.z);
   if(cueAt===undefined){cueAt=seconds;phase=cue.kind;}
   if(seconds-cueAt>=1.8){counts[cue.kind]++;const cleaning=cue.kind==='clearing';returnHome();dirty.visible=cleaning;}
  }else if(!job&&!cue&&!path.length){phase='idle';root.rotation.y=0;dirty.visible=false;}
  const gait=moving?Math.sin(seconds*8):0;
  const rot=(name:string,x:number,z=0)=>{const b=bones.get(name);if(b)b.rotation.set(x,0,z);};
  rot('ThighL',-.27*gait);rot('ThighR',.27*gait);rot('KneeL',Math.max(0,gait)*.40);rot('KneeR',Math.max(0,-gait)*.40);
  rot('AnkleL',-Math.max(0,gait)*.25);rot('AnkleR',-Math.max(0,-gait)*.25);
  rot('ArmL',gait*.16,.10);rot('ArmR',-gait*.16,-.10);rot('ElbowL',0);rot('ElbowR',0);
  rot('Head',phase==='serving'?.12:Math.sin(seconds*.65)*.025);
  const clearing=cue?.kind==='clearing'&&cueAt!==undefined;
  const returningDishes=phase==='returning'&&dirty.visible;
  dirty.visible=returningDishes||!!clearing&&seconds-cueAt!>.8;
  tray.visible=!!job||!!clearing||returningDishes;pad.visible=cue?.kind==='takingOrder'&&cueAt!==undefined;
  if(pad.visible){pad.position.set(0,1.12,.32);pad.rotation.x=.22;}
  if(cue?.kind==='greeting'&&cueAt!==undefined){rot('Head',.13*Math.sin((seconds-cueAt)/1.8*Math.PI));rot('ArmR',-.46,-.20);rot('ElbowR',-.68+.16*Math.sin(seconds*4));}
  // Presentation follows the actual delivery, including a queued second guest.
  food.visible=!!job&&!served.has(job.key);
  if(tray.visible||pad.visible){
   tray.position.set(0,1.10,phase==='serving'?.39:.34);root.updateMatrixWorld(true);contact=0;
   for(const [side,x] of [['L',-.16],['R',.16]] as const){
    const arm=bones.get('Arm'+side),elbow=bones.get('Elbow'+side),wrist=bones.get('Wrist'+side);
    if(arm&&elbow&&wrist)contact=Math.max(contact,solveCafeArm(arm,elbow,wrist,root.localToWorld(new THREE.Vector3(pad.visible?x*.42:x,pad.visible?1.12:tray.position.y-.035,pad.visible?.32:tray.position.z))));
   }
  }else contact=0;
  if(face?.morphTargetInfluences&&face.morphTargetDictionary){const blink=seconds%4.8;face.morphTargetInfluences[face.morphTargetDictionary.CloseLids]=blink<.2?Math.sin(blink/.2*Math.PI):0;}
 };
 return {root,mount,update,tableReady,snapshot:()=>({ready:!!model,failed,phase,position:{...current},contact,role:job?.role,item:job?.order.item,tray:tray.visible,food:food.visible&&tray.visible,served:served.size,cue:cue?.kind,service:{...counts},dirty:dirty.visible&&tray.visible,pad:pad.visible}),dispose:()=>{disposed=true;if(model)releaseSalonAsset(model);platter.geometry.dispose();platter.material.dispose();cover.geometry.dispose();cover.material.dispose();paper.geometry.dispose();paper.material.dispose();dish.clear();root.removeFromParent();}};
}
