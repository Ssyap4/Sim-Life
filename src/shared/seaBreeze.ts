import { gameMinutes } from './life';
import type { CharacterId, GameState } from './protocol';
import type { PetId } from './pets';
import {RESORT_MEDIA,RESORT_DRINKS,type ResortDrink,type ResortPetCare} from './resort';
import type {MediaSelection} from './mediaCatalog';

export const SEA_PLACE = 'sea-breeze';
export const SEA_ENTRY_PRICE = 4400;
export const SEA_PAIR_ENTRY_PRICE = 7300;
export const seaEntryPrice = (solo:boolean) => solo ? SEA_ENTRY_PRICE : SEA_PAIR_ENTRY_PRICE;
export const SEA_COTTAGE_PRICE = 6500;
export const seaKitchenRest=(action:unknown)=>action==='seaCoffee'||action==='seaTea';
export const seaTerraceRestAction=(action:unknown)=>action==='seaTerraceRest'||seaKitchenRest(action);
export const SEA_KITCHEN_SEATED_SECONDS=19;
export const SEA_FLOOR = { minX: -26, maxX: 26, minZ: 4.7, maxZ: 25.8 };
export function seaWeather(minute:number) {
  return {kind:'clear', temp:minute<420||minute>1200?21:minute>=660&&minute<1020?29:25, wind:3} as const;
}
export const SEA_COTTAGE = { minX: -22.5, maxX: -10.5, minZ: 14.1, maxZ: 23.1 };
export const SEA_PETS = {
  verdell: { bed: { x: -18.9, z: 12.5 }, feed: { x: -20.1, z: 12.5 }, toilet: { x: -24, z: 10.1 } },
  simba: { bed: { x: -21.2, z: 18.1 }, feed: { x: -21.2, z: 17.1 }, toilet: { x: -21.2, z: 16.2 } },
} as const;

export const SEA_SITES = {
  reception: { name: 'Администрация «Морской бриз»', x: -4, z: 21.3, w: 4.1, d: 1.1 },
  beach: { name: 'Мелководье и купание', x: -1.6, z: 4.85, w: 3.8, d: .7, walk: true },
  sun: { name: 'Лежаки под соломенными зонтами', x: -11.2, z: 8.15, w: 3.7, d: 2 },
  bar: { name: 'Пляжный бар «Лайм и соль»', x: 7.7, z: 13.2, w: 3.5, d: 1.8 },
  surf: { name: 'Прокат досок · Surf Club', x: -20.7, z: 5.2, w: 3.3, d: .9, walk: true },
  ski: { name: 'Прокат гидроциклов', x: 13, z: 5.1, w: 3.2, d: 1, walk: true },
  dive: { name: 'Морские экскурсии', x: 7.1, z: 5.1, w: 3.2, d: 1, walk: true },
  yacht: { name: 'Яхта «Аврора»', x: 19, z: 5.15, w: 3.4, d: 1, walk: true },
  cliff: { name: 'Скала Ласточки', x: 23.9, z: 6.7, w: 3.3, d: 2.2, walk: true },
  sunset: { name: 'Беседка у заката', x: -18.5, z: 9.0, w: 3.25, d: 1.6 },
  terrace: { name: 'Терраса летнего домика', x: -15.95, z: 12.4, w: 3, d: .85 },
  bed: { name: 'Двуспальная кровать', x: -19.9, z: 21.25, w: 2.9, d: 2.1 },
  sofa: { name: 'Диван и телевизор', x: -15.6, z: 18.1, w: 3.2, d: 1.05 },
  kitchen: { name: 'Кухня домика', x: -12.1, z: 21.9, w: 2.1, d: .86 },
  wardrobe: { name: 'Гардероб летнего домика', x: -20.05, z: 15.72, w: .65, d: .74 },
  bath: { name: 'Душ и туалет домика', x: -12.45, z: 17.0, w: 2.6, d: 1.1 },
  publicBath: { name: 'Пляжный душ и туалет', x: 2.1, z: 19.05, w: 2.5, d: 1.25 },
  walk: { name: 'Прогулка вдоль берега', x: -5.3, z: 7.9, w: 2, d: 1, walk: true },
  sand: { name: 'Ракушки и песочный замок', x: -5.3, z: 5.05, w: 2.6, d: 1, walk: true },
  volley: { name: 'Пляжный волейбол', x: 10.4, z: 20.25, w: 7.2, d: 6, walk: true },
  pets: { name: 'Лежанки и миски питомцев', x: -20.1, z: 13.45, w: 3.3, d: 1, walk: true },
} as const;
export type SeaFacility = keyof typeof SEA_SITES;
export const seaStation = (facility: SeaFacility) => 'sea-' + facility;
export function seaApproach(facility:SeaFacility){
  const s=SEA_SITES[facility];
  return {x:s.x,z:s.z+(facility==='bed'||facility==='kitchen'?-1:1)*(s.d/2+.63)};
}
export const SEA_WALLS=[
  {minX:-22.68,maxX:-22.31,minZ:13.9,maxZ:23.3},
  {minX:-10.69,maxX:-10.33,minZ:13.9,maxZ:23.3},
  {minX:-22.6,maxX:-10.4,minZ:22.92,maxZ:23.28},
  {minX:-22.6,maxX:-17.66,minZ:13.90,maxZ:14.30},
  {minX:-15.34,maxX:-10.4,minZ:13.90,maxZ:14.30},
] as const;

export const SEA_SHELLS = ['Розовый гребешок', 'Перламутровая раковина', 'Полосатая венерка', 'Спиральная туррителла', 'Белый песчаный доллар'] as const;

type SeaMode = 'wade'|'breast'|'crawl'|'float'|'duck'|'splash'|'sun'|'prone'|'turn'|'read'|'sit'|'cream'|'surf'|'ski'|'jump'|'snorkel'|'dive'|'yacht'|'sleep'|'shower'|'toilet'|'drink'|'eat'|'walk'|'shell'|'sand'|'volley'|'pet'|'hug'|'kiss';
type Need = 'hunger'|'energy'|'mood'|'fun'|'social'|'hygiene'|'bladder'|'comfort';
type SeaActivity = {
  name: string;
  facility: SeaFacility;
  seconds: number;
  mode: SeaMode;
  price?: number;
  effects?: Partial<Record<Need, number>>;
  cottage?: true;
  paired?: true;
  sun?: number;
  skill?: 'fitness'|'attention';
  gear?: 'surfboard'|'jet-ski'|'yacht'|'cliff'|'volley'|'bath';
  style?: number;
  media?: MediaSelection;
  drink?: 'coffee'|'tea'|'juice'|'wine';
};

const SEA_FILMS=Object.fromEntries(Object.entries(RESORT_MEDIA).filter(([,d])=>!!d.selection).map(([id,d])=>['seaFilm-'+id.slice('resortFilm-'.length),{name:d.name,facility:'sofa',mode:'sit',seconds:d.seconds+20,cottage:true,media:d.selection,effects:{fun:27,comfort:15}}])) as Record<`seaFilm-${string}`,SeaActivity>;
export const SEA_TERRACE_DRINKS=Object.fromEntries(Object.entries(RESORT_DRINKS).map(([id,d])=>[id,{...d,price:['coffee','tea','water'].includes(id)?0:d.price}])) as Record<ResortDrink,{name:string;price:number;alcohol:boolean;color:number}>;
export const seaTerraceDrinkAction=(id:ResortDrink):`seaTerraceDrink-${ResortDrink}`=>'seaTerraceDrink-'+id as `seaTerraceDrink-${ResortDrink}`;
const SEA_TERRACE_ACTIONS=Object.fromEntries(Object.entries(SEA_TERRACE_DRINKS).map(([id,d])=>[seaTerraceDrinkAction(id as ResortDrink),{name:d.name,facility:'terrace',mode:'drink',cottage:true,price:d.price,seconds:65,drink:d.alcohol?'wine':id==='coffee'?'coffee':id==='tea'?'tea':'juice',effects:id==='coffee'?{energy:17,comfort:16}:d.alcohol?{mood:18,energy:-4}:{comfort:14,mood:9}}])) as Record<`seaTerraceDrink-${ResortDrink}`,SeaActivity>;
export const SEA_ACTIONS = {
  ...SEA_TERRACE_ACTIONS,
  seaTerraceRest:{name:'Посидеть на веранде',facility:'terrace',mode:'sit',cottage:true,seconds:65,effects:{comfort:20,mood:12}},
  ...SEA_FILMS,
  seaWade: { name: 'Побродить по мелководью', facility: 'beach', mode: 'wade', seconds: 40, effects: { comfort: 9 } },
  seaBreast: { name: 'Поплавать брассом', facility: 'beach', mode: 'breast', seconds: 58, effects: { fun: 17, energy: -7 }, skill: 'fitness' },
  seaCrawl: { name: 'Поплавать кролем', facility: 'beach', mode: 'crawl', seconds: 60, effects: { fun: 23, energy: -11 }, skill: 'fitness' },
  seaFloat: { name: 'Расслабиться на спине', facility: 'beach', mode: 'float', seconds: 54, effects: { comfort: 21, mood: 10 } },
  seaDuck: { name: 'Нырнуть и вынырнуть', facility: 'beach', mode: 'duck', seconds: 50, effects: { fun: 14 } },
  seaSplash: { name: 'Поплескаться водой', facility: 'beach', mode: 'splash', seconds: 48, paired: true, effects: { fun: 23, social: 14 } },
  seaSun: { name: 'Загорать на спине', facility: 'sun', mode: 'sun', seconds: 60, sun: 12, effects: { comfort: 15, mood: 9 } },
  seaProne: { name: 'Загорать на животе', facility: 'sun', mode: 'prone', seconds: 60, sun: 12, effects: { comfort: 15, mood: 9 } },
  seaTurn: { name: 'Позагорать с переворотом', facility: 'sun', mode: 'turn', seconds: 62, sun: 14, effects: { comfort: 14 } },
  seaShade: { name: 'Почитать под зонтом', facility: 'sun', mode: 'read', seconds: 58, effects: { fun: 18, comfort: 17 } },
  seaCream: { name: 'Нанести солнцезащитный крем', facility: 'sun', mode: 'cream', seconds: 35 },
  seaCreamPair: { name: 'Помочь нанести крем на спину', facility: 'sun', mode: 'cream', seconds: 41, paired: true, effects: { social: 12 } },
  seaSurfLesson: { name: 'Серфинг с инструктором', facility: 'surf', mode: 'surf', style: 0, seconds: 75, price: 3200, gear: 'surfboard', skill: 'fitness', effects: { fun: 24, energy: -10 } },
  seaSurf: { name: 'Поймать волну', facility: 'surf', mode: 'surf', style: 1, seconds: 69, price: 1800, gear: 'surfboard', skill: 'fitness', effects: { fun: 24, energy: -10 } },
  seaSurfAdvanced: { name: 'Поймать высокую волну', facility: 'surf', mode: 'surf', style: 2, seconds: 73, price: 1800, gear: 'surfboard', skill: 'fitness', effects: { fun: 30, energy: -15 } },
  seaSki: { name: 'Прогулка на гидроцикле', facility: 'ski', mode: 'ski', style: 0, seconds: 66, price: 2800, gear: 'jet-ski', effects: { fun: 28, mood: 12 } },
  seaSkiFast: { name: 'Скоростная поездка', facility: 'ski', mode: 'ski', style: 1, seconds: 72, price: 2800, gear: 'jet-ski', effects: { fun: 34, energy: -8 } },
  seaSkiDouble: { name: 'Вдвоём на одном гидроцикле', facility: 'ski', mode: 'ski', style: 2, paired: true, seconds: 72, price: 3500, gear: 'jet-ski', effects: { fun: 30, social: 15 } },
  seaSkiRace: { name: 'Дружеская гонка на двух гидроциклах', facility: 'ski', mode: 'ski', style: 3, paired: true, seconds: 74, price: 5600, gear: 'jet-ski', effects: { fun: 33, social: 14 } },
  seaJumpStraight: { name: 'Прыгнуть солдатиком', facility: 'cliff', mode: 'jump', style: 0, seconds: 51, gear: 'cliff', effects: { fun: 15 } },
  seaJumpDive: { name: 'Прыгнуть рыбкой', facility: 'cliff', mode: 'jump', style: 1, seconds: 52, gear: 'cliff', effects: { fun: 19 } },
  seaJumpTuck: { name: 'Прыгнуть бомбочкой', facility: 'cliff', mode: 'jump', style: 2, seconds: 52, gear: 'cliff', effects: { fun: 20 } },
  seaJumpFlip: { name: 'Сальто вперёд', facility: 'cliff', mode: 'jump', style: 3, seconds: 54, gear: 'cliff', skill: 'fitness', effects: { fun: 24 } },
  seaJumpBack: { name: 'Сальто назад', facility: 'cliff', mode: 'jump', style: 4, seconds: 54, gear: 'cliff', skill: 'fitness', effects: { fun: 24 } },
  seaJumpRun: { name: 'Прыжок с разбегом', facility: 'cliff', mode: 'jump', style: 5, seconds: 53, gear: 'cliff', effects: { fun: 21 } },
  seaSnorkel: { name: 'Снорклинг у рифа', facility: 'dive', mode: 'snorkel', price: 1500, seconds: 64, effects: { fun: 22 } },
  seaDive: { name: 'Подводная экскурсия', facility: 'dive', mode: 'dive', price: 4500, seconds: 81, effects: { fun: 32, mood: 15 } },
  seaDivePair: { name: 'Подводная экскурсия на двоих', facility: 'dive', mode: 'dive', paired: true, price: 9000, seconds: 81, effects: { fun: 32, mood: 15, social: 14 } },
  seaYacht: { name: 'Короткая прогулка на яхте', facility: 'yacht', mode: 'yacht', style: 0, price: 8500, gear: 'yacht', seconds: 78, effects: { comfort: 28, mood: 15 } },
  seaYachtLong: { name: 'Яхта и остановка в бухте', facility: 'yacht', mode: 'yacht', style: 1, price: 15000, gear: 'yacht', seconds: 101, effects: { comfort: 35, mood: 18 } },
  seaYachtSunset: { name: 'Романтическая яхта на закате', facility: 'yacht', mode: 'yacht', style: 2, paired: true, price: 18000, gear: 'yacht', seconds: 96, effects: { comfort: 35, social: 25, mood: 23 } },
  seaSleep: { name: 'Поспать в летнем домике', facility: 'bed', mode: 'sleep', cottage: true, seconds: 105, effects: { energy: 68, comfort: 22 } },
  seaTV: { name: 'Посмотреть телевизор', facility: 'sofa', mode: 'sit', cottage: true, seconds: 66, effects: { fun: 27, comfort: 15 } },
  seaMeal: { name: 'Подать лёгкий обед на террасе', facility: 'terrace', mode: 'eat', cottage: true, price: 570, seconds: 53, effects: { hunger: 68 } },
  seaDinner: { name: 'Ужин на террасе вдвоём', facility: 'terrace', mode: 'eat', cottage: true, paired: true, price: 1150, seconds: 61, effects: { hunger: 74, social: 23 } },
  seaCoffee: { name: 'Сварить кофе и выпить на террасе', facility: 'kitchen', mode: 'drink', cottage: true, drink: 'coffee', seconds: 81, effects: { energy: 17, comfort: 16 } },
  seaCottageFruit: { name: 'Подать фрукты из холодильника', facility: 'terrace', mode: 'eat', cottage: true, price: 260, seconds: 51, effects: { hunger: 37 } },
  seaTea: { name: 'Заварить чай и выпить на террасе', facility: 'kitchen', mode: 'drink', cottage: true, drink: 'tea', seconds: 81, effects: { comfort: 19, mood: 11 } },
  seaShower: { name: 'Принять душ', facility: 'bath', mode: 'shower', cottage: true, seconds: 51, gear: 'bath', effects: { hygiene: 100 } },
  seaToilet: { name: 'В туалет домика', facility: 'bath', mode: 'toilet', cottage: true, seconds: 32, gear: 'bath', effects: { bladder: 100 } },
  seaBeachShower: { name: 'Смыть соль под пляжным душем', facility: 'publicBath', mode: 'shower', seconds: 43, gear: 'bath', effects: { hygiene: 40 } },
  seaBeachToilet: { name: 'В пляжный туалет', facility: 'publicBath', mode: 'toilet', seconds: 32, gear: 'bath', effects: { bladder: 100 } },
  seaBarWater: { name: 'Вода со льдом', facility: 'bar', mode: 'drink', drink: 'juice', seconds: 65, effects: { comfort: 11 } },
  seaBarLemon: { name: 'Мятный лимонад', facility: 'bar', mode: 'drink', drink: 'juice', seconds: 70, price: 290, effects: { comfort: 12, mood: 13 } },
  seaBarJuice: { name: 'Свежевыжатый апельсиновый сок', facility: 'bar', mode: 'drink', drink: 'juice', seconds: 70, price: 370, effects: { comfort: 13, mood: 11 } },
  seaBarSmoothie: { name: 'Клубничный смузи', facility: 'bar', mode: 'drink', drink: 'juice', seconds: 70, price: 430, effects: { hunger: 24, mood: 12 } },
  seaBarMilk: { name: 'Ванильный молочный коктейль', facility: 'bar', mode: 'drink', drink: 'juice', seconds: 70, price: 440, effects: { hunger: 29, comfort: 13 } },
  seaBarTea: { name: 'Чай с лимоном', facility: 'bar', mode: 'drink', drink: 'tea', seconds: 70, price: 210, effects: { comfort: 17 } },
  seaBarMocktail: { name: 'Безалкогольный «Морской бриз»', facility: 'bar', mode: 'drink', drink: 'juice', seconds: 70, price: 460, effects: { mood: 17 } },
  seaBarCoffee: { name: 'Холодный кофе', facility: 'bar', mode: 'drink', drink: 'coffee', seconds: 70, price: 340, effects: { energy: 16, mood: 9 } },
  seaBarIce: { name: 'Мороженое с манго', facility: 'bar', mode: 'eat', seconds: 47, price: 380, effects: { hunger: 30, mood: 14 } },
  seaBarFruit: { name: 'Фруктовая тарелка', facility: 'bar', mode: 'eat', seconds: 51, price: 470, effects: { hunger: 43, mood: 12 } },
  seaBarCocktail: { name: 'Закатный спритц', facility: 'bar', mode: 'drink', drink: 'wine', seconds: 70, price: 620, effects: { mood: 20, energy: -4 } },
  seaSunset: { name: 'Посмотреть на море', facility: 'sunset', mode: 'sit', seconds: 56, effects: { comfort: 18, mood: 13 } },
  seaHug: { name: 'Обняться на берегу', facility: 'sunset', mode: 'hug', seconds: 37, paired: true, effects: { social: 19, mood: 9 } },
  seaKiss: { name: 'Поцеловаться на фоне моря', facility: 'sunset', mode: 'kiss', seconds: 36, paired: true, effects: { social: 19, mood: 13 } },
  seaWalk: { name: 'Прогуляться вдоль берега', facility: 'walk', mode: 'walk', seconds: 53, effects: { mood: 11 } },
  seaDogWalk: { name: 'Прогуляться с Верделлом', facility: 'walk', mode: 'walk', seconds: 54, effects: { mood: 13 } },
  seaShell: { name: 'Поискать ракушки', facility: 'sand', mode: 'shell', seconds: 47, effects: { fun: 13 } },
  seaCastle: { name: 'Построить песочный замок', facility: 'sand', mode: 'sand', seconds: 59, effects: { fun: 19 } },
  seaVolley: { name: 'Сыграть в пляжный волейбол', facility: 'volley', mode: 'volley', paired: true, gear: 'volley', seconds: 69, skill: 'fitness', effects: { fun: 26, energy: -13, social: 12 } },
  seaPetCare: { name: 'Покормить питомцев', facility: 'pets', mode: 'pet', seconds: 37, effects: { mood: 7 } },
} as const satisfies Record<string, SeaActivity>;
export type SeaAction = keyof typeof SEA_ACTIONS;
export const seaAction = (id: SeaAction): SeaActivity => SEA_ACTIONS[id];
export const isSeaAction = (id: unknown): id is SeaAction => typeof id === 'string' && Object.hasOwn(SEA_ACTIONS, id);

export const SEA_PAIRS = {
  ...Object.fromEntries(Object.entries(SEA_FILMS).map(([id,d])=>['seaTogetherFilm-'+id.slice('seaFilm-'.length),[id as SeaAction,d.name,'Посмотрим вместе?'] as const])) as Record<`seaTogetherFilm-${string}`,readonly [SeaAction,string,string]>,
  seaTogetherSwim: ['seaBreast', 'Искупаться вместе', 'Проплывём вдоль берега?'],
  seaTogetherSplash: ['seaSplash', 'Поплескаться вдвоём', 'Давай немного подурачимся в воде?'],
  seaTogetherSun: ['seaSun', 'Позагорать рядом', 'Ляжем рядом и послушаем прибой?'],
  seaTogetherCream: ['seaCreamPair', 'Помочь с кремом', 'Поможешь нанести крем на спину?'],
  seaTogetherSurf: ['seaSurf', 'Поймать волну вдвоём', 'Возьмём две доски и попробуем поймать одну волну?'],
  seaTogetherSki: ['seaSkiDouble', 'Прокатиться на одном гидроцикле', 'Поедем на одном? Держись за меня.'],
  seaTogetherRace: ['seaSkiRace', 'Устроить гонку на гидроциклах', 'У каждого будет свой гидроцикл. Готов к гонке?'],
  seaTogetherDive: ['seaDivePair', 'Отправиться на подводную экскурсию', 'Посмотрим на рыб у рифа?'],
  seaTogetherYacht: ['seaYacht', 'Выйти в море на яхте', 'Прокатимся на «Авроре»?'],
  seaTogetherYachtLong: ['seaYachtLong', 'Вдвоём на яхте до бухты', 'Попросим капитана задержаться у бухты?'],
  seaTogetherYachtSunset: ['seaYachtSunset', 'Встретить закат на яхте', 'Встретим закат вдвоём на воде?'],
  seaTogetherTerrace:['seaTerraceRest','Отдыхать и общаться на веранде','Посидим вместе на веранде?'],
  seaTogetherDinner: ['seaDinner', 'Поужинать на террасе', 'Накроем на террасе к ужину?'],
  seaTogetherSunset: ['seaSunset', 'Посмотреть закат вдвоём', 'Пойдём к беседке смотреть на море?'],
  seaTogetherHug: ['seaHug', 'Обняться на берегу', 'Можно тебя обнять?'],
  seaTogetherKiss: ['seaKiss', 'Поцеловаться на берегу', 'На фоне такого моря хочется поцеловать тебя.'],
  seaTogetherWalk: ['seaWalk', 'Прогуляться вдоль моря', 'Пойдём пройдёмся до пирса?'],
  seaTogetherCastle: ['seaCastle', 'Построить замок вместе', 'Сделаем замок с башенками?'],
  seaTogetherVolley: ['seaVolley', 'Сыграть в пляжный волейбол', 'Перекинем мяч через сетку?'],
} as const satisfies Record<string, readonly [SeaAction, string, string]>;
export function seaPair(id: unknown) {
  return typeof id === 'string' && Object.hasOwn(SEA_PAIRS, id) ? SEA_PAIRS[id as keyof typeof SEA_PAIRS] : undefined;
}
export function seaPrice(action: SeaAction, paired: boolean) {
  return (seaAction(action).price ?? 0) * (paired && action === 'seaSurf' ? 2 : 1);
}
export function seaResource(action: SeaAction) {
  return seaAction(action).facility==='sofa'?'sea:tv':action === 'seaDogWalk' ? 'pet:verdell' : seaAction(action).gear ? 'sea:' + seaAction(action).gear : null;
}

type SeaResident = {
  tan: number;
  tanAt: number;
  creamUntil?: number;
  heatUntil?: number;
  shells: number[];
  last?: Partial<Record<SeaAction, number>>;
};
export type SeaVisit = {
  guests: CharacterId[];
  pets?: PetId[];
  petCare?: Partial<Record<PetId, ResortPetCare>>;
  petSupplies?: Record<PetId, number>;
  cottageUntil?: number;
  warnedUntil?: number;
  castle?: number;
};
export type SeaProfile = Partial<Record<CharacterId, SeaResident>>;

export const seaGuest = (state: GameState, role: CharacterId) =>
  state.world.places[role] === SEA_PLACE && !!state.world.seaVisit?.guests.includes(role);
export const seaCottage = (state: GameState) => (state.world.seaVisit?.cottageUntil ?? 0) > gameMinutes(state.clock);
export function seaTan(state: GameState, role: CharacterId) {
  const saved = state.world.seaProfile?.[role];
  if (!saved) return 0;
  return Math.max(0, saved.tan - Math.max(0, gameMinutes(state.clock) - saved.tanAt) / 180);
}

export type SeaCommand =
  | { type: 'sea_trip'; pets: boolean; solo: boolean }
  | { type: 'sea_rent'; days: 1|2|3; previousUntil: number }
  | { type:'sea_control';taskId:number;move:import('./seaControls').SeaManeuver };
