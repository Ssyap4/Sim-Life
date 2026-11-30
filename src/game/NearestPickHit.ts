import * as THREE from 'three';
/** Exact first hit, in the same object/tie order as intersectObjects.
 * Once a nearer intersection is known, Three's native broad phase can
 * reject objects behind it. Never change near, layers or material tests. */
export function nearestPickHit(raycaster:THREE.Raycaster,objects:readonly THREE.Object3D[]):THREE.Intersection|undefined{
 const originalFar=raycaster.far;
 const scratch:THREE.Intersection[]=[];
 let nearest:THREE.Intersection|undefined;
 try{
  for(const object of objects){
   if(!object.layers.test(raycaster.layers))continue;
   scratch.length=0;
   object.raycast(raycaster,scratch);
   for(const hit of scratch)if(!nearest||hit.distance<nearest.distance){
    nearest=hit;
    // Keep an equal-distance hit eligible, and never extend the original ray.
    raycaster.far=Math.min(originalFar,hit.distance+Math.max(1e-8,hit.distance*1e-10));
   }
  }
  return nearest;
 }finally{raycaster.far=originalFar;}
}
