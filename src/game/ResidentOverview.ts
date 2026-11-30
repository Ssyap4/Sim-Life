import * as THREE from 'three';
import type {CharacterId} from '../shared/protocol';
export type OverviewIndex={name:string;vertices:number;full:number;low:number;error:number;index:string};
export type OverviewIndices=Record<CharacterId,OverviewIndex[]>;
const normalized=(name:string)=>name.replace(/[^a-z0-9]/gi,'').toLowerCase();
export function overviewPixels(depth:number,projectionY:number,height:number,radius=1.65){
 return depth<=radius?Infinity:radius*projectionY*height/(depth-radius);
}
export function useOverview(wasFar:boolean,pixels:number,enabled:boolean){
 return enabled&&pixels<(wasFar?118:96);
}
function decode(row:OverviewIndex){
 const data=atob(row.index);
 if(data.length!==row.low*2||row.low%3||row.low>=row.full)return;
 const out=new Uint16Array(row.low);
 for(let i=0;i<out.length;i++){out[i]=data.charCodeAt(i*2)|(data.charCodeAt(i*2+1)<<8);if(out[i]>=row.vertices)return;}
 return new THREE.BufferAttribute(out,1);
}
type Part={mesh:THREE.SkinnedMesh;original:THREE.BufferGeometry;geometry:THREE.BufferGeometry;full:THREE.BufferAttribute;low:THREE.BufferAttribute};
export class ResidentOverview{
 private parts:Part[]=[];
 private far=false;
 private direction=new THREE.Vector3();
 private center=new THREE.Vector3();
 private rows:OverviewIndex[]|undefined;
 constructor(private root:THREE.Object3D){}
 setIndices(rows:OverviewIndex[]){this.rows=rows;}
 private attach(){
  if(!this.rows||this.parts.length)return;
  this.root.traverse(o=>{
   if(!(o instanceof THREE.SkinnedMesh)||Array.isArray(o.material))return;
   const original=o.geometry,index=original.index,pos=original.getAttribute('position');
   const row=this.rows!.find(r=>normalized(r.name)===normalized(o.name)&&r.vertices===pos.count&&r.full===index?.count);
   if(!row||!index||original.groups.length||original.drawRange.start!==0||original.drawRange.count!==Infinity)return;
   const low=decode(row);if(!low)return;
   // Same vertex, skin, UV, normal and morph buffers. Only a separate triangle
   // index changes; never mutate GLTF geometry shared by fitting or NPC models.
   const geometry=new THREE.BufferGeometry();
   for(const name of Object.keys(original.attributes))geometry.setAttribute(name,original.getAttribute(name));
   geometry.morphAttributes=original.morphAttributes;geometry.morphTargetsRelative=original.morphTargetsRelative;
   geometry.boundingBox=original.boundingBox;geometry.boundingSphere=original.boundingSphere;
   geometry.setIndex(index);o.geometry=geometry;
   this.parts.push({mesh:o,original,geometry,full:index,low});
  });
 }
 update(camera:THREE.PerspectiveCamera,height:number,enabled:boolean){
  if(!this.rows)return;
  camera.getWorldDirection(this.direction);
  this.center.copy(this.root.position);this.center.y+=1;
  const depth=this.center.sub(camera.position).dot(this.direction);
  const far=useOverview(this.far,overviewPixels(depth,camera.projectionMatrix.elements[5],height),enabled&&this.root.visible);
  if(far===this.far)return;
  if(far)this.attach();
  this.far=far;
  for(const p of this.parts)if(p.mesh.geometry===p.geometry)p.geometry.setIndex(far?p.low:p.full);
 }
 get isFar(){return this.far;}
 get report(){return {far:this.far,parts:this.parts.length,full:this.parts.reduce((n,p)=>n+p.full.count/3,0),current:this.parts.reduce((n,p)=>n+(p.mesh.geometry.index?.count??0)/3,0)};}
}
let data:Promise<OverviewIndices>|undefined;
export function loadResidentOverview(){return data??=import('../assets/characters/overview-indices.json').then(m=>m.default);}
