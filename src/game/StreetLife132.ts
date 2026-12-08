import * as THREE from 'three';
import {cube,drum,orb} from './ArtKit';
export type StreetLane={x:number;z:number;length:number;axis:'x'|'z'};
export type StreetWalk={x:number;z:number;length:number;axis:'x'|'z'};
export function streetActivity(minute:number){const m=((minute%1440)+1440)%1440;return m<360||m>=1380?0:m<480||m>=1260?1:2;}
const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88});
const parts=[[0,.27,0,1.66,.48,3.55],[0,.66,-.20,1.42,.50,1.83],[0,.68,.74,1.30,.32,.08],[0,.68,-1.15,1.30,.32,.08],[0,.29,1.78,1.35,.13,.04],[0,.29,-1.78,1.35,.13,.04]];
const colors=[0x8c5349,0x537a91,0x8b9b80,0xb6b0a3];
/** Two traffic lanes and two tiny background walkers; no gameplay, collision or lights. */
export class StreetLife132{
 readonly root=new THREE.Group();
 private readonly bodies=new THREE.InstancedMesh(cube,material,12);
 private readonly wheels=new THREE.InstancedMesh(drum,material,8);
 private readonly heads=new THREE.InstancedMesh(orb,material,2);
 private readonly people=new THREE.InstancedMesh(cube,material,10);
 private readonly dummy=new THREE.Object3D();
 private readonly wheelAxis=new THREE.Vector3(0,1,0);
 private readonly rims=new THREE.InstancedMesh(cube,material,8);
 constructor(){
  this.root.name='Street life 132';
  for(const mesh of [this.bodies,this.wheels,this.heads,this.people,this.rims]){mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;mesh.raycast=()=>{};this.root.add(mesh);}
  for(let i=0;i<2;i++){for(let j=0;j<6;j++)this.bodies.setColorAt(i*6+j,new THREE.Color([colors[i],colors[i],0x526d7a,0x526d7a,0xe9e5d6,0xb34b46][j]));for(let j=0;j<4;j++)this.wheels.setColorAt(i*4+j,new THREE.Color(0x282c30));this.heads.setColorAt(i,new THREE.Color(i?0xd4aa83:0xbd8e68));for(let j=0;j<5;j++)this.people.setColorAt(i*5+j,new THREE.Color(j===0?colors[i+2]:j<3?0x484f55:0xb98d6a));}
  for(let i=0;i<8;i++)this.rims.setColorAt(i,new THREE.Color(0xa6a7a5));
  this.root.visible=false;
 }
 private put(mesh:THREE.InstancedMesh,i:number,x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,rx=0,rz=0){const t=this.dummy;t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.set(rx,yaw,rz,'YXZ');t.updateMatrix();mesh.setMatrixAt(i,t.matrix);}
 update(scene:THREE.Scene,lane:StreetLane|undefined,walk:StreetWalk|undefined,seconds:number,minute:number){
  if(!lane){this.root.removeFromParent();return;}
  if(this.root.parent!==scene)scene.add(this.root);
  const count=streetActivity(minute);this.root.visible=count>0;if(!count)return;
  this.bodies.count=count*6;this.wheels.count=count*4;this.rims.count=count*4;this.people.count=walk?count*5:0;this.heads.count=walk?count:0;
  for(let i=0;i<count;i++){
   const dir=i? -1:1,travel=((seconds*(i?2.8:3.6)+i*lane.length*.48)%lane.length+lane.length)%lane.length-lane.length/2,offset=1.19*dir;
   const x=lane.x+(lane.axis==='x'?travel*dir:offset),z=lane.z+(lane.axis==='z'?travel*dir:-offset),angle=(lane.axis==='x'?Math.PI/2:0)+(i?Math.PI:0);
   const c=Math.cos(angle),s=Math.sin(angle);
   parts.forEach(([a,y,b,w,h,d],j)=>this.put(this.bodies,i*6+j,x+a*c+b*s,y-.11,z-a*s+b*c,w,h,d,angle));
   for(let j=0;j<4;j++){const a=(j%2?1:-1)*.81,b=(j<2?1:-1)*1.03;const t=this.dummy,spin=seconds*(i?2.8:3.6)/.22;t.position.set(x+a*c+b*s,.12,z-a*s+b*c);t.rotation.set(0,angle,Math.PI/2,"YXZ");t.rotateOnAxis(this.wheelAxis,spin);t.scale.set(.22,.21,.22);t.updateMatrix();this.wheels.setMatrixAt(i*4+j,t.matrix);t.position.x+=Math.sign(a)*.11*c;t.position.z-=Math.sign(a)*.11*s;t.scale.set(.27,.025,.035);t.updateMatrix();this.rims.setMatrixAt(i*4+j,t.matrix);}
   if(walk){const t=((seconds*.85+i*walk.length*.5)%walk.length+walk.length)%walk.length-walk.length/2,px=walk.x+(walk.axis==='x'?t*dir:.32*dir),pz=walk.z+(walk.axis==='z'?t*dir:.32*dir),a=(walk.axis==='x'?Math.PI/2:0)+(i?Math.PI:0),swing=Math.sin(seconds*5+i)*.32;
    this.put(this.heads,i,px,1.48,pz,.14,.17,.14,a);
    this.put(this.people,i*5,px,1.07,pz,.36,.53,.23,a);
    for(let j=0;j<2;j++){const side=j?1:-1,dx=Math.cos(a)*side,dz=-Math.sin(a)*side;
     this.put(this.people,i*5+1+j,px+dx*.105,.48,pz+dz*.105,.15,.65,.16,a,swing*side);
     this.put(this.people,i*5+3+j,px+dx*.23,1.0,pz+dz*.23,.10,.46,.12,a,-swing*side);}
   }
  }
  for(const mesh of [this.bodies,this.wheels,this.heads,this.people,this.rims])mesh.instanceMatrix.needsUpdate=true;
 }
}
