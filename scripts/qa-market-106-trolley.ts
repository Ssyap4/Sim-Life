import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {loadResidents} from '../src/game/BlenderCharacter';
import {Actor} from '../src/game/Actor';
import {stationById,approachFor,floorFor,placeObstacles} from '../src/shared/locations';
import {marketTrolley,marketTrolleyPosition,buildMarketGoods,marketPaymentProps,marketPaymentTarget,marketPaymentStage,marketPaymentHand} from '../src/game/MarketGoods106';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xfff0d7,0x9ca99e,1.42));const light=new THREE.DirectionalLight(0xfff0d7,1.75);light.position.set(-5,12,8);scene.add(light);
const loc=createLocation('market');scene.add(loc.root);const camera=new THREE.PerspectiveCamera(42,520/360,.1,110);
const people=await loadResidents();if(!people.vlad||!people.alina)throw Error('Missing resident');
const v=new Actor('vlad',[0,0],people.vlad),a=new Actor('alina',[0,0],people.alina);scene.add(v.root,a.root);
const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
const trolley=marketTrolley();trolley.setGoods(['fruit','bread','bottle','carton','fish','bag']);scene.add(trolley.root);
const grip=new THREE.Vector3(),aim=new THREE.Vector3();v.root.visible=false;
a.root.position.set(0,0,-4.3);a.root.rotation.y=0;a.setPose('idle');const rolling=marketTrolleyPosition(a.root.position,0,true,placeObstacles('market'),floorFor('market'))!;if(!rolling?.pushing)throw Error('No trolley route');
trolley.root.position.set(rolling.x,0,rolling.z);
for(let i=0;i<60;i++){a.update(1/60);for(const [hand,x] of [[0,-.17],[1,.17]] as const){trolley.root.localToWorld(grip.set(x,.96,-.33));a.snowLinkHand(hand,grip);}}
const errors=[0,1].map((hand)=>{trolley.root.localToWorld(grip.set(hand===0?-.17:.17,.96,-.33));return a.snowPalm(hand as 0|1,aim).distanceTo(grip);});
await shot('01 / trolley, products and grip',[0,.83,-3.95],[1.65,2.3,-4.75]);
const shelf=stationById('market','fish')!,pos=approachFor(shelf,'alina');a.root.position.set(pos.x,0,pos.z);a.root.rotation.y=Math.PI;a.setPose('idle');const parked=marketTrolleyPosition(pos,Math.PI,false,placeObstacles('market'),floorFor('market'));if(!parked)throw Error('No parking');trolley.root.position.set(parked.x,0,parked.z);trolley.root.rotation.y=Math.PI;
for(let i=0;i<20;i++)a.update(1/60);
await shot('02 / fish display and parked trolley',[pos.x,.85,pos.z-.2],[pos.x+2.6,2.6,pos.z+1.6]);
a.root.visible=false;trolley.root.visible=false;v.root.visible=true;
const s=stationById('market','self-checkout')!,p=approachFor(s,'vlad');v.root.position.set(p.x,0,p.z);v.root.rotation.y=Math.PI;v.setPose('idle');v.playDomesticActivity('reach',new THREE.Vector3(s.center.x,1.05,s.center.z+.35));
const goods=buildMarketGoods('carton'),props=marketPaymentProps();scene.add(goods,...Object.values(props));
for(let i=0;i<=180;i++){
 const t=i/60,stage=marketPaymentStage(t),hand=marketPaymentHand(s,t);marketPaymentTarget(s,v.root.position,t,aim);v.updateMarketReach(hand===1?aim:grip.set(v.root.position.x-.21,.84,v.root.position.z-.08));v.update(1/60);v.snowLinkHand(hand,aim);
 v.snowPalm(hand,goods.position);goods.rotation.y=v.root.rotation.y;goods.visible=t>.15&&t<1.72;
 props.card.visible=stage==='card';props.receipt.visible=stage==='receipt';props.bag.visible=t>.95;for(const prop of [props.card,props.receipt]){v.snowPalm(hand,prop.position);prop.rotation.set(.15,v.root.rotation.y,0);}
 props.bag.position.set(s.center.x+.27,1.02,s.center.z+.32);
 if([48,103,140,166].includes(i))await shot('03 / '+stage,[p.x,.98,p.z-.30],[p.x+2.5,2.5,p.z+1.6]);
}
document.body.dataset.contact=JSON.stringify({errors,parked,rolling});document.body.dataset.ready='true';