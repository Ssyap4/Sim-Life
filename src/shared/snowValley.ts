import { gameMinutes } from './life';
import type { CharacterId, GameState } from './protocol';
import type { Point } from './locations';
import type { RecipeId } from './food';
import { RESORT_MEALS, type ResortMeal, type ResortPetCare } from './resort';
import type { PetId } from './pets';
import {CONSOLE_GAMES,consoleGames,type ConsoleGameId} from './consoleCatalog';

export const SNOW_PASSES = {
  day: { name: '1 сутки', price: 22_900, minutes: 1440 },
  weekend: { name: '2 суток', price: 41_900, minutes: 2880 },
  retreat: { name: '3 суток', price: 59_900, minutes: 4320 },
} as const;
export type SnowPass = keyof typeof SNOW_PASSES;
export const isSnowPass = (value:unknown):value is SnowPass => typeof value === 'string' && Object.hasOwn(SNOW_PASSES,value);

export const SNOW_FLOOR = { minX:-17, maxX:16, minZ:-16, maxZ:16 };
export const SNOW_CHALET = { minX:-13.6, maxX:-3.2, minZ:-10.9, maxZ:.4 };
export const SNOW_PETS = {
  verdell:{ bed:{x:-12.85,z:-3.9}, feed:{x:-12.8,z:-3.09}, toilet:{x:-15.5,z:2}, walk:{x:-14.8,z:5.2} },
  simba:{ bed:{x:-11.65,z:-3.9}, feed:{x:-11.65,z:-3.09}, toilet:{x:-9.75,z:-1.5}, walk:{x:-12,z:-3.3} },
} as const;
export function insideSnowChalet(p:Point,inset=0){
  return p.x>SNOW_CHALET.minX+inset&&p.x<SNOW_CHALET.maxX-inset&&p.z>SNOW_CHALET.minZ+inset&&p.z<SNOW_CHALET.maxZ-inset;
}
export const SNOW_ICE = { x:3.6,z:5.45,w:7.6,d:7, surface:.05 };
export const SNOW_TUB = { x:-12.1,z:2.5, water:.71, seat:.45 };
export const SNOW_RECEPTION = { x:-1.7,z:12, w:2.9,d:1.04 };
export const SNOW_MENU = {
  chocolate:{name:'Горячий шоколад',price:390,color:0x713823},
  cocoa:{name:'Какао с маршмеллоу',price:450,color:0x9a6246},
  cappuccino:{name:'Капучино',price:320,color:0xa9744c},
  spiceTea:{name:'Пряный чай',price:290,color:0xc07d3f},
  berryTea:{name:'Ягодный чай',price:350,color:0x9b3049},
  punch:{name:'Безалкогольный глинтвейн',price:450,color:0x9e454a},
  mulledWine:{name:'Глинтвейн',price:590,color:0x883448,alcohol:true},
  strudel:{name:'Яблочная шарлотка',price:450,recipe:'appleCharlotte'},
  croissant:{name:'Круассан',price:250,recipe:'butterCroissant'},
  waffle:{name:'Венские вафли',price:490,recipe:'pancakes'},
  cheesecake:{name:'Чизкейк',price:490,recipe:'berryCheesecake'},
  soup:{name:'Горячий куриный суп',price:650,recipe:'chickenSoup'},
} as const satisfies Record<string,{name:string;price:number;color?:number;recipe?:RecipeId;alcohol?:true}>;
export type SnowMenuItem = keyof typeof SNOW_MENU;
export const isSnowMenuItem=(value:unknown):value is SnowMenuItem=>typeof value==='string'&&Object.hasOwn(SNOW_MENU,value);
export type SnowDrinkTarget='cafe'|'hearth'|'tub';
export type SnowOrder={item:SnowMenuItem;target:SnowDrinkTarget;from:number;readyAt:number};
export type SnowVisit = {
  from:number; until:number; guests:CharacterId[]; pets?:PetId[];
  eaten:Partial<Record<CharacterId,string[]>>;
  orders:Partial<Record<CharacterId,SnowOrder>>;
  fire:boolean; snowman:boolean; angel:boolean;
  petCare?:Partial<Record<PetId,ResortPetCare>>;
  petSupplies?:Record<PetId,number>;
  completions?:Partial<Record<CharacterId,Partial<Record<SnowAction,number>>>>;
  extension?: { role:CharacterId; previousUntil:number; pass:SnowPass };
};

export const SNOW_LAYOUT = {
  reception:{name:'Ресепшен', ...SNOW_RECEPTION},
  hearth:{name:'Камин и диван',x:-9.95,z:-8.5,w:3.55,d:2.5},
  dining:{name:'Стол в шале',x:-6.16,z:-5.43,w:2.20,d:1.72,approach:{x:-6.53,z:-4.27}},
  bed:{name:'Двуспальная кровать',x:-11.72,z:-1.48,w:2.7,d:2.02},
  media:{name:'PlayStation 5 · игровой диван',x:-5.32,z:-7.92,w:2.55,d:.92,approach:{x:-5.32,z:-6.91}},
  basin:{name:'Раковина',x:-5.52,z:-3.15,w:.80,d:.58},
  shower:{name:'Душ',x:-4.16,z:-3.12,w:.94,d:.98,approach:{x:-4.65,z:-2.30}},
  bath:{name:'Ванна',x:-4.43,z:-.95,w:1.56,d:.92},
  toilet:{name:'Туалет',x:-6.16,z:-.95,w:.74,d:.83},
  tub:{name:'Горячая купель',...SNOW_TUB,w:2.82,d:2.82},
  tubing:{name:'Старт тюбинга',x:11.2,z:-12,w:4.7,d:.85,approach:{x:11.2,z:-15.3},blocks:false},
  skate:{name:'Прокат коньков',x:3.6,z:9.55,w:2.85,d:.61},
  snow:{name:'Игры в снегу',x:2.1,z:-4.35,w:3.5,d:2.65,blocks:false},
  cafe:{name:'Горное кафе «У камина»',x:-9.45,z:8.45,w:3,d:1.80},
  lookout:{name:'Смотровая площадка',x:-.25,z:-11.2,w:2.9,d:.83},
  pets:{name:'Уголок питомцев',x:-12.32,z:-3.4,w:2.2,d:1.25,approach:{x:-9.54,z:-2.85},blocks:false},
  walk:{name:'Тропа по долине',x:-14.8,z:5.2,w:1.6,d:1.1,blocks:false,approach:{x:-14.8,z:5.2}},
} as const;
// Visual contact anchors, shared by furniture, serving props and resident poses.
export const SNOW_REST_SURFACES={
  hearth:{x:1.52,z:.43,y:.69},
  tub:{x:.91,z:.77,y:1.043},
  cafe:{x:.46,z:.30,y:.85},
} as const;
export function snowServingPoint(target:SnowDrinkTarget,role:CharacterId){
  const site=SNOW_LAYOUT[target],s=SNOW_REST_SURFACES[target],side=snowLane(role);
  return {x:site.x+(target==='tub'?s.x+side*.13:s.x*side),y:s.y,z:site.z+s.z};
}
export const SNOW_BED_CONTACT={footZ:.92,anchorY:.89,lane:.53,pillowZ:-.63,duvetTop:.73} as const;
export const SNOW_BATH_CONTACT={seat:.24,water:.43,rim:.58,showerHead:2.08,showerFloor:.086,basinTop:.92,toiletSeat:.47,sofaSeat:.57} as const;
export type SnowFacility=keyof typeof SNOW_LAYOUT;
export const snowStation=(facility:SnowFacility)=>'snow-'+facility;

type SnowActivity={
  name:string;facility:SnowFacility;seconds:number; meal?:ResortMeal; delivery?:SnowDrinkTarget;game?:ConsoleGameId;
  mode:'sit'|'stand'|'sleep'|'wash'|'shower'|'bath'|'toilet'|'tub'|'tube'|'skate'|'angel'|'build'|'snowball'|'walk'|'read'|'eat';
  effects?:Partial<Record<'hunger'|'comfort'|'mood'|'social'|'energy'|'fun'|'hygiene'|'bladder',number>>;
};
export const SNOW_PS5_GAMES=consoleGames('console-ps5');
export type SnowGameAction=`snowGame-${ConsoleGameId}`;
export const snowGameAction=(game:ConsoleGameId):SnowGameAction=>`snowGame-${game}`;
const snowGameActions=Object.fromEntries(SNOW_PS5_GAMES.map(game=>[
  snowGameAction(game),{name:CONSOLE_GAMES[game].name,facility:'media',mode:'sit',seconds:CONSOLE_GAMES[game].seconds,game,effects:{fun:55,mood:18,comfort:15}}
])) as Record<SnowGameAction,SnowActivity>;
export const SNOW_ACTIONS = {
  ...snowGameActions,
  snowFireOn:{name:'Разжечь камин',facility:'hearth',seconds:5,mode:'stand'},
  snowFireOff:{name:'Потушить камин',facility:'hearth',seconds:4,mode:'stand'},
  snowFireside:{name:'Устроиться под пледом',facility:'hearth',seconds:43,mode:'sit',effects:{comfort:24,mood:12}},
  snowRead:{name:'Почитать у камина',facility:'hearth',seconds:48,mode:'read',effects:{comfort:18,fun:20}},
  snowSleep:{name:'Поспать в шале',facility:'bed',seconds:92,mode:'sleep',effects:{energy:70}},
  snowWash:{name:'Умыться',facility:'basin',seconds:12,mode:'wash',effects:{hygiene:22}},
  snowTeeth:{name:'Почистить зубы',facility:'basin',seconds:14,mode:'wash',effects:{hygiene:27}},
  snowShower:{name:'Принять душ',facility:'shower',seconds:35,mode:'shower',effects:{hygiene:100}},
  snowBath:{name:'Принять ванну',facility:'bath',seconds:48,mode:'bath',effects:{hygiene:100,comfort:22}},
  snowToilet:{name:'В туалет',facility:'toilet',seconds:9,mode:'toilet',effects:{bladder:100}},
  snowBreakfast:{name:'Позавтракать',facility:'dining',seconds:32,mode:'eat',meal:'breakfast',effects:{hunger:85,comfort:12}},
  snowLunch:{name:'Пообедать',facility:'dining',seconds:36,mode:'eat',meal:'lunch',effects:{hunger:95,comfort:14}},
  snowDinner:{name:'Поужинать',facility:'dining',seconds:40,mode:'eat',meal:'dinner',effects:{hunger:100,comfort:15}},
  snowHotTub:{name:'Погреться в купели',facility:'tub',seconds:60,mode:'tub',effects:{comfort:35,mood:15}},
  snowTube:{name:'Спуститься на тюбинге',facility:'tubing',seconds:42,mode:'tube',effects:{fun:28,mood:12,energy:-5}},
  snowSkate:{name:'Взять коньки и покататься',facility:'skate',seconds:48,mode:'skate',effects:{fun:22,mood:10,energy:-8}},
  snowAngel:{name:'Сделать снежного ангела',facility:'snow',seconds:18,mode:'angel',effects:{fun:15,mood:8}},
  snowBuild:{name:'Слепить снеговика',facility:'snow',seconds:38,mode:'build',effects:{fun:22,mood:11}},
  snowView:{name:'Полюбоваться долиной',facility:'lookout',seconds:24,mode:'sit',effects:{comfort:10,mood:12}},
  snowWalk:{name:'Прогуляться по долине',facility:'walk',seconds:78,mode:'walk',effects:{fun:12,energy:-3}},
  snowDogWalk:{name:'Погулять с Верделлом',facility:'walk',seconds:78,mode:'walk',effects:{mood:9}},
  snowDogSnow:{name:'Поиграть с Верделлом в снегу',facility:'walk',seconds:24,mode:'stand',effects:{fun:12,mood:8}},
  snowPetPlay:{name:'Поиграть с питомцами',facility:'pets',seconds:20,mode:'stand',effects:{mood:8}},
  snowPetStroke:{name:'Погладить Верделла',facility:'pets',seconds:12,mode:'stand',effects:{mood:5}},
  snowPetTreat:{name:'Угостить Верделла лакомством',facility:'pets',seconds:10,mode:'stand',effects:{mood:3}},
  snowPetRest:{name:'Уложить питомцев на лежанки',facility:'pets',seconds:10,mode:'stand'},
  snowPetFeed:{name:'Покормить питомцев',facility:'pets',seconds:18,mode:'stand'},
  snowCafeSeat:{name:'Отдохнуть в кафе',facility:'cafe',seconds:28,mode:'sit',effects:{comfort:12}},
  snowCafeOrder:{name:'Забрать заказ в кафе',facility:'cafe',seconds:21,mode:'eat',delivery:'cafe'},
  snowHearthOrder:{name:'Выпить у камина',facility:'hearth',seconds:21,mode:'eat',delivery:'hearth'},
  snowTubOrder:{name:'Выпить в купели',facility:'tub',seconds:25,mode:'tub',delivery:'tub'},
  snowSnowball:{name:'Поиграть в снежки',facility:'snow',seconds:34,mode:'snowball',effects:{fun:25,mood:10,energy:-4}},
} as const satisfies Record<string,SnowActivity>;
export type SnowAction=keyof typeof SNOW_ACTIONS;
export const snowActivity=(id:SnowAction):SnowActivity=>SNOW_ACTIONS[id];
export const isSnowAction=(id:unknown):id is SnowAction=>typeof id==='string'&&Object.hasOwn(SNOW_ACTIONS,id);
export const snowNeedsDog=(action:SnowAction)=>action==='snowDogWalk'||action==='snowDogSnow'||action==='snowPetStroke'||action==='snowPetTreat';
const snowGamePairs=Object.fromEntries(SNOW_PS5_GAMES.filter(game=>CONSOLE_GAMES[game].mode!=='solo').map(game=>[
  'snowTogetherGame-'+game,{action:snowGameAction(game),title:CONSOLE_GAMES[game].name+' · вдвоём',line:'Сыграем вместе на PS5? '+CONSOLE_GAMES[game].name}
])) as Record<`snowTogetherGame-${ConsoleGameId}`,{action:SnowGameAction;title:string;line:string}>;
export const SNOW_PAIR_ACTIONS={
  ...snowGamePairs,
  snowTogetherHug:{action:'snowFireside',title:'Обнять у камина',line:'Согреемся рядом у огня?'},
  snowTogetherKiss:{action:'snowView',title:'Поцеловать на смотровой',line:'Запомним этот вид и этот момент?'},
  snowTogetherTalk:{action:'snowView',title:'Поговорить о долине',line:'Мне так нравится этот снег. А какое место тебе здесь понравилось?'},
  snowTogetherFire:{action:'snowFireside',title:'Отдохнуть вдвоём у камина',line:'Посидим под пледом?'},
  snowTogetherTube:{action:'snowTube',title:'Гонка на тюбингах · кто быстрее?',line:'Устроим гонку? У каждого своя полоса и случайный спуск.'},
  snowTogetherSkate:{action:'snowSkate',title:'Покататься за руку',line:'Давай прокатимся вместе, я подстроюсь под твой шаг.'},
  snowTogetherTub:{action:'snowHotTub',title:'Расслабиться вдвоём в купели',line:'Зайдём в купель и посмотрим, как падает снег?'},
  snowTogetherBuild:{action:'snowBuild',title:'Слепить снеговика вместе',line:'Я возьмусь за нижний шар. Выберешь ему шарф?'},
  snowTogetherBalls:{action:'snowSnowball',title:'Поиграть в снежки',line:'Готов к снежному поединку?'},
  snowTogetherView:{action:'snowView',title:'Полюбоваться горами вдвоём',line:'С площадки видно всю долину. Пойдём?'},
  snowTogetherWalk:{action:'snowWalk',title:'Прогуляться вдвоём',line:'Пройдём по тропе среди елей?'},
  snowTogetherCafe:{action:'snowCafeSeat',title:'Посидеть вдвоём в кафе',line:'Займём столик у окна?'},
  snowTogetherBreakfast:{action:'snowBreakfast',title:'Позавтракать вместе',line:'Завтрак уже принесли. Сядем вместе?'},
  snowTogetherLunch:{action:'snowLunch',title:'Пообедать вместе',line:'Обед на столе. Пойдём?'},
  snowTogetherDinner:{action:'snowDinner',title:'Поужинать вместе',line:'Ужин готов. Посидим за столом вдвоём?'},
} as const satisfies Record<string,{action:SnowAction;title:string;line:string}>;
export function snowPair(id:unknown){
  if(typeof id==='string'&&Object.hasOwn(SNOW_PAIR_ACTIONS,id))return SNOW_PAIR_ACTIONS[id as keyof typeof SNOW_PAIR_ACTIONS];
}

export const SNOW_MEAL_DISHES:Record<ResortMeal,readonly (readonly RecipeId[])[]>={
  breakfast:[['omelette','butterCroissant','fruitSalad'],['pancakes','fruitSalad','butterCroissant']],
  lunch:[['chickenSoup','salad','creamyChicken'],['creamyChicken','salad','chickenSoup']],
  dinner:[['grillSteak','grillVegetables','berryCheesecake'],['grillChicken','grillVegetables','appleCharlotte']],
};
export function snowAccess(state:GameState,role:CharacterId) {
  const visit=state.world.snowValley, now=gameMinutes(state.clock);
  return !!visit&&visit.guests.includes(role)&&state.world.places[role]==='snow-valley'&&now>=visit.from&&now<visit.until;
}
export function snowMeal(state:GameState) {
  const visit=state.world.snowValley, now=gameMinutes(state.clock), day=Math.floor(now/1440);
  if(!visit||now<visit.from||now>=visit.until)return;
  for(const meal of Object.keys(RESORT_MEALS) as ResortMeal[]){
    const slot=RESORT_MEALS[meal], start=Math.max(visit.from,day*1440+slot.start), end=Math.min(visit.until,day*1440+slot.end);
    if(now<start||now>=end||start+6>=end)continue;
    const key=day+':'+meal, remaining=visit.guests.filter(role=>!visit.eaten[role]?.includes(key));
    const dishes=SNOW_MEAL_DISHES[meal][(day-Math.floor(visit.from/1440))%2];
    return {meal,key,from:start,readyAt:start+6,served:now>=start+6,remaining,dishes};
  }
}
export function snowNextMeal(state:GameState){
  const visit=state.world.snowValley,now=gameMinutes(state.clock);
  if(!visit||now>=visit.until)return;
  const current=snowMeal(state);
  if(current&&!current.served)return {meal:current.meal,at:current.readyAt};
  for(let day=Math.floor(now/1440);day*1440<visit.until;day++){
    for(const meal of Object.keys(RESORT_MEALS) as ResortMeal[]){
      const slot=RESORT_MEALS[meal],start=Math.max(visit.from,day*1440+slot.start);
      if(start>now&&start+6<Math.min(visit.until,day*1440+slot.end))return {meal,at:start+6};
    }
  }
}

export function snowLane(role:CharacterId){return role==='vlad'?-1:1;}
export type SnowTubeRun={seconds:number;style:'smooth'|'drift'|'spin'|'doubleSpin'|'spill';direction:1|-1};
export function newSnowTubeRun(random=Math.random):SnowTubeRun{
  const roll=random();
  const style:SnowTubeRun['style']=roll<.25?'smooth':roll<.50?'drift':roll<.72?'spin':roll<.85?'doubleSpin':'spill';
  return {style,seconds:Math.round((18+random()*9+(style==='spill'?3:0))*100)/100,direction:random()<.5?-1:1};
}
export function snowTubeRunLabel(run:SnowTubeRun){
  return ({smooth:'чистый спуск',drift:'занос',spin:'разворот на 360°',doubleSpin:'двойной разворот',spill:'падение · спуск сидя по снегу'})[run.style];
}
export function snowTubeResult(role:CharacterId,run:SnowTubeRun){
  return (role==='vlad'?'Влад':'Алина')+' — '+run.seconds.toFixed(2)+' с, '+snowTubeRunLabel(run);
}
export function snowTubeRaceSummary(runs:readonly {role:CharacterId;run:SnowTubeRun}[]){
  const order=[...runs].sort((a,b)=>a.run.seconds-b.run.seconds);
  if(order.length!==2)return '';
  return (Math.abs(order[0].run.seconds-order[1].run.seconds)<.005?'Ничья!':'Победитель: '+(order[0].role==='vlad'?'Влад':'Алина'))+' · '+order.map(p=>snowTubeResult(p.role,p.run)).join(' · ');
}
export function snowTubeFrame(role:CharacterId,seconds:number,run?:SnowTubeRun){
  const duration=run?.seconds??32;
  const t=Math.max(0,Math.min(1,(seconds-5)/duration)),progress=t*t*(3-2*t);
  const direction=run?.direction??1;
  const drift=run?.style==='drift'?.20*Math.sin(progress*Math.PI*4):0;
  const x=11.2+snowLane(role)*1.12+.55*Math.sin(progress*Math.PI*2)+drift;
  const dx=.55*Math.PI*2*Math.cos(progress*Math.PI*2);
  const slope=3.65*(-2*(1-progress)*(1+.4*progress)+.4*(1-progress)**2);
  const spin=(run?.style==='spin'?1:run?.style==='doubleSpin'?2:0)*direction*Math.PI*2*snowEase((progress-.18)/.60);
  const spill=run?.style==='spill'?snowEase((progress-.48)/.12):0;
  const yaw=Math.atan2(dx,21.1)+spin+(run?.style==='drift'?direction*.65*Math.sin(progress*Math.PI*3):0);
  const z=-11.5+progress*21.1,y=snowHill(progress);
  const ahead=Math.min(1,progress+spill*1.22/21.1);
  // After a spill the empty tube glides ahead; the seated resident continues
  // on the same timed lane, so the recorded finish is the rider's finish.
  return {x,z,y,yaw,pitch:Math.atan2(-slope,Math.hypot(dx,21.1)),progress,spill,finished:t>=1,
    tubeX:x-snowLane(role)*.24*spill,tubeY:snowHill(ahead),tubeZ:z+1.22*spill};
}
export function snowHill(t:number){return 3.65*(1-t)*(1-t)*(1+.4*t)+.06;}
export function snowSkateFrame(role:CharacterId,seconds:number,paired:boolean){
  const active=Math.max(0,Math.min(1,(seconds-4)/39)), angle=active*Math.PI*4, side=snowLane(role);
  const rx=2.19+side*(paired?.37:.64),rz=1.82+side*(paired?.37:.55);
  return {x:SNOW_ICE.x+Math.sin(angle)*rx,z:SNOW_ICE.z+Math.cos(angle)*rz,y:SNOW_ICE.surface,yaw:Math.atan2(Math.cos(angle)*rx,-Math.sin(angle)*rz)};
}
const snowEase=(t:number)=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x);};
export function snowTubeMount(t:number){
  return Math.min(1,Math.max(0,t/5));
}
/** The authored seat is 0.175 m above the GLB origin. Grip centers are
 * the upper crossbars of its two 0.43 m spaced side handles. */
export const SNOW_TUBE_CONTACT={seat:.175,gripX:.43,gripY:.36,gripZ:0} as const;
export function snowTubeStage(t:number,run?:SnowTubeRun){
  const exit=run?5+run.seconds+1:37.5;
  const mount=snowTubeMount(t),unmount=snowEase((t-exit)/4.5);
  const seated=snowEase((t-4.05)/.95)*(1-unmount);
  return {mount,unmount,seated,walking:t<4.2||t>exit+2.3};
}
export function snowSkateActive(t:number){return t>=4&&t<43;}
export function snowSkateScale(role:CharacterId){return role==='vlad'?.86:.79;}
export const SNOW_SKATE_CONTACT={ankle:.172,blade:-.028} as const;
export function snowInnerHand(self:{x:number;z:number;yaw:number},other:{x:number;z:number}):0|1 {
  const localRight=(other.x-self.x)*Math.cos(self.yaw)-(other.z-self.z)*Math.sin(self.yaw);
  return localRight<0?0:1;
}
export function snowBallFrame(role:CharacterId,elapsed:number,paired:boolean){
  // Two players alternate; solo play uses the same four-second throw cycle.
  const cycle=paired?8:4,offset=paired&&role==='alina'?4:0;
  const phase=((elapsed-offset)%cycle+cycle)%cycle;
  const active=phase<4;
  return {phase,held:active&&phase<.92,flight:active&&phase>=.92&&phase<1.78,
    progress:Math.max(0,Math.min(1,(phase-.92)/.86)),
    reacting:paired&&phase>=4.8&&phase<6.0};
}
export function snowBuildStage(elapsed:number,seconds:number,completed:boolean){
  if(completed)return 4;
  return Math.min(4,Math.max(0,Math.floor(elapsed/Math.max(.01,seconds)*4.99)));
}
export const SNOW_PET_IDLE={
  verdell:[{x:-10.4,z:-3.65},{x:-8.15,z:-2.1},{x:-10.0,z:-5.75},{x:-12.8,z:-3.09}],
  simba:[{x:-10.6,z:-2.95},{x:-9.75,z:-4.6},{x:-8.2,z:-6.15},{x:-11.65,z:-3.09}],
} as const;
export const SNOW_WALK_POINTS:readonly Point[]=[
  {x:-14.8,z:5.2},{x:-15.0,z:1.0},{x:-15.0,z:-5.5},{x:-15.0,z:-12.9},
  {x:-11.9,z:-13.5},{x:-6.3,z:-13.5},{x:3.0,z:-13.1},
  {x:3.0,z:-9.5},{x:-1.55,z:-9.5},{x:-1.55,z:-7.0},{x:-1.55,z:0.9},{x:-2.7,z:4.7},
  {x:-8.8,z:5.2},{x:-14.8,z:5.2},
];
export const SNOW_WALK_SECONDS=78;
const walkLengths=SNOW_WALK_POINTS.slice(1).map((p,i)=>Math.hypot(p.x-SNOW_WALK_POINTS[i].x,p.z-SNOW_WALK_POINTS[i].z));
const walkLength=walkLengths.reduce((a,b)=>a+b,0);
// Distance to the complete walking corridor (two residents and a dog).
export function snowWalkClearance(p:Point){
  let best=Infinity;
  for(let i=0;i<walkLengths.length;i++){
    const a=SNOW_WALK_POINTS[i],b=SNOW_WALK_POINTS[i+1],dx=b.x-a.x,dz=b.z-a.z;
    for(const offset of [-1.11,-.43,-.25,.43]){
      const x=a.x+offset,z=a.z;
      const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)));
      best=Math.min(best,Math.hypot(p.x-x-dx*t,p.z-z-dz*t));
    }
  }
  return best;
}
// Continuous, distance-based circuit around the chalet, including its rear
// mountain view and front terrace. Both bodies use exactly the same clock.
function snowWalkPoint(elapsed:number){
  let distance=Math.max(0,Math.min(1,elapsed/SNOW_WALK_SECONDS))*walkLength;
  let i=0;while(i<walkLengths.length-1&&distance>walkLengths[i])distance-=walkLengths[i++];
  const a=SNOW_WALK_POINTS[i],b=SNOW_WALK_POINTS[i+1],f=distance/walkLengths[i];
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f};
}
export function snowDogWalkFrame(role:CharacterId,elapsed:number){
  const p=snowWalkPoint(elapsed),prev=snowWalkPoint(elapsed-.38),next=snowWalkPoint(elapsed+.38);
  const x=p.x+snowLane(role)*.43,z=p.z;
  return {x,z,yaw:Math.atan2(next.x-prev.x,next.z-prev.z),dogX:x-.68,dogZ:z};
}

export type SnowCommand=
  | {type:'snow_rest_order';taskId:number;item:SnowMenuItem}
  | {type:'snow_rest_sip';taskId:number}
  | {type:'snow_input';taskId:number;gate:number}
  | {type:'snow_trip';pass:SnowPass;pets?:boolean;solo?:boolean}
  | {type:'snow_extend';pass:SnowPass;previousUntil:number}
  | {type:'snow_order';item:SnowMenuItem;target:SnowDrinkTarget};

export function snowResource(action:SnowAction){
  const facility=snowActivity(action).facility;
  // Group pet care includes Verdell, so it must exclude a simultaneous dog walk.
  return snowNeedsDog(action)||facility==='pets'?'pet:verdell':['basin','bath','toilet','shower','snow','media'].includes(facility)?snowStation(facility):null;
}

export function snowWeather(clock:{day:number;minute:number}){
  const kind=clock.day%3===0?'clear':clock.day%3===1?'snow':'overcast';
  return {kind,temp:clock.minute<380||clock.minute>=1190?-13:kind==='clear'?-6:-9,wind:kind==='snow'?3:1} as const;
}

export function snowCues(action:unknown):readonly number[]{
  if(action==='snowTube'||action==='snowTogetherTube')return [12,22,32];
  if(action==='snowSkate'||action==='snowTogetherSkate')return [12,24,36];
  if(action==='snowSnowball'||action==='snowTogetherBalls')return [6,14,22];
  return [];
}
export function snowScore(action:unknown,progressSeconds:number,gate:unknown,seen:Set<number>){
  const cues=snowCues(action);
  if(typeof gate!=='number'||!Number.isInteger(gate)||gate<0||gate>=cues.length||seen.has(gate)||
    Math.abs(progressSeconds-cues[gate])>2.2)return false;
  seen.add(gate);
  return true;
}
