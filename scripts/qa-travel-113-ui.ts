import '../src/style.css';
import '../src/mobile-polish.css';
import '../src/mobile-ux-020.css';
import '../src/district-minimal-021.css';
import '../src/travel-113.css';
import '../src/simourhome-059.css';
import '../src/mobile-refinement-062.css';
import '../src/mobile-ui-readability.css';
import '../src/premium-entry-icons.css';
import {createLocationUI} from '../src/locationUI';
import {initialState,type CharacterId} from '../src/shared/protocol';
import {stationById,approachFor,type PlaceId,type WorldCommand} from '../src/shared/locations';
import {applyWorld} from '../server/locations';
import {WALK_DESTINATIONS,carDestinations} from '../src/shared/travelMenu';
import type {World} from '../src/game/World';
let state=initialState(),role:CharacterId='vlad';state.money=100000;
const panel=document.querySelector<HTMLElement>('#location-panel')!,map=document.querySelector<HTMLElement>('#map-panel')!;
const sent:WorldCommand[]=[];
const world={closeStorage(){},previewSalonResult(){},setCart(){},setMarketBasketSelected(){},setMarketTrolley(){}} as unknown as World;
const ui=createLocationUI(panel,map,()=>world,c=>{sent.push(c);return true;},()=>{},()=>{},()=>{},()=>false,()=>{});
const check=(v:unknown,m:string)=>{if(!v)throw Error(m)};
const active=()=>map.hidden?panel:map;
const click=(selector:string)=>{const b=active().querySelector<HTMLButtonElement>(selector);if(!b||b.disabled)throw Error('Missing enabled '+selector);b.click();};
const count=(selector:string)=>active().querySelectorAll(selector).length;
const catalog=(ids:readonly PlaceId[])=>{const shown=[...active().querySelectorAll<HTMLElement>('.travel113-catalog [data-place]')].map(e=>e.dataset.place).sort();check(JSON.stringify(shown)===JSON.stringify([...ids].sort()),'Catalog mismatch '+shown.join(','));};
const size=()=>{const p=active();check(p.scrollWidth<=p.clientWidth+1,'Panel horizontal overflow '+p.scrollWidth+'/'+p.clientWidth);for(const b of p.querySelectorAll<HTMLButtonElement>('.travel113-tile,.travel113-filters button,.travel-mode-tabs button,.travel113-vehicles button')){const r=b.getBoundingClientRect();check(r.width>0&&(b.closest('.travel113-filters')||r.left>=-.5&&r.right<=innerWidth+.5)&&r.height>=43,'Button bounds '+b.textContent+' '+JSON.stringify(r.toJSON()));}};
function reset(nextRole:CharacterId='vlad'){ui.close();ui.closeMap();ui.cancelRoute();role=nextRole;state=initialState();state.money=100000;sent.length=0;ui.refresh(state,role);}
function visitCar(mini=false){const st=stationById('home',mini?'alina-car':'family-car')!;Object.assign(state.characters[role],approachFor(st,role));ui.refresh(state,role);ui.visit(st);}
function last(type:string,place?:string){const c=sent.findLast(c=>c.type===type);check(c&&(!place||'place'in c&&c.place===place),'Incorrect command '+JSON.stringify(c));return c;}
function assertNoTrip(){check(!sent.some(c=>c.type==='car_travel'||c.type.endsWith('_trip')),'Premature trip');}
reset();ui.openMap();
Object.assign(window,{travelQA:{
 walk(){catalog(WALK_DESTINATIONS);size();check(count('[data-place=fitness]')===0,'Remote route in walking list');},
 drive(){click('[data-map-mode=car]');catalog(carDestinations(state,role));size();},
 leisure(){click('[data-travel-filter=leisure]');check(count('[data-place=lake]')===1&&count('[data-place=market]')===0,'Filter failed');size();},
 lake(){click('[data-place=lake]');const c=last('approach','home');check(c&&'station'in c&&c.station==='family-car','Wrong car');assertNoTrip();visitCar();check(count('[data-lake-pass]')===3&&count('[data-lake-party]')===12,'Lake preselection failed');size();},
 car(){click('[data-car-page=destinations]');catalog(carDestinations(state,role));size();},
 fitness(){click('[data-place=fitness]');check(count('.travel113-trip-options button')===2,'Fitness choices');assertNoTrip();size();},
 mini(){reset('alina');ui.openMap();click('[data-map-mode=car]');check(count('[data-map-vehicle=alina-car][aria-pressed=true]')===1,'Mini default');catalog(carDestinations(state,role,true));check(count('[data-place=resort]')===0&&count('[data-place=venue]')===0,'Restricted Mini route');size();},
 family(){click('[data-map-vehicle=family-car]');catalog(carDestinations(state,role));check(count('[data-place=resort]')===1,'Family resort missing');size();},
 miniTrip(){click('[data-map-vehicle=alina-car]');click('[data-place=market]');const c=last('approach','home');check(c&&'station'in c&&c.station==='alina-car','Wrong Mini approach');assertNoTrip();visitCar(true);check(count('.travel113-trip-options button')===1,'Solo trip details missing');size();click('.travel113-trip-options button');const trip=last('car_travel','market');check(trip&&'car'in trip&&trip.car==='mini','Wrong Mini command');const r=applyWorld(state,role,trip!);check(r.ok,'Server rejected trip');if(!r.ok)throw Error(r.reason);check(r.state.money===100000,'Unexpected charge');state=r.state;ui.refresh(state,role);ui.openMap();check(count('[data-place=home]')===1&&count('.travel113-catalog')===0,'Return view missing');size();},
 returnHome(){click('[data-place=home]');const c=last('approach','market');check(c&&'station'in c&&c.station==='market-exit','Wrong return route');},
 busy(){reset('alina');state.world.miniDriver='alina';state.world.places.alina='home';state.world.miniDriver=null;state.world.carDriver='vlad';ui.refresh(state,role);ui.openMap();click('[data-map-mode=car]');click('[data-map-vehicle=family-car]');check([...active().querySelectorAll<HTMLButtonElement>('.travel113-tile')].every(b=>b.disabled),'Occupied car allowed');size();},
 small(){reset();ui.openMap();click('[data-map-mode=car]');size();},
 size
}});
document.body.dataset.ready='true';