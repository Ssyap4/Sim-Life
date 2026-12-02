import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {loadResidents} from '../src/game/BlenderCharacter';
import {Actor} from '../src/game/Actor';
import {fitSpaWardrobe} from '../src/game/Wardrobe';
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
await shot('01 / expanded SPA',[-2,0.8,0],[4,21,30]);
await shot('02 / hammam seated pair',[-11.4,.85,-4.2],[-11.4,2.4,.1]);
seat('spa-salt');
await shot('03 / salt room seated pair',[-11.4,.85,2],[-11.4,2.4,6.6]);
await shot('04 / wellness wing',[-11.4,.75,-.7],[-7.5,10,9.5]);
document.body.dataset.ready='true';
