import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFile} from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Actor} from '../../src/game/Actor';
import {createBlenderCharacter} from '../../src/game/BlenderCharacter';
import {buildSalonClient} from '../../src/game/SalonArt';
import {buildSalonStudio} from '../../src/game/SalonStudio';
import {salonBasin,salonFootrest,SALON_FOOTREST,SALON_WASH_SUPPORT} from '../../src/game/SalonFixtures';
import {createSalonPilot,SALON_PILOTS,type SalonPilot} from '../../src/game/SalonNPC';
import {salonPose,salonFrame} from '../../src/game/SalonMotion';
import {SALON_CLIENTS,type SalonClient,type SalonStep} from '../../src/shared/salon';
import {approachFor,stationById,placeObstacles,floorFor} from '../../src/shared/locations';
import {pointIsClear,findRoute} from '../../src/game/navigation';
test('All eleven salon client looks use correctly seated or reclined head anchors, visible hair changes and bounded foam',()=>{
 const root=new THREE.Group(),materials:THREE.Material[]=[],art=buildSalonClient(root,materials);
 for(const id of Object.keys(SALON_CLIENTS) as SalonClient[]){
  for(const phase of [0,1,2]){
   art.update(0,{client:id,score:45,phase},phase===0?{step:'salonWash',elapsed:5}:undefined);
   const p=salonPose(phase===0),actual=art.head.getWorldPosition(new THREE.Vector3());
   assert.ok(actual.distanceTo(new THREE.Vector3(p.head.x,p.head.y,p.head.z))<1e-6);
   assert.equal(art.foam.visible,phase===0);
   const m=art.guest.getObjectByName('Salon hair lock 0') as THREE.Mesh;
   const before=(m.material as THREE.MeshStandardMaterial).roughness,spread=Math.abs(m.position.x),length=m.scale.y;
   art.update(0,{client:id,score:90,phase});
   assert.ok((m.material as THREE.MeshStandardMaterial).roughness<before);assert.ok(Math.abs(m.position.x)<spread);assert.equal(m.scale.y,length);
  }
 }
 art.update(0);assert.equal(art.guest.visible,false);assert.equal(art.foam.visible,false);
 for(const id of ['salon-wash','salon-chair'])assert.ok(pointIsClear(approachFor(stationById('salon',id)!,'alina'),placeObstacles('salon'),floorFor('salon')),id);
 for(const m of materials)m.dispose();art.foam.dispose();
});
test('Actual approved Alina rig and procedural fallback reach salon contacts, hold tools and clean up when interrupted',async()=>{
 const bytes=await readFile(new URL('../../src/assets/characters/alina.glb',import.meta.url));
 const loader=new GLTFLoader().register(()=>({name:'HeadlessTexture',loadTexture:async()=>new THREE.Texture()}));
 const model=createBlenderCharacter(await loader.parseAsync(Uint8Array.from(bytes).buffer,''),'alina');
 for(const [name,rig] of [['approved',model],['fallback',undefined]] as const){
  const actor=new Actor('alina',[1.8,-2.95],rig);
  for(const step of ['salonWash','salonLight','salonWave','salonCare','salonMoisture','salonColor','salonRepair','salonSignatureWave','salonSignatureMoisture','salonSignatureColor','salonSignatureRepair','salonFinish'] as SalonStep[]){
   const station=stationById('salon',step==='salonWash'?'salon-wash':'salon-chair')!,p=approachFor(station,'alina');actor.root.position.set(p.x,0,p.z);
   actor.playSalon(step);let max=0;const tools=new Set<string>();
   for(let i=0;i<180;i++){actor.syncSalonElapsed(i/20);actor.update(1/20);const q=actor.salonQA();assert.ok(Number.isFinite(q.error));max=Math.max(max,q.error!);tools.add(q.tool!);assert.equal(q.held,q.tool!=='hands');}
   console.log('SALON_CONTACT',name,step,max.toFixed(4));
   assert.ok(max<.055,name+' '+step+' '+max);
   assert.deepEqual([...tools].sort(),step==='salonWash'?['hands']:step==='salonFinish'?['brush','dryer']:['brush','hands']);
   actor.finishActivity();assert.equal(actor.salonQA().step,undefined);assert.equal(actor.root.getObjectByName('Held salon tools'),undefined);
  }
 }
 const first=salonFrame('salonLight',1),second=salonFrame('salonLight',2);assert.notDeepEqual(first.right,second.right);
});

test('Decorated salon preserves clear routes between entrance, reception, wash, chair and waiting area',()=>{
 const ids=['salon-exit','salon-reception','salon-wash','salon-chair','salon-wait'];
 const points=ids.map(id=>approachFor(stationById('salon',id)!,'alina')),blocks=placeObstacles('salon'),floor=floorFor('salon');
 for(const [i,a] of points.entries()){assert.ok(pointIsClear(a,blocks,floor),ids[i]);for(const [j,b] of points.entries())if(i!==j)assert.ok(findRoute(a,b,blocks,floor),ids[i]+' → '+ids[j]);}
});

test('All eleven detailed salon clients preserve seated head targets, hair identity and before/after geometry',async()=>{
 assert.deepEqual(Object.keys(SALON_PILOTS).sort(),Object.keys(SALON_CLIENTS).sort());
 for(const id of Object.keys(SALON_PILOTS) as SalonPilot[]){
  const spec=SALON_PILOTS[id],filename='neighbor-'+String(spec.index+1).padStart(2,'0')+'.glb';
  const bytes=await readFile(new URL('../../src/assets/neighbors/'+filename,import.meta.url));
  const loader=new GLTFLoader(),model=createSalonPilot(await loader.parseAsync(Uint8Array.from(bytes).buffer,''),id);
  assert.ok(model.face.geometry.attributes.position.count>2000);assert.ok(model.softened>0,id+' cheek mask');assert.ok(model.hair.geometry.attributes.position.count>3500);assert.ok(model.hairDetail.scalp>600&&model.hairDetail.curtainVertices>3500&&model.hairDetail.triangles<10000);
  for(const wash of [false,true]){
   model.update(0,35,wash,true);const p=salonPose(wash),point=model.head.getWorldPosition(new THREE.Vector3());
   assert.ok(point.distanceTo(new THREE.Vector3(p.head.x,p.head.y,p.head.z))<.00001);
   for(const name of ['WristL','WristR']){const w=model.root.getObjectByName(name)!.getWorldPosition(new THREE.Vector3());assert.ok(w.y>.54&&w.y<.91,id+' hands rest near lap '+w.y);}
   const hair=model.hair.geometry.attributes.position,old=Float32Array.from(hair.array);
   assert.ok(hair instanceof THREE.BufferAttribute);const version=hair.version;model.update(3,35,wash,true);assert.equal(hair.version,version,'Idle frames never upload hair positions');
   model.update(0,90,wash,true);assert.ok(old.some((v,i)=>Math.abs(v-hair.array[i])>.0001));
   assert.deepEqual(Array.from(hair.array.slice(0,model.hairDetail.scalp*3)),Array.from(old.slice(0,model.hairDetail.scalp*3)),'Treatment never distorts original Blender scalp');
   assert.ok(Array.from(hair.array).every(Number.isFinite));
   assert.ok(model.face.morphTargetInfluences!.every(Number.isFinite));
   if(wash){const v=new THREE.Vector3();for(let i=0;i<hair.count;i++){model.hair.getVertexPosition(i,v);model.hair.localToWorld(v);assert.ok(v.y>.78,'hair below basin');assert.ok(v.z<p.z+.06,'hair outside wash station');}}
  }
  model.dispose();
  const root=new THREE.Group(),art=buildSalonClient(root,[]);art.mount(id,await loader.parseAsync(Uint8Array.from(bytes).buffer,''));
  art.update(0,{client:id,score:40,phase:0},{step:'salonWash',elapsed:5});
  assert.equal(root.userData.salonModelQA.model,'blender');assert.equal(art.foam.visible,true);assert.equal(art.foam.parent?.name,'Head');
  assert.equal(art.guest.getObjectByName('Salon hair lock 0')!.visible,false);
  art.update(0,{client:id==='care-first'?'ref-friend':'care-first',score:40,phase:1});
  assert.equal(root.userData.salonModelQA.model,'fallback');assert.equal(art.foam.parent,art.head);assert.equal(art.guest.getObjectByName('Salon hair lock 0')!.visible,true);
  art.dispose();
 }
});

test('Actual pilot shoes fit the footrest and clear the open wash pedestal; ceramic bowl has a recessed center',async()=>{
 for(const id of Object.keys(SALON_PILOTS) as SalonPilot[]){
  const bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+String(SALON_PILOTS[id].index+1).padStart(2,'0')+'.glb',import.meta.url));
  const model=createSalonPilot(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''),id);
  for(const wash of [false,true]){
   model.update(0,40,wash,true);const pose=salonPose(wash);
   const clothes=(model.root.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[]).find(m=>!Array.isArray(m.material)&&m.material.name.startsWith('Neighbor cloth'))!;
   const shoe=new THREE.Box3(),v=new THREE.Vector3(),p=clothes.geometry.attributes.position;
   for(let i=0;i<p.count;i++)if(p.getY(i)<.14){clothes.getVertexPosition(i,v);clothes.localToWorld(v);shoe.expandByPoint(v);}
   const f=SALON_FOOTREST;
   assert.ok(Math.abs(shoe.min.y-f.top)<.012,id+' sole '+shoe.min.y);
   assert.ok(shoe.min.x>=pose.x-f.width/2&&shoe.max.x<=pose.x+f.width/2);
   assert.ok(shoe.min.z>=pose.z+f.z-f.depth/2&&shoe.max.z<=pose.z+f.z+f.depth/2);
   if(wash)assert.ok(shoe.min.z>pose.z+SALON_WASH_SUPPORT.z+SALON_WASH_SUPPORT.depth/2);
  }model.dispose();
 }
 const root=new THREE.Group(),materials:THREE.Material[]=[],bowl=salonBasin(root,materials);salonFootrest(root,true);
 const ray=new THREE.Raycaster(new THREE.Vector3(.10,1.4,-.61),new THREE.Vector3(0,-1,0));root.updateMatrixWorld(true);
 const hits=ray.intersectObject(bowl);assert.ok(hits.length&&hits[0].point.y<.79);
 const rim=new THREE.Raycaster(new THREE.Vector3(.44,1.4,-.61),new THREE.Vector3(0,-1,0));assert.ok(rim.intersectObject(bowl)[0].point.y>.92);
 assert.ok(root.getObjectByName('Salon footrest'));bowl.geometry.dispose();materials.forEach(m=>m.dispose());
});

test('All eleven detailed clients keep both hair layers clear of actual cheek geometry',async()=>{
 for(const id of Object.keys(SALON_PILOTS) as SalonPilot[]){
  const spec=SALON_PILOTS[id],bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+String(spec.index+1).padStart(2,'0')+'.glb',import.meta.url));
  const model=createSalonPilot(await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''),id);
  const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),proxy=new THREE.Mesh(model.face.geometry,mat),ray=new THREE.Raycaster(),origin=new THREE.Vector3(),direction=new THREE.Vector3();
  const h=model.head.position.y;let checked=0,min=Infinity;
  for(const wash of [false,true])for(const score of [20,SALON_CLIENTS[id].before,80,100]){
   model.update(0,score,wash,true);const p=model.hair.geometry.attributes.position;
   for(let i=model.hairDetail.scalp;i<p.count;i+=3){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),angle=Math.atan2(Math.abs(x),z+.02),radius=Math.hypot(x,z+.02);
    if(y<h-.17||y>h+.045||angle<.62||angle>1.55)continue;
    origin.set(x/radius*.4,y,-.02+(z+.02)/radius*.4);direction.set(-x/radius,0,-(z+.02)/radius);ray.set(origin,direction);
    const hit=ray.intersectObject(proxy)[0];if(!hit)continue;
    const gap=radius-(.4-hit.distance);min=Math.min(gap,min);checked++;
    assert.ok(gap>=.004,id+' cheek clearance '+gap+' score '+score+' wash '+wash);
   }
  }
  console.log('SALON_CHEEK',id,'samples',checked,'minimum bind gap',min.toFixed(5));
  assert.ok(checked>100,id+' coverage');model.dispose();mat.dispose();
 }
});

test('Salon retains at most two detailed models and preserves the active client on eviction',async()=>{
 const root=new THREE.Group(),art=buildSalonClient(root,[]);
 async function mount(id:SalonPilot){const spec=SALON_PILOTS[id],bytes=await readFile(new URL('../../src/assets/neighbors/neighbor-'+String(spec.index+1).padStart(2,'0')+'.glb',import.meta.url));art.mount(id,await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,''));}
 await mount('ref-friend');await mount('care-curly');
 art.update(0,{client:'ref-friend',score:40,phase:0},{step:'salonWash',elapsed:5});
 await mount('care-first');assert.deepEqual(art.loadedClients().sort(),['care-first','ref-friend']);
 art.update(0,{client:'care-first',score:40,phase:1});
 await mount('care-budget');assert.deepEqual(art.loadedClients().sort(),['care-budget','care-first']);
 art.dispose();assert.equal(art.loadedClients().length,0);
});

test('Owned salon shell swaps only on ownership and keeps existing room bounds and stable identity',()=>{
 const parent=new THREE.Group(),resources={textures:[] as THREE.Texture[],materials:[] as THREE.Material[]},art=buildSalonStudio(parent,resources);
 assert.equal(art.rented.visible,true);assert.equal(art.owned.visible,false);
 const rental=art.sync(false,'Мягкий свет');assert.equal(rental.name,'Мягкий свет');assert.equal(art.sync(false,'Мягкий свет'),rental);
 const first=art.sync(true,'Студия Алины');assert.equal(art.rented.visible,false);assert.equal(art.owned.visible,true);assert.equal(first.name,'Студия Алины');assert.equal(art.sync(true,'Студия Алины'),first);
 const next=art.sync(true,'Линия света');assert.equal(next.name,'Линия света');assert.equal(art.sync(true,'Линия света'),next);
 const before=new THREE.Box3().setFromObject(art.rented),after=new THREE.Box3().setFromObject(art.owned);
 assert.ok(before.min.distanceTo(after.min)<.02);assert.ok(before.max.distanceTo(after.max)<.02);
 assert.equal(art.ownedSign.children.filter(x=>x instanceof THREE.Mesh).length,3);
 assert.equal(art.expanded.visible,false);const full=art.sync(true,'Линия света',true);assert.equal(full.expanded,true);assert.equal(art.expanded.visible,true);assert.equal(art.sync(true,'Линия света',true),full);
 const ext=new THREE.Box3().setFromObject(art.expanded);assert.ok(before.containsBox(ext),'studio expansion stays within original shell');
 assert.equal(art.sync(false,'Мягкий свет',true).expanded,false);assert.equal(art.expanded.visible,false);
 art.sync(false,'Мягкий свет');assert.equal(art.rented.visible,true);assert.equal(art.owned.visible,false);
 for(const material of resources.materials)material.dispose();
});
