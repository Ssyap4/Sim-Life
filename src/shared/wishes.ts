import {SEA_PLACE,seaAction,seaCottage,seaGuest,seaStation,type SeaAction} from './seaBreeze';
import {snowAccess,snowActivity,snowMeal,snowStation,type SnowAction} from './snowValley';
import {BOOKS,type BookId} from './homeLife';
import {taskAccessError} from './serviceAccess';
import {workContext,workBreakStatus,workNeedHint,WORK_BREAKS} from './workContext';
import {PLACES,stationById,type LocalActivity} from './locations';
import {lakeAccess,lakeCanSwim,FISH_ACTIONS,type LakeFishAction} from './lake';
import {spaDenial,type SpaAction} from './spa';
import {fitnessAccess,fitnessProfile,fitnessExercise} from './fitness';
import {INSTANT_COFFEE,BEAN_COFFEE,coffeeMachineTier,coffeeCupsToday,COFFEE_CUPS_PER_DAY,type CoffeeBlend,type CoffeeDrink} from './coffee';
import {RESORT_MEDIA,resortAccess,resortService} from './resort';
import {petAway} from './grooming';
import {favoriteFood,favoriteBonusReady} from './foodTastes';
import {recipeAvailability,teaBreakCommand} from './recipeAvailability';
import {isCatchRecipe} from './lake';
/** Contextual, actionable Sims-style wishes (no fake XP, spending or server state). */
import { residentEmotion,wishEmotionPriority,PERSONALITIES,activeEmotions } from './emotions';
import { RECIPES,TAKEOUT, isGrillRecipe, type RecipeId, type TakeoutId } from './food';
import { COOKING_ORDER } from './cookingProgression';
import { SOCIAL_BY_ID, socialRestriction } from './socialLife';
import {bondNeedsAttention,bondFor,weakestBond,bondWarm} from './relationshipBond';
import { SKILLS, skillRank } from './education';
import { careerStudyRecommendation } from './educationCatalog';
import { gameMinutes, clockAt, dayPhase, NEED_INFO, type VitalNeed } from './life';
import { furnitureSource, type FurnitureUseAction, type FurnitureUseCommand } from './furnitureUse';
import { isSleepBed } from './bedSleep';
import type { CharacterId, GameState, ActionId } from './protocol';
import { wishAvailable } from './happiness';
import type { PetId } from './pets';
import {CARE,careEffects,careTopicAvailable,type CareId} from './vanity';

export type WishCommand =
  | {type:'act';actionId:ActionId}
  | {type:'sleep_start';mode:'half'|'full'}
  | {type:'vanity_care';care:CareId}
  | {type:'fridge'}
  | {type:'study';material:string}
  | {type:'together';action:'sofaTalk'|'yardRest'|'musicTogether'|'nearTalk:careLook'|'teaTogether'|'yardTea'|'cuddle'|'bedRest'|'shareLoad'}
  | {type:'read_book';book:BookId}
  | {type:'local_activity';action:LocalActivity;station:string}
  | {type:'brew_coffee';blend:CoffeeBlend;drink?:CoffeeDrink;seat?:import('./food').DrinkSeat;furnitureId?:number}
  | {type:'cook'|'eat';recipe:RecipeId;drinkSeat?:'table'|'yardTable'}
  | {type:'eat_takeout';item:TakeoutId}
  | {type:'pet_action';pet:PetId;action:'pet'|'play'|'brush'|'feed'}
  | FurnitureUseCommand;

export interface Wish {
  id:string;
  need?:VitalNeed;
  icon:string;
  title:string;
  detail:string;
  cta:string;
  command?:WishCommand;
  status?:'later'|'info';
  urgency:'calm'|'wish'|'urgent';
}

const needs:VitalNeed[]=['bladder','hunger','hygiene','energy','social','fun','comfort'];
const emoji:Record<VitalNeed,string>={
  bladder:'🚽',hunger:'🍲',hygiene:'🚿',energy:'😴',social:'💬',fun:'🎮',comfort:'🛋️',
};
const titles:Record<VitalNeed,string>={
  bladder:'Сходить в туалет',hunger:'Вкусно поесть',hygiene:'Освежиться',
  energy:'Отдохнуть',social:'Пообщаться',fun:'Развлечься',comfort:'Немного уюта',
};
function furniture(state:GameState,fixture:'sofa'|'table'|'desk',action:ActionId & FurnitureUseAction):WishCommand|undefined {
  if(!state.furnishing.soldFixtures?.includes(fixture))return {type:'act',actionId:action};
  for(const item of state.furnishing.placed){
    if(furnitureSource(state,item.id,action).ok)return {type:'furniture_use',furnitureId:item.id,action};
  }
}
function foodWish(state:GameState,role:CharacterId):{command?:WishCommand;cta:string;detail:string}{
  const now=gameMinutes(state.clock);
  const available=state.readyFood.filter(b=>b.storage==='table'&&b.portions>0&&b.expiresAt>now).sort((a,b)=>Number((b.kind==='meal'?RECIPES[b.item as RecipeId]:TAKEOUT[b.item as TakeoutId]).hunger>=40)-Number((a.kind==='meal'?RECIPES[a.item as RecipeId]:TAKEOUT[a.item as TakeoutId]).hunger>=40))[0];
  if(available){
    const command:WishCommand=available.kind==='meal'
      ? {type:'eat',recipe:available.item as RecipeId}
      : {type:'eat_takeout',item:available.item as TakeoutId};
    return {command,cta:'Поесть',detail:'На столе уже есть свежая порция.'};
  }
  const inFridge=state.readyFood.some(b=>b.storage==='fridge'&&b.portions>0&&b.expiresAt>now);
  if(inFridge)return {command:{type:'fridge'},cta:'Открыть холодильник',
    detail:'Еда в холодильнике. Сначала достань порцию на стол.'};
  const recipe=[...COOKING_ORDER].sort((a,b)=>Number(RECIPES[a].hunger<40)-Number(RECIPES[b].hunger<40)).find(id=>!isCatchRecipe(id)&&!isGrillRecipe(id)&&RECIPES[id].hunger>0&&recipeAvailability(state,role,id).available);
  if(recipe)return {command:{type:'cook',recipe},cta:'Приготовить',
    detail:'Есть ингредиенты для '+RECIPES[recipe].name.toLowerCase()+'.'};
  return {cta:'Нет доступного блюда',detail:'Для еды пока не хватает продуктов, сил или подходящего рецепта. Проверь запасы и энергию.'};
}
function afterWorkPlan(state:GameState,role:CharacterId,phase=dayPhase(state.clock)):{id:string;icon:string;title:string}{
 const p=state.characters[role];
 const needsFirst=([['hunger','Поесть дома','🍲'],['energy','Выспаться','😴'],['hygiene','Принять душ','🚿']] as const).filter(([n])=>p[n]<=45).sort(([a],[b])=>p[a]-p[b]);
 if(needsFirst.length){const [n,title,icon]=needsFirst[0];return {id:'need-'+n,title,icon};}
 if(p.energy<=75&&furniture(state,'sofa','sofaRest')&&wishAvailable(state,role,'rest-break'))return {id:'rest-break',title:'Отдохнуть на диване',icon:'🛋️'};
 if(role==='vlad'&&furniture(state,'desk','deskGames')&&wishAvailable(state,role,'game-break'))return {id:'game-break',title:phase==='evening'||phase==='night'?'Провести вечер за игрой':'Немного поиграть',icon:'🎮'};
 if(role==='alina'&&!state.furnishing.soldFixtures?.includes('sofa')&&wishAvailable(state,role,'reading'))return {id:'reading',title:'Почитать любимую книгу',icon:'📖'};
 if(furniture(state,'sofa','sofaMusic')&&wishAvailable(state,role,role==='vlad'?'favorite-music':'music-evening'))return {id:role==='vlad'?'favorite-music':'music-evening',title:'Послушать музыку',icon:'🎵'};
 return {id:'after-work',title:'Вернуться домой и отдохнуть',icon:'🏠'};
}
export function wishesFor(state:GameState,role:CharacterId):Wish[]{
  const person=state.characters[role],place=state.world.places[role],work=workContext(state,role);
  const info=(id:string,icon:string,title:string,detail:string,cta:string,status:'info'|'later'='info',need?:VitalNeed):Wish=>({id,icon,title,detail,cta,status,need,urgency:need&&person[need]<=25?'urgent':status==='later'?'calm':'wish'});
  if(work){
    const now=gameMinutes(state.clock),left=Math.max(0,work.shift.endsAt-now),care=work.shift.workCare;
    const result:Wish[]=[];
    const need=(['bladder','hunger','energy','hygiene','comfort','fun','social'] as VitalNeed[]).sort((a,b)=>person[a]-person[b]).find(n=>person[n]<=50);
    if(need)result.push(info('work-need-'+need,emoji[need],titles[need],NEED_INFO[need].label+' · '+Math.round(person[need])+'% · '+workNeedHint(state,role,need),work.away?'В течение смены':'После работы','info',need));
    result.push(info('work-shift','💼','Закончить '+(work.kind==='gig'&&work.away?'подработку':'текущую работу'),work.label+' · осталось '+Math.floor(left/60)+' ч '+left%60+' мин'+(work.away?' · '+workBreakStatus(state,role):''),'Работа продолжается'));
    const plan=afterWorkPlan(state,role,dayPhase(clockAt(work.shift.endsAt)));
    result.push(info('after-work',plan.icon,plan.title,care?.active?'Сейчас: '+WORK_BREAKS[care.active.kind].label.toLowerCase()+'. План на свободное время после смены.':'План на свободное время. Когда работа закончится, можно будет заняться этим дома.','После смены','later'));
    return result.slice(0,3);
  }
  if(place===SEA_PLACE){
    if(!seaGuest(state,role))return [];
    const candidates:[SeaAction,string,VitalNeed?][]=[
      ['seaBeachToilet','🚻','bladder'],['seaBeachShower','🚿','hygiene'],
      ['seaShade','⛱️','comfort'],[role==='vlad'?'seaCrawl':'seaFloat','🌊','fun'],
      [role==='vlad'?'seaWalk':'seaShell',role==='vlad'?'🌊':'🐚'],
    ];
    if(seaCottage(state))candidates.push(['seaSleep','🌙','energy']);
    return candidates.sort(([, ,a],[, ,b])=>(a?person[a]:88)-(b?person[b]:88)).flatMap(([action,icon,need]):Wish[]=>{
      const id=need?'need-'+need:'seaside-'+action,d=seaAction(action);
      if(need&&person[need]>52||!wishAvailable(state,role,id))return [];
      return [{id,icon,need,title:d.name,detail:d.cottage?'Летний домик':'Морской бриз · входит во входной билет',
        cta:'К месту',command:{type:'local_activity',action,station:seaStation(d.facility)},
        urgency:need&&person[need]<=25?'urgent':need?'wish':'calm'}];
    }).slice(0,3);
  }
  if(place==='snow-valley'){
    if(!snowAccess(state,role))return [];
    const meal=snowMeal(state);
    const candidates:[SnowAction,string,VitalNeed?][]=[
      ['snowToilet','🚽','bladder'],['snowShower','🚿','hygiene'],['snowSleep','🌙','energy'],
      ['snowHotTub','♨️','comfort'],[role==='vlad'?'snowTube':'snowSkate','❄️','fun'],
    ];
    if(meal?.served&&meal.remaining.includes(role))candidates.push([
      meal.meal==='breakfast'?'snowBreakfast':meal.meal==='lunch'?'snowLunch':'snowDinner','🍽','hunger',
    ]);
    if(state.world.snowValley?.pets?.includes('verdell'))candidates.push(['snowDogWalk','🐾']);
    candidates.push(['snowBuild','⛄']);
    return candidates.sort(([, ,a],[, ,b])=>(a?person[a]:88)-(b?person[b]:88)).flatMap(([action,icon,need]):Wish[]=>{
      const id=need?'need-'+need:'winter-'+action,d=snowActivity(action);
      if(need&&person[need]>52||!wishAvailable(state,role,id))return [];
      return [{id,icon,need,title:d.name,detail:'Снежная долина · включено в аренду',cta:'К месту',command:{type:'local_activity',action,station:snowStation(d.facility)},urgency:need&&person[need]<=25?'urgent':need?'wish':'calm'}];
    }).slice(0,3);
  }
  if(place==='resort'){
    const wishes:Wish[]=[];if(!resortAccess(state,role))return wishes;const service=resortService(state),film=Object.keys(RESORT_MEDIA).find(id=>id.startsWith('resortFilm-')) as import('./resort').ResortAction|undefined;
    const entries:[VitalNeed,string,WishCommand|undefined][]=[['bladder','В туалет',{type:'local_activity',station:'resort-toilet',action:'resortToilet'}],['hygiene','Принять душ',{type:'local_activity',station:'resort-shower',action:'resortShower'}],['energy','Поспать',{type:'local_activity',station:'resort-bed',action:'resortSleep'}],['comfort','Отдохнуть',{type:'local_activity',station:'resort-terrace',action:'resortRest'}],['fun','Посмотреть фильм',film?{type:'local_activity',station:'resort-media',action:film}:undefined],['hunger','Поесть на веранде',service?.served&&service.remaining.includes(role)?{type:'local_activity',station:'resort-terrace',action:service.meal==='breakfast'?'resortBreakfast':service.meal==='lunch'?'resortLunch':'resortDinner'}:undefined]];
    for(const [need,cta,command] of entries.sort((a,b)=>person[a[0]]-person[b[0]])){if(person[need]<=50&&command&&wishAvailable(state,role,'need-'+need))wishes.push({id:'need-'+need,need,icon:emoji[need],title:titles[need],detail:NEED_INFO[need].label+' · '+Math.round(person[need])+'% · в коттедже',cta,command,urgency:person[need]<=25?'urgent':'wish'});if(wishes.length>=2)break;}
    if(wishes.length<3&&person.energy>=45&&person.hunger>=35){const action=person.comfort<65||role==='alina'?'resortJacuzzi':'resortPool';const id='holiday-'+action;if(wishAvailable(state,role,id))wishes.push({id,icon:action==='resortPool'?'🏊':'♨️',title:action==='resortPool'?'Поплавать в большом бассейне':'Отдохнуть в джакузи',detail:'Отдых входит в аренду коттеджа.',cta:'К месту отдыха',command:{type:'local_activity',action,station:action==='resortPool'?'resort-pool':'resort-jacuzzi'},urgency:'calm'});}
    return wishes;
  }
  if(place!=='home'){
    const wishes:Wish[]=[];
    for(const need of [...needs].sort((a,b)=>person[a]-person[b]).filter(n=>person[n]<=50).slice(0,2)){
      const local=need==='hunger'&&place==='cafe'?'Можно заказать еду в кафе.':need==='fun'&&place==='venue'?'Выбери развлечение в зале.':need==='comfort'&&['spa','park','lake'].includes(place)?'Можно отдохнуть здесь.':'Восполни потребность в подходящем месте или дома.';
      wishes.push(info('away-need-'+need,emoji[need],titles[need],NEED_INFO[need].label+' · '+Math.round(person[need])+'% · '+local,'Выбрать действие на месте','info',need));
    }
    if(place==='park'&&state.world.dogWalker===role&&wishAvailable(state,role,'dog-walk'))wishes.push({id:'dog-walk',icon:'🐕',title:'Поиграть с Верделлом в парке',detail:'Проведи время с собакой на площадке.',cta:'К площадке',command:{type:'local_activity',action:'dog',station:'park-dog'},urgency:'calm'});
    const local=(id:string,icon:string,title:string,detail:string,action:LocalActivity,station:string,need?:VitalNeed)=>{if((wishes.length<3||need&&wishes.some(w=>w.need===need))&&stationById(place,station)&&wishAvailable(state,role,id)){const w:Wish={id,icon,title,detail,cta:'К месту занятия',command:{type:'local_activity',action,station},urgency:need&&person[need]<=25?'urgent':need?'wish':'calm',need};const at=need?wishes.findIndex(x=>x.need===need):-1;if(at>=0)wishes[at]=w;else wishes.push(w);}};
    if(place==='park'){
      if(person.comfort<=50)local('need-comfort','🪑','Посидеть под соснами','Отдохнуть на скамейке в парке.','rest','park-bench','comfort');
      if(person.energy>=40&&person.hunger>=30&&person.fun<85)local('park-badminton','🏸','Поиграть в бадминтон','Немного движения на свежем воздухе.','badminton','park-badminton');
      local('park-swing','🌿','Покачаться на качелях','Спокойный отдых под навесом.','swing','park-swing');
    }
    if(place==='lake'&&lakeAccess(state,role)){
      const visit=state.world.lake?.[role];
      if(person.bladder<=50)local('need-bladder','🚽','Сходить в туалет','На территории есть санузел.','lakeToilet','lake-toilet','bladder');
      if(person.hygiene<=50)local('need-hygiene','🧼','Умыться','На территории есть умывальник.','lakeWash','lake-wash','hygiene');
      const fishing=Object.keys(FISH_ACTIONS).find(a=>FISH_ACTIONS[a as LakeFishAction]===visit?.rod) as LakeFishAction|undefined;
      if(role==='vlad'&&fishing&&!visit?.catch&&person.energy>=35&&person.hunger>=25)local('lake-fishing','🎣','Порыбачить на озере','Снасть уже арендована. Можно попробовать поймать рыбу.',fishing,'lake-pier');
      if(lakeCanSwim(state)&&person.energy>=50&&person.hunger>=35)local('lake-swim','🏊','Поплавать в озере','Погода подходит для купания.','lakeSwim','lake-swim');
      local('lake-view','🌲','Полюбоваться озером','Посидеть у воды, отдохнуть от суеты.','lakeView','lake-view');
    }
    if(place==='spa'){
      const suffix=role==='vlad'?'v':'a';
      const choices: [SpaAction,string,string,string][]=[['spaShower','spa-shower-'+suffix,'Принять душ','🚿'],['spaLounge','spa-lounge-'+suffix,'Отдохнуть на лежаке','🪑'],['spaJacuzzi','spa-jacuzzi','Расслабиться в джакузи','♨️'],['spaPool','spa-pool','Поплавать в бассейне','🏊']];
      if(person.hygiene>50)choices.shift();
      for(const [a,station,title,icon] of choices)if(!spaDenial(state,role,a))local('spa-'+a,icon,title,'Доступная процедура в рамках текущего посещения.',a,station);
    }
    if(place==='fitness'&&fitnessAccess(state,role)){
      const p=fitnessProfile(state,role),suffix=role==='vlad'?'v':'a';
      if(person.bladder<=50)local('need-bladder','🚽','Сходить в туалет','В клубе есть санузел.','fitnessToilet','fitness-toilet-'+suffix,'bladder');
      if(person.hygiene<=50)local('need-hygiene','🚿','Принять душ','Освежиться после тренировки.','fitnessShower','fitness-shower-'+suffix,'hygiene');
      if(person.energy>=40&&person.hunger>=40&&(p.trainingDay!==state.clock.day||(p.dailyGain??0)<8)){
        const facility=role==='alina'?'mat':'treadmill',exercise=fitnessExercise(facility)!;
        if(p.fatigue+exercise.fatigue<=85)local('fitness-personal','🏋️',role==='alina'?'Сделать растяжку':'Немного кардио','Доступная тренировка в оплаченном клубе.','fitnessTrain',role==='alina'?'fitness-mat-a':'fitness-treadmill-a');
      }
    }
    if(place==='cafe'){
      const order=state.world.cafe[role];if(order&&(order.pickedUp||order.table&&order.readyAt<=gameMinutes(state.clock))){const station=order.table??'cafe-left';local('cafe-meal','🍽️','Поесть в кафе','Заказ уже готов, осталось сесть за столик.','dine',station,person.hunger<=50?'hunger':undefined);}
    }
    if(wishes.length<3){const title=place==='education'?'Освоить новый материал':place==='salon'?'Уделить внимание клиентам':place==='dev-studio'?'Продвинуться в разработке':place==='cafe'?'Приятно провести время в кафе':place==='park'?'Насладиться прогулкой':place==='lake'?'Отдохнуть на природе':'Заняться делами на месте';wishes.push(info('place-plan-'+place,PLACES[place].icon,title,PLACES[place].name+' · выбери доступное действие в заведении.','На месте'));}
    return wishes.slice(0,3);
  }
  const sorted=[...needs].sort((a,b)=>person[a]-person[b]);
  const wishes:Wish[]=[];
  const make=(need:VitalNeed):Wish=>{
    const value=Math.round(person[need]);
    let command:WishCommand|undefined;
    let cta='Выполнить';
    let detail=NEED_INFO[need].label+' · '+value+'%';
    switch(need){
      case 'bladder': command={type:'act',actionId:'toiletUse'};cta='В туалет';break;
      case 'hygiene': command={type:'act',actionId:'bathShower'};cta='Принять душ';break;
      case 'hunger':{const food=foodWish(state,role);command=food.command;cta=food.cta;detail=food.detail+' Голод: '+value+'%';break;}
      case 'energy':{
        const bed=!state.furnishing.soldFixtures?.includes('bed')||state.furnishing.placed.some(isSleepBed);
        if(bed){command={type:'sleep_start',mode:value<=25?'half':'full'};cta=value<=25?'Вздремнуть':'Лечь спать';}
        else{command=furniture(state,'sofa','sofaRest');cta=command?'Отдохнуть':'Нет кровати';}
        detail=command?'Энергия: '+value+'%. Сон и отдых помогут восстановиться.':'Для сна нужна установленная кровать.';
        break;
      }
      case 'social': command=furniture(state,'sofa','sofaCall')??furniture(state,'table','tableTalk');
        cta=command?'Пообщаться':'Нет места';detail=command?'Общение: '+value+'%. Хочется услышать близких.':'Нужен доступный диван или стол.';
        break;
      case 'fun':{
        command=(role==='vlad'?furniture(state,'desk','deskGames'):furniture(state,'sofa','sofaMusic'))
          ??furniture(state,'sofa','sofaMusic')??teaBreakCommand(state,role);
        const action=command?.type==='furniture_use'?command.action:
          command?.type==='act'?command.actionId:command?.type==='cook'?'kitchenTea':'';
        cta=action==='sofaMusic'?'Послушать музыку':action==='kitchenTea'?'Выпить чаю':command?'Поиграть':'Нет доступного занятия';
        detail='Досуг: '+value+'%. Выбранное занятие действительно восполняет досуг.';
        break;
      }
      case 'comfort':command=furniture(state,'sofa','sofaRest')??{type:'act',actionId:'kitchenTidy'};
        cta='Навести уют';detail='Комфорт: '+value+'%. Устроиться поудобнее или привести дом в порядок.';
        break;
    }
    return {id:'need-'+need,need,icon:emoji[need],title:titles[need],detail,cta,command,
      urgency:value<=25?'urgent':'wish'};
  };
  // Needs are genuine only at the same threshold as need autonomy.
  // Pleasant plans below never masquerade as a physiological need.
  const pressing=sorted.filter(need=>person[need]<=50&&wishAvailable(state,role,'need-'+need)).slice(0,2);
  for(const need of pressing){const w=make(need);if(w.command&&['act','furniture_use'].includes(w.command.type)){const denial=taskAccessError(state,w.command as import('./protocol').TimedCommand);if(denial){w.command=undefined;w.cta='Недоступно';w.detail+=' · '+denial;}}wishes.push(w);}
  if(state.world.places[role]==='park'&&state.world.dogWalker===role&&wishAvailable(state,role,'dog-walk'))wishes.push({id:'dog-walk',icon:'🐕',title:'Поиграть с Верделлом в парке',detail:'Проведи время с собакой на площадке.',cta:'К площадке',command:{type:'local_activity',action:'dog',station:'park-dog'},urgency:'calm'});
  if(state.world.places[role]==='home'&&person.hunger<95&&person.hunger>50&&favoriteBonusReady(state,role)&&wishAvailable(state,role,'favorite-meal')){
    const now=gameMinutes(state.clock);
    const fresh=state.readyFood.filter(b=>b.storage==='table'&&b.portions>0&&b.expiresAt>now).sort((a,b)=>a.expiresAt-b.expiresAt);
    const item=fresh.find((b,i)=>fresh.findIndex(x=>x.kind===b.kind&&x.item===b.item)===i&&favoriteFood(state,role,b.kind,b.item)&&b.quality!=='bad'&&b.quality!=='average'&&!(b.kind==='meal'&&isGrillRecipe(b.item as RecipeId)));
    if(item){const meal=item.kind==='meal'?RECIPES[item.item as RecipeId]:TAKEOUT[item.item as TakeoutId];
      wishes.push({id:'favorite-meal',icon:'♥',title:'Полакомиться любимым',detail:meal.name+' · свежая порция уже на столе.',cta:'Попробовать',command:item.kind==='meal'?{type:'eat',recipe:item.item as RecipeId}:{type:'eat_takeout',item:item.item as TakeoutId},urgency:'calm'});}
  }
  const pet:PetId=PERSONALITIES[role].pet;
  const plans:Wish[]=[];
  const add=(id:string,icon:string,title:string,detail:string,cta:string,command:WishCommand|undefined)=>{
    if(command&&wishAvailable(state,role,id)&&(!['act','furniture_use','read_book','study','vanity_care'].includes(command.type)||!taskAccessError(state,command as import('./protocol').TimedCommand)))plans.push({id,icon,title,detail,cta,command,urgency:'calm'});
  };
  for(const id of [pet,pet==='verdell'?'simba':'verdell'] as const){
    if(petAway(state,id)||id==='verdell'&&state.world.dogWalker)continue;
    const p=state.pets[id],name=id==='verdell'?'Верделла':'Симбу';
    if(p.satiety<=50&&state.petBowls[id]===0&&state.petFood[id]>0)add('pet-feed-'+id,'🥣','Наполнить миску: '+(id==='verdell'?'Верделл':'Симба'),'Питомец проголодался, а в миске пусто. Корм есть дома.','Насыпать корм',{type:'pet_action',pet:id,action:'feed'});
    if(id!==pet&&p.happiness>45)continue;
    if(p.routine?.kind==='sleep'||p.energy<25||p.satiety<20)continue;
    const variant=p.happiness<65&&person.energy>=35&&p.energy>=42&&p.satiety>=35?'play':state.clock.day%3===0?'brush':'pet';
    add('companion-'+id,'🐾',variant==='play'?'Поиграть с '+(id==='verdell'?'Верделлом':'Симбой'):variant==='brush'?'Расчесать '+name:'Погладить '+name,variant==='play'?'Хочется провести время с питомцем, пока у него есть силы.':variant==='brush'?'Немного заботы о шерсти и спокойного общения.':'Хочется уделить питомцу внимание.',variant==='play'?'Поиграть':variant==='brush'?'Расчесать':'Погладить',{type:'pet_action',pet:id,action:variant});
  }
  const phaseNow=dayPhase(state.clock),partner=role==='vlad'?'alina':'vlad';
  const jointChoices=[
    ['sofaTalk','Поговорить вдвоём','Хочется обсудить, как прошёл день.'],
    ['yardRest','Посидеть вместе во дворе','Свежий воздух и спокойный разговор.'],
    ['musicTogether','Послушать музыку вместе','Немного общего отдыха без спешки.'],
    ['teaTogether','Выпить чай вдвоём','Заварить две чашки из домашних запасов.'],
    ['yardTea','Чай на свежем воздухе','Посидеть вдвоём с чашкой чая во дворе.'],
    ['cuddle','Прижаться друг к другу','Хочется немного тепла и нежности.'],
    ['bedRest','Полежать рядом','Спокойно отдохнуть вместе, не засыпая.'],
    ['shareLoad','Распределить домашние дела','Хочется обсудить заботы о доме и помочь друг другу.'],
  ] as const;
  const order=person.energy<60||state.characters[partner].energy<60?[6,2,5,0,3,1,4]:phaseNow==='morning'?[3,4,0,1,2,5,6]:phaseNow==='day'?[1,4,3,0,2,5,6]:[5,3,2,0,6,1,4];
  const shift=state.clock.day%3,ranked=[...order.slice(shift,3),...order.slice(0,shift),...order.slice(3)];
  const reconnect=bondNeedsAttention(state),axis=weakestBond(bondFor(state));
  const preferred=reconnect?(axis==='love'?[5,0,3]:axis==='harmony'?[7,3,4,0,1]:[0,2,3]):bondWarm(state)?[5,6,0]:[];
  const together=[...new Set([...preferred,...ranked])].map(i=>jointChoices[i]).find(c=>!socialRestriction(SOCIAL_BY_ID.get(c[0])!,state,role));
  if(together)add('together-time','♡',together[1],reconnect?(axis==='harmony'?'Хочется снова почувствовать себя командой. ':axis==='love'?'Хочется больше нежности. ':'Хочется снова почувствовать близость. ')+together[2]:together[2],'Предложить',{type:'together',action:together[0]});
  const personalSkill=role==='vlad'?'technology':'practical';
  const profile=state.education.characters[role];
  const rank=skillRank(profile.xp[personalSkill]);
  // Use the real free practice at the current tier, not a repeatedly used
  // short desktop action. No purchase, travel or career starts automatically.
  const practice=state.world.places[role]==='home'&&!state.furnishing.soldFixtures?.includes('table')
    ? careerStudyRecommendation(role,profile,personalSkill,true)
    : undefined;
  const learningCommand:WishCommand|undefined=rank.level>=20||state.world.places[role]!=='home'?undefined:practice
    ?{type:'study',material:practice.id}:!state.furnishing.soldFixtures?.includes('desk')
      ?{type:'act',actionId:role==='vlad'?'vladStudy':'alinaStudy'}:undefined;
  if(rank.next>0&&rank.next-rank.current<=15&&learningCommand)add('goal-'+personalSkill+'-'+(rank.level+1),'🏆','Новый уровень: '+SKILLS[personalSkill][1],'Достигнуть '+(rank.level+1)+' уровня навыка.','Практиковаться',learningCommand);
  if(role==='vlad'){
    add('learn-dev','💻','Освоить что-то новое','Интересно попробовать новый приём в разработке.','Учиться',learningCommand);
    add('game-break','🎮',dayPhase(state.clock)==='evening'||dayPhase(state.clock)==='night'?'Вечер за игрой':'Немного поиграть','Хочется отвлечься от дел и поиграть.','Поиграть',furniture(state,'desk','deskGames'));
    add('favorite-music','🎵','Включить любимую музыку','Немного музыки для хорошего настроения.','Послушать',furniture(state,'sofa','sofaMusic'));
  }else{
    if(state.world.places.alina==='home'){
      const effects=careEffects(state);
      if(!effects.some(e=>CARE[e.id].group==='hair'&&CARE[e.id].points>=15))add('vanity-style','✨','Сделать красивую укладку','Хочется уделить немного времени себе.','Сделать укладку',{type:'vanity_care',care:'style'});
      if(!effects.some(e=>CARE[e.id].group==='skin'))add('vanity-skin','🌸','Уделить время себе','Небольшая процедура ухода.','Уход за кожей',{type:'vanity_care',care:'skin'});
      if(careTopicAvailable(state,role,'nearTalk:careLook'))add('vanity-compliment','♡','Поделиться своим образом','Хочется услышать мнение Влада.','Спросить Влада',{type:'together',action:'nearTalk:careLook'});
    }
    add('learn-hair','📚','Изучить новую технику ухода','Хочется разобраться в восстановлении волос.','Учиться',learningCommand);
    add('music-evening','🎵','Музыка для настроения','Хочется устроить небольшой музыкальный перерыв.','Послушать',furniture(state,'sofa','sofaMusic'));
    add('quiet-call','💬','Позвонить близким','Приятно узнать, как прошёл день у близких.','Позвонить',furniture(state,'sofa','sofaCall'));
  }
  const books:BookId[]=role==='alina'?['pride','comrades','flowers','master','express','potter']:['martian','dune','orwell','holmes','treasure','eightyDays'];
  const book=books[(state.clock.day-1)%books.length];
  if(phaseNow==='morning'&&person.energy>=30&&person.energy<90&&coffeeCupsToday(state,role)<COFFEE_CUPS_PER_DAY){const tier=coffeeMachineTier(state,role),beans=tier&&BEAN_COFFEE.find(b=>state.pantry[b]>0),instant=INSTANT_COFFEE.find(b=>state.pantry[b]>0);const blend=beans||instant;if(blend)add('morning-coffee','☕','Начать день с кофе','Есть кофе в запасе, дневной лимит не исчерпан.','Приготовить кофе',{type:'brew_coffee',blend,...(beans?{drink:role==='alina'?'Латте' as const:'Американо' as const}:{}),seat:state.furnishing.soldFixtures?.includes('table')?'yardTable':'table'});}
  if(phaseNow==='morning'&&person.energy>=60&&person.hunger>=50)add('morning-stretch','🌅','Сделать утреннюю зарядку','Немного размяться перед началом дня.','Размяться',{type:'act',actionId:'bedStretch'});
  if(phaseNow==='morning'&&person.hygiene<90)add('morning-teeth','🪥','Почистить зубы','Начать день со свежести.','Почистить зубы',{type:'act',actionId:'bathTeeth'});
  if(person.energy>=40&&person.comfort<85)add('fresh-air','🌿','Посидеть на веранде','Немного тишины на свежем воздухе.','Отдохнуть',{type:'act',actionId:'yardLounge'});
  if(person.energy>=45&&phaseNow==='day')add('personal-plan','📒',role==='vlad'?'Обдумать планы на день':'Спланировать свои дела','Спокойно записать и обдумать ближайшие дела.','Спланировать',furniture(state,'table','tablePlan'));
  if(person.energy>=35&&person.comfort<80&&phaseNow==='morning')add('make-bed','🛏️','Заправить кровать','Начать день с порядка в спальне.','Заправить',{type:'act',actionId:'bedMake'});
  if(role==='vlad'&&person.energy>=55&&person.fun<90)add('tech-video','📺','Посмотреть интересную передачу','Небольшой перерыв перед следующими делами.','Смотреть',{type:'act',actionId:'watchTv'});
  if(role==='alina'&&person.energy>=50&&phaseNow==='day')add('client-practice','📋','Потренироваться общаться с клиентами','Хочется увереннее вести консультации.','Практиковаться',furniture(state,'desk','alinaConsult'));
  if(!state.furnishing.soldFixtures?.includes('sofa'))add('reading','📖','Почитать «'+BOOKS[book][0]+'»','Хочется немного времени с книгой.','Почитать',{type:'read_book',book});
  if(role==='alina'&&person.energy>=45&&person.hygiene<85&&person.comfort<85&&(phaseNow==='evening'||phaseNow==='night'))add('bath-relax','🛁','Устроить спокойный вечер с ванной','Пенная ванна поможет расслабиться после дел.','Принять ванну',{type:'act',actionId:'bathFoam'});
  if(state.characters[role].energy>=35) {
    add('tea-break','🍵','Уютное чаепитие','Хочется спокойно посидеть с чашкой чая.','Заварить чай',teaBreakCommand(state,role));
    if(state.dirtyDishes.table+state.dirtyDishes.yardTable>0)
      add('cozy-home','🧽','Освободить стол','После еды хочется вернуть дому уют.','Помыть посуду',{type:'act',actionId:'kitchenDishes'});
  }
  const recipes=COOKING_ORDER.filter(id=>!isCatchRecipe(id)&&!isGrillRecipe(id)&&recipeAvailability(state,role,id).available&&wishAvailable(state,role,'cook-'+id));
  const favorites=recipes.filter(id=>favoriteFood(state,role,'meal',id));
  const recipe=favorites.length?favorites[(state.clock.day-1)%favorites.length]:role==='alina'?recipes[(state.clock.day-1)%Math.max(1,recipes.length)]:recipes[0];
  if(recipe)add('cook-'+recipe,'🍳','Приготовить '+RECIPES[recipe].name.toLowerCase(),favoriteFood(state,role,'meal',recipe)?'Хочется приготовить любимый рецепт.':role==='alina'?'Хочется освоить или повторить интересный рецепт.':'Хочется приготовить домашнее блюдо.','Приготовить',{type:'cook',recipe});
  const recent=activeEmotions(state,role)[0]?.kind;
  const emotion=residentEmotion(state,role).id;
  if(person.energy>=35&&person.energy<=75&&(['shift','tense','tired'].includes(recent??emotion)||emotion==='tense'||emotion==='tired'))add('rest-break','🛋️','Немного отдохнуть','После дел хочется перевести дух.','Отдохнуть',furniture(state,'sofa','sofaRest'));
  const afterShift=recent==='shift'?afterWorkPlan(state,role).id:undefined;
  const contextPriority=(id:string):number=>{
    if(afterShift===id)return 10;
    if(recent==='shift'&&['rest-break','tea-break','music-evening','favorite-music'].includes(id))return 5;
    if((recent==='creativeSpark'||recent==='study'||recent==='readingMoment')&&id.startsWith('learn-'))return 5;
    if((recent==='quietMorning'||recent==='cozyEvening')&&['tea-break','together-time','reading'].includes(id))return 4;
    if((recent==='familyCare'||recent==='familyCoffee')&&id==='together-time')return 5;
    if(recent==='favoritePet'&&id==='companion-'+pet)return 4;
    if(recent==='tidyMoment'&&id==='tea-break')return 4;
    return 0;
  };
  const contextDetail=(wish:Wish):Wish=>{
    if(contextPriority(wish.id)===0)return wish;
    const reason=recent==='shift'?'После работы хочется переключиться.':recent==='creativeSpark'?'Пришла интересная идея.':recent==='quietMorning'?'Приятное начало дня.':recent==='cozyEvening'?'Хочется сохранить уютный вечер.':recent==='favoritePet'?'После приятного общения с питомцем.':recent==='tidyMoment'?'Дома стало уютнее.':'Хочется продолжить интересное занятие.';
    return {...wish,detail:reason+' '+wish.detail};
  };
  const phase=dayPhase(state.clock),cycle=state.clock.day+(role==='alina'?1:0);
  const phasePriority=(id:string)=>id.startsWith('goal-')?12:phase==='morning'&&['tea-break','vanity-style','vanity-skin'].includes(id)?4:phase==='day'&&(id.startsWith('learn-')||id.startsWith('cook-')||id==='cozy-home')?3:(phase==='evening'||phase==='night')&&['game-break','reading','tea-break','together-time','music-evening','favorite-music'].includes(id)?3:0;
  const priority=(id:string)=>wishEmotionPriority(id,role,emotion)+contextPriority(id)+phasePriority(id)+(id.startsWith('pet-feed-')?9:0)+(id==='bath-relax'?4:0)+(id.startsWith('morning-')?4:0)+(id==='fresh-air'&&person.comfort<75?3:0)+(id==='client-practice'&&person.energy>=65?2:0)+(id==='together-time'?(reconnect?12:person.social<75?3:0):0);
  const ordered=plans.map((_,i)=>plans[(cycle+i)%plans.length]).sort((a,b)=>priority(b.id)-priority(a.id));
  for(const plan of ordered){
    if(wishes.length>=3)break;
    if(!wishes.some(w=>JSON.stringify(w.command)===JSON.stringify(plan.command)))wishes.push(contextDetail(plan));
  }
  if(!pressing.length&&person.energy>=65&&person.hunger>=65&&person.bladder>=65&&state.clock.day%4===0&&phase==='day'&&recent!=='shift'&&state.money>=800&&!wishes.some(w=>w.id.startsWith('goal-')||w.id.startsWith('pet-feed-'))){const plan=role==='vlad'?'Съездить на рыбалку':'Выбраться на природу';const future=info('trip-idea','🌲',plan,'План на свободный день. Выбери поездку в автомобиле, когда будет удобно.','На свободное время','later');if(wishes.length<3)wishes.push(future);else wishes[2]=future;}
  return wishes.slice(0,3);
}
