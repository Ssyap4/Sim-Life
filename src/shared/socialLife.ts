import {pairMealOptions144,isPersonalTableCourse144} from './pairMeal144';
import {SEA_PAIRS,seaPair,seaAction,seaPrice,seaResource,seaGuest,seaCottage} from './seaBreeze';
import {SNOW_PAIR_ACTIONS,snowPair,snowAccess,snowActivity,snowMeal,snowResource} from './snowValley';
import {coffeeTasteItem,favoriteFood,favoritePriority} from './foodTastes';
import {lakeAccess,lakeCampFor} from './lake';
import {CARE_TOPICS,careTopicAvailable} from './vanity';
import {sharedCoffeeOptions} from './coffee';
import {GROCERIES} from './food';
import { BADMINTON_SECONDS } from './badminton';
import { PICNIC_SECONDS } from './park';
import { picnicPortions } from './picnic';
import { cafeSeatAt, CAFE_TALK_SECONDS, stationById, approachFor } from './locations';
import { dialogue } from './social/dialogue';
import {extendLegacyDialogue,legacyDialogueIndex,legacyRecall} from './social/legacyDialogue139';
import {COUPLE_DIALOGUE_TOPICS,coupleOpening,coupleTopicAvailable} from './social/coupleDialogue139';
import { BOOKS, GENRES, HOME_SECONDS, type HomeSeat } from './homeLife';
import { MEAL_EAT_SECONDS, RECIPES, TAKEOUT, isGrillRecipe, isHomeDrink, type RecipeId, type TakeoutId } from './food';
import { MATERIALS } from './educationCatalog';
import { skillRank } from './education';
import { recipeAvailability } from './recipeAvailability';
import {occasionsAhead} from './familyLife';
import {bondFor,bondNeedsAttention,bondWarm,bondTense} from './relationshipBond';
import { PETS, PET_IDS } from './pets';
import { gameMinutes } from './life';
import { serviceAvailable } from './services';
import { SPENDING_CATEGORIES, SPENDING_KEYS,budgetPeriod } from './familyBudget';
import type { CharacterId, GameState } from './protocol';
import type { Point } from './locations';

export const SOCIAL_GROUPS = {
  talk:['💬','Поговорить'], care:['💛','Поддержать'], home:['🏡','Сделать вместе'],
  romance:['♡','Нежность'], fun:['✦','Отдых'],
} as const;
export type SocialGroup = keyof typeof SOCIAL_GROUPS;
export type HomeEveningPhase = 'prepare' | 'dine' | 'unwind' | 'complete';
/** Shared, saved steps of a real two-player evening; no stages are credited on invite or cancellation. */
export interface HomeEvening {
  /** Unspecified kind is the original 0.26 cooked-dinner plan. */
  kind?: 'cook' | 'leftovers' | 'takeout';
  recipe?: RecipeId;
  takeoutItem?: TakeoutId;
  phase: HomeEveningPhase;
  startedAt: number;
  completedAt?: number;
  /** A grounded, non-punitive mood response to how the family felt when planning. */
  occasion?: 'comfort' | 'rest' | 'ordinary';
  attentionTo?: CharacterId;
}
export const eveningDishId = (evening:HomeEvening) =>
  evening.kind==='takeout' ? evening.takeoutItem : evening.recipe;
export const eveningMealName = (evening:HomeEvening) =>
  evening.kind==='takeout' ? TAKEOUT[evening.takeoutItem!]?.name??'готовая еда'
    : RECIPES[evening.recipe!]?.name??'домашнее блюдо';
export const eveningDinnerAction = (evening:HomeEvening) =>
  evening.kind==='takeout' ? 'takeout' as const : 'eat' as const;
export function eveningSelection(item:string) {
  const [prefix,id]=item.split(':');
  if(prefix==='takeout'&&Object.hasOwn(TAKEOUT,id))
    return {kind:'takeout' as const,takeoutItem:id as TakeoutId};
  if(prefix==='leftovers'&&Object.hasOwn(RECIPES,id))
    return {kind:'leftovers' as const,recipe:id as RecipeId};
  if(Object.hasOwn(RECIPES,item))
    return {kind:'cook' as const,recipe:item as RecipeId};
  return null;
}
import { LEISURE, leisureAction } from './leisure';
import { FURNITURE_BY_ID } from './furniture';
import { bedCapacity } from './bedSleep';
import { furnitureUseLocation,diningLocation,sofaFacesTv,hasHomeTvSeat } from './furnitureUse';
import {CONSOLE_GAMES,consoleLibrary} from './consoleCatalog';
import {consolePlayError} from './consoleAccess';
import {petAway} from './grooming';
import {RESORT_MEDIA,RESORT_PAIR_REST,resortPairRest,isResortCraft,resortSwimDenial,resortMedia,resortAccess,isResortMassage,RESORT_MASSAGES,resortFloatingDenial,RESORT_FLOAT_BREAKFAST} from './resort';
import {VENUE_GAMES,isVenueGame,venueDenial} from './venue';
export type PairMotion = 'holidayDecorate'|'holidayCelebrate'|'resortMedia' | 'venueManual' | 'venue' | 'gift'|'sofaMassage'|'console' | 'talk'|'listen'|'explain'|'laugh'|'shoulder'|'hug'|'closeHug'|'kiss'|'cheek'|'hands'|'hair'|
  'slowDance'|'dance'|'highFive'|'cuddle'|'sofaLean'|'sofaHands'|'sofaKiss'|'sofaHug'|'bedRest'|'breakfastReceive'|'breakfastServe'|'teaTogether'|'yardHookah'|'musicTogether'|'sitTalk'|'cook'|'prep'|'grill'|'eat'|'serve'|'wash'|'unpack'|'read'|'watch'|'pet'|'feed'|'stroll'|'chess'|'badminton'|'leisure';
type Context = 'bondTense'|'bondWarm'|'holidayStock'|'holidayPlan'|'holiday'|'vanity'|'shift'|'promotion'|'achievement'|'memory'|'film'|'tired'|'lowBudget'|'hungryPet'|'readyFood'|'lowPantry'|'savings'|'overBudget'|'billDue'|'eveningUnwind'|'morningGreeting'|'nightGreeting'|'returnGreeting';
export type ObjectActivity = 'lakeGather' | 'seaActivity' | 'snowActivity' | 'resortRelax' | 'resortMedia' | 'venue' | 'console' | 'cook'|'grill'|'eat'|'takeout'|'bring'|'serve'|'dishes'|'unpack'|'tv'|'film'|'youtube'|'lesson'|'read'|
  'petPlay'|'petFeed'|'petPet'|'petBrush'|'walk'|'parkRest'|'parkBadminton'|'parkSwing'|'parkTalk'|'lakeTalk'|'leisure'|'picnic'|'cafeMeal'|'cafeTalk'|'sofa'|'table'|'bedRest'|'teaTogether'|'yardTea'|'yardRest'|'pergolaTogether'|'yardCoffee'|'yardHookah'|'breakfastCare'|'breakfastBed';
export type SocialActivity = {
  id:string; title:string; group:SocialGroup; lines:readonly string[]; replies:readonly string[]; motion:PairMotion;
  seconds:number; context?:Context; object?:ObjectActivity; resource?:string; independent?:boolean; memorable?:boolean;
};
export const BREAKFAST_RECIPES:readonly RecipeId[]=['omelette','toast','porridge','sandwich','pancakes','fruitSalad','syrniki','zucchiniFritters'];
import {FAMILY_GIFTS,familyGift,isGift,giftCount} from './gifts';
export {familyGift} from './gifts';
const giftActivities:SocialActivity[]=Object.entries(FAMILY_GIFTS).map(([id,g])=>({id,title:g.emoji+' Вручить: '+g.label,group:'romance',lines:['Это тебе. Хотелось порадовать тебя сегодня.'],replies:['Спасибо, очень приятно!','Какой приятный сюрприз!'],motion:'gift',seconds:20,memorable:true}));
import {HOLIDAY_ACTIONS,HOLIDAY_GOODS,holidayAction,holidayActionDenial} from './holidayDecor124';
const holidayActivities:SocialActivity[]=Object.entries(HOLIDAY_ACTIONS).map(([id,a])=>({
 id,title:a.kind==='decor'?(a.install?'Установить вместе: ':'Убрать вместе: ')+HOLIDAY_GOODS[a.id].name:a.id==='poppers'?'Запустить хлопушки вдвоём':'Зажечь бенгальские огни вдвоём',
 group:a.kind==='decor'?'home':'fun',motion:a.kind==='decor'?'holidayDecorate':'holidayCelebrate',context:'holidayStock',
 lines:[a.kind==='decor'?'Давай займёмся украшениями вместе.':'Выйдем во двор и устроим маленький праздник?'],
 replies:['Давай вместе!','С удовольствием!'],seconds:a.kind==='decor'?18:a.id==='poppers'?12:20,resource:'holiday-decor',memorable:true,
}));
const objects: readonly SocialActivity[] = [
 {id:'bondHousework124',title:'Спокойно обсудить бытовые разногласия',group:'home',motion:'sitTalk',object:'sofa',context:'bondTense',seconds:28,memorable:true,lines:['У нас накопилось столько дел, что иногда сложно найти время друг для друга. Давай договоримся, как разделить заботы.','Мне хочется, чтобы дома мы были командой, а не двумя людьми со списками дел.'],replies:['Давай распределим дела с учётом наших сил.','Сначала решим, что действительно нужно сегодня.','Хочу, чтобы у нас обоих оставалось время для отдыха.']},
 {id:'bondRepair124',title:'Помириться и начать с хорошего',group:'care',motion:'sitTalk',object:'sofa',context:'bondTense',seconds:30,memorable:true,lines:['Мне не нравится, что мы стали отдаляться. Хочется услышать тебя и понять, что мы можем изменить.','Давай попробуем оставить раздражение позади и просто поговорим о том, что нам важно.'],replies:['Спасибо, что предложил(а) поговорить.','Давай выслушаем друг друга без спешки.','Хочу вернуть наши уютные вечера.']},
 {id:'bondWarm124',title:'Поблагодарить за нашу совместную жизнь',group:'romance',motion:'sitTalk',object:'sofa',context:'bondWarm',seconds:24,memorable:true,lines:['Мне так хорошо возвращаться к тебе домой. Спасибо за наши обычные дни.','Я замечаю, сколько тепла и заботы в наших маленьких привычках.'],replies:['Мне тоже очень дорог наш дом.','Давай сохраним это тепло.','Хочу ещё много таких дней вместе.']},
  {id:'holidayGreeting124',title:'Сказать праздничное пожелание',group:'romance',lines:['Хочу ещё раз сказать, как радостно проживать этот день вместе.','Пусть этот праздник останется в наших воспоминаниях.'],replies:['Спасибо, мне тоже очень приятно.','Давай запомним сегодняшний день.'],motion:'closeHug',seconds:14,context:'holidayPlan',memorable:true},
  {id:'holidayYear124',title:'Загадать желания на Новый год',group:'talk',lines:['Что мы хотим успеть в новом году? Давай загадаем по желанию.','Вспомним, чем гордимся в этом году, и помечтаем о следующем.'],replies:['Хочу больше путешествий и времени вдвоём.','Хочу, чтобы наши планы понемногу сбывались.'],motion:'sitTalk',seconds:30,object:'sofa',context:'holidayPlan',memorable:true},
  {id:'holidayBirthday124',title:'Пожелать счастья имениннику',group:'care',lines:['Каким ты хочешь запомнить свой новый год жизни?','Пусть сегодня будет время для всего, что ты любишь.'],replies:['Спасибо! Хочу больше хороших моментов вместе.','Мне нравится, что мы празднуем вдвоём.'],motion:'sitTalk',seconds:25,object:'sofa',context:'holidayPlan',memorable:true},
  {id:'holidayPromise124',title:'Вспомнить начало отношений',group:'romance',lines:['Помнишь, с чего всё начиналось? Давай вспомним самое хорошее.','Какая маленькая традиция могла бы стать только нашей?'],replies:['Хочу сохранить наши уютные вечера.','Давай чаще устраивать свидания.'],motion:'sitTalk',seconds:30,object:'sofa',context:'holidayPlan',memorable:true},
  {id:'holidayWish',title:'Поздравить с праздником',group:'romance',lines:['С праздником! Хочу, чтобы этот день запомнился нам обоим.','Давай пожелаем друг другу чего-нибудь хорошего.'],replies:['И тебя с праздником! Пусть будет ещё много таких дней.','Спасибо! Очень люблю такие моменты вдвоём.'],motion:'closeHug',seconds:14,context:'holiday'}, 
  {id:'sofaMassage',title:'Сделать массаж плеч',group:'care',lines:['Давай посидим рядом, я немного разомну тебе плечи.'],replies:['Да, хочется расслабиться.','Спасибо, мне это сейчас нужно.'],motion:'sofaMassage',seconds:40,object:'sofa',memorable:true},
  {id:'breakfastBed',title:'Принести завтрак в постель',group:'care',lines:['Оставайся в кровати, я приготовлю и принесу тебе завтрак.'],replies:['Как приятно, спасибо!','С удовольствием!'],motion:'breakfastReceive',seconds:32,object:'breakfastBed',resource:'kitchen',memorable:true},
  {id:'breakfastCare',title:'Приготовить завтрак для любимого человека',group:'care',lines:['Хочешь, приготовлю тебе свежий завтрак? Посиди за столом, я всё сделаю.'],replies:['Да, спасибо!','С удовольствием, очень приятно.'],motion:'cook',seconds:25,object:'breakfastCare',resource:'kitchen',memorable:true},
  {id:'poolSwimTogether',title:'Поплавать вместе',group:'home',lines:['Пойдём поплаваем в нашем бассейне?'],replies:['Давай!','С удовольствием!'],motion:'leisure',seconds:60,object:'leisure',memorable:true},
  {id:'leisureTogether',title:'Провести досуг вдвоём',group:'home',lines:['Давай поиграем или отдохнём вместе!'],replies:['С удовольствием!','Давай!'],motion:'leisure',seconds:28,object:'leisure',memorable:true},
  {id:'eveningPlan',title:'Устроить домашний вечер',group:'home',
    lines:['Давай устроим домашний вечер: можем приготовить вдвоём, доесть готовое или разделить доставку.',
      'Хочется провести время вместе. Выберем ужин из того, что уже есть дома?'],
    replies:['Да! Выберем ужин и спокойно отдохнём.','Давай проведём вечер по-своему.'],
    motion:'sitTalk',seconds:9,object:'table',resource:'evening-plan'},
  {id:'eveningHeartTalk',title:'Поговорить по душам после ужина',group:'care',
    lines:['Как ты сегодня? Давай посидим рядом, без спешки, и поделимся тем, что на душе.',
      'Мне важно знать, как прошёл твой день. Можно немного поговорить на диване?'],
    replies:['Расскажу, что меня сегодня порадовало и что тревожило.','Мне хочется просто послушать тебя.'],
    motion:'sitTalk',seconds:16,object:'sofa',context:'eveningUnwind',memorable:true},
  {id:'cook',title:'Приготовить вместе',group:'home',lines:['Поможешь подготовить продукты? Приготовим одну порцию рецепта на двоих.'],replies:['Я подготовлю ингредиенты.','Давай распределим работу у столешницы.'],motion:'cook',seconds:10,object:'cook',resource:'kitchen',memorable:true},
  {id:'grill',title:'Готовить на гриле вдвоём',group:'home',lines:['Поставим блюдо на гриль? Я буду у жаровни, а ты помоги у стола.'],replies:['Подготовлю посуду во дворе.','Скажи, когда нужна помощь с подачей.'],motion:'grill',seconds:13,object:'grill',resource:'grill',memorable:true},
  {id:'eat',title:'Позвать к столу',group:'home',lines:['На двоих хватит. Поедим вместе?'],replies:['Да, расскажу, как прошёл день.','Хочу попробовать и спокойно посидеть.'],motion:'eat',seconds:MEAL_EAT_SECONDS,object:'eat',independent:true,memorable:true},
  {id:'takeout',title:'Разделить готовую еду',group:'home',lines:['Разогревать ничего не нужно. Достанем две готовые порции и сядем за стол?'],replies:['Да, давай накроем вместе.','Хорошо, выберу своё место.'],motion:'eat',seconds:MEAL_EAT_SECONDS,object:'takeout',independent:true,memorable:true},
  {id:'bring',title:'Угостить готовой порцией',group:'care',lines:['Хочешь, принесу тебе порцию? Можешь сесть за стол и подождать.'],replies:['Да, спасибо. Сейчас это очень кстати.','С удовольствием попробую, пока ты рядом.'],motion:'serve',seconds:MEAL_EAT_SECONDS,object:'bring',memorable:true},
  {id:'serve',title:'Подать еду на общий стол',group:'home',lines:['Есть готовая еда в холодильнике. Вынесем одну порцию к столу?'],replies:['Займу место у стола и помогу с подачей.','Давай освобожу место.'],motion:'serve',seconds:7,object:'serve',resource:'serving'},
  {id:'dishes',title:'Убрать посуду вдвоём',group:'home',lines:['Я у раковины, а ты соберёшь тарелки? Управимся вместе.'],replies:['Соберу тарелки с обоих столов.','Давай сложу посуду у раковины.'],motion:'wash',seconds:9,object:'dishes',resource:'kitchen',memorable:true},
  {id:'unpack',title:'Разобрать покупки вместе',group:'home',lines:['На столе остались пакеты. Разложим всё по местам?'],replies:['Разберу пакеты с этой стороны.','Давай сначала освободим стол.'],motion:'unpack',seconds:7,object:'unpack',resource:'shopping'},
  {id:'tv',title:'Посмотреть обычное ТВ',group:'fun',lines:['Включим обычный канал и посидим рядом?'],replies:['Да, только сделаем потише.','Давай, мне хочется обычного тихого вечера.'],motion:'watch',seconds:HOME_SECONDS.freeTv,object:'tv',resource:'tv',independent:true,memorable:true},
  {id:'consoleTogether',title:'Играть на консоли вдвоём',group:'fun',lines:['Сыграем вместе на телевизоре?'],replies:['Давай, бери геймпад!','Готов(а) играть!'],motion:'console',seconds:120,object:'console',resource:'tv',memorable:true},
  {id:'film',title:'Посмотреть фильм вместе',group:'fun',lines:['Займём диван и посмотрим фильм?'],replies:['Да, я готов смотреть.','Хочу, потом обсудим, что понравилось.'],motion:'watch',seconds:HOME_SECONDS.movie,object:'film',resource:'tv',independent:true,memorable:true},
  {id:'youtube',title:'Посмотреть YouTube вместе',group:'fun',lines:['Есть время на один ролик? Устроимся рядом.'],replies:['Можно короткий ролик и немного тишины.','Давай посмотрим и обсудим.'],motion:'watch',seconds:HOME_SECONDS.youtube,object:'youtube',resource:'tv',independent:true,memorable:true},
  {id:'lesson',title:'Изучить передачу вместе',group:'home',lines:['Посмотрим урок вместе, а потом сравним, что запомнили?'],replies:['Да, попробую запомнить подход из примера.','После урока расскажу, что было новым.'],motion:'watch',seconds:20,object:'lesson',resource:'tv',memorable:true},
  {id:'read',title:'Почитать рядом',group:'home',lines:['Почитаем за одним столом? Можно потом обменяться впечатлениями.'],replies:['Я возьму книгу с полки.','Хорошо, нравится читать в компании.'],motion:'read',seconds:16,object:'read',memorable:true},
  {id:'petPlay',title:'Поиграть с питомцем вдвоём',group:'home',lines:['Давай вместе поиграем с питомцем. Будем по очереди привлекать внимание.'],replies:['Я подожду своей очереди.','Хорошо. Начинай, а я помогу.'],motion:'pet',seconds:12,object:'petPlay',memorable:true},
  {id:'petFeed',title:'Наполнить миску вместе',group:'care',lines:['Проверим миску и насыплем корм, если она пустая?'],replies:['Посмотрю, есть ли место в миске.','Я побуду рядом, пока ты насыплешь корм.'],motion:'feed',seconds:6,object:'petFeed',memorable:true},
  {id:'petPet',title:'Уделить питомцу внимание',group:'care',lines:['Подойдём тихо? Пусть питомец сам решит, сколько внимания ему нужно.'],replies:['Я буду рядом и поглажу после тебя.','Можно немного понаблюдать, а потом подойти.'],motion:'pet',seconds:8,object:'petPet',memorable:true},
  {id:'petBrush',title:'Расчесать питомца вместе',group:'home',lines:['Подержишь внимание питомца, пока я возьму щётку?'],replies:['Да, побуду рядом с другой стороны.','Хорошо, поможем ему привыкнуть к щётке.'],motion:'pet',seconds:10,object:'petBrush',memorable:true},
  {id:'gardenWalk',title:'Прогуляться по садовой аллее',group:'fun',lines:['Пройдём по дорожкам вокруг дома до тихого садового уголка?'],replies:['Давай прогуляемся.','С удовольствием.'],motion:'stroll',seconds:32,object:'walk',memorable:true},
  {id:'walk',title:'Прогуляться вместе',group:'fun',lines:['Пройдёмся вместе? Выберем такой темп, чтобы было удобно обоим.'],replies:['Давай пройдём по дорожке.','Хочу немного свежего воздуха.'],motion:'stroll',seconds:22,object:'walk',memorable:true},
  {id:'parkSwing',title:'Отдохнуть на качелях вдвоём',group:'fun',lines:['Покачаемся вместе?'],replies:['Давай!','Хорошая идея.'],motion:'sitTalk',seconds:24,object:'parkSwing',memorable:true},
  {id:'parkBadminton',title:'Играть в бадминтон вдвоём',group:'fun',lines:['Поиграем с воланчиком?'],replies:['Хорошо, начинай.','Давай, посмотрим кто выиграет.'],motion:'badminton',seconds:BADMINTON_SECONDS,object:'parkBadminton',memorable:true},
  {id:'picnic',title:'Устроить пикник вдвоём',group:'fun',lines:['Достанем еду из корзины и пообедаем на свежем воздухе?'],replies:['Да, приятного аппетита!','Давай отдохнём вместе.'],motion:'eat',seconds:PICNIC_SECONDS,object:'picnic',memorable:true},
  {id:'parkRest',title:'Отдохнуть на скамье',group:'fun',lines:['Передохнём в парке? На скамье есть место для двоих.'],replies:['С удовольствием.','Давай послушаем, что вокруг.'],motion:'sitTalk',seconds:14,object:'parkRest',memorable:true},
  {id:'cafeMeal',title:'Сесть вместе в кафе',group:'home',lines:['Давай сядем за один столик и поедим то, что заказали.'],replies:['Да, приятного аппетита!','Давай поедим и поболтаем.'],motion:'eat',seconds:MEAL_EAT_SECONDS,object:'cafeMeal',independent:true,memorable:true},
  {id:'cafeTalk',title:'Как прошёл день?',group:'talk',lines:['Расскажи, как проходит твой день? Пока ждём заказ, можно спокойно поговорить.','Хорошо иногда выбраться из дома вдвоём. О чём думаешь?'],replies:['Расскажу с удовольствием.','Давай просто поболтаем о приятном.'],motion:'sitTalk',seconds:CAFE_TALK_SECONDS,object:'cafeTalk'},
  {id:'cafePlans',title:'Обсудить планы на будущее',group:'talk',
    lines:['Куда бы нам хотелось выбраться в следующий выходной?','Какой маленький совместный план мы могли бы осуществить на этой неделе?'],
    replies:['Давай выберем место, где ещё не были.','Хочу запланировать спокойный день вдвоём.'],motion:'sitTalk',seconds:20,object:'cafeTalk'},
  {id:'cafeDreams',title:'Помечтать вместе',group:'romance',
    lines:['Представь, что у нас впереди идеальный год. Каким бы он был?','Мне нравится представлять, как будет меняться наша жизнь. О чём ты мечтаешь?'],
    replies:['Хочу, чтобы мы нашли время и на работу, и друг на друга.','Давай понемногу воплощать наши мечты.'],motion:'sitTalk',seconds:22,object:'cafeTalk',memorable:true},
  {id:'cafeCare',title:'Поговорить по душам',group:'care',
    lines:['Что тебя сейчас больше всего радует или тревожит?','Мне важно, чтобы тебе было хорошо. Хочешь поделиться тем, что на душе?'],
    replies:['Спасибо, что спросил. Мне хочется выговориться.','Давай просто побудем рядом.'],motion:'sitTalk',seconds:20,object:'cafeTalk'},
  {id:'cafeJoke',title:'Пошутить и посмеяться',group:'fun',
    lines:['У меня есть история, которую точно не стоит рассказывать с серьёзным лицом.','Интересно, кто из нас смешнее изображает строгого ресторанного критика?'],
    replies:['Ладно, рассмеши меня!','Ха-ха, это надо запомнить.'],motion:'sitTalk',seconds:16,object:'cafeTalk'},
  {id:'cafePets',title:'Обсудить Симбу и Верделла',group:'fun',
    lines:['Как думаешь, Симба уже захватил наш диван, пока мы здесь?','Представляю, как Верделл обрадуется, когда мы вернёмся домой.'],
    replies:['Уверен, дома нас ждёт целая делегация.','Надо устроить им уютный вечер.'],motion:'sitTalk',seconds:18,object:'cafeTalk'},
  {id:'cafeCompliment',title:'Сказать приятный комплимент',group:'romance',
    lines:['Мне так нравится этот вечер с тобой. Ты сегодня особенно хорош(а).','Знаешь, даже обычный день становится особенным, когда мы вместе.'],
    replies:['Спасибо, мне очень приятно.','Я тоже люблю наши маленькие свидания.'],motion:'sitTalk',seconds:16,object:'cafeTalk'},
  {id:'cafeMemories',title:'Вспомнить лучшие моменты',group:'romance',
    lines:['Какое наше совместное приключение тебе хочется повторить?','Помнишь тот день, когда мы просто гуляли и никуда не спешили?'],
    replies:['Таких моментов уже много. Давай устроим ещё один.','Я люблю вспоминать, как всё начиналось.'],motion:'sitTalk',seconds:22,object:'cafeTalk',memorable:true},
  {id:'cafeCelebrate',title:'Отметить маленькую победу',group:'care',
    lines:['Давай сегодня порадуемся тому, чего мы уже достигли.','Есть повод улыбнуться: мы нашли время для себя и друг для друга.'],
    replies:['Да, такие моменты тоже стоит отмечать.','За нас и наши дальнейшие планы!'],motion:'sitTalk',seconds:20,object:'cafeTalk',memorable:true},
  {id:'sofaTalk',title:'Поговорить на диване',group:'care',lines:['Давай сядем на диван. Можно спокойно поговорить, если хочется.'],replies:['Расскажу, что у меня на уме.','Давай начнём с тишины.'],motion:'sitTalk',seconds:14,object:'sofa'},
  {id:'sofaLean',title:'Положить голову на плечо',group:'romance',lines:['Можно я немного побуду рядом и положу голову тебе на плечо?'],replies:['Конечно, устраивайся.','Давай посидим так.'],motion:'sofaLean',seconds:20,object:'sofa'},
  {id:'sofaHands',title:'Взяться за руки на диване',group:'romance',lines:['Дай руку, посидим немного вместе?'],replies:['Держи.','С удовольствием.'],motion:'sofaHands',seconds:18,object:'sofa'},
  {id:'sofaKiss',title:'Поцеловаться на диване',group:'romance',lines:['Хочу тебя поцеловать, можно?'],replies:['Иди сюда.','Конечно.'],motion:'sofaKiss',seconds:8,object:'sofa'},
  {id:'sofaHug',title:'Обнять за плечи на диване',group:'romance',lines:['Хочу обнять тебя и немного посидеть рядом.'],replies:['Давай.','Мне так уютно.'],motion:'sofaHug',seconds:20,object:'sofa',memorable:true},
  {id:'bedRest',title:'Полежать вместе в кровати',group:'romance',lines:['Давай полежим рядом и немного отдохнём, не засыпая.'],replies:['Хорошая идея.','Побудем рядом.'],motion:'bedRest',seconds:35,object:'bedRest'},
  {id:'teaTogether',title:'Выпить чай вместе',group:'home',lines:['Заварим по кружке чая и посидим за столом?'],replies:['Давай.','С удовольствием.'],motion:'teaTogether',seconds:35,object:'teaTogether',resource:'shared-tea',memorable:true},
  {id:'yardTea',title:'Попить чай во дворе',group:'home',lines:['Возьмём чай и посидим на свежем воздухе?'],replies:['Хорошая идея.','Давай выйдем.'],motion:'teaTogether',seconds:40,object:'yardTea',resource:'shared-tea',memorable:true},
  {id:'coffeeTogether',title:'Выпить кофе вместе за столом',group:'home',lines:['Приготовим кофе и посидим за столом?'],replies:['Давай.','С удовольствием.'],motion:'teaTogether',seconds:45,object:'yardCoffee',resource:'kitchen',memorable:true},
  {id:'yardCoffee',title:'Выпить кофе вместе на веранде',group:'home',lines:['Давай выпьем кофе за столиком на свежем воздухе и поболтаем?'],replies:['Давай, с удовольствием.','Отличная идея.'],motion:'teaTogether',seconds:45,object:'yardCoffee',resource:'kitchen',memorable:true},
  {id:'tableDrink144',title:'Выпить вместе · каждому свой напиток',group:'home',lines:['Выберем по готовому напитку и посидим за столом?'],replies:['Давай.','С удовольствием.'],motion:'eat',seconds:45,object:'eat',memorable:true},
  {id:'tableMeal144',title:'Поесть вместе · каждому своё блюдо',group:'home',lines:['Накроем стол и каждый выберет свою порцию?'],replies:['Давай, приятного аппетита!','Хорошая идея, поедим вместе.'],motion:'eat',seconds:MEAL_EAT_SECONDS,object:'eat',memorable:true},
  {id:'pergolaMeal144',title:'Поесть вдвоём в перголе',group:'home',lines:['Возьмём готовую еду и поедим в саду?'],replies:['Давай, приятного аппетита!','Хорошая идея.'],motion:'eat',seconds:MEAL_EAT_SECONDS,object:'eat',memorable:true},
  {id:'pergolaTakeout144',title:'Разделить доставку в перголе',group:'home',lines:['Вынесем готовую доставку в сад?'],replies:['С удовольствием.','Давай устроимся поудобнее.'],motion:'eat',seconds:MEAL_EAT_SECONDS,object:'takeout',memorable:true},
  {id:'pergolaDrink144',title:'Выпить готовые напитки вдвоём',group:'home',lines:['Возьмём по напитку и посидим в перголе?'],replies:['Давай.','Хочется освежиться.'],motion:'eat',seconds:45,object:'eat',memorable:true},
  {id:'pergolaTea144',title:'Выпить чай вдвоём в перголе',group:'home',lines:['Заварим чай и устроимся под перголой?'],replies:['Давай.','Хочу посидеть рядом.'],motion:'teaTogether',seconds:45,object:'yardTea',resource:'shared-tea',memorable:true},
  {id:'pergolaCoffee144',title:'Выпить кофе вдвоём в перголе',group:'home',lines:['Возьмём кофе и посидим в саду?'],replies:['С удовольствием.','Давай выпьем по чашке.'],motion:'teaTogether',seconds:45,object:'yardCoffee',resource:'kitchen',memorable:true},
  {id:'yardHookah',title:'Посидеть с кальяном вдвоём',group:'fun',lines:['Посидим вместе на террасе?'],replies:['Давай.','Хорошо.'],motion:'yardHookah',seconds:45,object:'yardHookah'},
  {id:'gardenSwingTogether144',title:'Покачаться вдвоём на садовых качелях',group:'fun',lines:['Пойдём покачаемся на свежем воздухе?'],replies:['Давай.','Хорошая идея.'],motion:'sitTalk',seconds:45,object:'pergolaTogether',memorable:true},
  {id:'gardenBenchTogether144',title:'Посидеть вдвоём на садовой лавочке',group:'fun',lines:['Пройдём в тихий уголок сада и посидим рядом?'],replies:['Давай.','Хочется немного отдохнуть.'],motion:'sitTalk',seconds:45,object:'pergolaTogether',memorable:true},
  {id:'pergolaTogether',title:'Отдохнуть вдвоём в перголе',group:'fun',lines:['Пойдём в наш тихий уголок сада?','Давай немного посидим вместе на свежем воздухе.'],replies:['Давай, с удовольствием.','Хочется немного тишины.'],motion:'sitTalk',seconds:45,object:'pergolaTogether'},
  {id:'yardRest',title:'Посидеть вместе во дворе',group:'fun',lines:['Давай немного отдохнём за столиком во дворе.'],replies:['Давай.','Хочется немного тишины.'],motion:'sitTalk',seconds:35,object:'yardRest'},
  {id:'musicTogether',title:'Послушать музыку вместе',group:'fun',lines:['Включим музыку и посидим рядом?'],replies:['Да, хочется расслабиться.','Давай послушаем.'],motion:'musicTogether',seconds:60,object:'sofa'},
  {id:'cuddle',title:'Прижаться на диване',group:'romance',lines:['Хочешь сесть рядом и немного прижаться друг к другу?'],replies:['Хочу. Побудем так немного.','Да, мне нравится, когда мы рядом.'],motion:'cuddle',seconds:15,object:'sofa',memorable:true},
  {id:'eveningTea',title:'Обсудить вечер за столом',group:'talk',lines:['Посидим за столом и выберем, как провести вечер?'],replies:['Давай сначала выберем время для отдыха.','Я бы начал с чего-нибудь совсем простого.'],motion:'sitTalk',seconds:12,object:'table'},
  {id:'moneyReview',title:'Спланировать бюджет вдвоём',group:'home',
    lines:['Давай сядем за стол и сверим семейные деньги, накопления и предстоящие расходы.'],
    replies:['Сначала посмотрим, что осталось на жизнь.','Проверим счета и нашу копилку.'],
    motion:'sitTalk',seconds:17,object:'table',memorable:true},
];
const patterns: Record<string,PairMotion> = {
  listenWithoutAdvice:'listen',shareLoad:'listen',smallVictory:'listen',petDebate:'laugh',shift:'explain',story:'explain',decision:'explain',mood:'listen',setback:'listen',quiet:'listen',listen:'listen',help:'listen',
  shoulder:'shoulder',comfortHug:'hug',softHug:'hug',closeHug:'closeHug',kiss:'kiss',cheek:'cheek',hands:'hands',hair:'hair',
  slowDance:'slowDance',dance:'dance',highFive:'highFive',joke:'laugh',tease:'laugh',petComedy:'laugh',storyGame:'explain',
};
const contexts: Record<string,Context> = {shift:'shift',promotion:'promotion',achievement:'achievement',memory:'memory',
  filmTalk:'film',afterWork:'shift',tired:'tired',
  shortBudget:'lowBudget',moneyCare:'lowBudget',petHungerHelp:'hungryPet',
  readyDinner:'readyFood',foodFreshness:'readyFood',emptyShelves:'lowPantry',
  savingMilestone:'savings',overspending:'overBudget',billAlert:'billDue'};
const special = ['favoriteDay','ourTradition','whatILove','smallVictory','comfortHug','shoulder','softHug','closeHug','kiss','cheek','slowDance','promotion','afterWork','storyGame'];
const exchanges = (Object.keys(dialogue) as (keyof typeof dialogue)[]).flatMap(group=>dialogue[group].trim().split('\n').map((row):SocialActivity=>{
  const [id,title,a,b,...replies]=row.split('|');
  const motion=patterns[id]??'talk';
  return extendLegacyDialogue({id,title,group,lines:[a,b],replies,motion,seconds:motion==='slowDance'||motion==='dance'?13:
    motion==='hug'||motion==='closeHug'||motion==='kiss'||motion==='cheek'||motion==='highFive'?5:8,context:contexts[id],
    memorable:special.includes(id)});
}));
export const PARK_TALK_TOPICS=exchanges.filter(a=>['talk','listen','explain','laugh','sitTalk'].includes(a.motion)).map(a=>({...a,id:'parkTalk:'+a.id,object:'parkTalk' as const,motion:'sitTalk' as const,seconds:18}));
export const LAKE_TALK_TOPICS:SocialActivity[]=[
 {id:'lakeTalk:trip',title:'Как тебе наша поездка?',group:'talk',lines:['Как тебе здесь? Мне нравится, что мы наконец выбрались на природу.','Что тебе больше всего понравилось сегодня?'],replies:['Хочу приезжать сюда чаще.','Больше всего нравится проводить время вместе.'],motion:'sitTalk',seconds:14,object:'lakeTalk',memorable:true},
 {id:'lakeTalk:future',title:'Помечтать о будущем',group:'romance',lines:['Представь, какими будут наши выходные через несколько лет. Чего тебе хочется?'],replies:['Больше путешествий и уютных вечеров.','Хочу, чтобы у нас всегда было время друг на друга.'],motion:'sitTalk',seconds:15,object:'lakeTalk',memorable:true},
 {id:'lakeTalk:fish',title:'Обсудить рыбалку',group:'fun',lines:['Как думаешь, кто из нас поймает самую большую рыбку?'],replies:['Устроим дружеское соревнование!','Главное не размер, а сам отдых.'],motion:'sitTalk',seconds:12,object:'lakeTalk'},
 {id:'lakeTalk:stars',title:'Поговорить о звёздах и природе',group:'talk',lines:['Здесь так спокойно. Что тебе нравится в таких местах?'],replies:['Тишина, лес и вода.','Мне нравится смотреть на небо рядом с тобой.'],motion:'sitTalk',seconds:14,object:'lakeTalk'},
 {id:'lakeTalk:pets',title:'Поговорить о Верделле и Симбе',group:'care',lines:['Интересно, как там Симба дома? А Верделлу наверняка нравится природа.'],replies:['Угостим Симбу рыбкой дома.','Надо чаще устраивать такие прогулки.'],motion:'sitTalk',seconds:12,object:'lakeTalk'},
 {id:'lakeTalk:gratitude',title:'Сказать, за что благодарен',group:'romance',lines:['Хочу сказать спасибо за то, что мы можем вот так отдыхать вместе.'],replies:['Мне тоже очень дорог этот момент.','Давай запомним этот вечер.'],motion:'sitTalk',seconds:15,object:'lakeTalk',memorable:true},
 ...PARK_TALK_TOPICS.filter(a=>['day','plans','quiet','story','joke','mood','listen','weekend'].includes(a.id.slice(9))).map(a=>({...a,id:'lakeTalk:'+a.id.slice(9),object:'lakeTalk' as const,seconds:14}))
];
export function lakeTalkStation(s:GameState,from:CharacterId){
 const to=otherPerson(from);if(!lakeAccess(s,from)||!lakeAccess(s,to))return undefined;
 return [1,2,3,4].map(n=>stationById('lake','lake-fire-'+n)!).find(st=>lakeCampFor(s,st.id)?.fire&&[from,to].every(r=>Math.hypot(s.characters[r].x-st.center.x,s.characters[r].z-st.center.z)<3));
}
export const PICNIC_TALK_TOPICS=PARK_TALK_TOPICS.map(a=>({...a,id:'picnicTalk:'+a.id.slice(9),object:'picnic' as const,motion:'eat' as const,seconds:PICNIC_SECONDS,memorable:true}));
const greetings:SocialActivity[]=[
 {id:'nearTalk:welcomeHome',title:'Встретить после работы',group:'care',lines:['С возвращением домой! Как прошла смена?'],replies:['Хорошо, рад(а) быть дома.','Устал(а), хочется немного отдохнуть.'],motion:'listen',seconds:25,context:'returnGreeting'},
 {id:'nearTalk:goodMorning',title:'Пожелать доброго утра',group:'care',lines:['Доброе утро! Как спалось?'],replies:['Доброе утро!','Хорошо, а тебе?'],motion:'talk',seconds:20,context:'morningGreeting'},
 {id:'nearTalk:goodNight',title:'Пожелать спокойной ночи',group:'care',lines:['Спокойной ночи. Хорошо отдохни.'],replies:['И тебе сладких снов.','Спокойной ночи!'],motion:'talk',seconds:20,context:'nightGreeting'},
 ];
const careTalk:SocialActivity[]=CARE_TOPICS.map(t=>({id:t.id,title:t.title,group:'romance',lines:[t.line],replies:t.replies,motion:'talk',seconds:20,context:'vanity'}));
export const NEARBY_TALK_TOPICS=[...careTalk,...greetings,...COUPLE_DIALOGUE_TOPICS,...exchanges.filter(a=>['talk','listen','explain','laugh'].includes(a.motion)&&['day','quiet','plans','story','simba','verdell','taste','evening','mood','listen','proud','joke','tease','filmTalk','work','afterWork','tired','news','setback','weekend','learning','careerAdvice','compliment','love','flirt','favoriteDay','tomorrowTogether','homeDream','listenWithoutAdvice','shareLoad','smallVictory','weekendIdeas','ourTradition','whatILove','petDebate','vladStudio','alinaStudio','codeIdeas','hairIdeas','fishingDream','travelDream','bookIdeas','techIdeas','recipeIdeas'].includes(a.id)).map(a=>({...a,id:'nearTalk:'+a.id,seconds:a.motion==='laugh'?20:a.motion==='listen'?40:30,memorable:false}))];
export const isNearbyTalk=(id:string)=>id.startsWith('nearTalk:')&&NEARBY_TALK_TOPICS.some(a=>a.id===id);
const venueActivities:SocialActivity[]=Object.entries(VENUE_GAMES).map(([id,d])=>({id,title:d.name,group:'fun',lines:['Сыграем вдвоём? '+d.name+' · '+d.price+' ₽ за партию.'],replies:['Давай сыграем!','Я готов(а)!'],motion:'venue',seconds:d.seconds,object:'venue',resource:'venue:'+id,memorable:true}));
const resortActivities:SocialActivity[]=Object.entries(RESORT_MEDIA).filter(([,d])=>d.paired).map(([id,d])=>({id,title:d.name+' · вдвоём',group:'fun',lines:['Проведём время вместе в коттедже? '+d.name],replies:['Давай!','С удовольствием!'],motion:'resortMedia',seconds:d.seconds,object:'resortMedia',resource:'resort-tv',memorable:true}));
const resortRelaxActivities:SocialActivity[]=Object.entries(RESORT_PAIR_REST).map(([id,d])=>({id,title:d.name,group:'fun',lines:['Отдохнём вместе? '+d.name],replies:['Давай!','С удовольствием!'],motion:'sitTalk',seconds:d.seconds,object:'resortRelax',resource:isResortCraft(d.action)?'resort-craft':undefined,memorable:true}));
const snowActivities:SocialActivity[]=Object.entries(SNOW_PAIR_ACTIONS).map(([id,d])=>({
  id,title:d.title,group:'fun',lines:[d.line],replies:['Давай!','С удовольствием.'],
  motion:'sitTalk',seconds:snowActivity(d.action).seconds,object:'snowActivity',
  resource:snowResource(d.action)??undefined,memorable:true,
}));
const seaActivities:SocialActivity[]=Object.entries(SEA_PAIRS).map(([id,[action,title,line]])=>{
  const price=seaPrice(action,true);
  return {id,title,group:'fun',lines:[line+(price?' · '+price.toLocaleString('ru-RU')+' ₽ на двоих':'')],
    replies:['Давай!','С удовольствием.'],motion:'sitTalk',seconds:seaAction(action).seconds,
    object:'seaActivity',resource:seaResource(action)??undefined,memorable:true};
});
const groveTogether:SocialActivity={id:'lakeGatherTogether',title:'Собирать грибы вместе',group:'fun',lines:['Пойдём в грибную рощу? Возьмём обе корзинки.'],replies:['Давай!','С удовольствием!'],motion:'sitTalk',seconds:180,object:'lakeGather',memorable:true};
export const SOCIAL_ACTIVITIES = [groveTogether,...seaActivities,...snowActivities,...resortRelaxActivities,...resortActivities,...venueActivities,...giftActivities,...holidayActivities,...exchanges,...objects,...PARK_TALK_TOPICS,...LAKE_TALK_TOPICS,...PICNIC_TALK_TOPICS,...NEARBY_TALK_TOPICS];
export const SOCIAL_BY_ID = new Map(SOCIAL_ACTIVITIES.map(a=>[a.id,a]));
export const CAFE_TALK_TOPICS=objects.filter(a=>a.object==='cafeTalk');
export const SOCIAL_TTL_MS = 30_000;
export type SocialIntent = { type:'together'; action:string; manual?:boolean; item?:string; moment?:string; furnitureId?:number };
export type SocialCommand =
  | {type:'social_propose';action:string;manual?:boolean;item?:string;moment?:string;furnitureId?:number}
  | {type:'social_reply';inviteId:number;choice:number|null}
  | {type:'social_withdraw';inviteId:number}
  | {type:'social_finish';taskId:number}
  | {type:'residential_bbq';taskId:number;recipe:import('./food').RecipeId}
  | {type:'residential_tv';taskId:number;program:import('./residentialLife134').ResidentialTvProgram|'off'}
  | {type:'resort_rest_drink';taskId:number;drink:import('./lake').RestRefreshment};
export interface SocialOffer { id:number; from:CharacterId; action:string; title:string; text:string; replies:readonly string[]; expiresAt:number; remainingMs?:number; coupleRound?:2 }
export type SocialPhase = 'accepted'|'declined'|'expired'|'cancelled'|'interrupted';
export interface SocialMemory { at:number; action:string; title:string; description:string; group:SocialGroup }
export type GreetingId='nearTalk:goodMorning'|'nearTalk:goodNight'|'nearTalk:welcomeHome';
export interface Relationship {
  coupleDialogueCursor?:Record<string,number>; coupleExchangeMemory?:Record<string,import("./social/coupleDialogue139").CoupleExchangeMemory>;
  bond?:import('./relationshipBond').BondState;
  greetings?:Partial<Record<GreetingId,number>>;
  lastGiftAt?:Partial<Record<CharacterId,number>>;
  lastMassageAt?:Partial<Record<CharacterId,number>>;
  memories:SocialMemory[]; recent: {action:string;at:number}[]; lastTogether?:number; evening?:HomeEvening;
}
export const initialRelationship=():Relationship=>({memories:[],recent:[]});
export interface PairPresentation {
  motion:PairMotion; place:GameState['world']['places'][CharacterId]; from:CharacterId; target?:Point;
  seat?:HomeSeat; station?:string; pet?:string; item?:string; stroll?:Point[];
  bed?:import('./bedSleep').SleepBedId; offsetMs?:number; carry?:'book'|'plate'|'food'; badmintonWinner?:CharacterId; tennisWinner?:CharacterId;
}

export function otherPerson(role:CharacterId):CharacterId { return role==='vlad'?'alina':'vlad'; }
const contacts=new Set<PairMotion>(['gift','sofaMassage','hug','closeHug','kiss','cheek','hands','hair','shoulder','slowDance','highFive','sofaLean','sofaHands','sofaKiss','sofaHug','bedRest','cuddle']);
export const isContact=(motion:PairMotion)=>contacts.has(motion);

function recentCareer(state:GameState,role:CharacterId,titles:string[],minutes:number){
  const now=gameMinutes(state.clock);
  return Object.values(state.careers.residents[role].progress).flatMap(p=>p?.history??[])
    .filter(e=>now>=e.at&&now-e.at<=minutes&&titles.includes(e.title)).sort((a,b)=>b.at-a.at)[0];
}
function latestLesson(state:GameState,role:CharacterId){
  const now=gameMinutes(state.clock);
  return state.education.characters[role].events.slice().reverse().find(e=>e.milestone&&now>=e.at&&now-e.at<1440);
}
export function greetingAt(state:GameState,id:GreetingId){
 return Math.max(state.relationship.greetings?.[id]??-Infinity,...state.relationship.recent.filter(e=>e.action===id).map(e=>e.at));
}
export function contextAvailable(a:SocialActivity,state:GameState,from:CharacterId):boolean {
  if(!coupleTopicAvailable(state,a.id,from))return false;
  const partner=otherPerson(from);
  const topic=a.id.split(':').at(-1);
  if(['vladStudio','codeIdeas','fishingDream','techIdeas'].includes(topic??'')&&from!=='vlad'||['alinaStudio','hairIdeas','bookIdeas','recipeIdeas'].includes(topic??'')&&from!=='alina')return false;
  switch(a.context){
    case 'bondTense':return bondTense(state);
    case 'bondWarm':return bondWarm(state);
    case 'holidayStock':{const action=holidayAction(a.id);return !!action&&!holidayActionDenial(state,from,action);}
    case 'holidayPlan':{
      const today=occasionsAhead(state,0);
      if(a.id==='holidayYear124')return today.some(o=>o.id==='newYear');
      if(a.id==='holidayBirthday124')return today.some(o=>o.id==='vladBirthday'||o.id==='alinaBirthday');
      if(a.id==='holidayPromise124')return today.some(o=>o.id==='anniversary'||o.id==='valentines');
      return today.length>0;
    }
    case 'holiday':return state.world.places[from]==='home'&&state.world.places[partner]==='home'&&occasionsAhead(state,0).some(o=>!o.celebrated);
    case 'vanity':return careTopicAvailable(state,from,a.id);
    case 'returnGreeting':{const shift=recentCareer(state,partner,['Смена завершена','Досрочный уход'],150);return state.world.places[from]==='home'&&state.world.places[partner]==='home'&&!!shift&&greetingAt(state,'nearTalk:welcomeHome')<shift.at;}
    case 'morningGreeting':return state.clock.minute>=360&&state.clock.minute<660&&Math.floor(greetingAt(state,'nearTalk:goodMorning')/1440)!==Math.floor(gameMinutes(state.clock)/1440);
    case 'nightGreeting':return state.clock.minute>=1260&&Math.floor(greetingAt(state,'nearTalk:goodNight')/1440)!==Math.floor(gameMinutes(state.clock)/1440);
    case 'tired': return state.characters[partner].energy<58;
    case 'eveningUnwind':return state.relationship.evening?.phase==='unwind';
    case 'lowBudget': return state.money < 5500;
    case 'savings': return state.savings.balance>=500;
    case 'overBudget': return state.savings.period===budgetPeriod(state.clock)&&
      SPENDING_KEYS.some(id=>state.savings.spent[id]>state.savings.limits[id]);
    case 'billDue': return state.billing.bills.some(b=>b.paidAt===null);
    case 'hungryPet': return state.pets.verdell.satiety < 45 || state.pets.simba.satiety < 45;
    case 'readyFood': return state.readyFood.some(batch => batch.kind === 'meal' && batch.portions > 0);
    case 'lowPantry': return ['eggs','bread','milk','chicken','potato','rice'].filter(key=>
      state.pantry[key as keyof typeof state.pantry] > 0).length < 3;
    case 'shift': return !!recentCareer(state,a.id==='shift'?from:partner,['Смена завершена','Досрочный уход'],720);
    case 'promotion': return !!recentCareer(state,partner,['Повышение'],1440);
    case 'achievement': return !!latestLesson(state,from);
    case 'memory': return !!state.relationship.memories.length;
    case 'film': return state.relationship.memories.some(m=>['film','tv','youtube'].includes(m.action));
    default:return true;
  }
}
export function socialText(a:SocialActivity,state:GameState,from:CharacterId){
  const partner=otherPerson(from);
  if(bondWarm(state)&&a.id==='nearTalk:welcomeHome')return 'Как хорошо, что ты дома! Я рад(а) снова видеть тебя. Давай немного побудем вместе.';
  if(bondWarm(state)&&a.id==='nearTalk:goodMorning')return 'Доброе утро, любимый человек! Пусть сегодня у нас будет ещё один хороший день.';
  if(bondNeedsAttention(state)){
    if(a.id==='sofaTalk'||a.id==='nearTalk:listenWithoutAdvice')return 'Кажется, мы стали меньше говорить друг с другом. Давай побудем рядом и спокойно выслушаем друг друга?';
    if(a.id==='nearTalk:shareLoad')return 'Хочется, чтобы домашние дела не мешали нам чувствовать себя командой. Обсудим, как помочь друг другу?';
  }
  if(a.id==='holidayWish'){
    const today=occasionsAhead(state,0).filter(o=>!o.celebrated);
    if(today.some(o=>o.id===(partner==='vlad'?'vladBirthday':'alinaBirthday')))return 'С днём рождения, '+(partner==='vlad'?'Влад':'Алина')+'! Желаю тебе счастья, здоровья и побольше уютных дней вместе.';
    if(today.some(o=>o.id==='newYear'))return 'С Новым годом! Давай загадаем желания на следующий год и вспомним, что хорошего было у нас.';
    if(today.some(o=>o.id==='christmas'))return 'С Рождеством! Пусть дома всегда будет тепло и уютно.';
    if(today.some(o=>o.id==='easter'))return 'С Пасхой! Давай проведём этот весенний день вместе.';
    if(today.some(o=>o.id==='anniversary'))return 'С нашей годовщиной! Хочу, чтобы впереди у нас было много счастливых дней.';
    if(today.some(o=>o.id==='valentines'))return 'С Днём влюблённых! Очень радостно, что мы вместе.';
    if(today.some(o=>o.id==='spring'))return 'С 8 Марта! Пусть весна принесёт нам побольше радостных моментов.';
  }
  if(a.id==='eveningPlan'&&state.characters[partner].mood<45)
    return 'Кажется, '+(partner==='alina'?'Алина':'Влад')+' сегодня не в духе. Может, посидим вместе за ужином и поддержим друг друга?';
  if(a.id==='eveningPlan'&&state.characters[partner].energy<40)
    return (partner==='alina'?'Алина устала.':'Влад устал.')+' Необязательно долго готовить: можно выбрать уже готовое блюдо и отдохнуть вдвоём.';
  const personal=coupleOpening(state,a.id,from);if(personal!==undefined)return personal;
  const count=state.relationship.recent.filter(r=>r.action===a.id).length;
  return legacyRecall(a,state,from)+a.lines[legacyDialogueIndex(a,state.clock.day,from,count)].replace('{memory}',state.relationship.memories.at(-1)?.title??'')
    .replace('{lesson}',latestLesson(state,from)?.title??'')
    .replace('{balance}',Math.round(state.money).toLocaleString('ru-RU'))
    .replace('{pet}',state.pets.verdell.satiety <= state.pets.simba.satiety
      ? 'Верделл' : 'Симба')
    .replaceAll('{savings}',state.savings.balance.toLocaleString('ru-RU')+' ₽')
    .replaceAll('{goal}',state.savings.goal==='reserve'?'подушка безопасности':
      state.savings.goal==='home'?'обновление дома':
      state.savings.goal==='alinaStudio'?'студия Алины':
      state.savings.goal==='vladStudio'?'студия Влада':'совместный отдых')
    .replaceAll('{category}',SPENDING_CATEGORIES[
      SPENDING_KEYS.find(id=>state.savings.spent[id]>state.savings.limits[id])??'takeout'].label.toLowerCase())
    .replaceAll('{spent}',(state.savings.spent[
      SPENDING_KEYS.find(id=>state.savings.spent[id]>state.savings.limits[id])??'takeout']).toLocaleString('ru-RU'))
    .replaceAll('{debt}',state.billing.bills.filter(b=>b.paidAt===null)
      .reduce((total,b)=>total+b.amount,0).toLocaleString('ru-RU')+' ₽');
}

type Item = {id:string;label:string};
const freshPortions=(state:GameState,kind:'meal'|'takeout',item:string,storage:'table'|'fridge')=>
  state.readyFood.reduce((total,batch)=>total+
    (batch.kind===kind&&batch.item===item&&batch.storage===storage&&batch.expiresAt>gameMinutes(state.clock)
      ? batch.portions:0),0);
export const isPergolaFood144=(id:string)=>['pergolaMeal144','pergolaTakeout144','pergolaDrink144'].includes(id);
const pairItems = new Set<ObjectActivity>(['breakfastCare','breakfastBed','yardCoffee','cook','grill','eat','takeout','bring','serve','film','console','lesson','read','petPlay','petFeed','petPet','petBrush','leisure']);
export const needsItem=(a:SocialActivity)=>a.id==='eveningPlan'||!!a.object&&pairItems.has(a.object);
export function activityItems(a:SocialActivity,state:GameState,from:CharacterId):Item[] {
  if(isPersonalTableCourse144(a.id))return pairMealOptions144(state,a.id==='tableDrink144');
  if(a.object==='console')return consoleLibrary(state).filter(id=>CONSOLE_GAMES[id].mode!=='solo'&&!consolePlayError(state,id)).map(id=>({id,label:CONSOLE_GAMES[id].name}));
  if(a.object==='breakfastCare'||a.object==='breakfastBed')return BREAKFAST_RECIPES.filter(id=>recipeAvailability(state,from,id).available).sort((a,b)=>favoritePriority(state,otherPerson(from),'meal',a,b)).map(id=>({id,label:RECIPES[id].name+' · '+RECIPES[id].servings+' порц.'+(favoriteFood(state,otherPerson(from),'meal',id)?' · ♡ Любимое партнёра':'')}));
  if(a.object==='yardCoffee')return sharedCoffeeOptions(state,from).sort((a,b)=>favoritePriority(state,otherPerson(from),'coffee',coffeeTasteItem(a.blend,a.drink),coffeeTasteItem(b.blend,b.drink))).map(o=>({id:o.id,label:(o.drink?o.drink+' · ':'')+GROCERIES[o.blend].name+' · +'+o.energy+'% каждому'+(favoriteFood(state,otherPerson(from),'coffee',coffeeTasteItem(o.blend,o.drink))?' · ♡ Любимое партнёра':'')}));
  if(a.object==='leisure')return state.furnishing.placed.flatMap(item=>{const action=leisureAction(item.sku,a.id);return action&&LEISURE[action].paired&&[from,otherPerson(from)].every(role=>furnitureUseLocation(state,role,item.id,action))?[{id:String(item.id),label:FURNITURE_BY_ID.get(item.sku)!.name}]:[];});
  const recipeIds=Object.keys(RECIPES) as RecipeId[];
  if(a.id==='eveningPlan') {
    const cooked=recipeIds.filter(id=>!isGrillRecipe(id)&&
      [from,otherPerson(from)].every(role=>recipeAvailability(state,role,id).available))
      .map(id=>({id,label:'🍳 Приготовим · '+RECIPES[id].name}));
    // Fresh food on the table is an actual shared stock, not imaginary servings.
    const ready=recipeIds.filter(id=>state.meals[id]>=2&&freshPortions(state,'meal',id,'table')>=2)
      .map(id=>({id:'leftovers:'+id,label:'🥘 Уже готово · '+RECIPES[id].name}));
    const delivery=(Object.keys(TAKEOUT) as TakeoutId[]).filter(id=>state.takeout[id]>=2&&
      freshPortions(state,'takeout',id,'table')>=2)
      .map(id=>({id:'takeout:'+id,label:'🍕 Доставка на столе · '+TAKEOUT[id].name}));
    return [...ready,...delivery,...cooked].map(o=>{const kind=o.id.startsWith('takeout:')?'takeout':'meal',id=o.id.replace(/^(leftovers|takeout):/,'');const both=favoriteFood(state,from,kind,id)&&favoriteFood(state,otherPerson(from),kind,id);return {...o,label:o.label+(both?' · ♥ Любят оба':favoriteFood(state,otherPerson(from),kind,id)?' · ♡ Любимое партнёра':favoriteFood(state,from,kind,id)?' · ♥ Моё любимое':'')};});
  }
  switch(a.object){
    case 'cook':case 'grill': return recipeIds.filter(id=>isGrillRecipe(id)===(a.object==='grill')&&recipeAvailability(state,from,id).available).map(id=>({id,label:RECIPES[id].name}));
    case 'eat':case 'bring':case 'serve': {
      const count=a.object==='eat'?2:1;
      return recipeIds.filter(id=>(!isPergolaFood144(a.id)||(!isGrillRecipe(id)&&(a.id==='pergolaDrink144'?isHomeDrink(id):!isHomeDrink(id))))&&state.meals[id]>=count&&
        freshPortions(state,'meal',id,a.object==='serve'?'fridge':'table')>=count)
        .sort((a,b)=>favoritePriority(state,otherPerson(from),'meal',a,b)).map(id=>({id,label:RECIPES[id].name+(favoriteFood(state,otherPerson(from),'meal',id)?' · ♡ Любимое партнёра':'')}));
    }
    case 'takeout':return Object.entries(TAKEOUT).filter(([id])=>
      state.takeout[id as keyof typeof TAKEOUT]>=2&&freshPortions(state,'takeout',id,'table')>=2)
      .map(([id,item])=>({id,label:item.name}));
    case 'film':return Object.entries(GENRES).map(([id,label])=>({id,label}));
    case 'lesson':return MATERIALS.filter(m=>m.channel==='tv'&&(!m.price||state.education.licenses.includes(m.id))&&
      [from,otherPerson(from)].every(role=>skillRank(state.education.characters[role].xp[m.skill]).level>=m.min))
      .map(m=>({id:m.id,label:m.title}));
    case 'read':return Object.entries(BOOKS).map(([id,b])=>({id,label:b[0]}));
    case 'petFeed':case 'petPlay':case 'petPet':case 'petBrush':return PET_IDS.filter(id=>!petAway(state,id)&&!(id==='verdell'&&state.world.dogWalker)&&
      (a.object==='petFeed'?state.petFood[id]>0&&state.petBowls[id]===0:a.object!=='petPlay'||state.pets[id].satiety>=8))
      .map(id=>({id,label:PETS[id].name}));
    default:return [];
  }
}
/** Select an installed object without silently using the starter fixture. */
export function socialFurnitureKind(a:SocialActivity):'sofa'|'table'|'bed'|undefined{
 if(isPergolaFood144(a.id))return undefined;
 if(a.object==='sofa'||['tv','film','youtube','lesson','console'].includes(a.object??''))return 'sofa';
 if(a.object==='bedRest'||a.object==='breakfastBed')return 'bed';
 if(a.id==='coffeeTogether'||['eat','takeout','read','table','teaTogether'].includes(a.object??''))return 'table';
}
export const socialUsesTv=(a:SocialActivity)=>['tv','film','youtube','lesson','console'].includes(a.object??'');
export function socialFurnitureDenial(a:SocialActivity,state:GameState,id:number):string|undefined{
 const kind=socialFurnitureKind(a),item=state.furnishing.placed.find(i=>i.id===id),spec=item&&FURNITURE_BY_ID.get(item.sku);
 if(!kind||!item||!spec)return 'Выбранная мебель недоступна';
 if(kind==='sofa'){
   if(!['sofa','corner'].includes(spec.shape)||spec.width<1.8)return 'Нужен диван на двоих';
   if(socialUsesTv(a)&&!sofaFacesTv(item))return 'Этот диван не расположен перед телевизором';
   return undefined;
 }
 if(kind==='bed')return spec.shape==='bed'&&bedCapacity(item)===2?undefined:'Нужна двуспальная кровать';
 const v=diningLocation(state,'vlad',id),al=diningLocation(state,'alina',id);
 return v?.seated&&al?.seated&&'chairId' in v&&'chairId' in al&&v.chairId!==al.chairId?undefined:'Поставьте два доступных стула у этого стола';
}
export function socialRestriction(a:SocialActivity,state:GameState,from:CharacterId,individual=false,furnitureId?:number):string|undefined {
  if(furnitureId!==undefined){const reason=socialFurnitureDenial(a,state,furnitureId);if(reason)return reason;}
  const to=otherPerson(from),place=state.world.places[from];
  if (!individual&&place!==state.world.places[to]) return 'Сначала встретьтесь в одной локации';
  if ((individual?[from]:[from,to]).some(role=>state.activeShifts[role]||state.careers.residents[role].shift||state.characters[role].pose==='sleep'))
    return 'Оба игрока должны быть свободны от работы и сна';
  const holiday=holidayAction(a.id);if(holiday)return holidayActionDenial(state,from,holiday,individual);
  if((a.id==='holidayWish'||a.context==='holidayPlan')&&individual)return 'Нужно согласие второго игрока';
  if(!individual&&['kiss','sofaKiss'].includes(a.id)&&bondFor(state).values.love<20)return 'Сначала восстановите близость: поговорите, поддержите друг друга или проведите время вместе';
  if (!contextAvailable(a,state,from)) return 'Этот разговор пока не подходит к ситуации';
  if(a.id==='sofaMassage'){const last=state.relationship.lastMassageAt?.[to];if(individual||last!==undefined&&gameMinutes(state.clock)-last<240)return 'Партнёру пока достаточно массажа';}
  const gift=familyGift(a.id);
  if(gift){const last=state.relationship.lastGiftAt?.[from];if(individual||place!=='home')return 'Подарок можно вручить вдвоём дома';if(last!==undefined&&gameMinutes(state.clock)-last<1440)return 'Следующий подарок можно вручить через игровые сутки';if(!isGift(a.id)||giftCount(state,a.id)<1)return 'Сначала купи подарок в супермаркете или закажи его через телефон → Доставка → Подарки';}
  const name=a.object;
  if(isPersonalTableCourse144(a.id)&&individual)return 'Нужно согласие обоих участников застолья';
  if((name==='pergolaTogether'||a.id==='pergolaTea144'||a.id==='pergolaCoffee144'||isPergolaFood144(a.id))&&(individual||place!=='home'))return 'Для отдыха в перголе нужно согласие второго игрока дома';
  if(name==='lakeGather')return !individual&&[from,to].every(r=>lakeAccess(state,r)&&state.world.lake?.[r]?.basket)?undefined:'Обоим нужны действующие билеты и корзинки';
  if(name==='seaActivity'){
    const pair=seaPair(a.id);
    if(individual||!pair||!seaGuest(state,from)||!seaGuest(state,to))return 'Нужны два гостя «Морского бриза»';
    if(seaAction(pair[0]).cottage&&!seaCottage(state))return 'Арендуйте домик у администрации';
    if(state.money<seaPrice(pair[0],true))return 'Недостаточно денег для этой услуги';
    return undefined;
  }
  if(name==='snowActivity'){
    const d=snowPair(a.id);
    if(individual||!d||!snowAccess(state,from)||!snowAccess(state,to))return 'Нужны два гостя с действующей арендой';
    const meal=snowActivity(d.action).meal,service=meal?snowMeal(state):undefined;
    return meal&&(!service?.served||service.meal!==meal||service.remaining.length!==2)?'Обе порции должны быть на столе':undefined;
  }
  if(name==='resortRelax'){const d=resortPairRest(a.id);if(individual||!d||!resortAccess(state,from)||!resortAccess(state,to))return 'Нужны два гостя с действующей арендой';if(d.action==='resortFloatingBreakfast')return resortFloatingDenial(state,from)??resortFloatingDenial(state,to)??(state.money<RESORT_FLOAT_BREAKFAST.price*2?'Недостаточно денег на два подноса':undefined);if(isResortMassage(d.action)&&state.money<RESORT_MASSAGES[d.action].price*2)return 'Недостаточно денег на парный массаж';if(isResortCraft(d.action))return resortSwimDenial(state,from,true)??resortSwimDenial(state,to,true);return undefined;}
  if(name==='resortMedia')return !individual&&resortMedia(a.id)?.paired&&resortAccess(state,from)&&resortAccess(state,to)?undefined:'Нужны два гостя с действующей арендой';
  if(name==='lakeTalk')return !individual&&lakeTalkStation(state,from)?undefined:'Оба игрока должны быть рядом с одним горящим костром';
  if(name==='venue')return isVenueGame(a.id)?venueDenial(state,a.id,individual):'Неизвестная игра';
  if(a.id==='gardenWalk'&&(individual||place!=='home'))return 'Для прогулки по саду нужно согласие второго игрока дома';
  if (name==='walk'&&place!=='home'&&place!=='park') return 'Для прогулки нужен двор или парк';
  if((name==='parkBadminton'||name==='parkSwing'||name==='parkTalk'||name==='picnic')&&place!=='park')return 'Это занятие доступно в парке';
  if(name==='parkTalk'&&!['park-swing','park-picnic'].some(id=>[from,to].every(r=>{const s=stationById('park',id)!,p=approachFor(s,r),c=state.characters[r];return c.pose==='sit'&&Math.hypot(p.x-c.x,p.z-c.z)<.28;})))return 'Сядьте вместе на качели или у пледа';
  if(name==='picnic'&&!(individual?[from]:[from,to]).every(role=>picnicPortions(state,role).length))return 'Положите свежие порции для каждого в корзину';
  if (name==='parkRest'&&place!=='park') return 'Скамья находится в парке';
  if (name==='cafeMeal'&&place!=='cafe') return 'Столик находится в кафе';
  if (name&&name!=='walk'&&name!=='parkRest'&&name!=='parkBadminton'&&name!=='parkSwing'&&name!=='parkTalk'&&name!=='picnic'&&name!=='cafeMeal'&&name!=='cafeTalk'&&place!=='home') return 'Это занятие доступно дома';
  if(name==='cafeTalk'){
    const first=cafeSeatAt(state,from),second=cafeSeatAt(state,to);
    if(!first||first.id!==second?.id)return 'Сядьте за один столик в кафе';
  }
  if(name==='cafeMeal'){
    const roles=individual?[from]:[from,to];
    if(!roles.every(role=>{
      const order=state.world.cafe[role];
      return order&&(order.pickedUp||order.table&&order.readyAt<=gameMinutes(state.clock)&&state.characters[role].pose==='sit');
    }))return 'Сначала дождитесь своих заказов и сядьте за столик';
    if(!individual&&(state.world.cafe[from]?.table??'cafe-left')!==(state.world.cafe[to]?.table??'cafe-left'))return 'Выберите один столик на двоих';
  }
  if(name==='breakfastBed'&&(individual||state.furnishing.soldFixtures?.includes('bed')&&!state.furnishing.placed.some(item=>bedCapacity(item)===2)))return 'Нужна свободная двуспальная кровать и второй игрок';
  if(name==='breakfastCare'&&state.furnishing.soldFixtures?.includes('table'))return 'Для завтрака пока нужен основной обеденный стол';
  if(name==='yardCoffee'&&!sharedCoffeeOptions(state,from).length)return 'Нужны две порции кофе и свободный дневной лимит у обоих';
  if((name==='teaTogether'||name==='yardTea')&&state.pantry.tea<2)return 'Нужны две порции чая';
  if((name==='teaTogether'||a.id==='coffeeTogether')&&furnitureId===undefined&&state.furnishing.soldFixtures?.includes('table')&&!state.furnishing.placed.some(i=>!socialFurnitureDenial(a,state,i.id)))return 'Нужен обеденный стол с двумя стульями';
  if (name==='dishes'&&!state.dirtyDishes.table&&!state.dirtyDishes.yardTable) return 'Грязная посуда пока не накопилась';
  if (name==='unpack') return 'Покупки теперь автоматически раскладываются при возвращении домой';
  const now=gameMinutes(state.clock);
  if ((name==='film'||name==='youtube')&&!serviceAvailable(state.billing,'internet',now)) return 'Для просмотра нужен оплаченный интернет';
  if (name==='film'&&!serviceAvailable(state.billing,'netflix',now)) return 'Нужна подписка Netflix';
  if (name==='youtube'&&!serviceAvailable(state.billing,'youtube',now)) return 'Нужна подписка YouTube Premium';
  if (needsItem(a)&&!(individual&&(name==='eat'||name==='takeout'))&&!activityItems(a,state,from).length) return 'Нет подходящих запасов, материалов или свободного питомца';
  if(socialUsesTv(a)&&!hasHomeTvSeat(state,true))return 'Нужен диван на двоих перед телевизором';
  if(socialFurnitureKind(a)==='sofa'&&state.furnishing.soldFixtures?.includes('sofa')&&!state.furnishing.placed.some(item=>{const model=FURNITURE_BY_ID.get(item.sku);return model&&(model.shape==='sofa'||model.shape==='corner')&&model.width>=1.8;}))return 'Нужен диван на двоих';
  if(a.object==='bedRest'&&state.furnishing.soldFixtures?.includes('bed')&&!state.furnishing.placed.some(item=>bedCapacity(item)===2))return 'Нужна двуспальная кровать';
  if (isContact(a.motion)&&[from,to].some(role=>state.characters[role].energy<11||state.characters[role].bladder<8))
    return 'Сначала лучше заняться самочувствием';
}
