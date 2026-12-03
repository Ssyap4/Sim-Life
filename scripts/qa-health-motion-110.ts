import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {PetActor} from '../src/game/PetActor';
import {Actor} from '../src/game/Actor';
import {loadResidents} from '../src/game/BlenderCharacter';
import {loadSimbaRig} from '../src/game/SimbaRig';
import {clinicPatientAnchor,vetTransfer,VET_TABLE_HEIGHT} from '../src/game/MedicalMotion110';
import {stationById,approachFor} from '../src/shared/locations';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xfff0d7,0x9ca99e,1.42));const light=new THREE.DirectionalLight(0xfff0d7,1.75);light.position.set(-5,12,8);scene.add(light);
const camera=new THREE.PerspectiveCamera(42,520/360,.1,110);const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
const models=await loadResidents(),simbaRig=await loadSimbaRig();
const clinic=createLocation('clinic');scene.add(clinic.root);
for(const [role,id,action] of [['vlad','clinic-diagnostics','clinicDiagnosis'],['alina','clinic-procedure','clinicProcedure']] as const){
 const s=stationById('clinic',id)!,p=approachFor(s,role),actor=new Actor(role,[p.x,p.z],models[role]);scene.add(actor.root);
 const a=clinicPatientAnchor(id,role)!;actor.setFurniturePose('idle',a.point,a.yaw);actor.playDomesticActivity('spaRecline');
 for(let i=0;i<60;i++)actor.update(1/60);
 clinic.root.userData.healthActions={[role]:{action,station:id,started:0}};clinic.animate?.(5);
 await shot(role+' / '+action,[s.center.x,1.05,s.center.z],[s.center.x+2.25,2.65,s.center.z+3.0]);
 actor.setPose('idle');for(let i=0;i<60;i++)actor.update(1/60);if(actor.audioMotion().activity)throw Error('cleanup');
 scene.remove(actor.root);
}
scene.remove(clinic.root);clinic.dispose();
const vet=createLocation('work-clinic');scene.add(vet.root);vet.root.userData.healthVetVisit=true;vet.root.userData.healthActions={vlad:{action:'vetExam',station:'service',started:0}};vet.root.userData.healthPetReady=true;vet.animate?.(5);
const ground=new THREE.Vector3(.78,0,-.7),table=new THREE.Vector3(.14,VET_TABLE_HEIGHT,-1.94);
for(const [id,rig] of [['verdell',undefined],['simba',simbaRig]] as const){
 const pet=new PetActor(id,rig);scene.add(pet.root);pet.setGroomingHeld(true);pet.root.position.copy(vetTransfer(ground,table,1.6,true).point);pet.root.rotation.y=Math.PI/2;pet.update(1/60);
 await shot(id+' / examination',[.14,1.15,-2.1],[2.65,2.65,1.1]);
 pet.root.position.copy(vetTransfer(table,ground,1.6,false).point);pet.setGroomingHeld(false);if(pet.root.position.y!==0)throw Error('landing');scene.remove(pet.root);
}
document.body.dataset.ready='true';
