import type {CharacterId,GameState} from './protocol';
import type {PlaceId} from './locations';
import {activeCarRide} from './carRide';
export const TAXI_PLACES=['home','pub','cafe','park','venue'] as const;
export type TaxiPlace=typeof TAXI_PLACES[number];
export type TaxiCommand={type:'taxi_travel';place:TaxiPlace;confirmedPrice:number;sequence:number};
export function isTaxiPlace(v:unknown):v is TaxiPlace{return TAXI_PLACES.some(p=>p===v);}
export function taxiFare(from:PlaceId,to:TaxiPlace){return from==='venue'||to==='venue'?650:350;}
export function taxiDenial(s:GameState,role:CharacterId,to:TaxiPlace,now=Date.now()){
 const from=s.world.places[role];
 if(!(isTaxiPlace(from)||from==='district')||from===to||from!=='home'&&from!=='district'&&to!=='home')return 'Выберите поездку из дома или возвращение домой';
 if(s.world.carDriver===role||s.world.miniDriver===role)return 'Сначала нужно решить, где оставить личную машину';
 if(s.world.dogWalker===role)return 'Сначала отведите Верделла домой';
 if(s.activeShifts[role]||s.careers.residents[role].shift||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||activeCarRide(s,role,now))return 'Сначала завершите текущее действие';
 if(s.money<taxiFare(from,to))return 'Недостаточно денег';
}
