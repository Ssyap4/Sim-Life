import * as THREE from 'three';
import {PetActor} from '../src/game/PetActor';
import {loadSimbaRig} from '../src/game/SimbaRig';
import type {PetId} from '../src/shared/pets';
const id:PetId=new URLSearchParams(location.search).get('pet')==='simba'?'simba':'verdell';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
renderer.setPixelRatio(1);renderer.setSize(300,215);renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xdce9e0);
const pet=new PetActor(id,id==='simba'?await loadSimbaRig():undefined);
pet.root.position.set(0,0,0);pet.root.rotation.y=.25;
pet.setAmbient({satiety:95,energy:95,happiness:95,bond:80,bowl:1,personNearby:false});
scene.add(pet.root);
scene.add(new THREE.HemisphereLight(0xfff7e2,0x82919c,2.1));
const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(-2,3,4);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.MeshStandardMaterial({color:0xc2cec1,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;scene.add(floor);
const half=id==='verdell'?.78:1.04;
const camera=new THREE.OrthographicCamera(-half,half,half*215/300,-half*215/300,.01,20);
const contact=new THREE.Mesh(new THREE.CircleGeometry(.40,32),new THREE.MeshBasicMaterial({color:0x435246,transparent:true,opacity:.10,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.scale.set(.70,id==='simba'?1.25:.9,1);contact.position.y=-.012;scene.add(contact);
camera.position.set(3.2,1.0,1.6);camera.lookAt(0,.35,0);
const params=new URLSearchParams(location.search);const yard=params.get('yard'),seed=Number(params.get('seed')??0);if(yard){pet.root.position.z=9;camera.position.z+=9;camera.lookAt(0,.35,9);floor.position.z=9;contact.position.z=9;}const rest=params.has('rest')||!!yard,first=params.get('batch')==='1';const gestures=rest?[yard==='roll'?(id==='verdell'?'yardRoll':'catYardRoll'):yard==='play'?'catYardPlay':yard==='sleep'?'sleep':yard==='welcome'?(id==='verdell'?'welcome':'blink'):'pairRest']:(id==='verdell'?(first?['dogDig','dogRearStretch']:['dogNoseLick','dogFrontStretch']):(first?['catChinRub','catRearStretch']:['catPawInspect','catTailCheck']));
const frames=document.querySelector('#frames')!;
document.querySelector('#heading')!.textContent=id+' / Stage 133';
let lastRest=0;
for(const gesture of gestures)for(const seconds of (yard==='roll'?[.5,1.1,1.8,2.4,3.8,5.6,6.8,7.6,8.6]:yard==='play'?[1,4.4,7.8,8.8,11.8,15.2,18.3]:yard==='welcome'?[.6,1.3,2.4,4.5,5.1,6.1,7.7,9.3]:rest?[.5,1.5,4,8,10,12,16]:[.65,1.05,1.48,1.95,2.35,3.05])){
 if(rest){if(lastRest===0)pet.followRoute([],yard==='sleep'?'sleep':'event',undefined,undefined,undefined,false,undefined,undefined,seed,undefined,undefined,yard==='roll'?(id==='verdell'?'yardRoll':'catYardRoll'):yard==='play'?'catYardPlay':yard==='sleep'?undefined:yard==='welcome'?(id==='verdell'?'welcome':'blink'):'pairRest');}else if(!pet.previewPerformanceQA(gesture))throw Error('Rejected '+gesture);
 for(let i=0;i<Math.round((seconds-(rest?lastRest:0))*60);i++)pet.update(1/60);
 if(rest)lastRest=seconds;
 renderer.render(scene,camera);
 const tile=document.createElement('div');tile.className='tile';
 const img=new Image();img.src=renderer.domElement.toDataURL('image/png');tile.append(img);
 const label=document.createElement('small');label.textContent=gesture+' · '+seconds+' s';tile.append(label);frames.append(tile);

}
await Promise.all(Array.from(frames.querySelectorAll('img'),img=>img.decode()));document.body.dataset.ready='true';
renderer.dispose();
