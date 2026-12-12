import { toysFor } from './petToys';
import { HOME_PERGOLA } from './home';
import { segmentIsClear, type FloorPoint, type FloorRect, type WalkRoute } from '../game/navigation';

export type PetId = 'verdell' | 'simba';
export type PetAction = 'buyFood' | 'feed' | 'play' | 'pet' | 'brush' | 'call' | 'perch' | 'fetch' | 'mat' | 'scratch' | 'treat' | 'fishTreat' | 'toy' | 'bathe' | 'loadFeeder' | 'bedTogether' | 'leaveBed' | import('./dogTraining').DogTrainingAction;
export const PET_ROUTINES = ['wander', 'eat', 'sleep', 'toilet', 'perch', 'come', 'fetch', 'scratch', 'toy', 'beg','train','bath','event','bedTogether'] as const;
export const DOG_TOYS=[
  {kind:'marfa',name:'Марфа',x:-1.70,z:4.10},
  {kind:'rope',name:'Канатик',x:.17,z:-.47},
  {kind:'ball',name:'Мячик',x:1.12,z:1.84},
  {kind:'marfa',name:'Марфа',x:-3.65,z:9.55},
  {kind:'rope',name:'Канатик',x:-.96,z:10.28},
  {kind:'ball',name:'Мячик',x:1.40,z:8.85},
] as const;
export type DogToyKind=typeof DOG_TOYS[number]['kind'];
export function dogToyApproach(index:number):FloorPoint{
  const toy=DOG_TOYS[index];
  return {x:toy.x,z:toy.z-.48};
}
// Additional play stations are appended, not inserted: existing saved toy
// target indices stay stable. The cat station shares the existing mouse purchase.
const PERGOLA_DOG_TOY={kind:'ball',name:'Мячик у перголы',x:HOME_PERGOLA.x-3.5,z:HOME_PERGOLA.z-1.35} as const;
export const homeToysFor=(id:PetId)=>{
 const toys=toysFor(id);
 return id==='verdell'?[...DOG_TOYS,...toys,PERGOLA_DOG_TOY]:[...toys,{...toys.find(t=>t.id==='cat-mouse')!,name:'Мышка у перголы',x:HOME_PERGOLA.x-3.1,z:HOME_PERGOLA.z+1.05},
 {...toys.find(t=>t.id==='cat-mouse')!,name:'\u041c\u044b\u0448\u043a\u0430 \u043d\u0430 \u0433\u0430\u0437\u043e\u043d\u0435',x:3.8,z:10.4},
 {...toys.find(t=>t.id==='cat-spring')!,name:'\u041f\u0440\u0443\u0436\u0438\u043d\u043a\u0430 \u0432\u043e \u0434\u0432\u043e\u0440\u0435',x:6.4,z:9.3}];
};
export function homeToyApproach(id:PetId,index:number):FloorPoint{const toy=homeToysFor(id)[index];return {x:toy.x,z:toy.z-(id==='verdell'?.48:.39)};}
export interface PetRoutine {
  kind: typeof PET_ROUTINES[number];
  target: number;
  until: number;
  startedAt: number;
  route: WalkRoute;
  /** Present ONLY for a real cat-on-furniture routine. Ground navigation stays at approach. */
  perch?: import('./CatPerches').CatPerch;
  /** Ground destination for a pet called to an owner or fetching a ball. */
  goal?: FloorPoint;
  /** A real call from the visiting family member, not a player command. */
  guestCaller?:import('./closeContacts125').CloseContactId;
  guestToy?:{contact:import("./closeContacts125").CloseContactId;arrival:number};
  guestInterest?:{contact:import('./closeContacts125').CloseContactId;arrival:number};
  /** Real ball position and path distance before the dog picks it up. */
  fetchPoint?: FloorPoint;
  fetchPickupDistance?: number;
  /** Installed real pet furniture; invalid after sale or repositioning. */
  dogBed?: {bed:import('./bedSleep').SleepBedId;joined:boolean;assisted?:true;awaitingPlacement?:boolean};
  equipment?: import('./petFurniture').PetEquipmentRef;
  manualToy?:{owner:'vlad'|'alina';point:FloorPoint};
  training?:import('./dogTraining').TrainingAttempt;
  event?:import('./petPreferences').PetEvent;
}

export interface PetState {
  satiety: number;
  happiness: number;
  bond: number;
  energy: number;
  bladder: number;
  position: { x: number; z: number };
  parkPosition?: { x: number; z: number };
  routine?: PetRoutine;
  /** Retained preference only while a matching purchased bed remains installed. */
  favoriteBedId?: number;
  treats?:{day:number;used:number};
  training?:Partial<Record<import('./dogTraining').DogCommand,import('./dogTraining').CommandSkill>>;
  lastTraining?:{command:import('./dogTraining').DogCommand;success:boolean};
  furniturePreferences?:Record<string,import('./petPreferences').FurniturePreference>;
  lastEventAt?:number;
  feederReserve?:(string|null)[];
  cleanliness?:number;
  groomedUntil?:number;
  groomedService?:import('./grooming').GroomAction;
  ownedToys?:string[];
  toyPreferences?:Record<string,0|1|2|3>;
  foodQueue?:string[];
  bowlFood?:string;
  foodPreferences?:Record<string,import("./petShop").FoodPreference>;
  foodFullUntil?:number;
  furnitureYield?: {perch:import('./CatPerches').CatPerch;clearAt:number;cooldownUntil:number};
}
export type PetFamily = Record<PetId, PetState>;
export type PetFoodStock = Record<PetId, number>;
export type PetBowlStock = Record<PetId, number>;
export const PET_FOOD_REFILLS_PER_PACK = 10;
export const PET_BOWL_CAPACITY = 3;
export const PET_FOOD_MAX_REFILLS = 50;
// Pets approach their own filled bowl at 40% or lower, before red hunger.
export const PET_AUTO_EAT_BELOW = 40;
export const PET_EAT_SATIETY_GAIN = 36;
export const PET_TREAT_LIMIT=3;
export const PET_TREAT_REWARD={satiety:30,happiness:12,bond:8} as const;
export function treatsRemaining(pet:PetState,day:number):number{return PET_TREAT_LIMIT-(pet.treats?.day===day?pet.treats.used:0);}

// One shared, read-only classification for 3D signals, menus and any later
// veterinarian/health feature. It does not introduce illnesses or penalties.
export const PET_HUNGER_WARNING_BELOW = 35;
export type PetHungerLevel = 'normal' | 'warning' | 'critical';
export function petHungerLevel(satiety: number): PetHungerLevel {
  // Warning/critical colors are independent from the earlier meal trigger.
  if (satiety < 20) return 'critical';
  if (satiety < PET_HUNGER_WARNING_BELOW) return 'warning';
  return 'normal';
}

export const PETS = {
  verdell: {
    name: 'Верделл',
    species: 'чёрный пушистый шпиц',
    emoji: '🐕',
    foodName: 'Корм для шпица',
    foodPrice: 650,
    foodAmount: PET_FOOD_REFILLS_PER_PACK,
    home: { x: -3.52, z: 4.48 },
    bowl: { x: -3.85, z: -6.32 },
    toilet: { x: 3.25, z: 4.48 },
  },
  simba: {
    name: 'Симба',
    species: 'рыжий полосатый кот',
    emoji: '🐈',
    foodName: 'Корм для кота',
    foodPrice: 550,
    foodAmount: PET_FOOD_REFILLS_PER_PACK,
    home: { x: -2.24, z: 4.48 },
    bowl: { x: -2.19, z: -6.32 },
    toilet: { x: 4.26, z: 4.48 },
  },
} as const satisfies Record<PetId, {
  name: string; species: string; emoji: string;
  foodName: string; foodPrice: number; foodAmount: number;
  home: { x: number; z: number };
  bowl: { x: number; z: number };
  toilet: { x: number; z: number };
}>;

// Spacious, deliberate resting/sniffing spots. Avoid walls, tight door
// edges, kitchen furniture and shared household work positions.
export const PET_ROAM = [
  { x: -2.90, z: 3.34 }, { x: -6.26, z: -3.71 }, { x: .20, z: 1.32 },
  { x: .17, z: -.47 }, { x: -1.70, z: 4.00 }, { x: 1.12, z: 1.84 }, { x: 7.65, z: -3.72 },
  { x: -2.70, z: 9.18 }, { x: -3.65, z: 9.55 }, { x: -.96, z: 10.28 }, { x: 1.40, z: 8.85 },
  {x:3.2,z:8.1},{x:4.65,z:9.35},{x:6.85,z:8.1},{x:4.75,z:6.2},
  // Append only: existing persisted target indices remain valid.
  {x:-.08,z:-5.03},{x:1.08,z:-4.86},{x:-1.25,z:-4.86},
  {x:-4.15,z:3.3},{x:5.2,z:-3.6},{x:7.1,z:-4.6},
  {x:-4.4,z:8.7},{x:2.7,z:6.7},{x:.5,z:9.5},
  {x:3.8,z:10.1},{x:-3.1,z:10.4},{x:7.3,z:6.9},
  // Veranda perimeter: keep saved indices stable and leave the entrance clear.
  {x:-4.5,z:7.65},{x:-4.5,z:8.05},{x:-2.65,z:9.55},{x:-.65,z:7.05},{x:-.65,z:8.5},
  // New rear garden destinations, appended to preserve saved target IDs.
  {x:-3.15,z:-10.25},{x:3.15,z:-10.25},
  {x:11,z:-10.25},{x:-9.5,z:-10.25},{x:19.1,z:-3.5},
] as const;

export function petApproach(position: FloorPoint, obstacles: readonly FloorRect[], floor: FloorRect) {
  for (const [dx, dz] of [[0, .74], [-.74, 0], [.74, 0], [0, -.74]]) {
    const target = { x: position.x + dx, z: position.z + dz };
    if (segmentIsClear(position, target, obstacles, floor)) return target;
  }
}

export function petDestination(id: PetId, routine: Pick<PetRoutine, 'kind' | 'target' | 'perch' | 'goal'>) {
  const pet = PETS[id];
  if (routine.kind === 'eat') return routine.goal??{ x: pet.bowl.x, z: pet.bowl.z + .51 };
  if(routine.kind==='bedTogether')return routine.goal??pet.home;
  if (routine.kind === 'sleep') return routine.goal ?? pet.home;
  if (routine.kind === 'toilet') return routine.goal??pet.toilet;
  if (routine.kind === 'perch') return routine.perch?.approach ?? pet.home;
  if(routine.kind==='toy')return routine.goal??homeToyApproach(id,routine.target);
  if (routine.kind === 'come' || routine.kind === 'fetch' || routine.kind === 'scratch'||routine.kind==='beg'||routine.kind==='train'||routine.kind==='bath'||routine.kind==='event') return routine.goal ?? pet.home;
  return PET_ROAM[routine.target];
}

export const PET_SPEED: Record<PetId, number> = { verdell: 1.27, simba: 1.08 };

export const INITIAL_PETS: PetFamily = {
  verdell: { cleanliness:100,satiety: 72, happiness: 84, bond: 36, energy: 74, bladder: 80, position: PETS.verdell.home },
  simba: { satiety: 78, happiness: 76, bond: 32, energy: 81, bladder: 76, position: PETS.simba.home },
};
export const INITIAL_PET_FOOD: PetFoodStock = { verdell: 2, simba: 2 };
export const INITIAL_PET_BOWLS: PetBowlStock = { verdell: 0, simba: 0 };

export const PET_ACTION_NAMES: Record<PetAction, string> = {
  bedTogether:'Позвать спать вместе',leaveBed:'Позвать с кровати',
  buyFood: 'Купить корм',
  feed: 'Насыпать корм в миску',
  play: 'Поиграть',
  pet: 'Погладить',
  brush: 'Расчесать',
  call: 'Позвать к себе',
  perch: 'Попросить полежать на мебели',
  fetch: 'Принести мячик',
  mat: 'Отдохнуть на лежанке',
  scratch: 'Поточить когти',
  treat: 'Дать лакомство',
  fishTreat:'Угостить пойманной рыбой',
  toy: 'Поиграть с игрушкой',
  bathe: 'Искупать в ванной',
  loadFeeder: 'Заполнить кормушку',
  'train-sit':'Сидеть','train-lie':'Лежать','train-paw':'Дай лапу','train-beg':'Зайка','train-bark':'Голос','train-fetch':'Апорт','train-stay':'Место',
};
export const PET_IDS = ['verdell', 'simba'] as const;
