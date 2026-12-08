import * as THREE from 'three';
import {cube} from './ArtKit';
import {DISTRICT_SITES,DISTRICT_FLOOR,districtSite} from '../shared/district';
import {floorFor,type PlaceId} from '../shared/locations';
import type {LocationResources} from './LocationArt';

export const TOWNSCAPE_PLACES=['pub','cafe','venue'] as const;
type Part={x:number;y:number;z:number;w:number;h:number;d:number;color:number;rz:number;ry:number};
const asphalt=0x5c6468,curb=0xb6b6ac,paving=0xbeb39f,grass=0x839b70,ink=0x384750;
class Street {
 readonly root=new THREE.Group();
 private solids:Part[]=[];private windows:Part[]=[];
 private glow:THREE.MeshStandardMaterial;
 constructor(private resources:LocationResources){this.root.name='Townscape 131 · decorative context';this.glow=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,emissive:0xffcb83,emissiveIntensity:0});this.glow.userData.window=true;resources.materials.push(this.glow);}
 box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,rz=0,ry=0,window=false){(window?this.windows:this.solids).push({x,y,z,w,h,d,color,rz,ry});}
 ground(x:number,z:number,w:number,d:number,c:number,y=-.13){this.box(x,y-.05,z,w,.1,d,c);}
 road(x:number,z:number,w:number,d=5.8){this.ground(x,z,w,d+3.4,paving);this.ground(x,z,w,d,asphalt,-.11);
  for(const s of [-1,1])this.box(x,-.055,z+s*(d/2+.11),w,.16,.22,curb);
  for(let i=x-w/2+1.6;i<x+w/2-1;i+=3.2)this.box(i,-.052,z,1.3,.018,.10,0xe2d6ae);
 }
 tree(x:number,z:number,h=3){this.box(x,h*.27-.13,z,.22,h*.54,.22,0x806950);for(let i=0;i<3;i++){const r=1-i*.20;this.box(x+(i%2?.13:-.13),h*(.58+i*.15),z,r*h*.63,h*.39,r*h*.57,[0x64865f,0x789565,0x8aa275][i],0,i*.65);}}
 lamp(x:number,z:number){this.box(x,1.16,z,.11,2.52,.11,ink);this.box(x,2.38,z+.23,.09,.12,.52,ink);this.box(x,2.31,z+.46,.35,.13,.26,0xffe6b4,0,0,true);}
 car(x:number,z:number,color:number){this.box(x,.25,z,1.63,.43,3.54,color);this.box(x,.60,z-.22,1.43,.47,1.85,color);this.box(x,.66,z+.74,1.35,.35,.075,0x526d7a);this.box(x,.66,z-1.17,1.35,.34,.075,0x526d7a);for(const s of [-1,1])for(const a of [-1,1])this.box(x+s*.80,.13,z+a*1.04,.22,.33,.51,0x30373b);for(const s of [-1,1]){this.box(x+s*.53,.29,z+1.78,.30,.15,.035,0xf5ebca);this.box(x+s*.53,.29,z-1.78,.30,.13,.035,0xaa4946);}}
 building(x:number,z:number,w:number,d:number,h:number,color:number,pitched=false){this.box(x,h/2-.13,z,w,h,d,color);this.box(x,.16,z,w+.14,.45,d+.13,0x8c8d82);
  if(pitched){const rise=.85;for(const s of [-1,1])this.box(x+s*w/4,h+rise/2-.13,z,Math.hypot(w/2,rise)+.24,.15,d+.42,0x6a625c,-s*Math.atan2(rise,w/2));}
  else {this.box(x,h-.04,z,w+.22,.22,d+.22,0x596a70);this.box(x,h+.18,z-.40,w*.32,.42,d*.35,0x89908d);}
  const front=z+d/2+.05;for(let row=0;row<Math.max(1,Math.floor(h/2));row++){const y=1.28+row*1.85;for(let i=0;i<Math.max(2,Math.floor(w/1.6));i++){const n=Math.max(2,Math.floor(w/1.6)),wx=x+(i-(n-1)/2)*w/n;this.box(wx,y,front,.99,.96,.08,0x586d72);this.box(wx,y,front+.05,.82,.77,.035,row?0x9eaaa5:0xb1c3c0,0,0,true);this.box(wx,y-.51,front+.06,1.08,.09,.22,0xd5cfbc);}}
  this.box(x,.85,front+.08,.85,1.9,.13,0x495b60);this.box(x,2.33,front+.12,w*.7,.24,.25,0xe0d4bb);
 }
 finish(){const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.91,emissiveIntensity:0});this.resources.materials.push(material);
  for(const [parts,mat] of [[this.solids,material],[this.windows,this.glow]] as const){if(!parts.length)continue;const mesh=new THREE.InstancedMesh(cube,mat,parts.length);const object=new THREE.Object3D();parts.forEach((p,i)=>{object.position.set(p.x,p.y,p.z);object.scale.set(p.w,p.h,p.d);object.rotation.set(0,p.ry,p.rz);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);mesh.setColorAt(i,new THREE.Color(p.color));});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.raycast=()=>{};mesh.castShadow=false;mesh.receiveShadow=false;this.root.add(mesh);}
  this.root.userData.partCount=this.solids.length+this.windows.length;return {root:this.root,setNight:(night:boolean)=>{this.glow.emissiveIntensity=night?.38:0;}};
 }
}
export function buildLocationTownscape(place:PlaceId,resources:LocationResources){
 if(!(TOWNSCAPE_PLACES as readonly PlaceId[]).includes(place))return;
 const s=new Street(resources),f=floorFor(place),cx=(f.minX+f.maxX)/2,cz=(f.minZ+f.maxZ)/2,w=f.maxX-f.minX,d=f.maxZ-f.minZ,front=f.maxZ+.55,back=f.minZ-.55,half=w/2+18;
 // All vertical context is outside the fixed simulation footprint. Ground is
 // under the cutaway; its bounds must never participate in camera framing.
 s.ground(cx,cz,w+40,d+40,grass,-.23);
 s.ground(cx,front+1.3,w+12,2.6,paving);
 s.road(cx,front+6.6,w+36);
 s.ground(cx,back-2.0,w+10,3.4,0xb1ab98);
 const site=districtSite(place);
 if(site){
  const neighbors=DISTRICT_SITES.filter(n=>n.x===site.x&&n.place!==site.place&&n.place!=='park').sort((a,b)=>Math.abs(a.z-site.z)-Math.abs(b.z-site.z));
  const left=neighbors.find(n=>(n.z-site.z)*site.turn>0),right=neighbors.find(n=>(n.z-site.z)*site.turn<0);
  for(const [side,n] of [[-1,left],[1,right]] as const){if(n){const x=cx+side*(w/2+5+n.w/2);s.building(x,back-3.8,n.w*1.45,5.6,n.place==='work-it'?4.7:3.4,n.color,n.place==='cafe'||n.place==='pub');}else s.tree(cx+side*(w/2+5),back-3.2,3.8);}
  for(let i=0;i<4;i++){const x=cx+(i-1.5)*7.2;s.building(x,back-11,6.1,5.3,3.4+(i%2)*1.1,[0xb6aa95,0xc0ad98,0xa9b8ad,0xb6a192][i],i%2===0);}
 }else{
  for(let i=0;i<5;i++){const x=cx+(i-2)*10;s.building(x,back-8,8.7,7,3.8+(i%2)*.7,[0x84959a,0xb4b3a8,0x98a4a0,0xa29d91,0x84959a][i]);}
 }
 // Parking is a decorative streetscape, not the ownership/parking simulation.
 const count=place==='venue'?8:4,pw=count*2.35;
 s.ground(cx,front+12.7,pw+1.1,5.3,asphalt);
 for(let i=0;i<=count;i++)s.box(cx-pw/2+i*2.35,-.054,front+12.7,.075,.018,4.7,0xd8d5be);
 for(let i=0;i<count;i++)if(i%3!==1)s.car(cx-pw/2+(i+.5)*2.35,front+12.7,[0x758993,0xb7b2a1,0x8e665c,0x657b6a][i%4]);
 for(const side of [-1,1]){const x=cx+side*(w/2+4);s.lamp(x,front+3.25);s.tree(x,back-1.6,3.2);s.tree(cx+side*(half-2),back-6.2,4.0);s.ground(x,front+1.2,2.4,1.2,0x748e62);}
 return s.finish();
}
export function buildDistrictTownscape(resources:LocationResources){
 const s=new Street(resources),f=DISTRICT_FLOOR;
 // Extend outside the real district only; no new walkable stations or obstacles.
 const z=(f.minZ+f.maxZ)/2;
 for(const side of [-1,1]){const edge=side*(f.maxX+1);s.ground(edge+side*9,z,18,64,grass,-.25);s.ground(edge+side*4,z,6,64,asphalt,-.12);
  for(let i=0;i<19;i++)s.box(edge+side*4,-.052,f.minZ+2+i*3.3,.10,.018,1.4,0xe0d6b3);
  for(let i=0;i<5;i++){const bz=-22+i*12;s.building(edge+side*11,bz,7.8,8.2,3.7+(i%3)*.65,[0xb0a38f,0xa0aaa6,0xc1b59d][(i+(side===1?1:0))%3],i%2===0);s.tree(edge+side*7,bz+5,3.1);}
 }
 s.ground(0,f.maxZ+10,60,20,grass,-.24);s.road(0,f.maxZ+5,60);
 for(let i=0;i<6;i++)s.building(-25+i*10,f.maxZ+14,8,6,3.5+(i%2),[0xa6a99b,0xb7a695,0x97aaa6][i%3],i%3===0);
 return s.finish();
}
