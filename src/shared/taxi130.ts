import type {CharacterId,GameState} from './protocol';
import type {PlaceId} from './locations';
import {activeCarRide} from './carRide';
import {gameMinutes} from './life';
export const TAXI_PLACES=['home','pub','cafe','park','venue'] as const;
export type TaxiPlace=typeof TAXI_PLACES[number];
export type ParkedPlace=Exclude<TaxiPlace,'home'>;
export type TaxiCommand={type:'taxi_travel';place:TaxiPlace;confirmedPrice:number;sequence:number;leaveCar?:true}|{type:'parked_car_return';sequence:number};
export const PUB_DRIVE_WAIT=180;
export const isParkedPlace=(v:unknown):v is ParkedPlace=>v!=='home'&&isTaxiPlace(v);
export function parkedCar(s:GameState,role:CharacterId){const w=s.world;if(w.carDriver===role&&w.carParkedAt)return {car:'family' as const,place:w.carParkedAt};if(w.miniDriver===role&&w.miniParkedAt)return {car:'mini' as const,place:w.miniParkedAt};}
export function drivingOwnCar(s:GameState,role:CharacterId){return s.world.carDriver===role&&!s.world.carParkedAt||s.world.miniDriver===role&&!s.world.miniParkedAt;}
export function taxiOnlyReturn(s:GameState,role:CharacterId){const ride=s.world.carRides?.[role];return s.world.places[role]==='venue'&&!drivingOwnCar(s,role)&&(ride?.vehicle==='taxi'&&ride.to==='venue'||parkedCar(s,role)?.place==='venue');}
export function pubDrivingDenied(s:GameState,role:CharacterId){const t=s.world.pubLastAlcoholAt?.[role];return t!==undefined&&gameMinutes(s.clock)<t+PUB_DRIVE_WAIT;}
export function parkedReturnDenial(s:GameState,role:CharacterId){const p=parkedCar(s,role);if(!p||s.world.places[role]!==p.place)return 'Сначала вернитесь к припаркованной машине';if(pubDrivingDenied(s,role))return 'После алкоголя пока нельзя садиться за руль';if(s.world.dogWalker===role||s.activeShifts[role]||s.careers.residents[role].shift||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||activeCarRide(s,role))return 'Сначала завершите текущее действие';}
export function isTaxiPlace(v:unknown):v is TaxiPlace{return TAXI_PLACES.some(p=>p===v);}
export function taxiFare(from:PlaceId,to:TaxiPlace){return from==='venue'||to==='venue'?650:350;}
export function taxiDenial(s:GameState,role:CharacterId,to:TaxiPlace,now=Date.now()){
 const from=s.world.places[role];
 if(!(isTaxiPlace(from)||from==='district')||from===to||from!=='home'&&from!=='district'&&to!=='home')return 'Выберите поездку из дома или возвращение домой';
 if(drivingOwnCar(s,role)&&(!isParkedPlace(from)||to!=='home'))return 'Сначала верните личную машину';
 if(s.world.dogWalker===role)return 'Сначала отведите Верделла домой';
 if(s.activeShifts[role]||s.careers.residents[role].shift||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||activeCarRide(s,role,now))return 'Сначала завершите текущее действие';
 if(s.money<taxiFare(from,to))return 'Недостаточно денег';
}
