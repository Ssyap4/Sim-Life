import {workContext,workBreakStatus,workNeedHint,WORK_BREAKS} from './workContext';
import {PLACES} from './locations';
import {RESORT_MEDIA,resortAccess,resortService} from './resort';
import {petAway} from './grooming';
import {favoriteFood,favoriteBonusReady} from './foodTastes';
import {recipeAvailability,teaBreakCommand} from './recipeAvailability';
import {isCatchRecipe} from './lake';
import {holidayRecipeOpen} from './recipeAvailability';
/** Contextual, actionable Sims-style wishes (no fake XP, spending or server state). */
import { residentEmotion,wishEmotionPriority,PERSONALITIES,activeEmotions } from './emotions';
import { RECIPES,TAKEOUT, ingredientList, isGrillRecipe, type RecipeId, type TakeoutId } from './food';
import { COOKING_RECIPES, COOKING_ORDER } from './cookingProgression';
import { SOCIAL_BY_ID, socialRestriction } from './socialLife';
import { SKILLS, skillRank } from './education';
import { careerStudyRecommendation } from './educationCatalog';
import { gameMinutes, clockAt, dayPhase, NEED_INFO, type VitalNeed } from './life';
import { canFurniturePerform, type FurnitureUseAction, type FurnitureUseCommand } from './furnitureUse';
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
  | {type:'together';action:'sofaTalk'|'yardRest'|'musicTogether'|'nearTalk:careLook'}
  | {type:'local_activity';action:'dog';station:'park-dog'}
  | {type:'local_activity';action:import('./resort').ResortAction;station:`resort-${string}`}
  | {type:'cook'|'eat';recipe:RecipeId;drinkSeat?:'table'|'yardTable'}
  | {type:'eat_takeout';item:TakeoutId}
  | {type:'pet_action';pet:PetId;action:'pet'}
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
    if(canFurniturePerform(item,action))return {type:'furniture_use',furnitureId:item.id,action};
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
  const current=skillRank(state.education.characters[role].xp.cooking).level;
  const recipe=[...COOKING_ORDER].sort((a,b)=>Number(RECIPES[a].hunger<40)-Number(RECIPES[b].hunger<40)).find(id=>holidayRecipeOpen(state,id)&&!isCatchRecipe(id)&&!isGrillRecipe(id)&&COOKING_RECIPES[id].minLevel<=current&&
    ingredientList(id).every(([ingredient,count])=>state.pantry[ingredient]>=count));
  if(recipe)return {command:{type:'cook',recipe},cta:'Приготовить',
    detail:'Есть ингредиенты для '+RECIPES[recipe].name.toLowerCase()+'.'};
  return {cta:'Нет продуктов',detail:'Для еды пока не хватает продуктов. Пополни запасы в телефоне.'};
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
  if(place==='resort'){
    const wishes:Wish[]=[];if(!resortAccess(state,role))return wishes;const service=resortService(state),film=Object.keys(RESORT_MEDIA).find(id=>id.startsWith('resortFilm-')) as import('./resort').ResortAction|undefined;
    const entries:[VitalNeed,string,WishCommand|undefined][]=[['bladder','В туалет',{type:'local_activity',station:'resort-toilet',action:'resortToilet'}],['hygiene','Принять душ',{type:'local_activity',station:'resort-shower',action:'resortShower'}],['energy','Поспать',{type:'local_activity',station:'resort-bed',action:'resortSleep'}],['comfort','Отдохнуть',{type:'local_activity',station:'resort-terrace',action:'resortRest'}],['fun','Посмотреть фильм',film?{type:'local_activity',station:'resort-media',action:film}:undefined],['hunger','Поесть на веранде',service?.served&&service.remaining.includes(role)?{type:'local_activity',station:'resort-terrace',action:service.meal==='breakfast'?'resortBreakfast':service.meal==='lunch'?'resortLunch':'resortDinner'}:undefined]];
    for(const [need,cta,command] of entries.sort((a,b)=>person[a[0]]-person[b[0]])){if(person[need]<=50&&command&&wishAvailable(state,role,'need-'+need))wishes.push({id:'need-'+need,need,icon:emoji[need],title:titles[need],detail:NEED_INFO[need].label+' · '+Math.round(person[need])+'% · в коттедже',cta,command,urgency:person[need]<=25?'urgent':'wish'});if(wishes.length>=2)break;}return wishes;
  }
  if(place!=='home'){
    const wishes:Wish[]=[];
    for(const need of [...needs].sort((a,b)=>person[a]-person[b]).filter(n=>person[n]<=50).slice(0,2)){
      const local=need==='hunger'&&place==='cafe'?'Можно заказать еду в кафе.':need==='fun'&&place==='venue'?'Выбери развлечение в зале.':need==='comfort'&&['spa','park','lake'].includes(place)?'Можно отдохнуть здесь.':'Восполни потребность в подходящем месте или дома.';
      wishes.push(info('away-need-'+need,emoji[need],titles[need],NEED_INFO[need].label+' · '+Math.round(person[need])+'% · '+local,'Выбрать действие на месте','info',need));
    }
    if(place==='park'&&state.world.dogWalker===role&&wishAvailable(state,role,'dog-walk'))wishes.push({id:'dog-walk',icon:'🐕',title:'Поиграть с Верделлом в парке',detail:'Проведи время с собакой на площадке.',cta:'К площадке',command:{type:'local_activity',action:'dog',station:'park-dog'},urgency:'calm'});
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
  for(const need of pressing)wishes.push(make(need));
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
    if(command&&wishAvailable(state,role,id))plans.push({id,icon,title,detail,cta,command,urgency:'calm'});
  };
  if(state.world.places[role]==='home'&&!petAway(state,pet)&&!(pet==='verdell'&&state.world.dogWalker))add('companion-'+pet,'🐾',pet==='verdell'?'Побыть с Верделлом':'Приласкать Симбу',
    'Хочется уделить любимому питомцу немного внимания.','Погладить',{type:'pet_action',pet,action:'pet'});
  if(state.world.places[role]==='home'&&!socialRestriction(SOCIAL_BY_ID.get('sofaTalk')!,state,role))add('together-time','♡','Провести время вместе','Спокойно поговорить вдвоём на диване.','Предложить',{type:'together',action:'sofaTalk'});
  if(state.world.places[role]==='home'){
    const together=plans.find(p=>p.id==='together-time');
    const preferred=person.comfort<60?'musicTogether':state.clock.minute>=360&&state.clock.minute<1140?'yardRest':'sofaTalk';
    if(!socialRestriction(SOCIAL_BY_ID.get(preferred)!,state,role)){
      const replacement:Wish={id:'together-time',icon:'♡',title:'Провести время вместе',detail:preferred==='yardRest'?'Посидеть и поговорить вдвоём во дворе.':preferred==='musicTogether'?'Отдохнуть рядом под музыку.':'Спокойно поговорить вдвоём на диване.',cta:'Предложить',command:{type:'together',action:preferred},urgency:'calm'};
      if(together)plans[plans.indexOf(together)]=replacement;
      else if(wishAvailable(state,role,replacement.id))plans.push(replacement);
    }
  }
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
  add('reading','📖','Почитать для себя','Хочется немного времени с интересной книгой.','Почитать',!state.furnishing.soldFixtures?.includes('sofa')?{type:'act',actionId:'sofaRead'}:undefined);
  if(state.characters[role].energy>=35) {
    add('tea-break','🍵','Уютное чаепитие','Хочется спокойно посидеть с чашкой чая.','Заварить чай',teaBreakCommand(state,role));
    if(state.dirtyDishes.table+state.dirtyDishes.yardTable>0)
      add('cozy-home','🧽','Освободить стол','После еды хочется вернуть дому уют.','Помыть посуду',{type:'act',actionId:'kitchenDishes'});
  }
  const recipes=COOKING_ORDER.filter(id=>!isCatchRecipe(id)&&!isGrillRecipe(id)&&recipeAvailability(state,role,id).available&&wishAvailable(state,role,'cook-'+id));
  const favorites=recipes.filter(id=>favoriteFood(state,role,'meal',id));
  const recipe=favorites.length?favorites[Math.floor(gameMinutes(state.clock)/180)%favorites.length]:role==='alina'?recipes[Math.floor(gameMinutes(state.clock)/180)%Math.max(1,recipes.length)]:recipes[0];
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
  const priority=(id:string)=>wishEmotionPriority(id,role,emotion)+contextPriority(id)+phasePriority(id);
  const ordered=plans.map((_,i)=>plans[(cycle+i)%plans.length]).sort((a,b)=>priority(b.id)-priority(a.id));
  for(const plan of ordered){
    if(wishes.length>=3)break;
    if(!wishes.some(w=>JSON.stringify(w.command)===JSON.stringify(plan.command)))wishes.push(contextDetail(plan));
  }
  return wishes.slice(0,3);
}
