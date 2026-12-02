import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {stationById,type CafeItem} from '../shared/locations';
import {releaseSalonAsset} from './SalonNPC';
import {ceramicPlate,selectIndoorDish} from './MealArt';
import {solveCafeArm} from './CafeWaiter';
const assets=[new URL('../assets/neighbors/neighbor-02.glb',import.meta.url).href,new URL('../assets/neighbors/neighbor-04.glb',import.meta.url).href] as const;
const preferred=['cafe-right','cafe-left','cafe-center'];
export function cafeVisitorTable(blocked:readonly string[],minute:number){if(minute%1440<420||minute%1440>=1380)return undefined;return preferred.find(id=>!blocked.includes(id));}
export function createCafeVisitor(asset:GLTF,index:number){
 const root=new THREE.Group(),model=asset.scene;root.add(model);root.name='Cafe visitor '+index;
 const joint=(n:string)=>{const b=model.getObjectByName(n);if(!(b instanceof THREE.Bone))throw Error('Missing cafe guest bone '+n);return b;};
 const hip=joint('ThighL').position.y,scale=.96;model.scale.setScalar(scale);root.rotation.y=Math.PI;
 const limbs=['L','R'].map(s=>({arm:joint('Arm'+s),elbow:joint('Elbow'+s),wrist:joint('Wrist'+s),thigh:joint('Thigh'+s),knee:joint('Knee'+s),ankle:joint('Ankle'+s)}));
 const head=joint('Head');let face:THREE.SkinnedMesh|undefined;
 model.traverse(o=>{if(o instanceof THREE.SkinnedMesh){o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;}});
 for(const l of limbs){l.thigh.rotation.x=-1.38;l.knee.rotation.x=1.48;l.ankle.rotation.x=-.10;}
 const serving=new THREE.Group();serving.name='Visitor serving';const plate=ceramicPlate(),dish=new THREE.Group();dish.position.y=.035;selectIndoorDish(dish,(index?'cafeCroissant':'cappuccino') as CafeItem);serving.add(plate,dish);
 let table='',last=-Infinity;
 function place(id:string){const s=stationById('cafe',id)!;const x=s.center.x+(index?.40:-.40);root.position.set(x,.59-hip*scale,s.center.z+.53);serving.position.set(x,1.01,s.center.z-.14);table=id;}
 function update(seconds:number){if(seconds-last<.085&&seconds>=last)return;last=seconds;const t=seconds+index*2.7;
  head.rotation.x=.07+.045*Math.sin(t*.8);head.rotation.y=.18*Math.sin(t*.48)+(index?-.13:.13);root.updateMatrixWorld(true);
  for(const [i,l] of limbs.entries()){const x=i===0?-.16:.16,gesture=.045*Math.sin(t*1.65+i);solveCafeArm(l.arm,l.elbow,l.wrist,root.localToWorld(new THREE.Vector3(x,1.04-root.position.y+.04*Math.sin(t*.9+i),.34+gesture)));}
  if(face?.morphTargetInfluences&&face.morphTargetDictionary){const p=t%4.5;face.morphTargetInfluences[face.morphTargetDictionary.CloseLids]=p<.18?Math.sin(p/.18*Math.PI):0;}
 }
 return {root,serving,place,update,get table(){return table;},dispose:()=>{releaseSalonAsset(model);root.removeFromParent();serving.removeFromParent();}};
}
export function buildCafeVisitors(parent:THREE.Group){
 const guests=new Map<number,ReturnType<typeof createCafeVisitor>>(),pending=new Set<number>(),failed=new Set<number>();let disposed=false,table:string|undefined,blockedUntil=0;
 const mount=(i:number,a:GLTF)=>{if(disposed||guests.has(i)){releaseSalonAsset(a.scene);return;}const g=createCafeVisitor(a,i);guests.set(i,g);parent.add(g.root,g.serving);g.root.visible=g.serving.visible=false;};
 const update=(seconds:number,blocked:readonly string[]=[],minute=720)=>{
  const desired=cafeVisitorTable(blocked,minute);
  if(table&&(!desired||blocked.includes(table))){table=undefined;blockedUntil=seconds+2.5;}
  if(!table&&seconds>=blockedUntil)table=desired;
  for(let i=0;i<assets.length;i++){const g=guests.get(i);if(g){g.root.visible=g.serving.visible=!!table;if(table){if(g.table!==table)g.place(table);g.update(seconds);}}else if(table&&typeof document!=='undefined'&&!pending.has(i)&&!failed.has(i)){pending.add(i);void new GLTFLoader().loadAsync(assets[i]).then(a=>mount(i,a)).catch(e=>{failed.add(i);console.warn('Cafe visitor asset',e);}).finally(()=>pending.delete(i));}}
 };
 return {mount,update,snapshot:()=>({table,visible:[...guests.values()].filter(g=>g.root.visible).length,loaded:guests.size,failed:failed.size}),dispose:()=>{disposed=true;for(const g of guests.values())g.dispose();guests.clear();}};
}
