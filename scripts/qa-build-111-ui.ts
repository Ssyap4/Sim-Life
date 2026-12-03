import '../src/style.css';
import '../src/furnishing.css';
import '../src/mobile-polish.css';
import '../src/mobile-ui-readability.css';
import {createFurnishingUI} from '../src/furnishingUI';
import {initialState} from '../src/shared/protocol';
import {suggestFurnitureSnap,checkFurniturePlacement} from '../src/shared/furnishingPlacement';
import {applyFurnishing} from '../server/furnishing';
import type {FurnishingCommand,Rotation} from '../src/shared/furniture';
let state=initialState();state.money=100000;
const item=suggestFurnitureSnap({id:1,sku:'wardrobe-tall',finish:'sage',x:14.99,z:-7.15,rotation:0});
if(!checkFurniturePlacement(state,item).valid)throw Error('fixture invalid');
state.furnishing.placed=[item];state.furnishing.nextId=2;
const root=document.querySelector<HTMLElement>('#furnishing-overlay')!,controls=document.querySelector<HTMLElement>('#furnishing-placement')!;
let target={x:item.x,z:item.z,rotation:item.rotation},pan=false,top=true,zoom=0,commands:FurnishingCommand[]=[];
const ui=createFurnishingUI(root,controls,{read:()=>state,minute:()=>0,send:c=>{commands.push(c);return true;},start:(it,r)=>{if('x'in it){target={x:it.x,z:it.z,rotation:r};ui.setTarget(it.x,it.z,true);}},rotate:r=>{target.rotation=r;ui.setTarget(target.x,target.z,true);},movePreview:(x,z,r)=>{target={x,z,rotation:r};},preview:()=>{},cancel:()=>{},message:()=>{},useBed:()=>{},useFurniture:()=>{},cameraMode:p=>{pan=p;},cameraView:t=>{top=t;},zoom:d=>{zoom+=d;}});
const click=(s:string)=>controls.querySelector<HTMLButtonElement>(s)!.click();
const assert=(v:unknown,msg:string)=>{if(!v)throw Error(msg);};
const begin=()=>ui.reposition(1);
begin();assert(!controls.hidden&&controls.dataset.valid==='true','original valid');assert(target.x===item.x&&target.z===item.z,'original exact');
Object.assign(window,{buildQA:{
 tools(){click('[data-build-pan]');assert(pan,'pan');click('[data-build-move]');assert(!pan,'move');click('[data-build-view]');assert(!top,'3d');click('[data-build-view]');assert(top,'top');click('[data-build-zoom-in]');assert(zoom===1,'zoom');click('[data-build-snap]');const x=target.x;click('[data-nudge="0,1"]');assert(Math.abs(target.z-item.z-.1)<.001&&target.x===x,'precise nudge');click('[data-build-reset]');assert(target.x===item.x&&target.z===item.z,'reset');},
 invalid(){ui.setTarget(30,30);assert(controls.querySelector<HTMLButtonElement>('[data-place-apply]')!.disabled,'invalid');click('[data-place-apply]');assert(commands.length===0,'no invalid command');},
 cancel(){click('[data-place-cancel]');assert(controls.hidden&&commands.length===0&&state.furnishing.placed[0].x===item.x,'cancel');begin();},
 submit(){const p=ui.setTarget(item.x,item.z+.1,true)!;assert(controls.dataset.valid==='true','valid target');click('[data-place-apply]');assert(commands.length===1&&commands[0].type==='furniture_move','move command');const r=applyFurnishing(state,'vlad',commands[0],0);if(!r.ok)throw Error(r.reason);state=r.state;ui.acknowledge(state);assert(controls.hidden&&state.furnishing.placed[0].z===p.z,'ack');},
 undoPreview(){const b=root.querySelector<HTMLButtonElement>('.build111-undo button');assert(b,'undo offered');b!.click();assert(!controls.hidden&&target.x===item.x&&target.z===item.z,'undo preview');},
 undoSave(){click('[data-place-apply]');assert(commands.length===2&&commands[1].type==='furniture_move','undo command');const r=applyFurnishing(state,'vlad',commands[1],0);if(!r.ok)throw Error(r.reason);state=r.state;ui.acknowledge(state);assert(controls.hidden&&state.furnishing.placed[0].z===item.z&&!root.querySelector('.build111-undo'),'undo ack');}
}});
document.body.dataset.ready='true';
