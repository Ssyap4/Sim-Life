import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cube,finish,colors as C,paintedMap,panel,batchRigidParts} from './ArtKit';
import {HOUSE,HOUSE_WING} from '../shared/home';

export const DOOR_CLEAR_HEIGHT=2.24;
export const DOOR_THRESHOLD_TOP=.044;
// Private material: do not modify the global wood finish shared with furniture.
const doorwayDepthMaterial=new Map<THREE.Material,THREE.Material>();
export function stableDoorTrimMaterial(source:THREE.Material){
 let m=doorwayDepthMaterial.get(source);
 if(!m){m=source.clone();m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-4;doorwayDepthMaterial.set(source,m);}
 return m;
}
type Passage={x:number;z:number;width:number};
/** All upright casing sits outside the existing clear opening.
 * In contrast to the old knee-high headers, the lintel clears the actor. */
export function addPassageFinish(parent:THREE.Group,p:Passage,axis:'x'|'z'){
 const frame=new THREE.Group();
 frame.name='Finished passage';frame.position.set(p.x,0,p.z);
 if(axis==='z')frame.rotation.y=Math.PI/2;
 const add=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{
  const m=new THREE.Mesh(cube,finish(color,'wood'));
  m.scale.set(w,h,d);m.position.set(x,y,z);m.receiveShadow=true;frame.add(m);
 };
 const half=p.width/2,h=DOOR_CLEAR_HEIGHT;
 // Separate exposed planes, not polygonOffset: the shared wood material
 // also belongs to furniture. The base, upright and header meet without
 // overlapping coplanar faces. Preserve the navigable opening exactly.
 const base=.14;
 for(const side of [-1,1]){
  add(.25,h-base,.09,0,(h+base)/2,side*(half+.045),C.walnut);
  for(const x of [-.143,.143])add(.038,h+.015-base,.13,x,(h+base)/2,side*(half+.071),C.oat);
  add(.285,base,.12,0,base/2,side*(half+.063),C.walnut);
 }
 add(.25,.105,p.width+.18,0,h+.0525,0,C.walnut);
 for(const x of [-.143,.143])add(.038,.065,p.width+.26,x,h+.078,0,C.oat);
 // One uninterrupted cap: no touching decorative strips at the threshold.
 // Keep it above every stock/renovated floor and bias only this doorway trim.
 const top=DOOR_THRESHOLD_TOP,bottom=-.005;
 add(.34,top-bottom,p.width,0,(top+bottom)/2,0,C.oat);
 batchRigidParts(frame,true);
 for(const child of frame.children)if(child instanceof THREE.Mesh&&!Array.isArray(child.material))child.material=stableDoorTrimMaterial(child.material);
 frame.traverse(o=>{if(o instanceof THREE.Mesh)o.raycast=()=>{};});
 parent.add(frame);return frame;
}

/** The frames never animate or take taps. Combine all of one shell's
 * vertex-colored jamb meshes in shell-local coordinates, preserving UVs. */
export function batchPassageFinishes(parent:THREE.Group):void{
 const frames=parent.children.filter(o=>o.name==='Finished passage');
 if(frames.length<2)return;
 const parts=frames.flatMap(f=>f.children.map(m=>({f,m})));
 if(parts.some(({m})=>!(m instanceof THREE.Mesh)||Array.isArray(m.material)))return;
 const meshes=parts as {f:THREE.Object3D;m:THREE.Mesh}[];
 const material=meshes[0].m.material;
 if(meshes.some(({m})=>m.material!==material))return;
 const sources=meshes.map(({f,m})=>{
  f.updateMatrix();m.updateMatrix();
  return m.geometry.clone().applyMatrix4(m.matrix).applyMatrix4(f.matrix);
 });
 const merged=mergeGeometries(sources);
 sources.forEach(g=>g.dispose());
 if(!merged)return;
 const batch=new THREE.Mesh(merged,material);
 batch.name='Batched finished passages';batch.receiveShadow=true;batch.raycast=()=>{};
 for(const f of frames)parent.remove(f);
 for(const g of new Set(meshes.map(({m})=>m.geometry)))g.dispose();
 parent.add(batch);
}

function wallArtMap(){
 return paintedMap('home-rear-gallery-118',512,256,ctx=>{
  for(let i=0;i<2;i++){
   const x=i*256;ctx.save();ctx.translate(x,0);
   ctx.fillStyle='#594534';ctx.fillRect(0,0,256,256);
   ctx.fillStyle='#ebdfcb';ctx.fillRect(8,8,240,240);
   ctx.beginPath();ctx.rect(23,23,210,210);ctx.clip();
   const sky=ctx.createLinearGradient(0,23,0,233);
   sky.addColorStop(0,i?'#adcbd6':'#b7d5da');sky.addColorStop(1,i?'#e7d8b8':'#e0cba6');
   ctx.fillStyle=sky;ctx.fillRect(23,23,210,210);
   if(i){
    const sea=ctx.createLinearGradient(0,116,0,233);sea.addColorStop(0,'#719eae');sea.addColorStop(1,'#276a76');ctx.fillStyle=sea;ctx.fillRect(23,116,210,117);
    ctx.fillStyle='#f6dc9f';ctx.beginPath();ctx.arc(168,82,22,0,Math.PI*2);ctx.fill();
    for(let n=0;n<22;n++){ctx.strokeStyle=n%3?'#d2e0d788':'#f8e6ba99';ctx.lineWidth=1+n*.08;ctx.beginPath();const y=121+n*5;ctx.moveTo(23,y);ctx.quadraticCurveTo(100,y+Math.sin(n)*7,233,y-2);ctx.stroke();}
    ctx.fillStyle='#a6947d';ctx.beginPath();ctx.moveTo(23,174);ctx.lineTo(66,196);ctx.lineTo(96,233);ctx.lineTo(23,233);ctx.fill();
   }else{
    const peaks=[[23,178],[61,120],[82,151],[137,59],[177,132],[193,109],[233,174],[233,233],[23,233]];
    ctx.fillStyle='#627e8e';ctx.beginPath();peaks.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    ctx.fillStyle='#e8eee8';ctx.beginPath();ctx.moveTo(137,59);ctx.lineTo(167,112);ctx.lineTo(145,102);ctx.lineTo(130,123);ctx.lineTo(114,99);ctx.closePath();ctx.fill();
    for(const [y,color] of [[180,'#6e9081'],[203,'#456f60']] as const){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(23,y);ctx.quadraticCurveTo(81,y-34,130,y+4);ctx.quadraticCurveTo(181,y-24,233,y);ctx.lineTo(233,233);ctx.lineTo(23,233);ctx.fill();}
   }ctx.restore();
  }
 });
}
export function bedroomLandscape(parent:THREE.Group){
 const root=new THREE.Group();root.name='Bedroom mountain lake artwork';
 const map=paintedMap('bedroom-mountain-lake-118',512,288,c=>{
  const sky=c.createLinearGradient(0,0,0,180);sky.addColorStop(0,'#8eb6cb');sky.addColorStop(1,'#f3d9b2');c.fillStyle=sky;c.fillRect(0,0,512,288);
  for(const [base,col,pts] of [[164,'#8da6b0',[[0,122],[68,64],[125,130],[212,40],[282,123],[355,78],[440,128],[512,80]]],[190,'#577886',[[0,158],[82,107],[152,170],[255,53],[337,157],[401,111],[512,164]]]] as const){c.fillStyle=col;c.beginPath();c.moveTo(0,base);for(const [x,y] of pts)c.lineTo(x,y);c.lineTo(512,base);c.closePath();c.fill();}
  c.fillStyle='#e9eeeb';c.beginPath();c.moveTo(255,53);c.lineTo(294,105);c.lineTo(266,94);c.lineTo(245,116);c.lineTo(229,86);c.closePath();c.fill();
  const water=c.createLinearGradient(0,175,0,288);water.addColorStop(0,'#8fb3ad');water.addColorStop(1,'#366d72');c.fillStyle=water;c.fillRect(0,175,512,113);
  for(let i=0;i<30;i++){const y=180+i*3.5,x=(i*67)%512;c.fillStyle=i%3?'#d2e1cd66':'#e8c89b88';c.fillRect(x,y,42+i*2,1.3);}
  for(const side of [-1,1])for(let i=0;i<8;i++){const x=side<0?i*14:512-i*15,base=284-i*4,h=42+(i*17)%65;c.fillStyle=i%2?'#254f49':'#38645a';c.beginPath();c.moveTo(x,base-h);c.lineTo(x-17,base);c.lineTo(x+17,base);c.closePath();c.fill();}
 });
 const frame=new THREE.Mesh(cube,finish(0x5e4433,'wood'));frame.scale.set(1.95,1.12,.055);root.add(frame);
 panel(root,[0,0,.033],[1.84,1.02],map,0x829eaa);
 root.traverse(o=>{if(o instanceof THREE.Mesh)o.raycast=()=>{};});
 parent.add(root);return root;
}
/** Architectural details stay on the existing wall, not in the furnishing grid. */
export function addRearFinish(parent:THREE.Group){
 const root=new THREE.Group();root.name='Rear wall finish 061';
 const add=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{
  const m=new THREE.Mesh(cube,finish(color,'wood'));m.scale.set(w,h,d);m.position.set(x,y,z);m.receiveShadow=true;root.add(m);
 };
 const z=HOUSE.minZ+.12;
 // Continuous crown and base trim on the wing, aligned with the main shell.
 const w=HOUSE_WING.maxX-HOUSE.maxX;
 add(w-.02,.13,.079,(HOUSE_WING.maxX+HOUSE.maxX)/2,.085,z+.04,C.walnut);
 add(w-.02,.04,.06,(HOUSE_WING.maxX+HOUSE.maxX)/2,.16,z+.035,C.oat);
 // Timber joinery at both rear corners, inside the wall envelope.
 for(const x of [HOUSE.minX+.13,HOUSE_WING.maxX-.13]){
  add(.16,3.10,.055,x,1.55,z+.018,C.walnut);
  add(.038,3.10,.025,x+.045,1.55,z+.054,C.oat);
 }
 // Framed landscape pair in the study, clear of the existing wall lights.
 // One shared atlas with UV subranges, mounted flush to the wall.
 const map=wallArtMap();
 for(const [i,x] of [5.82,8.65].entries()){
  add(.90,.77,.055,x,2.22,z+.035,C.walnut);
  const m=panel(root,[x,2.22,z+.066],[.83,.70],map,i?0x9cae92:0xb5c8bb);
  m.geometry=m.geometry.clone();
  const uv=m.geometry.getAttribute('uv');
  for(let n=0;n<uv.count;n++)uv.setX(n,(uv.getX(n)+i)/2);
 }
 batchRigidParts(root,true);
 root.traverse(o=>{if(o instanceof THREE.Mesh)o.raycast=()=>{};});
 parent.add(root);return root;
}