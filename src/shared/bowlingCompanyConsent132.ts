import type {CharacterId,GameState} from './protocol';
import {isCloseContactId,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {guestOuting,guestOutings,groupBowlingReady,groupTableStation} from './guestOutings125';
import {activeCarRide} from './carRide';
import {stationById,approachFor,floorFor,placeObstacles} from './locations';
import {planWalk} from '../game/navigation';
export const BOWLING_OFFER_TTL=60000;
export type BowlingCompanyOffer={host:CharacterId;station?:'venue-billiards'|'venue-uno'|'venue-jenga';createdAt:number;expiresAt:number;contacts:[CloseContactId,CloseContactId];arrivals:[number,number];sequences:Record<CharacterId,number>};
export type BowlingCompanyCommand={type:'group_bowling_offer';confirmedPrice:1200|850|450}|{type:'group_bowling_answer';createdAt:number;accept:boolean};
export const bowlingPartner=(r:CharacterId):CharacterId=>r==='vlad'?'alina':'vlad';
export function bowlingPairDenial(s:GameState,host:CharacterId,now=Date.now()){
 const partner=bowlingPartner(host),a=guestOuting(s);
 if(!a||a.role!==host||!groupBowlingReady(s,host,false,partner))return 'Сначала соберите двух друзей у игрового стола или дорожки';
 if(s.world.places[partner]!=='venue'||s.characters[partner].energy<12||s.characters[partner].pose!=='idle'||s.activeShifts[partner]||s.careers.residents[partner].shift||activeCarRide(s,partner,now))return 'Второй игрок должен быть свободен в PLAY ARENA';
 const st=stationById('venue',a.station)!,p=approachFor(st,partner),c=s.characters[partner];
 if(!planWalk(c,p,placeObstacles('venue',s.furnishing),floorFor('venue')))return 'Второму игроку недоступен путь к дорожке';
}
export function makeBowlingCompanyOffer(s:GameState,host:CharacterId,now=Date.now()):BowlingCompanyOffer|undefined{
 if(bowlingPairDenial(s,host,now))return;
 const [a,b]=guestOutings(s);return {host,...(a.station==='venue-billiards'||groupTableStation(a.station)?{station:a.station}:{}),createdAt:now,expiresAt:now+BOWLING_OFFER_TTL,contacts:[a.contact,b.contact],arrivals:[a.arriveAt,b.arriveAt],sequences:{...s.world.sequence}};
}
export function bowlingCompanyConsent(s:GameState,offer:BowlingCompanyOffer|undefined,role:CharacterId,createdAt:unknown,now=Date.now()){
 if(!offer||offer.createdAt!==createdAt||offer.expiresAt<=now||role!==bowlingPartner(offer.host)||bowlingPairDenial(s,offer.host,now))return false;
 if(guestOuting(s)?.station!==(offer.station??'venue-bowling'))return false;
 const guests=guestOutings(s);
 return guests.length===2&&guests.every((g,i)=>g.contact===offer.contacts[i]&&g.arriveAt===offer.arrivals[i]&&gameMinutes(s.clock)<g.endAt)&&(['vlad','alina'] as const).every(r=>s.world.sequence[r]===offer.sequences[r]);
}

export function validBowlingCompanyOffer(v:unknown):v is BowlingCompanyOffer{
 if(!v||typeof v!=='object')return false;const o=v as BowlingCompanyOffer;
 return (o.station===undefined||o.station==='venue-billiards'||groupTableStation(o.station))&&(o.host==='vlad'||o.host==='alina')&&Number.isSafeInteger(o.createdAt)&&o.createdAt>=0&&o.expiresAt===o.createdAt+BOWLING_OFFER_TTL&&Array.isArray(o.contacts)&&o.contacts.length===2&&o.contacts.every(isCloseContactId)&&o.contacts[0]!==o.contacts[1]&&Array.isArray(o.arrivals)&&o.arrivals.length===2&&o.arrivals.every(n=>Number.isSafeInteger(n)&&n>=0)&&!!o.sequences&&(['vlad','alina'] as const).every(r=>Number.isSafeInteger(o.sequences[r])&&o.sequences[r]>=0);
}
export function currentBowlingOffer(s:GameState,now=Date.now()){const offer=s.guestVisits?.bowlingOffer;return offer&&now<offer.expiresAt?offer:undefined;}
