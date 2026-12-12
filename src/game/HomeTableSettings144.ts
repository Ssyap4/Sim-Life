import * as THREE from 'three';
import {batchRigidParts,finish,softCube} from './ArtKit';
import {ceramicPlate} from './MealArt';
import {DINING_TOP,HOME_PLACEMENTS} from '../shared/home';

export const HOME_PLACE_SETTINGS144=[
 {id:'vlad',x:.40,z:0,yaw:-Math.PI/2},
 {id:'alina',x:-.40,z:0,yaw:Math.PI/2},
 {id:'guest0',x:0,z:-.65,yaw:0},
 {id:'guest1',x:0,z:.65,yaw:Math.PI},
] as const;

/** Four physical place settings, cached for the starter table.
 * Empty dishes and cutlery never create inventory or portions. */
export function buildHomeTableSettings144(){
 const root=new THREE.Group();root.name='Home table settings 144';
 root.position.set(HOME_PLACEMENTS.table.x,DINING_TOP+.004,HOME_PLACEMENTS.table.z);
 const plates=new Map<string,THREE.Mesh>();
 const metal=finish(0xc8d1d2,'metal'),fabric=finish(0xc3b9a2,'fabric');
 for(const p of HOME_PLACE_SETTINGS144){
  const setting=new THREE.Group();setting.name='Place setting '+p.id;setting.position.set(p.x,0,p.z);setting.rotation.y=p.yaw;root.add(setting);
  const plate=ceramicPlate();plate.scale.setScalar(.68);plate.position.y=.006;setting.add(plate);plates.set(p.id,plate);
  const cutlery=new THREE.Group();setting.add(cutlery);
  const part=(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material)=>{
   const m=new THREE.Mesh(softCube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);cutlery.add(m);
  };
  part(-.168,.015,-.024,.018,.009,.12,metal);
  part(-.168,.015,.045,.033,.009,.035,metal);
  for(let i=0;i<4;i++)part(-.181+i*.0085,.015,.077,.005,.006,.035,metal);
  part(.168,.015,-.028,.018,.009,.112,metal);
  part(.168,.015,.053,.027,.008,.075,metal);
  part(-.168,.010,-.065,.070,.012,.10,fabric);
  batchRigidParts(cutlery,true);
 }
 root.traverse(o=>{o.castShadow=false;o.raycast=()=>{};});
 root.visible=false;
 return {root,plates};
}
