import * as THREE from 'three';
import {finish,softCube,drum} from './ArtKit';
export const SALON_FOOTREST={top:.258,width:.48,depth:.34,z:.29} as const;
export const SALON_WASH_SUPPORT={width:.72,depth:.46,z:-.18} as const;
export function salonFootrest(root:THREE.Object3D,wash:boolean){
 const {top,width,depth,z}=SALON_FOOTREST;
 const stand=new THREE.Mesh(softCube,finish(0xb8a58d,'metal'));stand.scale.set(.12,.06,.36);stand.position.set(0,top-.073,z-.16);root.add(stand);
 const plate=new THREE.Mesh(softCube,finish(0x736d68,'metal'));plate.name='Salon footrest';plate.scale.set(width,.065,depth);plate.position.set(0,top-.0325,z);plate.receiveShadow=true;root.add(plate);
 for(let i=0;i<5;i++){const tread=new THREE.Mesh(softCube,finish(0x9b9792,'metal'));tread.scale.set(width-.08,.003,.012);tread.position.set(0,top+.001,z-.10+i*.05);root.add(tread);}
 if(wash){const foot=new THREE.Mesh(softCube,finish(0xb7aaa0,'wood'));foot.scale.set(.46,.13,.33);foot.position.set(0,.068,z-.03);root.add(foot);const stem=new THREE.Mesh(drum,finish(0xb8a58d,'metal'));stem.scale.set(.07,.18,.07);stem.position.set(0,.15,z);root.add(stem);}
}
export function salonBasin(root:THREE.Object3D,materials:THREE.Material[]){
 // Continuous ceramic shell, hollow center and lowered front neck saddle.
 const rings=[[.018,.018,.70],[.23,.17,.70],[.40,.29,.77],[.48,.37,.91],[.49,.38,.975],[.46,.35,.995],[.425,.32,.965],[.35,.27,.87],[.23,.18,.775],[.06,.052,.744],[.018,.018,.744]];
 const v:number[]=[],ix:number[]=[],n=48;
 for(const [i,[rx,rz,y]] of rings.entries())for(let j=0;j<=n;j++){
  const a=j/n*Math.PI*2,front=Math.max(0,Math.sin(a));
  const notch=.115*Math.pow(front,30)*THREE.MathUtils.smoothstep(y,.80,.99);
  v.push(Math.cos(a)*rx,y-notch,-.61+Math.sin(a)*rz);
  if(i&&j){const k=i*(n+1)+j;ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
 const material=new THREE.MeshStandardMaterial({color:0xf7f1e7,roughness:.32,side:THREE.DoubleSide});materials.push(material);
 const bowl=new THREE.Mesh(g,material);bowl.name='Hollow salon ceramic bowl';bowl.receiveShadow=true;root.add(bowl);
 const drain=new THREE.Mesh(drum,finish(0xa6b0ad,'metal'));drain.scale.set(.034,.009,.034);drain.position.set(0,.747,-.61);root.add(drain);
 const rest=new THREE.Mesh(softCube,finish(0x665f59,'leather'));rest.scale.set(.20,.045,.095);rest.position.set(0,.897,-.27);root.add(rest);
 return bowl;
}
