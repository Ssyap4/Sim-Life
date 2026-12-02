import * as THREE from 'three';
import {cube,drum,softCube,finish,batchRigidParts,type XYZ} from './ArtKit';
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
 if(id==='darts'||id==='gallery'||id==='archery'){
  p([a.w-.18,2.1,.18],[0,1.10,-a.d/2+.16],ink);
  p([a.w-.22,.075,.22],[0,2.16,-a.d/2+.19],a.color);
  for(const x of [-a.w/2+.22,a.w/2-.22])p([.10,1.94,.075],[x,1.12,-a.d/2+.29],steel);
  for(const x of [-a.w/2+.12,0,a.w/2-.12])p([.11,1.18,a.d-.35],[x,.63,-.12],steel);
  for(const side of [-1,1]){
   const x=side*(id==='archery'?2.30:1.03),z=-a.d/2+.36;
   if(id==='gallery'){
    p([1.75,1.35,.17],[x,1.42,z-.02],0x526d7b,softCube);p([1.66,1.2,.12],[x,1.42,z],0x172b38);p([1.53,.045,.045],[x,2.025,z+.09],0x74d3cf);p([1.53,.045,.045],[x,.82,z+.09],0x74d3cf);
    for(let i=0;i<3;i++)target(g,x+(i-1)*.48,1.40+(i%2)*.25,z+.10,.18,[0x417c9d,cream,0xe79b62]);
    p([1.52,.88,.36],[x,.48,a.d/2-.46],ink,softCube);
    p([1.56,.09,.43],[x,.96,a.d/2-.46],a.color);p([.65,.10,.26],[x,1.04,a.d/2-.46],0x192f3e,softCube);p([.18,.06,.18],[x-.15,1.12,a.d/2-.46],0x70c7be,drum);p([.13,.05,.13],[x+.15,1.12,a.d/2-.46],0xf1bd76,drum);
   }else{
    target(g,x,1.49,z+.15,id==='darts'?.57:.68,id==='darts'?[0x243b42,0x9e5048,cream,0x3e776e,0xc65854]:[cream,0x353c44,0x4e83aa,0xb85d57,0xe9c663]);
    if(id==='darts')for(let i=0;i<20;i++){const t=i*Math.PI/10,m=p([.018,.50,.017],[x+Math.sin(t)*.28,1.49+Math.cos(t)*.28,z+.27],i%2?0xc1baad:0x52615d);m.rotation.z=-t;}
   }
   p([1.62,.018,.065],[x,.071,a.d/2-.62],cream);
   for(const dx of [-.68,.68])p([.045,.018,1.52],[x+dx,.072,a.d/2-1.42],a.color);
  }
 }else if(id==='dance'){
  for(const side of [-1,1]){
   const x=side*1.65;p([2.10,.19,2.45],[x,.14,-.16],ink,softCube);
   for(let i=0;i<9;i++){const dx=i%3-1,dz=Math.floor(i/3)-1,px=x+dx*.63,pz=-.16+dz*.70;const c=i===4?cream:dx===-1&&dz===0?0x72c6e8:dx===1&&dz===0?0xf0c46d:dx===0&&dz===-1?0xd586a9:dx===0&&dz===1?0xa58ae6:0x536577;p([.57,.026,.64],[px,.25,pz],c);if(Math.abs(dx)+Math.abs(dz)===1){const arrow=new THREE.Group();arrow.position.set(px,.266,pz);arrow.rotation.y=Math.atan2(dx,dz);const tip=piece(arrow,[.17,.008,.035],[-.056,0,.095],ink);tip.rotation.y=-.72;const tip2=piece(arrow,[.17,.008,.035],[.056,0,.095],ink);tip2.rotation.y=.72;piece(arrow,[.045,.008,.25],[0,0,-.035],ink);g.add(arrow);}}
   p([1.92,1.15,.22],[x,1.77,1.34],ink);p([1.66,.86,.04],[x,1.77,1.20],0x344e69);
   for(let i=0;i<4;i++){p([.26,.32,.025],[x+(i-1.5)*.37,1.75,1.17],[0x72c6e8,0xd586a9,0xa58ae6,0xf0c46d][i]);p([.26,.045,.02],[x+(i-1.5)*.37,1.40,1.16],0xb8c3c6);}
   p([.16,1.20,.18],[x,.75,1.34],steel);
  }
 }else{
  p([a.w-.28,.16,a.d-.24],[0,.14,0],0x627c91,softCube);
  for(let i=0;i<6;i++)p([a.w-.36,.012,.022],[0,.23,-1.65+i*.66],0x91aab6);
  for(const side of [-1,1]){
   p([1.45,.42,1.42],[side*1.25,.42,0],ink,softCube);
   p([1.48,.13,1.45],[side*1.25,.69,0],side<0?0x699ec2:0xc97577,softCube);
  }
  p([1.02,.12,.82],[0,.62,0],0x8199a7,softCube);
  for(const side of [-1,1]){p([1.5,.035,.075],[side*1.25,.775,-.60],cream);p([1.5,.035,.075],[side*1.25,.775,.60],cream);}
  for(const side of [-1,1])for(const x of [-a.w/2+.20,a.w/2-.20])p([.20,.70,.20],[x,.45,side*(a.d/2-.20)],a.color,softCube);
 }
 batchRigidParts(g,true);return g;
}
