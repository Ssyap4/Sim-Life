import * as THREE from 'three';
import {createLocation} from '../src/game/LocationScene';
import {loadResidents} from '../src/game/BlenderCharacter';
import {Actor} from '../src/game/Actor';
import {ceramicPlate,selectIndoorDish} from '../src/game/MealArt';
import {isCafeWine,type CafeOrder,type CafeItem} from '../src/shared/locations';
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setSize(520,360);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xe4e8df);
scene.add(new THREE.HemisphereLight(0xffe6c6,0xaf8e70,1.33));const light=new THREE.DirectionalLight(0xffd4a3,1.48);light.position.set(-5,12,8);scene.add(light);
const loc=createLocation('cafe');scene.add(loc.root);const camera=new THREE.PerspectiveCamera(42,520/360,.1,100);
const people=await loadResidents();if(!people.vlad||!people.alina)throw Error('Missing resident');
const actors={vlad:new Actor('vlad',[6.65,2.16],people.vlad),alina:new Actor('alina',[7.45,2.16],people.alina)};
for(const role of ['vlad','alina'] as const){const a=actors[role];scene.add(a.root);a.setFurniturePose('sit',new THREE.Vector3(role==='vlad'?6.65:7.45,role==='vlad'?-.24:-.19,2.16),Math.PI);}
const frames=document.querySelector('#frames')!;
const shot=async(name:string,target:number[],eye:number[])=>{camera.position.set(...eye as [number,number,number]);camera.lookAt(...target as [number,number,number]);renderer.render(scene,camera);const tile=document.createElement('div');tile.className='tile';const img=new Image();img.src=renderer.domElement.toDataURL();tile.append(img);const label=document.createElement('small');label.textContent=name;tile.append(label);frames.append(tile);await img.decode();};
const orders:Partial<Record<'vlad'|'alina',CafeOrder>>={vlad:{item:'cafeSalmon',table:'cafe-date',readyAt:728,pickedUp:false},alina:{item:'cafeWhiteDry',table:'cafe-date',readyAt:728,pickedUp:false}};
loc.root.userData.cafeOrders=orders;loc.root.userData.cafeMinute=720;loc.root.userData.cafeBlockedTables=['cafe-date'];loc.animate?.(0);
for(let i=0;i<120&&(!loc.root.userData.cafeWaiterQA?.ready||loc.root.userData.cafeVisitorQA?.visible!==2);i++){await new Promise(r=>setTimeout(r,50));loc.animate?.(0);}
if(!loc.root.userData.cafeWaiterQA?.ready)throw Error('Waiter failed to load');
if(loc.root.userData.cafeVisitorQA?.visible!==2)throw Error('Visitor asset failed');
await shot('00 · visitors at ordinary table',[2.93,1,.6],[5,2.7,-2.6]);
await shot('01 · expanded hall',[2,.8,0],[11,14,20]);
await shot('02 · date sofa and window',[7,1,1.3],[10.5,4.2,6]);
const delivered=new Map();
let last=0;
for(const t of [2,6,12,16,19,25,32,38]){
for(let i=0;i<Math.round((t-last)*60);i++){const time=last+(i+1)/60;loc.root.userData.cafeMinute=720+time*.5;loc.animate?.(time);for(const a of Object.values(actors))a.update(1/60);}
last=t;for(const [role,o] of Object.entries(orders)){if(!delivered.has(role)&&loc.root.userData.cafeTableReady(role,o,720+t*.5)){const g=new THREE.Group();g.position.set(role==='vlad'?6.65:7.45,1.01,1.55);if(!isCafeWine(o.item))g.add(ceramicPlate());const dish=new THREE.Group();dish.position.y=isCafeWine(o.item)?0:.035;selectIndoorDish(dish,o.item);g.add(dish);scene.add(g);delivered.set(role,g);}}const s=loc.root.userData.cafeWaiterQA;const p=s.position;
await shot('Waiter · '+t+'s · '+s.phase+' · '+(s.role??'-')+' · '+s.contact.toFixed(3),[p.x,1,p.z],[p.x+2.7,2.7,p.z+3.1]);
}
const plates=new THREE.Group();scene.add(plates);
for(const [i,item] of ['cafeRedSemi','cafeWhiteDry','cafeMocha','cafeFlatWhite'] .entries()){const g=new THREE.Group();g.position.set(6.6+i%2*.8,1.01,1.28-Math.floor(i/2)*.27);g.add(ceramicPlate());const dish=new THREE.Group();dish.position.y=.045;selectIndoorDish(dish,item as CafeItem);g.add(dish);plates.add(g);}
for(const g of delivered.values())g.visible=false;
await shot('03 · table beverage models',[7.05,1,1.5],[8.1,2.5,3.8]);
plates.visible=false;actors.vlad.playResortDrink(0x9d354b,false,'redWine');actors.alina.playResortDrink(0x805034,true);
for(let i=0;i<420;i++){for(const a of Object.values(actors))a.update(1/60);if([119,179,239].includes(i))await shot('Drink · '+(i/60).toFixed(1)+'s',[7.05,1.1,2.0],[8.5,2.5,-.4]);}
for(const a of Object.values(actors))a.finishActivity();
loc.root.userData.cafeOrders={};loc.root.userData.cafeGuests={};let visual=38;
const captured=new Set<string>();
async function runUntil(seconds:number){for(let i=0;i<Math.round(seconds*60);i++){visual+=1/60;loc.root.userData.cafeMinute=720+visual*.5;loc.animate?.(visual);const q=loc.root.userData.cafeWaiterQA;if(['greeting','takingOrder','clearing'].includes(q.phase)&&!captured.has(q.phase)&&(q.phase!=='clearing'||q.dirty)){captured.add(q.phase);const p=q.position;await shot('Service · '+q.phase,[p.x,1,p.z],[p.x+2.3,2.55,p.z+2.7]);}}}
await runUntil(32);
loc.root.userData.cafeGuests={vlad:'cafe-date'};
await runUntil(19);
loc.root.userData.cafeOrders={vlad:{item:'cafeMocha',table:'cafe-date',readyAt:Math.round(720+visual*.5)+25,pickedUp:false}};
await runUntil(20);
if(captured.size!==3)throw Error('Missing service phases '+[...captured]);
await shot('Bar · wine bottles and glasses',[1.7,1.8,-4.5],[3.3,3.0,-.8]);
// Real resident rigs, food meshes and recipe-specific eating choreography.
const samples=new THREE.Group();scene.add(samples);
for(const [role,id] of [['vlad','cafePumpkinSoup'],['alina','cafeBruschetta']] as const){
 const g=new THREE.Group(),x=role==='vlad'?6.65:7.45;g.position.set(x,1.01,1.55);g.add(ceramicPlate());const dish=new THREE.Group();dish.position.y=.035;selectIndoorDish(dish,id);g.add(dish);samples.add(g);actors[role].playActivity('eat',new THREE.Vector3(x,1.09,1.55),id);
}
for(let i=0;i<420;i++){for(const actor of Object.values(actors))actor.update(1/60);if([119,179,239,359].includes(i))await shot('Soup / bruschetta · '+(i/60).toFixed(1)+'s',[7.05,1.1,2.0],[8.5,2.5,-.4]);}
document.body.dataset.ready='true';console.log('CAFE_READY',JSON.stringify(loc.root.userData.cafeWaiterQA));
