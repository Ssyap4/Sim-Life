import * as THREE from 'three';
import {batchRigidParts,cube,drum,orb,finish} from './ArtKit';
import {HOME_YARD,HOME_VERANDA} from '../shared/home';
import {gameDate} from '../shared/life';
import type {GameState} from '../shared/protocol';
import {occasionsAhead} from '../shared/familyLife';
import {holidayDecor,installedTree,TREE_IDS,type TreeId} from '../shared/holidayDecor124';

export function holidayTheme(day:number,state?:GameState){
 const d=gameDate(day);
 if(d.month===12||d.month===1&&d.day===1)return 'winter';
 if(state&&occasionsAhead({...state,clock:{day,minute:0}},0).some(o=>['vladBirthday','alinaBirthday','anniversary'].includes(o.id)))return 'birthday';
 if(d.month===4&&d.day===2)return 'easter';
 if(d.month===2&&d.day===2||d.month===3&&d.day===1)return 'spring';
 return 'none';
}
const cone=new THREE.ConeGeometry(1,1,16);
const bulb=new THREE.MeshBasicMaterial({color:0xffe6a1});
function part(g:THREE.Group,geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number,w:number,h:number,d:number,glow=false){
 const m=new THREE.Mesh(geo,glow?bulb:finish(color,'wood'));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
}
function noPick(g:THREE.Group){batchRigidParts(g,true);g.traverse(o=>{o.raycast=()=>{};});return g;}
const dimensions:Record<TreeId,{height:number;radius:number;tiers:number;colors:number[]}>={
 tree:{height:1.9,radius:.43,tiers:6,colors:[0x315e49,0x376b50,0x3e7758]},
 whiteTree:{height:2.1,radius:.44,tiers:7,colors:[0xe2e7e5,0xf5f2ed,0xcddad8]},
 largeTree:{height:2.6,radius:.45,tiers:9,colors:[0x244f38,0x315f41,0x3a6e48]},
};
export function buildHolidayTree(){
 const root=new THREE.Group(),{x,z}=HOME_YARD.planter;root.name='Owned holiday trees';root.position.set(x,.235,z);
 for(const id of TREE_IDS){
  const cfg=dimensions[id],g=new THREE.Group(),base=new THREE.Group(),ornaments=new THREE.Group(),lights=new THREE.Group();
  g.name=id;ornaments.name='ornaments';lights.name='treeLights';g.add(base,ornaments,lights);root.add(g);g.visible=false;
  part(base,drum,0x76513a,0,.17,0,.14,.34,.14);
  part(base,drum,id==='whiteTree'?0xb6b8bf:0x694e37,0,.065,0,.31,.13,.31);
  const height=cfg.height,tiers=cfg.tiers;
  for(let i=0;i<tiers;i++){
   const t=i/(tiers-1),radius=cfg.radius*(1-.82*(id==='largeTree'?Math.pow(t,1.55):t)),low=.30+t*(height-.66),h=Math.min(.48,height-low);
   part(base,cone,cfg.colors[i%3],0,low+h/2,0,radius,h,radius);
   // Broken branch silhouette. All lower branches remain within the protected planter.
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4+i*.52,r=radius*.66;
    const branch=part(base,cone,cfg.colors[(i+j)%3],Math.cos(a)*r,low+.10,Math.sin(a)*r,radius*.32,.28,radius*.32);
    branch.rotation.z=-Math.cos(a)*.3;branch.rotation.x=Math.sin(a)*.3;
    if(j%2===0)part(ornaments,orb,[0xc9454a,0xe5bc69,0xf4eee2,0x8cafd0][(i+j/2)%4],Math.cos(a)*radius*.84,low+.05,Math.sin(a)*radius*.84,.054,.062,.054);
    part(lights,orb,0xffffff,Math.cos(a+.24)*radius*.78,low+.12,Math.sin(a+.24)*radius*.78,.027,.027,.027,true);
   }
  }
  const star=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.052:.12;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y);}star.closePath();
  const top=new THREE.Mesh(new THREE.ExtrudeGeometry(star,{depth:.025,bevelEnabled:false}),finish(0xe5bc69,'metal'));top.position.set(0,height-.15,0);ornaments.add(top);
  noPick(base);noPick(ornaments);noPick(lights);ornaments.visible=false;lights.visible=false;
 }
 root.visible=false;return root;
}
export function updateHolidayTree(root:THREE.Group,state?:GameState){
 const id=state?installedTree(state):undefined,d=state?holidayDecor(state):undefined;
 root.visible=!!id;
 for(const g of root.children){g.visible=g.name===id;g.getObjectByName('ornaments')!.visible=!!d?.installed.ornaments;g.getObjectByName('treeLights')!.visible=!!d?.installed.treeLights;}
 return id;
}
export function buildHolidayGarlands(){
 const root=new THREE.Group();root.name='Owned holiday decorations';
 const groups={winter:new THREE.Group(),birthday:new THREE.Group(),easter:new THREE.Group(),spring:new THREE.Group(),house:new THREE.Group()};
 for(const [theme,g] of Object.entries(groups)){
  g.name='Holiday '+theme;g.visible=false;root.add(g);
  const colors=theme==='birthday'?[0xd88099,0xe5c077,0x89b2a1]:theme==='easter'?[0xe1b4c6,0xc0d69e,0xf0cd88]:theme==='spring'?[0xe4a2b3,0xe4cfb2,0x92b5a0]:[0xc74845,0x336a50,0xe5bc69];
  const house=theme==='house',winter=theme==='winter'||house;
  // Veranda: front steel beam at y 2.46, z 9.53. Home: inner face of living-room front wall.
  for(let i=0;i<23;i++){
   const t=i/22,x=house?-4.05+t*3.00:-5.45+t*4.12,y=(house?2.36:2.415)-Math.sin(t*Math.PI)*.13,z=house?5.045:HOME_VERANDA.front-.025;
   part(g,cube,winter?0x345f49:0x9b7751,x,y,z,house?.143:.20,.022,.028);
   if(winter){
    part(g,orb,colors[i%3],x,y-.035,z,.045,.055,.045);
    if(i%2===0)part(g,orb,0xffffff,x+.055,y-.06,z-.015,.028,.028,.028,true);
   }else if(i%2===0){const flag=new THREE.Mesh(new THREE.ConeGeometry(.095,.20,3),finish(colors[i%3],'fabric'));flag.rotation.z=Math.PI;flag.position.set(x,y-.115,z);g.add(flag);}
  }
  noPick(g);
 }
 return {root,groups,update(day:number,state?:GameState){
  const theme=holidayTheme(day,state),d=state?holidayDecor(state):undefined;
  for(const g of Object.values(groups))g.visible=false;
  groups.winter.visible=!!d?.installed.verandaLights;
  groups.house.visible=!!d?.installed.houseLights;
  if(d?.installed.decorations)groups[theme==='easter'?'easter':theme==='spring'?'spring':'birthday'].visible=true;
  return theme;
 }};
}
