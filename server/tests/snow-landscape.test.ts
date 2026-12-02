import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { buildSnowLandscape } from '../../src/game/SnowValleyLandscape';
import { SNOW_FLOOR } from '../../src/shared/snowValley';

test('winter backdrop is a bounded five-draw static landscape outside navigation',()=>{
  const root=new THREE.Group(),resources:{textures:THREE.Texture[];materials:THREE.Material[]}={textures:[],materials:[]};
  const scenery=buildSnowLandscape(root,resources);
  let triangles=0,meshes=0,trees=0;
  const geometries=new Set<THREE.BufferGeometry>();
  scenery.traverse(o=>{
    assert.ok(!(o instanceof THREE.Light),'no extra lights');
    if(!(o instanceof THREE.Mesh))return;
    meshes++;geometries.add(o.geometry);
    const pos=o.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++)assert.ok(Number.isFinite(pos.getX(i)+pos.getY(i)+pos.getZ(i)));
    const instances=o instanceof THREE.InstancedMesh?o.count:1;
    triangles+=(o.geometry.index?.count??pos.count)/3*instances;
    if(o instanceof THREE.InstancedMesh){
      trees++;
      const matrix=new THREE.Matrix4(),center=new THREE.Vector3();
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,matrix);center.setFromMatrixPosition(matrix);
        assert.ok(center.x<SNOW_FLOOR.minX-1||center.x>SNOW_FLOOR.maxX+1||center.z<SNOW_FLOOR.minZ-1||center.z>SNOW_FLOOR.maxZ+1);
      }
    }else{
      // The ground can overlap the playable floor by less than a metre at the seam,
      // but every positive-elevation vertex must remain outside it.
      for(let i=0;i<pos.count;i++)if(pos.getY(i)>.03)assert.ok(
        pos.getX(i)<SNOW_FLOOR.minX||pos.getX(i)>SNOW_FLOOR.maxX||pos.getZ(i)<SNOW_FLOOR.minZ||pos.getZ(i)>SNOW_FLOOR.maxZ);
    }
  });
  assert.equal(meshes,5);assert.equal(trees,2);assert.ok(triangles<=7000, String(triangles));
  assert.equal(resources.textures.length,0);assert.equal(resources.materials.length,5);
  scenery.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});
  for(const g of geometries)g.dispose();for(const m of resources.materials)m.dispose();
});
