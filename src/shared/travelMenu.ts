import type {CharacterId,GameState} from './protocol';
import type {PlaceId} from './locations';
import {DISTRICT_SITES} from './district';
import {isCareerPlace} from './careers';
/** The map describes existing connections, not new teleport permissions. */
export const WALK_DESTINATIONS:readonly PlaceId[]=['home','district',...DISTRICT_SITES.filter(s=>!isCareerPlace(s.place)).map(s=>s.place),'industrial'];
export const CAR_LOCAL:readonly PlaceId[]=['market','cafe','park','clothing','electronics','petshop','buildshop','industrial'];
export const CAR_REMOTE:readonly PlaceId[]=['garden-shop','lake','resort','snow-valley','venue','spa','fitness','clinic','barber','salon','dev-studio','grooming','work-clinic'];
export function carDestinations(state:GameState,role:CharacterId,mini=false):PlaceId[]{
 if(mini&&role!=='alina')return [];
 return [...CAR_LOCAL,...CAR_REMOTE.filter(id=>!(mini&&(id==='venue'||id==='resort'||id==='snow-valley'))&&!(id==='barber'&&role!=='vlad')&&!(id==='salon'&&role!=='alina')&&!(id==='dev-studio'&&(role!=='vlad'||!state.flagship.vlad.studio)))];
}
export function returnByCar(state:GameState,role:CharacterId){
 return state.world.carDriver===role||state.world.miniDriver===role||CAR_REMOTE.includes(state.world.places[role])&&!isCareerPlace(state.world.places[role]);
}
export function walkingAvailable(state:GameState,role:CharacterId,id:PlaceId){
 return WALK_DESTINATIONS.includes(id)&&(!returnByCar(state,role)||id==='home');
}
export function travelBusy(state:GameState,role:CharacterId){return !!state.activeShifts[role]||!!state.careers.residents[role].shift;}
export function carApproachAvailable(state:GameState,role:CharacterId,mini=false){
 return state.world.places[role]==='home'&&!travelBusy(state,role)&&state.world.dogWalker!==role&&!returnByCar(state,role)&&(mini?role==='alina'&&!state.world.miniDriver:!state.world.carDriver);
}
