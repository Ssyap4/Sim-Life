import {RESORT_DRINKS,resortAlcoholCount,type ResortDrink} from './resort';
import {gameMinutes} from './life';
import {homeSeat} from './home';
import type {CharacterId,GameState} from './protocol';
export const HOME_ALCOHOL={homeBeer:'beer',homeRedWine:'redWine',homeWhiteWine:'whiteWine',homeSparkling:'sparkling',homeWhisky:'whisky',homeMojito:'mojito',homeSpritz:'spritz'} as const satisfies Record<string,ResortDrink>;
export const CIGARETTES=['sobranieBlue','chapmanBrown'] as const;
export type HomeConsumable=keyof typeof HOME_ALCOHOL|typeof CIGARETTES[number];
export type ConsumableSeat='yardTable'|'table'|'sofa';
export const isConsumableSeat=(s:unknown):s is ConsumableSeat=>s==='yardTable'||s==='table'||s==='sofa';
export type HomeConsumableCommand={type:'home_consumable';item:HomeConsumable;seated:boolean;seat?:ConsumableSeat};
export const isCigarette=(v:unknown):v is typeof CIGARETTES[number]=>CIGARETTES.some(id=>id===v);
export const isHomeAlcohol=(v:unknown):v is keyof typeof HOME_ALCOHOL=>typeof v==='string'&&Object.hasOwn(HOME_ALCOHOL,v);
export const isHomeConsumable=(v:unknown):v is HomeConsumable=>isCigarette(v)||isHomeAlcohol(v);
export const homeDrinkColor=(item:keyof typeof HOME_ALCOHOL)=>RESORT_DRINKS[HOME_ALCOHOL[item]].color;
export function consumableTarget(role:CharacterId,seated:boolean,spot:ConsumableSeat='yardTable'){
 const seat=homeSeat(spot,role);
 return seated?seat.approach:{x:seat.approach.x,z:seat.approach.z+.7};
}
export function cigaretteCraving(s:GameState){if(s.lastCigaretteAt===undefined)return 0;const elapsed=Math.max(0,gameMinutes(s.clock)-s.lastCigaretteAt);return Math.round(elapsed<=720?Math.min(100,elapsed*100/180):Math.max(0,100-(elapsed-720)*100/(3*1440)));}
export const homeAlcoholCount=resortAlcoholCount;
