import {validVenueCup,type VenueCup} from './venueCup132';
import {beautyActive,BEAUTY_SEAT,validHomeBeauty,type HomeBeautyRun,type HomeBeautyCommand} from './homeBeauty140';
import {npcSocialWorkOffer} from './npcWork135';
import {validBowlingCompanyOffer,type BowlingCompanyOffer} from './bowlingCompanyConsent132';
import {validGuestOuting,type GuestOuting,type GuestOutingCommand} from './guestOutings125';
import {recipeAvailability} from './recipeAvailability';
import {cookingSeconds} from './cookingProgression';
import {CONSOLE_GAMES,consoleInstalled,consoleLibrary,isConsoleGame,type ConsoleGameId} from './consoleCatalog';
import {catBlockingPerch} from './catOccupancy';
import type {CharacterId,GameState} from './protocol';
import {PET_SPEED,treatsRemaining,petApproach} from './pets';
import {feedingStation,feedingOwnerPoint} from './petFeeders';
import {DOG_BATH_OWNER,DOG_BATH_SURFACE,DOG_BATH_SECONDS} from './dogBath';
import {HOME_GUEST_LIMIT,residentialHomeOccupied,isCloseContactId,contactProfile,recordContactBond,recordContactMemory,type CloseContactId} from './closeContacts125';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND,MINUTES_PER_DAY} from './life';
import {HOME_FLOOR,HOME_PERGOLA,HOME_PERGOLA_ENTRY,HOME_PERGOLA_SEATS,HOUSE,HOUSE_WING,homeGuestSeats,homeSeat,HOME_PLACEMENTS,KITCHEN_WORK} from './home';
import {HOME_GATE_INSIDE} from './district';
import {isHomeDrink,isGrillRecipe,RECIPES,TAKEOUT,GROCERIES,type RecipeId} from './food';
import {BEAN_COFFEE,INSTANT_COFFEE,COFFEE_DRINKS,coffeeMachineTier,validCoffeeOrder,type CoffeeBlend,type CoffeeDrink} from './coffee';
import {consumeReadyPortion,readyFoodName,type ReadyFoodKind} from './readyFood';
import {addDirtyDish} from './dirtyDishes';
import {HOME_ALCOHOL,isHomeAlcohol} from './homeConsumables';
import {placeObstacles} from './locations';
import {planWalk,pointIsClear,segmentIsClear,sampleWalk,nearestClearPoint,type WalkRoute,type FloorPoint} from '../game/navigation';

export const GUEST_SPEED=1.6;
export const GUEST_STAY_MINUTES=90;
export const GUEST_MAX_STAY_MINUTES=240;
export const GUEST_EXTENSION_MINUTES=60;
export function guestExtendUntil(v:GuestVisit){return Math.min(v.endAt+GUEST_EXTENSION_MINUTES,(v.firstArrival??v.arriveAt)+GUEST_MAX_STAY_MINUTES,Math.floor(v.arriveAt/MINUTES_PER_DAY)*MINUTES_PER_DAY+23*60+30);}
export function guestCanExtend(v:GuestVisit,at:number){return v.phase==='visiting'&&!v.overnight&&at<v.endAt&&guestExtendUntil(v)>v.endAt;}
export type GuestStation='pergola'|'yardTable'|'sofa'|'table';
const outdoorGuestStation=(station:GuestStation)=>station==='pergola'||station==='yardTable';
export const guestStation=(v:GuestVisit):GuestStation=>v.station??'pergola';
export const guestSeat=(slot:0|1,station:GuestStation='pergola')=>station==='sofa'?homeGuestSeats('sofa')[slot]:station==='yardTable'?homeGuestSeats('yardTable')[slot]:station==='table'?homeGuestSeats('table')[slot]:HOME_PERGOLA_SEATS[slot];
export type GuestDogMeet={route:WalkRoute;dogPoint:FloorPoint;startAt:number;arriveAt:number;returnAt:number;endAt:number};
export type GuestDogCareKind='pet'|'brush';
export const GUEST_DOG_CARE_MINUTES={pet:5,brush:7} as const;
export type GuestDogCareTask={startAt:number;until:number;status:'pending'|'done'|'cancelled'};
export type GuestDogFeed={route:WalkRoute;bowl:FloorPoint;stationId?:number;startAt:number;arriveAt:number;returnAt:number;endAt:number;status:'pending'|'done'|'cancelled'};
export const GUEST_DOG_BATH_MINUTES=Math.ceil((DOG_BATH_SECONDS+4)*GAME_MINUTES_PER_REAL_SECOND);
export type GuestDogBath={route:WalkRoute;startAt:number;arriveAt:number;washAt:number;returnAt:number;endAt:number;status:'pending'|'done'|'cancelled'};
export type GuestOvernight={route:WalkRoute;startAt:number;arriveAt:number;returnAt:number;endAt:number;};
export type GuestMedia={role:CharacterId;taskId:number;kind:'film'|'tv'|'youtube'|'console';guest?:CloseContactId;game?:ConsoleGameId;};
export type GuestKitchen={role:CharacterId;route:WalkRoute;startAt:number;arriveAt:number;returnAt:number;endAt:number;task?:{id:number;recipe:RecipeId};result?:'done'|'cancelled'};
export type GuestHookah={role:CharacterId;taskId:number;startedAt:number};
export type GuestCatPet=GuestDogMeet&{petAt:number;status:"pending"|"done"|"cancelled"};
export type GuestVisit={beauty?:HomeBeautyRun;beautified?:true;greeting?:import('./guestGreeting128').GuestGreetingRun;greeted?:true;guestPlayed?:Partial<Record<"simba"|"verdell",true>>;catPet?:GuestCatPet;catPetted?:true;hookah?:GuestHookah;kitchen?:GuestKitchen;media?:GuestMedia;overnight?:GuestOvernight;dice?:GuestDice;dogBath?:GuestDogBath;dogFeed?:GuestDogFeed;dogCare?:Partial<Record<GuestDogCareKind,GuestDogCareTask>>;dogMeet?:GuestDogMeet;dogCalledAt?:number;dogTreat?:{startAt:number;until:number;status:'pending'|'done'|'cancelled'};station?:GuestStation;firstArrival?:number;moveFrom?:GuestStation;contact:CloseContactId;host:CharacterId;slot:0|1;phase:'expected'|'walking'|'visiting'|'leaving';route:WalkRoute;startAt:number;arriveAt:number;endAt:number;rise?:true;drink?:{item:RecipeId|CoffeeBlend|keyof typeof HOME_ALCOHOL;until:number;count:number;coffee?:true;style?:CoffeeDrink;alcohol?:true};meal?:{kind:ReadyFoodKind;item:string;until:number}};
export type GuestDiceRound={player:number;guest:number;startAt:number;until:number};
export type GuestDice={role:CharacterId;startedAt:number;expiresAt:number;status:'playing'|'done'|'cancelled';rounds:GuestDiceRound[];finishedAt?:number};
export const GUEST_DICE_ROUNDS=3;
export const GUEST_DICE_ROLL_MINUTES=3;
export function guestLikesDice(id:CloseContactId){const a=contactProfile(id).activities;return a.includes('competition')||a.includes('coop');}
export function guestDiceActive(v:GuestVisit,at:number){return v.phase==='visiting'&&v.dice?.status==='playing'&&at<v.dice.expiresAt;}
export function guestDiceRolling(v:GuestVisit,at:number){const r=v.dice?.rounds.at(-1);return guestDiceActive(v,at)&&!!r&&at<r.until;}
export function guestDiceScore(g:GuestDice,at=Infinity){const done=g.rounds.filter(r=>r.until<=at);return {player:done.filter(r=>r.player>r.guest).length,guest:done.filter(r=>r.guest>r.player).length};}
export function guestDiceReady(s:GameState,v:GuestVisit){const at=gameMinutes(s.clock);return outdoorGuestStation(guestStation(v))&&guestLikesDice(v.contact)&&v.phase==='visiting'&&at>=v.arriveAt+1&&at+12<v.endAt&&!v.dice&&!v.hookah&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at);}
function diceValue(seed:number){let n=seed|0;n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)%6+1;}
function finishGuestDice(s:GameState,v:GuestVisit,at:number,online:readonly CharacterId[]){
 const g=v.dice;if(!g||g.status!=='playing')return;
 if(v.phase!=='visiting'||!online.includes(g.role)||s.world.places[g.role]!=='home'||(s.characters[g.role].pose==='sleep'||s.characters[g.role].pose==='work')||at>=v.endAt){g.status='cancelled';g.finishedAt=at;return;}
 if(g.rounds.length===GUEST_DICE_ROUNDS&&at>=g.rounds.at(-1)!.until){g.status='done';g.finishedAt=at;
  const actor=s.characters[g.role];actor.fun=Math.min(100,actor.fun+8);actor.social=Math.min(100,actor.social+5);
  recordContactBond(s,v.contact,g.role,'activity');const score=guestDiceScore(g,at);recordContactMemory(s,v.contact,g.role,'dice','Счёт '+score.player+':'+score.guest);
 }else if(at>=g.expiresAt){g.status='cancelled';g.finishedAt=at;}
}
function validGuestDice(v:GuestVisit){
 const g=v.dice;if(g===undefined)return true;if(!g||typeof g!=='object')return false;
 const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
 if(!guestLikesDice(v.contact)||!['vlad','alina'].includes(g.role)||!integer(g.startedAt)||g.expiresAt!==g.startedAt+24||!['playing','done','cancelled'].includes(g.status)||!Array.isArray(g.rounds)||g.rounds.length>GUEST_DICE_ROUNDS)return false;
 let last=g.startedAt;
 for(const r of g.rounds){if(!r||!integer(r.startAt)||r.startAt<last||r.until!==r.startAt+GUEST_DICE_ROLL_MINUTES||r.until>g.expiresAt||![r.player,r.guest].every(n=>Number.isInteger(n)&&n>=1&&n<=6))return false;last=r.until;}
 return g.status==='playing'?v.phase==='visiting'&&g.finishedAt===undefined:integer(g.finishedAt)&&g.finishedAt>=g.startedAt&&(g.status!=='done'||g.rounds.length===GUEST_DICE_ROUNDS&&g.finishedAt>=last);
}
export type GuestVisits={version:1;items:GuestVisit[];outing?:GuestOuting;secondOuting?:GuestOuting;bowlingOffer?:BowlingCompanyOffer;venueCup?:VenueCup};
export type GuestVisitCommand=GuestGroupServingCommand144|HomeBeautyCommand|{type:'guest_greet';contact:CloseContactId}|{type:"guest_pet_play";contact:CloseContactId;pet:"verdell"|"simba"}|GuestOutingCommand|{type:'act';actionId:'yardHookahSolo';guest:CloseContactId}|{type:'guest_kitchen'|'guest_kitchen_cancel';contact:'alinaMom'}|{type:'cook';recipe:RecipeId;withMom:true}|{type:'console_play';game:ConsoleGameId;guest:CloseContactId}|{type:'guest_overnight';contact:CloseContactId}|{type:'guest_dice_start'|'guest_dice_cancel';contact:CloseContactId}|{type:'guest_dice_roll';contact:CloseContactId;round:number}|{type:'guest_invite'|'guest_depart'|'guest_extend'|'guest_cat_pet'|'guest_cat_call'|'guest_dog_call'|'guest_dog_treat'|'guest_dog_feed'|'guest_dog_bath';contact:CloseContactId}|{type:'guest_dog_care';contact:CloseContactId;action:GuestDogCareKind}|{type:'guest_drink';contact:CloseContactId;item:RecipeId}|{type:'guest_coffee';contact:CloseContactId;blend:CoffeeBlend;drink?:CoffeeDrink}|{type:'guest_meal';contact:CloseContactId;kind:ReadyFoodKind;item:string}|{type:'guest_alcohol';contact:CloseContactId;item:keyof typeof HOME_ALCOHOL}|{type:'guest_move';contact:CloseContactId;station:GuestStation};
export function guestAlcoholChoices(s:GameState,id:CloseContactId){return contactProfile(id).activities.includes('drinks')?(Object.keys(HOME_ALCOHOL) as (keyof typeof HOME_ALCOHOL)[]).filter(item=>s.pantry[item]>0).map(item=>({item,label:GROCERIES[item].name,portions:s.pantry[item]})):[];}
export const GUEST_DRINK_MINUTES=12;
export const GUEST_DRINK_LIMIT=2;
export const GUEST_MEAL_MINUTES=20;
export function guestCoffeeChoices(s:GameState,role:CharacterId){return [...INSTANT_COFFEE.filter(b=>s.pantry[b]>0).map(blend=>({blend:blend as CoffeeBlend,drink:undefined as CoffeeDrink|undefined,label:GROCERIES[blend].name,portions:s.pantry[blend]})),...(coffeeMachineTier(s,role)?BEAN_COFFEE.filter(b=>s.pantry[b]>0).flatMap(blend=>COFFEE_DRINKS.map(drink=>({blend:blend as CoffeeBlend,drink,label:drink+' · '+GROCERIES[blend].name,portions:s.pantry[blend]}))):[])];}
const validMeal=(kind:unknown,item:unknown):item is string=>typeof item==='string'&&(kind==='meal'?Object.hasOwn(RECIPES,item)&&!isHomeDrink(item):kind==='takeout'&&Object.hasOwn(TAKEOUT,item));
export function guestMealChoices(s:GameState){const items=new Map<string,{kind:ReadyFoodKind;item:string;portions:number;label:string}>();for(const b of s.readyFood)if(b.storage==='table'&&b.expiresAt>gameMinutes(s.clock)&&validMeal(b.kind,b.item)){const key=b.kind+':'+b.item,old=items.get(key);items.set(key,{kind:b.kind,item:b.item,portions:(old?.portions??0)+b.portions,label:readyFoodName(b.kind,b.item)});}return [...items.values()];}
export function guestEating(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.meal&&at<v.meal.until;}
export function guestDrinkChoices(s:GameState){const items=new Map<RecipeId,number>();for(const b of s.readyFood)if(b.kind==='meal'&&b.storage==='table'&&b.expiresAt>gameMinutes(s.clock)&&isHomeDrink(b.item)){const id=b.item as RecipeId;items.set(id,(items.get(id)??0)+b.portions);}return [...items].map(([item,portions])=>({item,portions,label:RECIPES[item].name}));}
export function guestDogCalling(s:Pick<GameState,'pets'|'clock'>,v:GuestVisit){const r=s.pets.verdell.routine;return v.phase==='visiting'&&v.dogCalledAt!==undefined&&r?.startedAt===v.dogCalledAt&&r.kind==='come'&&r.guestCaller===v.contact&&gameMinutes(s.clock)<r.until;}
export function guestDogAtMom(s:Pick<GameState,'pets'|'clock'>,v:GuestVisit){
 const p=s.pets.verdell,r=p.routine;
 const meet=v.dogMeet,at=gameMinutes(s.clock);
 return guestDogCalling(s,v)&&!!r?.goal&&Math.hypot(p.position.x-r.goal.x,p.position.z-r.goal.z)<.10&&(meet?at>=meet.arriveAt&&at<meet.returnAt&&same(r.goal,meet.dogPoint):Math.hypot(p.position.x-guestSeat(v.slot,guestStation(v)).position.x,p.position.z-guestSeat(v.slot,guestStation(v)).position.z)<1.9);
}
export function guestDogTreatActive(v:GuestVisit,at:number){return v.phase==='visiting'&&v.dogTreat?.status==='pending'&&at>=v.dogTreat.startAt&&at<v.dogTreat.until;}
export function guestDogCareBusy(v:GuestVisit){return v.dogTreat?.status==='pending'||v.dogCare?.pet?.status==='pending'||v.dogCare?.brush?.status==='pending';}
export function guestDogCareReady(s:GameState,v:GuestVisit,action:GuestDogCareKind){const at=gameMinutes(s.clock);return (action==='pet'||v.contact==='alinaMom')&&!!v.dogMeet&&guestDogAtMom(s,v)&&!guestDogCareBusy(v)&&!v.dogCare?.[action]&&at+GUEST_DOG_CARE_MINUTES[action]+2<v.dogMeet.returnAt&&!guestDrinking(v,at)&&!guestEating(v,at);}
export function guestDogTreatReady(s:GameState,v:GuestVisit){return guestDogAtMom(s,v)&&!guestDogCareBusy(v)&&!v.dogTreat&&treatsRemaining(s.pets.verdell,s.clock.day)>0&&!guestDrinking(v,gameMinutes(s.clock))&&!guestEating(v,gameMinutes(s.clock));}
export function guestDrinking(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.drink&&at<v.drink.until;}
export const initialGuestVisits=():GuestVisits=>({version:1,items:[]});
export const guestVisits=(s:Pick<GameState,'guestVisits'>)=>s.guestVisits??initialGuestVisits();
const length=(r:WalkRoute)=>r.path.reduce((d,p,i)=>d+Math.hypot(p.x-(r.path[i-1]??r.from).x,p.z-(r.path[i-1]??r.from).z),0);
const duration=(r:WalkRoute)=>Math.max(1,Math.ceil(length(r)*GAME_MINUTES_PER_REAL_SECOND/GUEST_SPEED));
const blocks=(s:GameState)=>placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
export const guestMeetingPoint=(slot:0|1,station:GuestStation='pergola')=>guestSeat(slot,station).approach;
const same=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z)<.03;
function routeTo(s:GameState,from:FloorPoint,to:FloorPoint,outside=false){
 const obs=outside?[...blocks(s),{minX:HOUSE.minX,maxX:HOUSE_WING.maxX,minZ:HOUSE.minZ,maxZ:HOUSE.maxZ}]:blocks(s);
 if(!pointIsClear(from,obs,HOME_FLOOR)||!pointIsClear(to,obs,HOME_FLOOR))return null;
 const r=planWalk(from,to,obs,HOME_FLOOR);
 return r&&same(r.from,from)&&same(r.path.at(-1)??r.from,to)?r:null;
}
export function guestCatPetActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.catPet&&at>=v.catPet.startAt&&at<v.catPet.endAt;}
export function guestDogMeetActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.dogMeet&&at>=v.dogMeet.startAt&&at<v.dogMeet.endAt;}
export function planGuestDogMeet(s:GameState,v:GuestVisit,at:number){
 const station=guestStation(v),slot=v.slot;
 if(!outdoorGuestStation(station))return null;
 const point=station==='pergola'?{x:HOME_PERGOLA.x+(slot===0?-3.05:3.05),z:HOME_PERGOLA.z}:{x:slot===0?-4.6:-.45,z:10.1};
 const route=routeTo(s,guestMeetingPoint(slot,station),point,true);
 if(!route)return null;
 return {route,dogPoint:{x:point.x,z:point.z+.76},startAt:at,arriveAt:at+1+duration(route)};
}
export function guestDogMeetReturnDuration(m:Pick<GuestDogMeet,'route'>){return duration(m.route)+1;}
export function guestDogFeedActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.dogFeed&&at>=v.dogFeed.startAt&&at<v.dogFeed.endAt;}
export function guestDogBathActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.dogBath&&at>=v.dogBath.startAt&&at<v.dogBath.endAt;}
export function guestDogBathWashing(v:GuestVisit,at:number){const b=v.dogBath;return guestDogBathActive(v,at)&&b?.status==='pending'&&at>=b.washAt&&at<b.washAt+GUEST_DOG_BATH_MINUTES;}
export function guestOvernightActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.overnight&&at<v.overnight.endAt;}
export function guestSofaReserved(s:Pick<GameState,'guestVisits'>){return !!s.guestVisits?.items.some(v=>v.phase==='visiting'&&v.overnight);}
export function guestLivingRoomOccupied(s:Pick<GameState,'guestVisits'>){return !!s.guestVisits?.items.some(v=>guestStation(v)==='sofa'||v.moveFrom==='sofa');}
export function guestDiningOccupied(s:Pick<GameState,'guestVisits'>){return !!s.guestVisits?.items.some(v=>guestStation(v)==='table'||v.moveFrom==='table');}
export function guestDiningReady(s:GameState,v:GuestVisit){return !s.furnishing.soldFixtures?.includes('table')&&!v.overnight&&pointIsClear(guestMeetingPoint(v.slot,'table'),blocks(s),HOME_FLOOR);}
export function guestLivingRoomReady(s:GameState,v:GuestVisit){return !s.furnishing.soldFixtures?.includes('sofa')&&!guestSofaReserved(s)&&catBlockingPerch(s)?.key!=='starter:sofa'&&!v.overnight;}
export function guestHookahReady(s:GameState,role:CharacterId,id:CloseContactId){const v=guestVisits(s).items.find(v=>v.contact===id),at=gameMinutes(s.clock);return !!v&&contactProfile(id).activities.includes('hookah')&&s.world.places[role]==='home'&&v.phase==='visiting'&&guestStation(v)==='yardTable'&&at>=v.arriveAt+1&&at<v.endAt&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)&&!guestDiceActive(v,at)&&!guestVisits(s).items.some(g=>g.contact!==id&&g.hookah);}
export function syncGuestHookah(s:GameState,active:readonly {role:CharacterId;taskId:number;guest:CloseContactId}[]){const at=gameMinutes(s.clock);for(const v of guestVisits(s).items){const a=active.find(a=>a.guest===v.contact&&guestHookahReady(s,a.role,a.guest));if(a){if(v.hookah?.taskId!==a.taskId||v.hookah.role!==a.role)v.hookah={role:a.role,taskId:a.taskId,startedAt:Math.floor(at)};}else delete v.hookah;}}
export function guestLikesMedia(id:CloseContactId,kind:GuestMedia['kind']){const a=contactProfile(id).activities;return kind==='console'?a.includes('coop')||a.includes('competition')||id==='vanya':a.includes('film')||id==='vanya';}
export function guestConsoleChoices(s:GameState,id:CloseContactId){const a=contactProfile(id).activities;return consoleLibrary(s).filter(game=>consoleInstalled(s,CONSOLE_GAMES[game].console)&&(CONSOLE_GAMES[game].mode==='coop'?a.includes('coop')||id==='vanya':CONSOLE_GAMES[game].mode==='versus'?a.includes('competition')||a.includes('coop')||id==='vanya':false));}
export function guestConsoleReady(s:GameState,role:CharacterId,id:CloseContactId,game:ConsoleGameId){
 const v=guestVisits(s).items.find(v=>v.contact===id),at=gameMinutes(s.clock);
 return !!v&&s.world.places[role]==='home'&&v.phase==='visiting'&&guestStation(v)==='sofa'&&at>=v.arriveAt+1&&at<v.endAt&&!v.overnight&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)&&!guestSofaReserved(s)&&!s.furnishing.soldFixtures?.includes('sofa')&&guestConsoleChoices(s,id).includes(game);
}
export function syncGuestMedia(s:GameState,active:readonly GuestMedia[]){const at=gameMinutes(s.clock);for(const v of s.guestVisits?.items??[]){const m=guestStation(v)==='sofa'&&v.phase==='visiting'&&at>=v.arriveAt+1&&at<v.endAt&&!v.overnight&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)?active.find(a=>a.guest===v.contact||(!a.guest&&guestLikesMedia(v.contact,a.kind)))??active.find(a=>a.kind==='console'&&guestLikesMedia(v.contact,'console')):undefined;if(m)v.media=m.guest&&m.guest!==v.contact?{role:m.role,taskId:m.taskId,kind:m.kind}:{...m};else delete v.media;}}
export function completeGuestMedia(s:GameState,role:CharacterId,taskId:number){for(const v of s.guestVisits?.items??[]){if(v.media?.role!==role||v.media.taskId!==taskId)continue;const m=v.media;delete v.media;if(v.phase!=='visiting'||guestStation(v)!=='sofa'||gameMinutes(s.clock)>=v.endAt)continue;s.characters[role].social=Math.min(100,s.characters[role].social+3);recordContactBond(s,v.contact,role,'activity');recordContactMemory(s,v.contact,role,m.kind,m.kind==='console'&&m.game?CONSOLE_GAMES[m.game].name:undefined);}}
export function guestKitchenActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.kitchen&&at<v.kitchen.endAt;}
export function guestKitchenReserved(s:GameState){return guestVisits(s).items.some(v=>guestKitchenActive(v,gameMinutes(s.clock)));}
export function guestKitchenReady(s:GameState,v:GuestVisit){const at=gameMinutes(s.clock);return v.contact==='alinaMom'&&v.phase==='visiting'&&at>=v.arriveAt+1&&at<v.endAt&&!v.kitchen&&!v.media&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)&&v.endAt-at>=30;}
export function guestKitchenCanCook(s:GameState,role:CharacterId,recipe:RecipeId){const v=guestVisits(s).items.find(v=>v.contact==='alinaMom'),k=v?.kitchen,at=gameMinutes(s.clock);return !!v&&!!k&&v.phase==='visiting'&&k.role===role&&s.world.places[role]==='home'&&at>=k.arriveAt&&at<k.returnAt&&!k.result&&!isHomeDrink(recipe)&&!isGrillRecipe(recipe)&&(k.task?.recipe===recipe||!k.task&&at+Math.ceil(cookingSeconds(recipe)*GAME_MINUTES_PER_REAL_SECOND)+3<k.returnAt)&&recipeAvailability(s,role,recipe).available;}
export function guestKitchenRecipes(s:GameState,role:CharacterId){return (Object.keys(RECIPES) as RecipeId[]).filter(r=>guestKitchenCanCook(s,role,r));}
export function syncGuestKitchen(s:GameState,active:readonly {role:CharacterId;id:number;recipe:RecipeId}[]){const v=guestVisits(s).items.find(v=>v.contact==='alinaMom'),k=v?.kitchen,at=gameMinutes(s.clock);if(!v||!k||k.result||v.phase!=='visiting'||at<k.arriveAt||at>=k.returnAt)return;const task=active.find(a=>a.role===k.role);if(task)k.task={id:task.id,recipe:task.recipe};else if(k.task){delete k.task;k.result='cancelled';k.returnAt=at;k.endAt=at+duration(k.route)+1;}}
export function completeGuestKitchen(s:GameState,role:CharacterId,id:number){const v=guestVisits(s).items.find(v=>v.contact==='alinaMom'),k=v?.kitchen,at=gameMinutes(s.clock);if(!v||!k||k.result||k.role!==role||k.task?.id!==id||at>=k.returnAt)return;const recipe=k.task.recipe;k.result='done';delete k.task;k.returnAt=at;k.endAt=at+duration(k.route)+1;s.characters[role].social=Math.min(100,s.characters[role].social+5);recordContactBond(s,'alinaMom',role,'activity');recordContactMemory(s,'alinaMom',role,'cooking',RECIPES[recipe].name);}
export function guestGreetingActive(v:GuestVisit,at:number){return v.phase==='visiting'&&!!v.greeting&&at>=v.greeting.startAt&&at<v.greeting.endAt;}
export function guestAwayFromSeat(v:GuestVisit,at:number){return beautyActive(v,at)||guestGreetingActive(v,at)||guestCatPetActive(v,at)||guestKitchenActive(v,at)|| guestOvernightActive(v,at)|| guestDogMeetActive(v,at)||guestDogFeedActive(v,at)||guestDogBathActive(v,at);}
export function guestDogBathReady(s:GameState,v:GuestVisit){const at=gameMinutes(s.clock),p=s.pets.verdell;return v.contact==='alinaMom'&&!s.pets.verdell.routine?.guestCaller&&!guestVisits(s).items.some(g=>g.catPet&&at<g.catPet.endAt||g.dogMeet&&at<g.dogMeet.endAt||g.dogFeed?.status==='pending')&&v.phase==='visiting'&&at>=v.arriveAt+1&&!v.dogBath&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)&&!s.world.dogWalker&&(p.cleanliness??100)<95&&p.satiety>=20&&p.energy>=15&&p.bladder>=18&&!['eat','toilet','bath','sleep','bedTogether'].includes(p.routine?.kind??'')&&!p.routine?.training;}
export function planGuestDogBath(s:GameState,v:GuestVisit,at:number,dogArrival:number):GuestDogBath|null{
 const route=routeTo(s,guestMeetingPoint(v.slot,guestStation(v)),{x:DOG_BATH_OWNER.x+.10,z:DOG_BATH_SURFACE.z})??routeTo(s,guestMeetingPoint(v.slot,guestStation(v)),DOG_BATH_OWNER);if(!route)return null;
 const arriveAt=at+1+duration(route),washAt=Math.max(arriveAt,dogArrival),returnAt=washAt+GUEST_DOG_BATH_MINUTES+2,endAt=returnAt+duration(route)+1;
 return endAt<v.endAt?{route,startAt:at,arriveAt,washAt,returnAt,endAt,status:'pending'}:null;
}
export function planGuestDogFeed(s:GameState,v:GuestVisit,at:number):GuestDogFeed|null{
 const station=feedingStation(s.furnishing,'verdell'),from=guestMeetingPoint(v.slot,guestStation(v)),obs=blocks(s);
 const point=station.item?feedingOwnerPoint(station,from,obs,HOME_FLOOR):petApproach(station.point,obs,HOME_FLOOR);
 if(!point)return null;
 // A small bowl needs a closer pouring stance than a tall feeder cabinet.
 const distance=Math.hypot(point.x-station.point.x,point.z-station.point.z),reach=Math.min(distance,station.model?.capacity ? .78 : .62);
 const closer={x:station.point.x+(point.x-station.point.x)*reach/Math.max(distance,.001),z:station.point.z+(point.z-station.point.z)*reach/Math.max(distance,.001)};
 const route=routeTo(s,from,closer)??routeTo(s,from,point);if(!route)return null;
 const arriveAt=at+1+duration(route),returnAt=arriveAt+5,endAt=returnAt+duration(route)+1;
 return endAt<v.endAt?{route,bowl:{...station.point},...(station.item?{stationId:station.item.id}:{}),startAt:at,arriveAt,returnAt,endAt,status:'pending'}:null;
}
export function guestDogFeedReady(s:GameState,v:GuestVisit){const at=gameMinutes(s.clock);return v.contact==='alinaMom'&&!s.pets.verdell.routine?.guestCaller&&!guestVisits(s).items.some(g=>g.catPet&&at<g.catPet.endAt||g.dogMeet&&at<g.dogMeet.endAt||g.dogBath?.status==='pending')&&v.phase==='visiting'&&at>=v.arriveAt+1&&!v.dogFeed&&!guestAwayFromSeat(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)&&!s.world.dogWalker&&s.petBowls.verdell===0&&(s.petFood.verdell>0||!!s.pets.verdell.feederReserve?.length);}
export function guestOvernightReady(s:GameState,v:GuestVisit){const at=gameMinutes(s.clock);return v.contact==='vityok'&&guestStation(v)!=='sofa'&&v.phase==='visiting'&&at<v.endAt&&at>=v.arriveAt+1&&s.clock.minute>=21*60&&s.clock.minute<23*60+30&&!v.overnight&&!guestSofaReserved(s)&&!guestLivingRoomOccupied(s)&&!s.furnishing.soldFixtures?.includes('sofa')&&catBlockingPerch(s)?.key!=='starter:sofa'&&!guestDrinking(v,at)&&!guestEating(v,at)&&!guestDiceActive(v,at);}
export const GUEST_SLEEP_APPROACH=homeSeat('sofa','vlad').approach;
export const GUEST_SLEEP_TOP=.849;
function planOvernight(s:GameState,v:GuestVisit,at:number):GuestOvernight|null{const route=routeTo(s,guestMeetingPoint(v.slot,guestStation(v)),GUEST_SLEEP_APPROACH);if(!route)return null;const arriveAt=at+1+duration(route),returnAt=(Math.floor(at/MINUTES_PER_DAY)+1)*MINUTES_PER_DAY+8*60;return {route,startAt:at,arriveAt,returnAt,endAt:returnAt+duration(route)+2};}
function meetPose(m:Pick<GuestDogMeet,'route'|'startAt'|'returnAt'>,at:number){
 const returning=at>=m.returnAt;
 const route=returning?{from:m.route.path.at(-1)??m.route.from,path:[m.route.from,...m.route.path.slice(0,-1)].reverse()}:m.route;
 const elapsed=Math.max(0,at-(returning?m.returnAt:m.startAt+1));
 const r=sampleWalk(route,elapsed*GUEST_SPEED/GAME_MINUTES_PER_REAL_SECOND),p=r.from,next=r.path[0];
 return {x:p.x,z:p.z,yaw:next?Math.atan2(next.x-p.x,next.z-p.z):0,moving:!!next};
}
export function guestPose(v:GuestVisit,at:number){
 if(beautyActive(v,at)){const b=v.beauty!,p=meetPose(b,at);return !p.moving&&at>=b.arriveAt&&at<b.returnAt?{...p,yaw:BEAUTY_SEAT.yaw}:p;}
 if(guestGreetingActive(v,at)){const g=v.greeting!,p=meetPose(g,at);return !p.moving&&at>=g.arriveAt&&at<g.returnAt?{...p,yaw:g.plan.guestYaw}:p;}
 if(guestKitchenActive(v,at)){const k=v.kitchen!,p=meetPose(k,at);return !p.moving&&at>=k.arriveAt&&at<k.returnAt?{...p,yaw:Math.atan2(KITCHEN_WORK.tidy.target.x-p.x,KITCHEN_WORK.tidy.target.z-p.z)}:p;}
 if(guestOvernightActive(v,at)){const o=v.overnight!;return meetPose({...o,returnAt:o.returnAt+1},at);}
 if(guestCatPetActive(v,at))return meetPose(v.catPet!,at);
 if(guestDogMeetActive(v,at))return meetPose(v.dogMeet!,at);
 if(guestDogBathActive(v,at)){const b=v.dogBath!,p=meetPose(b,at);return !p.moving&&at>=b.arriveAt&&at<b.returnAt?{...p,yaw:Math.atan2(DOG_BATH_SURFACE.x-p.x,DOG_BATH_SURFACE.z-p.z)}:p;}
 if(guestDogFeedActive(v,at)){const f=v.dogFeed!,p=meetPose(f,at);return !p.moving&&at>=f.arriveAt&&at<f.returnAt?{...p,yaw:Math.atan2(f.bowl.x-p.x,f.bowl.z-p.z)}:p;}
 if(v.phase==='expected'||at<v.startAt)return null;
 const r=sampleWalk(v.route,Math.max(0,at-v.startAt-(v.rise?1:0))*GUEST_SPEED/GAME_MINUTES_PER_REAL_SECOND),p=r.from,next=r.path[0];
 const moving=(v.phase==='walking'||v.phase==='leaving')&&!!next;
 return {x:p.x,z:p.z,yaw:moving?Math.atan2(next.x-p.x,next.z-p.z):v.slot===0?Math.PI/2:-Math.PI/2,moving};
}
/** Render-only seat transition. Navigation always uses the clear approach point. */
export function guestVisualPose(v:GuestVisit,at:number){
 const p=guestPose(v,at);if(!p)return null;
 if(beautyActive(v,at)){const b=v.beauty!;if(at>=b.arriveAt&&at<b.returnAt){const u=Math.max(0,Math.min(1,at-b.arriveAt,b.returnAt-at)),t=u*u*(3-2*u);return {...p,x:p.x+(BEAUTY_SEAT.x-p.x)*t,z:p.z+(BEAUTY_SEAT.z-p.z)*t,yaw:BEAUTY_SEAT.yaw,moving:false,seated:t,seatTop:BEAUTY_SEAT.seatTop,sleeping:0};}}
 if(guestOvernightActive(v,at)){
  const o=v.overnight!;
  if(at>=o.arriveAt&&at<o.returnAt+1){
   const b=Math.max(0,Math.min(1,at-o.arriveAt,o.returnAt+1-at)),t=b*b*(3-2*b);
   return {...p,x:p.x+(HOME_PLACEMENTS.sofa.x+.85-p.x)*t,z:p.z+(HOME_PLACEMENTS.sofa.z-.16-p.z)*t,yaw:0,moving:false,seated:0,seatTop:GUEST_SLEEP_TOP,sleeping:t};
  }
 }
 const seat=guestSeat(v.slot,v.phase==='walking'&&v.moveFrom?v.moveFrom:guestStation(v));
 const meet=beautyActive(v,at)?v.beauty:guestGreetingActive(v,at)?v.greeting:guestCatPetActive(v,at)?v.catPet:guestKitchenActive(v,at)?v.kitchen:guestOvernightActive(v,at)?v.overnight:guestDogMeetActive(v,at)?v.dogMeet:guestDogFeedActive(v,at)?v.dogFeed:guestDogBathActive(v,at)?v.dogBath:undefined;
 const blend=meet?Math.max(0,Math.min(1,Math.max(1-(at-meet.startAt),at-(meet.endAt-1)))):v.phase==='visiting'?Math.max(0,Math.min(1,at-v.arriveAt)):(v.phase==='leaving'||v.phase==='walking'&&v.moveFrom)&&v.rise?Math.max(0,Math.min(1,1-(at-v.startAt))):0;
 if(blend<=0)return {...p,seated:0,seatTop:seat.seatTop,sleeping:0};
 const t=blend*blend*(3-2*blend);
 return {x:p.x+(seat.position.x-p.x)*t,z:p.z+(seat.position.z-p.z)*t,yaw:seat.yaw,moving:false,seated:t,seatTop:seat.seatTop,sleeping:0};
}
function beginDeparture(s:GameState,v:GuestVisit,at:number):boolean{
 if(v.phase==='expected')return false;
 if(v.phase==='leaving')return true;
 const p=guestPose(v,at);if(!p)return false;
 if(v.overnight&&at>=v.overnight.arriveAt){if(at<v.overnight.returnAt){v.overnight.returnAt=at;v.overnight.endAt=at+duration(v.overnight.route)+2;v.endAt=v.overnight.endAt;}return true;}
 const elapsed=Math.max(0,at-v.startAt)*GUEST_SPEED/GAME_MINUTES_PER_REAL_SECOND;
 const distance=Math.min(length(v.route),elapsed),remaining=sampleWalk(v.route,distance).path;
 const passed=v.route.path.slice(0,v.route.path.length-remaining.length);
 const stops=[p,...passed.reverse(),v.route.from].filter((q,i,a)=>i===0||!same(q,a[i-1]));
 const segments=stops.slice(1).map((to,i)=>routeTo(s,stops[i],to));
 const activeMeet=guestAwayFromSeat(v,at);
 const route=v.firstArrival!==undefined||activeMeet?routeTo(s,p,HOME_GATE_INSIDE,!guestDogFeedActive(v,at)&&!guestDogBathActive(v,at)&&!v.overnight&&!v.kitchen&&!v.beauty&&outdoorGuestStation(guestStation(v))&&(!v.moveFrom||outdoorGuestStation(v.moveFrom))):segments.every(r=>r!==null)?{from:p,path:segments.flatMap(r=>r!.path)}:null;
 if(!route||!same(route.path.at(-1)??route.from,HOME_GATE_INSIDE))return false;
 if(v.dice?.status==='playing'){v.dice.status='cancelled';v.dice.finishedAt=at;}
 if(v.dogTreat?.status==='pending')v.dogTreat.status='cancelled';
 for(const a of ['pet','brush'] as const)if(v.dogCare?.[a]?.status==='pending')v.dogCare[a]!.status='cancelled';
 const rise=v.phase==='visiting'&&(!activeMeet||same(p,guestMeetingPoint(v.slot,guestStation(v))))||!!v.moveFrom&&at===v.startAt;delete v.overnight;delete v.hookah;delete v.kitchen;delete v.media;delete v.dogMeet;delete v.catPet;delete v.greeting;delete v.beauty;if(v.dogFeed?.status==='pending')v.dogFeed.status='cancelled';if(v.dogBath?.status==='pending')v.dogBath.status='cancelled';if(v.moveFrom&&rise)v.station=v.moveFrom;delete v.moveFrom;v.route=route;v.phase='leaving';v.startAt=at;v.rise=rise?true:undefined;v.arriveAt=at+duration(route)+(rise?1:0);v.endAt=v.arriveAt;
 return true;
}
export function advanceGuestVisits(s:GameState,online:readonly CharacterId[]){
 const cancelOrphanCall=()=>{const p=s.pets.verdell,r=p.routine;if(r?.guestCaller&&!s.guestVisits?.items.some(v=>v.contact===r.guestCaller&&v.phase==='visiting'&&(r.kind==='bath'?v.dogBath?.startAt===r.startedAt&&v.dogBath.status!=='cancelled'&&gameMinutes(s.clock)<v.dogBath.returnAt:v.dogCalledAt===r.startedAt&&(!v.dogMeet||gameMinutes(s.clock)<v.dogMeet.returnAt)))){p.position=sampleWalk(r.route,Math.max(0,gameMinutes(s.clock)-r.startedAt)*PET_SPEED.verdell/GAME_MINUTES_PER_REAL_SECOND).from;delete p.routine;}};
 if(!s.guestVisits?.items.length){cancelOrphanCall();return;}
 const at=gameMinutes(s.clock),hasHost=online.some(r=>s.world.places[r]==='home');
 const obs=blocks(s);
 s.guestVisits.items=s.guestVisits.items.filter(v=>{
  if(v.phase==='expected'&&at<v.startAt)return hasHost;
  if(v.phase==='expected')v.phase='walking';
  if(v.phase==='walking'&&at>=v.arriveAt){v.phase='visiting';delete v.moveFrom;delete v.rise;}
  if(v.phase==='leaving'&&at>=v.arriveAt)return false;
  finishGuestDice(s,v,at,online);
  if(v.kitchen&&at>=v.kitchen.endAt)delete v.kitchen;
  if(v.overnight&&at>=v.overnight.endAt)delete v.overnight;
  if(v.catPet&&at>=v.catPet.endAt)delete v.catPet;
  if(v.dogMeet&&at>=v.dogMeet.endAt)delete v.dogMeet;
  if(v.greeting&&at>=v.greeting.endAt+3)delete v.greeting;if(v.beauty&&at>=v.beauty.endAt+3)delete v.beauty;
  const pose=guestPose(v,at);
  if(!pose||!pointIsClear(pose,obs,HOME_FLOOR))return false;
  // Do not continue through newly placed furniture.
  if(guestAwayFromSeat(v,at)){const r=beautyActive(v,at)?v.beauty!.route:guestGreetingActive(v,at)?v.greeting!.route:guestCatPetActive(v,at)?v.catPet!.route:guestKitchenActive(v,at)?v.kitchen!.route:guestOvernightActive(v,at)?v.overnight!.route:guestDogMeetActive(v,at)?v.dogMeet!.route:guestDogFeedActive(v,at)?v.dogFeed!.route:v.dogBath!.route;let from=r.from;for(const to of r.path){if(!segmentIsClear(from,to,obs,HOME_FLOOR))return beginDeparture(s,v,at);from=to;}}
  if(v.phase==='walking'||v.phase==='leaving'){
   const rem=sampleWalk(v.route,Math.max(0,at-v.startAt-(v.rise?1:0))*GUEST_SPEED/GAME_MINUTES_PER_REAL_SECOND);
   let from=rem.from;
   for(const to of rem.path){if(!segmentIsClear(from,to,obs,HOME_FLOOR))return false;from=to;}
  }
  if(v.phase!=='leaving'&&((!hasHost&&!v.overnight)||at>=v.endAt))return beginDeparture(s,v,at);
  return true;
 });
 cancelOrphanCall();
}
export type GuestGroupServing144={contact:CloseContactId;kind:ReadyFoodKind;item:string};
export type GuestGroupServingCommand144={type:'guest_group_serve144';contact:CloseContactId;course:'food'|'drink';servings:GuestGroupServing144[]}|{type:'guest_group_move144';contact:CloseContactId;station:GuestStation};
type GuestVisitResult144={ok:true;state:GameState}|{ok:false;reason:string};
/** Reuse the authoritative individual service rules. Work exclusively on a
 * detached state so a rejected second guest never consumes the first portion. */
function applyGuestGroupServing144(source:GameState,role:CharacterId,c:Record<string,unknown>,confirmedGuestSeat:boolean):GuestVisitResult144{
 const deny=(reason:string)=>({ok:false as const,reason});
 if(!confirmedGuestSeat||source.world.places[role]!=='home')return deny('Сначала сядьте рядом с гостями');
 const at=gameMinutes(source.clock),party=guestVisits(source).items.filter(v=>v.phase==='visiting'&&at>=v.arriveAt+1&&at<v.endAt);
 if(party.length!==2||guestStation(party[0])!==guestStation(party[1])||!party.some(v=>v.contact===c.contact))return deny('Оба гостя должны сидеть вместе');
 if(c.type==='guest_group_move144'){
  let state=source;
  for(const v of party){const r=applyGuestVisit(state,role,{type:'guest_move',contact:v.contact,station:c.station},true);if(!r.ok)return r;state=r.state;}
  return {ok:true,state};
 }
 if(c.course!=='food'&&c.course!=='drink'||!Array.isArray(c.servings)||c.servings.length!==2)return deny('Выбери по одному угощению для каждого гостя');
 let state=source;const seen=new Set<CloseContactId>();
 for(const row of c.servings){
  if(!row||typeof row!=='object'||!isCloseContactId(row.contact)||seen.has(row.contact)||!party.some(v=>v.contact===row.contact)||typeof row.item!=='string')return deny('Неверный состав угощения');
  seen.add(row.contact);
  if(c.course==='drink'&&(row.kind!=='meal'||!isHomeDrink(row.item)))return deny('Выбери готовые напитки');
  const result=applyGuestVisit(state,role,c.course==='food'?{type:'guest_meal',contact:row.contact,kind:row.kind,item:row.item}:{type:'guest_drink',contact:row.contact,item:row.item},true);
  if(!result.ok)return result;state=result.state;
 }
 return {ok:true as const,state};
}
export function guestGroupServingOptions144(s:GameState,role:CharacterId,course:'food'|'drink'){
 const at=gameMinutes(s.clock),party=guestVisits(s).items.filter(v=>v.phase==='visiting'&&at>=v.arriveAt+1&&at<v.endAt);
 if(party.length!==2||s.world.places[role]!=='home'||guestStation(party[0])!==guestStation(party[1]))return;
 if(party.some(v=>guestAwayFromSeat(v,at)||guestDrinking(v,at)||guestEating(v,at)||v.hookah||v.media?.guest===v.contact||guestDiceActive(v,at)||v.dogTreat?.status==='pending'||(course==='food'?!!v.meal||at+GUEST_MEAL_MINUTES>v.endAt:(v.drink?.count??0)>=GUEST_DRINK_LIMIT||at+GUEST_DRINK_MINUTES>v.endAt)))return;
 const choices=course==='food'?guestMealChoices(s):guestDrinkChoices(s).map(d=>({...d,kind:'meal' as const}));
 return {guests:party.sort((a,b)=>a.slot-b.slot),choices};
}

export function applyGuestVisit(source:GameState,role:CharacterId,c:Record<string,unknown>,confirmedGuestSeat=false,sofaBusy=false,kitchenBusy=false):GuestVisitResult144{
 if(c.type==='guest_group_serve144'||c.type==='guest_group_move144')return applyGuestGroupServing144(source,role,c,confirmedGuestSeat);
 if(!isCloseContactId(c.contact)||!['guest_invite','guest_depart','guest_extend','guest_drink','guest_coffee','guest_meal','guest_alcohol','guest_move','guest_dice_start','guest_dice_roll','guest_dice_cancel','guest_overnight','guest_kitchen','guest_kitchen_cancel'].includes(String(c.type)))return {ok:false as const,reason:'Неизвестный гость'};
 const s=structuredClone(source),visits=s.guestVisits??=initialGuestVisits(),at=gameMinutes(s.clock),id=c.contact;
 const existing=visits.items.find(v=>v.contact===id);
 if(existing&&guestGreetingActive(existing,at)&&c.type!=='guest_depart'&&c.type!=='guest_extend')return {ok:false as const,reason:'Гость сейчас приветствует друга'};
 if(c.type==='guest_invite'&&npcSocialWorkOffer(id,at).kind==='away')return {ok:false as const,reason:'Друг в командировке, пока можно написать или позвонить'};
 if(c.type==='guest_invite'&&residentialHomeOccupied(s,id))return {ok:false as const,reason:'У друга сейчас гости'};
 if(c.type==='guest_invite'&&(s.pub?.guests?.some(g=>g.contact===id)||s.coffeehouse?.guests.some(g=>g.contact===id)))return {ok:false as const,reason:'Друг уже в пабе'};
 if(c.type==='guest_invite'&&(visits.outing?.contact===id||visits.secondOuting?.contact===id))return {ok:false as const,reason:'Вы уже договорились о встрече вне дома'};
 if(c.type==='guest_kitchen_cancel'){const k=existing?.kitchen;if(!existing||!k||k.role!==role||source.world.places[role]!=='home'||k.result||at<k.arriveAt||at>=k.returnAt)return {ok:false as const,reason:'Мама ещё в пути или уже возвращается'};delete k.task;k.result='cancelled';k.returnAt=at;k.endAt=at+duration(k.route)+1;
 }else if(c.type==='guest_kitchen'){
  if(!existing||source.world.places[role]!=='home'||!confirmedGuestSeat||kitchenBusy||guestKitchenReserved(s)||!guestKitchenReady(s,existing))return {ok:false as const,reason:'Сначала сядьте рядом с мамой и освободите кухню'};
  const route=routeTo(s,guestMeetingPoint(existing.slot,guestStation(existing)),KITCHEN_WORK.tidy.position);if(!route)return {ok:false as const,reason:'Нет свободного прохода к кухне'};
  const arriveAt=at+duration(route)+1,returnAt=existing.endAt-duration(route)-2;if(returnAt<arriveAt+10)return {ok:false as const,reason:'Продлите визит мамы'};
  existing.kitchen={role,route,startAt:at,arriveAt,returnAt,endAt:returnAt+duration(route)+1};
 }else if(c.type==='guest_overnight'){
  if(!existing||source.world.places[role]!=='home'||!confirmedGuestSeat||sofaBusy||!guestOvernightReady(s,existing))return {ok:false as const,reason:'Витёк может остаться после 21:00, если диван свободен и вы рядом'};
  const overnight=planOvernight(s,existing,at);if(!overnight)return {ok:false as const,reason:'Проход к дивану закрыт'};
  existing.overnight=overnight;existing.endAt=overnight.endAt;
 }else if(c.type==='guest_dice_start'||c.type==='guest_dice_roll'||c.type==='guest_dice_cancel'){
  if(!existing||source.world.places[role]!=='home'||!confirmedGuestSeat)return {ok:false as const,reason:'Сначала сядьте рядом с гостем'};
  const g=existing.dice;
  if(c.type==='guest_dice_start'){
   if(!guestDiceReady(s,existing))return {ok:false as const,reason:'Гость пока не готов к игре'};
   if(visits.items.some(v=>guestDiceActive(v,at)&&guestStation(v)===guestStation(existing)))return {ok:false as const,reason:'На столе уже идёт игра'};
   existing.dice={role,startedAt:Math.floor(at),expiresAt:Math.floor(at)+24,status:'playing',rounds:[]};
  }else{
   if(!g||g.role!==role||!guestDiceActive(existing,at))return {ok:false as const,reason:'Игра недоступна'};
   if(c.type==='guest_dice_cancel'){g.status='cancelled';g.finishedAt=Math.floor(at);}
   else{
    if(c.round!==g.rounds.length||g.rounds.length>=GUEST_DICE_ROUNDS||guestDiceRolling(existing,at)||at+GUEST_DICE_ROLL_MINUTES>Math.min(g.expiresAt,existing.endAt))return {ok:false as const,reason:'Раунд ещё не готов'};
    const startAt=Math.floor(at),seed=g.startedAt*97+startAt*31+g.rounds.length*101+id.charCodeAt(0)*13+(role==='vlad'?1:2);
    g.rounds.push({player:diceValue(seed),guest:diceValue(seed^0x5f3759df),startAt,until:startAt+GUEST_DICE_ROLL_MINUTES});
   }
  }
 }else if(c.type==='guest_move'){
  if(!existing||existing.phase!=='visiting'||at<existing.arriveAt+1||!confirmedGuestSeat||source.world.places[role]!=='home')return {ok:false as const,reason:'Сначала сядьте рядом с гостем'};
  if(c.station!=='pergola'&&c.station!=='yardTable'&&c.station!=='sofa'&&c.station!=='table'||c.station===guestStation(existing))return {ok:false as const,reason:'Выбери другое место'};
  if(c.station==='table'&&!guestDiningReady(s,existing))return {ok:false as const,reason:'Обеденный стол или место гостя недоступны'};
  if(c.station==='sofa'&&!guestLivingRoomReady(s,existing))return {ok:false as const,reason:'Диван сейчас недоступен'};
  // A greeting or beauty task can retain its completion record for a few
  // game minutes after returning. Moving then would invalidate the saved route
  // or discard a completion reward before the owning session resolves it.
  if(existing.greeting||existing.beauty)return {ok:false as const,reason:'Сначала завершите приветствие или уход'};
  if(guestAwayFromSeat(existing,at)||guestDogCalling(s,existing)||guestDiceActive(existing,at)||existing.media||existing.overnight)return {ok:false as const,reason:'Гость пока занят другим действием'};
  if(guestEating(existing,at)||guestDrinking(existing,at))return {ok:false as const,reason:'Гость ещё не закончил угощение'};
  const from=guestStation(existing),route=routeTo(s,guestMeetingPoint(existing.slot,from),guestMeetingPoint(existing.slot,c.station),outdoorGuestStation(from)&&outdoorGuestStation(c.station));
  if(!route||at+duration(route)+2>=existing.endAt)return {ok:false as const,reason:'Нет свободного маршрута или гость скоро уходит'};
  delete existing.media;delete existing.hookah;existing.firstArrival??=existing.arriveAt;existing.station=c.station;existing.moveFrom=from;existing.phase='walking';existing.rise=true;existing.route=route;existing.startAt=at;existing.arriveAt=at+duration(route)+1;
 }else if(c.type==='guest_extend'){
  if(!existing||source.world.places[role]!=='home'||!guestCanExtend(existing,at))return {ok:false as const,reason:'Сейчас продлить визит нельзя'};
  existing.endAt=guestExtendUntil(existing);
 }else if(c.type==='guest_drink'||c.type==='guest_coffee'||c.type==='guest_meal'||c.type==='guest_alcohol'){
  if(!existing||existing.phase!=='visiting'||at<existing.arriveAt+1||!confirmedGuestSeat||source.world.places[role]!=='home')return {ok:false as const,reason:'Сначала сядьте рядом с гостем'};
  if(existing.hookah)return {ok:false as const,reason:'Сначала закончите посиделки с кальяном'};
  if(existing.media?.guest===existing.contact)return {ok:false as const,reason:'Сначала завершите игру на приставке'};
  if(guestAwayFromSeat(existing,at)||existing.dogTreat?.status==='pending'||guestDiceActive(existing,at))return {ok:false as const,reason:'Мама угощает Верделла'};
  if(guestDrinking(existing,at)||guestEating(existing,at))return {ok:false as const,reason:'Гость ещё не закончил угощение'};
  if(c.type==='guest_meal'){
   if(existing.meal)return {ok:false as const,reason:'Гость уже поел'};
   if(at+GUEST_MEAL_MINUTES>existing.endAt)return {ok:false as const,reason:'Гость скоро уходит'};
   if(!validMeal(c.kind,c.item))return {ok:false as const,reason:'Выбери готовое блюдо'};
   const kind=c.kind as ReadyFoodKind;
   if(!guestMealChoices(s).some(d=>d.kind===kind&&d.item===c.item)||!consumeReadyPortion(s,kind,c.item,'table'))return {ok:false as const,reason:'Нет свежей готовой порции на столе'};
   existing.meal={kind,item:c.item,until:at+GUEST_MEAL_MINUTES};addDirtyDish(s.dirtyDishes,outdoorGuestStation(guestStation(existing))?'yardTable':'table');s.revision++;return {ok:true as const,state:s};
  }
  if((existing.drink?.count??0)>=GUEST_DRINK_LIMIT)return {ok:false as const,reason:'Гостю уже достаточно напитков'};
  if(at+GUEST_DRINK_MINUTES>existing.endAt)return {ok:false as const,reason:'Гость скоро уходит'};
  const count=(existing.drink?.count??0)+1,until=at+GUEST_DRINK_MINUTES;
  if(c.type==='guest_alcohol'){
   if(!isHomeAlcohol(c.item)||!guestAlcoholChoices(s,id).some(d=>d.item===c.item))return {ok:false as const,reason:'Гость не выбирает этот напиток или он закончился'};
   s.pantry[c.item]--;existing.drink={item:c.item,until,count,alcohol:true};
  }else if(c.type==='guest_coffee'){
   if(!validCoffeeOrder(c.blend,c.drink)||!guestCoffeeChoices(s,role).some(d=>d.blend===c.blend&&d.drink===c.drink))return {ok:false as const,reason:'Нет подходящего кофе или кофемашины'};
   s.pantry[c.blend]--;existing.drink={item:c.blend,until,count,coffee:true,...(c.drink!==undefined?{style:c.drink as CoffeeDrink}:{})};
  }else{
   if(typeof c.item!=='string'||!guestDrinkChoices(s).some(d=>d.item===c.item)||!consumeReadyPortion(s,'meal',c.item,'table'))return {ok:false as const,reason:'Нет свежей готовой порции на столе'};
   existing.drink={item:c.item as RecipeId,until,count};
  }
  // Used cups are collected with existing outdoor dishes; no new inventory bucket.
  addDirtyDish(s.dirtyDishes,outdoorGuestStation(guestStation(existing))?'yardTable':'table');
 }else if(c.type==='guest_depart'){
  if(!existing)return {ok:false as const,reason:'Гостя нет'};
  if(!beginDeparture(s,existing,at))visits.items=visits.items.filter(v=>v!==existing);
 }else{
  if(source.world.places[role]!=='home')return {ok:false as const,reason:'Приглашать гостей можно из дома'};
  if(source.characters[role].pose==='sleep'||source.characters[role].pose==='work')return {ok:false as const,reason:'Сначала закончи текущие дела'};
  if(source.clock.minute<9*60||source.clock.minute>=21*60)return {ok:false as const,reason:'Для обычного визита выбери время с 09:00 до 21:00'};
  if(existing)return {ok:false as const,reason:'Гость уже приглашён'};
  if(visits.items.length>=HOME_GUEST_LIMIT)return {ok:false as const,reason:'Дома не больше двух гостей одновременно'};
  const slot=visits.items.some(v=>v.slot===0)?1:0;
  const stops=[HOME_GATE_INSIDE,HOME_PERGOLA_ENTRY,guestMeetingPoint(slot)];
  const segments=stops.slice(1).map((to,i)=>routeTo(s,stops[i],to,true));
  const route=segments.every(r=>r!==null)?{from:HOME_GATE_INSIDE,path:segments.flatMap(r=>r!.path)}:null;
  if(!route)return {ok:false as const,reason:'Нет свободного маршрута к перголе'};
  const startAt=Math.max(at+8,npcSocialWorkOffer(id,at).readyAt,...visits.items.filter(v=>v.phase==='expected'||v.phase==='walking').map(v=>v.startAt+4)),arriveAt=startAt+duration(route);
  visits.items.push({contact:id,host:role,slot,phase:'expected',route,startAt,arriveAt,endAt:arriveAt+GUEST_STAY_MINUTES});
 }
 s.revision++;return {ok:true as const,state:s};
}
const validPoint=(p:unknown):p is FloorPoint=>!!p&&typeof p==='object'&&typeof (p as FloorPoint).x==='number'&&typeof (p as FloorPoint).z==='number'&&Number.isFinite((p as FloorPoint).x)&&Number.isFinite((p as FloorPoint).z)&&pointIsClear(p as FloorPoint,[],HOME_FLOOR);
/** Only the disk reader may opt into the previous fixed layout. */
export function validGuestVisits(value:unknown,legacyPergola=false):value is GuestVisits{
 const meetingPoint=legacyPergola?legacyGuestMeetingPoint:guestMeetingPoint;
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const s=value as GuestVisits;
 if(s.version!==1||!Array.isArray(s.items)||s.items.length>HOME_GUEST_LIMIT||s.bowlingOffer!==undefined&&!validBowlingCompanyOffer(s.bowlingOffer)||s.venueCup!==undefined&&!validVenueCup(s.venueCup))return false;
 if(s.outing!==undefined&&(!validGuestOuting(s.outing)||s.items.some(v=>v?.contact===s.outing!.contact)))return false;
 if(s.secondOuting!==undefined&&(!validGuestOuting(s.secondOuting)||!s.outing||s.secondOuting.contact===s.outing.contact||s.secondOuting.role!==s.outing.role||s.secondOuting.place!==s.outing.place||s.secondOuting.station===s.outing.station||s.secondOuting.venueMatch||s.secondOuting.badminton||s.secondOuting.order||s.items.some(v=>v?.contact===s.secondOuting!.contact)))return false;
 if(s.outing?.venueMatch?.groupGuest&&(s.secondOuting?.contact!==s.outing.venueMatch.groupGuest||s.secondOuting.phase!=='meeting'||s.secondOuting.endAt<=s.outing.venueMatch.until))return false;
 const ids=new Set<string>(),slots=new Set<number>();
 return s.items.every(v=>{
 if(!v||!isCloseContactId(v.contact)||ids.has(v.contact)||!['vlad','alina'].includes(v.host)||!(v.slot===0||v.slot===1)||slots.has(v.slot)||!['expected','walking','visiting','leaving'].includes(v.phase)||![v.startAt,v.arriveAt,v.endAt].every(t=>Number.isSafeInteger(t)&&t>=0)||v.startAt>=v.arriveAt||v.arriveAt>v.endAt||!v.route||!validPoint(v.route.from)||!Array.isArray(v.route.path)||v.route.path.length>150||!v.route.path.every(validPoint))return false;
 if(!validGuestDice(v)||!validHomeBeauty(v,meetingPoint))return false;
 if(v.greeted!==undefined&&v.greeted!==true)return false;
 if(v.greeting!==undefined){const g=v.greeting,p=g?.plan;
  if(!g||!p||v.phase!=='visiting'||v.greeted||p.contact!==v.contact||!((p.role==='vlad'&&['kuzya','yura','vityok','vanya'].includes(p.contact)&&p.kind==='handshake')||(p.role==='alina'&&['alisa','ksyusha','sonya'].includes(p.contact)&&p.kind==='friendHug'))||!Number.isSafeInteger(g.taskId)||g.taskId<0||![g.startAt,g.arriveAt,g.returnAt,g.endAt].every(Number.isSafeInteger)||!(v.arriveAt<g.startAt&&g.startAt<g.arriveAt&&g.arriveAt<g.returnAt&&g.returnAt<g.endAt&&g.endAt<v.endAt)||g.cancelled!==undefined&&g.cancelled!==true||!validPoint(p.host)||!validPoint(p.guest)||!Number.isFinite(p.hostYaw)||!Number.isFinite(p.guestYaw)||Math.abs(Math.hypot(p.host.x-p.guest.x,p.host.z-p.guest.z)-(p.kind==='handshake'?.79:.46))>.01)return false;
  for(const r of [g.route,p.guestRoute,p.hostRoute])if(!r||!validPoint(r.from)||!Array.isArray(r.path)||r.path.length>150||!r.path.every(validPoint))return false;
  if(!same(g.route.from,meetingPoint(v.slot,guestStation(v)))||!same(g.route.path.at(-1)??g.route.from,p.guest)||JSON.stringify(g.route)!==JSON.stringify(p.guestRoute)||!same(p.hostRoute.path.at(-1)??p.hostRoute.from,p.host))return false;
 }
 if(v.hookah!==undefined&&(!v.hookah||v.phase!=='visiting'||guestStation(v)!=='yardTable'||!contactProfile(v.contact).activities.includes('hookah')||!['vlad','alina'].includes(v.hookah.role)||!Number.isSafeInteger(v.hookah.taskId)||v.hookah.taskId<0||!Number.isSafeInteger(v.hookah.startedAt)||v.hookah.startedAt<v.arriveAt||v.hookah.startedAt>=v.endAt))return false;
 if(v.kitchen!==undefined){const k=v.kitchen;if(!k||v.contact!=='alinaMom'||v.phase!=='visiting'||!['vlad','alina'].includes(k.role)||![k.startAt,k.arriveAt,k.returnAt,k.endAt].every(Number.isSafeInteger)||!(k.startAt<k.arriveAt&&k.arriveAt<=k.returnAt&&k.returnAt<k.endAt&&k.endAt<=v.endAt)||!k.route||!validPoint(k.route.from)||!same(k.route.from,meetingPoint(v.slot,guestStation(v)))||!Array.isArray(k.route.path)||!k.route.path.length||k.route.path.length>150||!k.route.path.every(validPoint)||!same(k.route.path.at(-1)!,KITCHEN_WORK.tidy.position)||k.result!==undefined&&(!['done','cancelled'].includes(k.result)||k.task!==undefined)||k.task!==undefined&&(!Number.isSafeInteger(k.task.id)||k.task.id<0||!Object.hasOwn(RECIPES,k.task.recipe)||isHomeDrink(k.task.recipe)||isGrillRecipe(k.task.recipe)))return false;}
 if(v.overnight!==undefined){const o=v.overnight;if(!o||v.contact!=='vityok'||v.phase!=='visiting'||![o.startAt,o.arriveAt,o.returnAt,o.endAt].every(Number.isSafeInteger)||!(o.startAt<o.arriveAt&&o.arriveAt<=o.returnAt&&o.returnAt<o.endAt)||o.endAt!==v.endAt||!o.route||!validPoint(o.route.from)||!same(o.route.from,meetingPoint(v.slot,guestStation(v)))||!Array.isArray(o.route.path)||!o.route.path.length||o.route.path.length>150||!o.route.path.every(validPoint)||!same(o.route.path.at(-1)!,GUEST_SLEEP_APPROACH))return false;}
 if(v.drink!==undefined&&(!v.drink||!(v.drink.alcohol===true?v.drink.coffee===undefined&&v.drink.style===undefined&&isHomeAlcohol(v.drink.item)&&contactProfile(v.contact).activities.includes('drinks'):v.drink.alcohol===undefined&&(v.drink.coffee===true?validCoffeeOrder(v.drink.item,v.drink.style):v.drink.coffee===undefined&&v.drink.style===undefined&&isHomeDrink(v.drink.item)))||!Number.isSafeInteger(v.drink.until)||v.drink.until<0||!Number.isInteger(v.drink.count)||v.drink.count<1||v.drink.count>GUEST_DRINK_LIMIT))return false;
 if(v.meal!==undefined&&(!v.meal||!validMeal(v.meal.kind,v.meal.item)||!Number.isSafeInteger(v.meal.until)||v.meal.until<0))return false;
 if(v.guestPlayed!==undefined&&(!v.guestPlayed||typeof v.guestPlayed!=="object"||Array.isArray(v.guestPlayed)||Object.entries(v.guestPlayed).some(([k,val])=>!["simba","verdell"].includes(k)||val!==true)))return false;
 if(v.catPetted!==undefined&&v.catPetted!==true)return false;
 if(v.catPet!==undefined){const m=v.catPet;if(!m||v.catPetted!==true||v.phase!=='visiting'||!['pending','done','cancelled'].includes(m.status)||![m.startAt,m.arriveAt,m.petAt,m.returnAt,m.endAt].every(Number.isSafeInteger)||!(m.startAt<m.arriveAt&&m.arriveAt<=m.petAt&&m.returnAt===m.petAt+7&&m.returnAt<m.endAt&&m.endAt<=v.endAt)||!m.route||!validPoint(m.route.from)||!same(m.route.from,meetingPoint(v.slot,guestStation(v)))||!Array.isArray(m.route.path)||!m.route.path.length||m.route.path.length>150||!m.route.path.every(validPoint)||!validPoint(m.dogPoint)||Math.hypot(m.dogPoint.x-m.route.path.at(-1)!.x,m.dogPoint.z-m.route.path.at(-1)!.z)>.8)return false;}
 if(v.dogCalledAt!==undefined&&(!Number.isSafeInteger(v.dogCalledAt)||v.dogCalledAt<0||v.phase==='expected'))return false;
 if(v.dogCare!==undefined){if(!v.dogCare||v.contact!=='alinaMom'&&v.dogCare.brush!==undefined||v.dogCalledAt===undefined||Object.keys(v.dogCare).some(k=>k!=='pet'&&k!=='brush'))return false;for(const a of ['pet','brush'] as const){const t=v.dogCare[a];if(t!==undefined&&(!t||!Number.isSafeInteger(t.startAt)||t.startAt<v.dogCalledAt||t.until!==t.startAt+GUEST_DOG_CARE_MINUTES[a]||!['pending','done','cancelled'].includes(t.status)||t.status==='pending'&&(v.phase!=='visiting'||!v.dogMeet||t.until>=v.dogMeet.returnAt)))return false;}if([v.dogTreat,v.dogCare.pet,v.dogCare.brush].filter(t=>t?.status==='pending').length>1)return false;}
 if(v.dogBath!==undefined){const b=v.dogBath;if(!b||v.contact!=='alinaMom'||!['pending','done','cancelled'].includes(b.status)||b.status==='pending'&&v.phase!=='visiting'||![b.startAt,b.arriveAt,b.washAt,b.returnAt,b.endAt].every(Number.isSafeInteger)||b.startAt<0||b.startAt>=b.arriveAt||b.arriveAt>b.washAt||b.returnAt!==b.washAt+GUEST_DOG_BATH_MINUTES+2||b.endAt<=b.returnAt||!b.route||!validPoint(b.route.from)||!Array.isArray(b.route.path)||!b.route.path.length||b.route.path.length>150||!b.route.path.every(validPoint)||(!same(b.route.path.at(-1)!,DOG_BATH_OWNER)&&!same(b.route.path.at(-1)!,{x:DOG_BATH_OWNER.x+.10,z:DOG_BATH_SURFACE.z}))||b.status==='pending'&&(!same(b.route.from,meetingPoint(v.slot,guestStation(v)))||b.endAt>v.endAt))return false;}
 if(v.dogFeed!==undefined){const f=v.dogFeed;if(!f||v.contact!=='alinaMom'||!['pending','done','cancelled'].includes(f.status)||f.status==='pending'&&v.phase!=='visiting'||![f.startAt,f.arriveAt,f.returnAt,f.endAt].every(Number.isSafeInteger)||f.startAt<0||f.startAt>=f.arriveAt||f.returnAt!==f.arriveAt+5||f.endAt<=f.returnAt||!validPoint(f.bowl)||f.stationId!==undefined&&(!Number.isSafeInteger(f.stationId)||f.stationId<0)||!f.route||!validPoint(f.route.from)||!Array.isArray(f.route.path)||!f.route.path.length||f.route.path.length>150||!f.route.path.every(validPoint)||Math.hypot(f.bowl.x-f.route.path.at(-1)!.x,f.bowl.z-f.route.path.at(-1)!.z)>1.4||f.status==='pending'&&(!same(f.route.from,meetingPoint(v.slot,guestStation(v)))||f.endAt>v.endAt))return false;}
 if(v.dogMeet!==undefined){const m=v.dogMeet;if(!m||v.phase!=='visiting'||v.dogCalledAt!==m.startAt||![m.startAt,m.arriveAt,m.returnAt,m.endAt].every(Number.isSafeInteger)||!(m.startAt<m.arriveAt&&m.arriveAt<m.returnAt&&m.returnAt<m.endAt&&m.endAt<=v.endAt)||!m.route||!validPoint(m.route.from)||!same(m.route.from,meetingPoint(v.slot,guestStation(v)))||!Array.isArray(m.route.path)||!m.route.path.length||m.route.path.length>150||!m.route.path.every(validPoint)||!validPoint(m.dogPoint)||Math.hypot(m.dogPoint.x-m.route.path.at(-1)!.x,m.dogPoint.z-m.route.path.at(-1)!.z)>1.02)return false;}
 if(v.dogTreat!==undefined&&(!v.dogTreat||v.dogCalledAt===undefined||!Number.isSafeInteger(v.dogTreat.startAt)||v.dogTreat.startAt<v.dogCalledAt||v.dogTreat.until!==v.dogTreat.startAt+4||!['pending','done','cancelled'].includes(v.dogTreat.status)||v.dogTreat.status==='pending'&&v.phase!=='visiting'))return false;
 if(v.media!==undefined&&(!v.media||v.phase!=='visiting'||guestStation(v)!=='sofa'||!['vlad','alina'].includes(v.media.role)||!Number.isSafeInteger(v.media.taskId)||v.media.taskId<0||!['film','tv','youtube','console'].includes(v.media.kind)||!guestLikesMedia(v.contact,v.media.kind)||v.media.guest!==undefined&&(v.media.guest!==v.contact||v.media.kind!=='console'||!isConsoleGame(v.media.game)||CONSOLE_GAMES[v.media.game].mode==='solo')||v.media.guest===undefined&&v.media.game!==undefined))return false;
 if(v.station!==undefined&&!['pergola','yardTable','sofa','table'].includes(v.station))return false;
 if(v.firstArrival!==undefined&&(!Number.isSafeInteger(v.firstArrival)||v.firstArrival<0||v.firstArrival>v.startAt))return false;
 if(v.moveFrom!==undefined&&(v.phase!=='walking'||v.firstArrival===undefined||!['pergola','yardTable','sofa','table'].includes(v.moveFrom)||v.moveFrom===guestStation(v)||v.rise!==true))return false;
 if(v.rise!==undefined&&(v.rise!==true||!(v.phase==='leaving'||v.phase==='walking'&&v.moveFrom)||!same(v.route.from,meetingPoint(v.slot,v.moveFrom??guestStation(v)))))return false;
 const end=v.route.path.at(-1)??v.route.from;
 if(!same(end,v.phase==='leaving'?HOME_GATE_INSIDE:meetingPoint(v.slot,guestStation(v))))return false;
 ids.add(v.contact);slots.add(v.slot);return true;
 });
}

/** Previous saved layout, used only to validate and migrate real disk state. */
function legacyGuestMeetingPoint(slot:0|1,station:GuestStation='pergola'):FloorPoint{
 return station==='pergola'?{x:slot===0?-1.86:1.86,z:-10.25-.46}:guestMeetingPoint(slot,station);
}

/** Preserve guests, inventories, already granted rewards and visit history.
 * A restart may interrupt a spatial interaction; it never completes it for free.
 * A blocked migration refuses the load instead of discarding the household.
 */
export function migrateLegacyPergolaVisits(s:GameState):boolean{
 const visits=s.guestVisits;
 if(!visits||(validGuestVisits as (value:unknown)=>boolean)(visits))return false;
 if(!validGuestVisits(visits,true))throw Error('Invalid legacy guest visits');
 const at=gameMinutes(s.clock);
 for(const v of visits.items){
  if(validGuestVisits({...visits,items:[v]}))continue;
  const station=guestStation(v),target=guestMeetingPoint(v.slot,station);
  const oldPose=guestPose(v,at);
  const obs=blocks(s);
  const route=(from:FloorPoint,to:FloorPoint,recover=false)=>{
   const origin={x:from.x,z:from.z},clear=nearestClearPoint(origin,obs,HOME_FLOOR);
   const direct=clear&&routeTo(s,clear,to);
   if(direct)return direct;
   if(recover){
    // A previous route may pass through the new pergola or a newly
    // isolated pocket. Resume from its nearest reachable clear waypoint,
    // never discard the guest or retry the old obstructed segment.
    const candidates=[v.route.from,...v.route.path,HOME_PERGOLA_ENTRY,HOME_GATE_INSIDE]
     .map(p=>({x:p.x,z:p.z}))
     .filter(p=>pointIsClear(p,obs,HOME_FLOOR)&&!same(p,to))
     .sort((a,b)=>Math.hypot(a.x-origin.x,a.z-origin.z)-Math.hypot(b.x-origin.x,b.z-origin.z));
    for(const p of candidates){const r=routeTo(s,p,to);if(r)return r;}
   }
   throw Error('Cannot safely relocate legacy guest '+v.contact);
  };
  if(v.phase==='leaving'){
   v.route=route(oldPose??v.route.from,HOME_GATE_INSIDE,true);
   v.startAt=at;v.arriveAt=at+duration(v.route);v.endAt=v.arriveAt;
  }else if(v.phase==='expected'||v.phase==='walking'){
   const start=v.phase==='expected'?HOME_GATE_INSIDE:oldPose??v.route.from;
   v.route=route(start,target,v.phase==='walking');
   v.startAt=v.phase==='expected'?Math.max(at,v.startAt):at;
   v.arriveAt=v.startAt+duration(v.route);
   v.endAt=Math.max(v.endAt,v.arriveAt+1);
   if(v.phase==='walking')v.firstArrival??=v.startAt;
  }else{
   // A seated visit resumes at the same logical seat on the new deck.
   v.route=route(target,target);
   v.firstArrival??=v.startAt;
   if(v.overnight){
    const sleep=v.overnight;
    sleep.route=route(target,GUEST_SLEEP_APPROACH);
    sleep.endAt=sleep.returnAt+duration(sleep.route)+2;
    v.endAt=sleep.endAt;
   }
  }
  delete v.moveFrom;delete v.rise;
  delete v.greeting;delete v.beauty;delete v.catPet;delete v.kitchen;delete v.dogMeet;
  if(v.dogFeed?.status==='pending')v.dogFeed.status='cancelled';
  if(v.dogBath?.status==='pending')v.dogBath.status='cancelled';
  if(v.dogTreat?.status==='pending')v.dogTreat.status='cancelled';
  for(const kind of ['pet','brush'] as const)if(v.dogCare?.[kind]?.status==='pending')v.dogCare[kind]!.status='cancelled';
  for(const pet of Object.values(s.pets))if(pet.routine?.guestCaller===v.contact)delete pet.routine;
 }
 if(!validGuestVisits(visits))throw Error('Relocated guest visits failed validation');
 return true;
}
