import {RESORT_MASSAGE_TABLE,isResortMassage} from '../shared/resort';
import * as THREE from 'three';
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {releaseSalonAsset} from './SalonNPC';
import {solveCafeArm} from './CafeWaiter';
import {stationById} from '../shared/locations';
type StaffId='reception'|'vlad'|'alina';
type Targets=Partial<Record<'vlad'|'alina',string>>;
const ids=['reception','vlad','alina'] as const;
const assets={reception:new URL('../assets/neighbors/neighbor-09.glb',import.meta.url).href,vlad:new URL('../assets/neighbors/neighbor-10.glb',import.meta.url).href,alina:new URL('../assets/neighbors/neighbor-13.glb',import.meta.url).href};
type Staff={root:THREE.Group;model:THREE.Group;bones:Map<string,THREE.Bone>;face?:THREE.SkinnedMesh;last:number;contact:number};
export function buildSpaStaff(parent:THREE.Group,venue:'spa'|'resort'='spa'){
 const staff=new Map<StaffId,Staff>(),pending=new Set<StaffId>(),failed=new Set<StaffId>();let disposed=false;
 const mount=(id:StaffId,g:GLTF)=>{
  if(disposed||staff.has(id)){releaseSalonAsset(g.scene);return;}
  const root=new THREE.Group(),model=g.scene,bones=new Map<string,THREE.Bone>();root.name='Laguna SPA staff '+id;root.add(model);root.visible=false;
  let face:THREE.SkinnedMesh|undefined;
  model.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o);});
  model.traverse(o=>{if(!(o instanceof THREE.SkinnedMesh))return;o.castShadow=false;o.receiveShadow=true;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.8);
   if(o.morphTargetDictionary?.CloseLids!==undefined)face=o;
   if(!Array.isArray(o.material)&&o.material.name.startsWith('Neighbor cloth')){
    const c=o.geometry.getAttribute('color'),p=o.geometry.getAttribute('position'),hip=bones.get('ThighL')?.position.y??.85;
    if(c&&p){const top=new THREE.Color(id==='reception'?0x658e85:0xe6e1d3),bottom=new THREE.Color(id==='reception'?0x354b47:0x52756d);
     for(let i=0;i<c.count;i++){const shade=.2126*c.getX(i)+.7152*c.getY(i)+.0722*c.getZ(i),t=bottom.clone().lerp(top,THREE.MathUtils.smoothstep(p.getY(i),hip-.025,hip+.16)).multiplyScalar(THREE.MathUtils.clamp(.68+shade*1.35,.68,1.18));c.setXYZ(i,t.r,t.g,t.b);}c.needsUpdate=true;}
   }
  });
  parent.add(root);staff.set(id,{root,model,bones,face,last:-Infinity,contact:0});
 };
 const update=(seconds:number,targets:Targets={},kinds:Targets={})=>{
  for(const id of ids){
   const wanted=id==='reception'?venue==='spa':!!targets[id],m=staff.get(id);
   if(!m){if(wanted&&!pending.has(id)&&!failed.has(id)&&typeof document!=='undefined'){pending.add(id);void new GLTFLoader().loadAsync(assets[id]).then(g=>mount(id,g)).catch(e=>{failed.add(id);console.warn('SPA staff asset',e);}).finally(()=>pending.delete(id));}continue;}
   m.root.visible=wanted;if(!wanted)continue;
   if(id==='reception'){m.root.position.set(-4,0,1.7);m.root.rotation.y=0;}
   else{const station=stationById(venue,targets[id]!);if(!station||(venue==='spa'?(station.action.kind!=='spa'||station.action.facility!=='spaMassage'):(station.action.kind!=='resort'||station.action.facility!=='massage'))){m.root.visible=false;continue;}
    const side=venue==='resort'?(id==='vlad'?-1:1):station.id.endsWith('-v')?-1:1;m.root.position.set(station.center.x+side*(venue==='resort'?RESORT_MASSAGE_TABLE.offset+.65:.65),0,station.center.z-.18);m.root.rotation.y=side<0?Math.PI/2:-Math.PI/2;
   }
   if(seconds-m.last<.075&&seconds>=m.last)continue;m.last=seconds;
   const t=seconds+(id==='alina'?1.3:0),kind=id==='reception'?undefined:kinds[id],stone=kind==='resortStones',aroma=kind==='resortAroma';
   const rot=(n:string,x:number,z=0,y=0)=>m.bones.get(n)?.rotation.set(x,y,z);
   rot('Head',id==='reception'?.035*Math.sin(t*.8):.24+.05*Math.sin(t*2));rot('Chest',id==='reception'?0:.12);
   rot('ArmL',-.12,.10);rot('ArmR',-.12,-.10);rot('ElbowL',-.16);rot('ElbowR',-.16);
   if(id==='reception'){rot('ArmR',-.28-.20*Math.max(0,Math.sin(t*.8)),-.12);rot('ElbowR',-.6);}
   else {
    m.root.updateMatrixWorld(true);let max=0;
    for(const [i,suffix] of ['L','R'].entries()){
     const arm=m.bones.get('Arm'+suffix),elbow=m.bones.get('Elbow'+suffix),wrist=m.bones.get('Wrist'+suffix);
     if(!arm||!elbow||!wrist){max=Infinity;continue;}
     const phase=t*(stone?.82:aroma?1.15:2.7)+i*Math.PI;const along=(i?1:-1)*.14+(stone?.16*Math.sin(phase):aroma?.11*Math.sin(phase):.025*Math.sin(t*.7));const target=m.root.localToWorld(new THREE.Vector3(along,.99+(stone?.009:aroma?.016:.035)*Math.sin(phase),.54+(aroma?.06*Math.cos(phase):stone?.025*Math.cos(phase):0)));
     max=Math.max(max,solveCafeArm(arm,elbow,wrist,target));
     if(venue==='resort'){let prop=wrist.getObjectByName('resort-heated-stone');if(!prop){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({color:0x404b4b,roughness:.48}));mesh.name='resort-heated-stone';mesh.scale.set(.045,.018,.036);mesh.position.set(0,-.035,.035);wrist.add(mesh);prop=mesh;}prop.visible=stone&&isResortMassage(kind);}
    }m.contact=max;
   }
   if(m.face?.morphTargetInfluences&&m.face.morphTargetDictionary){const p=t%4.6;m.face.morphTargetInfluences[m.face.morphTargetDictionary.CloseLids]=p<.18?Math.sin(p/.18*Math.PI):0;}
  }
 };
 return {update,ready:(id:StaffId)=>staff.get(id)?.root.visible===true,snapshot:()=>Object.fromEntries(ids.map(id=>[id,{ready:staff.has(id),visible:staff.get(id)?.root.visible??false,contact:staff.get(id)?.contact??null,failed:failed.has(id)}])),dispose:()=>{disposed=true;for(const m of staff.values()){releaseSalonAsset(m.model);m.root.removeFromParent();}staff.clear();}};
}
