import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {loadResidents} from '../src/game/BlenderCharacter';
import {Actor} from '../src/game/Actor';
import {fitSpaWardrobe} from '../src/game/Wardrobe';
import {stationById} from '../src/shared/locations';
import {fitnessExercise} from '../src/shared/fitness';
import {fitnessGripPoints,animateFitnessGrip} from '../src/game/FitnessGrip';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xffe6c6,0xaf8e70,1.33));const light=new THREE.DirectionalLight(0xffd4a3,1.48);light.position.set(-5,12,8);scene.add(light);
const loc=createLocation('fitness');scene.add(loc.root);const camera=new THREE.PerspectiveCamera(42,520/360,.1,100);
const people=await loadResidents();if(!people.vlad||!people.alina)throw Error('Missing resident');
const actors={vlad:new Actor('vlad',[0,0],people.vlad),alina:new Actor('alina',[0,0],people.alina)};
for(const a of Object.values(actors))scene.add(a.root);
const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
function pose(role:'vlad'|'alina',id:string){const s=stationById('fitness',id)!;if(s.action.kind!=='fitness')throw Error('station');const f=s.action.facility,e=fitnessExercise(f)!,a=actors[role],x=s.center.x,z=s.center.z;a.finishActivity();if(['bike','rower','legpress','latpull','seatedrow','chestpress','legextension','legcurl'].includes(f)){const h=f==='bike'?.16:f==='rower'?-.40:f==='legpress'?-.32:-.12;a.setFurniturePose('sit',new THREE.Vector3(x,h+(role==='alina'?.05:0),z+(f==='bike'?.34:.24)),Math.PI);}else if(f==='treadmill')a.setFurniturePose('idle',new THREE.Vector3(x,.26,z+.1),Math.PI);else if(f==='mat')a.setFurniturePose('idle',new THREE.Vector3(x,.04,z),0);else if(f==='stepper'||f==='elliptical')a.setFurniturePose('idle',new THREE.Vector3(x,.28,z+.25),Math.PI);else {a.setFurniturePose('idle',new THREE.Vector3(x,0,z+.75),Math.PI);}a.playDomesticActivity(e.motion);return s;}
let t=0;
function advance(seconds:number){for(let i=0;i<Math.round(seconds*60);i++){t+=1/60;loc.animate?.(t);for(const a of Object.values(actors))a.update(1/60);}}
for(const a of Object.values(actors))a.root.visible=false;
loc.root.userData.fitnessMinute=720;loc.root.userData.fitnessBlocked=[];loc.animate?.(0);
for(let k=0;k<160;k++){if(loc.root.userData.fitnessVisitorQA?.length===2)break;await new Promise(r=>setTimeout(r,50));loc.animate?.(0);}
if(loc.root.userData.fitnessVisitorQA?.length!==2)throw Error('Visitor asset failed');
advance(35);
for(const q of loc.root.userData.fitnessVisitorQA){if(q.phase!=='exercise')throw Error('Visitor failed to reach '+q.station);const p=q.position;await shot('Visitor / '+q.station,[p.x,1,p.z],[p.x+2.7,2.7,p.z+3.1]);}
const reserved=loc.root.userData.fitnessVisitorQA[0].station;
loc.root.userData.fitnessBlocked=[reserved];advance(.2);
if(loc.root.userData.fitnessVisitorQA.some(q=>q.visible&&q.station===reserved))throw Error('Visitor blocks player');
for(const a of Object.values(actors))a.root.visible=true;
const groups=[['fitness-mat-a','fitness-mat-b'],['fitness-legpress','fitness-treadmill-b'],['fitness-chestpress','fitness-bike'],['fitness-latpull','fitness-elliptical'],['fitness-crossover','fitness-legcurl'],['fitness-mat-a','fitness-mat-b']];
for(const [i,[v,a]] of groups.entries()){
const sv=pose('vlad',v),sa=pose('alina',a);if(i===0||i===groups.length-1)for(const actor of Object.values(actors))actor.playDomesticActivity(i===0?'gymWarmup':'gymCooldown');loc.root.userData.fitnessCoachTargets={vlad:v,alina:a};loc.root.userData.fitnessBlocked=[v,a];loc.animate?.(t);
if(i===0){for(let k=0;k<160;k++){if(loc.root.userData.fitnessCoachQA?.vlad?.ready&&loc.root.userData.fitnessCoachQA?.alina?.ready)break;await new Promise(r=>setTimeout(r,50));loc.animate?.(t);}if(!loc.root.userData.fitnessCoachQA?.vlad?.ready||!loc.root.userData.fitnessCoachQA?.alina?.ready)throw Error('Missing coach asset');await shot('Hall / coaches approaching',[2,1,0],[12,17,25]);}
advance(24);
for(const [role,station] of [['vlad',sv],['alina',sa]] as const){const a=actors[role],phase=a.audioMotion().activityTime;if(station.action.kind==='fitness'){const p=fitnessGripPoints(station,phase);animateFitnessGrip(loc.stations.get(station.id)!,station.action.facility,phase,true);if(p)a.syncFitnessGrip(p);}}
for(const [role,s] of [['vlad',sv],['alina',sa]] as const){const p=loc.root.userData.fitnessCoachQA[role].position;const x=(p.x+s.center.x)/2,z=(p.z+s.center.z)/2;await shot(role+' / '+s.id,[x,1,z],[x+3.4,2.7,z-2.8]);}
}
loc.root.userData.fitnessCoachTargets={};advance(30);
const sauna=stationById('fitness','fitness-sauna')!;
for(const role of ['vlad','alina'] as const){const a=actors[role];a.finishActivity();fitSpaWardrobe(a.root,role);a.setSpaSeat(sauna.center.x+(role==='vlad'?-.43:.43),sauna.center.z-.52,.62,0);a.playDomesticActivity('resortSauna');}
advance(5);await shot('Included sauna / both players',[sauna.center.x,.95,sauna.center.z],[sauna.center.x+2.7,3,sauna.center.z+4.4]);
for(const role of ['vlad','alina'] as const){const a=actors[role];a.finishActivity();const shower=stationById('fitness',role==='vlad'?'fitness-shower-v':'fitness-shower-a')!;a.setFurniturePose('idle',new THREE.Vector3(shower.center.x,.10,shower.center.z-.2),Math.PI);a.playDomesticActivity('shower');}
advance(5);await shot('Separate showers after sauna',[11.75,1,-.7],[12.3,4,4.2]);
await shot('After workout / coaches returned',[2,1,0],[12,17,25]);
document.body.dataset.ready='true';
