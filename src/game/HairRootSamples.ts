import * as THREE from 'three';
export const ROOT_SIDES=64,ROOT_RINGS=20;
export type RootKind='alina'|'qa';
export function eachRoot(fn:(a:number,t:number)=>void){
 fn(0,0);
 for(let r=1;r<=ROOT_RINGS;r++)for(let i=0;i<ROOT_SIDES;i++)fn(-Math.PI+2*Math.PI*i/ROOT_SIDES,r/ROOT_RINGS);
}
export function rootDirection(a:number,t:number,kind:RootKind,dir:THREE.Vector3):number{
 const front=Math.max(0,Math.cos(a)),back=Math.max(0,-Math.cos(a));
 const temple=Math.pow(Math.abs(Math.sin(a)),1.6)*front;
 const edge=THREE.MathUtils.degToRad(84-(kind==='alina'?27:23)*front+12*back-3*temple+1.6*Math.sin(a*2+.4)*front);
 const theta=Math.max(.0001,edge*t);
 dir.set(Math.sin(theta)*Math.sin(a),Math.cos(theta),Math.sin(theta)*Math.cos(a));
 return theta;
}
export function rootDistance(a:number,theta:number,dir:THREE.Vector3,center:THREE.Vector3,cast:(ray:THREE.Ray)=>number|undefined){
 const ray=new THREE.Ray(center,dir.clone());
 let distance=cast(ray);
 if(distance===undefined){
  const sample=new THREE.Vector3();
  for(const [da,dt] of [[.003,0],[-.003,0],[.012,0],[-.012,0],[.003,.012],[-.003,.012],[0,-.015],[0,.025]]){
   const angle=Math.max(.001,theta+dt);sample.set(Math.sin(angle)*Math.sin(a+da),Math.cos(angle),Math.sin(angle)*Math.cos(a+da));
   ray.direction.copy(sample);distance=cast(ray);if(distance!==undefined)break;
  }
 }
 return distance;
}
// Guard cached art against asset edits. Hash vertex bits and indices, not GLB URL.
export function rootSurfaceKey(g:THREE.BufferGeometry){
 const pos=g.getAttribute('position'),index=g.index;
 let hash=2166136261;
 const bits=new Float32Array(1),word=new Uint32Array(bits.buffer);
 const mix=(v:number)=>{hash=Math.imul(hash^(v>>>0),16777619)>>>0;};
 for(let i=0;i<pos.count;i++){bits[0]=pos.getX(i);mix(word[0]);bits[0]=pos.getY(i);mix(word[0]);bits[0]=pos.getZ(i);mix(word[0]);}
 if(index)for(let i=0;i<index.count;i++)mix(index.getX(i));
 return [pos.count,index?.count??0,g.drawRange.start,String(g.drawRange.count),hash.toString(16)].join(':');
}
