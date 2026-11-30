import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rigidBatchSource} from './ArtKit';
import {visibleRayTarget} from './VisibleRayTargets';
export const STATIC_PICK_LAYER=1;
type Source={mesh:THREE.Mesh;root:THREE.Object3D;geometry:THREE.BufferGeometry;material:THREE.Material;rootMatrix:THREE.Matrix4;local:THREE.Matrix4};
type Batch={sources:Source[];mesh:THREE.Mesh;active:boolean};
const keyOf=(g:THREE.BufferGeometry)=>Object.keys(g.attributes).sort().map(k=>{const a=g.getAttribute(k);return k+':'+a.itemSize+':'+a.normalized+':'+a.array.constructor.name;}).join('/');
/** Render-only merges of audited static stock leaves. Original meshes remain
 * exact raycast targets and are restored if any source is hidden or replaced.
 * Only activate for the broad view, not for close-up or renovation previews. */
export class StaticHomeBatches{
 private batches:Batch[]=[];
 private scratch=new THREE.Matrix4();
 constructor(scene:THREE.Scene,roots:readonly THREE.Object3D[]){
  scene.updateMatrixWorld(true);
  const groups=new Map<string,Source[]>(),seen=new Set<THREE.Mesh>();
  for(const root of roots)for(const obj of root.children){
   if(!(obj instanceof THREE.Mesh)||obj instanceof THREE.SkinnedMesh||obj instanceof THREE.InstancedMesh||obj.children.length||seen.has(obj)||Array.isArray(obj.material))continue;
   seen.add(obj);
   const g=obj.geometry,m=obj.material;
   if(root.parent!==scene||!obj.visible||obj.layers.mask!==1||obj.renderOrder!==0||!obj.frustumCulled||!m.visible||m.transparent||m.alphaTest>0||m.side!==THREE.FrontSide||m.clippingPlanes?.length||
    m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile||m.customProgramCacheKey!==THREE.Material.prototype.customProgramCacheKey||
    g.morphAttributes.position?.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||obj.matrixWorld.determinant()<=0||
    obj.userData.renovation||obj.userData.electronicsId||obj.name)continue;
   const p=new THREE.Vector3().setFromMatrixPosition(obj.matrixWorld);
   // Coarse spatial cells prevent a batch from spanning the whole property.
   const cell=Math.floor((p.x+12)/12)+':'+Math.floor((p.z+8)/12);
   const key=m.uuid+'/'+obj.castShadow+'/'+obj.receiveShadow+'/'+keyOf(g)+'/'+cell;
   const rows=groups.get(key)??[];rows.push({mesh:obj,root,geometry:g,material:m,rootMatrix:root.matrixWorld.clone(),local:obj.matrix.clone()});groups.set(key,rows);
  }
  for(const sources of groups.values()){
   if(sources.length<2)continue;
   const copies=sources.map(s=>rigidBatchSource(s.geometry).applyMatrix4(s.mesh.matrixWorld));
   const g=mergeGeometries(copies);copies.forEach(c=>c.dispose());if(!g)continue;
   g.computeBoundingSphere();g.computeBoundingBox();
   const first=sources[0].mesh,m=new THREE.Mesh(g,sources[0].material);
   m.name='Static home render batch';m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.visible=false;m.raycast=()=>{};m.matrixAutoUpdate=false;
   scene.add(m);this.batches.push({sources,mesh:m,active:false});
  }
 }
 update(enabled:boolean){
  for(const b of this.batches){
   const active=enabled&&b.sources.every(s=>{
    if(s.mesh.parent!==s.root||s.root.parent!==b.mesh.parent||!visibleRayTarget(s.mesh)||s.mesh.material!==s.material||s.mesh.geometry!==s.geometry||!s.material.visible||s.material.transparent||s.mesh.renderOrder!==0||s.mesh.layers.mask!==(b.active?2:1)||s.mesh.castShadow!==b.mesh.castShadow||s.mesh.receiveShadow!==b.mesh.receiveShadow)return false;
    if(s.root.matrixAutoUpdate)s.root.updateMatrix();
    // Audited roots are direct scene children. Local/world transforms must
    // still match construction, so future animations safely fall back.
    if(!s.root.matrix.equals(s.rootMatrix))return false;
    if(s.mesh.matrixAutoUpdate)this.scratch.compose(s.mesh.position,s.mesh.quaternion,s.mesh.scale);else this.scratch.copy(s.mesh.matrix);
    return this.scratch.equals(s.local);
   });
   if(active===b.active)continue;
   b.active=active;b.mesh.visible=active;
   for(const s of b.sources)s.mesh.layers.set(active?STATIC_PICK_LAYER:0);
  }
 }
 get report(){return {batches:this.batches.length,sourceMeshes:this.batches.reduce((n,b)=>n+b.sources.length,0),active:this.batches.filter(b=>b.active).length,savedCalls:this.batches.reduce((n,b)=>n+(b.active?b.sources.length-1:0),0)};}
}
