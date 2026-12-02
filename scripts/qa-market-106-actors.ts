import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {loadResidents} from '../src/game/BlenderCharacter';
import {Actor} from '../src/game/Actor';
import {stationById,approachFor} from '../src/shared/locations';
import {marketBasket,marketPackage,marketReachTarget} from '../src/game/MarketProps106';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xfff0d7,0x9ca99e,1.42));const light=new THREE.DirectionalLight(0xfff0d7,1.75);light.position.set(-5,12,8);scene.add(light);
const loc=createLocation('market');scene.add(loc.root);const camera=new THREE.PerspectiveCamera(42,520/360,.1,110);
const people=await loadResidents();if(!people.vlad||!people.alina)throw Error('Missing resident');
const actors={vlad:new Actor('vlad',[0,0],people.vlad),alina:new Actor('alina',[0,0],people.alina)};for(const a of Object.values(actors))scene.add(a.root);
const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
let t=0;loc.root.userData.marketMinute=720;
for(let i=0;i<180;i++){loc.animate?.(t+=.05);if(loc.root.userData.marketVisitorQA?.every((p:any)=>p.ready))break;await new Promise(r=>setTimeout(r,50));}
let paid=false,queued=false,guests=loc.root.userData.marketVisitorQA;
for(let i=0;i<1800;i++){loc.animate?.(t+=.05);guests=loc.root.userData.marketVisitorQA;if(guests?.some((p:any)=>p.stop===2&&p.arrived))queued=true;if(guests?.some((p:any)=>p.stop===3&&p.arrived)){paid=true;break;}}
if(!paid||!queued)throw Error('NPC never reached checkout: '+JSON.stringify(guests));
for(const a of Object.values(actors))a.root.visible=false;
await shot('01 / checkout shoppers',[2,.9,2.1],[5,4.4,8]);
const basket=marketBasket(),product=marketPackage();scene.add(basket.root,product);basket.setCount(3);
const grip=new THREE.Vector3(),aim=new THREE.Vector3();
for(const [role,id,kind] of [['alina','produce','pick'],['vlad','self-checkout','pay']] as const){
 const a=actors[role],s=stationById('market',id)!,pos=approachFor(s,role);
 a.root.visible=true;a.root.position.set(pos.x,0,pos.z);a.root.rotation.y=Math.PI;a.setPose('idle');a.playDomesticActivity('reach',new THREE.Vector3(s.center.x,1.05,s.center.z+s.depth/2+.03));
 for(let i=0;i<=100;i++){
  const elapsed=i/60;a.snowPalm(0,grip);grip.y-=.14;marketReachTarget(s,a.root.position,grip,kind,elapsed,aim);a.updateMarketReach(aim);a.update(1/60);
  a.snowPalm(0,basket.root.position);basket.root.rotation.y=a.root.rotation.y+Math.PI/2;a.snowPalm(1,product.position);product.rotation.y=a.root.rotation.y;product.visible=kind==='pick'?elapsed>.40&&elapsed<1.48:elapsed>.15&&elapsed<1.42;basket.root.visible=kind==='pick';
  if(i===44||i===78)await shot(role+' / '+kind+' '+elapsed.toFixed(2),[pos.x,.98,pos.z-.26],[pos.x+2.7,2.45,pos.z+1.6]);
 }
 a.finishActivity();a.root.visible=false;
}
document.body.dataset.contact=JSON.stringify({paid,queued,guests});document.body.dataset.ready='true';