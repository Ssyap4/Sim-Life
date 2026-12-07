import '../src/style.css';
import '../src/mobile-polish.css';
import '../src/mobile-ux-020.css';
import '../src/district-minimal-021.css';
import '../src/simourhome-059.css';
import '../src/mobile-refinement-062.css';
import '../src/mobile-ui-readability.css';
import {createLocationUI} from '../src/locationUI';
import {initialState} from '../src/shared/protocol';
import {stationById,approachFor,type PlaceId,type WorldCommand} from '../src/shared/locations';
import {applyWorld} from '../server/locations';
import {currentWardrobePieces,outfitPrice,contextualLook} from '../src/shared/previewWardrobe';
import type {World} from '../src/game/World';
let state=initialState();state.money=100000;
const panel=document.querySelector<HTMLElement>('#location-panel')!,map=document.querySelector<HTMLElement>('#map-panel')!;
let preview:string|undefined;
const world={closeStorage(){},previewSalonResult(){},fittingCamera(_role:unknown,_angle:number,look?:string){preview=look;}} as unknown as World;
let commands:WorldCommand[]=[];
let deferPurchase=false,deferred:WorldCommand|undefined;
const ui=createLocationUI(panel,map,()=>world,c=>{if(c.type==='close_storage'||c.type==='approach')return true;if(c.type==='clothing_buy'&&deferPurchase){deferred=c;return true;}const r=applyWorld(state,'vlad',c);if(!r.ok)throw Error(r.reason);commands.push(c);state=r.state;queueMicrotask(()=>ui.refresh(state,'vlad'));return true;},()=>{},()=>{},()=>{},()=>false,()=>{});
const visit=(place:PlaceId,id:string)=>{state=structuredClone(state);state.world.places.vlad=place;const station=stationById(place,id)!;Object.assign(state.characters.vlad,approachFor(station,'vlad'));ui.refresh(state,'vlad');ui.visit(station);};
const click=(s:string)=>{const b=[...panel.querySelectorAll('button')].find(x=>x.textContent===s&&!x.disabled);if(!b)throw Error('Missing button '+s);b.click();};
const check=(v:unknown,m:string)=>{if(!v)throw Error(m);};
const rowClick=(s:string)=>{const row=[...panel.querySelectorAll('.wardrobe-112-item')].find(x=>x.textContent?.includes(s));const b=row?.querySelector('button');if(!b||b.disabled)throw Error('Missing item '+s);b.click();};
const tick=()=>new Promise(r=>setTimeout(r,0));
const size=()=>check([...panel.querySelectorAll('button,input,select')].every(e=>{const r=e.getBoundingClientRect();return !r.width||r.left>=-.5&&r.right<=innerWidth+.5;}),'Horizontal overflow');
visit('clothing','clothes-vlad');
Object.assign(window,{wardrobeQA:{
 shelf(){size();click('Спорт');rowClick('Синяя олимпийка');check(state.money===100000,'Premature charge');size();},
 fitting(){visit('clothing','clothes-fitting');click('Спорт');click('›');size();},
 cash(){visit('clothing','clothes-cash');size();},
 async buy(){const b=[...panel.querySelectorAll('button')].find(b=>b.textContent?.startsWith('Купить '));check(b,'Missing purchase');b!.click();await tick();check(state.money===100000-outfitPrice('trackNavy'),'Incorrect debit');check(state.world.wardrobe?.vlad.owned.includes('trackNavy'),'Not owned');},
 async wardrobe(){visit('home','wardrobe-vlad');click('Верх');rowClick('Синяя олимпийка');await tick();check(currentWardrobePieces(state,'vlad').upper==='vlad-trackNavy-upper','Equip failed');check(currentWardrobePieces(state,'vlad').lower==='vlad-signature-lower','Other slot modified');size();},
 search(){const field=panel.querySelector<HTMLInputElement>('.wardrobe-112-search')!;field.focus();field.value='Си';field.dispatchEvent(new Event('input',{bubbles:true}));const n=panel.querySelector<HTMLInputElement>('.wardrobe-112-search')!;check(document.activeElement===n&&n.value==='Си','Search focus');const next=structuredClone(state);next.clock.minute++;state=next;ui.refresh(state,'vlad');check(document.activeElement===n,'Snapshot interrupted search');},
 async saved(){click('Мои образы');const field=panel.querySelector<HTMLInputElement>('.wardrobe-112-name')!;field.focus();field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));const b=[...panel.querySelectorAll('button')].find(b=>b.textContent==='Сохранить')!;check(b.disabled,'Empty save enabled');field.value='Тест';field.dispatchEvent(new Event('input',{bubbles:true}));check(!b.disabled,'Save remained disabled');ui.refresh(structuredClone(state),'vlad');check(document.activeElement===field,'Name lost focus');b.click();await tick();check(state.world.wardrobe?.vlad.saved?.[0]?.name==='Тест','Save failed');size();},
 async auto(){click('Авто');const sel=[...panel.querySelectorAll('select')].find(s=>s.getAttribute('aria-label')==='Спортзал')!;sel.value='trackNavy';sel.dispatchEvent(new Event('change',{bubbles:true}));await tick();click('Включить автопереодевание');await tick();check(state.world.wardrobe?.vlad.auto,'Auto failed');const next=structuredClone(state);next.world.places.vlad='fitness';check(contextualLook(next,'vlad')==='trackNavy','Context failed');size();},
 async checkout126(){
  visit('clothing','clothes-vlad');click('Все');rowClick('Графитовое худи');
  visit('clothing','clothes-cash');const before=state.money;deferPurchase=true;
  const buy=()=>[...panel.querySelectorAll('button')].find(b=>b.textContent?.startsWith('Купить Графитовое'))!;
  buy().click();check(buy().disabled&&state.money===before&&!!deferred,'Pending purchase not locked');
  ui.reject();check(!buy().disabled&&state.money===before,'Rejected purchase disappeared');
  buy().click();const command=deferred!;deferPurchase=false;deferred=undefined;
  const result=applyWorld(state,'vlad',command);if(!result.ok)throw Error(result.reason);
  state=result.state;ui.refresh(state,'vlad');await tick();
  check(!buy()&&state.money===before-outfitPrice('urbanGraphite'),'Confirmed purchase failed');
 },
 direct126(){
  visit('clothing','clothes-fitting');const before=state.money;
  const sel=panel.querySelector<HTMLSelectElement>('.wardrobe-126-look-select')!;
  check(sel.options.length>=21,'New outfits unavailable');sel.value='urbanGraphite';sel.dispatchEvent(new Event('change',{bubbles:true}));
  check(preview==='urbanGraphite','Direct preview failed');
  const field=panel.querySelector<HTMLInputElement>('.wardrobe-112-search')!;
  field.focus();field.value='карго графитовое';field.setSelectionRange(5,5);field.dispatchEvent(new Event('input',{bubbles:true}));
  const next=panel.querySelector<HTMLInputElement>('.wardrobe-112-search')!;
  check(document.activeElement===next&&next.selectionStart===5,'Caret lost');
  check(panel.querySelector<HTMLSelectElement>('.wardrobe-126-look-select')?.value==='urbanGraphite','Multiword search failed');
  next.value='нет такого комплекта';next.dispatchEvent(new Event('input',{bubbles:true}));
  check(!panel.querySelector('.wardrobe-126-look-select'),'Empty search not shown');
  const empty=panel.querySelector<HTMLInputElement>('.wardrobe-112-search')!;
  empty.value='';empty.dispatchEvent(new Event('input',{bubbles:true}));
  const back=panel.querySelector<HTMLSelectElement>('.wardrobe-126-look-select')!;
  back.value='urbanGraphite';back.dispatchEvent(new Event('change',{bubbles:true}));
  check(state.money===before,'Preview charged money');
  size();
 },
 size
}});
document.body.dataset.ready='true';