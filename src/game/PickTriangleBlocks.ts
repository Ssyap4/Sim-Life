import * as THREE from 'three';
type Block={start:number;count:number;box:THREE.Box3};
type RigidCache={position:THREE.BufferAttribute|THREE.InterleavedBufferAttribute;index:THREE.BufferAttribute;version:number;indexVersion:number;start:number;end:number;blocks:Block[]};
const rigid=new WeakMap<THREE.BufferGeometry,RigidCache>();
const blockIndices=96*3;
function blocksFor(mesh:THREE.Mesh,start:number,end:number):Block[]{
 const index=mesh.geometry.index!,point=new THREE.Vector3(),result:Block[]=[];
 for(let i=start;i+2<end;i+=blockIndices){
  const count=Math.floor(Math.min(blockIndices,end-i)/3)*3,box=new THREE.Box3();
  for(let j=i;j<i+count;j++)box.expandByPoint(mesh.getVertexPosition(index.getX(j),point));
  if(!box.isEmpty())box.expandByScalar(1e-6);
  result.push({start:i,count,box});
 }
 return result;
}
/** Native intersection and ordering are retained. For a missed finger tap,
 * reject contiguous triangle blocks on subsequent rays using the exact posed
 * vertices. Rigid geometry caches bounds until its buffer versions change. */
export function withPickTriangleBlocks<T>(objects:readonly THREE.Object3D[],pick:()=>T):T{
 const restore:(()=>void)[]=[],seen=new Set<THREE.Mesh>();
 try{
  for(const mesh of objects){
   if(!(mesh instanceof THREE.Mesh)||mesh instanceof THREE.InstancedMesh||seen.has(mesh)||Array.isArray(mesh.material))continue;
   seen.add(mesh);
   const skin=mesh instanceof THREE.SkinnedMesh;
   const native=skin?THREE.SkinnedMesh.prototype.raycast:THREE.Mesh.prototype.raycast;
   if(mesh.raycast!==native||(!skin&&mesh.getVertexPosition!==THREE.Mesh.prototype.getVertexPosition)||!mesh.geometry.index||mesh.geometry.index.count<768||(!skin&&mesh.geometry.morphAttributes.position?.length))continue;
   const own=Object.getOwnPropertyDescriptor(mesh,'raycast'),geo=mesh.geometry;
   const pos=geo.getAttribute('position'),index=geo.index;
   const start=Math.max(0,geo.drawRange.start),end=Math.min(index.count,start+geo.drawRange.count);
   const oldStart=geo.drawRange.start,oldCount=geo.drawRange.count;
   let blocks:Block[]|undefined,seenRay=false;
   const version=()=>pos instanceof THREE.InterleavedBufferAttribute?pos.data.version:pos.version;
   const sphere=new THREE.Sphere(),local=new THREE.Ray(),inverse=new THREE.Matrix4();
   mesh.raycast=function(raycaster,intersections){
    if(mesh.geometry!==geo||geo.index!==index||geo.drawRange.start!==oldStart||geo.drawRange.count!==oldCount){native.call(mesh,raycaster,intersections);return;}
    if(skin){if(mesh.boundingSphere===null)mesh.computeBoundingSphere();sphere.copy(mesh.boundingSphere!);}
    else {if(geo.boundingSphere===null)geo.computeBoundingSphere();sphere.copy(geo.boundingSphere!);}
    sphere.applyMatrix4(mesh.matrixWorld);
    if(!raycaster.ray.intersectsSphere(sphere))return;
    if(!skin&&!blocks){const c=rigid.get(geo);if(c&&c.position===pos&&c.index===index&&c.version===version()&&c.indexVersion===index.version&&c.start===start&&c.end===end)blocks=c.blocks;}
    if(!blocks&&!seenRay){seenRay=true;native.call(mesh,raycaster,intersections);return;}
    if(!blocks){
     blocks=blocksFor(mesh,start,end);
     if(!skin)rigid.set(geo,{position:pos,index,version:version(),indexVersion:index.version,start,end,blocks});
    }
    inverse.copy(mesh.matrixWorld).invert();local.copy(raycaster.ray).applyMatrix4(inverse);
    try{for(const b of blocks){if(!local.intersectsBox(b.box))continue;geo.setDrawRange(b.start,b.count);native.call(mesh,raycaster,intersections);}}
    finally{geo.setDrawRange(oldStart,oldCount);}
   };
   restore.push(()=>{if(own)Object.defineProperty(mesh,'raycast',own);else delete (mesh as Partial<THREE.Mesh>).raycast;});
  }
  return pick();
 }finally{for(let i=restore.length-1;i>=0;i--)restore[i]();}
}
