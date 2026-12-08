import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {solveCafeArm} from './CafeWaiter';
import {findRoute,nearestClearPoint} from './navigation';
import {placeObstacles} from '../shared/locations';
import {PUB_TABLES,PUB_FLOOR,type PubTableId} from '../shared/pub129';
import {pubBeer,pubSeated,type PubOrder} from '../shared/pubService129';
import type {CharacterId,GameState} from '../shared/protocol';
const asset=new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href;
type Point={x:number;z:number};
const blocks=placeObstacles('pub');
const base={x:0,z:-2.75};
export function pubWaiterRoute(from:Point,table:PubTableId){
 const t=PUB_TABLES[table],side=t.x<0?1:-1;
 const target=nearestClearPoint({x:t.x+side*(t.width/2+.63),z:t.z},blocks,PUB_FLOOR);
 return target&&findRoute(from,target,blocks,PUB_FLOOR);
}
export function buildPubWaiter(parent:THREE.Group){
 const root=new THREE.Group();root.name='Официант · Хмель и солод';parent.add(root);root.position.set(base.x,0,base.z);
 let model:THREE.Group|undefined,disposed=false,loading=false,failed=false,previous=0,current={...base},path:Point[]=[],job:{role:CharacterId;table:PubTableId;order:PubOrder}|undefined,servedAt:number|undefined,phase='idle';
 const bones=new Map<string,THREE.Bone>(),served=new Set<number>();
 const tray=new THREE.Group();root.add(tray);tray.visible=false;tray.position.set(0,1.10,.35);
 const trayGeo=new THREE.CylinderGeometry(.24,.24,.028,20),trayMat=new THREE.MeshStandardMaterial({color:0x49392b,roughness:.7});
 tray.add(new THREE.Mesh(trayGeo,trayMat));
 const glassGeo=new THREE.CylinderGeometry(.068,.048,.19,16),beerMat=new THREE.MeshStandardMaterial({color:0xd9a23c,roughness:.24}),glass=new THREE.Mesh(glassGeo,beerMat);glass.position.set(0,.12,0);tray.add(glass);
 const foamGeo=new THREE.CylinderGeometry(.068,.068,.025,16),foamMat=new THREE.MeshStandardMaterial({color:0xf8e8d0}),foam=new THREE.Mesh(foamGeo,foamMat);foam.position.y=.226;tray.add(foam);
 const plateGeo=new THREE.CylinderGeometry(.15,.13,.025,20),plateMat=new THREE.MeshStandardMaterial({color:0xf2eee3}),plate=new THREE.Mesh(plateGeo,plateMat);plate.position.y=.04;tray.add(plate);
 const foodGeo=new THREE.BoxGeometry(.15,.07,.10),foodMat=new THREE.MeshStandardMaterial({color:0xb67c42}),food=new THREE.Mesh(foodGeo,foodMat);food.position.y=.085;tray.add(food);
 function home(){job=undefined;servedAt=undefined;path=findRoute(current,base,blocks,PUB_FLOOR)??[];phase='returning';tray.visible=false;}
 function update(seconds:number,state?:GameState){
  if(!model){if(!loading&&!failed&&typeof document!=='undefined'){loading=true;void new GLTFLoader().loadAsync(asset).then(a=>{if(disposed){releaseSalonAsset(a.scene);return;}model=a.scene;root.add(model);model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position');if(c){for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=new THREE.Color(p.getY(i)>.94?0xe5ddd0:0x2c4537).multiplyScalar(THREE.MathUtils.clamp(.65+light*1.35,.65,1.15));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}}}});}).catch(()=>{failed=true;}).finally(()=>loading=false);}return;}
  const dt=Math.max(0,Math.min(.10,seconds-previous));previous=seconds;
  const minute=state?(state.clock.day-1)*1440+state.clock.minute:0;
  const orders=state?(['vlad','alina'] as const).flatMap(role=>{const v=pubSeated(state,role);return v?v.orders.map(order=>({role,table:v.table,order})):[]}):[];
  for(const id of served)if(!orders.some(j=>j.order.id===id))served.delete(id);
  if(job&&!orders.some(j=>j.order.id===job!.order.id))home();
  if(!job&&phase!=='returning'){const next=orders.filter(j=>!served.has(j.order.id)&&j.order.startedAt===undefined&&j.order.readyAt<=minute+3).sort((a,b)=>a.order.readyAt-b.order.readyAt)[0];if(next){const route=pubWaiterRoute(current,next.table);if(route){job=next;path=route;phase='walkingToTable';const b=pubBeer(next.order.item),drink=!!b||next.order.item==='water';glass.visible=drink;foam.visible=!!b;beerMat.color.setHex(b?.color??0xaacbd8);plate.visible=food.visible=!drink;}}}
  let moving=false;
  if(path.length){const target=path[0],dx=target.x-current.x,dz=target.z-current.z,d=Math.hypot(dx,dz),step=dt*1.55;if(d<=step+.008){current={...target};path.shift();}else{current.x+=dx/d*step;current.z+=dz/d*step;root.rotation.y=Math.atan2(dx,dz);moving=true;}}
  root.position.set(current.x,0,current.z);
  if(job&&!path.length){const t=PUB_TABLES[job.table];root.rotation.y=Math.atan2(t.x-current.x,t.z-current.z);if(minute>=job.order.readyAt){phase='serving';servedAt??=seconds;if(seconds-servedAt>=1.15){served.add(job.order.id);home();}}else phase='waiting';}
  else if(!job&&!path.length){phase='idle';root.rotation.y=0;}
  const gait=moving?Math.sin(seconds*8):0;
  const rot=(name:string,x:number,z=0)=>bones.get(name)?.rotation.set(x,0,z);
  rot('ThighL',-.27*gait);rot('ThighR',.27*gait);rot('KneeL',Math.max(0,gait)*.40);rot('KneeR',Math.max(0,-gait)*.40);rot('ArmL',gait*.16,.10);rot('ArmR',-gait*.16,-.10);rot('ElbowL',0);rot('ElbowR',0);
  tray.visible=!!job;if(tray.visible){root.updateMatrixWorld(true);for(const [side,x] of [['L',-.16],['R',.16]] as const){const a=bones.get('Arm'+side),e=bones.get('Elbow'+side),w=bones.get('Wrist'+side);if(a&&e&&w)solveCafeArm(a,e,w,root.localToWorld(new THREE.Vector3(x,1.065,.35)));}}
 }
 return {update,snapshot:()=>({ready:!!model,phase,position:{...current},order:job?.order.id,tray:tray.visible,served:served.size}),dispose:()=>{disposed=true;if(model)releaseSalonAsset(model);for(const g of [trayGeo,glassGeo,foamGeo,plateGeo,foodGeo])g.dispose();for(const m of [trayMat,beerMat,foamMat,plateMat,foodMat])m.dispose();root.removeFromParent();}};
}
