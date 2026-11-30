import * as THREE from 'three';
// Only valid for one synchronous selection; no pose changes, no awaits.
// Three still performs its original raycast and material-side tests.
export function withPickVertexCache<T>(objects:readonly THREE.Object3D[],pick:()=>T):T{
 const restore:(()=>void)[]=[];
 const seen=new Set<THREE.SkinnedMesh>();
 try{
  for(const object of objects){
   if(!(object instanceof THREE.SkinnedMesh)||seen.has(object))continue;
   seen.add(object);
   const original=object.getVertexPosition,own=Object.getOwnPropertyDescriptor(object,'getVertexPosition');
   const count=object.geometry.getAttribute('position').count;
   // Allocate lazily only for meshes that pass Three's broad-phase bounds.
   let data:Float64Array|undefined,valid:Uint8Array|undefined;
   object.getVertexPosition=function(index,target){
    if(!data){data=new Float64Array(count*3);valid=new Uint8Array(count);}
    if(index<0||index>=count)return original.call(this,index,target);
    const offset=index*3;
    if(valid![index])return target.set(data[offset],data[offset+1],data[offset+2]);
    original.call(this,index,target);
    data[offset]=target.x;data[offset+1]=target.y;data[offset+2]=target.z;valid![index]=1;
    return target;
   };
   restore.push(()=>{if(own)Object.defineProperty(object,'getVertexPosition',own);else delete (object as Partial<THREE.SkinnedMesh>).getVertexPosition;});
  }
  return pick();
 }finally{for(let i=restore.length-1;i>=0;i--)restore[i]();}
}
