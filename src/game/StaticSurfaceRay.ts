import * as THREE from 'three';
type Triangle={a:THREE.Vector3;b:THREE.Vector3;c:THREE.Vector3;box:THREE.Box3;center:THREE.Vector3};
type Node={box:THREE.Box3;triangles?:Triangle[];left?:Node;right?:Node};
// The hair root fitting ray hits an unanimated, identity-transform Mesh.
// Use exactly the same double-sided triangle intersection as Three, but
// reject spatial groups before testing triangles. No simplification of mesh.
export class StaticSurfaceRay {
 private readonly root:Node;
 private readonly hit=new THREE.Vector3();
 constructor(geometry:THREE.BufferGeometry){
  const pos=geometry.getAttribute('position'),index=geometry.index;
  const start=Math.max(0,geometry.drawRange.start),end=Math.min(index?.count??pos.count,geometry.drawRange.start+geometry.drawRange.count);
  const triangles:Triangle[]=[];
  for(let i=start;i+2<end;i+=3){
   const v=(j:number)=>new THREE.Vector3().fromBufferAttribute(pos,index?index.getX(j):j);
   const a=v(i),b=v(i+1),c=v(i+2),box=new THREE.Box3().setFromPoints([a,b,c]);
   // Small padding avoids rejecting a boundary/seam due to rounding.
   box.expandByScalar(1e-8);
   triangles.push({a,b,c,box,center:box.getCenter(new THREE.Vector3())});
  }
  const build=(items:Triangle[]):Node=>{
   const box=new THREE.Box3();for(const t of items)box.union(t.box);
   if(items.length<=12)return {box,triangles:items};
   const size=box.getSize(new THREE.Vector3());
   const axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z';
   items.sort((a,b)=>a.center[axis]-b.center[axis]);
   const half=items.length>>1;
   return {box,left:build(items.slice(0,half)),right:build(items.slice(half))};
  };
  this.root=build(triangles);
 }
 farthest(ray:THREE.Ray):number|undefined{
  let max=-1;
  const visit=(node:Node)=>{
   if(!ray.intersectsBox(node.box))return;
   if(node.triangles){for(const t of node.triangles){
    const p=ray.intersectTriangle(t.a,t.b,t.c,false,this.hit);
    if(p){const d=p.distanceTo(ray.origin);if(d>max)max=d;}
   }}else{visit(node.left!);visit(node.right!);}
  };
  visit(this.root);return max>=0?max:undefined;
 }
}
