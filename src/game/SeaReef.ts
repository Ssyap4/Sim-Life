import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {seaFloor,seaSurface} from '../shared/seaMotion';
import type {SeaVisual} from './SeaBreezeArt';
import type {LocationResources} from './LocationArt';
import type {CharacterId} from '../shared/protocol';

const tau=Math.PI*2;
const patches=[[4.1,-7.4],[9.1,-9.6],[13,-13.6],[5.3,-15.1],[12.5,-5.7]] as const;
const random=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function colored(g:THREE.BufferGeometry,color:number){
 const c=new THREE.Color(color),a=new Float32Array(g.getAttribute('position').count*3);
 for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;
}
function combined(parts:THREE.BufferGeometry[]){
 const sources=parts.map(p=>p.index?p.toNonIndexed():p);const g=mergeGeometries(sources);for(const p of new Set([...parts,...sources]))p.dispose();if(!g)throw Error('reef geometry');return g;
}
function fishGeometry(type:number){
 const palette=[0xf1bc52,0x71b4ca,0xd18b63],shade=[0xf6e6c6,0xc3e6e5,0xf5cba7],base=palette[type],parts:THREE.BufferGeometry[]=[];
 const ell=(x:number,y:number,z:number,sx:number,sy:number,sz:number,c:number)=>parts.push(colored(new THREE.SphereGeometry(1,10,7).scale(sx,sy,sz).translate(x,y,z),c));
 ell(0,0,0,.26,type===1?.105:.16,.085,base);ell(.10,-.04,0,.15,.082,.08,shade[type]);
 // Forked tail and dorsal and pectoral fins.
 const fin=(a:number[],b:number[],c:number[],d:number[],color:number)=>{
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,1,1,1,1,0],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();parts.push(colored(g,color));};
 fin([-.18,0,0],[-.43,.14,0],[-.36,0,0],[-.43,-.14,0],shade[type]);
 fin([.06,.10,0],[-.08,.24,0],[-.17,.12,0],[-.05,.08,0],base);
 for(const side of [-1,1]){ell(.16,.055,side*.074,.027,.027,.015,0x182b32);fin([.04,-.01,side*.065],[-.09,-.09,side*.13],[-.13,-.04,side*.095],[.02,.03,side*.055],shade[type]);}
 if(type!==1)for(const x of [-.09,.035])ell(x,0,0,.027,.147,.086,type===0?0x5e7180:0xb45b45);
 return combined(parts);
}
export function buildSeaReef(root:THREE.Group,resources:LocationResources){
 const reef=new THREE.Group();reef.name='Sea Breeze reef ecosystem';reef.visible=false;root.add(reef);
 const geo:THREE.BufferGeometry[]=[],mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide});
 const fishMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,side:THREE.DoubleSide});
 const bubblesMat=new THREE.MeshBasicMaterial({color:0xcaf8f5,transparent:true,opacity:.38,depthWrite:false,wireframe:true});
 resources.materials.push(mat,fishMat,bubblesMat);
 const o=new THREE.Object3D(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
 const parts:THREE.BufferGeometry[]=[];
 function shape(g:THREE.BufferGeometry,c:number,x:number,y:number,z:number,sx:number,sy:number,sz:number,yaw=0){
  parts.push(colored(g.scale(sx,sy,sz).rotateY(yaw).translate(x,y,z),c));
 }
 function branch(x:number,y:number,z:number,dx:number,dy:number,dz:number,r:number,c:number){
  const v=new THREE.Vector3(dx,dy,dz);q.setFromUnitVectors(up,v.clone().normalize());
  parts.push(colored(new THREE.CylinderGeometry(r*.56,r,v.length(),5,1).applyQuaternion(q).translate(x+dx*.5,y+dy*.5,z+dz*.5),c));
 }
 for(const [j,[cx,cz]] of patches.entries()){
  for(let i=0;i<8;i++){
   const k=j*23+i,a=i*2.399+j,r=.5+random(k)*1.8,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,y=seaFloor(x,z);
   shape(new THREE.IcosahedronGeometry(1,1),i%2?0x77918a:0x516f6b,x,y+.10,z,.42+random(k+12)*.48,.29+random(k+32)*.38,.36+random(k+53)*.39,a);
   const coral=[0xd68d72,0xd8ae78,0xb890bb,0xb4bd82][(j+i)%4];
   if(i%3===0){ // plate coral
    for(let n=0;n<3;n++)shape(new THREE.CylinderGeometry(1,.70,1,12),coral,x+n*.08,y+.27+n*.16,z,.25+n*.12,.07,.22+n*.10,n);
   }else if(i%3===1){ // branching coral
    for(let n=0;n<5;n++){
     const a=n*2.399,h=.30+random(k+n+15)*.50,dx=Math.cos(a)*.26,dz=Math.sin(a)*.26;
     branch(x,y+.22,z,dx,h,dz,.064,coral);branch(x+dx*.5,y+.22+h*.5,z+dz*.5,dx*.85,h*.43,dz*.85,.043,coral);
    }
   }else{ // boulder / brain coral
    for(let n=0;n<5;n++)shape(new THREE.IcosahedronGeometry(1,1),coral,x+Math.cos(n*2.4)*.23,y+.23+random(k+n)*.20,z+Math.sin(n*2.4)*.23,.20,.17,.19,n);
   }
   // Sea grass blades on nearby sand, curved from base to tip.
   for(let n=0;n<5;n++){
    const a=n*2.4+k,x0=x+.48+Math.cos(a)*.14,z0=z+.35+Math.sin(a)*.14,y0=seaFloor(x0,z0),h=.26+random(k+n)*.49;
    const g=new THREE.PlaneGeometry(.10,h,1,5),p=g.getAttribute('position');
    for(let v=0;v<p.count;v++){const t=p.getY(v)/h+.5;p.setXYZ(v,p.getX(v)*(1-t*.88)+t*t*.20,p.getY(v)+h/2,Math.sin(t*2.3)*.10);}
    g.computeVertexNormals();parts.push(colored(g.rotateY(a).translate(x0,y0,z0),n%2?0x467c58:0x609673));
   }
  }
  // Five arms around each starfish; no per-object update.
  for(let i=0;i<3;i++){
   const x=cx+2.25*Math.cos(i*2.4+j),z=cz+2.15*Math.sin(i*2.4+j),y=seaFloor(x,z)+.035;
   shape(new THREE.SphereGeometry(1,8,5),0xd47e4b,x,y,z,.095,.045,.095);
   for(let n=0;n<5;n++){const a=n*tau/5+j;
    shape(new THREE.SphereGeometry(1,6,4),0xd68f54,x+Math.sin(a)*.14,y,z+Math.cos(a)*.14,.056,.031,.16,a);}
  }
 }
 const seabed=combined(parts);geo.push(seabed);const base=new THREE.Mesh(seabed,mat);reef.add(base);
 const schools=Array.from({length:3},(_,i)=>{const g=fishGeometry(i);geo.push(g);const f=new THREE.InstancedMesh(g,fishMat,12);f.name='Reef fish school '+i;f.frustumCulled=false;reef.add(f);return f;});
 const bubbleGeo=new THREE.IcosahedronGeometry(1,1);geo.push(bubbleGeo);const bubbles=new THREE.InstancedMesh(bubbleGeo,bubblesMat,32);bubbles.count=0;bubbles.frustumCulled=false;reef.add(bubbles);
 let last=-1,active=false;
 return {
  update(seconds:number,camera:THREE.Camera,frames:Partial<Record<CharacterId,SeaVisual>>,low:boolean){
   active=camera.position.y<.10;reef.visible=active;if(!active){last=-1;return;}
   if(last===Math.floor(seconds*20))return;last=Math.floor(seconds*20);
   for(const [j,school] of schools.entries()){
    school.count=low?7:12;
    const cx=7.8+j*2.7,cz=-8.5-j*2.2,a=seconds*(.28+j*.06)+j*2.1;
    for(let i=0;i<school.count;i++){
     const offset=(i%4-1.5)*.49,rank=Math.floor(i/4),phase=a-rank*.15;
     const x=cx+Math.cos(phase)*3.2+Math.cos(phase)*offset,z=cz+Math.sin(phase)*2.65+Math.sin(phase)*offset;
     const y=Math.min(seaSurface(x,z,seconds)-.45,seaFloor(x,z)+.88+j*.29+.18*Math.sin(seconds*.85+i*.9));
     o.position.set(x,y,z);o.rotation.set(0,Math.atan2(-Math.cos(phase)*2.65,-Math.sin(phase)*3.2)+.10*Math.sin(seconds*8+i),.06*Math.sin(seconds*4+i));o.scale.setScalar(.68+random(i+j*9)*.35);o.updateMatrix();school.setMatrixAt(i,o.matrix);
    }school.instanceMatrix.needsUpdate=true;
   }
   let count=0;for(const s of Object.values(frames)){
    const f=s.frame;if(f.pose!=='dive'||!f.underwater)continue;
    for(let i=0;i<(low?8:16);i++){
     const t=(seconds*.64+i*.13)%1,x=f.x+Math.sin(f.yaw)*.58+Math.sin(i*2.4+t*4)*.12,z=f.z+Math.cos(f.yaw)*.58+Math.cos(i*2.4+t*3)*.13;
     const y=f.y+.28+t*1.65;if(y>=seaSurface(x,z,seconds)-.08)continue;
     o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.setScalar(.022+t*.033);o.updateMatrix();bubbles.setMatrixAt(count++,o.matrix);
    }
   }bubbles.count=count;bubbles.instanceMatrix.needsUpdate=true;
  },
  stats:()=>({visible:active,fish:active?schools.reduce((n,f)=>n+f.count,0):0,bubbles:active?bubbles.count:0}),
  dispose(){for(const g of geo)g.dispose();for(const f of schools)f.dispose();bubbles.dispose();reef.removeFromParent();}
 };
}
