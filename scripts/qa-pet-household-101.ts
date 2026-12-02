import * as THREE from 'three';
import {PetActor} from '../src/game/PetActor';
import {loadSimbaRig} from '../src/game/SimbaRig';
import {homeExtensions} from '../src/game/LocationScene';
import {initialState} from '../src/shared/protocol';
import {PET_IDS,PET_ROAM,homeToysFor,homeToyApproach,PET_SPEED} from '../src/shared/pets';
import {HOME_FLOOR} from '../src/shared/home';
import {placeObstacles} from '../src/shared/locations';
import {petNavigationGeometry} from '../src/game/PetNavigation';
import {parcelObservationPoint} from '../src/shared/petHouseholdEvents';
import {runPetRoutines} from '../server/pets';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
renderer.setPixelRatio(1);renderer.setSize(300,215);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce9e0);
scene.add(new THREE.HemisphereLight(0xfff7e2,0x82919c,2.1));
const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-2,3,4);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0xc2cec1,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;scene.add(floor);
const camera=new THREE.OrthographicCamera(-1.6,1.6,1.15,-1.15,.01,30);
const contact=new THREE.Mesh(new THREE.CircleGeometry(.33,24),new THREE.MeshBasicMaterial({color:0x435246,transparent:true,opacity:.13,depthWrite:false}));contact.rotation.x=-Math.PI/2;scene.add(contact);
const frames=document.querySelector('#frames')!;
const extensions=homeExtensions(),parcel=extensions.parcel;parcel.removeFromParent();const box=parcelObservationPoint();parcel.position.set(box.x,0,box.z);scene.add(parcel);
async function shot(pet:PetActor,subject:{x:number,z:number},label:string){
 const p=pet.root.position,mid=new THREE.Vector3((p.x+subject.x)/2,.26,(p.z+subject.z)/2);
 contact.position.set(p.x,-.012,p.z);camera.position.copy(mid).add(new THREE.Vector3(2.4,2.1,3.8));camera.lookAt(mid);
 renderer.render(scene,camera);
 const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL('image/png');tile.append(img);
 const text=document.createElement('small');text.textContent=label;tile.append(text);frames.append(tile);await img.decode();
}
for(const id of PET_IDS){
 const other=id==='verdell'?'simba':'verdell';
 const pet=new PetActor(id,id==='simba'?await loadSimbaRig():undefined);
 pet.setAmbient({satiety:95,energy:95,happiness:95,bond:80,bowl:1,personNearby:false});
 scene.add(pet.root);
 let state:ReturnType<typeof initialState>|undefined;
 for(const position of PET_ROAM){
  const s=initialState();s.world.places.vlad='district';s.world.places.alina='home';Object.assign(s.characters.alina,{x:1.9,z:2.5,pose:'work'});
  Object.assign(s.pets[id],{position:{...position},satiety:95,energy:95,bladder:95,happiness:60,bond:65});
  s.world.deliveries=[{id:'qa',role:'alina',lines:[{id:'grocery:milk',quantity:1}],cost:90,readyAt:590,handedAt:595}];
  runPetRoutines(s,0,600,new Set([other]),()=>.01,undefined,new Map(),{availableOwners:new Set()});
  if(s.pets[id].routine?.event==='parcelLook'){state=s;break;}
 }
 if(!state)throw Error('No safe parcel route');
 const r=state.pets[id].routine!,goal=r.goal!;
 pet.root.position.set(r.route.from.x,0,r.route.from.z);
 pet.followRoute(r.route.path.map(p=>new THREE.Vector3(p.x,0,p.z)),'event',Math.atan2(box.x-goal.x,box.z-goal.z),undefined,undefined,false,undefined,undefined,0,undefined,undefined,r.event);
 let pathLength=0,prev=r.route.from;for(const p of r.route.path){pathLength+=Math.hypot(p.x-prev.x,p.z-prev.z);prev=p;}
 const travel=pathLength/PET_SPEED[id]+1;
 for(let i=0;i<Math.ceil(travel*60);i++)pet.update(1/60);
 if(Math.hypot(pet.root.position.x-goal.x,pet.root.position.z-goal.z)>.1)throw Error('No arrival');
 parcel.visible=true;
 let last=0;
 for(const t of [1,4.4,7.8,11.3,14.7,18.1]){
  for(let i=0;i<Math.round((t-last)*60);i++)pet.update(1/60);last=t;
  await shot(pet,box,id+' · коробка · '+t+' s · '+(pet.currentIdleGesture()??'pause'));
 }
 parcel.visible=false;
 const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,false),HOME_FLOOR);
 const toys=homeToysFor(id),index=id==='verdell'?1:toys.findIndex(t=>'id' in t&&t.id==='cat-mouse'),toy=toys[index],approach=homeToyApproach(id,index);
 pet.stop();pet.root.position.set(approach.x,0,approach.z);pet.root.rotation.y=0;
 pet.setHomeToyAvailability(nav.obstacles,nav.floor,id==='simba'?['cat-mouse']:[]);
 if(!pet.homeToys.children[index].visible)throw Error('Toy is obstructed');
 scene.add(pet.homeToys);
 // Only the active existing toy is in the isolated QA scene.
 for(const [i,child] of pet.homeToys.children.entries())if(i!==index)child.visible=false;
 pet.followRoute([],'toy',0,undefined,undefined,false,undefined,undefined,0,index);
 last=0;
 for(const t of [1.3,2.5,6.1,7.3,12.1,15.7]){
  for(let i=0;i<Math.round((t-last)*60);i++)pet.update(1/60);last=t;
  await shot(pet,toy,id+' · '+toy.kind+' · '+t+' s');
 }
 scene.remove(pet.root,pet.homeToys);
}
document.body.dataset.ready='true';renderer.dispose();
