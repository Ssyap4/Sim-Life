import {pubDrivingDenied} from '../src/shared/taxi130';
import { addLedger } from '../src/shared/economy';
import { approachFor, clockMinutes, doorwayArrival, floorFor, placeObstacles, spawn, stationById } from '../src/shared/locations';
import { type CharacterId,type GameState } from '../src/shared/protocol';
import { type WorldState } from '../src/shared/locations';
import { PET_IDS,PET_TREAT_REWARD,treatsRemaining,type PetId } from '../src/shared/pets';
import { consumeResortPetPortion } from '../src/shared/resort';
import { petAway } from '../src/shared/grooming';
import { pausePetRoutine } from './pets';
import { unoccupiedDestination } from '../src/game/residentCollision';
import { SNOW_PASSES,SNOW_MENU,isSnowPass,isSnowAction,isSnowMenuItem,snowAccess,snowActivity,snowMeal,snowNeedsDog,snowStation,type SnowAction } from '../src/shared/snowValley';

const roles=['vlad','alina'] as const;
const fail=(reason:string)=>({ok:false as const,reason});
const done=(state:GameState,message:string)=>{state.revision++;return {ok:true as const,state,message};};
const isRole=(value:unknown):value is CharacterId=>roles.some(role=>role===value);
const integer=(value:unknown):value is number=>Number.isSafeInteger(value)&&Number(value)>=0;
const record=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const roleRecord=(value:unknown,check:(entry:unknown)=>boolean)=>record(value)&&Object.entries(value).every(([role,item])=>isRole(role)&&check(item));

export function validSnowWorld(w:WorldState) {
  const v=w.snowValley;
  if(v===undefined)return roles.every(role=>w.places[role]!=='snow-valley');
  if(!record(v)||!integer(v.from)||!integer(v.until)||v.until<=v.from||
    !Array.isArray(v.guests)||!v.guests.length||new Set(v.guests).size!==v.guests.length||!v.guests.every(isRole)||
    !roles.every(role=>v.guests.includes(role)===(w.places[role]==='snow-valley'))||
    ![v.fire,v.snowman,v.angel].every(value=>typeof value==='boolean'))return false;
  if(v.pets!==undefined&&(!Array.isArray(v.pets)||!v.pets.length||new Set(v.pets).size!==v.pets.length||
    !v.pets.every(pet=>PET_IDS.includes(pet))||v.pets.some(pet=>w.resort?.pets?.includes(pet)||w.vetVisit?.pet===pet||w.groomVisit?.pet===pet||pet==='verdell'&&w.dogWalker)))return false;
  if(v.petCare!==undefined&&(!record(v.petCare)||!Object.entries(v.petCare).every(([id,a])=>v.pets?.includes(id as PetId)&&record(a)&&
    (a.kind==='eat'||a.kind==='sleep'||a.kind==='toilet')&&integer(a.until))))return false;
  if(v.petSupplies!==undefined&&(!record(v.petSupplies)||!PET_IDS.every(id=>integer(v.petSupplies?.[id])&&v.petSupplies![id]<=12)))return false;
  if(v.extension!==undefined&&(!record(v.extension)||!isRole(v.extension.role)||!integer(v.extension.previousUntil)||!isSnowPass(v.extension.pass)))return false;
  if(v.completions!==undefined&&!roleRecord(v.completions,a=>record(a)&&Object.entries(a).every(([id,n])=>isSnowAction(id)&&integer(n))))return false;
  return roleRecord(v.orders,a=>record(a)&&isSnowMenuItem(a.item)&&['cafe','hearth','tub'].some(target=>target===a.target)&&integer(a.from)&&
    integer(a.readyAt)&&a.readyAt>=a.from)&&roleRecord(v.eaten,a=>Array.isArray(a)&&a.length<=12&&new Set(a).size===a.length&&a.every(k=>typeof k==='string'&&/^\d+:(breakfast|lunch|dinner)$/.test(k)));
}

export function snowTrip(source:GameState,driver:CharacterId,pass:unknown,pets=false,solo=false) {
  if(!isSnowPass(pass))return fail('Выберите срок проживания');
  const guests=solo?[driver]:[...roles];
  if(source.world.carDriver||pubDrivingDenied(source,driver)||source.world.snowValley||guests.some(role=>source.world.places[role]!=='home'||
    source.activeShifts[role]||source.careers.residents[role].shift||source.world.miniDriver===role||source.world.dogWalker===role))
    return fail('Для поездки нужно быть дома и свободными, а семейная машина должна стоять на парковке');
  if(pets&&(source.world.dogWalker||PET_IDS.some(id=>petAway(source,id))))return fail('Питомцы сейчас заняты');
  const tariff=SNOW_PASSES[pass];
  if(source.money<tariff.price)return fail('Недостаточно денег для аренды');
  const state=structuredClone(source),now=clockMinutes(state.clock);
  state.world.carDriver=driver;
  state.world.snowValley={from:now,until:now+tariff.minutes,guests,eaten:{},orders:{},fire:false,snowman:false,angel:false,
    ...(pets?{pets:[...PET_IDS],petSupplies:{verdell:12,simba:12}}:{})};
  if(pets)for(const id of PET_IDS)pausePetRoutine(state,id,now);
  for(const role of guests){state.world.places[role]='snow-valley';Object.assign(state.characters[role],doorwayArrival('snow-valley','district',role),{pose:'idle'});}
  state.money-=tariff.price;
  addLedger(state,driver,'expense','services',tariff.price,'Снежная долина · '+tariff.name);
  return done(state,'Добро пожаловать в Снежную долину');
}

export function leaveSnowValley(state:GameState,role:CharacterId) {
  const visit=state.world.snowValley;
  if(!visit)return;
  visit.guests=visit.guests.filter(guest=>guest!==role);
  delete visit.orders[role];
  if(!visit.guests.length)delete state.world.snowValley;
}

/** Checkout waits for leases on activity resources and real car rides to end. */
export function snowCheckout(state:GameState,busy:(role:CharacterId)=>boolean) {
  const visit=state.world.snowValley,now=clockMinutes(state.clock);
  if(!visit||now<visit.until||visit.guests.some(busy))return [];
  const guests=[...visit.guests];
  const obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed);
  const parking=stationById('home','family-car')!;
  const positions=new Map<CharacterId,{x:number;z:number}>();
  for(const role of guests){
    const partner=role==='vlad'?'alina':'vlad';
    const occupied=positions.get(partner)??(state.world.places[partner]==='home'?state.characters[partner]:undefined);
    const target=approachFor(parking,role),floor=floorFor('home');
    const arrival=occupied?unoccupiedDestination(target,occupied,obstacles,floor):target;
    if(!arrival)return [];
    positions.set(role,arrival);
  }
  for(const [role,arrival] of positions){
    state.world.places[role]='home';
    Object.assign(state.characters[role],arrival??spawn('home',role),{pose:'idle'});
    if(state.world.carDriver===role)delete state.world.carDriver;
  }
  delete state.world.snowValley;
  return guests;
}

export function snowTransaction(source:GameState,role:CharacterId,command:Record<string,unknown>,reached:boolean) {
  const visit=source.world.snowValley;
  if(!visit||!snowAccess(source,role))return fail('Аренда завершена');
  if(command.type==='snow_extend'){
    if(!reached)return fail('Подойдите к ресепшену');
    if(!isSnowPass(command.pass)||!integer(command.previousUntil))return fail('Выберите срок продления');
    const previous=visit.extension;
    if(previous?.role===role&&previous.previousUntil===command.previousUntil&&previous.pass===command.pass)return {ok:true as const,state:source,message:'Аренда уже продлена'};
    if(command.previousUntil!==visit.until)return fail('Срок изменился. Откройте ресепшен снова');
    const tariff=SNOW_PASSES[command.pass];
    if(visit.until-clockMinutes(source.clock)+tariff.minutes>4320)return fail('Можно забронировать не более трёх суток вперёд');
    if(source.money<tariff.price)return fail('Недостаточно денег для продления');
    const state=structuredClone(source),next=state.world.snowValley!;
    next.until+=tariff.minutes;
    next.extension={role,previousUntil:command.previousUntil,pass:command.pass};
    state.money-=tariff.price;
    addLedger(state,role,'expense','services',tariff.price,'Снежная долина · продление · '+tariff.name);
    return done(state,'Срок проживания продлён');
  }
  if(!isSnowMenuItem(command.item)||!(command.target==='cafe'||command.target==='hearth'||command.target==='tub'))return fail('Выберите блюдо и место подачи');
  if(!reached)return fail('Подойдите к месту заказа');
  if(visit.orders[role])return fail('Сначала заберите предыдущий заказ');
  const item=SNOW_MENU[command.item];
  if(command.target!=='cafe'&&'recipe' in item)return fail('В шале и к купели доставляют только напитки');
  if(source.money<item.price)return fail('Недостаточно денег');
  const today=source.dailyAlcohol?.[role];
  if('alcohol' in item&&today?.day===source.clock.day&&today.count>=3)return fail('Достигнут дневной лимит алкоголя');
  const state=structuredClone(source),now=clockMinutes(state.clock);
  state.world.snowValley!.orders[role]={item:command.item,target:command.target,from:now,readyAt:now+(command.target==='cafe'?3:7)};
  state.money-=item.price;
  addLedger(state,role,'expense','services',item.price,'У камина · '+item.name);
  return done(state,'Заказ принят. Когда его принесут, появится уведомление');
}

export function snowReward(state:GameState,role:CharacterId,action:SnowAction,paired=false):string|undefined {
  const visit=state.world.snowValley;
  if(!visit||!visit.guests.includes(role))return 'Аренда завершена';
  const d=snowActivity(action),c=state.characters[role],now=clockMinutes(state.clock);
  if(d.game&&(!paired&&['itTakesTwo','splitFiction'].includes(d.game)||paired&&['forza6','gta6'].includes(d.game)))return 'Для этой игры нужен другой режим';
  if(d.meal){
    const meal=snowMeal(state);
    if(meal?.meal!==d.meal||!meal.served||!meal.remaining.includes(role))return 'Порция ещё не подана или уже получена';
    const eaten=(visit.eaten[role]??=[]).filter(key=>Number(key.split(':')[0])>=Math.floor(now/1440)-3);
    visit.eaten[role]=[...eaten,meal.key];
  }
  if(d.delivery){
    const order=visit.orders[role];
    if(order?.target!==d.delivery||order.readyAt>now)return 'Заказ ещё не готов';
    const item=SNOW_MENU[order.item],today=state.dailyAlcohol?.[role];
    const count=today?.day===state.clock.day?today.count:0;
    if('alcohol' in item){if(count>=3)return 'Достигнут дневной лимит алкоголя';(state.dailyAlcohol??={})[role]={day:state.clock.day,count:count+1};}
    if('recipe' in item)c.hunger=Math.min(100,c.hunger+(order.item==='soup'?55:26));
    c.mood=Math.min(100,c.mood+9);
    delete visit.orders[role];
  }
  if(snowNeedsDog(action)&&!visit.pets?.includes('verdell')||d.facility==='pets'&&!visit.pets?.length)return 'Питомцы остались дома';
  if(action==='snowFireOn'||action==='snowFireOff')visit.fire=action==='snowFireOn';
  if(action==='snowBuild')visit.snowman=true;
  if(action==='snowAngel')visit.angel=true;
  if(action==='snowDogWalk')state.pets.verdell.happiness=Math.min(100,state.pets.verdell.happiness+12);
  if(action==='snowPetPlay')for(const pet of visit.pets??[])state.pets[pet].happiness=Math.min(100,state.pets[pet].happiness+8);
  if(action==='snowDogSnow'||action==='snowPetStroke'){
    const dog=state.pets.verdell;
    dog.bond=Math.min(100,dog.bond+(action==='snowDogSnow'?7:4));
    dog.happiness=Math.min(100,dog.happiness+10);
  }
  if(action==='snowPetTreat'){
    const dog=state.pets.verdell;
    if(treatsRemaining(dog,state.clock.day)<=0)return 'Верделл уже получил три лакомства сегодня';
    dog.treats={day:state.clock.day,used:(dog.treats?.day===state.clock.day?dog.treats.used:0)+1};
    for(const key of ['satiety','happiness','bond'] as const)dog[key]=Math.min(100,dog[key]+PET_TREAT_REWARD[key]);
    if(visit.petCare?.verdell?.kind==='eat')delete visit.petCare.verdell;
  }
  if(action==='snowPetRest')for(const pet of visit.pets??[]){
    const care=visit.petCare??={};
    if(!care[pet]&&state.pets[pet].energy<90)care[pet]={kind:'sleep',until:now+12};
  }
  if(action==='snowPetFeed')for(const pet of visit.pets??[]){
    if(state.pets[pet].satiety>=80||!consumeResortPetPortion(visit,pet))continue;
    delete visit.petCare?.[pet];
    state.pets[pet].satiety=Math.min(100,state.pets[pet].satiety+45);
  }
  const uses=(visit.completions??={})[role]??={};
  const earnsReward=uses[action]===undefined||now-uses[action]>=90||!!d.meal||['sleep','bath','shower','wash','toilet'].includes(d.mode);
  for(const [field,amount] of Object.entries(d.effects??{})){
    // Repeating a sport still costs energy; only positive bonuses have a cooldown.
    if(amount>0&&!earnsReward)continue;
    const key=field as keyof NonNullable<ReturnType<typeof snowActivity>['effects']>;
    c[key]=Math.max(0,Math.min(100,c[key]+amount));
  }
  if(earnsReward){
    if(paired)c.social=Math.min(100,c.social+16);
    uses[action]=now;
  }
}

export function snowLocalActivity(source:GameState,role:CharacterId,action:SnowAction,id:string,reached:boolean,starting=false) {
  const d=snowActivity(action);
  if(source.world.places[role]!=='snow-valley'||!reached||id!==snowStation(d.facility)||starting&&!snowAccess(source,role))
    return fail('Нужны действующая аренда и подход к месту');
  const state=structuredClone(source);
  const reason=snowReward(state,role,action);
  if(reason)return fail(reason);
  if(d.mode==='tube')Object.assign(state.characters[role],{x:11.2+(role==='vlad'?-1.12:1.12),z:10.55});
  state.characters[role].pose='idle';
  return done(state,d.name+' · завершено');
}
