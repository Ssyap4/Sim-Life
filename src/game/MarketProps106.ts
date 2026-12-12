import * as THREE from 'three';
import {cube,drum,orb,finish,batchRigidParts} from './ArtKit';

export function marketPackage(color=0xe0bc7c){
 const g=new THREE.Group();g.name='Market packaged product';
 const box=new THREE.Mesh(cube,finish(color,'wood'));box.scale.set(.115,.17,.085);g.add(box);
 const label=new THREE.Mesh(cube,finish(0xf3e9d1,'wood'));label.scale.set(.088,.063,.003);label.position.set(0,.01,.044);g.add(label);
 const stripe=new THREE.Mesh(cube,finish(0x648779,'wood'));stripe.scale.set(.075,.014,.004);stripe.position.set(0,.003,.047);g.add(stripe);
 batchRigidParts(g,true);return g;
}

/** Grip is the origin. Basket stays upright even when the wrist swings. */
export function marketBasket(){
 const root=new THREE.Group();root.name='Market hand basket';
 const shell=new THREE.Group();root.add(shell);
 const plastic=finish(0x427e6f,'wood'),handle=finish(0x334a43,'wood');
 const part=(x:number,y:number,z:number,w:number,h:number,d:number,mat=plastic)=>{
  const m=new THREE.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);shell.add(m);return m;
 };
 part(0,-.30,0,.32,.035,.23);
 for(const side of [-1,1]){
  part(0,-.12,side*.12,.34,.026,.025);
  part(side*.17,-.12,0,.025,.026,.24);
  for(let i=0;i<5;i++)part((i-2)*.067,-.21,side*.115,.025,.16,.022);
  for(let i=0;i<4;i++)part(side*.16,-.21,(i-1.5)*.064,.022,.16,.025);
  part(side*.17,-.06,0,.024,.13,.024,handle);
 }
 part(0,0,0,.36,.025,.03,handle);batchRigidParts(shell,true);
 const products=Array.from({length:6},(_,i)=>{
  const item=marketPackage([0xe3bc7d,0x88af99,0xca8179,0x8cabc0,0xe6d4ad,0xb39ac2][i]);
  item.position.set((i%3-1)*.098,-.20,Math.floor(i/3)*.10-.05);item.scale.setScalar(.80);item.rotation.y=i%2?.15:-.14;item.visible=false;root.add(item);return item;
 });
 return {root,products,setCount:(count:number)=>products.forEach((g,i)=>g.visible=i<count)};
}

export function disposeMarketProp(root:THREE.Object3D){root.traverse(o=>{if(o instanceof THREE.Mesh&&o.geometry!==cube&&o.geometry!==drum&&o.geometry!==orb)o.geometry.dispose();});root.removeFromParent();}

export function marketReachTarget(station:{id?:string;center:{x:number;z:number};depth:number},body:{x:number;z:number},grip:THREE.Vector3,kind:'pick'|'pay',elapsed:number,target:THREE.Vector3){
 const front=station.center.z+station.depth/2+.04;
 const reachX=station.center.x+THREE.MathUtils.clamp(body.x-station.center.x,-.32,.32);
 if(kind==='pick')return target.set(reachX,station.center.z< -5?1.19:.90,front).lerp(grip,THREE.MathUtils.smoothstep(elapsed,.48,1.48));
 const scan=THREE.MathUtils.smoothstep(elapsed,.18,.72)-THREE.MathUtils.smoothstep(elapsed,1.0,1.65);
 const self=station.id==='self-checkout';
 return target.set(self?station.center.x-.36:reachX-.12,self?1.12:1.09,self?station.center.z+.32:front).lerp(grip.set(body.x-.18,.91,body.z-.14),1-scan);
}

export function marketBasketStand(){
 const root=new THREE.Group();root.name='Entrance basket stack';
 for(let i=0;i<3;i++){const basket=marketBasket();basket.root.name='Entrance basket '+i;basket.root.position.y=.35+i*.10;for(const product of basket.products)disposeMarketProp(product);root.add(basket.root);}
 return root;
}
