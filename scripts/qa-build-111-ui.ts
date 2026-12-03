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
let target={x:item.x,z:item.z,rotation:item.rotation},pan=false,top=true,zoom=0,browsing=false,focused="",commands:FurnishingCommand[]=[];
const ui=createFurnishingUI(root,controls,{read:()=>state,minute:()=>0,send:c=>{commands.push(c);if(c.type==='furniture_set_order'||c.type==='furniture_set_unbox'){const r=applyFurnishing(state,'vlad',c,0);if(!r.ok)throw Error(r.reason);state=r.state;}return true;},start:(it,r)=>{if('x'in it){target={x:it.x,z:it.z,rotation:r};ui.setTarget(it.x,it.z,true);}},rotate:r=>{target.rotation=r;ui.setTarget(target.x,target.z,true);},movePreview:(x,z,r)=>{target={x,z,rotation:r};},preview:()=>{},cancel:()=>{},message:()=>{},useBed:()=>{},useFurniture:()=>{},cameraMode:p=>{pan=p;},cameraView:t=>{top=t;},zoom:d=>{zoom+=d;},browse:on=>{browsing=on;},focusRoom:id=>{focused=id;},focusItem:()=>{}});
const click=(s:string)=>controls.querySelector<HTMLButtonElement>(s)!.click();
const assert=(v:unknown,msg:string)=>{if(!v)throw Error(msg);};
const begin=()=>ui.reposition(1);
begin();assert(!controls.hidden&&controls.dataset.valid==='true','original valid');assert(target.x===item.x&&target.z===item.z,'original exact');const save=controls.querySelector<HTMLButtonElement>('[data-place-apply]')!,box=save.closest('.furnish-placebox')!.getBoundingClientRect();assert(save.getBoundingClientRect().bottom<=box.bottom+.5,'save visible');
Object.assign(window,{buildQA:{
 tools(){click('[data-build-pan]');assert(pan,'pan');click('[data-build-move]');assert(!pan,'move');click('[data-build-view]');assert(!top,'3d');click('[data-build-view]');assert(top,'top');click('[data-build-zoom-in]');assert(zoom===1,'zoom');click('[data-build-snap]');const x=target.x;click('[data-nudge="0,1"]');assert(Math.abs(target.z-item.z-.1)<.001&&target.x===x,'precise nudge');click('[data-build-reset]');assert(target.x===item.x&&target.z===item.z,'reset');},
 invalid(){ui.setTarget(30,30);assert(controls.querySelector<HTMLButtonElement>('[data-place-apply]')!.disabled,'invalid');click('[data-place-apply]');assert(commands.length===0,'no invalid command');},
 cancel(){click('[data-place-cancel]');assert(controls.hidden&&commands.length===0&&state.furnishing.placed[0].x===item.x,'cancel');begin();},
 submit(){const p=ui.setTarget(item.x,item.z+.1,true)!;assert(controls.dataset.valid==='true','valid target');click('[data-place-apply]');assert(commands.length===1&&commands[0].type==='furniture_move','move command');const r=applyFurnishing(state,'vlad',commands[0],0);if(!r.ok)throw Error(r.reason);state=r.state;ui.acknowledge(state);assert(controls.hidden&&state.furnishing.placed[0].z===p.z,'ack');},
 undoPreview(){const b=root.querySelector<HTMLButtonElement>('.build111-undo button');assert(b,'undo offered');b!.click();assert(!controls.hidden&&target.x===item.x&&target.z===item.z,'undo preview');},
 undoSave(){click('[data-place-apply]');assert(commands.length===2&&commands[1].type==='furniture_move','undo command');const r=applyFurnishing(state,'vlad',commands[1],0);if(!r.ok)throw Error(r.reason);state=r.state;ui.acknowledge(state);assert(controls.hidden&&state.furnishing.placed[0].z===item.z&&!root.querySelector('.build111-undo'),'undo ack');} ,
 roomList(){const s=root.querySelector<HTMLSelectElement>('[aria-label="Фильтр по комнате"]')!;s.value='wingNorth';s.dispatchEvent(new Event('change'));assert(root.querySelectorAll('.furnish-line').length===1,'room filter');const search=root.querySelector<HTMLInputElement>('[aria-label="Поиск установленной мебели"]')!;search.value='not found';search.dispatchEvent(new Event('input'));assert(!root.querySelector('.furnish-line'),'search no match');const again=root.querySelector<HTMLInputElement>('[aria-label="Поиск установленной мебели"]')!;again.value='';again.dispatchEvent(new Event('input'));assert(root.querySelectorAll('.furnish-line').length===1,'search clear');},
 browse(){root.querySelector<HTMLButtonElement>('.build111-list-tools button')!.click();assert(browsing&&ui.isBrowsing()&&root.hidden&&!controls.hidden&&focused==='wingNorth','browse');const s=controls.querySelector<HTMLSelectElement>('[data-pick-room]')!;s.value='office';s.dispatchEvent(new Event('change'));assert(focused==='office','room focus');},
 picked(){ui.pickForBuild(1);assert(!browsing&&!ui.isBrowsing()&&ui.isPlacing()&&target.x===item.x,'direct pick');click('[data-place-cancel]');assert(commands.length===2,'no charge or move');},
 setsCatalog(){root.querySelector<HTMLButtonElement>('[data-tab="sets"]')!.click();assert(root.querySelectorAll('.furnish-set-card').length===5,'five curated sets');assert(root.textContent!.includes('Верделл и Симба'),'separate pet set');const f=root.querySelector<HTMLSelectElement>('[aria-label="Отделка комплекта"]')!;f.value='sage';f.dispatchEvent(new Event('change'));assert(root.querySelectorAll('.furnish-set-card').length===5,'finish rerender');},
 setOrder(){const card=root.querySelector<HTMLElement>('.furnish-set-card')!;card.querySelector<HTMLButtonElement>('.furnish-card-actions button')!.click();const order=commands.at(-1)!;assert(order.type==='furniture_set_order'&&order.setId==='living-room'&&order.finish==='sage'&&order.shipping==='regular','bundle checkout');assert(state.furnishing.orders.length===4&&state.money<100000,'atomic purchase');ui.open('delivery');assert(root.querySelectorAll('.furnish-delivery-set').length===1,'one grouped delivery');},
 setDelivery(){state.furnishing.orders.forEach(order=>order.readyAt=0);ui.refresh();const card=root.querySelector<HTMLElement>('.furnish-delivery-set')!;assert(card.textContent!.includes('Тихий вечер'),'bundle name');card.querySelector<HTMLButtonElement>('button')!.click();assert(state.furnishing.orders.length===0&&state.furnishing.stored.length===4,'unpack whole set');ui.refresh();assert(!root.querySelector('.furnish-delivery-set'),'delivery cleared');}
}});
document.body.dataset.ready='true';
