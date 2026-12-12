import '../src/style.css';
import '../src/mobile-polish.css';
import '../src/mobile-ux-020.css';
import '../src/district-minimal-021.css';
import '../src/simourhome-059.css';
import '../src/mobile-refinement-062.css';
import '../src/mobile-ui-readability.css';
import {createLocationUI} from '../src/locationUI';
import {initialState} from '../src/shared/protocol';
import {initialElectronics,ELECTRONICS} from '../src/shared/electronics';
import {addLedger} from '../src/shared/economy';
import {stationById,type WorldCommand} from '../src/shared/locations';
import type {World} from '../src/game/World';
import type {ImpulseDemoSelection} from '../src/game/ImpulseDemo107';
const state=initialState();state.money=100000;state.world.places.vlad='electronics';state.world.electronics=initialElectronics();
const panel=document.querySelector<HTMLElement>('#location-panel')!,map=document.querySelector<HTMLElement>('#map-panel')!;
const sent:WorldCommand[]=[];let demo:ImpulseDemoSelection|undefined,receipts=0;
const world={closeStorage(){},previewSalonResult(){},previewImpulse(v?:ImpulseDemoSelection){demo=v;return true;},impulseReceipt(){receipts++;},setCart(){},setMarketBasketSelected(){},setMarketTrolley(){}} as unknown as World;
const ui=createLocationUI(panel,map,()=>world,c=>{sent.push(c);return true;},()=>{},()=>{},()=>{},()=>false,()=>{});
ui.refresh(state,'vlad');ui.visit(stationById('electronics','tech-tv')!);
const btn=(root:ParentNode,label:string)=>Array.from(root.querySelectorAll('button')).find(b=>b.textContent===label)!;
const first=()=>panel.querySelector<HTMLElement>('.impulse-product')!;
if(panel.querySelectorAll('.impulse-product').length!==3)throw Error('Expected three product cards');
btn(first(),'Показать демо').click();
if(demo?.id!=='tvHD'||demo.mode!=='sample')throw Error('Demo selection');
btn(first(),'Другой демо-экран').click();
if(String(demo?.mode)!=='test')throw Error('Demo mode');
btn(first(),'Выбрать').click();
const checkSize=()=>Array.from(panel.querySelectorAll('button')).filter(e=>e.getBoundingClientRect().height>0).every(e=>e.getBoundingClientRect().right<=innerWidth+.5&&e.getBoundingClientRect().left>=-.5);
if(!checkSize())throw Error('Controls overflow');
Object.assign(window,{impulseQA:{
 checkout(){btn(panel,'К кассе').click();if(!panel.hidden||demo!==undefined||sent.at(-1)?.type!=='approach')throw Error('Navigation or cleanup');ui.visit(stationById('electronics','tech-cash')!);if(!checkSize())throw Error('Checkout overflow');},
 pay(){const b=Array.from(panel.querySelectorAll('button')).find(b=>b.textContent?.startsWith('Купить и заменить'))!;b.click();const pending=Array.from(panel.querySelectorAll('button')).find(b=>b.textContent?.startsWith('Купить и заменить'))!;if(!pending.disabled)throw Error('Repeated purchase enabled');pending.click();if(sent.filter(c=>c.type==='electronics_buy').length!==1||receipts!==0)throw Error('Premature or duplicate pay');const next=structuredClone(state);next.money-=ELECTRONICS.tvHD.price;next.world.electronics!.tv='tvHD';addLedger(next,'vlad','expense','electronics',ELECTRONICS.tvHD.price,ELECTRONICS.tvHD.name);ui.refresh(next,'vlad');if(receipts!==1||!panel.textContent?.includes('Оплачено · Lumen 43'))throw Error('Confirmed receipt missing');ui.refresh(next,'vlad');if(receipts!==1)throw Error('Repeated receipt');},
}});
document.body.dataset.ready='true';