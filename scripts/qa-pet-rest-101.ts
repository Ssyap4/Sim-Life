import * as THREE from 'three';
import {PetActor} from '../src/game/PetActor';
import {loadSimbaRig} from '../src/game/SimbaRig';
import {buildFurniture} from '../src/game/InteriorArt';
import {initialState} from '../src/shared/protocol';
import {catPerchCandidates} from '../src/shared/CatPerches';
import {PET_IDS} from '../src/shared/pets';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
renderer.setPixelRatio(1);renderer.setSize(300,215);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce9e0);
scene.add(new THREE.HemisphereLight(0xfff7e2,0x82919c,2.1));
const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-2,3,4);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0xc2cec1,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;scene.add(floor);
const camera=new THREE.OrthographicCamera(-1.1,1.1,.79,-.79,.01,30);
const frames=document.querySelector('#frames')!;
const models=new Map<string,THREE.Group>();
buildFurniture((id,model,point)=>{if(id==='sofa'||id==='bed'){models.set(id,model);}});
function advance(pet:PetActor,seconds:number){for(let i=0;i<Math.round(seconds*60);i++)pet.update(1/60);}
async function shot(center:THREE.Vector3,half:number,label:string,angle=1){
 camera.left=-half;camera.right=half;camera.top=half*215/300;camera.bottom=-camera.top;camera.updateProjectionMatrix();
 camera.position.copy(center).add(new THREE.Vector3(3.2,1.9,3.8*angle));camera.lookAt(center);renderer.render(scene,camera);
 const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL('image/png');tile.append(img);
 const text=document.createElement('small');text.textContent=label;tile.append(text);frames.append(tile);await img.decode();
}
for(const id of PET_IDS){
 const pet=new PetActor(id,id==='simba'?await loadSimbaRig():undefined);
 pet.root.position.set(0,0,0);pet.root.rotation.y=.3;pet.setAmbient({satiety:95,energy:65,happiness:95,bond:80,bowl:1,personNearby:false});scene.add(pet.root);
 pet.followRoute([],'sleep');
 let prev=0;
 for(const t of [.35,2.1,12.5]){
  advance(pet,t-prev);prev=t;await shot(new THREE.Vector3(0,.27,0),.9,id+' · sleep '+t+' s');
 }
 pet.followRoute([],'event',undefined,undefined,undefined,false,undefined,undefined,0,undefined,undefined,'wakeUp');
 prev=0;
 for(const t of [.35,1.8,4.9]){
  advance(pet,t-prev);prev=t;await shot(new THREE.Vector3(0,.27,0),.9,id+' · wake '+t+' s');
 }
 scene.remove(pet.root);
}
const s=initialState();
for(const name of ['sofa','bed']){
 const site=catPerchCandidates(s.furnishing).find(p=>p.key==='starter:'+name)!;
 const model=models.get(name)!;scene.add(model);model.updateWorldMatrix(true,true);
 const ray=new THREE.Raycaster(new THREE.Vector3(site.surface.x,site.surface.y+.11,site.surface.z),new THREE.Vector3(0,-1,0),0,.42);
 const h=ray.intersectObject(model,true).find(hit=>Math.abs(hit.point.y-(site.surface.y-.085))<.21)?.point.y??site.surface.y-.085;
 const cat=new PetActor('simba',await loadSimbaRig());cat.root.position.set(site.approach.x,0,site.approach.z);scene.add(cat.root);
 cat.followRoute([],'perch',undefined,site,undefined,false,h,undefined,0);
 const center=new THREE.Vector3(site.surface.x,.55,(site.surface.z+site.approach.z)/2);
 let prev=0;
 for(const t of [.28,.65,1.9,13]){
  advance(cat,t-prev);prev=t;await shot(center,2.0,name+' · ascent/rest '+t+' s',name==='sofa'?-1:1);
 }
 cat.followRoute([new THREE.Vector3(site.approach.x+.7,0,site.approach.z)],'wander');
 prev=0;
 for(const t of [.4,1.8]){
  advance(cat,t-prev);prev=t;await shot(center,2.0,name+' · descent '+t+' s',name==='sofa'?-1:1);
 }
 scene.remove(model,cat.root);
}
document.body.dataset.ready='true';renderer.dispose();
