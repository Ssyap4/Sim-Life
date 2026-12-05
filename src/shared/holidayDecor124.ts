import type {GameState,CharacterId} from './protocol';
import {gameDate} from './life';
export const HOLIDAY_GOODS={
 tree:{name:'Классическая ёлка · 1,9 м',emoji:'🎄',price:3490,quantity:1,limit:1},
 whiteTree:{name:'Белая ёлка · 2,1 м',emoji:'🤍',price:4790,quantity:1,limit:1},
 largeTree:{name:'Большая зелёная ель · 2,6 м',emoji:'🌲',price:7490,quantity:1,limit:1},
 ornaments:{name:'Ёлочные игрушки',emoji:'🔴',price:890,quantity:1,limit:1},
 treeLights:{name:'Гирлянда на ёлку',emoji:'✨',price:690,quantity:1,limit:1},
 houseLights:{name:'Гирлянда для дома',emoji:'💡',price:990,quantity:1,limit:1},
 verandaLights:{name:'Гирлянда для веранды',emoji:'✨',price:990,quantity:1,limit:1},
 decorations:{name:'Праздничные украшения',emoji:'🎊',price:490,quantity:1,limit:1},
 poppers:{name:'Хлопушки · 4 шт.',emoji:'🎉',price:240,quantity:4,limit:40},
 sparklers:{name:'Бенгальские огни · 6 шт.',emoji:'🎇',price:190,quantity:6,limit:60},
} as const;
export type HolidayGood=keyof typeof HOLIDAY_GOODS;
export const TREE_IDS=['tree','whiteTree','largeTree'] as const;
export const DECOR_IDS=[...TREE_IDS,'ornaments','treeLights','houseLights','verandaLights','decorations'] as const;
export type TreeId=typeof TREE_IDS[number];
export const isTree=(id:unknown):id is TreeId=>TREE_IDS.includes(id as TreeId);
export type DecorId=typeof DECOR_IDS[number];
export type HolidayDecor={stock:Partial<Record<HolidayGood,number>>;installed:Partial<Record<DecorId,true>>};
export const isHolidayGood=(id:unknown):id is HolidayGood=>typeof id==='string'&&Object.hasOwn(HOLIDAY_GOODS,id);
export const isDecor=(id:unknown):id is DecorId=>DECOR_IDS.includes(id as DecorId);
export const holidayDecor=(s:GameState):HolidayDecor=>s.familyLife?.decor??{stock:{},installed:{}};
export const installedTree=(s:GameState)=>TREE_IDS.find(id=>holidayDecor(s).installed[id]);
export const holidayOwned=(s:GameState,id:HolidayGood)=>holidayDecor(s).stock[id]??0;
export const pendingHoliday=(s:GameState,id:HolidayGood)=>s.world.deliveries.reduce((n,d)=>n+d.lines.filter(l=>l.id==='holiday:'+id).reduce((sum,l)=>sum+l.quantity*HOLIDAY_GOODS[id].quantity,0),0);
export function validHolidayDecor(v:unknown):v is HolidayDecor{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const d=v as HolidayDecor;
 if(!d.stock||typeof d.stock!=='object'||Array.isArray(d.stock)||!d.installed||typeof d.installed!=='object'||Array.isArray(d.installed))return false;
 return Object.entries(d.stock).every(([id,n])=>isHolidayGood(id)&&Number.isSafeInteger(n)&&n>=0&&n<=HOLIDAY_GOODS[id].limit)&&Object.entries(d.installed).every(([id,on])=>isDecor(id)&&on===true&&(d.stock[id]??0)>0)&&TREE_IDS.filter(id=>d.installed[id]).length<=1&&(!d.installed.ornaments&&!d.installed.treeLights||TREE_IDS.some(id=>d.installed[id]));
}
/** A season transition changes placement, not ownership. Year-round party decor stays independent. */
export function storeWinterDecor(s:GameState,previousDay:number):number{
 if(gameDate(previousDay).season!=='Зима'||gameDate(s.clock.day).season==='Зима')return 0;
 const d=s.familyLife?.decor;if(!d)return 0;
 let count=0;
 for(const id of [...TREE_IDS,'ornaments','treeLights','houseLights','verandaLights'] as const){
  if(d.installed[id]){delete d.installed[id];count++;}
 }
 return count;
}
export function decorDenial(s:GameState,role:CharacterId,id:DecorId,install:boolean){
 if(s.world.places[role]!=='home')return 'Сначала вернись домой';
 if(s.activeShifts[role]||s.careers.residents[role].shift||s.characters[role].pose==='sleep')return 'Сначала заверши текущее дело';
 const d=holidayDecor(s);
 if(!holidayOwned(s,id))return 'Сначала купи украшение';
 if(!!d.installed[id]===install)return install?'Уже установлено':'Уже убрано';
 if(install&&(id==='ornaments'||id==='treeLights')&&!installedTree(s))return 'Сначала поставь ёлку';
}
export function setHolidayDecor(s:GameState,role:CharacterId,id:DecorId,install:boolean){
 const error=decorDenial(s,role,id,install);if(error)return error;
 const d=holidayDecor(s);
 if(install){if(isTree(id))for(const old of TREE_IDS)delete d.installed[old];d.installed[id]=true;}
 else {delete d.installed[id];if(isTree(id)){delete d.installed.ornaments;delete d.installed.treeLights;}}
 s.familyLife!.decor=d;
}

export type HolidayAction={kind:'decor';id:DecorId;install:boolean}|{kind:'celebrate';id:'poppers'|'sparklers'};
export const holidayActionId=(id:DecorId,install:boolean)=>'holiday:'+id+':'+(install?'install':'store');
export const HOLIDAY_ACTIONS:Readonly<Record<string,HolidayAction>>=Object.fromEntries([
 ...DECOR_IDS.flatMap(id=>[true,false].map(install=>[holidayActionId(id,install),{kind:'decor',id,install}])),
 ['holiday:poppers',{kind:'celebrate',id:'poppers'}],
 ['holiday:sparklers',{kind:'celebrate',id:'sparklers'}],
] as [string,HolidayAction][]);
export const holidayAction=(id:string)=>Object.hasOwn(HOLIDAY_ACTIONS,id)?HOLIDAY_ACTIONS[id]:undefined;
export function holidayActionDenial(s:GameState,from:CharacterId,action:HolidayAction,individual=false){
 if(individual)return 'Нужно участие обоих игроков';
 if((['vlad','alina'] as const).some(r=>s.world.places[r]!=='home'||s.characters[r].pose==='sleep'||s.activeShifts[r]||s.careers.residents[r].shift))return 'Оба должны быть свободны и дома';
 if(action.kind==='decor')return decorDenial(s,from,action.id,action.install);
 if(holidayOwned(s,action.id)<2)return 'Нужно две штуки из праздничного запаса';
}
export function completeHolidayAction(s:GameState,from:CharacterId,action:HolidayAction):string|undefined{
 const error=holidayActionDenial(s,from,action);if(error)return error;
 if(action.kind==='decor')return setHolidayDecor(s,from,action.id,action.install);
 const d=holidayDecor(s);d.stock[action.id]=holidayOwned(s,action.id)-2;s.familyLife!.decor=d;
}