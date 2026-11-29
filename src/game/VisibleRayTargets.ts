import * as THREE from 'three';
export function visibleRayTarget(object:THREE.Object3D):boolean{
 for(let p:THREE.Object3D|null=object;p;p=p.parent)if(!p.visible)return false;
 return true;
}
// World occluders are meshes and groups, not LODs or custom recursive raycasters.
// Keep exact mesh intersection tests; just omit branches the old hit filter rejected.
export function visibleOccluders(roots:readonly THREE.Object3D[]):THREE.Object3D[]{
 const list:THREE.Object3D[]=[];
 for(const root of roots)if(visibleRayTarget(root))root.traverseVisible(o=>list.push(o));
 return list;
}
