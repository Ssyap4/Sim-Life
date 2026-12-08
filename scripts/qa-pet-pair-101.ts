import * as THREE from 'three';
import {PetActor} from '../src/game/PetActor';
import {loadSimbaRig} from '../src/game/SimbaRig';
import {initialState} from '../src/shared/protocol';
import {PET_IDS} from '../src/shared/pets';
import {clockAt} from '../src/shared/life';
import {weatherAt} from '../src/shared/weather';
import {startPetPair,settlePetPair} from '../server/petPairPlay';
const s=initialState();
for(let m=600;m<1440*20;m+=360){s.clock=clockAt(m);if(!['rain','storm','snow'].includes(weatherAt(s.clock).kind))break;}
for(const id of PET_IDS){Object.assign(s.pets[id],{satiety:95,energy:95,bladder:95,happiness:60,bond:65});delete s.pets[id].routine;}
const variant=Math.max(0,Math.min(3,Number(new URLSearchParams(location.search).get("variant")??0)));
let fixture:typeof s|undefined;
for(const x of [-4,-3,-2,-1,0,1,2,3,4,5,6]){for(const z of [7.6,8.5,9.3,10]){
 const candidate=structuredClone(s);candidate.pets.verdell.position={x,z};candidate.pets.simba.position={x:x+1.6,z};
 let draws=0;
 if(startPetPair(candidate,600,new Set(),()=>draws++===2?(variant+.1)/4:.01)){fixture=candidate;break;}
}if(fixture)break;}
if(!fixture)throw Error('No safe pair route');
const state=fixture,renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
renderer.setPixelRatio(1);renderer.setSize(300,215);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce9e0);
const actors={verdell:new PetActor('verdell'),simba:new PetActor('simba',await loadSimbaRig())};
const contacts:THREE.Mesh[]=[];
const firstEnd=state.pets.verdell.routine!.until;
const roundAt=(firstEnd-600)*2;
const allPoints=PET_IDS.flatMap(id=>[state.pets[id].routine!.route.from,...state.pets[id].routine!.route.path]);
const center=new THREE.Vector3((Math.min(...allPoints.map(p=>p.x))+Math.max(...allPoints.map(p=>p.x)))/2,0,(Math.min(...allPoints.map(p=>p.z))+Math.max(...allPoints.map(p=>p.z)))/2);
for(const id of PET_IDS){
 const pet=actors[id],r=state.pets[id].routine!,other=state.pets[id==='verdell'?'simba':'verdell'].routine!.goal!;
 pet.root.position.set(r.route.from.x,0,r.route.from.z);
 pet.setAmbient({satiety:95,energy:95,happiness:95,bond:80,bowl:1,personNearby:false});
 pet.followRoute(r.route.path.map(p=>new THREE.Vector3(p.x,0,p.z)),'event',Math.atan2(other.x-r.goal!.x,other.z-r.goal!.z),undefined,undefined,false,undefined,undefined,0,undefined,undefined,r.event);
 scene.add(pet.root);
 const contact=new THREE.Mesh(new THREE.CircleGeometry(.33,24),new THREE.MeshBasicMaterial({color:0x435246,transparent:true,opacity:.13,depthWrite:false}));contact.rotation.x=-Math.PI/2;scene.add(contact);contacts.push(contact);
}
scene.add(new THREE.HemisphereLight(0xfff7e2,0x82919c,2.1));
const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-2,3,4);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:0xc2cec1,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(center.x,-.018,center.z);scene.add(floor);
const camera=new THREE.OrthographicCamera(-3.15,3.15,2.26,-2.26,.01,30);
camera.position.copy(center).add(new THREE.Vector3(3.2,5.2,6.2));camera.lookAt(center);
const frames=document.querySelector('#frames')!;
let last=0,second=false;
for(const seconds of [0,1.2,2.4,3.6,5.6,7,9,12.5,16,roundAt-0.1,roundAt+1.4,roundAt+3.1,roundAt+5.7,roundAt+7.5,roundAt+9.5,roundAt+12.5,roundAt+16,roundAt+20]){
 for(let i=0;i<Math.round((seconds-last)*60);i++){
  const t=last+(i+1)/60;
  if(!second&&t>=roundAt){
   if(!settlePetPair(state,firstEnd,new Set())||state.pets.verdell.routine?.event!=='pairPlayReturn')throw Error('Return round failed');
   second=true;
   for(const id of PET_IDS){
    const pet=actors[id],r=state.pets[id].routine!,other=state.pets[id==='verdell'?'simba':'verdell'].routine!.goal!;
    pet.followRoute(r.route.path.map(p=>new THREE.Vector3(p.x,0,p.z)),'event',Math.atan2(other.x-r.goal!.x,other.z-r.goal!.z),undefined,undefined,false,undefined,undefined,0,undefined,undefined,r.event);
   }
  }
  for(const id of PET_IDS)actors[id].update(1/60);
 }
 last=seconds;
 const elapsed=second?seconds-roundAt:seconds;
 for(let i=0;i<2;i++){const p=actors[PET_IDS[i]].root.position;contacts[i].position.set(p.x,-.012,p.z);}
 const a=actors.verdell.root.position,b=actors.simba.root.position,gap=Math.hypot(a.x-b.x,a.z-b.z);
 if(gap<.72)throw Error('Client path overlap '+gap);
 if(elapsed>=7){const ga=state.pets.verdell.routine!.goal!,gb=state.pets.simba.routine!.goal!;if(Math.hypot(a.x-ga.x,a.z-ga.z)>.1||Math.hypot(b.x-gb.x,b.z-gb.z)>.1)throw Error('Client arrival not complete');}
 // Closer framing after both pets have actually arrived.
 if(elapsed<7){camera.left=-3.15;camera.right=3.15;camera.top=2.26;camera.bottom=-2.26;camera.updateProjectionMatrix();camera.position.copy(center).add(new THREE.Vector3(3.2,5.2,6.2));camera.lookAt(center);}
 if(elapsed>=7){camera.left=-1.85;camera.right=1.85;camera.top=1.33;camera.bottom=-1.33;camera.updateProjectionMatrix();const mid=new THREE.Vector3((a.x+b.x)/2,.28,(a.z+b.z)/2);camera.position.copy(mid).add(new THREE.Vector3(2.2,2.0,4));camera.lookAt(mid);}
 renderer.render(scene,camera);
 const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL('image/png');tile.append(img);
 const label=document.createElement('small');label.textContent=(second?'II':'I')+' · '+seconds.toFixed(1)+' s · '+gap.toFixed(2)+' m · '+(actors.verdell.currentIdleGesture()??'walk/pause')+' / '+(actors.simba.currentIdleGesture()??'walk/pause');tile.append(label);frames.append(tile);await img.decode();
}
document.body.dataset.ready='true';renderer.dispose();
