import * as THREE from 'three';
import {cube,drum,orb,finish,batchRigidParts} from './ArtKit';
import {marketProduct} from '../shared/market';
import {marketPackage,disposeMarketProp} from './MarketProps106';
import {pointIsClear,segmentIsClear,type FloorRect} from './navigation';

export type MarketGoodsKind='carton'|'fruit'|'vegetable'|'bread'|'bottle'|'tray'|'fish'|'bag'|'gift'|'box';
export function marketGoodsKind(id:string):MarketGoodsKind{
 const p=marketProduct(id);if(!p)return 'box';
 switch(p.category){
  case 'dairy':return 'carton';
  case 'fruit':return 'fruit';
  case 'vegetables':return 'vegetable';
  case 'bakery':return 'bread';
  case 'drinks':return 'bottle';
  case 'meat':case 'takeout':return 'tray';
  case 'fish':return 'fish';
  case 'pets':case 'pantry':case 'grill':return 'bag';
  case 'gifts':return 'gift';
  default:return 'box';
 }
}
const add=(g:THREE.Group,geo:THREE.BufferGeometry,color:number,scale:number[],pos:number[])=>{
 const m=new THREE.Mesh(geo,finish(color,'wood'));m.scale.set(scale[0],scale[1],scale[2]);m.position.set(pos[0],pos[1],pos[2]);g.add(m);return m;
};
export function buildMarketGoods(kind:MarketGoodsKind){
 if(kind==='box')return marketPackage();
 const g=new THREE.Group();g.name='Market goods '+kind;
 const b=(c:number,w:number,h:number,d:number,x=0,y=0,z=0)=>add(g,cube,c,[w,h,d],[x,y,z]);
 const ball=(c:number,w:number,h:number,d:number,x=0,y=0,z=0)=>add(g,orb,c,[w,h,d],[x,y,z]);
 const tube=(c:number,w:number,h:number,d:number,x=0,y=0,z=0)=>add(g,drum,c,[w,h,d],[x,y,z]);
 if(kind==='fruit'||kind==='vegetable'){
  const fruit=kind==='fruit';ball(fruit?0xd85e42:0x79a54e,.060,.064,.057);
  b(0x756042,.011,.036,.012,0,.065,0);ball(0x54894b,.027,.008,.013,.022,.077,0).rotation.z=.28;
 }else if(kind==='bread'){
  ball(0xc58a44,.080,.045,.112);for(const z of [-.045,0,.045])b(0xf1c27a,.085,.007,.012,0,.042,z).rotation.y=.34;
 }else if(kind==='bottle'){
  tube(0x88aa88,.043,.15,.043,0,-.015);tube(0x88aa88,.024,.044,.024,0,.077);tube(0x466a57,.029,.022,.029,0,.107);
  b(0xf2e5c4,.062,.060,.007,0,-.015,.043);
 }else if(kind==='carton'){
  b(0xf3eddb,.105,.17,.078);b(0x80b7bd,.105,.072,.079,0,-.026);b(0x75a5b1,.105,.025,.078,0,.089);
  tube(0xf1f1e4,.017,.016,.017,.027,.111);
 }else if(kind==='tray'||kind==='fish'){
  b(0x354b4a,.17,.028,.115,0,-.037);
  if(kind==='fish'){ball(0xa6b6b9,.067,.026,.037,-.01,-.007);ball(0x79959f,.026,.014,.028,.065,-.006);}
  else for(const x of [-.037,.037])ball(0xc97f72,.039,.025,.045,x,-.007);
  b(0xf7edd7,.070,.005,.046,.039,.023,.02);
 }else if(kind==='gift'){
  b(0xb87589,.13,.13,.11);b(0xe4c479,.027,.133,.114);b(0xe4c479,.134,.027,.114);for(const x of [-.024,.024])ball(0xe4c479,.033,.016,.019,x,.080);
 }else{
  b(0xc4a36a,.118,.165,.062);b(0x7f9d83,.113,.067,.064,0,-.012);b(0xe0c797,.114,.019,.045,0,.085);
 }
 batchRigidParts(g,true);return g;
}

/** Compact four-wheel trolley; grip is behind its cargo basket. */
export function marketTrolley(){
 const root=new THREE.Group();root.name='Market rolling trolley';
 const body=new THREE.Group();root.add(body);
 const p=(c:number,w:number,h:number,d:number,x=0,y=0,z=0)=>add(body,cube,c,[w,h,d],[x,y,z]);
 const steel=0x9ca9a6,green=0x427e6f;
 p(steel,.42,.032,.54,0,.18);
 for(const x of [-.20,.20]){
  p(steel,.025,.60,.025,x,.48,-.22).rotation.x=.20;
  p(steel,.025,.43,.025,x,.32,.22).rotation.x=-.13;
  p(steel,.025,.028,.49,x,.78);
  p(steel,.025,.025,.49,x,.43);
  for(let i=0;i<8;i++)p(steel,.018,.34,.018,x,.60,-.21+i*.06);
 }
 for(const z of [-.245,.245]){
  p(steel,.42,.025,.025,0,.78,z);
  for(let i=0;i<7;i++)p(steel,.018,.34,.018,-.18+i*.06,.60,z);
 }
 p(steel,.42,.025,.48,0,.43);
 p(steel,.027,.20,.027,-.20,.86,-.29).rotation.x=-.35;
 p(steel,.027,.20,.027,.20,.86,-.29).rotation.x=-.35;
 p(green,.46,.046,.043,0,.96,-.33);
 p(green,.36,.15,.022,0,.60,.253);
 batchRigidParts(body,true);
 const wheels:THREE.Group[]=[];
 for(const x of [-.21,.21])for(const z of [-.22,.22]){
  const wheel=new THREE.Group();wheel.position.set(x,.076,z);root.add(wheel);
  const tire=add(wheel,drum,0x354342,[.072,.048,.072],[0,0,0]);tire.rotation.z=Math.PI/2;
  const hub=add(wheel,drum,0xb6c4bd,[.035,.051,.035],[0,0,0]);hub.rotation.z=Math.PI/2;wheels.push(wheel);
 }
 let goods:THREE.Group[]=[];
 const setGoods=(kinds:readonly MarketGoodsKind[])=>{
  for(const g of goods)disposeMarketProp(g);goods=kinds.slice(0,8).map((kind,i)=>{
   const g=buildMarketGoods(kind);g.position.set((i%3-1)*.12,.51+Math.floor(i/6)*.11,Math.floor(i/3)%2*.18-.09);g.rotation.y=i%2?.24:-.18;root.add(g);return g;
  });
 };
 return {root,wheels,setGoods};
}
export function marketTrolleyPosition(body:{x:number;z:number},yaw:number,walking:boolean,blocks:readonly FloorRect[],floor:FloorRect,people:readonly {x:number;z:number}[]=[]){
 const candidates=walking?[[0,.69],[-.65,.04],[.65,.04],[0,-.65]]:[[-.65,.02],[.65,.02],[0,-.65]];
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 for(const [x,z] of candidates){
  const pos={x:body.x+x*cos+z*sin,z:body.z-x*sin+z*cos};
  // Actor obstacle padding already covers the trolley's compact footprint.
  if(people.every(p=>Math.hypot(p.x-pos.x,p.z-pos.z)>.68)&&pos.x>floor.minX+.11&&pos.x<floor.maxX-.11&&pos.z>floor.minZ+.11&&pos.z<floor.maxZ-.11&&pointIsClear(pos,blocks,floor)&&blocks.every(b=>pos.x<b.minX-.08||pos.x>b.maxX+.08||pos.z<b.minZ-.08||pos.z>b.maxZ+.08)&&segmentIsClear(body,pos,blocks,floor))return {...pos,pushing:walking&&x===0&&z>0};
 }
 return null;
}

export const MARKET_PAY_SECONDS=3.1;
export function marketPaymentStage(t:number){return t<1.10?'scan':t<1.85?'pack':t<2.55?'card':'receipt';}
export function marketPaymentHand(station:{id?:string},t:number):0|1{const phase=marketPaymentStage(t);return phase==='pack'||(station.id!=='self-checkout'&&phase==='card')?0:1;}
export function marketPaymentTarget(station:{id?:string;center:{x:number;z:number};depth:number},body:{x:number;z:number},t:number,out:THREE.Vector3){
 const self=station.id==='self-checkout',x=station.center.x,z=station.center.z;
 const scan=new THREE.Vector3(x+(self?-.36:-.12),self?1.12:1.10,z+(self?.32:.20));
 const pack=new THREE.Vector3(x+.27,1.30,z+.39);
 const terminal=new THREE.Vector3(x+(self?-.61:.57),1.13,z+.32);
 const pocket=new THREE.Vector3(body.x-.20,.93,body.z-.16);
 const lerp=(a:THREE.Vector3,b:THREE.Vector3,start:number,end:number)=>out.copy(a).lerp(b,THREE.MathUtils.smoothstep(t,start,end));
 if(t<1.10)return lerp(pocket,scan,0,.62);
 if(t<1.85)return lerp(scan,pack,1.10,1.72);
 if(t<2.55)return lerp(pocket,terminal,1.85,2.28);
 return lerp(new THREE.Vector3(x+(self?-.54:-.12),1.11,z+.37),pocket,2.55,3.05);
}
export function marketPaymentProps(){
 const card=new THREE.Group(),receipt=new THREE.Group(),bag=new THREE.Group();
 card.name='Market payment card';receipt.name='Market paper receipt';bag.name='Market grocery packing bag';
 add(card,cube,0x597e91,[.086,.006,.053],[0,0,0]);add(card,cube,0xe3c78a,[.021,.001,.016],[-.018,.004,0]);batchRigidParts(card,true);
 add(receipt,cube,0xf9f3e7,[.047,.005,.112],[0,0,0]);for(let i=0;i<5;i++)add(receipt,cube,0x828d84,[.031,.001,.002],[0,.004,-.035+i*.016]);batchRigidParts(receipt,true);
 add(bag,cube,0xd4b185,[.23,.023,.18],[0,.012,0]);
 for(const x of [-.11,.11])add(bag,cube,0xd5b98f,[.012,.22,.18],[x,.12,0]);
 for(const z of [-.085,.085]){add(bag,cube,0xe1c59b,[.23,.22,.012],[0,.12,z]);for(const x of [-.06,.06])add(bag,cube,0xb38d62,[.018,.09,.015],[x,.25,z]);add(bag,cube,0xb38d62,[.13,.018,.015],[0,.295,z]);}
 batchRigidParts(bag,true);return {card,receipt,bag};
}
