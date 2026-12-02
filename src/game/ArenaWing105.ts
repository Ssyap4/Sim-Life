import * as THREE from 'three';
import {cube,drum,orb,softCube,finish,batchRigidParts,type XYZ} from './ArtKit';
import {ARENA_ZONES,type ArenaZone} from '../shared/arena105';
const ink=0x293d4b,cream=0xf5ebd6,steel=0x52636c;
function piece(g:THREE.Group,size:XYZ,pos:XYZ,color:number,geo:THREE.BufferGeometry=cube){
 const m=new THREE.Mesh(geo,finish(color,'wood'));m.scale.set(...size);m.position.set(...pos);g.add(m);return m;
}
function disc(g:THREE.Group,x:number,y:number,z:number,r:number,c:number){
 const m=piece(g,[r,.035,r],[x,y,z],c,drum);m.rotation.x=Math.PI/2;return m;
}
function target(g:THREE.Group,x:number,y:number,z:number,r:number,colors:number[]){
 for(let i=0;i<colors.length;i++)disc(g,x,y,z+i*.025,r*(1-i/colors.length),colors[i]);
}
export function buildArenaWingZone(id:ArenaZone){
 const a=ARENA_ZONES[id],g=new THREE.Group();g.name='arena-preview-'+id;g.position.set(a.x,0,a.z);
 const p=(s:XYZ,v:XYZ,c:number,geo?:THREE.BufferGeometry)=>piece(g,s,v,c,geo);
 p([a.w,.055,a.d],[0,.028,0],a.color);
 for(const side of [-1,1])p([.07,.08,a.d],[side*(a.w/2-.055),.07,0],cream);
 for(const z of [-a.d/2+.065,a.d/2-.065])p([a.w,.08,.07],[0,.07,z],cream);
 if(id==='darts'||id==='gallery'||id==='axes'||id==='archery'){
  p([a.w-.18,2.1,.18],[0,1.10,-a.d/2+.16],ink);
  for(const x of [-a.w/2+.12,0,a.w/2-.12])p([.11,1.18,a.d-.35],[x,.63,-.12],steel);
  for(const side of [-1,1]){
   const x=side*1.03,z=-a.d/2+.36;
   if(id==='gallery'){
    p([1.75,1.35,.17],[x,1.42,z-.02],0x526d7b,softCube);p([1.66,1.2,.12],[x,1.42,z],0x172b38);p([1.53,.045,.045],[x,2.025,z+.09],0x74d3cf);p([1.53,.045,.045],[x,.82,z+.09],0x74d3cf);
    for(let i=0;i<3;i++)target(g,x+(i-1)*.48,1.40+(i%2)*.25,z+.10,.18,[0x417c9d,cream,0xe79b62]);
    p([1.52,.88,.36],[x,.48,a.d/2-.46],ink,softCube);
    p([1.56,.09,.43],[x,.96,a.d/2-.46],a.color);p([.65,.10,.26],[x,1.04,a.d/2-.46],0x192f3e,softCube);p([.18,.06,.18],[x-.15,1.12,a.d/2-.46],0x70c7be,drum);p([.13,.05,.13],[x+.15,1.12,a.d/2-.46],0xf1bd76,drum);
   }else{
    if(id==='axes')for(let i=0;i<6;i++)p([1.63,.32,.11],[x,.57+i*.32,z],i%2?0xa58057:0xbd956a);
    target(g,x,1.49,z+.15,id==='darts'?.57:.68,id==='darts'?[0x243b42,0x9e5048,cream,0x3e776e,0xc65854]:id==='axes'?[0x845d3e,0xd4b385,0x936745,0xd4b385,0xa54e43]:[cream,0x353c44,0x4e83aa,0xb85d57,0xe9c663]);
    if(id==='darts')for(let i=0;i<20;i++){const t=i*Math.PI/10,m=p([.018,.50,.017],[x+Math.sin(t)*.28,1.49+Math.cos(t)*.28,z+.27],i%2?0xc1baad:0x52615d);m.rotation.z=-t;}
   }
   p([1.62,.018,.065],[x,.071,a.d/2-.62],cream);
  }
 }else if(id==='dance'){
  for(const side of [-1,1]){
   const x=side*1.16;p([2.10,.19,2.45],[x,.14,-.16],ink,softCube);
   for(let i=0;i<9;i++)p([.57,.026,.64],[x+(i%3-1)*.63,.25,-.16+(Math.floor(i/3)-1)*.70],i===4?cream:[0x9878c4,0x5ca9bc,0xd2769c][i%3]);
   p([1.92,1.15,.22],[x,1.77,1.34],ink);p([1.66,.86,.04],[x,1.77,1.20],0x344e69);
   for(let i=0;i<4;i++)p([.26,.32,.025],[x+(i-1.5)*.37,1.75,1.17],[0x5ca9bc,0xd2769c,0x9878c4,0xe7be67][i]);
   p([.16,1.20,.18],[x,.75,1.34],steel);
  }
 }else if(id==='mole'){
  for(const side of [-1,1]){
   const x=side*.98;p([1.77,.91,1.43],[x,.52,.45],ink,softCube);p([1.82,.12,1.48],[x,1.00,.45],0xe8c083,softCube);
   for(let i=0;i<9;i++){const xx=x+(i%3-1)*.48,zz=.45+(Math.floor(i/3)-1)*.39;p([.29,.032,.29],[xx,1.08,zz],0x39464a,drum);if(i===2||i===6){p([.22,.19,.22],[xx,1.16,zz],0xa67858,orb);p([.027,.028,.027],[xx-.045,1.20,zz-.088],ink,orb);p([.027,.028,.027],[xx+.045,1.20,zz-.088],ink,orb);}}
   p([1.60,.76,.14],[x,1.45,1.22],a.color,softCube);p([1.36,.41,.035],[x,1.48,1.13],ink);
  }
 }else{
  p([a.w-.28,.16,a.d-.24],[0,.14,0],0x627c91,softCube);
  for(let i=0;i<6;i++)p([a.w-.36,.012,.022],[0,.23,-1.65+i*.66],0x91aab6);
  for(const side of [-1,1]){
   p([1.45,.42,1.42],[side*1.4,.42,0],ink,softCube);
   p([1.48,.13,1.45],[side*1.4,.69,0],side<0?0xc97577:0x699ec2,softCube);
  }
  p([1.42,.16,.68],[0,.64,0],0xc1a893,softCube);
  for(const side of [-1,1])for(const x of [-a.w/2+.20,a.w/2-.20])p([.20,.70,.20],[x,.45,side*(a.d/2-.20)],a.color,softCube);
 }
 batchRigidParts(g,true);return g;
}
