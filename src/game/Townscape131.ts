import * as THREE from 'three';
import {cube,orb,drum} from './ArtKit';
import {DISTRICT_SITES,DISTRICT_CORE_FLOOR,DISTRICT_PARKING_LOTS,districtSite} from '../shared/district';
import {floorFor,STATIONS,type PlaceId} from '../shared/locations';
import type {LocationResources} from './LocationArt';
import {seasonalMaterial} from './SeasonalPalette';

export const TOWNSCAPE_PLACES=['pub','cafe','venue','market','electronics','petshop','clothing','buildshop','fitness','spa','park','education','clinic','barber','salon','dev-studio','grooming','garden-shop','industrial','work-it','work-detail','work-marketing','work-clinic'] as const;
type Style='mainstreet'|'retail'|'commercial'|'green'|'office'|'industrial';
const styles:Partial<Record<PlaceId,Style>>={pub:'mainstreet',coffeehouse:'mainstreet',cafe:'mainstreet',petshop:'mainstreet',clothing:'mainstreet',barber:'mainstreet',salon:'mainstreet',market:'retail',electronics:'retail',buildshop:'retail',venue:'commercial',fitness:'commercial',spa:'green',park:'green','garden-shop':'green',grooming:'mainstreet',education:'office',clinic:'office','dev-studio':'office','work-it':'office','work-marketing':'office','work-clinic':'office','work-detail':'industrial',industrial:'industrial'};
type Footprint={minX:number;maxX:number;minZ:number;maxZ:number};
type Part={x:number;y:number;z:number;w:number;h:number;d:number;color:number;rz:number;ry:number};
const asphalt=0x5c6468,curb=0xb6b6ac,paving=0xbeb39f,grass=0x839b70,ink=0x384750;
class Street {
 readonly root=new THREE.Group();
 private solids:Part[]=[];private windows:Part[]=[];private foliage:Part[]=[];private lawns:Part[]=[];private wheels:Part[]=[];
 private glow:THREE.MeshStandardMaterial;
 constructor(private resources:LocationResources){this.root.name='Townscape 131 · decorative context';this.glow=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,emissive:0xffcb83,emissiveIntensity:0});this.glow.userData.window=true;resources.materials.push(this.glow);}
 box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,rz=0,ry=0,window=false){(window?this.windows:this.solids).push({x,y,z,w,h,d,color,rz,ry});}
 ground(x:number,z:number,w:number,d:number,c:number,y=-.13){this.box(x,y-.05,z,w,.1,d,c);}
 lawn(x:number,z:number,w:number,d:number,color:number,y=-.23){this.lawns.push({x,y:y-.05,z,w,h:.1,d,color,rz:0,ry:0});}
 road(x:number,z:number,w:number,d=5.8,crossings:number[]=[],driveway?:number){this.ground(x,z,w,d+3.4,paving);this.ground(x,z,w,d,asphalt,-.11);
  for(const side of [-1,1]){const gaps=[...crossings.map(c=>[c-3.1,c+3.1]),...(side===1&&driveway!==undefined?[[driveway-1.6,driveway+1.6]]:[])].sort((a,b)=>a[0]-b[0]);let end=x-w/2;for(const [a,b] of [...gaps,[x+w/2,x+w/2]]){const edge=Math.min(a,x+w/2);if(edge>end)this.box((end+edge)/2,-.055,z+side*(d/2+.11),edge-end,.16,.22,curb);end=Math.max(end,b);}}
  for(let i=x-w/2+1.6;i<x+w/2-1;i+=3.2)if(crossings.every(c=>Math.abs(i-c)>3.6))this.box(i,-.052,z,1.3,.018,.10,0xe2d6ae);
 }
 shrub(x:number,z:number,h=.6){this.foliage.push({x,y:h*.40-.04,z,w:h*.82,h:h*.6,d:h*.70,color:0x708d60,rz:0,ry:0});}
 tree(x:number,z:number,h=3){this.box(x,h*.28-.13,z,.22,h*.56,.22,0x806950);for(let i=0;i<3;i++){const r=1-i*.22;this.foliage.push({x:x+(i%2?.16:-.12),y:h*(.57+i*.13),z,w:r*h*.33,h:h*.23,d:r*h*.30,color:[0x64865f,0x789565,0x8aa275][i],rz:0,ry:0});}}
 planter(x:number,z:number,w=1.8){this.box(x,.12,z,w,.32,.72,0xa9a38e);this.box(x,.285,z,w-.12,.04,.58,0x786952);for(let dx=-w/2+.24;dx<w/2;dx+=.48)this.shrub(x+dx,z,.48);}
 bench(x:number,z:number){this.box(x,.43,z,1.52,.11,.44,0x947352);this.box(x,.75,z-.20,1.52,.35,.08,0x947352);for(const dx of [-.57,.57])this.box(x+dx,.20,z,.09,.43,.38,ink);}
 crosswalk(x:number,z:number){for(let i=0;i<6;i++)this.box(x+(i-2.5)*.49,-.044,z,.29,.02,5.5,0xe1dfd0);}
 sideRoad(x:number,z:number,d:number){this.ground(x,z,8.6,d,paving,-.134);this.ground(x,z,5.8,d,asphalt,-.108);for(let i=z-d/2+1.6;i<z+d/2-1;i+=3.2)this.box(x,-.048,i,.1,.018,1.3,0xe2d6ae);}
 warehouse(x:number,z:number,w:number,d:number,h:number,color:number){this.box(x,h/2-.13,z,w,h,d,color);this.box(x,h-.03,z,w+.2,.22,d+.3,0x657176);this.box(x,h+.16,z-.35,w*.75,.34,d*.38,0x9ca5a5);const front=z+d/2+.065;for(const dx of [-w*.25,w*.25]){this.box(x+dx,1.3,front,2.4,2.8,.12,0x6d777c);for(let y=.35;y<2.6;y+=.28)this.box(x+dx,y,front+.075,2.32,.035,.035,0x9ca4a5);this.box(x+dx,2.94,front+.45,2.8,.14,.94,0x59666e);}this.box(x,h-.53,front+.06,w*.83,.4,.06,0x9bafb4,0,0,true);}
 office(x:number,z:number,w:number,d:number,h:number,color:number){this.box(x,h/2-.13,z,w,h,d,color);this.box(x,h-.04,z,w+.2,.18,d+.24,0x6d7f82);const front=z+d/2+.05;for(let y=1.15;y<h-.55;y+=1.65){this.box(x,y,front,w*.86,1.0,.10,0x526c77);for(let dx=-w*.36;dx<=w*.37;dx+=1.18)this.box(x+dx,y,front+.06,.98,.85,.025,0x90b0b3,0,0,true);this.box(x,y+.58,front+.11,w*.88,.09,.19,0xc0c6bc);}this.box(x,.80,front+.17,1.40,1.8,.26,0x48636b);}
 service(x:number,z:number){this.box(x,.42,z,1.2,.96,.80,0x637b71);this.box(x,.94,z,1.27,.13,.86,0x475850);this.box(x+1.5,.30,z,.9,.72,.90,0xa98c65);for(let i=0;i<3;i++)this.box(x+1.5,.69+i*.09,z,.92,.035,.92,0x78634e);}
 lamp(x:number,z:number){this.box(x,1.16,z,.11,2.52,.11,ink);this.box(x,2.38,z+.23,.09,.12,.52,ink);this.box(x,2.31,z+.46,.35,.13,.26,0xffe6b4,0,0,true);}
 car(x:number,z:number,color:number){this.box(x,.25,z,1.63,.43,3.54,color);this.box(x,.60,z-.22,1.43,.47,1.85,color);this.box(x,.66,z+.74,1.35,.35,.075,0x526d7a);this.box(x,.66,z-1.17,1.35,.34,.075,0x526d7a);for(const s of [-1,1])for(const a of [-1,1])this.wheels.push({x:x+s*.80,y:.17,z:z+a*1.04,w:.22,h:.21,d:.22,color:0x30373b,rz:Math.PI/2,ry:0});for(const s of [-1,1]){this.box(x+s*.53,.29,z+1.78,.30,.15,.035,0xf5ebca);this.box(x+s*.53,.29,z-1.78,.30,.13,.035,0xaa4946);}}
 building(x:number,z:number,w:number,d:number,h:number,color:number,pitched=false,yaw=0){const starts=[this.solids.length,this.windows.length];this.box(x,h/2-.13,z,w,h,d,color);this.box(x,.16,z,w+.14,.45,d+.13,0x8c8d82);
  if(pitched){const rise=.85;for(const s of [-1,1])this.box(x+s*w/4,h+rise/2-.13,z,Math.hypot(w/2,rise)+.24,.15,d+.42,0x6a625c,-s*Math.atan2(rise,w/2));}
  else {this.box(x,h-.04,z,w+.22,.22,d+.22,0x596a70);this.box(x,h+.18,z-.40,w*.32,.42,d*.35,0x89908d);}
  const front=z+d/2+.05;for(let row=0;row<Math.max(1,Math.floor(h/2));row++){const y=1.28+row*1.85;for(let i=0;i<Math.max(2,Math.floor(w/1.6));i++){const n=Math.max(2,Math.floor(w/1.6)),wx=x+(i-(n-1)/2)*w/n;this.box(wx,y,front,.99,.96,.08,0x586d72);this.box(wx,y,front+.05,.82,.77,.035,row?0x9eaaa5:0xb1c3c0,0,0,true);this.box(wx,y-.51,front+.06,1.08,.09,.22,0xd5cfbc);}}
  this.box(x,.85,front+.08,.85,1.9,.13,0x495b60);this.box(x,2.33,front+.12,w*.7,.24,.25,0xe0d4bb);
  for(const side of [-1,1]){this.box(x+side*(w/2-.16),h/2-.13,front+.10,.24,h,.18,0xc0b29c);
   for(let j=0;j<Math.max(1,Math.floor(d/2.5));j++){const zz=z+(j-(Math.max(1,Math.floor(d/2.5))-1)/2)*2.1;this.box(x+side*(w/2+.035),1.53,zz,.07,.94,.96,0x687d80,0,0,true);}}
  if(h>4)this.box(x,h-.63,front+.08,w+.08,.11,.14,0xc3b9a7);
  const variant=Math.abs(Math.round(x*11+z*7))%3;
  if(variant===0){for(const sx of [-1,1])this.box(x+sx*w*.24,2.12,front+.36,w*.37,.12,.65,0x697f76);}
  else if(variant===1){for(const yy of [.67,2.20])this.box(x,yy,front+.11,w*.88,.12,.14,0xb7a48a);}
  else{this.box(x,2.48,front+.17,w*.82,.42,.18,0x6d7f81);for(const sx of [-1,1])this.box(x+sx*w*.42,1.3,front+.13,.15,2.38,.20,0xa7a090);}
  if(yaw)for(const [list,start] of [[this.solids,starts[0]],[this.windows,starts[1]]] as const)for(let i=start;i<list.length;i++){const p=list[i],dx=p.x-x,dz=p.z-z;p.x=x+dx*Math.cos(yaw)+dz*Math.sin(yaw);p.z=z-dx*Math.sin(yaw)+dz*Math.cos(yaw);p.ry+=yaw;}
 }
 finish(){const material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.91,emissiveIntensity:0});const plants=seasonalMaterial(material.clone(),'plants'),lawn=seasonalMaterial(material.clone(),'lawn');this.resources.materials.push(material,plants,lawn);
  for(const [parts,mat,geometry] of [[this.solids,material,cube],[this.windows,this.glow,cube],[this.foliage,plants,orb],[this.lawns,lawn,cube],[this.wheels,material,drum]] as const){if(!parts.length)continue;const mesh=new THREE.InstancedMesh(geometry,mat,parts.length);const object=new THREE.Object3D();parts.forEach((p,i)=>{object.position.set(p.x,p.y,p.z);object.scale.set(p.w,p.h,p.d);object.rotation.set(0,p.ry,p.rz);object.updateMatrix();mesh.setMatrixAt(i,object.matrix);mesh.setColorAt(i,new THREE.Color(p.color));});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.raycast=()=>{};mesh.castShadow=false;mesh.receiveShadow=false;this.root.add(mesh);}
  this.root.userData.partCount=this.solids.length+this.windows.length+this.foliage.length+this.lawns.length+this.wheels.length;return {root:this.root,setNight:(night:boolean)=>{this.glow.emissiveIntensity=night?.38:0;}};
 }
}
export function buildLocationTownscape(place:PlaceId,resources:LocationResources,envelope?:Footprint){
 if(!(TOWNSCAPE_PLACES as readonly PlaceId[]).includes(place))return;
 const s=new Street(resources),floor=floorFor(place),f=envelope?{minX:Math.min(floor.minX,envelope.minX),maxX:Math.max(floor.maxX,envelope.maxX),minZ:Math.min(floor.minZ,envelope.minZ),maxZ:Math.max(floor.maxZ,envelope.maxZ)}:floor;
 const cx=(f.minX+f.maxX)/2,cz=(f.minZ+f.maxZ)/2,w=f.maxX-f.minX,d=f.maxZ-f.minZ,front=f.maxZ+.55,back=f.minZ-.55,half=w/2+18,style=styles[place]??'mainstreet',green=style==='green',industrial=style==='industrial',commercial=style==='commercial'||style==='retail';
 s.root.userData.style=style;
 s.root.userData.streetLane={x:cx,z:front+5.25,length:w+36,axis:"x"};
 s.root.userData.streetWalk={x:cx-w/4-3,z:front+8.48,length:Math.max(7,w/2+6),axis:"x"};
 s.lawn(cx,cz,w+44,d+44,green?0x8ca577:grass,-.23);
 const exit=STATIONS[place].find(st=>st.action.kind==='door'&&st.action.destination==='district'),entryX=exit?.center.x??cx,sideX=cx+w/2+12;
 const count=place==='venue'?8:commercial?6:green?3:4,pw=count*2.8,driveX=cx+pw/2+1.6,parkZ=front+12.6;
 // A continuous apron joins the existing cutaway to the street, without touching interior floors.
 s.ground(cx,front+.93,w+2.0,2.96,paving,-.105);
 s.ground(entryX,front+.62,2.4,2.28,0xcfc2aa,-.094);
 s.road(cx,front+5.25,w+42,5.1,[sideX],driveX);
 for(let x=cx-w/2-3;x<cx+w/2+3;x+=1.2)s.box(x,-.072,front+1.13,.027,.012,2.3,0xa99d89);
 for(let x=cx-w/2+1;x<cx+w/2-1;x+=3.8){if(Math.abs(x-entryX)<2.0)continue;s.planter(x,front+1.55,1.35);if(Math.abs(x-cx)>w*.28)s.bench(x,front+.55);}
 s.ground(cx,back-2.2,w+10,4,0xb1ab98);
 // The city block continues at the side instead of terminating at the floor edge.
 s.sideRoad(sideX,cz, d+28);
 s.crosswalk(sideX-4.9,front+5.25);
 const site=districtSite(place);
 if(site&&place!=='park'){
  const neighbors=DISTRICT_SITES.filter(n=>n.x===site.x&&n.place!==site.place&&n.place!=='park').sort((a,b)=>Math.abs(a.z-site.z)-Math.abs(b.z-site.z));
  const left=neighbors.find(n=>(n.z-site.z)*site.turn>0),right=neighbors.find(n=>(n.z-site.z)*site.turn<0);
  for(const [side,n] of [[-1,left],[1,right]] as const){if(n){const x=cx+side*(w/2+5+n.w/2);s.building(x,back-4.3,n.w*1.35,5.7,n.place==='work-it'?4.7:3.4,n.color,n.place==='cafe'||n.place==='pub');}else s.tree(cx+side*(w/2+5),back-3.2,3.8);}
  s.root.userData.neighbors=[left?.place,right?.place].filter(Boolean);
 }
 const n=Math.max(3,Math.min(7,Math.ceil(w/(commercial||industrial?9:7))+1)),pitch=commercial||industrial?9.8:7.6;
 const palette=industrial?[0x859097,0xa3a5a0,0x9a8b7b]:green?[0xb3b6a2,0xc0b6a1,0x98aaa0]:style==='office'?[0xa8b5b4,0xb5b7aa,0x97a8ae]:[0xb6aa95,0xc0ad98,0xa9b8ad,0xb6a192];
 for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*pitch,z=back-(green?14:12)-(i%2)*.75;if(industrial)s.warehouse(x,z,pitch-1.0,7.0,4.5+(i%2)*.6,palette[i%palette.length]);else if(style==='office'||commercial&&i%2===0)s.office(x,z,pitch-1.1,6.2,3.8+(i%3)*.7,palette[i%palette.length]);else s.building(x,z,pitch-1.1,commercial?7:5.7,green?3.2+(i%2)*.6:3.4+(i%3)*.65,palette[i%palette.length],!commercial&&i%2===0);if(!industrial)s.tree(x+pitch*.43,z+4.4,2.7+(i%3)*.35);}
 // Entry lane leads from a lowered curb into a maneuvering aisle behind the bays.
 s.ground(driveX,front+12.4,3.2,9.2,asphalt,-.10);
 s.ground(cx,parkZ,pw,5.3,asphalt,-.12);
 s.ground(cx,parkZ+4.0,pw,2.7,asphalt,-.12);
 for(let i=0;i<=count;i++)s.box(cx-pw/2+i*2.8,-.054,parkZ,.075,.018,4.7,0xd8d5be);
 const privateBays={family:{x:cx-pw/2+1.4,z:parkZ},mini:{x:cx-pw/2+4.2,z:parkZ}};
 s.root.userData.privateBays=privateBays;
 for(let i=2;i<count;i++)if(i%3!==1)s.car(cx-pw/2+(i+.5)*2.8,parkZ,[0x758993,0xb7b2a1,0x8e665c,0x657b6a][i%4]);
 s.box(cx-pw/2-.12,-.045,parkZ+1.3,.24,.18,7.8,curb);s.box(cx,-.045,parkZ+5.45,pw,.18,.22,curb);
 s.ground(cx,back-7.9,w+8,1.4,paving,-.12);
 if(industrial){for(let i=0;i<3;i++)s.service(cx+(i-1)*3.2,back-6);}
 else{for(const side of [-1,1]){s.planter(cx+side*(pw/2+1.1),parkZ+5.9,2.0);s.lamp(cx+side*(pw/2+1.1),parkZ+5.5);}}
 for(const side of [-1,1]){const x=cx+side*(w/2+3.1);s.lamp(x,front+3.25);s.tree(x,back-1.8,3.2);s.tree(cx+side*(half-2),back-7.5,4);if(!industrial){s.planter(x,front+1.2,2.3);s.bench(x,front+2.3);}else s.service(x,front+1.7);}
 if(green){for(let i=0;i<6;i++){s.tree(cx+(i-2.5)*3.1,back-6.2,3.4+(i%3)*.38);s.shrub(cx+(i-2.5)*3.1,back-4.2,1.2);}s.ground(cx,back-3.3,w,1.4,paving,-.12);}
 if(industrial||commercial){s.service(cx-w/2-2.5,back-2.1);s.ground(cx,back-4.9,w,2.7,asphalt,-.12);}
 if(style==='mainstreet'){for(const side of [-1,1]){const x=cx+side*(w/2+3.2);s.box(x,.05,cz,2.1,.19,d+2,0xb8b09a);s.planter(x,cz-1.6,1.45);s.lamp(x,cz+2);}}
 return s.finish();
}
export function buildDistrictTownscape(resources:LocationResources){
 const s=new Street(resources),f=DISTRICT_CORE_FLOOR;
 // Extend outside the real district only; no new walkable stations or obstacles.
 for(const side of [-1,1]){const edge=side*(f.maxX+1);s.lawn(edge+side*11,12.0,22,50,grass,-.25);s.sideRoad(edge+side*4,11.9,48);
  for(let i=2;i<6;i++){s.lamp(edge+side*.65,-24+i*10);s.planter(edge+side*.75,-20+i*10,1.35);}
  for(let i=2;i<5;i++){const bz=-22+i*12;s.building(edge+side*14.5,bz,7.8,8.2,3.7+(i%3)*.65,[0xb0a38f,0xa0aaa6,0xc1b59d][(i+(side===1?1:0))%3],i%2===0,-side*Math.PI/2);s.tree(edge+side*12,bz+5,3.1);}
 }
 const districtBays:Record<string,{family:{x:number;z:number};mini:{x:number;z:number}}>= {};
 for(const {place,x,z} of DISTRICT_PARKING_LOTS){
  s.ground(x,z,3.2,11.8,asphalt,-.12);
  s.ground(x-Math.sign(x)*2.15,z,2.4,11.8,asphalt,-.12);
  if(place==='park')s.ground(x-4.2,z,7.2,2.6,asphalt,-.118);
  for(const dz of [-5.8,0,5.8])s.box(x,-.103,z+dz,3.0,.018,.075,0xd8d5be);
  districtBays[place]={family:{x,z:z-2.9},mini:{x,z:z+2.9}};
 }
 s.root.userData.districtBays=districtBays;
 s.root.userData.streetLane={x:f.maxX+5,z:11.0,length:43,axis:"z"};
 s.root.userData.streetWalk={x:-(f.maxX+1+7.65),z:-4,length:10,axis:"z"};
 s.lawn(0,f.maxZ+10,95,20,grass,-.24);s.road(0,f.maxZ+5,77,5.8,[-(f.maxX+5),f.maxX+5]);
 for(let i=0;i<6;i++)s.building(-25+i*10,f.maxZ+14,8,6,3.5+(i%2),[0xa6a99b,0xb7a695,0x97aaa6][i%3],i%3===0,Math.PI);
 return s.finish();
}
