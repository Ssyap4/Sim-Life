import {townCoffeehouseOrders} from '../shared/townLife137';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {solveCafeArm} from './CafeWaiter';
import {coffeehouseOrders,coffeehouseResidentSeat} from '../shared/coffeehouseService136';
import {coffeehousePastry} from './CoffeehouseCounter136';
import {coffeehouseItem,coffeehouseDessertRemaining,type CoffeehouseItemId} from '../shared/coffeehouse136';
import {COFFEEHOUSE_BARISTA_BASE,coffeehouseStaffPlan,coffeehouseStaffFrame} from '../shared/coffeehouseStaff136';
import {COFFEEHOUSE_TABLES,COFFEEHOUSE_TABLE_TOP,COFFEEHOUSE_WORKSPACE,coffeehouseSeats,coffeehousePlatePoint} from '../shared/coffeehouseLayout136';
import {gameMinutes} from '../shared/life';
import {drum,softCube,torus,orb,finish,batchRigidParts} from './ArtKit';
import type {GameState} from '../shared/protocol';
const asset=new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href;
const base=COFFEEHOUSE_BARISTA_BASE;
function serving(id:CoffeehouseItemId){
 const group=new THREE.Group(),item=coffeehouseItem(id)!;
 const part=(geo:THREE.BufferGeometry,x:number,y:number,z:number,sx:number,sy:number,sz:number,c:number)=>{const m=new THREE.Mesh(geo,finish(c,'ceramic'));m.position.set(x,y,z);m.scale.set(sx,sy,sz);group.add(m);};
 if(item.group==='dessert'){
  coffeehousePastry(group,0,0,0,['croissant','almondCroissant','cheesecake','tiramisu','brownie','cinnamonRoll'].indexOf(id));
  const food=new THREE.Group();food.name='Coffeehouse dessert portion';
  for(const child of group.children.slice(1))food.add(child);
  group.add(food);const originals=food.children.slice();batchRigidParts(food,true);
  for(const o of originals)if(o instanceof THREE.Mesh&&!o.parent&&o.geometry!==drum&&o.geometry!==softCube&&o.geometry!==torus&&o.geometry!==orb)o.geometry.dispose();
  return group;
 }
 else{part(drum,0,.012,0,.13,.024,.13,0xf5ebda);const radius=item.cup==='espresso'?.043:.064,height=item.cup==='latte'?.14:.095;part(drum,0,.024+height/2,0,radius,height,radius,0xf7eee0);part(drum,0,.027+height,0,radius*.85,.005,radius*.85,item.color);part(torus,radius,.024+height*.55,0,.029,.035,.01,0xf7eee0);}
 batchRigidParts(group,true);return group;
}
function disposeServing(group:THREE.Group){group.removeFromParent();group.traverse(o=>{if(o instanceof THREE.Mesh&&o.geometry!==drum&&o.geometry!==softCube&&o.geometry!==torus&&o.geometry!==orb)o.geometry.dispose();});}
export function buildCoffeehouseBarista(parent:THREE.Group){
 const root=new THREE.Group();root.name='Бариста · Зёрна и уют';parent.add(root);
 let model:THREE.Group|undefined,disposed=false,loading=false,failed=false,phase='idle',contact=0,current={...base},lastOrder:number|undefined;
 const bones=new Map<string,THREE.Bone>(),tray=new THREE.Group(),tableItems=new Map<number,THREE.Group>();root.add(tray);tray.position.set(0,1.08,.33);
 const trayBase=new THREE.Mesh(drum,finish(0xb38c67,'wood'));trayBase.scale.set(.23,.026,.23);tray.add(trayBase);tray.visible=false;
 let held:THREE.Group|undefined;
 const hand=(side:string,target:THREE.Vector3)=>{const a=bones.get('Arm'+side),e=bones.get('Elbow'+side),w=bones.get('Wrist'+side);return a&&e&&w?solveCafeArm(a,e,w,target):0;};
 const rotate=(name:string,x:number,z=0)=>bones.get(name)?.rotation.set(x,0,z);
 function update(seconds:number,state?:GameState,visualMinute?:number){
  if(!model){if(!loading&&!failed){loading=true;void new GLTFLoader().loadAsync(asset).then(a=>{if(disposed){releaseSalonAsset(a.scene);return;}model=a.scene;root.add(model);model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position');if(c){for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=new THREE.Color(p.getY(i)>.94?0xe8e0d1:0x687a62).multiplyScalar(THREE.MathUtils.clamp(.65+light*1.35,.65,1.15));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}}}});}).catch(()=>{failed=true;}).finally(()=>loading=false);}return;}
  const at=state?gameMinutes(state.clock):0;
  const playerJobs=state?coffeehouseOrders(state):[],background=state?townCoffeehouseOrders(state):[];
  const jobs=[...playerJobs,...background];
  const active=jobs.filter(j=>at>=j.order.prepAt&&at<j.order.prepAt+(coffeehouseStaffPlan(j.order.item,j.table)?.duration??0)).sort((a,b)=>Number(a.order.id<0)-Number(b.order.id<0)||a.order.prepAt-b.order.prepAt)[0];
  const wanted=new Set<number>();
  for(const j of jobs){
   const o=j.order,guest=state?.coffeehouse?.guests.find(g=>g.order?.id===o.id),dessert=coffeehouseItem(o.item)?.group==='dessert',consuming=o.startedAt!==undefined&&at>=o.startedAt;
   if(at<o.readyAt||consuming&&(!dessert||guest||o.id<0)||o.until!==undefined&&at>=o.until)continue;
   wanted.add(o.id);let v=tableItems.get(o.id);
   if(!v){
    const t=COFFEEHOUSE_TABLES[j.table],backgroundSeat=background.find(job=>job.order.id===o.id)?.seat,seat=backgroundSeat!==undefined?coffeehouseSeats(j.table)[backgroundSeat]:guest?coffeehouseSeats(j.table)[guest.seat]:coffeehouseResidentSeat(j.table,j.role);
    v=serving(o.item);const x=j.table==='coffeehouse-work'?COFFEEHOUSE_WORKSPACE.cup.x:THREE.MathUtils.clamp(seat.x,t.x-t.width*.35,t.x+t.width*.35),z=j.table==='coffeehouse-work'?COFFEEHOUSE_WORKSPACE.cup.z:t.z+Math.sign(seat.z-t.z)*t.depth*.27;
    const p=dessert?coffeehousePlatePoint(j.table,seat):{x,y:COFFEEHOUSE_TABLE_TOP+.005,z};v.position.set(p.x,p.y,p.z);v.userData.item=o.item;parent.add(v);tableItems.set(o.id,v);
   }
   if(dessert){const portion=v.getObjectByName('Coffeehouse dessert portion');if(portion){const remaining=coffeehouseDessertRemaining(at,o.startedAt,o.until);portion.visible=remaining>0;portion.scale.set(Math.sqrt(remaining),1,Math.sqrt(remaining));v.userData.remaining=remaining;}}
  }
  for(const [id,g] of tableItems)if(!wanted.has(id)){disposeServing(g);tableItems.delete(id);}
  if(lastOrder!==active?.order.id){lastOrder=active?.order.id;if(held)disposeServing(held);held=active?serving(active.order.item):undefined;if(held){held.position.y=.018;tray.add(held);}}
  const plan=active?coffeehouseStaffPlan(active.order.item,active.table):null;
  const smoothMinute=visualMinute===undefined?at:THREE.MathUtils.clamp(visualMinute,at,at+.99);
  const frame=plan&&active?coffeehouseStaffFrame(plan,smoothMinute-active.order.prepAt):undefined;
  current={...(frame?.position??base)};phase=frame?.phase??'idle';const moving=frame?.moving??false;
  tray.visible=frame?.carrying??false;root.position.set(current.x,0,current.z);root.rotation.y=frame?.yaw??0;
  const reach=frame?.reach?new THREE.Vector3(...frame.reach):undefined;
  const gait=moving?Math.sin(seconds*8):0;
  rotate('ThighL',-.28*gait);rotate('ThighR',.28*gait);rotate('KneeL',Math.max(0,gait)*.42);rotate('KneeR',Math.max(0,-gait)*.42);rotate('ArmL',gait*.16,.10);rotate('ArmR',-gait*.16,-.10);rotate('ElbowL',0);rotate('ElbowR',0);
  contact=0;root.updateMatrixWorld(true);
  if(tray.visible){contact=Math.max(hand('L',root.localToWorld(new THREE.Vector3(-.16,1.045,.33))),hand('R',root.localToWorld(new THREE.Vector3(.16,1.045,.33))));}
  else if(reach&&!moving){reach.y+=Math.sin(seconds*5)*.018;contact=hand('R',reach);hand('L',root.localToWorld(new THREE.Vector3(-.22,1.06,.22)));}
 }
 return {update,snapshot:()=>({ready:!!model,phase,position:{...current},contact,bones:bones.size,order:lastOrder,tray:tray.visible,tableServings:tableItems.size,desserts:[...tableItems.values()].filter(g=>g.userData.remaining!==undefined).map(g=>({item:g.userData.item,remaining:g.userData.remaining,position:g.position.toArray()}))}),dispose:()=>{disposed=true;if(model)releaseSalonAsset(model);for(const g of tableItems.values())disposeServing(g);if(held)disposeServing(held);root.removeFromParent();}};
}
