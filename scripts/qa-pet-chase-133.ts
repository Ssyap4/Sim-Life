import * as THREE from 'three';
import {PetActor} from '../src/game/PetActor';
import {loadSimbaRig} from '../src/game/SimbaRig';
import {initialState} from '../src/shared/protocol';
import {PET_IDS} from '../src/shared/pets';
import {clockAt,GAME_MINUTES_PER_REAL_SECOND} from '../src/shared/life';
import {weatherAt} from '../src/shared/weather';
import {startPetTease,settlePetPair} from '../server/petPairPlay';
const leader=new URLSearchParams(location.search).get('leader')==='1'?1:0;
const base=initialState();
for(let m=600;m<1440*20;m+=360){base.clock=clockAt(m);if(!['rain','storm','snow'].includes(weatherAt(base.clock).kind))break;}
for(const id of PET_IDS){Object.assign(base.pets[id],{satiety:95,energy:95,bladder:95,happiness:60,bond:65});delete base.pets[id].routine;}
let fixture:typeof base|undefined;
outer:for(const x of [-4,-3,-2,-1,0,1,2,3,4,5,6])for(const z of [7.6,8.5,9.3,10])for(const [dx,dz] of [[1.6,0],[-1.6,0],[0,1.6],[0,-1.6],[1.9,0],[-1.9,0],[0,1.9],[0,-1.9],[2.1,0],[-2.1,0],[0,2.1],[0,-2.1]]){
 const c=structuredClone(base);c.pets.verdell.position={x,z};c.pets.simba.position={x:x+dx,z:z+dz};
 if(startPetTease(c,600,new Set(),()=>leader===0?.20:.30)&&c.pets.verdell.routine?.target===leader){fixture=c;break outer;}
}
if(!fixture)throw Error('No safe chase');
const state=fixture,renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
renderer.setPixelRatio(1);renderer.setSize(300,215);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce9e0);
const actors={verdell:new PetActor('verdell'),simba:new PetActor('simba',await loadSimbaRig())};
const contacts:THREE.Mesh[]=[];
function sync(){
 for(const id of PET_IDS){
  const pet=actors[id],r=state.pets[id].routine!,other=state.pets[id==='verdell'?'simba':'verdell'].routine!.goal!;
  pet.followRoute(r.route.path.map(p=>new THREE.Vector3(p.x,0,p.z)),'event',Math.atan2(other.x-r.goal!.x,other.z-r.goal!.z),undefined,undefined,false,undefined,undefined,0,undefined,undefined,r.event);
 }
}
for(const id of PET_IDS){
 const pet=actors[id],r=state.pets[id].routine!;pet.root.position.set(r.route.from.x,0,r.route.from.z);
 pet.setAmbient({satiety:95,energy:95,happiness:95,bond:80,bowl:1,personNearby:false});
 scene.add(pet.root);
 const contact=new THREE.Mesh(new THREE.CircleGeometry(.33,24),new THREE.MeshBasicMaterial({color:0x435246,transparent:true,opacity:.13,depthWrite:false}));contact.rotation.x=-Math.PI/2;scene.add(contact);contacts.push(contact);
}
sync();
scene.add(new THREE.HemisphereLight(0xfff7e2,0x82919c,2.1));
const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-2,3,4);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({color:0xc2cec1,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;scene.add(floor);
const camera=new THREE.OrthographicCamera(-1.85,1.85,1.33,-1.33,.01,30);
const frames=document.querySelector('#frames')!;
const heading=document.querySelector('h2')!;heading.textContent='Stage 133 / chase leader '+PET_IDS[leader];
let last=0,chasing=false;
const start=(606-600)/GAME_MINUTES_PER_REAL_SECOND;
for(const seconds of [.8,2,3.8,4.7,6.8,9.8,start+.5,start+1.6,start+2.7,start+4.0,start+5.4,start+7]){
 for(let i=0;i<Math.round((seconds-last)*60);i++){
  const t=last+(i+1)/60;
  if(!chasing&&t>=start){if(!settlePetPair(state,606,new Set()))throw Error('Chase transition failed');chasing=true;sync();}
  for(const id of PET_IDS)actors[id].update(1/60);
  const a=actors.verdell.root.position,b=actors.simba.root.position;
  if(Math.hypot(a.x-b.x,a.z-b.z)<1.17)throw Error('Pair overlap');
 }
 last=seconds;
 const a=actors.verdell.root.position,b=actors.simba.root.position,gap=Math.hypot(a.x-b.x,a.z-b.z);
 for(let i=0;i<2;i++){const p=actors[PET_IDS[i]].root.position;contacts[i].position.set(p.x,-.012,p.z);}
 const mid=new THREE.Vector3((a.x+b.x)/2,.22,(a.z+b.z)/2);
 const half=chasing?Math.max(1.95,gap*.88):Math.max(1.85,gap*.86);
 camera.left=-half;camera.right=half;camera.top=half*215/300;camera.bottom=-camera.top;camera.updateProjectionMatrix();
 camera.position.copy(mid).add(new THREE.Vector3(2.4,1.8,4.4));camera.lookAt(mid);
 renderer.render(scene,camera);
 const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL('image/png');tile.append(img);
 const label=document.createElement('small');label.textContent=(chasing?'chase':'invite')+' / '+seconds.toFixed(1)+'s / '+gap.toFixed(2)+'m';tile.append(label);frames.append(tile);
}
await Promise.all(Array.from(frames.querySelectorAll('img'),img=>img.decode()));
document.body.dataset.ready='true';renderer.dispose();