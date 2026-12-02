import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {floorFor,placeObstacles,stationById,type CafeOrder} from '../shared/locations';
import {findRoute,nearestClearPoint} from './navigation';

type Orders=Partial<Record<'vlad'|'alina',CafeOrder>>;
const asset=new URL('../assets/neighbors/neighbor-06.glb',import.meta.url).href;
const room=floorFor('cafe'),blocks=placeObstacles('cafe');
const base=nearestClearPoint({x:0,z:-2.95},blocks,room)!;
export function cafeWaiterRoute(table:string){
 const station=stationById('cafe',table);
 if(station?.action.kind!=='dine'||!base)return null;
 const target=nearestClearPoint({x:station.center.x,z:station.center.z+1.25},blocks,room);
 return target?findRoute(base,target,blocks,room):null;
}
export function buildCafeWaiter(parent:THREE.Group){
 const root=new THREE.Group();root.name='Официант · Тёплый угол';parent.add(root);
 let model:THREE.Group|undefined,disposed=false,loading=false,failed=false;
 const bones=new Map<string,THREE.Bone>();let face:THREE.SkinnedMesh|undefined;
 let current={...base},path:{x:number;z:number}[]=[],last=0,key='',phase='idle';
 const tray=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.024,24),new THREE.MeshStandardMaterial({color:0x49382d,roughness:.7}));
 tray.visible=false;root.add(tray);
 const mount=(a:GLTF)=>{
  if(disposed){releaseSalonAsset(a.scene);return;}
  model=a.scene;root.add(model);
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;
   if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position'),hip=bones.get('ThighL')?.position.y??.85;if(c)for(let i=0;i<c.count;i++){const light=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=new THREE.Color(p.getY(i)>hip+.10?0xece2d2:0x35463c).multiplyScalar(THREE.MathUtils.clamp(.65+light*1.35,.65,1.15));c.setXYZ(i,t.r,t.g,t.b);}if(c)c.needsUpdate=true;}
  }});
 };
 const update=(seconds:number,orders:Orders={},minute=0)=>{
  if(!model){if(!loading&&!failed&&typeof document!=='undefined'){loading=true;void new GLTFLoader().loadAsync(asset).then(mount).catch(e=>{failed=true;console.warn('Cafe waiter asset',e);}).finally(()=>loading=false);}return;}
  const dt=Math.max(0,Math.min(.10,seconds-last));last=seconds;
  const pending=Object.entries(orders).filter(([,o])=>o.table&&!o.pickedUp&&o.readyAt-minute<=8&&o.readyAt>=minute-2).sort((a,b)=>a[1].readyAt-b[1].readyAt)[0];
  const next=pending?pending[0]+':'+pending[1].readyAt:'';
  if(next!==key){key=next;const route=pending?cafeWaiterRoute(pending[1].table!):null;const target=route?.at(-1)??base;path=findRoute(current,target,blocks,room)??[];}
  let moving=false;
  if(path.length){const target=path[0],dx=target.x-current.x,dz=target.z-current.z,d=Math.hypot(dx,dz),step=dt*1.25;
   if(d<=step+.008){current={...target};path.shift();}else{current.x+=dx/d*step;current.z+=dz/d*step;root.rotation.y=Math.atan2(dx,dz);moving=true;}}
  root.position.set(current.x,0,current.z);phase=moving?(key?'walkingToTable':'returning'):key?'serving':'idle';
  const gait=moving?Math.sin(seconds*8):0;
  const rot=(name:string,x:number,z=0)=>{const b=bones.get(name);if(b)b.rotation.set(x,0,z);};
  rot('ThighL',-.27*gait);rot('ThighR',.27*gait);rot('KneeL',Math.max(0,gait)*.40);rot('KneeR',Math.max(0,-gait)*.40);rot('ArmL',key?-.40:gait*.16,.10);rot('ArmR',key?-.40:-gait*.16,-.10);rot('ElbowL',key?-1.0:0);rot('ElbowR',key?-1.0:0);rot('Head',phase==='serving'?.12:0);
  tray.visible=!!key;tray.position.set(0,.99,.37);
  if(face?.morphTargetInfluences&&face.morphTargetDictionary){const blink=seconds%4.8;face.morphTargetInfluences[face.morphTargetDictionary.CloseLids]=blink<.2?Math.sin(blink/.2*Math.PI):0;}
 };
 return {root,update,snapshot:()=>({ready:!!model,failed,phase,position:{...current}}),dispose:()=>{disposed=true;if(model)releaseSalonAsset(model);tray.geometry.dispose();tray.material.dispose();root.removeFromParent();}};
}
