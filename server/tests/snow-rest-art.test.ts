import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { buildSnowBathroom } from '../../src/game/SnowValleyBathroom';
import { SNOW_BATH_CONTACT as C,SNOW_LAYOUT,SNOW_REST_SURFACES,snowServingPoint } from '../../src/shared/snowValley';

test('compact bathroom renders a water surface below the rim and activates one shower stream only on demand',()=>{
  const root=new THREE.Group(),resources:{textures:THREE.Texture[];materials:THREE.Material[]}={textures:[],materials:[]};
  const bathroom=buildSnowBathroom(root,resources);
  const surface=root.getObjectByName('Bath water surface') as THREE.Mesh;
  const stream=root.getObjectByName('Shower rain stream') as THREE.LineSegments;
  assert.ok(surface instanceof THREE.Mesh);
  assert.ok(stream instanceof THREE.LineSegments);
  assert.equal(surface.position.y,C.water);
  assert.ok(C.seat<C.water&&C.water<C.rim);
  assert.equal(stream.visible,false);
  bathroom.update(1.2,true,false);
  assert.equal(stream.visible,true);
  const p=stream.geometry.getAttribute('position');
  assert.equal(p.count,36);
  for(let i=0;i<p.count;i++){
    assert.ok(p.getY(i)>=.08&&p.getY(i)<C.showerHead);
    assert.ok(Math.hypot(p.getX(i),p.getZ(i))<.2);
  }
  bathroom.update(2,false,true);
  assert.equal(stream.visible,false);
  root.traverse(o=>assert.ok(!(o instanceof THREE.Light),'no new dynamic lighting'));
  stream.geometry.dispose();for(const m of resources.materials)m.dispose();
});
test('two delivered portions have separate physical support points within the selected furniture',()=>{
  for(const target of ['hearth','tub','cafe'] as const){
    const v=snowServingPoint(target,'vlad'),a=snowServingPoint(target,'alina'),site=SNOW_LAYOUT[target];
    assert.equal(v.y,SNOW_REST_SURFACES[target].y);
    assert.equal(a.y,v.y);assert.equal(v.z,a.z);
    assert.ok(a.x-v.x>.20);
    for(const p of [v,a]){
      assert.ok(Math.abs(p.x-site.x)<site.w/2);
      assert.ok(Math.abs(p.z-site.z)<site.d/2);
    }
  }
});
