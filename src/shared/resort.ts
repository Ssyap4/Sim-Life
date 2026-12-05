import type {CharacterId,GameState} from './protocol';
import {CONSOLE_GAMES,consoleGames,type ConsoleGameId} from './consoleCatalog';
import {MEDIA_CATALOG,type MediaSelection} from './mediaCatalog';
import type {RecipeId} from './food';
import {gameMinutes} from './life';
import {weatherAt} from './weather';
export const RESORT_PASSES={night:{name:'Сутки',price:18900,minutes:1440},weekend:{name:'Двое суток',price:34900,minutes:2880}} as const;
export type ResortPass=keyof typeof RESORT_PASSES;
export const isResortPass=(p:unknown):p is ResortPass=>typeof p==='string'&&Object.hasOwn(RESORT_PASSES,p);
export const RESORT_MEALS={breakfast:{name:'Завтрак · омлет, круассаны и фрукты',start:480,end:660},lunch:{name:'Обед · суп, салат и горячее',start:780,end:960},dinner:{name:'Ужин · стейк, овощи и десерт',start:1140,end:1320}} as const;
export type ResortMeal=keyof typeof RESORT_MEALS;
export const RESORT_MEAL_DISHES:Record<ResortMeal,readonly [RecipeId,RecipeId,RecipeId]>={breakfast:['omelette','butterCroissant','fruitSalad'],lunch:['chickenSoup','salad','creamyChicken'],dinner:['grillSteak','grillVegetables','berryCheesecake']};
export const RESORT_GRILL={pork:{name:'Шашлык из свинины',price:1350,dish:'grillChicken',hunger:90,color:0xa85d39},chicken:{name:'Шашлык из курицы',price:950,dish:'grillChicken',hunger:85,color:0xd9a05f},beef:{name:'Шашлык из говядины',price:1850,dish:'grillChicken',hunger:100,color:0x75402d},sausages:{name:'Купаты',price:850,dish:'grillChicken',hunger:80,color:0xc38b58},steak:{name:'Стейки на углях',price:2450,dish:'grillSteak',hunger:100,color:0x7f4331},vegetables:{name:'Овощи на гриле',price:590,dish:'grillVegetables',hunger:65,color:0x8eab57},ribeye:{name:'Стейк рибай с розмарином',price:3450,dish:'grillSteak',hunger:100,color:0x984d39},salmon:{name:'Лосось на гриле с лимоном',price:2190,dish:'salmonLemon',hunger:95,color:0xe98e6d},prawns:{name:'Королевские креветки',price:2490,dish:'shrimpLinguine',hunger:90,color:0xe58a57},mussels:{name:'Мидии в сливочном соусе',price:1890,dish:'creamyChicken',hunger:85,color:0x494958},seafood:{name:'Ассорти морепродуктов',price:3290,dish:'salmonLemon',hunger:100,color:0xc98668},camembert:{name:'Запечённый камамбер',price:1390,dish:'grillVegetables',hunger:70,color:0xe8cda3},fondue:{name:'Шоколадное фондю с клубникой',price:1590,dish:'chocolateFondant',hunger:65,color:0x71412c}} as const;
export const RESORT_PREMIUM_DISHES=['ribeye','salmon','prawns','mussels','seafood','camembert','fondue'] as const;
export type ResortPremiumDish=typeof RESORT_PREMIUM_DISHES[number];
export function isResortPremiumDish(id:unknown):id is ResortPremiumDish{return RESORT_PREMIUM_DISHES.some(d=>d===id);}
export type ResortGrill=keyof typeof RESORT_GRILL;
export const isResortGrill=(x:unknown):x is ResortGrill=>typeof x==='string'&&Object.hasOwn(RESORT_GRILL,x);
export const RESORT_DRINKS={beer:{name:'Пиво',price:450,alcohol:true,color:0xd5a441},redWine:{name:'Красное вино',price:690,alcohol:true,color:0x702d42},whiteWine:{name:'Белое вино',price:690,alcohol:true,color:0xe5d28b},sparkling:{name:'Игристое',price:790,alcohol:true,color:0xf0d99c},whisky:{name:'Виски',price:950,alcohol:true,color:0xb47231},mojito:{name:'Мохито',price:780,alcohol:true,color:0xc2dc95},spritz:{name:'Апероль спритц',price:850,alcohol:true,color:0xe68c47},lemonade:{name:'Лимонад',price:350,alcohol:false,color:0xe7d999},juice:{name:'Апельсиновый фреш',price:390,alcohol:false,color:0xf2a348},water:{name:'Вода',price:0,alcohol:false,color:0xc5e8ef},coffee:{name:'Капучино',price:320,alcohol:false,color:0x9b6332},tea:{name:'Чай',price:240,alcohol:false,color:0xb18142}} as const;
export type ResortDrink=keyof typeof RESORT_DRINKS;
export type ResortPetCare={kind:'eat'|'sleep'|'toilet';until:number};
export type ResortVisit={pass:ResortPass;from:number;until:number;guests:CharacterId[];pets?:import('./pets').PetId[];petCare?:Partial<Record<import('./pets').PetId,ResortPetCare>>;petSupplies?:Record<import('./pets').PetId,number>;eaten:Partial<Record<CharacterId,string[]>>;raw?:Partial<Record<ResortGrill,number>>;cooked?:Partial<Record<ResortGrill,number>>;bar?:Partial<Record<CharacterId,{day:number;alcohol:number}>>};
export const RESORT_FEEDER_CAPACITY=12;
export const RESORT_PET_ANCHORS={
 verdell:{bed:{x:-13.6,z:-5.17},feed:{x:-13.78,z:-3.85},toilet:{x:-16.6,z:2.4}},
 simba:{bed:{x:-12.4,z:-5.17},feed:{x:-12.58,z:-3.85},toilet:{x:-10.95,z:-5.3}},
} as const;
export function resortPetPortions(v:ResortVisit|undefined,id:import('./pets').PetId){return v?.pets?.includes(id)?v.petSupplies?.[id]??RESORT_FEEDER_CAPACITY:0;}
export function consumeResortPetPortion(v:Pick<ResortVisit,'pets'|'petSupplies'>,id:import('./pets').PetId){
 if(!v.pets?.includes(id))return false;
 const supply=v.petSupplies??={verdell:RESORT_FEEDER_CAPACITY,simba:RESORT_FEEDER_CAPACITY};
 // Included resort service replenishes a depleted feeder before the next meal.
 if(supply[id]===0)supply[id]=RESORT_FEEDER_CAPACITY;
 supply[id]--;return true;
}
export const RESORT_TREE_GROUPS=[[[ -18,-11],[-18,-6],[-18,1],[-18,6],[-18,13],[-10,15],[-4,15],[8,15],[16,16],[21,10],[18,-9],[16,-14],[8,-14],[6.9,-15.8]],[[7.8,-11.2],[10,-13],[12,-12],[15,-11],[17,-6],[19,4],[-18,-14],[-17,14],[4,16],[11,16],[15,16],[21,14]]] as const;
export const RESORT_PATH_LIGHTS=[[-13,5],[-5.25,4.35],[-2,11],[5,11],[9,12],[17,7],[6,-7]] as const;
export const RESORT_FLOAT_BREAKFAST={price:950,seconds:90,seatTop:-.10,seatZ:4.69,trayZ:5.17,offset:.88,trayWidth:.78,trayDepth:.54} as const;
export const RESORT_WATER_ACTIONS=['resortFloatingBreakfast','resortPool','resortLake','resortJacuzzi','resortShower','resortBath','resortTub','resortSauna','resortSup','resortCatamaran'] as const;
export function isResortWaterAction(a:unknown){return isResortMassage(a)||resortRestBase(a)==='resortCabana'||RESORT_WATER_ACTIONS.some(id=>id===a)||typeof a==='string'&&(a.startsWith('resortTubDrink-')||a.startsWith('resortJacuzziDrink-'))&&isResortAction(a);}
export const RESORT_FLOOR={minX:-20,maxX:22,minZ:-17,maxZ:19};
// One source for visible water, shoreline, path clearance and activity anchors.
export const RESORT_WATER={
 pool:{x:0,z:6,width:7.2,depth:4.2,surface:.235},
 lake:{x:13.6,z:.4,width:12.4,depth:10.4,surface:.10,shoreX:6.8,shoreZ:5.8},
 jacuzzi:{x:-8,z:6,width:2.84,depth:2.84,surface:.70},
} as const;
export const RESORT_WELLNESS={sauna:{x:11.5,z:12},tub:{x:18,z:12},swing:{x:6.5,z:14.5},dining:{x:-6,z:-4.8},lounger:{x:-.3,z:11.65},cabana:{x:-5.2,z:9.55},massage:{x:12,z:-9}} as const;
const RESORT_BASE_ACTIONS={
 resortBreakfast:{name:'Позавтракать на веранде',facility:'terrace',seconds:40,meal:'breakfast'},
 resortLunch:{name:'Пообедать на веранде',facility:'terrace',seconds:45,meal:'lunch'},
 resortDinner:{name:'Поужинать на веранде',facility:'terrace',seconds:50,meal:'dinner'},
 resortFloatingBreakfast:{name:'Плавающий завтрак · 950 ₽',facility:'pool',seconds:RESORT_FLOAT_BREAKFAST.seconds,meal:'breakfast'},
 resortPool:{name:'Поплавать в бассейне',facility:'pool',seconds:60},
 resortJacuzzi:{name:'Отдохнуть в джакузи',facility:'jacuzzi',seconds:60},
 resortSup:{name:'Покататься на САПе',facility:'lake',seconds:95},
 resortCatamaran:{name:'Покататься на катамаране',facility:'lake',seconds:120},
 resortLake:{name:'Поплавать в лазурном озере',facility:'lake',seconds:60},
 resortRest:{name:'Отдохнуть на веранде',facility:'terrace',seconds:45},
 resortLounger:{name:'Отдохнуть на шезлонге',facility:'lounger',seconds:45},
 resortCabana:{name:'Расслабиться на двухместном лежаке',facility:'cabana',seconds:45},
 resortMassage:{name:'Расслабляющий массаж · 2 400 ₽',facility:'massage',seconds:150},
 resortStones:{name:'Массаж горячими камнями · 3 200 ₽',facility:'massage',seconds:180},
 resortAroma:{name:'Аромамассаж · 2 900 ₽',facility:'massage',seconds:210},
 resortTub:{name:'Расслабиться в банном чане',facility:'tub',seconds:120},
 resortSauna:{name:'Попариться в бане',facility:'sauna',seconds:150},
 resortDining:{name:'Посидеть за обеденным столом',facility:'dining',seconds:60},
 resortSwing:{name:'Отдохнуть на качелях',facility:'swing',seconds:60},
 resortSleep:{name:'Поспать в коттедже',facility:'bed',seconds:120},
 resortPetFeed:{name:'Покормить питомцев',facility:'pets',seconds:14},
 resortPetRefill:{name:'Пополнить обе автокормушки (включено)',facility:'pets',seconds:10},
 resortPetToilet:{name:'Отправить питомцев в туалет',facility:'pets',seconds:14},
 resortPetRest:{name:'Уложить питомцев отдыхать',facility:'pets',seconds:25},
 resortShower:{name:'Принять душ',facility:'shower',seconds:38},
 resortBath:{name:'Расслабиться в ванне-джакузи',facility:'indoorBath',seconds:80},
 resortToilet:{name:'Воспользоваться туалетом',facility:'toilet',seconds:18},
 resortTeeth:{name:'Почистить зубы',facility:'bath',seconds:18},
 resortWash:{name:'Вымыть руки',facility:'bath',seconds:6},
} as const;
type GrillCookAction=`resortCook-${ResortGrill}`;type GrillEatAction=`resortEat-${ResortGrill}`;type IndoorEatAction=`resortIndoorEat-${ResortGrill}`;type WellnessDrinkAction=`resortTubDrink-${ResortDrink}`|`resortJacuzziDrink-${ResortDrink}`;type CabanaEatAction=`resortCabanaEat-${ResortGrill}`;type DrinkAction=`resortCabanaDrink-${ResortDrink}`|`resortDrink-${ResortDrink}`|`resortTerraceDrink-${ResortDrink}`|`resortDiningDrink-${ResortDrink}`;
export type ResortMediaId=`resortFilm-${string}`|`resortGame-${ConsoleGameId}`;
export type ResortMedia={name:string;seconds:number;paired:boolean;solo:boolean;game?:ConsoleGameId;selection?:MediaSelection};
const films=Array.from(new Set(MEDIA_CATALOG.filter(t=>!t.seasons).map(t=>t.genre))).flatMap(genre=>MEDIA_CATALOG.filter(t=>!t.seasons&&t.genre===genre).slice(0,2));
const series=MEDIA_CATALOG.filter(t=>t.seasons).slice(0,4);
export const RESORT_MEDIA=Object.fromEntries([...films,...series].map<[string,ResortMedia]>(t=>[`resortFilm-${t.id}`,{name:t.title+(t.seasons?' · С1 Э1':''),seconds:120,paired:true,solo:true,selection:{id:t.id,...(t.seasons?{season:1,episode:1}:{})}}]).concat(consoleGames('console-switch2').map<[string,ResortMedia]>(id=>[`resortGame-${id}`,{name:CONSOLE_GAMES[id].name,seconds:CONSOLE_GAMES[id].seconds,paired:CONSOLE_GAMES[id].mode!=='solo',solo:CONSOLE_GAMES[id].mode!=='coop',game:id}]))) as Record<ResortMediaId,ResortMedia>;
export function resortMedia(id:unknown):ResortMedia|undefined{return typeof id==='string'&&Object.hasOwn(RESORT_MEDIA,id)?RESORT_MEDIA[id as ResortMediaId]:undefined;}
export type ResortAction=ResortMediaId|keyof typeof RESORT_BASE_ACTIONS|GrillCookAction|GrillEatAction|IndoorEatAction|CabanaEatAction|DrinkAction|WellnessDrinkAction;
export type ResortActionDef={name:string;facility:'terrace'|'cabana'|'massage'|'lounger'|'dining'|'tub'|'sauna'|'swing'|'pool'|'jacuzzi'|'lake'|'bed'|'bath'|'indoorBath'|'shower'|'toilet'|'grill'|'bar'|'media'|'pets';seconds:number;meal?:ResortMeal;cook?:ResortGrill;eat?:ResortGrill;drink?:ResortDrink;media?:ResortMediaId};
export const RESORT_ACTIONS:Record<ResortAction,ResortActionDef>={...RESORT_BASE_ACTIONS,...Object.fromEntries(Object.entries(RESORT_MEDIA).map(([id,d])=>[id,{name:d.name,facility:'media',seconds:d.seconds,media:id}])),...Object.fromEntries(Object.entries(RESORT_GRILL).flatMap(([id,d])=>[[`resortCook-${id}`,{name:'Приготовить: '+d.name,facility:'grill',seconds:50,cook:id}],[`resortEat-${id}`,{name:'Съесть: '+d.name,facility:'terrace',seconds:40,eat:id}],[`resortIndoorEat-${id}`,{name:'Съесть за столом: '+d.name,facility:'dining',seconds:40,eat:id}],[`resortCabanaEat-${id}`,{name:'Съесть: '+d.name,facility:'cabana',seconds:40,eat:id}]])),...Object.fromEntries(Object.entries(RESORT_DRINKS).flatMap(([id,d])=>[[`resortDrink-${id}`,{name:d.name,facility:'bar',seconds:25,drink:id}],[`resortTerraceDrink-${id}`,{name:d.name,facility:'terrace',seconds:45,drink:id}],[`resortDiningDrink-${id}`,{name:d.name,facility:'dining',seconds:45,drink:id}],[`resortCabanaDrink-${id}`,{name:d.name,facility:'cabana',seconds:45,drink:id}],[`resortTubDrink-${id}`,{name:d.name,facility:'tub',seconds:45,drink:id}],[`resortJacuzziDrink-${id}`,{name:d.name,facility:'jacuzzi',seconds:45,drink:id}]]))} as Record<ResortAction,ResortActionDef>;
export const RESORT_MASSAGES={resortMassage:{price:2400,comfort:40,mood:25,energy:18},resortStones:{price:3200,comfort:50,mood:28,energy:22},resortAroma:{price:2900,comfort:42,mood:35,energy:20}} as const;
export function isResortMassage(a:unknown):a is keyof typeof RESORT_MASSAGES{return typeof a==='string'&&Object.hasOwn(RESORT_MASSAGES,a);}
export const RESORT_PAIR_REST={
 resortFloatingBreakfastTogether:{action:'resortFloatingBreakfast',station:'resort-pool',name:'Плавающий завтрак вдвоём · 1 900 ₽',seconds:RESORT_FLOAT_BREAKFAST.seconds},
 resortCabanaTogether:{action:'resortCabana',station:'resort-cabana',name:'Отдыхать вдвоём под навесом',seconds:45},
 resortMassageTogether:{action:'resortMassage',station:'resort-massage',name:'Парный массаж · 4 800 ₽',seconds:150},
 resortStonesTogether:{action:'resortStones',station:'resort-massage',name:'Парный массаж горячими камнями · 6 400 ₽',seconds:180},
 resortAromaTogether:{action:'resortAroma',station:'resort-massage',name:'Парный аромамассаж · 5 800 ₽',seconds:210},
 resortTerraceTogether:{action:'resortRest',station:'resort-terrace',name:'Отдыхать вдвоём на веранде',seconds:45},
 resortSupTogether:{action:'resortSup',station:'resort-lake',name:'Покататься на САПах вдвоём',seconds:95},
 resortCatamaranTogether:{action:'resortCatamaran',station:'resort-lake',name:'Покататься на катамаране вдвоём',seconds:120},
 resortJacuzziTogether:{action:'resortJacuzzi',station:'resort-jacuzzi',name:'Отдыхать вдвоём в джакузи',seconds:120},
 resortTubTogether:{action:'resortTub',station:'resort-tub',name:'Общаться вдвоём в чане',seconds:120},
 resortSaunaTogether:{action:'resortSauna',station:'resort-sauna',name:'Париться вдвоём',seconds:150},
 resortDiningTogether:{action:'resortDining',station:'resort-dining',name:'Общаться за столом вдвоём',seconds:60},
 resortSwingTogether:{action:'resortSwing',station:'resort-swing',name:'Качаться вдвоём',seconds:60},
 resortLoungerTogether:{action:'resortLounger',station:'resort-loungers',name:'Отдыхать на шезлонгах вдвоём',seconds:45},
} as const;
export const RESORT_LOUNGER_SEAT={offset:1.3,y:.68,z:.99,top:.50,length:2.16,width:.90} as const;
export const RESORT_CABANA={offset:.59,top:.60,length:2.20,width:2.38} as const;
export const RESORT_MASSAGE_TABLE={offset:.91,top:.825,length:2.12,width:.90} as const;
/** Visual origins are calibrated against the actual skinned meshes, not navigation roots. */
export function resortLieAnchor(center:{x:number;z:number},role:CharacterId,action:string){const side=role==='vlad'?-1:1,adjust=role==='alina'?.020:0;if(isResortMassage(action))return {x:center.x+side*RESORT_MASSAGE_TABLE.offset,y:role==='alina'?1.035:1.06,z:center.z+.98,yaw:Math.PI};const cabana=action==='resortCabana';return {x:center.x+side*(cabana?RESORT_CABANA.offset:RESORT_LOUNGER_SEAT.offset),y:(cabana?.78:.68)+adjust,z:center.z+.99,yaw:0};}
export const RESORT_SAUNA_SEAT={top:.67,z:-.70,footTop:.39,footZ:.57} as const;
export function resortRelaxSeat(center:{x:number;z:number},role:CharacterId,action:string){const {x,z}=center,side=role==='vlad'?-1:1;return action==='resortFloatingBreakfast'?{x:RESORT_WATER.pool.x+side*RESORT_FLOAT_BREAKFAST.offset,y:RESORT_FLOAT_BREAKFAST.seatTop,z:RESORT_FLOAT_BREAKFAST.seatZ,yaw:0}:action==='resortLounger'||action==='resortCabana'||isResortMassage(action)?resortLieAnchor(center,role,action):action==='resortRest'?{x:x+side*.8,y:.02,z:z+1.12,yaw:Math.PI}:action==='resortDining'?{x:x+side*.65,y:.02,z:z+.86,yaw:Math.PI}:action==='resortSwing'?{x:x+side*.57,y:.15,z,yaw:0}:{x:x+side*(action==='resortTub'?.56:.8),y:.02,z:z+(action==='resortSauna'?RESORT_SAUNA_SEAT.z:action==='resortTub'?-.43:-.7),yaw:0};}
export type ResortPairRest=keyof typeof RESORT_PAIR_REST;
export function resortPairRest(id:unknown){return typeof id==='string'&&Object.hasOwn(RESORT_PAIR_REST,id)?RESORT_PAIR_REST[id as ResortPairRest]:undefined;}
export type ResortFoodRefreshment='resortBreakfast'|'resortLunch'|'resortDinner'|GrillEatAction|IndoorEatAction|CabanaEatAction;
export function resortRestBase(action:unknown){
 if(!isResortAction(action))return;
 const d=RESORT_ACTIONS[action];
 if(d.facility==='terrace'&&(action==='resortRest'||d.meal||d.eat||d.drink))return 'resortRest';
 if(d.facility==='dining'&&(action==='resortDining'||d.eat||d.drink))return 'resortDining';
 if(d.facility==='tub'&&(action==='resortTub'||d.drink))return 'resortTub';
 if(d.facility==='jacuzzi'&&(action==='resortJacuzzi'||d.drink))return 'resortJacuzzi';
 if(d.facility==='cabana'&&(action==='resortCabana'||d.eat||d.drink))return 'resortCabana';
 if(action==='resortLounger'||action==='resortSwing')return action;
}
export function resortRestRefreshment(action:unknown):ResortDrink|ResortFoodRefreshment|undefined{
 if(!isResortAction(action)||!resortRestBase(action))return;
 const d=RESORT_ACTIONS[action];return d.drink??(d.meal||d.eat?action as ResortFoodRefreshment:undefined);
}
export function resortRestOrder(base:unknown,item:unknown):ResortAction|undefined{
 if(typeof item!=='string')return;
 if(Object.hasOwn(RESORT_DRINKS,item)){
 const prefix=base==='resortRest'?'resortTerraceDrink-':base==='resortDining'?'resortDiningDrink-':base==='resortCabana'?'resortCabanaDrink-':base==='resortTub'?'resortTubDrink-':base==='resortJacuzzi'?'resortJacuzziDrink-':undefined;
 return prefix?(prefix+item) as ResortAction:undefined;
 }
 if(isResortAction(item)&&resortRestBase(item)===base&&(RESORT_ACTIONS[item].meal||RESORT_ACTIONS[item].eat))return item;
}
export const RESORT_LABELS=Object.fromEntries(Object.entries(RESORT_ACTIONS).map(([id,d])=>[id,d.name])) as Record<ResortAction,string>;
export type ResortFacility=typeof RESORT_ACTIONS[ResortAction]['facility']|'reception'|'bar'|'grill'|'media'|'kitchen';
export const isResortAction=(x:unknown):x is ResortAction=>typeof x==='string'&&Object.hasOwn(RESORT_ACTIONS,x);
export function validResort(v:unknown):v is ResortVisit{
 const r=v as ResortVisit;if(!r||!isResortPass(r.pass)||!Number.isSafeInteger(r.from)||r.from<0||r.until!==r.from+RESORT_PASSES[r.pass].minutes||!Array.isArray(r.guests)||r.guests.length<1||r.guests.length>2||new Set(r.guests).size!==r.guests.length||!r.guests.every(x=>x==='vlad'||x==='alina')||!r.eaten||typeof r.eaten!=='object'||Array.isArray(r.eaten))return false;
 if(r.pets!==undefined&&(!Array.isArray(r.pets)||r.pets.length!==2||!r.pets.includes('verdell')||!r.pets.includes('simba')))return false;
 if(r.petSupplies!==undefined&&(!r.pets||!r.petSupplies||Object.keys(r.petSupplies).length!==2||!(['verdell','simba'] as const).every(id=>Number.isSafeInteger(r.petSupplies![id])&&r.petSupplies![id]>=0&&r.petSupplies![id]<=RESORT_FEEDER_CAPACITY)))return false;
 if(r.petCare!==undefined&&(!r.pets||!r.petCare||typeof r.petCare!=='object'||Array.isArray(r.petCare)||!Object.entries(r.petCare).every(([id,c])=>r.pets!.includes(id as import('./pets').PetId)&&!!c&&['eat','sleep','toilet'].includes(c.kind)&&Number.isSafeInteger(c.until)&&c.until>=r.from)))return false;
 const stock=(s:unknown,max:number)=>s===undefined||!!s&&typeof s==='object'&&!Array.isArray(s)&&Object.entries(s).every(([k,n])=>isResortGrill(k)&&Number.isSafeInteger(n)&&n>=0&&n<=max);
 if(!stock(r.raw,3)||!stock(r.cooked,6)||r.bar!==undefined&&(!r.bar||typeof r.bar!=='object'||Array.isArray(r.bar)||!Object.entries(r.bar).every(([k,v])=>['vlad','alina'].includes(k)&&!!v&&Number.isSafeInteger(v.day)&&v.day>=1&&Number.isSafeInteger(v.alcohol)&&v.alcohol>=0&&v.alcohol<=3)))return false;
 return Object.entries(r.eaten).every(([role,keys])=>['vlad','alina'].includes(role)&&Array.isArray(keys)&&keys.length<=9&&new Set(keys).size===keys.length&&keys.every(k=>typeof k==='string'&&/^\d+:(breakfast|lunch|dinner)$/.test(k)));
}
export function resortAccess(s:GameState,r:CharacterId){const v=s.world.resort,n=gameMinutes(s.clock);return !!v&&v.guests.includes(r)&&s.world.places[r]==='resort'&&n>=v.from&&n<v.until;}
export function resortService(s:GameState){const v=s.world.resort,n=gameMinutes(s.clock);if(!v||n<v.from||n>=v.until)return;const day=Math.floor(n/1440);for(const meal of Object.keys(RESORT_MEALS) as ResortMeal[]){const d=RESORT_MEALS[meal],start=Math.max(v.from,day*1440+d.start),end=Math.min(v.until,day*1440+d.end),delivery=start+6;if(n<start||n>=end||delivery>=end)continue;const key=day+':'+meal;return {meal,key,delivery,progress:Math.min(1,(n-start)/6),served:n>=delivery,remaining:v.guests.filter(r=>!v.eaten[r]?.includes(key))};}}
export function resortMealKey(s:GameState,r:CharacterId,meal:ResortMeal){if(!resortAccess(s,r))return;const service=resortService(s);return service?.meal===meal&&service.served&&service.remaining.includes(r)?service.key:undefined;}
export function resortFloatingDenial(s:GameState,role:CharacterId){return !resortMealKey(s,role,'breakfast')?'Завтрак сейчас недоступен или уже получен':s.money<RESORT_FLOAT_BREAKFAST.price?'Недостаточно денег на подачу в бассейн':undefined;}
export function resortAlcoholCount(s:GameState,r:CharacterId){const b=s.world.resort?.bar?.[r],d=s.dailyAlcohol?.[r];return Math.max(b?.day===s.clock.day?b.alcohol:0,d?.day===s.clock.day?d.count:0);}
export type ResortCommand={type:'resort_trip';pass:ResortPass;pets?:boolean;solo?:boolean}|{type:'resort_buy_meat';item:ResortGrill};
export function resortSwimDenial(s:GameState,role:CharacterId,lake:boolean){if(lake&&weatherAt(s.clock).temp<12)return 'Для купания в озере слишком холодно';if(s.characters[role].energy<(lake?20:15))return 'Недостаточно сил для плавания';}
export function resortSwimFrame(seconds:number,role:CharacterId,lake:boolean){const t=seconds*.38+(role==='vlad'?0:Math.PI),lane=role==='vlad'?-1:1;const w=lake?RESORT_WATER.lake:RESORT_WATER.pool,rx=lake?1.05:2.3,rz=lake?.62:.40;return {x:w.x+(lake?lane*1.65:0)+Math.sin(t)*rx,z:w.z+(lake?-2:lane*.85)+Math.cos(t)*rz,y:w.surface-.125,yaw:Math.atan2(rx*Math.cos(t),-rz*Math.sin(t))};}

export const RESORT_PEDAL={seatTop:.44,centerY:.36,centerZ:.53,radius:.105,ankleLift:.055,ankleBack:.055} as const;
export function resortPedalTarget(seconds:number,leg:0|1){const p=RESORT_PEDAL,phase=seconds*4+(leg===0?Math.PI:0);return {y:p.centerY+p.radius*Math.cos(phase)+p.ankleLift,z:p.centerZ+p.radius*Math.sin(phase)-p.ankleBack};}
export type ResortCraft='resortSup'|'resortCatamaran';
export function isResortCraft(a:unknown):a is ResortCraft{return a==='resortSup'||a==='resortCatamaran';}
export function resortCraftFrame(seconds:number,kind:ResortCraft,role:CharacterId,paired=false){
 const lake=RESORT_WATER.lake,t=Math.max(0,seconds)*.24,rx=2.35,rz=.62;
 const yaw=Math.atan2(rx*Math.cos(t),-rz*Math.sin(t)),side=role==='vlad'?-1:1;
 const x=lake.x+rx*Math.sin(t),z=lake.z+2.35+rz*Math.cos(t);
 const lane=kind==='resortSup'&&paired?side*.47:0;
 const bx=x+Math.cos(yaw)*lane,bz=z-Math.sin(yaw)*lane;
 const seat=kind==='resortCatamaran'?side*.43:0;
 return {x:bx,z:bz,y:lake.surface+.035,yaw,actorX:bx+Math.cos(yaw)*seat,actorZ:bz-Math.sin(yaw)*seat,deckY:lake.surface+(kind==='resortSup'?.22:.035+RESORT_PEDAL.seatTop),phase:t,kind};
}

/** Board at the real pier, make whole circuits, dock, then step back onto dry land. */
export function resortCraftTimeline(seconds:number,kind:ResortCraft,role:CharacterId,paired=false){
 const lake=RESORT_WATER.lake,duration=RESORT_ACTIONS[kind].seconds,side=role==='vlad'?-1:1;
 const t=Math.max(0,Math.min(duration,seconds)),board=3,transition=4,end=duration-board;
 const smooth=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
 const mix=(a:number,b:number,k:number)=>a+(b-a)*k;
 const loops=kind==='resortSup'?3:4,circuit=duration-2*(board+transition);
 const cycle=Math.max(0,Math.min(1,(t-board-transition)/circuit))*loops*Math.PI*2/.24;
 const route=resortCraftFrame(cycle,kind,role,paired),mooredX=lake.x+(kind==='resortSup'?side*1.45:0),mooredZ=lake.z+3.62;
 const launch=smooth((t-board)/transition),returning=smooth((end-t)/transition),k=Math.min(launch,returning);
 const x=mix(mooredX,route.x,k),z=mix(mooredZ,route.z,k);
 const routeYaw=Math.atan2(Math.sin(route.yaw),Math.cos(route.yaw));
 const yaw=k<1?routeYaw*k:route.yaw,seat=kind==='resortCatamaran'?side*.43:0;
 const mount=Math.min(smooth(t/board),smooth((duration-t)/board)),walking=t<board||t>end;
 const actorX=mix(lake.x+side*.43,x+Math.cos(yaw)*seat,mount);
 const actorZ=mix(7.25,z-Math.sin(yaw)*seat,mount);
 const actorY=mix(0,walking?lake.surface+.20:route.deckY,mount);
 return {...route,x,z,yaw,actorX,actorZ,actorY,walking,phase:cycle*.24,pedalTime:Math.max(0,t-board)};
}