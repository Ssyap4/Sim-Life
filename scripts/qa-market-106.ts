import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xfff0d7,0x9ca99e,1.42));const light=new THREE.DirectionalLight(0xfff0d7,1.75);light.position.set(-5,12,8);scene.add(light);
const loc=createLocation('market');scene.add(loc.root);const camera=new THREE.PerspectiveCamera(42,520/360,.1,110);
const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
let t=0;loc.root.userData.marketMinute=720;
for(let i=0;i<180;i++){loc.animate?.(t+=.05);if(loc.root.userData.marketVisitorQA?.every((p:any)=>p.ready))break;await new Promise(r=>setTimeout(r,50));}
loc.animate?.(t+=.1);
const before=structuredClone(loc.root.userData.marketVisitorQA);if(!before?.every((p:any)=>p.ready&&p.visible))throw Error('Missing market NPC '+JSON.stringify(before));
await shot('01 / complete market',[0,.8,-1.5],[11,22,22]);
await shot('02 / produce and bakery',[-4,.9,-3.3],[-.5,6.2,3]);
await shot('03 / staffed and self checkout',[2,.9,1.8],[5.3,4.8,8.5]);
for(let i=0;i<220;i++)loc.animate?.(t+=.05);
const after=structuredClone(loc.root.userData.marketVisitorQA);if(!after.slice(1).some((p:any,i:number)=>Math.hypot(p.position.x-before[i+1].position.x,p.position.z-before[i+1].position.z)>1))throw Error('Visitors did not walk');
await shot('04 / shoppers and aisles',[0,.8,-2],[6,9,10]);
document.body.dataset.contact=JSON.stringify({before,after});document.body.dataset.ready='true';