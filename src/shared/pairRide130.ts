import type {CharacterId,GameState} from './protocol';
import {isTaxiPlace,taxiDenial,taxiFare,drivingOwnCar,parkedCar,pubDrivingDenied,type TaxiPlace} from './taxi130';
import {activeCarRide} from './carRide';
import type {PlaceId} from './locations';
export type PairRideMode='taxi'|'family'|'mini';
export type PairRideOffer={from:CharacterId;origin:PlaceId;destination:TaxiPlace;mode:PairRideMode;price:number;createdAt:number;expiresAt:number;sequences:Record<CharacterId,number>};
export type PairRideCommand={type:'pair_ride_offer';place:TaxiPlace;mode:PairRideMode;confirmedPrice:number;sequence:number}|{type:'pair_ride_answer';createdAt:number;accept:boolean};
export const PAIR_RIDE_TTL=60000;
export const ridePartner=(r:CharacterId):CharacterId=>r==='vlad'?'alina':'vlad';
export const isPairRideMode=(v:unknown):v is PairRideMode=>v==='taxi'||v==='family'||v==='mini';
export const pairRidePrice=(from:PlaceId,to:TaxiPlace,mode:PairRideMode)=>mode==='taxi'?taxiFare(from,to):0;
export function validPairRide(v:unknown):v is PairRideOffer{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const p=v as PairRideOffer;
 return Object.keys(p).every(k=>['from','origin','destination','mode','price','createdAt','expiresAt','sequences'].includes(k))
 &&(p.from==='vlad'||p.from==='alina')&&(isTaxiPlace(p.origin)||p.origin==='district')&&isTaxiPlace(p.destination)&&p.origin!==p.destination&&isPairRideMode(p.mode)&&p.price===pairRidePrice(p.origin,p.destination,p.mode)&&Number.isSafeInteger(p.createdAt)&&p.createdAt>=0&&p.expiresAt===p.createdAt+PAIR_RIDE_TTL&&!!p.sequences&&Object.keys(p.sequences).length===2&&(['vlad','alina'] as const).every(r=>Number.isSafeInteger(p.sequences[r])&&p.sequences[r]>=0);
}
export function pairRideDenial(s:GameState,driver:CharacterId,to:TaxiPlace,mode:PairRideMode,now=Date.now()){
 const origin=s.world.places[driver],other=ridePartner(driver);
 if(s.world.places[other]!==origin)return 'Оба игрока должны быть в одном месте';
 if(mode==='taxi')return taxiDenial(s,driver,to,now)||taxiDenial(s,other,to,now);
 if(!isTaxiPlace(origin)||origin===to||(origin!=='home'&&to!=='home'))return 'Выберите поездку из дома или домой';
 if(pubDrivingDenied(s,driver))return 'Водитель пока не может садиться за руль после пива';
 if(mode==='mini'&&driver!=='alina')return 'Mini Cooper водит Алина';
 if(mode==='mini'&&to==='venue')return 'Выберите семейную машину или такси';
 if((['vlad','alina'] as const).some(r=>s.world.dogWalker===r||s.activeShifts[r]||s.careers.residents[r].shift||s.characters[r].pose==='work'||s.characters[r].pose==='sleep'||activeCarRide(s,r,now)))return 'Оба игрока должны быть свободны';
 if(origin==='home'){
  if(parkedCar(s,driver)||(mode==='mini'?s.world.miniDriver:s.world.carDriver))return 'Машина сейчас недоступна';
 }else{
  const owner=mode==='mini'?s.world.miniDriver:s.world.carDriver,p=parkedCar(s,driver);
  if(owner!==driver||p&&p.place!==origin)return 'Выбранная машина не здесь или водитель другой';
  if(drivingOwnCar(s,other))return 'У второго игрока здесь другая машина — оставьте её через такси';
 }
}
export function currentPairRide(s:GameState,now=Date.now()){const p=s.world.pairRideOffer;return p&&now<p.expiresAt?p:undefined;}
