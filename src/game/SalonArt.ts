import * as THREE from 'three';
import {orb,softCube,finish,type XYZ} from './ArtKit';
import {SALON_CLIENTS,type SalonClient,type SalonCustomer,type SalonStep} from '../shared/salon';
import type {GeneratedSalonClient} from '../shared/salonGenerated';
import {salonPose,salonFrame} from './SalonMotion';
import {createSalonPilot,isSalonPilot,loadSalonPilot,releaseSalonAsset,createGeneratedSalonPilot,loadGeneratedSalonPilot} from './SalonNPC';
import type {GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {createSalonLoadGate} from './SalonLoadGate';
export type SalonVisual={client:SalonCustomer;score:number;phase?:number;profile?:GeneratedSalonClient};
const looks:Record<SalonClient,{skin:number;cape:number;eyes:number;width:number;wave:number;part:number}>={
 'care-first':{skin:0xe2b79f,cape:0xb8a89b,eyes:0x688679,width:.98,wave:.04,part:-.025},
 'care-budget':{skin:0xc99073,cape:0x8caaa3,eyes:0x594638,width:1.04,wave:.065,part:.035},
 'care-curly':{skin:0xd9a78b,cape:0xa499ad,eyes:0x59483b,width:1.08,wave:.24,part:0},
 'care-color':{skin:0xf0c6ac,cape:0xbda091,eyes:0x6a8490,width:.96,wave:.045,part:.018},
 'care-repeat':{skin:0xf0c7b0,cape:0x9cadbd,eyes:0x71899a,width:.94,wave:.045,part:.02},
 'care-return':{skin:0xb98268,cape:0x9a8d7e,eyes:0x6e5a39,width:1.06,wave:.18,part:-.018},
 'care-bridal':{skin:0xe9b99b,cape:0xc0adbb,eyes:0x544d37,width:.97,wave:.035,part:0},
 'studio-nina':{skin:0xe2b79f,cape:0xb4a7b3,eyes:0x688679,width:.95,wave:.045,part:.027},
 'studio-liza':{skin:0xc99073,cape:0x9fa7ae,eyes:0x594638,width:1.04,wave:.24,part:-.018},
 'studio-irina':{skin:0xf0c6ac,cape:0x96a89e,eyes:0x6a8490,width:1.04,wave:.09,part:-.027},
 'ref-friend':{skin:0xe2af93,cape:0x92a6a4,eyes:0x50785c,width:1.02,wave:.08,part:.034}
};
// A tapered, gently curved lock instead of a stack of sphere primitives.
function lockGeometry(){const v:number[]=[],ix:number[]=[],rings=12,sides=8;for(let i=0;i<=rings;i++){const t=i/rings,r=Math.max(.035,Math.sin(Math.PI*t)**.52),y=1-2*t,curve=.42*Math.sin(t*Math.PI*1.6);for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2;v.push(curve+Math.cos(a)*r,y,Math.sin(a)*r);}}for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;ix.push(a,a+1,b,b,a+1,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;}
export function buildSalonClient(root:THREE.Group,materials:THREE.Material[]){
 const guest=new THREE.Group(),torso=new THREE.Group(),head=new THREE.Group();
 guest.name='Salon client';torso.name='Salon reclining torso';head.name='Salon head';guest.visible=false;root.add(guest);guest.add(torso);torso.add(head);head.position.set(0,.73,.04);
 const skin=new THREE.MeshStandardMaterial({color:0xe2b79f,roughness:.72}),cape=new THREE.MeshStandardMaterial({color:0xb8a89b,roughness:.9}),hair=new THREE.MeshStandardMaterial({color:0x604634,roughness:.85}),highlight=hair.clone(),iris=new THREE.MeshStandardMaterial({color:0x688679,roughness:.55});materials.push(skin,cape,hair,highlight,iris);
 const part=(parent:THREE.Object3D,size:XYZ,pos:XYZ,mat:THREE.Material,geo:THREE.BufferGeometry=orb)=>{const mesh=new THREE.Mesh(geo,mat);mesh.scale.set(...size);mesh.position.set(...pos);mesh.receiveShadow=true;parent.add(mesh);return mesh;};
 const pants=finish(0x56545a,'fabric'),shoe=finish(0x776a60,'leather');
 part(guest,[.36,.15,.37],[0,.66,.05],pants,softCube);
 for(const side of [-1,1]){
  const x=side*.105;part(guest,[.15,.15,.39],[x,.64,.20],pants,softCube);
  part(guest,[.13,.46,.13],[x,.36,.38],pants,softCube);part(guest,[.15,.09,.24],[x,.095,.46],shoe,softCube);
 }
 torso.position.y=.70;
 part(torso,[.19,.25,.115],[0,.25,0],cape);part(torso,[.225,.17,.145],[0,.18,.04],cape);
 part(torso,[.047,.07,.045],[0,.54,.035],skin);
 for(const side of [-1,1]){
  const arm=part(torso,[.065,.16,.065],[side*.192,.26,.02],cape);arm.rotation.z=side*.12;
  const lower=part(torso,[.052,.125,.055],[side*.20,.09,.13],cape);lower.rotation.x=.8;
  part(torso,[.043,.034,.06],[side*.17,.025,.23],skin);
 }
 part(head,[.124,.164,.123],[0,0,0],skin);
 part(head,[.035,.037,.036],[0,-.015,.109],skin);
 for(const side of [-1,1]){
  part(head,[.022,.036,.018],[side*.12,-.013,.003],skin);
  part(head,[.025,.012,.013],[side*.048,.028,.113],finish(0xfffaf3,'skin'));
  part(head,[.012,.011,.005],[side*.048,.028,.126],iris);
  const brow=part(head,[.025,.004,.006],[side*.048,.051,.116],hair);brow.rotation.z=side*.06;
 }
 part(head,[.033,.008,.008],[0,-.065,.112],finish(0xae7777,'skin'));
 const cap=part(head,[.137,.113,.132],[0,.073,-.015],hair);
 const fringe=Array.from({length:5},(_,i)=>part(head,[.041,.09,.044],[(i-2)*.043,.092,.075],i%2?highlight:hair));
 const lock=lockGeometry();
 const strands=Array.from({length:18},(_,i)=>{const a=Math.PI*.10+i/17*Math.PI*1.80;const mesh=part(head,[.035,.20,.044],[Math.cos(a)*.12,-.13,-Math.abs(Math.sin(a))*.115-.028],i%4===0?highlight:hair,lock);mesh.name='Salon hair lock '+i;return mesh;});
 const foam=new THREE.InstancedMesh(orb,finish(0xf9f8ee,'ceramic'),14),dummy=new THREE.Object3D();foam.name='Salon wash foam';foam.visible=false;head.add(foam);
 for(let i=0;i<14;i++){const a=i*2.39996;dummy.position.set(Math.sin(a)*.10,.12+.04*Math.cos(a),-.04+Math.cos(a)*.08);const r=.023+(i%3)*.008;dummy.scale.set(r,r*.8,r);dummy.updateMatrix();foam.setMatrixAt(i,dummy.matrix);}
 let previous='';
 const fallback:THREE.Mesh[]=[];guest.traverse(o=>{if(o instanceof THREE.Mesh&&o!==foam)fallback.push(o);});
 const pilots=new Map<SalonCustomer,ReturnType<typeof createSalonPilot>>(),loading=createSalonLoadGate<SalonCustomer,GLTF>(a=>releaseSalonAsset(a.scene));let disposed=false;let active:SalonCustomer|undefined;
 function evict(){
  while(pilots.size>2){
   const entry=[...pilots].find(([id])=>id!==active);if(!entry)break;
   const [id,model]=entry;if(foam.parent===model.head)head.add(foam);model.dispose();pilots.delete(id);
  }
 }
 function mount(id:SalonCustomer,asset:GLTF,profile?:GeneratedSalonClient){if(disposed){releaseSalonAsset(asset.scene);return;}try{const model=isSalonPilot(id)?createSalonPilot(asset,id):profile?.id===id?createGeneratedSalonPilot(asset,profile):undefined;if(!model)throw Error("Missing generated appearance");const old=pilots.get(id);if(old&&foam.parent===old.head)head.add(foam);old?.dispose();pilots.delete(id);pilots.set(id,model);model.root.visible=false;root.add(model.root);evict();}catch(e){releaseSalonAsset(asset.scene);throw e;}}
 function request(seconds:number,id:SalonCustomer,profile?:GeneratedSalonClient){if(typeof window==='undefined'||disposed||pilots.has(id))return;const load=isSalonPilot(id)?()=>loadSalonPilot(id):profile?.id===id?()=>loadGeneratedSalonPilot(profile):undefined;if(load)loading.request(id,seconds,load,asset=>mount(id,asset,profile));}
 function dispose(){if(disposed)return;disposed=true;loading.dispose();head.add(foam);for(const m of pilots.values())m.dispose();pilots.clear();lock.dispose();foam.dispose();guest.removeFromParent();}
 const update=(seconds:number,data?:SalonVisual,action?:{step:SalonStep;elapsed:number},preload?:SalonVisual)=>{
  if(disposed)return;active=data?.client;loading.retain([...(data?[data.client]:[]),...(preload?[preload.client]:[])]);guest.visible=!!data;for(const [id,m] of pilots)m.root.visible=data?.client===id;
  if(!data){foam.visible=false;previous='';root.userData.salonModelQA=undefined;if(preload)request(seconds,preload.client,preload.profile);return;}
  const pilot=pilots.get(data.client);
  request(seconds,data.client,data.profile);
  if(pilot){pilots.delete(data.client);pilots.set(data.client,pilot);}
  for(const m of fallback)m.visible=!pilot&&isSalonPilot(data.client);
  root.userData.salonModelQA={client:data.client,model:pilot?'blender':isSalonPilot(data.client)?'fallback':loading.status(data.client).failed?'failed':'loading',load:loading.status(data.client),score:data.score,phase:data.phase??3};
  pilot?.update(seconds,data.score,data.phase===0,!!action);
  const pose=salonPose(data.phase===0);guest.position.set(pose.x,0,pose.z);torso.rotation.x=pose.tilt;
  if(!isSalonPilot(data.client)){const foamParent=pilot?.head??head;if(foam.parent!==foamParent)foamParent.add(foam);foam.position.set(0,pilot?.066/pilot.scale:0,0);foam.scale.setScalar(pilot?1/pilot.scale:1);foam.visible=!!pilot&&action?.step==='salonWash'&&salonFrame(action.step,action.elapsed).foam>.25;pilot?.root.updateMatrixWorld(true);return;}
  const spec=SALON_CLIENTS[data.client],look=looks[data.client],smooth=Math.max(0,Math.min(1,data.score/100)),key=data.client+':'+data.score;
  if(key!==previous){previous=key;skin.color.setHex(look.skin);cape.color.setHex(look.cape);iris.color.setHex(look.eyes);hair.color.setHex(spec.color);highlight.color.copy(hair.color).lerp(new THREE.Color(0xeed6aa),.13);hair.roughness=highlight.roughness=.87-.46*smooth;head.scale.x=look.width;cap.scale.x=.137;for(const [i,m] of fringe.entries()){m.rotation.z=(i-2)*.12+look.part*10;m.position.x=(i-2)*.043+look.part;}}
  head.rotation.y=action?0:.025*Math.sin(seconds*.65);
  // Foam uses the original detailed head bone on a loaded NPC, with the
  // correct world scale, rather than following an invisible proxy face.
  const foamParent=pilot?.head??head;
  if(foam.parent!==foamParent)foamParent.add(foam);
  foam.position.set(0,pilot?.066/pilot.scale:0,0);foam.scale.setScalar(pilot?1/pilot.scale:1);
  foam.visible=action?.step==='salonWash'&&salonFrame(action.step,action.elapsed).foam>.25;
  if(pilot){pilot.root.updateMatrixWorld(true);return;}
  for(const [i,m] of strands.entries()){
   const a=Math.PI*.10+i/17*Math.PI*1.80,length=spec.length*(.90+.10*Math.sin(i*1.7)),frizz=.05*(1-smooth);
   m.scale.set(.032+frizz*.25,length*.53,.043);m.position.set(Math.cos(a)*(.115+frizz),-length*.44,-Math.abs(Math.sin(a))*.108-.028);
   m.rotation.z=Math.sin(i*2.7)*look.wave*(1+.35*(1-smooth))+.012*Math.sin(seconds*1.8+i);
  }
  guest.updateMatrixWorld(true);
 };
 return {guest,head,foam,update,mount,dispose,loadedClients:()=>[...pilots.keys()]};
}
