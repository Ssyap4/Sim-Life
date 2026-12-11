import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {solveCafeArm} from './CafeWaiter';
import {coffeehouseOrders,coffeehouseResidentSeat} from '../shared/coffeehouseService136';
import {coffeehouseItem,type CoffeehouseItemId} from '../shared/coffeehouse136';
import {COFFEEHOUSE_TABLES,COFFEEHOUSE_TABLE_TOP,COFFEEHOUSE_FLOOR,COFFEEHOUSE_OBSTACLES} from '../shared/coffeehouseLayout136';
import {findRoute} from './navigation';
import {gameMinutes} from '../shared/life';
import {drum,softCube,torus,finish,batchRigidParts} from './ArtKit';
import type {GameState} from '../shared/protocol';
const asset=new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href;
type Point={x:number;z:number};
const base={x:0,z:-3.98};
function serving(id:CoffeehouseItemId){
 const group=new THREE.Group(),item=coffeehouseItem(id)!;
 const part=(geo:THREE.BufferGeometry,x:number,y:number,z:number,sx:number,sy:number,sz:number,c:number)=>{const m=new THREE.Mesh(geo,finish(c,'ceramic'));m.position.set(x,y,z);m.scale.set(sx,sy,sz);group.add(m);};
 part(drum,0,.012,0,.13,.024,.13,0xf5ebda);
 if(item.group==='dessert'){part(softCube,0,.075,0,.16,.11,.15,id==='brownie'?0x653d2b:id==='tiramisu'?0xa47b56:0xd9a46c);}
 else{const radius=item.cup==='espresso'?.043:.064,height=item.cup==='latte'?.14:.095;part(drum,0,.024+height/2,0,radius,height,radius,0xf7eee0);part(drum,0,.027+height,0,radius*.85,.005,radius*.85,item.color);part(torus,radius,.024+height*.55,0,.029,.035,.01,0xf7eee0);}
 batchRigidParts(group,true);return group;
}
function disposeServing(group:THREE.Group){group.removeFromParent();group.traverse(o=>{if(o instanceof THREE.Mesh&&o.geometry!==drum&&o.geometry!==softCube&&o.geometry!==torus&&o.geometry.userData?.rigidBatch===true)o.geometry.dispose();});}
export function buildCoffeehouseBarista(parent:THREE.Group){
 const root=new THREE.Group();root.name='Бариста · Зёрна и уют';parent.add(root);
 let model:THREE.Group|undefined,disposed=false,loading=false,failed=false,phase='idle',contact=0,previous=0,current={...base},lastOrder:number|undefined;
 const bones=new Map<string,THREE.Bone>(),tray=new THREE.Group(),tableItems=new Map<number,THREE.Group>();root.add(tray);tray.position.set(0,1.08,.33);
 const trayBase=new THREE.Mesh(drum,finish(0xb38c67,'wood'));trayBase.scale.set(.23,.026,.23);tray.add(trayBase);tray.visible=false;
 let held:THREE.Group|undefined;
 const hand=(side:string,target:THREE.Vector3)=>{const a=bones.get('Arm'+side),e=bones.get('Elbow'+side),w=bones.get('Wrist'+side);return a&&e&&w?solveCafeArm(a,e,w,target):0;};
 const rotate=(name:string,x:number,z=0)=>bones.get(name)?.rotation.set(x,0,z);
 function update(seconds:number,state?:GameState){
  if(!model){if(!loading&&!failed){loading=true;void new GLTFLoader().loadAsync(asset).then(a=>{if(disposed){releaseSalonAsset(a.scene);return;}model=a.scene;root.add(model);model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position');if(c){for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=new THREE.Color(p.getY(i)>.94?0xe8e0d1:0x687a62).multiplyScalar(THREE.MathUtils.clamp(.65+light*1.35,.65,1.15));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}}}});}).catch(()=>{failed=true;}).finally(()=>loading=false);}return;}
  const at=state?gameMinutes(state.clock):0,dt=Math.min(.10,Math.max(0,seconds-previous));previous=seconds;
  const jobs=state?coffeehouseOrders(state):[];
  const active=jobs.filter(j=>at>=j.order.prepAt&&at<j.order.readyAt).sort((a,b)=>a.order.prepAt-b.order.prepAt)[0];
  const wanted=new Set<number>();
  for(const j of jobs){const o=j.order;if(at<o.readyAt||o.startedAt!==undefined&&at>=o.startedAt)continue;wanted.add(o.id);if(!tableItems.has(o.id)){
   const t=COFFEEHOUSE_TABLES[j.table],guest=state?.coffeehouse?.guests.find(g=>g.order?.id===o.id),seat=guest?undefined:coffeehouseResidentSeat(j.table,j.role);
   const v=serving(o.item);v.position.set(seat?THREE.MathUtils.clamp(seat.x,t.x-t.width*.35,t.x+t.width*.35):t.x,COFFEEHOUSE_TABLE_TOP+.005,t.z+(seat?Math.sign(seat.z-t.z)*t.depth*.27:0));parent.add(v);tableItems.set(o.id,v);
  }}
  for(const [id,g] of tableItems)if(!wanted.has(id)){disposeServing(g);tableItems.delete(id);}
  if(lastOrder!==active?.order.id){lastOrder=active?.order.id;if(held)disposeServing(held);held=active?serving(active.order.item):undefined;if(held){held.position.y=.018;tray.add(held);}}
  const item=active&&coffeehouseItem(active.order.item),prepEnd=active?active.order.readyAt-4:0;
  let target:Point=base,yaw=0,moving=false,reach:THREE.Vector3|undefined;
  tray.visible=false;phase='idle';
  if(active&&item){const o=active.order,t=COFFEEHOUSE_TABLES[active.table];
   if(at<prepEnd){const progress=(at-o.prepAt)/Math.max(1,item.prep);
    if(item.group==='dessert'){phase='pastry';target={x:2.28,z:-3.98};reach=new THREE.Vector3(2.28,1.48,-3.45);}
    else if(item.group==='tea'){phase='tea';target={x:-.28,z:-3.98};reach=new THREE.Vector3(-.28,1.25,-3.49);}
    else if(progress<.23){phase='grind';target={x:-2.62,z:-3.98};reach=new THREE.Vector3(-2.62,1.29,-3.45);}
    else if(progress<.61){phase='extract';target={x:-1.72,z:-3.98};reach=new THREE.Vector3(-1.72,1.50,-3.61);}
    else{phase='finish';target={x:-1.18,z:-3.98};reach=new THREE.Vector3(-1.21,1.29,-3.58);}
   }else{phase='serve';tray.visible=true;target={x:t.x+(t.x<0?1:-1)*(t.width/2+.63),z:t.z};}
  }
  // The staff walkway is behind the counter; route around its end rather than through it.
  let waypoint=target;
  const behind=current.z<-3.82,goingBehind=target.z<-3.82;
  if(behind!==goingBehind){const edge=active&&COFFEEHOUSE_TABLES[active.table].x<0?-4.46:4.46;
   if(Math.abs(current.x-edge)>.08&&((behind&&current.z<-3.82)||(!behind&&current.z>-2.73)))waypoint={x:edge,z:behind?-3.98:Math.max(-2.7,current.z)};
   else if(Math.abs(current.z-(goingBehind?-3.98:-2.65))>.08)waypoint={x:edge,z:goingBehind?-3.98:-2.65};
  }else if(!behind&&!goingBehind){const route=findRoute(current,target,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR);if(route?.length)waypoint=route[0];}
  const dx=waypoint.x-current.x,dz=waypoint.z-current.z,dist=Math.hypot(dx,dz),step=dt*1.65;
  if(dist>.035){moving=true;yaw=Math.atan2(dx,dz);const k=Math.min(1,step/dist);current.x+=dx*k;current.z+=dz*k;}
  else if(active&&phase==='serve'){const t=COFFEEHOUSE_TABLES[active.table];yaw=Math.atan2(t.x-current.x,t.z-current.z);}
  root.position.set(current.x,0,current.z);root.rotation.y=yaw;
  const gait=moving?Math.sin(seconds*8):0;
  rotate('ThighL',-.28*gait);rotate('ThighR',.28*gait);rotate('KneeL',Math.max(0,gait)*.42);rotate('KneeR',Math.max(0,-gait)*.42);rotate('ArmL',gait*.16,.10);rotate('ArmR',-gait*.16,-.10);rotate('ElbowL',0);rotate('ElbowR',0);
  contact=0;root.updateMatrixWorld(true);
  if(tray.visible){contact=Math.max(hand('L',root.localToWorld(new THREE.Vector3(-.16,1.045,.33))),hand('R',root.localToWorld(new THREE.Vector3(.16,1.045,.33))));}
  else if(reach&&!moving){reach.y+=Math.sin(seconds*5)*.018;contact=hand('R',reach);hand('L',root.localToWorld(new THREE.Vector3(-.22,1.06,.22)));}
 }
 return {update,snapshot:()=>({ready:!!model,phase,position:{...current},contact,order:lastOrder,tray:tray.visible,tableServings:tableItems.size}),dispose:()=>{disposed=true;if(model)releaseSalonAsset(model);for(const g of tableItems.values())disposeServing(g);if(held)disposeServing(held);root.removeFromParent();}};
}
