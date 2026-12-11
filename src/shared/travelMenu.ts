import type {CharacterId,GameState} from './protocol';
import type {PlaceId} from './locations';
import {DISTRICT_SITES} from './district';
import {isCareerPlace} from './careers';
import {drivingOwnCar,parkedCar,pubDrivingDenied} from './taxi130';
/** The map describes existing connections, not new teleport permissions. */
export const WALK_DESTINATIONS:readonly PlaceId[]=['home','district',...DISTRICT_SITES.filter(s=>!isCareerPlace(s.place)).map(s=>s.place),'industrial'];
export const CAR_LOCAL:readonly PlaceId[]=['market','cafe','coffeehouse','pub','park','clothing','electronics','petshop','buildshop','industrial'];
export const CAR_REMOTE:readonly PlaceId[]=['garden-shop','lake','resort','snow-valley','sea-breeze','venue','spa','fitness','clinic','barber','salon','dev-studio','grooming','work-clinic'];
export function carDestinations(state:GameState,role:CharacterId,mini=false):PlaceId[]{
 if(mini&&role!=='alina')return [];
 return [...CAR_LOCAL,...CAR_REMOTE.filter(id=>!(mini&&(id==='venue'||id==='resort'||id==='snow-valley'||id==='sea-breeze'))&&!(id==='barber'&&role!=='vlad')&&!(id==='salon'&&role!=='alina')&&!(id==='dev-studio'&&(role!=='vlad'||!state.flagship.vlad.studio)))];
}
export function returnByCar(state:GameState,role:CharacterId){
 return drivingOwnCar(state,role)||CAR_REMOTE.includes(state.world.places[role])&&!isCareerPlace(state.world.places[role]);
}
export function walkingAvailable(state:GameState,role:CharacterId,id:PlaceId){
 return WALK_DESTINATIONS.includes(id)&&(!returnByCar(state,role)||id==='home');
}
export function travelBusy(state:GameState,role:CharacterId){return !!state.activeShifts[role]||!!state.careers.residents[role].shift;}
export function carApproachAvailable(state:GameState,role:CharacterId,mini=false){
 return state.world.places[role]==='home'&&!travelBusy(state,role)&&state.world.dogWalker!==role&&!returnByCar(state,role)&&!parkedCar(state,role)&&!pubDrivingDenied(state,role)&&(mini?role==='alina'&&!state.world.miniDriver:!state.world.carDriver);
}

/** One catalog for the map and both car menus; access is still decided by existing route rules. */
export const TRAVEL_GROUPS=[
 {id:'nearby',label:'Дом и район',places:['home','district']},
 {id:'shops',label:'Магазины',places:['market','clothing','electronics','petshop','buildshop','garden-shop']},
 {id:'leisure',label:'Отдых',places:['cafe','coffeehouse','pub','park','venue','lake','resort','snow-valley','sea-breeze','spa']},
 {id:'health',label:'Здоровье',places:['fitness','clinic','barber']},
 {id:'work',label:'Работа и учёба',places:['education','industrial','dev-studio','salon']},
 {id:'pets',label:'С питомцами',places:['grooming','work-clinic']},
] as const satisfies readonly {id:string;label:string;places:readonly PlaceId[]}[];
export type TravelGroupId=typeof TRAVEL_GROUPS[number]['id'];
export type TravelFilter='all'|TravelGroupId;
export function travelGroups(available:readonly PlaceId[]){
 return TRAVEL_GROUPS.map(group=>({id:group.id,label:group.label,places:group.places.filter(id=>available.includes(id)) as PlaceId[]})).filter(group=>group.places.length);
}
export const TRAVEL_SHORT_NAMES:Partial<Record<PlaceId,string>>={
 cafe:'Кафе «Тёплый угол»',clothing:'Одежда «Стиль»',electronics:'Техника «Импульс»',petshop:'Зоомагазин «Лапки»',buildshop:'ДомСтрой',education:'Учёба «Потенциал»',industrial:'Склады WB / Ozon',salon:'Студия Алины','dev-studio':'Студия Влада','work-clinic':'Ветклиника «Лапа и хвост»'
};
