import '../src/style.css';
import '../src/mobile-polish.css';
import '../src/mobile-ux-020.css';
import '../src/district-minimal-021.css';
import '../src/simourhome-059.css';
import '../src/mobile-refinement-062.css';
import '../src/mobile-ui-readability.css';
import {createLocationUI} from '../src/locationUI';
import {createPhone} from '../src/phoneUI';
import {initialState} from '../src/shared/protocol';
import {initialHealth,completeClinicService,completeVetService} from '../src/shared/health';
import {stationById,type WorldCommand} from '../src/shared/locations';
import type {World} from '../src/game/World';
let state=initialState();state.money=100000;state.health=initialHealth();state.world.places.vlad='clinic';
const panel=document.querySelector<HTMLElement>('#location-panel')!,map=document.querySelector<HTMLElement>('#map-panel')!,phoneRoot=document.querySelector<HTMLElement>('#phone')!;
const sent:WorldCommand[]=[];
const world={closeStorage(){},previewSalonResult(){}} as unknown as World;
const ui=createLocationUI(panel,map,()=>world,c=>{sent.push(c);return true;},()=>{},()=>{},()=>{},()=>false,()=>{});
const noop=()=>{},yes=()=>true;
const phone=createPhone(phoneRoot,document.querySelector<HTMLElement>('#delivery')!,document.querySelector<HTMLElement>('#jobs')!,()=>({state,role:'vlad',online:['vlad','alina'],time:{multiplier:1,shiftVotes:[],sleepers:{}},clock:state.clock}),noop,noop,noop,yes,yes,yes,yes,yes,yes,{suggest:noop,moment:noop,offer:noop,pending:()=>false,current:()=>undefined},noop,yes,{} as never);
const click=(root:ParentNode,label:string)=>{const b=[...root.querySelectorAll('button')].find(b=>b.textContent?.includes(label)&&!b.disabled);if(!b)throw Error('Missing '+label);b.click();};
const checkSize=(root:ParentNode)=>{if(!Array.from(root.querySelectorAll('button,input,select')).filter(e=>e.getBoundingClientRect().height>0).every(e=>e.getBoundingClientRect().right<=innerWidth+.5&&e.getBoundingClientRect().left>=-.5))throw Error('Horizontal overflow');};
ui.refresh(state,'vlad');ui.visit(stationById('clinic','clinic-doctor')!);checkSize(panel);
Object.assign(window,{healthQA:{
 confirm(){click(panel,'Выбрать услугу');if(sent.length)throw Error('Premature command');checkSize(document.querySelector('dialog')!);},
 stale(){state={...state,money:99000};ui.refresh(state,'vlad');click(document.querySelector('dialog')!,'Подтвердить');if(sent.length||!document.querySelector('dialog')?.textContent?.includes('Условия изменились'))throw Error('Stale confirmation');click(document.querySelector('dialog')!,'Отмена');},
 pay(){click(panel,'Выбрать услугу');click(document.querySelector('dialog')!,'Подтвердить');if(sent.length!==1||sent[0].type!=='local_activity'||sent[0].action!=='clinicCheckup')throw Error('Wrong command');},
 pharmacy(){ui.visit(stationById('clinic','clinic-pharmacy')!);if(panel.textContent?.includes('0 ₽ · 8 сек.'))throw Error('False free medicine');checkSize(panel);},
 vet(){state.world.places.vlad='work-clinic';state.world.vetVisit={owner:'vlad',pet:'simba'};ui.refresh(state,'vlad');ui.visit(stationById('work-clinic','service')!);checkSize(panel);},
 phone(){panel.hidden=true;completeClinicService(state,'vlad','clinicCheckup');completeVetService(state,'simba','vetCheckup');completeVetService(state,'simba','vetVaccination');phone.open('health');checkSize(phoneRoot);},
 simba(){click(phoneRoot,'Симба');if(!phoneRoot.textContent?.includes('Ветпаспорт'))throw Error('Missing passport');checkSize(phoneRoot);const d=phoneRoot.querySelector<HTMLDetailsElement>('details[data-health-history]')!;d.open=true;state.clock.minute+=60;phone.refresh(true);if(!phoneRoot.querySelector<HTMLDetailsElement>('details[data-health-history]')?.open)throw Error('History collapsed');}
}});
document.body.dataset.ready='true';
