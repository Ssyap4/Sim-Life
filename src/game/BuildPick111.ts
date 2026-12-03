import * as THREE from 'three';
import {FURNITURE_BY_ID,type PlacedFurniture} from '../shared/furniture';
// Called only on a build-mode tap, never per frame. Use a rotated local
// volume rather than a world AABB, so adjacent diagonal items stay distinct.
export function pickBuildFurniture(ray:THREE.Ray,items:readonly PlacedFurniture[],height:(p:PlacedFurniture)=>number=()=>0){
 let best:number|undefined,distance=Infinity;
 const local=new THREE.Ray(),point=new THREE.Vector3(),box=new THREE.Box3();
 const matrix=new THREE.Matrix4(),origin=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0);
 for(const p of items){
  const info=FURNITURE_BY_ID.get(p.sku);if(!info)continue;
  const y=height(p);
  matrix.makeRotationAxis(axis,p.rotation*Math.PI/2).setPosition(origin.set(p.x,y,p.z)).invert();
  local.copy(ray).applyMatrix4(matrix);
  box.min.set(-info.width/2-.035,-.035,-info.depth/2-.035);
  box.max.set(info.width/2+.035,Math.max(.06,info.height),info.depth/2+.035);
  if(!local.intersectBox(box,point))continue;
  const d=point.distanceTo(local.origin);if(d<distance){distance=d;best=p.id;}
 }
 return best;
}
