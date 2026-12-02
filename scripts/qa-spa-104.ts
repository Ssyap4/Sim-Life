import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {loadResidents} from '../src/game/BlenderCharacter';
import {Actor} from '../src/game/Actor';
import {fitSpaWardrobe,fitWardrobe,outfitChoices} from '../src/game/Wardrobe';
import {ceramicPlate,selectIndoorDish} from '../src/game/MealArt';
import {SPA_DRY_LOOKS} from '../src/shared/spa';
import {stationById} from '../src/shared/locations';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xffe6c6,0xaf8e70,1.33));const light=new THREE.DirectionalLight(0xffd4a3,1.48);light.position.set(-5,12,8);scene.add(light);
const loc=createLocation('spa');scene.add(loc.root);const camera=new THREE.PerspectiveCamera(42,520/360,.1,100);
const people=await loadResidents();if(!people.vlad||!people.alina)throw Error('Missing resident');
const actors={vlad:new Actor('vlad',[0,0],people.vlad),alina:new Actor('alina',[0,0],people.alina)};
for(const [role,a] of Object.entries(actors)){scene.add(a.root);fitSpaWardrobe(a.root,role as 'vlad'|'alina');}
const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
function seat(id:string){const s=stationById('spa',id)!;for(const role of ['vlad','alina'] as const){const a=actors[role];a.finishActivity();a.setSpaSeat(s.center.x+(role==='vlad'?-.44:.44)*1.65,s.center.z-.38,.60,0);}for(let i=0;i<120;i++){loc.animate?.(i/60);for(const a of Object.values(actors))a.update(1/60);}}
seat('spa-hammam');
const footQA=()=>Object.fromEntries(Object.entries(actors).map(([role,a])=>[role,a.resortContactQA().ankles.map(p=>p[1])]));
const hammamFeet=footQA();
await shot('01 / expanded SPA',[-2,0.8,0],[4,21,30]);
await shot('02 / hammam seated pair',[-11.4,.85,-4.2],[-11.4,2.4,.1]);
seat('spa-salt');
const saltFeet=footQA();
await shot('03 / salt room seated pair',[-11.4,.85,2],[-11.4,2.4,6.6]);
await shot('04 / wellness wing',[-11.4,.75,-.7],[-7.5,10,9.5]);
const roles=['vlad','alina'] as const;
for(const role of roles){const a=actors[role],s=stationById('spa','spa-massage-'+role[0])!;a.finishActivity();a.setFurniturePose('idle',new THREE.Vector3(s.center.x,1.06,s.center.z+.98),Math.PI);a.playDomesticActivity('spaMassage');}
loc.root.userData.spaMassages={vlad:'spa-massage-v',alina:'spa-massage-a'};
for(let i=0;i<160;i++){loc.animate?.(3+i*.05);if(Object.values(loc.root.userData.spaStaffQA??{}).length===3&&Object.values(loc.root.userData.spaStaffQA).every((s:any)=>s.ready))break;await new Promise(r=>setTimeout(r,50));}
if(Object.values(loc.root.userData.spaStaffQA??{}).length!==3||!Object.values(loc.root.userData.spaStaffQA??{}).every((s:any)=>s.ready))throw Error('staff missing');
for(let i=0;i<180;i++){loc.animate?.(12+i/60);for(const a of Object.values(actors))a.update(1/60);}
await shot('05 / reception',[-4,1.05,2.1],[-2,2.8,6.1]);
await shot('06 / massage pair',[2.7,.95,2.2],[2.7,3.8,6.5]);
const staffQA=loc.root.userData.spaStaffQA;const refresh= new THREE.Group();scene.add(refresh);
loc.root.userData.spaMassages={};
const sitRefresh=(id:string)=>{const s=stationById('spa',id)!;for(const role of roles){const a=actors[role];a.finishActivity();a.setSpaSeat(s.center.x+(role==='vlad'?-.44:.44)*1.07,s.center.z+.49,.545,Math.PI);if(id==='spa-tea')a.playResortDrink(0x9b713a,true,'tea');else{const p=new THREE.Vector3(s.center.x+(role==='vlad'?-.44:.44)*1.07,.827,s.center.z-.20);const g=new THREE.Group();g.position.copy(p);g.add(ceramicPlate());const dish=new THREE.Group();dish.position.y=.035;selectIndoorDish(dish,'fruitSalad');g.add(dish);refresh.add(g);a.playActivity('eat',p,'fruitSalad',true);}}};
const advance=(t:number)=>{for(let i=0;i<180;i++){loc.animate?.(t+i/60);for(const a of Object.values(actors))a.update(1/60);}};
for(const role of roles)fitWardrobe(actors[role].root,role,outfitChoices(SPA_DRY_LOOKS[role]));
sitRefresh('spa-tea');advance(16);await shot('07 / herbal tea',[-7.1,1,1.35],[-5.0,2.9,-1.7]);
sitRefresh('spa-fruit');advance(20);await shot('08 / fruit plates',[-7.1,1,4],[-5.0,2.9,.95]);
await shot('09 / refreshment area',[-7.1,.7,2.7],[-2,8.5,8]);
document.body.dataset.spaQA=JSON.stringify({staff:staffQA,hammamFeet,saltFeet});
console.log('SPA staff QA',document.body.dataset.spaQA);
document.body.dataset.ready='true';
