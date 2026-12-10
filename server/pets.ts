import {guestVisualPose,guestSeat,guestStation,guestDrinking,guestEating,guestVisits,guestDogTreatReady,planGuestDogMeet,guestDogMeetReturnDuration,guestDogCareReady,GUEST_DOG_CARE_MINUTES,guestAwayFromSeat,guestDogFeedReady,planGuestDogFeed,guestDogBathReady,planGuestDogBath,GUEST_DOG_BATH_MINUTES} from '../src/shared/guestVisits125';
import {isGuestPetEvent,petGuestTarget,guestPetStyle,guestCatCallReady,guestCatPetReady,guestToyChoices} from '../src/shared/petGuest127';
import {guestDogCareDenial} from '../src/shared/closeContacts125';
import {consumeResortPetPortion} from '../src/shared/resort';
import {petAway} from '../src/shared/grooming';
import {weatherAt} from '../src/shared/weather';
import {freshFish} from '../src/shared/lake';
import {chooseDogBed,currentDogBed,dogBedSleeping,currentAssistedDogBed,manualDogBedPlan,type ManualDogBedPlacement} from '../src/shared/dogBed';
import { HOUSE_ENTRY,isOutdoorHomePoint } from '../src/shared/home';
import {discoverFurniture,furniturePreference,housePreferenceKey,eventTargetsOwner,type PetEvent} from '../src/shared/petPreferences';
import {feedingStation,feedingOwnerPoint,loadFeeder,dispenseFeeder,dryRefills,feederReserve} from '../src/shared/petFeeders';
import {dogBathPlan,DOG_BATH_APPROACH,DOG_BATH_OWNER} from '../src/shared/dogBath';
import {trainingCommand,trainingChance,finishTraining,DOG_COMMAND_NAMES} from '../src/shared/dogTraining';
import { CAT_DIRECTIONS,toyProduct,toyOwned,toyPreference } from '../src/shared/petToys';
import { petFoodProduct,discoverFoodPreference,nextPetFood } from "../src/shared/petShop";
import { catOccupiedPerch } from '../src/shared/catOccupancy';
import { HOME_FLOOR } from '../src/shared/home';
import { catPerchCandidates, currentCatPerch, type CatPerch } from '../src/shared/CatPerches';
import {
  homeToysFor, homeToyApproach, treatsRemaining,PET_TREAT_REWARD,PETS, PET_IDS, PET_ROAM, PET_SPEED, PET_BOWL_CAPACITY, PET_AUTO_EAT_BELOW, PET_EAT_SATIETY_GAIN,
  petApproach, petDestination, type PetId, type PetAction, type PetRoutine,
} from '../src/shared/pets';
import { names, type CharacterId, type GameState } from '../src/shared/protocol';

import { placeObstacles } from '../src/shared/locations';
import { GAME_MINUTES_PER_REAL_SECOND, gameMinutes } from '../src/shared/life';
import { sampleWalk, segmentIsClear, pointIsClear, planWalk, type FloorPoint, type WalkRoute } from '../src/game/navigation';
import { petNavigationGeometry, planPetRoute } from '../src/game/PetNavigation';
import {isHouseholdPetEvent,petHouseholdTarget} from '../src/shared/petHouseholdEvents';
import {settlePetPair,startPetPair,startPetRestTogether,startPetTease} from './petPairPlay';
import {extendPetWander} from './petExploration';
import {chooseCatYard,catYardWeather,catYardSpotClear,catFloorSpotClear} from './catYard133';
import { preferredPetWanderTarget } from '../src/shared/petPersonality';
import {petBeds,petScratchers,petEquipmentRef,currentPetEquipment,petScratchPoint,
  type PetEquipmentRef} from '../src/shared/petFurniture';

export type PetResult =
  | { ok: true; state: GameState; message: string }
  | { ok: false; reason: string };

const clamp = (number: number): number => Math.max(0, Math.min(100, number));


export function petCarePoint(state: GameState, id: PetId, action?: PetAction, role:CharacterId='vlad') {
  if(action==='bathe')return id==='verdell'?DOG_BATH_OWNER:undefined;
  if(action==='feed'||action==='loadFeeder'){const station=feedingStation(state.furnishing,id);return station.item?feedingOwnerPoint(station,state.characters[role],placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR):petApproach(station.point,placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);}
  return petApproach(state.pets[id].position,
    placeObstacles('home',state.furnishing,undefined,state.garden?.installed), HOME_FLOOR);
}

export function pausePetRoutine(state: GameState, id: PetId, now: number): void {
  const pet = state.pets[id];
  if (!pet.routine) return;
  pet.position = sampleWalk(pet.routine.route, Math.max(0, now - pet.routine.startedAt) * PET_SPEED[id] / GAME_MINUTES_PER_REAL_SECOND).from;
  if(id==='simba'&&pet.routine.kind==='perch'&&pet.routine.perch){
    const site=currentCatPerch(state.furnishing,pet.routine.perch);
    if(site)pet.furnitureYield={perch:site,clearAt:Math.floor(now)+2,cooldownUntil:Math.floor(now)+14};
  }
  delete pet.routine;
}


/** The length of a real obstacle-avoiding route, not a straight-line guess. */
function routeLength(route:WalkRoute):number {
  let distance=0,prev=route.from;
  for(const point of route.path){
    distance+=Math.hypot(point.x-prev.x,point.z-prev.z);
    prev=point;
  }
  return distance;
}
function arrivesAt(route:WalkRoute,point:FloorPoint):boolean {
  const end=route.path.at(-1)??route.from;
  return Math.hypot(end.x-point.x,end.z-point.z)<.035;
}
/** A call finds an unobstructed floor point near, but not INSIDE, the owner. */
function ownerPetPoint(state:GameState,id:PetId,role:CharacterId,position?:FloorPoint,lesson=false) {
  const actor=position??state.characters[role];
  const geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  const otherPet=state.pets[id==='verdell'?'simba':'verdell'];
  const other=otherPet.routine?.kind==='beg'&&otherPet.routine.goal?otherPet.routine.goal:otherPet.position;
  const offsets=lesson?[[0,1.65],[1.65,0],[-1.65,0],[0,-1.65],[1.2,1.2],[-1.2,1.2],[1.2,-1.2],[-1.2,-1.2],[0,1],[1,0],[-1,0],[0,-1],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]]:[[0,1],[1,0],[-1,0],[0,-1],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8],[0,1.65],[1.65,0],[-1.65,0],[0,-1.65],[1.2,1.2],[-1.2,1.2],[1.2,-1.2],[-1.2,-1.2]];
  for(const [dx,dz] of offsets){
    const point={x:actor.x+dx,z:actor.z+dz};
    if(!pointIsClear(point,geometry.obstacles,geometry.floor)||
      Math.hypot(point.x-other.x,point.z-other.z)<.62)continue;
    const route=planPetRoute(state.pets[id].position,point,geometry);
    if(route&&arrivesAt(route,point))return {point,route,geometry};
  }
  return null;
}
/** The mother can call Verdell once per visit. Existing pet navigation, urgent
 * needs and ordinary owner actions retain priority; no player is moved. */
export function applyGuestDogCall(source:GameState,role:CharacterId,contact:unknown,busy=false):PetResult{
  const at=Math.floor(gameMinutes(source.clock)),v=guestVisits(source).items.find(g=>g.contact===contact);
  if(!v||v.phase!=='visiting'||at<v.arriveAt+1||source.world.places[role]!=='home')return {ok:false,reason:'Гость и Верделл должны быть дома'};
  if(busy||petAway(source,'verdell'))return {ok:false,reason:'Верделл сейчас занят'};
  if(guestStation(v)==='sofa')return {ok:false,reason:'Сначала перейдите с гостем на веранду или в перголу'};
  if(source.pets.verdell.routine?.guestCaller||guestVisits(source).items.some(g=>g.catPet&&at<g.catPet.endAt||g.dogMeet&&at<g.dogMeet.endAt||g.dogBath?.status==='pending'||g.dogFeed?.status==='pending')||v.media||v.hookah||v.dice?.status==='playing'||guestAwayFromSeat(v,at))return {ok:false,reason:'Гость или Верделл сейчас занят'};
  if(v.dogCalledAt!==undefined)return {ok:false,reason:'Этот гость уже звал Верделла'};
  if(guestDrinking(v,at)||guestEating(v,at))return {ok:false,reason:'Гость ещё не закончил угощение'};
  const denial=guestDogCareDenial(source,v.contact,'pet',true);if(denial)return {ok:false,reason:denial};
  const dog=source.pets.verdell;
  if(dog.satiety<40||dog.bladder<35||dog.energy<20||dog.routine?.kind==='bedTogether'||dog.routine?.kind==='sleep')return {ok:false,reason:'Верделлу сначала нужно поесть, отдохнуть или сходить в туалет'};
  const next=structuredClone(source),visit=guestVisits(next).items.find(g=>g.contact===v.contact)!;
  pausePetRoutine(next,'verdell',at);
  const meet=planGuestDogMeet(next,visit,at);
  if(!meet)return {ok:false,reason:'Нет свободного места для встречи'};
  const geometry=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR);
  const route=planPetRoute(next.pets.verdell.position,meet.dogPoint,geometry);
  if(!route||!arrivesAt(route,meet.dogPoint)||route.path.length>60)return {ok:false,reason:'Нет безопасного пути к маме'};
  const travel=Math.max(1,Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.verdell));
  const returnAt=Math.max(at+travel,meet.arriveAt)+30,endAt=returnAt+guestDogMeetReturnDuration(meet);
  if(endAt>=visit.endAt)return {ok:false,reason:'Гость скоро уходит'};
  visit.dogMeet={...meet,returnAt,endAt};
  next.pets.verdell.routine={kind:'come',target:0,startedAt:at,until:returnAt,goal:meet.dogPoint,route,guestCaller:visit.contact};
  visit.dogCalledAt=at;next.revision++;
  return {ok:true,state:next,message:'Гость зовёт Верделла'};
}

/** Fill the same shared bowl used by ordinary household care. */
function refillPetBowl(s:GameState,id:PetId):boolean{
 if(s.petBowls[id]>0)return false;
 if(s.petFood[id]<=0)return dispenseFeeder(s,id,false);
 const p=s.pets[id],food=nextPetFood(p);
 if(food){p.foodQueue!.shift();p.bowlFood=food.id;}else delete p.bowlFood;
 s.petFood[id]--;s.petBowls[id]=PET_BOWL_CAPACITY;return true;
}
export function applyGuestDogFeed(source:GameState,role:CharacterId,contact:unknown,busy=false):PetResult{
 const v=guestVisits(source).items.find(g=>g.contact===contact),at=gameMinutes(source.clock);
 if(contact!=='alinaMom'||!v||source.world.places[role]!=='home')return {ok:false,reason:'Мама должна быть дома'};
 if(busy||petAway(source,'verdell'))return {ok:false,reason:'Верделл сейчас занят'};
 if(!guestDogFeedReady(source,v))return {ok:false,reason:'Нужны свободная мама, пустая миска и запас корма'};
 const f=planGuestDogFeed(source,v,at);if(!f)return {ok:false,reason:'Нет свободного пути к миске или мало времени до ухода'};
 const next=structuredClone(source);guestVisits(next).items.find(g=>g.contact==='alinaMom')!.dogFeed=f;next.revision++;
 return {ok:true,state:next,message:'Мама идёт насыпать Верделлу корм'};
}
export function advanceGuestDogFeed(s:GameState,now:number,occupied:ReadonlySet<PetId>){
 const v=guestVisits(s).items.find(g=>g.contact==='alinaMom'),f=v?.dogFeed;
 if(!v||!f||f.status!=='pending')return;
 const station=feedingStation(s.furnishing,'verdell'),point=f.route.path.at(-1)!;
 const valid=v.phase==='visiting'&&now<f.returnAt&&now<v.endAt&&!occupied.has('verdell')&&!petAway(s,'verdell')&&!s.world.dogWalker&&station.item?.id===f.stationId&&Math.hypot(station.point.x-f.bowl.x,station.point.z-f.bowl.z)<.03&&pointIsClear(point,placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR)&&s.petBowls.verdell===0&&(s.petFood.verdell>0||!!s.pets.verdell.feederReserve?.length);
 if(!valid){f.status='cancelled';return;}
 if(now<f.arriveAt+3)return;
 f.status=refillPetBowl(s,'verdell')?'done':'cancelled';
}

/** A guest bath uses the existing real bathtub and pet route without changing
 * either player's coordinates or awarding hygiene before the wash finishes. */
export function applyGuestDogBath(source:GameState,role:CharacterId,contact:unknown,busy=false):PetResult{
 const v=guestVisits(source).items.find(g=>g.contact===contact),at=gameMinutes(source.clock);
 if(contact!=='alinaMom'||!v||source.world.places[role]!=='home')return {ok:false,reason:'Мама и Верделл должны быть дома'};
 if(busy||petAway(source,'verdell'))return {ok:false,reason:'Верделл или ванна сейчас заняты'};
 if(!guestDogBathReady(source,v))return {ok:false,reason:'Верделл должен быть свободен и нуждаться в купании'};
 const next=structuredClone(source),visit=guestVisits(next).items.find(g=>g.contact==='alinaMom')!;
 pausePetRoutine(next,'verdell',at);
 const geometry=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR),route=planPetRoute(next.pets.verdell.position,DOG_BATH_APPROACH,geometry);
 if(!route||route.path.length>60||!arrivesAt(route,DOG_BATH_APPROACH))return {ok:false,reason:'Нет свободного пути к ванной'};
 const travel=Math.max(1,Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.verdell));
 const bath=planGuestDogBath(next,visit,at,at+travel);
 if(!bath)return {ok:false,reason:'Нет свободного подхода или мама скоро уходит'};
 visit.dogBath=bath;next.pets.verdell.routine={kind:'bath',target:0,startedAt:at,until:bath.returnAt,route,goal:{...DOG_BATH_APPROACH},guestCaller:'alinaMom'};next.revision++;
 return {ok:true,state:next,message:'Мама идёт купать Верделла'};
}
export function advanceGuestDogBath(s:GameState,now:number,occupied:ReadonlySet<PetId>,bathBusy=false){
 const v=guestVisits(s).items.find(g=>g.contact==='alinaMom'),b=v?.dogBath;
 if(!v||!b||b.status!=='pending')return;
 const p=s.pets.verdell,r=p.routine;
 const valid=v.phase==='visiting'&&now<b.returnAt&&!bathBusy&&!occupied.has('verdell')&&!petAway(s,'verdell')&&!s.world.dogWalker&&r?.kind==='bath'&&r.guestCaller==='alinaMom'&&r.startedAt===b.startAt&&p.satiety>=20&&p.energy>=15&&p.bladder>=18;
 if(!valid){b.status='cancelled';if(r?.guestCaller==='alinaMom'&&r.kind==='bath')pausePetRoutine(s,'verdell',now);return;}
 if(now<b.washAt+GUEST_DOG_BATH_MINUTES)return;
 if(Math.hypot(p.position.x-DOG_BATH_APPROACH.x,p.position.z-DOG_BATH_APPROACH.z)>.08){b.status='cancelled';pausePetRoutine(s,'verdell',now);return;}
 p.cleanliness=100;p.happiness=clamp(p.happiness+5);p.bond=clamp(p.bond+7);p.energy=clamp(p.energy-4);b.status='done';
}

/** Treat only after the actual call route has reached its destination.
 * The daily allowance is the same one used by both household players. */
export function applyGuestDogTreat(source:GameState,role:CharacterId,contact:unknown,busy=false):PetResult{
 const at=Math.floor(gameMinutes(source.clock)),v=guestVisits(source).items.find(g=>g.contact===contact);
 if(!v||source.world.places[role]!=='home')return {ok:false,reason:'Гость и Верделл должны быть дома'};
 if(busy||petAway(source,'verdell'))return {ok:false,reason:'Верделл сейчас занят'};
 const denial=guestDogCareDenial(source,v.contact,'treat',true);if(denial)return {ok:false,reason:denial};
 if(!guestDogTreatReady(source,v))return {ok:false,reason:'Дождись, пока Верделл подойдёт к гостю; одно угощение за визит'};
 if(at+6>=v.endAt||v.dogMeet&&at+6>=v.dogMeet.returnAt)return {ok:false,reason:'Гость скоро вернётся на место'};
 const next=structuredClone(source),visit=guestVisits(next).items.find(g=>g.contact===v.contact)!;
 visit.dogTreat={startAt:at,until:at+4,status:'pending'};
 const r=next.pets.verdell.routine!;r.until=Math.max(r.until,at+6);
 next.revision++;
 return {ok:true,state:next,message:'Гость угощает Верделла'};
}
export function applyGuestDogCare(source:GameState,role:CharacterId,contact:unknown,action:unknown,busy=false):PetResult{
 if(action!=='pet'&&action!=='brush')return {ok:false,reason:'Неизвестный уход'};
 const v=guestVisits(source).items.find(g=>g.contact===contact),at=gameMinutes(source.clock);
 if(!v||source.world.places[role]!=='home')return {ok:false,reason:'Гость и Верделл должны быть дома'};
 if(busy||petAway(source,'verdell'))return {ok:false,reason:'Верделл сейчас занят'};
 const denial=guestDogCareDenial(source,v.contact,action,true);if(denial)return {ok:false,reason:denial};
 if(!guestDogCareReady(source,v,action))return {ok:false,reason:'Дождись встречи с гостем; каждое действие доступно один раз за визит'};
 const next=structuredClone(source),visit=guestVisits(next).items.find(g=>g.contact===v.contact)!;
 (visit.dogCare??={})[action]={startAt:at,until:at+GUEST_DOG_CARE_MINUTES[action],status:'pending'};
 next.revision++;
 return {ok:true,state:next,message:action==='pet'?'Гость гладит Верделла':'Мама расчёсывает Верделла'};
}
export function advanceGuestDogCare(s:GameState,now:number,occupied:ReadonlySet<PetId>){
 for(const v of guestVisits(s).items){
 const p=s.pets.verdell,r=p.routine,m=v.dogMeet;
 for(const a of ['pet','brush'] as const){
  const task=v.dogCare?.[a];if(!task||task.status!=='pending')continue;
  const valid=!!m&&v.phase==='visiting'&&now>=m.arriveAt&&now<m.returnAt&&!occupied.has('verdell')&&!petAway(s,'verdell')&&!s.world.dogWalker&&r?.guestCaller===v.contact&&r.startedAt===v.dogCalledAt&&!!r.goal&&Math.hypot(p.position.x-m.dogPoint.x,p.position.z-m.dogPoint.z)<.10&&p.satiety>=20&&p.energy>=15&&p.bladder>=18;
  if(!valid){task.status='cancelled';continue;}
  if(now<task.until)continue;
  p.happiness=clamp(p.happiness+(a==='pet'?9:7));p.bond=clamp(p.bond+(a==='pet'?6:11));task.status='done';
 }
 }
}
export function advanceGuestDogTreat(s:GameState,now:number,occupied:ReadonlySet<PetId>){
 for(const v of guestVisits(s).items){const t=v.dogTreat;
 if(!t||t.status!=='pending')continue;
 const p=s.pets.verdell,r=p.routine,seat=v.dogMeet?.route.path.at(-1)??guestSeat(v.slot,guestStation(v)).position;
 const valid=v.phase==='visiting'&&v.endAt>now&&!occupied.has('verdell')&&!petAway(s,'verdell')&&!s.world.dogWalker&&r?.kind==='come'&&r.guestCaller===v.contact&&r.startedAt===v.dogCalledAt&&!!r.goal&&Math.hypot(p.position.x-r.goal.x,p.position.z-r.goal.z)<.10&&Math.hypot(p.position.x-seat.x,p.position.z-seat.z)<1.9&&p.energy>=15&&p.bladder>=18&&treatsRemaining(p,s.clock.day)>0;
 if(!valid){t.status='cancelled';continue;}
 if(now<t.until)continue;
 p.treats={day:s.clock.day,used:(p.treats?.day===s.clock.day?p.treats.used:0)+1};
 for(const k of ['satiety','happiness','bond'] as const)p[k]=clamp(p[k]+PET_TREAT_REWARD[k]);
 t.status='done';
 }
}
/** Both automatic and manual climbs must have a real floor launch, empty
 * furniture, clear arc and an obstacle-safe floor route. */
function safeCatPerch(state:GameState,from:FloorPoint,nearest=false,first=0,blocked?:(site:CatPerch)=>boolean,prefer=false) {
  const geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  const places=catPerchCandidates(state.furnishing);
  const ordered=nearest
    ? [...places].sort((a,b)=>Math.hypot(a.approach.x-from.x,a.approach.z-from.z)-
      Math.hypot(b.approach.x-from.x,b.approach.z-from.z))
    : places.map((_,i)=>places[(i+first)%places.length]);
  if(prefer&&!nearest)ordered.sort((a,b)=>{const ka=housePreferenceKey(state.furnishing,a),kb=housePreferenceKey(state.furnishing,b);return (kb?furniturePreference(state.pets.simba,kb):1)-(ka?furniturePreference(state.pets.simba,ka):1);});
  for(const site of ordered){
    const yielded=state.pets.simba.furnitureYield;
    const dog=state.pets.verdell.routine;
    if(dog?.kind==='bedTogether'&&dog.dogBed&&site.key===(dog.dogBed.bed==='starter'?'starter:bed':'placed:'+dog.dogBed.bed))continue;
    if(blocked?.(site)||yielded&&yielded.perch.key===site.key&&gameMinutes(state.clock)<yielded.cooldownUntil)continue;
    if((['vlad','alina'] as const).some(role=>{
      const person=state.characters[role];
      const bed=person.sleepingOn??'starter';
      return person.pose==='sleep' &&
        (site.key==='starter:bed'&&bed==='starter'||
          site.key.startsWith('placed:')&&typeof bed==='number'&&'placed:'+bed===site.key) ||
        person.pose!=='idle'&&Math.hypot(person.x-site.surface.x,person.z-site.surface.z)<2.25;
    }))continue;
    if(!pointIsClear(site.approach,geometry.obstacles,geometry.floor))continue;
    const other=placeObstacles('home',state.furnishing,undefined,state.garden?.installed).filter(rect=>
      !(site.surface.x>=rect.minX-.02&&site.surface.x<=rect.maxX+.02&&
        site.surface.z>=rect.minZ-.02&&site.surface.z<=rect.maxZ+.02));
    if(!segmentIsClear(site.approach,site.surface,other,HOME_FLOOR))continue;
    const route=planPetRoute(from,site.approach,geometry);
    if(route&&arrivesAt(route,site.approach))return {site,route};
  }
  return null;
}
/** The ball must have a real two-leg route: dog -> toy -> owner.
 * A failed leg never triggers pretend fetching or rewards. */
function dogFetchRoute(state:GameState,role:CharacterId) {
  const near=ownerPetPoint(state,'verdell',role,undefined,true);
  if(!near)return null;
  const actor=state.characters[role];
  const offsets=[[0,2.3],[2.3,0],[-2.3,0],[0,-2.3],[1.7,1.7],[-1.7,1.7],[1.7,-1.7],[-1.7,-1.7]];
  for(const [dx,dz] of offsets){
    const point={x:actor.x+dx,z:actor.z+dz};
    if(!pointIsClear(point,near.geometry.obstacles,near.geometry.floor))continue;
    const out=planPetRoute(state.pets.verdell.position,point,near.geometry);
    const back=planPetRoute(point,near.point,near.geometry);
    if(!out||!back||!arrivesAt(out,point)||!arrivesAt(back,near.point))continue;
    const route:WalkRoute={from:out.from,path:[...out.path,...back.path]};
    const pickupDistance=routeLength(out);
    if(route.path.length>55||pickupDistance<.3||routeLength(route)>34)continue;
    return {route,goal:near.point,fetchPoint:point,fetchPickupDistance:pickupDistance};
  }
  return null;
}


/** A pet mat is a walkable, genuine placed object, not a hard-coded sleep point.
 * Favorite beds are preferred, but inaccessible spots must be skipped. */
function findPetBed(state:GameState,id:PetId,explore=false) {
  const pet=state.pets[id];
  const beds=petBeds(state.furnishing,id).sort((a,b)=>
    (explore?Number(pet.furniturePreferences?.[a.sku]!==undefined)-Number(pet.furniturePreferences?.[b.sku]!==undefined):furniturePreference(pet,b.sku)-furniturePreference(pet,a.sku)||Number(b.id===pet.favoriteBedId)-Number(a.id===pet.favoriteBedId)) ||
    Math.hypot(a.x-pet.position.x,a.z-pet.position.z)-
      Math.hypot(b.x-pet.position.x,b.z-pet.position.z));
  const geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  const other=state.pets[id==='verdell'?'simba':'verdell'];
  for(const item of beds){
    const goal={x:item.x,z:item.z};
    if(Math.hypot(other.position.x-goal.x,other.position.z-goal.z)<.46)continue;
    if(other.routine?.equipment?.id===item.id)continue;
    if(!pointIsClear(goal,geometry.obstacles,geometry.floor))continue;
    const route=planPetRoute(pet.position,goal,geometry);
    if(route&&arrivesAt(route,goal))
      return {route,goal,equipment:petEquipmentRef(item)};
  }
  return null;
}
/** A cat walks to the OPEN side of an installed scratcher, not through the post. */
function findScratcher(state:GameState,explore=false) {
  const pet=state.pets.simba;
  const geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  const points=[[0,.84],[.84,0],[-.84,0],[0,-.84],[.68,.68],[-.68,.68]];
  const posts=[...petScratchers(state.furnishing)].sort((a,b)=>
    (explore?Number(pet.furniturePreferences?.[a.sku]!==undefined)-Number(pet.furniturePreferences?.[b.sku]!==undefined):furniturePreference(pet,b.sku)-furniturePreference(pet,a.sku))||
    Math.hypot(a.x-pet.position.x,a.z-pet.position.z)-
    Math.hypot(b.x-pet.position.x,b.z-pet.position.z));
  for(const post of posts){
    for(const [dx,dz] of points){
      const center=petScratchPoint(post);
      const goal={x:center.x+dx,z:center.z+dz};
      if(!pointIsClear(goal,geometry.obstacles,geometry.floor))continue;
      const route=planPetRoute(pet.position,goal,geometry);
      if(route&&arrivesAt(route,goal))
        return {route,goal,equipment:petEquipmentRef(post)};
    }
  }
  return null;
}

/** A lesson belongs to a stationary trainer and a reachable nearby goal. */
export function dogTrainingOwnerReady(state:GameState,routine:PetRoutine):boolean {
  const t=routine.training,g=routine.goal;if(!t||!g)return false;
  const owner=state.characters[t.role],geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  return state.world.places[t.role]==='home'&&owner.pose==='idle'&&
    Math.hypot(owner.x-g.x,owner.z-g.z)<1.95&&
    pointIsClear(g,geometry.obstacles,geometry.floor);
}
/** The same client-owned arrival contract as resident tasks: no lesson time
 * or XP can be earned until the real rendered dog has reached its goal. */
export function confirmDogTrainingArrival(state:GameState,role:CharacterId,startedAt:unknown,command:unknown,point:unknown,now=gameMinutes(state.clock)):boolean{
  const p=state.pets.verdell,r=p.routine,t=r?.training,g=r?.goal,q=point as Partial<FloorPoint>|undefined;
  if(!r||!t?.awaitingArrival||t.role!==role||r.startedAt!==startedAt||t.command!==command||!g||!q||
    typeof q.x!=='number'||typeof q.z!=='number'||!Number.isFinite(q.x)||!Number.isFinite(q.z)||
    Math.hypot(q.x-g.x,q.z-g.z)>.12||now>=r.until||!dogTrainingOwnerReady(state,r)||
    p.satiety<20||p.energy<15||p.bladder<18||petAway(state,'verdell'))return false;
  delete t.awaitingArrival;
  p.position={...g};
  r.until=Math.ceil(now)+(t.command==='stay'?23:14);
  state.revision++;
  return true;
}
/** Called on the clock's isolated state. Routes are cosmetic, supplies are authoritative. */
export function runPetRoutines(state: GameState, minutes: number, now: number,
  occupied: ReadonlySet<PetId>, random = Math.random, blocked?:(site:CatPerch)=>boolean, diners:ReadonlyMap<CharacterId,FloorPoint>=new Map(),context:{cooks?:ReadonlyMap<CharacterId,FloorPoint>;availableOwners?:ReadonlySet<CharacterId>;returns?:ReadonlyMap<CharacterId,number>;departing?:ReadonlyMap<CharacterId,FloorPoint>}={}): void {
  const paired=settlePetPair(state,now,occupied)||(!!context.availableOwners&&(startPetRestTogether(state,now,occupied,random)||startPetTease(state,now,occupied,random)||startPetPair(state,now,occupied,random,true)));
  for (const id of PET_IDS) {
    const pet = state.pets[id];
    const drain = (value: number, rate: number) => state.needsFrozen?value:Math.round(clamp(value - minutes * rate / 60) * 100) / 100;
    pet.satiety = drain(pet.satiety, pet.foodFullUntil && pet.foodFullUntil>now ? 2.6 : 4);
    pet.energy = drain(pet.energy, 5);
    pet.bladder = drain(pet.bladder, 7);
    if(id==='verdell')pet.cleanliness=drain(pet.cleanliness??100,state.world.dogWalker?5:pet.routine?.kind==='toy'?3:1.8);
    if(paired)continue;
    const winter=state.world.snowValley?.pets?.includes(id)?state.world.snowValley:undefined;
    const seaside=state.world.seaVisit?.pets?.includes(id)?state.world.seaVisit:undefined;
    if((winter||seaside)&&occupied.has(id))continue;
    const holiday=winter??seaside??(state.world.resort?.pets?.includes(id)?state.world.resort:undefined);
    if(holiday){
      delete pet.routine;
      const care=holiday.petCare??={}, current=care[id];
      if(current&&now>=current.until){
        if(current.kind==='eat'){
          if(consumeResortPetPortion(holiday,id))pet.satiety=clamp(pet.satiety+45);
        }else if(current.kind==='sleep')pet.energy=clamp(pet.energy+45);
        else pet.bladder=100;
        delete care[id];
      }
      if(!care[id]){
        const kind=pet.bladder<35?'toilet':pet.satiety<50?'eat':pet.energy<35?'sleep':undefined;
        if(kind)care[id]={kind,until:now+(kind==='sleep'?12:6)};
      }
      continue;
    }
    const station=feedingStation(state.furnishing,id);
    if(!occupied.has(id)&&!petAway(state,id))dispenseFeeder(state,id);
    const previous = pet.routine;
    if(pet.furnitureYield && (now>=pet.furnitureYield.cooldownUntil||!currentCatPerch(state.furnishing,pet.furnitureYield.perch)))delete pet.furnitureYield;
    if(pet.favoriteBedId!==undefined && !petBeds(state.furnishing,id)
      .some(item=>item.id===pet.favoriteBedId))delete pet.favoriteBedId;
    if (previous) pet.position = sampleWalk(previous.route, (now - previous.startedAt) * PET_SPEED[id] / GAME_MINUTES_PER_REAL_SECOND).from;
    if ((id === 'verdell' && state.world.dogWalker) || occupied.has(id)||petAway(state,id)) {
      if(!(id==='verdell'&&occupied.has(id)&&(pet.routine?.kind==='bath'||pet.routine?.kind==='bedTogether'&&pet.routine.dogBed?.assisted)))delete pet.routine;
      continue;
    }
    // Furniture can be moved/sold while Simba is up on it: abandon that
    // contact immediately. Never let an obsolete surface survive the tick.
    if(id==='verdell'&&previous?.kind==='bedTogether'&&previous.dogBed){
      const site=previous.dogBed.assisted&&previous.goal?currentAssistedDogBed(state,previous.dogBed.bed,previous.goal):previous.equipment&&currentPetEquipment(state.furnishing,previous.equipment)&&currentDogBed(state,previous.equipment.id,previous.dogBed.bed);
      const asleep=dogBedSleeping(state,previous.dogBed.bed);
      const hungry=pet.satiety<=40&&state.petBowls[id]>0||pet.bladder<=35||pet.satiety<20;
      if(site&&asleep)previous.dogBed.joined=true;
      if(site&&!hungry&&!previous.dogBed.awaitingPlacement&&(asleep||!previous.dogBed.joined&&previous.until>now)){
        if(Math.hypot(pet.position.x-site.approach.x,pet.position.z-site.approach.z)<.04)
          pet.energy=clamp(pet.energy+minutes*.25);
        continue;
      }
      delete pet.routine;
    }
    const invalidPerch=previous?.kind==='perch' &&
      (id!=='simba'||!previous.perch||!currentCatPerch(state.furnishing,previous.perch));
    const invalidEquipment=previous?.equipment &&
      !currentPetEquipment(state.furnishing,previous.equipment);
    // A pre-update saved 'eat' route cannot mime eating from an empty bowl.
    const invalidToy=previous?.kind==='toy'&&(()=>{
      const toy=homeToysFor(id)[previous.target];
      if(!toy||'id' in toy&&!toyOwned(pet,toy.id))return true;
      if(previous.guestToy){const p=petGuestTarget(state,previous.guestToy,now);if(!p||pet.satiety<40||pet.energy<50||pet.bladder<55||!previous.goal||Math.hypot(p.x-previous.goal.x,p.z-previous.goal.z)>4.5||!state.guestVisits?.items.some(v=>v.contact===previous.guestToy!.contact&&v.guestPlayed?.[id]))return true;}
      const geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      if(previous.manualToy){const p=previous.manualToy;return id!=='simba'||!('manual' in toy)||!toy.manual||state.world.places[p.owner]!=='home'||!previous.goal||!pointIsClear(p.point,geometry.obstacles,geometry.floor)||!pointIsClear(previous.goal,geometry.obstacles,geometry.floor);}
      if('manual' in toy&&toy.manual)return true;
      return !pointIsClear(toy,geometry.obstacles,geometry.floor)||!pointIsClear(homeToyApproach(id,previous.target),geometry.obstacles,geometry.floor);
    })();
    const diningOwner=(['vlad','alina'] as const).find(role=>diners.has(role)&&state.world.places[role]==='home');
    const wantBeg=!!diningOwner&&treatsRemaining(pet,state.clock.day)>0&&pet.energy>=28&&pet.bladder>=25;
    const begRoute=wantBeg&&(!previous||['wander','toy','beg'].includes(previous.kind))&&
      (previous?.kind!=='beg'||previous.until<=now)?ownerPetPoint(state,id,diningOwner!,diners.get(diningOwner!)):null;
    const invalidBeg=previous?.kind==='beg'&&(!wantBeg||!diners.has(previous.target===0?'vlad':'alina'));
    const invalidBowl=previous?.kind==='eat'&&(()=>{const target=previous.goal??petDestination(id,previous);return Math.hypot(target.x-station.goal.x,target.z-station.goal.z)>.035;})();
    const invalidTraining=previous?.training&&!dogTrainingOwnerReady(state,previous);
    const eventOwner:CharacterId=previous?.target===0?'vlad':'alina';
    const eventPoint=previous?.event==='watchCook'?context.cooks?.get(eventOwner):state.characters[eventOwner];
    const companionId:PetId=id==='simba'?'verdell':'simba';
    const companion=state.pets[companionId];
    const companionAvailable=!occupied.has(companionId)&&!petAway(state,companionId)&&!(companionId==='verdell'&&state.world.dogWalker);
    const invalidFriend=previous?.event==='visitFriend'&&(!companionAvailable||!previous.goal||Math.hypot(companion.position.x-previous.goal.x,companion.position.z-previous.goal.z)>2.1);
    const householdTarget=petHouseholdTarget(state,previous?.event,eventOwner,context.departing);
    const invalidHousehold=previous?.kind==='event'&&isHouseholdPetEvent(previous.event)&&(!householdTarget||!previous.goal||Math.hypot(previous.goal.x-householdTarget.x,previous.goal.z-householdTarget.z)>2.8);
    const invalidRoll=previous?.event==='yardRoll'&&(['rain','storm','snow'].includes(weatherAt(state.clock).kind)||!previous.goal||!pointIsClear(previous.goal,petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR).obstacles,HOME_FLOOR));
    const guestTarget=previous?.guestInterest?petGuestTarget(state,previous.guestInterest,now):undefined;
    const invalidGuest=isGuestPetEvent(previous?.event)&&(!guestTarget||!previous?.goal||Math.hypot(previous.goal.x-guestTarget.x,previous.goal.z-guestTarget.z)>3.4||pet.satiety<=40||pet.energy<=63||pet.bladder<=63);
    const invalidGuestCall=!!previous?.guestCaller&&previous.kind==='come'&&(pet.satiety<20||pet.energy<15||pet.bladder<18||!state.guestVisits?.items.some(v=>v.contact===previous.guestCaller&&v.phase==='visiting'&&(id==='simba'?v.catPet?.startAt===previous.startedAt&&v.catPet.status!=='cancelled'&&now<v.catPet.returnAt:v.dogCalledAt===previous.startedAt)&&now<v.endAt));
    const catYardActivity=id==='simba'&&previous?.goal&&isOutdoorHomePoint(previous.goal)?
      (previous.kind==='sleep'&&!previous.equipment?'sleep':previous.event==='catYardRoll'?'roll':previous.event==='catYardPlay'?'play':previous.event==='quietRest'?'rest':undefined):undefined;
    const invalidCatYard=!!catYardActivity&&(!catYardWeather(state,catYardActivity)||!catYardSpotClear(state,previous!.goal!,now,catYardActivity,catYardActivity==='roll'||catYardActivity==='play'));
    const invalidCatRoll=previous?.event==='catFloorRoll'&&(!previous.goal||!catFloorSpotClear(state,previous.goal,now,'roll',true,false));
    const invalidEvent=invalidCatRoll||invalidCatYard||invalidGuestCall||invalidGuest||invalidRoll||invalidHousehold||invalidFriend||previous?.kind==='event'&&eventTargetsOwner(previous.event)&&
      (state.world.places[eventOwner]!=='home'||!previous.goal||!eventPoint||
       previous.event==='invitePlay'&&(!context.availableOwners?.has(eventOwner)||state.characters[eventOwner].pose!=='idle')||
       Math.hypot(eventPoint.x-previous.goal.x,eventPoint.z-previous.goal.z)>2.4);
    const urgentInterrupt=previous && (previous.kind==='wander'?(pet.satiety<25&&state.petBowls[id]>0||pet.energy<30||pet.bladder<35):['come','fetch','perch','scratch','toy','train','event'].includes(previous.kind)&&(pet.satiety<20||pet.energy<15||pet.bladder<18));
    if (previous && previous.until > now && !invalidPerch && !invalidEquipment && !invalidToy && !invalidBeg && !invalidTraining && !invalidBowl && !invalidEvent && !begRoute && !urgentInterrupt &&
        !(previous.kind === 'eat' && state.petBowls[id] === 0)) continue;
    if(previous?.training){
      if(id==='verdell'&&!previous.training.awaitingArrival&&!invalidTraining&&!urgentInterrupt&&previous.until<=now&&previous.goal&&Math.hypot(pet.position.x-previous.goal.x,pet.position.z-previous.goal.z)<.08)finishTraining(pet,previous.training);
    }else if (previous?.kind === 'eat' && !invalidBowl && state.petBowls[id] > 0&&(!station.item||Math.hypot(pet.position.x-station.goal.x,pet.position.z-station.goal.z)<.08)) {
      // The bowl — not a packet in household storage — pays for each meal.
      state.petBowls[id]--;
      const food=petFoodProduct(pet.bowlFood);
      if(food){
        const preference=discoverFoodPreference(pet,food.id,random);
        pet.satiety=clamp(pet.satiety+food.satiety);
        pet.happiness=clamp(pet.happiness+food.happiness+[-5,0,3,7][preference]);
        if(food.lasting)pet.foodFullUntil=Math.floor(now)+food.lasting;
      }else{pet.satiety=clamp(pet.satiety+PET_EAT_SATIETY_GAIN);pet.happiness=clamp(pet.happiness+3);}
      if(!state.petBowls[id])delete pet.bowlFood;
    } else if (previous?.kind === 'toilet' && previous.until<=now && (id!=='verdell'||Math.hypot(pet.position.x-(previous.goal??PETS[id].toilet).x,pet.position.z-(previous.goal??PETS[id].toilet).z)<.08)) {
      pet.bladder = 100;
    } else if (previous?.kind === 'sleep' && !invalidEquipment && !invalidCatYard && previous.until<=now && (!previous.goal||Math.hypot(pet.position.x-previous.goal.x,pet.position.z-previous.goal.z)<.08)) {
      pet.energy = clamp(pet.energy + 33);
      if(previous.equipment&&previous.until<=now){const value=discoverFurniture(pet,previous.equipment.sku,random);pet.happiness=clamp(pet.happiness+[-2,0,2,5][value]);pet.energy=clamp(pet.energy+[-3,0,3,6][value]);const old=state.furnishing.placed.find(i=>i.id===pet.favoriteBedId);if(!old||value>=furniturePreference(pet,old.sku))pet.favoriteBedId=previous.equipment.id;}
    } else if (previous?.kind==='scratch' && !invalidEquipment && previous.until<=now) {
      const value=previous.equipment?discoverFurniture(pet,previous.equipment.sku,random):1;
      pet.happiness=clamp(pet.happiness+9+[-3,0,2,5][value]);
      pet.bond=clamp(pet.bond+2);
    } else if (previous?.kind==='come' && !previous.guestCaller && previous.until<=now && !urgentInterrupt && !pet.furnitureYield && (!previous.goal||arrivesAt(previous.route,previous.goal))) {
      pet.bond=clamp(pet.bond+3);
      pet.happiness=clamp(pet.happiness+2);
    } else if (previous?.kind==='fetch' && previous.until<=now && !urgentInterrupt && (!previous.goal||arrivesAt(previous.route,previous.goal))) {
      pet.bond=clamp(pet.bond+5);
      pet.happiness=clamp(pet.happiness+10);
      pet.energy=clamp(pet.energy-5);
    } else if(previous?.kind==='toy'&&!invalidToy&&!urgentInterrupt&&previous.until<=now&&(!previous.manualToy&&!previous.guestToy||!!previous.goal&&Math.hypot(pet.position.x-previous.goal.x,pet.position.z-previous.goal.z)<.08)){
      const toy=homeToysFor(id)[previous.target];
      if(toy&&'id' in toy){const preference=toyPreference(pet,toy.id,random);pet.happiness=clamp(pet.happiness+toy.joy+[-5,0,3,6][preference]);}
      else pet.happiness=clamp(pet.happiness+6);
      pet.energy=clamp(pet.energy-(previous.manualToy?4:3));if(previous.manualToy||previous.guestToy)pet.bond=clamp(pet.bond+3);
    } else if (previous?.kind==='perch' && !invalidPerch && previous.until<=now) {
      // Real completed resting on an installed sofa/bed restores a modest
      // amount of energy. An invalidated/sold cushion gives no reward.
      pet.energy=clamp(pet.energy+10);
      const key=previous.perch?housePreferenceKey(state.furnishing,previous.perch):undefined;
      const value=key?discoverFurniture(pet,key,random):1;pet.happiness=clamp(pet.happiness+2+[-2,0,2,5][value]);
      if(key)pet.energy=clamp(pet.energy+[-2,0,2,5][value]);
    }else if(previous?.kind==='event'&&!invalidEvent&&!urgentInterrupt&&previous.until<=now&&previous.goal&&Math.hypot(pet.position.x-previous.goal.x,pet.position.z-previous.goal.z)<.08){
      if(previous.event!=='wakeUp'&&!isGuestPetEvent(previous.event))pet.happiness=clamp(pet.happiness+3);if(previous.event==='quietRest')pet.energy=clamp(pet.energy+5);if(previous.event==='catYardPlay')pet.energy=clamp(pet.energy-3);if(previous.event==='welcome'||previous.event==='blink')pet.bond=clamp(pet.bond+2);
    }
    if(id==='simba'&&previous?.kind==='perch'&&!invalidPerch&&previous.perch){
      pet.furnitureYield={perch:previous.perch,clearAt:now+2,cooldownUntil:now+14};
    }
    if(!occupied.has(id)&&!petAway(state,id))dispenseFeeder(state,id);
    let kind: PetRoutine['kind'] = 'wander';
    if (pet.satiety <= PET_AUTO_EAT_BELOW && state.petBowls[id] > 0) kind = 'eat';
    else if (pet.bladder <= 63) kind = 'toilet';
    else if (pet.energy <= 63) kind = 'sleep';
    let target = kind === 'wander' ? preferredPetWanderTarget(id,now,random)
      : Math.floor(random() * PET_ROAM.length);
    if (previous?.kind === 'wander' && previous.target === target) target = (target + 1) % PET_ROAM.length;
    let chosenPerch:CatPerch|undefined;
    let chosenRoute:PetRoutine['route']|undefined;
    let chosenGoal:FloorPoint|undefined;
    let chosenEquipment:PetEquipmentRef|undefined;
    let chosenEvent:PetEvent|undefined;
    let chosenGuest:PetRoutine['guestInterest'];
    // Real outdoor toilet: pick a grass edge, wait for arrival and the pose.
    if(kind==='toilet'&&id==='verdell'){
      const g=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      const spots=[{x:4.7,z:9.8},{x:-4.3,z:10.25},{x:2.9,z:9.9},{x:-3.5,z:9.8},{x:4.7,z:7.8}];
      const start=Math.floor(random()*spots.length);
      for(let i=0;i<spots.length;i++){
        const goal=spots[(i+start)%spots.length];
        if(!pointIsClear(goal,g.obstacles,g.floor)||Math.hypot(goal.x-companion.position.x,goal.z-companion.position.z)<1||
          (['vlad','alina'] as const).some(r=>state.world.places[r]==='home'&&Math.hypot(goal.x-state.characters[r].x,goal.z-state.characters[r].z)<1))continue;
        const route=planPetRoute(pet.position,goal,g);
        if(route&&arrivesAt(route,goal)&&route.path.length<=60){chosenRoute=route;chosenGoal=goal;break;}
      }
      if(!chosenRoute){delete pet.routine;continue;}
    }
    if(kind==='sleep'&&id==='simba'&&context.availableOwners&&!invalidCatYard&&isOutdoorHomePoint(pet.position)&&pet.energy>=22&&pet.satiety>=40&&pet.bladder>=65&&random()<.65){
      const site=chooseCatYard(state,now,'sleep',random);
      if(site){chosenRoute=site.route;chosenGoal=site.goal;}
    }
    if(kind==='sleep'&&id==='simba'&&!chosenRoute&&pet.energy>=22&&previous?.kind!=='perch'){
      const houses=catPerchCandidates(state.furnishing).filter(site=>site.entry==='inside'||site.entry==='jump');
      if(houses.length){
        const entry=random()<.70?'jump':'inside',prefer=random()<.7&&houses.some(site=>{const key=housePreferenceKey(state.furnishing,site);return key&&pet.furniturePreferences?.[key]!==undefined;});
        const picked=safeCatPerch(state,pet.position,false,Math.floor(random()*houses.length),
          site=>!site.entry||!prefer&&site.entry!==entry||Boolean(blocked?.(site)),prefer);
        if(picked){chosenPerch=picked.site;chosenRoute=picked.route;kind='perch';target=0;}
      }
    }
    if(kind==='sleep'&&id==='verdell'&&previous?.kind!=='bedTogether'&&pet.satiety>=40&&pet.bladder>=35){
      const sleeper=(['alina','vlad'] as const).find(r=>state.world.places[r]==='home'&&state.characters[r].pose==='sleep');
      const chosen=(sleeper||random()<.45)&&chooseDogBed(state,sleeper??'alina');
      if(chosen){
        const {site,route}=chosen,stairs=state.furnishing.placed.find(i=>i.id===site.stairs)!;
        const travel=Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.verdell);
        pet.routine={kind:'bedTogether',target:0,startedAt:now,until:now+travel+90,route,goal:site.approach,equipment:petEquipmentRef(stairs),dogBed:{bed:site.bed,joined:dogBedSleeping(state,site.bed)}};
        continue;
      }
    }
    if(kind==='sleep'&&!chosenRoute){
      const bed=findPetBed(state,id,petBeds(state.furnishing,id).length>1&&random()<.30);
      if(bed){chosenRoute=bed.route;chosenGoal=bed.goal;chosenEquipment=bed.equipment;}
      else if(context.availableOwners){
        const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
        const other=companion.routine?.goal??companion.position;
        const spots=[PETS[id].home,...[0,2,3,4,15,16,17,18,19,20].map(i=>PET_ROAM[i])];
        const start=random()<.45?0:1+Math.floor(random()*(spots.length-1));
        for(let i=0;i<spots.length;i++){
          const goal=spots[(start+i)%spots.length];
          if(Math.hypot(goal.x-other.x,goal.z-other.z)<.85||Math.abs(goal.z-HOUSE_ENTRY.z)<1.15&&Math.abs(goal.x-HOUSE_ENTRY.x)<HOUSE_ENTRY.width/2+.5||!pointIsClear(goal,nav.obstacles,nav.floor))continue;
          if((['vlad','alina'] as const).some(role=>state.world.places[role]==='home'&&Math.hypot(goal.x-state.characters[role].x,goal.z-state.characters[role].z)<.85))continue;
          const route=planPetRoute(pet.position,goal,nav);
          if(route&&arrivesAt(route,goal)&&routeLength(route)<18&&route.path.length<=60){chosenRoute=route;chosenGoal=goal;break;}
        }
      }
    }
    // Wake-up is a short optional real pause, never credited as additional sleep.
    if(kind==='wander'&&context.availableOwners&&previous?.kind==='sleep'&&!invalidEquipment&&!invalidCatYard&&previous.until<=now&&
      Math.hypot(pet.position.x-(previous.goal??PETS[id].home).x,pet.position.z-(previous.goal??PETS[id].home).z)<.08&&
      pet.energy>=65&&pet.satiety>=55&&pet.bladder>=70&&random()<.80){
      chosenGoal={...pet.position};chosenRoute={from:chosenGoal,path:[]};target=0;chosenEvent='wakeUp';kind='event';
    }
    if(begRoute&&diningOwner&&pet.bladder>=25&&pet.energy>=28&&!(pet.satiety<=PET_AUTO_EAT_BELOW&&state.petBowls[id]>0)){
      kind='beg';target=diningOwner==='vlad'?0:1;chosenRoute=begRoute.route;chosenGoal=begRoute.point;
    }
    // A settled cat may choose a second real resting surface. The client
    // descends to the floor before following the new route; never leap blindly.
    if(kind==='wander'&&id==='simba'&&context.availableOwners&&previous?.kind==='perch'&&!invalidPerch&&previous.perch&&previous.until<=now&&
      pet.energy>=70&&pet.satiety>=55&&pet.bladder>=72&&random()<.30){
      const prior=previous.perch;
      const picked=safeCatPerch(state,pet.position,true,0,site=>site.key===prior.key||
        Math.hypot(site.approach.x-prior.approach.x,site.approach.z-prior.approach.z)<.65||Boolean(blocked?.(site)));
      if(picked&&routeLength(picked.route)<12&&picked.route.path.length<=60){
        chosenPerch=picked.site;chosenRoute=picked.route;kind='perch';target=0;
      }
    }
    // A real return from outside takes priority over optional play, not needs.
    if(kind==='wander'&&previous?.kind!=='event'&&pet.satiety>=45&&pet.energy>=65&&pet.bladder>=70){
      const owner=(['vlad','alina'] as const).find(role=>{
        const at=context.returns?.get(role);
        return at!==undefined&&now-at<=75&&at>(pet.lastEventAt??-1)&&
          context.availableOwners?.has(role)&&state.world.places[role]==='home'&&state.characters[role].pose==='idle'&&
          pet.bond>=30&&Math.hypot(state.characters[role].x-pet.position.x,state.characters[role].z-pet.position.z)<12;
      });
      if(owner){
        const near=ownerPetPoint(state,id,owner);
        const other=state.pets[id==='simba'?'verdell':'simba'];
        const reserved=other.routine?.goal??other.position;
        if(near&&routeLength(near.route)<18&&near.route.path.length<=60&&Math.hypot(near.point.x-reserved.x,near.point.z-reserved.z)>.75){
          chosenGoal=near.point;chosenRoute=near.route;target=owner==='vlad'?0:1;
          chosenEvent=id==='verdell'?'welcome':'blink';kind='event';pet.lastEventAt=Math.floor(now);
        }
      }
    }
    // Real seated guests only. Never interrupt needs, owner tasks, or the
    // existing mother's reserved grooming/bath/call interactions.
    if(kind==='wander'&&context.availableOwners&&previous?.kind!=='event'&&
       now-(pet.lastEventAt??-180)>=90&&pet.energy>=65&&pet.satiety>=55&&pet.bladder>=70&&state.guestVisits?.items.length){
      const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      const otherGoal=companion.routine?.goal??companion.position;
      const people=(['vlad','alina'] as const).filter(r=>state.world.places[r]==='home').map(r=>state.characters[r]);
      for(const v of state.guestVisits.items){
        const ref={contact:v.contact,arrival:v.firstArrival??v.arriveAt},point=petGuestTarget(state,ref,now);
        if(!point||Math.hypot(pet.position.x-point.x,pet.position.z-point.z)>10)continue;
        const event=guestPetStyle(id,v.contact),radius=id==='verdell'?(event==='guestGreet'?1.05:1.75):(event==='guestGreet'?1.55:2.35);
        if(random()> (id==='verdell'?.65:.42))continue;
        for(const offset of [0,.65,-.65,1.3,-1.3,Math.PI]){
          const a=point.yaw+offset,goal={x:point.x+Math.sin(a)*radius,z:point.z+Math.cos(a)*radius};
          if(!pointIsClear(goal,nav.obstacles,nav.floor)||Math.hypot(goal.x-otherGoal.x,goal.z-otherGoal.z)<.85||people.some(p=>Math.hypot(goal.x-p.x,goal.z-p.z)<.85)||state.guestVisits.items.some(g=>g!==v&&(()=>{const q=petGuestTarget(state,{contact:g.contact,arrival:g.firstArrival??g.arriveAt},now);return !!q&&Math.hypot(q.x-goal.x,q.z-goal.z)<.9;})())||Math.abs(goal.z-HOUSE_ENTRY.z)<1.15&&Math.abs(goal.x-HOUSE_ENTRY.x)<HOUSE_ENTRY.width/2+.5)continue;
          const route=planPetRoute(pet.position,goal,nav);
          if(!route||!arrivesAt(route,goal)||route.path.length>60||routeLength(route)>10||now+Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id])+12>=point.endAt)continue;
          chosenGoal=goal;chosenRoute=route;chosenGuest=ref;chosenEvent=event;kind='event';target=0;pet.lastEventAt=Math.floor(now);break;
        }
        if(chosenGuest)break;
      }
    }
    // Real contextual events: a cat can watch an active cook, and a dog can
    // invite a free owner to play. No needs or manually reserved actions are interrupted.
    if(kind==='wander'&&previous?.kind!=='event'&&now-(pet.lastEventAt??-180)>=180&&pet.satiety>=55&&pet.energy>=65&&pet.bladder>=70){
      const owner=(['vlad','alina'] as const).find(role=>{
        if(state.world.places[role]!=='home')return false;
        const point=id==='simba'?context.cooks?.get(role):context.availableOwners?.has(role)&&state.characters[role].pose==='idle'&&pet.bond>=35&&pet.happiness<=85?state.characters[role]:undefined;
        return !!point&&Math.hypot(point.x-pet.position.x,point.z-pet.position.z)<(id==='simba'?7:5);
      });
      if(owner&&random()<.45){
        const point=id==='simba'?context.cooks!.get(owner)!:state.characters[owner];
        const near=ownerPetPoint(state,id,owner,point);
        if(near&&routeLength(near.route)<(id==='simba'?8.5:7)){
          const other=state.pets[id==='simba'?'verdell':'simba'];
          const reserved=other.routine?.goal??other.position;
          if(Math.hypot(near.point.x-reserved.x,near.point.z-reserved.z)>.65){
            chosenGoal=near.point;chosenRoute=near.route;target=owner==='vlad'?0:1;
            chosenEvent=id==='simba'?'watchCook':'invitePlay';kind='event';pet.lastEventAt=Math.floor(now);
          }
        }
      }
    }
    // Investigate actual deliveries, carried shopping bags and a walk to the exit.
    // Wait beside the traffic lane rather than blocking the door or following through it.
    if(kind==='wander'&&context.availableOwners&&previous?.kind!=='event'&&now-(pet.lastEventAt??-180)>=150&&pet.satiety>=55&&pet.energy>=65&&pet.bladder>=70){
      const events:PetEvent[]=id==='verdell'?['seeOff','bagLook','parcelLook']:['parcelLook','bagLook'];
      const options=events.flatMap(event=>(event==='parcelLook'?['vlad'] as const:['vlad','alina'] as const).flatMap(role=>{
        const point=petHouseholdTarget(state,event,role,context.departing);
        return point&&Math.hypot(point.x-pet.position.x,point.z-pet.position.z)<7? [{event,role,point}]:[];
      }));
      if(options.length&&random()<.60){
        const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
        const people=(['vlad','alina'] as const).filter(role=>state.world.places[role]==='home').map(role=>state.characters[role]);
        const reserved=companion.routine?.goal??companion.position;
        for(const {event,role,point} of options){
          const radius=event==='seeOff'?1.8:1.15;
          for(const [dx,dz] of [[1,0],[-1,0],[.8,-.8],[-.8,-.8],[0,-1],[0,1]]){
            const goal={x:point.x+dx*radius,z:point.z+dz*radius};
            if(Math.abs(goal.z-HOUSE_ENTRY.z)<1.15&&Math.abs(goal.x-HOUSE_ENTRY.x)<HOUSE_ENTRY.width/2+.5||!pointIsClear(goal,nav.obstacles,nav.floor)||Math.hypot(goal.x-reserved.x,goal.z-reserved.z)<.85||people.some(p=>Math.hypot(goal.x-p.x,goal.z-p.z)<.85))continue;
            const route=planPetRoute(pet.position,goal,nav);
            if(!route||!arrivesAt(route,goal)||routeLength(route)>9||route.path.length>60)continue;
            chosenGoal=goal;chosenRoute=route;target=role==='vlad'?0:1;chosenEvent=event;kind='event';pet.lastEventAt=Math.floor(now);break;
          }
          if(kind==='event')break;
        }
      }
    }
    // Real partner proximity: one pet approaches a settled companion, without
    // changing the companion's route, sleeping pose, or manually assigned task.
    if(kind==='wander'&&context.availableOwners&&previous?.kind!=='event'&&now-(pet.lastEventAt??0)>=120&&pet.satiety>=55&&pet.energy>=68&&pet.bladder>=72&&companionAvailable&&
      (companion.routine?.kind==='sleep'||companion.routine?.kind==='wander')&&companion.routine.until>now+5&&
      Math.hypot(companion.position.x-(companion.routine.route.path.at(-1)??companion.routine.route.from).x,companion.position.z-(companion.routine.route.path.at(-1)??companion.routine.route.from).z)<.10&&
      Math.hypot(companion.position.x-pet.position.x,companion.position.z-pet.position.z)<4&&random()<.28){
      const near=ownerPetPoint(state,id,'vlad',companion.position);
      if(near&&routeLength(near.route)<4&&near.route.path.length<=60&&segmentIsClear(near.point,companion.position,near.geometry.obstacles,near.geometry.floor)){
        chosenGoal=near.point;chosenRoute=near.route;target=0;chosenEvent='visitFriend';kind='event';pet.lastEventAt=Math.floor(now);
      }
    }
    // Outdoor feline leisure is a real routed activity, not a decorative idle.
    if(kind==='wander'&&id==='simba'&&context.availableOwners&&previous?.kind==='wander'&&previous.until<=now&&
      isOutdoorHomePoint(pet.position)&&pet.satiety>=55&&pet.energy>=64&&pet.bladder>=72&&now-(pet.lastEventAt??-180)>=90){
      const draw=random();
      const activity=pet.energy<=78?(draw<.45?'rest':undefined):draw<.30?'roll':draw<.60?'play':undefined;
      const site=activity?chooseCatYard(state,now,activity,random):undefined;
      if(site&&activity){chosenGoal=site.goal;chosenRoute=site.route;target=0;kind='event';
        chosenEvent=activity==='rest'?'quietRest':activity==='roll'?'catYardRoll':'catYardPlay';pet.lastEventAt=Math.floor(now);}
    }
    if(kind==='wander'&&id==='simba'&&context.availableOwners&&previous?.kind==='wander'&&previous.until<=now&&
      !isOutdoorHomePoint(pet.position)&&pet.energy>=78&&pet.satiety>=55&&pet.bladder>=72&&now-(pet.lastEventAt??-180)>=90){
      const draw=random();
      if(draw>=.60&&draw<.78&&catFloorSpotClear(state,pet.position,now,'roll',true,false)){
        chosenGoal={...pet.position};chosenRoute={from:chosenGoal,path:[]};target=0;kind='event';chosenEvent='catFloorRoll';pet.lastEventAt=Math.floor(now);
      }
    }
    // A real pause at a completed exploration point, not just another walk.
    if(kind==='wander'&&context.availableOwners&&previous?.kind==='wander'&&previous.until<=now&&previous.target>=15&&previous.goal&&
      Math.hypot(previous.goal.x-pet.position.x,previous.goal.z-pet.position.z)<.08&&
      now-(pet.lastEventAt??0)>=120&&pet.satiety>=55&&pet.energy>=65&&pet.bladder>=70&&
      (id==='verdell'?isOutdoorHomePoint(pet.position):!isOutdoorHomePoint(pet.position))&&random()<.40){
      const g=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      if(pointIsClear(pet.position,g.obstacles,g.floor)){
        chosenGoal={...pet.position};chosenRoute={from:chosenGoal,path:[]};target=0;
        chosenEvent=id==='verdell'?'yardSniff':'houseSurvey';kind='event';pet.lastEventAt=Math.floor(now);
      }
    }
    // A spontaneous roll on a clear patch of grass, no bought toy required.
    if(kind==='wander'&&id==='verdell'&&context.availableOwners&&previous?.event!=='yardRoll'&&
      pet.energy>=68&&pet.satiety>=50&&pet.bladder>=70&&now-(pet.lastEventAt??-90)>=55&&
      !['rain','storm','snow'].includes(weatherAt(state.clock).kind)&&random()<.42){
      const g=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      const spots=[{x:-3.6,z:8.8},{x:-1.5,z:9.3},{x:2.7,z:8.3},{x:4.3,z:9.2}].sort((a,b)=>Math.hypot(a.x-pet.position.x,a.z-pet.position.z)-Math.hypot(b.x-pet.position.x,b.z-pet.position.z));
      for(const goal of spots){
        if(![goal,...[[-.55,0],[.55,0],[0,-.55],[0,.55]].map(([x,z])=>({x:goal.x+x,z:goal.z+z}))].every(p=>pointIsClear(p,g.obstacles,g.floor)))continue;
        if(Math.hypot(goal.x-companion.position.x,goal.z-companion.position.z)<1.25||(['vlad','alina'] as const).some(r=>state.world.places[r]==='home'&&Math.hypot(goal.x-state.characters[r].x,goal.z-state.characters[r].z)<1.25))continue;
        const route=planPetRoute(pet.position,goal,g);
        if(route&&arrivesAt(route,goal)&&routeLength(route)<18&&route.path.length<=60){kind='event';chosenEvent='yardRoll';chosenRoute=route;chosenGoal=goal;target=0;pet.lastEventAt=Math.floor(now);break;}
      }
    }
    // Optional short rest in an actual clear spot, independent of purchased beds.
    if(kind==='wander'&&context.availableOwners&&previous?.kind==='wander'&&previous.until<=now&&pet.energy>=64&&pet.energy<=78&&pet.satiety>=55&&pet.bladder>=72&&now-(pet.lastEventAt??0)>=120&&random()<.24){
      const g=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      if(!isOutdoorHomePoint(pet.position)&&pointIsClear(pet.position,g.obstacles,g.floor)&&Math.hypot(pet.position.x-companion.position.x,pet.position.z-companion.position.z)>.85){
        chosenGoal={...pet.position};chosenRoute={from:chosenGoal,path:[]};target=0;chosenEvent='quietRest';kind='event';pet.lastEventAt=Math.floor(now);
      }
    }
    // Occasional voluntary scratching is only a real action if there is
    // an installed and reachable scratcher; no virtual scratchers.
    if(id==='simba'&&kind==='wander'&&previous?.kind!=='scratch'&&
      pet.energy>=45&&pet.satiety>=45&&pet.bladder>=55&&random()<.16){
      const post=findScratcher(state,petScratchers(state.furnishing).length>1&&random()<.30);
      if(post){kind='scratch';target=0;chosenRoute=post.route;
        chosenGoal=post.goal;chosenEquipment=post.equipment;}
    }
    // Purchased cat toys compete with furniture play, but never basic needs.
    if(id==='simba'&&kind==='wander'&&previous?.kind!=='toy'&&pet.ownedToys?.length&&pet.energy>=65&&pet.satiety>=45&&pet.bladder>=64&&random()<.55){
      const toys=homeToysFor(id),geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      const start=Math.floor(random()*toys.length);
      const indices=toys.map((_,i)=>(start+i)%toys.length);
      if(random()<.64)indices.sort((a,b)=>(pet.toyPreferences?.[(toys[b] as import('../src/shared/petToys').ToyProduct).id]??2)-(pet.toyPreferences?.[(toys[a] as import('../src/shared/petToys').ToyProduct).id]??2));
      for(const index of indices){const toy=toys[index],goal=homeToyApproach(id,index);if(!('id' in toy)||toy.manual||!toyOwned(pet,toy.id)||!pointIsClear(toy,geometry.obstacles,geometry.floor)||!pointIsClear(goal,geometry.obstacles,geometry.floor))continue;const route=planPetRoute(pet.position,goal,geometry);if(route&&arrivesAt(route,goal)&&route.path.length<=60){kind='toy';target=index;chosenRoute=route;chosenGoal=goal;break;}}
    }
    // Real, server-owned little feline excursions. Never during hunger,
    // fatigue, toilet trips, play, or immediately after another perching.
    if(id==='simba' && kind==='wander' && previous?.kind!=='perch' &&
      pet.energy>=66 && pet.satiety>=50 && pet.bladder>=66 && random()<.42){
      const sites=catPerchCandidates(state.furnishing);
      const first=sites.length?Math.floor(random()*sites.length):0;
      const picked=safeCatPerch(state,pet.position,false,first,blocked,random()<.65);
      if(picked){
        chosenPerch=picked.site;
        chosenRoute=picked.route;
        kind='perch';
        target=0;
      }
    }
    // Play independently with the real household toys, indoors and on the lawn.
    if(id==='verdell'&&kind==='wander'&&previous?.kind!=='toy'&&pet.energy>=45&&pet.satiety>=45&&pet.bladder>=64&&random()<.45){
      const geometry=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      const toys=homeToysFor(id).map((toy,index)=>({toy,index})).filter(({toy})=>!('id' in toy)||toyOwned(pet,toy.id));
      const start=Math.floor(random()*toys.length)%toys.length;
      const choices=toys.map((_,i)=>toys[(start+i)%toys.length]);
      if(pet.ownedToys?.length&&random()<.68)choices.sort((a,b)=>('id' in b.toy?(pet.toyPreferences?.[b.toy.id]??2):1)-('id' in a.toy?(pet.toyPreferences?.[a.toy.id]??2):1));
      for(const {index,toy} of choices){
        const goal=homeToyApproach(id,index);
        if(!pointIsClear(toy,geometry.obstacles,geometry.floor)||!pointIsClear(goal,geometry.obstacles,geometry.floor))continue;
        const route=planPetRoute(pet.position,goal,geometry);
        if(route&&arrivesAt(route,goal)&&route.path.length<=60){
          kind='toy';target=index;chosenRoute=route;chosenGoal=goal;break;
        }
      }
    }
    // Rare shared events, only between ordinary activities and never instead of needs.
    if(kind==='wander'&&previous?.kind==='wander'&&now>=600&&now-(pet.lastEventAt??0)>=180&&pet.satiety>=55&&pet.energy>=65&&pet.bladder>=70&&random()<.12){
      const owner=(['vlad','alina'] as const).find(role=>state.world.places[role]==='home'&&state.characters[role].pose==='idle'&&Math.hypot(state.characters[role].x-pet.position.x,state.characters[role].z-pet.position.z)<4);
      const near=owner&&pet.bond>=45&&random()<.60?ownerPetPoint(state,id,owner):null;
      if(near&&routeLength(near.route)<6){chosenGoal=near.point;chosenRoute=near.route;target=owner==='vlad'?0:1;chosenEvent=id==='verdell'?'welcome':'blink';}
      else{const g=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);if(pointIsClear(pet.position,g.obstacles,g.floor)){chosenGoal={...pet.position};chosenRoute={from:chosenGoal,path:[]};target=0;chosenEvent=id==='verdell'?'sniff':'groom';}}
      if(chosenEvent){kind='event';pet.lastEventAt=Math.floor(now);}
    }
    // Two pets must not reserve the exact same roaming destination.
    // Keep real feeding/sleep/toilet destinations unchanged.
    const otherId = id === 'verdell' ? 'simba' : 'verdell';
    const other = state.pets[otherId].routine;
    if(kind==='wander'){
      const visitors=(state.guestVisits?.items??[]).map(v=>guestVisualPose(v,now)).filter(p=>p!==null);
      const guestClear=(r:WalkRoute)=>!visitors.some(p=>{const end=r.path.at(-1)??r.from;return Math.hypot(end.x-p.x,end.z-p.z)<1.15;});
      const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
      const familyFull=(['vlad','alina'] as const).some(role=>state.autonomy[role]==='full'&&state.world.places[role]==='home');
      const weather=familyFull?weatherAt(state.clock):undefined;
      const shelter=!!weather&&['rain','storm','snow'].includes(weather.kind);
      const outdoor=!shelter&&isOutdoorHomePoint(PET_ROAM[target]);
      const candidates=PET_ROAM.map((_,i)=>(target+i)%PET_ROAM.length).sort((a,b)=>Number(isOutdoorHomePoint(PET_ROAM[b])===outdoor)-Number(isOutdoorHomePoint(PET_ROAM[a])===outdoor));
      for(const i of candidates){
        const goal=PET_ROAM[i];if(shelter&&isOutdoorHomePoint(goal))continue;
        if((previous?.kind==='wander'&&previous.target===i)||(other?.kind==='wander'&&other.target===i)||Math.hypot(goal.x-pet.position.x,goal.z-pet.position.z)<.65||!pointIsClear(goal,nav.obstacles,nav.floor)||Math.hypot(goal.x-(other?.goal??state.pets[otherId].position).x,goal.z-(other?.goal??state.pets[otherId].position).z)<.7)continue;
        const route=planPetRoute(pet.position,goal,nav);
        if(route&&arrivesAt(route,goal)&&route.path.length<=60&&guestClear(route)){target=i;chosenRoute=route;chosenGoal=goal;break;}
      }
      // Walk a small circuit through nearby safe points instead of repeating
      // the same A-to-B trip. Only one bounded extra route planning pass.
      if(chosenRoute&&pet.energy>=70&&pet.satiety>=55&&pet.bladder>=72&&random()<.45){
        const extended=extendPetWander(id,chosenRoute,target,nav,other?.goal??state.pets[otherId].position,previous?.kind==='wander'?previous.target:undefined,shelter,random,guestClear);
        chosenRoute=extended.route;target=extended.target;chosenGoal=extended.goal;
      }
    }
    const duration = kind === 'perch' ? 24 + Math.floor(random()*8)
      : kind === 'sleep' ? 16 : kind === 'scratch'?10 : kind==='toy'?(18+Math.floor(random()*8)):kind==='beg'?16:kind==='event'?(chosenEvent==='quietRest'?28:chosenEvent==='yardRoll'||chosenEvent==='catYardRoll'||chosenEvent==='catFloorRoll'?14:chosenEvent==='catYardPlay'?20:chosenEvent==='wakeUp'?7:chosenEvent==='yardSniff'||chosenEvent==='houseSurvey'?18:12):kind === 'wander' ? 8 + Math.floor(random() * 5) : 10;
    if(kind==='eat')chosenGoal=station.goal;
    const route = chosenRoute ?? (kind==='wander'?null:planPetRoute(pet.position, petDestination(id, { kind, target,goal:chosenGoal }),
      petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed), HOME_FLOOR)));
    const travel=route&& (chosenEquipment||chosenPerch||kind==='wander'||kind==='sleep'&&!!chosenGoal||kind==='toy'||kind==='beg'||kind==='event'||kind==='toilet'&&id==='verdell'||kind==='eat'&&!!station.item)
      ? Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]) : 0;
    pet.routine = route&&(kind!=='eat'||arrivesAt(route,station.goal)) ? { kind, target, startedAt: now, until: now + duration+travel, route,
      ...(chosenEvent?{event:chosenEvent}:{}),
      ...(chosenGuest?{guestInterest:chosenGuest}:{}),
      ...(chosenPerch?{perch:chosenPerch}:{}),
      ...(chosenGoal?{goal:chosenGoal}:{}),
      ...(chosenEquipment?{equipment:chosenEquipment}:{}) } : undefined;
  }

}
/** Calling the cat does not force contact or interrupt other activities. */
export function applyGuestCatCall(source:GameState,role:CharacterId,contact:unknown,busy=false):PetResult{
 const at=Math.floor(gameMinutes(source.clock)),v=guestVisits(source).items.find(g=>g.contact===contact);
 if(!v||source.world.places[role]!=='home'||busy||petAway(source,'simba')||!guestCatCallReady(source,v.contact,at))return {ok:false,reason:'Симба сейчас не расположен к общению'};
 const next=structuredClone(source),cat=next.pets.simba,ref={contact:v.contact,arrival:v.firstArrival??v.arriveAt},point=petGuestTarget(next,ref,at)!;
 pausePetRoutine(next,'simba',at);
 const nav=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR);
 const dog=next.pets.verdell,other=dog.routine?.goal??dog.position,people=(['vlad','alina'] as const).filter(r=>next.world.places[r]==='home').map(r=>next.characters[r]);
 const event=guestPetStyle('simba',v.contact),radius=event==='guestGreet'?1.55:2.35;
 for(const offset of [0,.65,-.65,1.3,-1.3,Math.PI]){
  const a=point.yaw+offset,goal={x:point.x+Math.sin(a)*radius,z:point.z+Math.cos(a)*radius};
  if(!pointIsClear(goal,nav.obstacles,nav.floor)||Math.hypot(goal.x-other.x,goal.z-other.z)<.85||people.some(p=>Math.hypot(goal.x-p.x,goal.z-p.z)<.85)||Math.abs(goal.z-HOUSE_ENTRY.z)<1.15&&Math.abs(goal.x-HOUSE_ENTRY.x)<HOUSE_ENTRY.width/2+.5||guestVisits(next).items.some(g=>g.contact!==v.contact&&(()=>{const q=petGuestTarget(next,{contact:g.contact,arrival:g.firstArrival??g.arriveAt},at);return !!q&&Math.hypot(q.x-goal.x,q.z-goal.z)<.9;})()))continue;
  const route=planPetRoute(cat.position,goal,nav);if(!route||!arrivesAt(route,goal)||route.path.length>60||routeLength(route)>10)continue;
  const until=at+Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.simba)+12;if(until>=point.endAt)continue;
  cat.routine={kind:'event',target:0,startedAt:at,until,goal,route,event,guestInterest:ref};cat.lastEventAt=at;next.revision++;
  return {ok:true,state:next,message:event==='guestGreet'?'Симба решил подойти к гостю':'Симба решил понаблюдать за гостем издалека'};
 }
 return {ok:false,reason:'Симба пока остаётся на своём месте'};
}

export function applyGuestCatPet(source:GameState,role:CharacterId,contact:unknown,busy=false):PetResult{
 const at=Math.floor(gameMinutes(source.clock)),v=guestVisits(source).items.find(g=>g.contact===contact);
 if(!v||busy||petAway(source,'simba')||source.world.places[role]!=='home'||!guestCatPetReady(source,v.contact,at))return {ok:false,reason:'Симба пока не хочет, чтобы его гладили'};
 const next=structuredClone(source),visit=guestVisits(next).items.find(g=>g.contact===v.contact)!,cat=next.pets.simba;
 pausePetRoutine(next,'simba',at);const meet=planGuestDogMeet(next,visit,at);if(!meet)return {ok:false,reason:'Нет свободного места'};
 const person=meet.route.path.at(-1)!,goal={x:person.x,z:person.z+.60},nav=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR),dog=next.pets.verdell;
 if(!pointIsClear(goal,nav.obstacles,nav.floor)||Math.hypot(goal.x-(dog.routine?.goal??dog.position).x,goal.z-(dog.routine?.goal??dog.position).z)<.85||(['vlad','alina'] as const).some(r=>next.world.places[r]==='home'&&Math.hypot(goal.x-next.characters[r].x,goal.z-next.characters[r].z)<.85))return {ok:false,reason:'Место занято'};
 const route=planPetRoute(cat.position,goal,nav);if(!route||!arrivesAt(route,goal)||route.path.length>60||routeLength(route)>10)return {ok:false,reason:'Нет безопасного пути'};
 const petAt=Math.max(meet.arriveAt,at+Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.simba))+1,returnAt=petAt+7,endAt=returnAt+guestDogMeetReturnDuration(meet);
 if(endAt>=visit.endAt)return {ok:false,reason:'Гость скоро уходит'};
 visit.catPetted=true;visit.catPet={...meet,dogPoint:goal,petAt,returnAt,endAt,status:'pending'};
 cat.routine={kind:'come',target:0,startedAt:at,until:returnAt,goal,route,guestCaller:visit.contact};next.revision++;
 return {ok:true,state:next,message:'Гость подходит погладить Симбу'};
}
export function advanceGuestCatPet(s:GameState,now:number,occupied:ReadonlySet<PetId>){
 for(const v of guestVisits(s).items){const m=v.catPet;if(!m||m.status!=='pending')continue;
 const cat=s.pets.simba,r=cat.routine;
 if(v.phase!=='visiting'||occupied.has('simba')||petAway(s,'simba')||r?.guestCaller!==v.contact||r.startedAt!==m.startAt||cat.satiety<40||cat.energy<50||cat.bladder<55||now>=m.returnAt){m.status='cancelled';if(r?.guestCaller===v.contact&&r.startedAt===m.startAt)pausePetRoutine(s,'simba',now);continue;}
 if(now<m.petAt+5)continue;
 if(Math.hypot(cat.position.x-m.dogPoint.x,cat.position.z-m.dogPoint.z)>.10){m.status='cancelled';continue;}
 cat.happiness=clamp(cat.happiness+7);cat.bond=clamp(cat.bond+4);m.status='done';
 }
}

export function applyGuestPetPlay(source:GameState,role:CharacterId,contact:unknown,id:unknown,busy=false):PetResult{
 if(id!=='simba'&&id!=='verdell')return {ok:false,reason:'Неизвестный питомец'};
 const at=Math.floor(gameMinutes(source.clock)),v=guestVisits(source).items.find(g=>g.contact===contact);
 if(!v||busy||petAway(source,id)||source.world.places[role]!=='home'||id==='verdell'&&source.world.dogWalker)return {ok:false,reason:'Питомец или гость сейчас занят'};
 const choices=guestToyChoices(source,v.contact,id,at);if(!choices.length)return {ok:false,reason:'Рядом нет доступной игрушки или питомец не хочет играть'};
 const next=structuredClone(source),visit=guestVisits(next).items.find(g=>g.contact===contact)!,pet=next.pets[id],other=next.pets[id==='simba'?'verdell':'simba'];
 pausePetRoutine(next,id,at);
 const nav=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR);
 for(const {toy,index,goal} of choices){
  if(Math.hypot(goal.x-(other.routine?.goal??other.position).x,goal.z-(other.routine?.goal??other.position).z)<.85||(['vlad','alina'] as const).some(r=>next.world.places[r]==='home'&&Math.hypot(goal.x-next.characters[r].x,goal.z-next.characters[r].z)<.85)||(next.guestVisits?.items??[]).some(g=>{const p=guestVisualPose(g,at);return !!p&&Math.hypot(goal.x-p.x,goal.z-p.z)<.90;}))continue;
  const route=planPetRoute(pet.position,goal,nav);if(!route||!arrivesAt(route,goal)||route.path.length>60||routeLength(route)>12)continue;
  const until=at+Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id])+16;
  if(until>=visit.endAt)continue;
  (visit.guestPlayed??={})[id]=true;
  pet.routine={kind:'toy',target:index,startedAt:at,until,goal,route,guestToy:{contact:visit.contact,arrival:visit.firstArrival??visit.arriveAt}};pet.lastEventAt=at;next.revision++;
  return {ok:true,state:next,message:'Гость зовёт питомца поиграть: '+toy.name};
 }
 return {ok:false,reason:'Нет безопасного пути к игрушке'};
}

/** Manual owner-operated toys use real, obstacle-checked ground targets. */
export function applyCatPlay(source:GameState,role:CharacterId,toyId:unknown,direction:unknown,now=gameMinutes(source.clock)):PetResult{
 const toy=toyProduct(toyId),cat=source.pets.simba,owner=source.characters[role];
 const direct=direction&&typeof direction==='object'?direction as Partial<FloorPoint>:undefined;
 const validPoint=direct&&typeof direct.x==='number'&&typeof direct.z==='number'&&Number.isFinite(direct.x)&&Number.isFinite(direct.z)&&Math.hypot(direct.x-owner.x,direct.z-owner.z)<=2.4;
 if(!toy?.manual||toy.pet!=='simba'||!toyOwned(cat,toy.id)||!validPoint&&!CAT_DIRECTIONS.includes(direction as never))return {ok:false,reason:'Выбери купленную интерактивную игрушку и направление'};
 if(source.world.places[role]!=='home'||petAway(source,'simba')||owner.pose!=='idle')return {ok:false,reason:'Играть можно дома, когда хозяин свободен'};
 if(cat.satiety<40||cat.energy<35||cat.bladder<35||['eat','toilet','sleep'].includes(cat.routine?.kind??''))return {ok:false,reason:'Симбе нужно поесть, отдохнуть или сходить в туалет'};
 if(cat.routine?.manualToy&&cat.routine.manualToy.owner!==role&&cat.routine.until>now)return {ok:false,reason:'Симба уже играет со вторым хозяином'};
 if(cat.routine?.kind==='perch'||cat.furnitureYield&&cat.furnitureYield.clearAt>now)return {ok:false,reason:'Сначала позови Симбу с мебели'};
 const next=structuredClone(source),p=next.pets.simba,geometry=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR);
 const at=Math.floor(now);if(p.routine)p.position=sampleWalk(p.routine.route,Math.max(0,at-p.routine.startedAt)*PET_SPEED.simba/GAME_MINUTES_PER_REAL_SECOND).from;
 const [dx,dz]=([[0,-1],[1,0],[0,1],[-1,0]] as const)[CAT_DIRECTIONS.indexOf(direction as never)]??[0,0];
 const index=homeToysFor('simba').findIndex(t=>'id' in t&&t.id===toy.id);
 const points=validPoint?[{x:direct!.x!,z:direct!.z!}]:[1.65,1.15,.85].map(radius=>({x:owner.x+dx*radius,z:owner.z+dz*radius}));
 for(const point of points){const goal={x:point.x,z:point.z-.39};
  if(!pointIsClear(point,geometry.obstacles,geometry.floor)||!pointIsClear(goal,geometry.obstacles,geometry.floor)||!segmentIsClear(goal,point,geometry.obstacles,geometry.floor))continue;
  if(Math.hypot(goal.x-owner.x,goal.z-owner.z)<.6)continue;
  const route=planPetRoute(p.position,goal,geometry);if(!route||!arrivesAt(route,goal)||route.path.length>60||routeLength(route)>12)continue;
  const travel=Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED.simba);
  p.routine={kind:'toy',target:index,goal,route,startedAt:at,until:at+travel+12,manualToy:{owner:role,point}};
  next.revision++;return {ok:true,state:next,message:'Симба следит за игрушкой: '+toy.name};
 }
 return {ok:false,reason:'В эту сторону мало места. Выбери другое направление или свободную площадку'};
}
/** Validate the same placement at task start and completion. The server
 * only publishes the mattress routine after both participants arrive. */
export function assistedDogBedResult(source:GameState,role:CharacterId,placement:ManualDogBedPlacement):PetResult{
 const pet=source.pets.verdell,plan=manualDogBedPlan(source,role,placement);
 if(!plan||source.world.dogWalker||petAway(source,'verdell'))return {ok:false,reason:'Нет свободного подхода к двуспальной кровати'};
 if(pet.satiety<40||pet.bladder<35||pet.energy<15||pet.routine?.kind==='eat'||pet.routine?.kind==='toilet'||pet.routine?.training)return {ok:false,reason:'Сначала позаботься о потребностях Верделла'};
 const next=structuredClone(source),dog=next.pets.verdell,now=Math.floor(gameMinutes(next.clock)),site=plan.site;
 const old=dog.routine;
 if(!old?.dogBed?.assisted||old.dogBed.bed!==site.bed||old.dogBed.awaitingPlacement){
   dog.routine={kind:'bedTogether',target:0,startedAt:now,until:now+90,route:{from:site.approach,path:[]},goal:site.approach,dogBed:{bed:site.bed,joined:dogBedSleeping(next,site.bed),assisted:true}};
 }
 dog.position={...site.approach};Object.assign(next.characters[role],placement.owner,{pose:'idle'});next.revision++;
 return {ok:true,state:next,message:'Алина уложила Верделла на кровать'};
}
/** Pets are family members. No real-time health penalties or forced purchases. */
export function applyPetAction(
  source: GameState,
  role: CharacterId,
  pet: string,
  action: string,
  blocked?:(site:CatPerch)=>boolean, random=Math.random, requireTrainingArrival=false,
): PetResult {
  if (!PET_IDS.some((id) => id === pet)) return { ok: false, reason: 'Неизвестный питомец' };
  const training=trainingCommand(action);
  if (!training&&!['buyFood', 'feed', 'play', 'pet', 'brush', 'call', 'perch', 'fetch', 'mat', 'scratch','treat','fishTreat','toy','bathe','loadFeeder','bedTogether','leaveBed'].includes(action))
    return { ok: false, reason: 'Неизвестное действие питомца' };
  const id = pet as PetId;
  // All of these actions target the home rig, not a remote activity station.
  if(action!=='buyFood'&&(source.world.places[role]!=='home'||id==='verdell'&&source.world.dogWalker))
    return {ok:false,reason:'Хозяин и питомец должны находиться дома'};
  if(petAway(source,id)&&action!=='buyFood')return {ok:false,reason:'Питомец сейчас не дома'};
  const kind = action as PetAction;
  const next = structuredClone(source);
  const data = next.pets[id];
  const spec = PETS[id];
  const actor = next.characters[role];
  let message = '';
  const supplyOnly=['feed','loadFeeder','buyFood'].includes(kind);
  if(!supplyOnly&&data.routine?.manualToy&&data.routine.manualToy.owner!==role&&data.routine.until>gameMinutes(next.clock))return {ok:false,reason:'Симба уже играет со вторым хозяином'};
  if(!supplyOnly&&data.routine?.training)return {ok:false,reason:'Дождись окончания команды'};
  if(['play','pet','brush','treat','fishTreat','bathe','bedTogether'].includes(kind)&&['eat','toilet'].includes(data.routine?.kind??''))return {ok:false,reason:spec.name+' сейчас занят важным делом'};
  if(['feed','loadFeeder','play','pet','brush','treat','fishTreat'].includes(kind)){
    const target=petCarePoint(next,id,kind,role);
    if(!target||!planWalk(actor,target,placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR))return {ok:false,reason:'Нет свободного подхода к питомцу или миске'};
  }

  if(kind==='bedTogether'||kind==='leaveBed'){
    if(id!=='verdell'||next.world.places[role]!=='home'||next.world.dogWalker)return {ok:false,reason:'Верделл должен быть дома'};
    if(kind==='leaveBed'){
      if(data.routine?.kind!=='bedTogether')return {ok:false,reason:'Верделл не на кровати'};
      pausePetRoutine(next,id,gameMinutes(next.clock));next.revision++;
      return {ok:true,state:next,message:'Верделл спускается по лесенке'};
    }
    if(data.routine?.kind==='bedTogether')return {ok:false,reason:'Верделл уже идёт спать вместе с вами'};
    if(data.satiety<40||data.bladder<35||data.routine?.kind==='eat'||data.routine?.kind==='toilet')return {ok:false,reason:'Сначала Верделлу нужно поесть или сходить в туалет'};
    const now=Math.floor(gameMinutes(next.clock));
    if(data.routine)data.position=sampleWalk(data.routine.route,Math.max(0,now-data.routine.startedAt)*PET_SPEED[id]/GAME_MINUTES_PER_REAL_SECOND).from;
    const chosen=chooseDogBed(next,role);
    if(!chosen)return {ok:false,reason:'Нет доступной лесенки у свободной кровати. В меню перестановки лесенки нажми «Подобрать место у кровати»'};
    const {site,route}=chosen,stairs=next.furnishing.placed.find(i=>i.id===site.stairs)!;
    const travel=Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
    data.routine={kind:'bedTogether',target:0,startedAt:now,until:now+travel+90,route,goal:site.approach,equipment:petEquipmentRef(stairs),dogBed:{bed:site.bed,joined:dogBedSleeping(next,site.bed)}};
    next.revision++;return {ok:true,state:next,message:'Верделл идёт к лесенке и устраивается на кровати'};
  }
  if(kind==='bathe'){
    if(id!=='verdell')return {ok:false,reason:'Симба сам ухаживает за шерстью'};
    if(next.world.places[role]!=='home'||next.world.dogWalker)return {ok:false,reason:'Купать Верделла можно только дома'};
    if(data.satiety<20||data.energy<15||data.bladder<18)return {ok:false,reason:'Сначала позаботься об основных потребностях Верделла'};
    if(!dogBathPlan(next,role))return {ok:false,reason:'Нет свободного подхода к ванной'};
    data.cleanliness=100;data.happiness=clamp(data.happiness+5);data.bond=clamp(data.bond+7);data.energy=clamp(data.energy-4);
    data.position={...DOG_BATH_APPROACH};delete data.routine;Object.assign(actor,DOG_BATH_OWNER,{pose:'idle'});actor.energy=clamp(actor.energy-3);
    next.revision++;return {ok:true,state:next,message:'Верделл искупан · чистота 100%'};
  }
  if(training){
    if(id!=='verdell')return {ok:false,reason:'Эти команды предназначены для Верделла'};
    if(next.world.places[role]!=='home'||next.world.dogWalker||actor.pose!=='idle')return {ok:false,reason:'Тренироваться можно дома или во дворе, когда хозяин свободен'};
    if(data.routine?.training)return {ok:false,reason:'Дождись окончания команды'};
    if(data.satiety<45||data.energy<40||data.bladder<45||data.routine?.kind==='eat'||data.routine?.kind==='toilet')return {ok:false,reason:'Верделлу сначала нужно поесть, отдохнуть или сходить в туалет'};
    const now=Math.floor(gameMinutes(next.clock));
    if(data.routine)data.position=sampleWalk(data.routine.route,Math.max(0,now-data.routine.startedAt)*PET_SPEED[id]/GAME_MINUTES_PER_REAL_SECOND).from;
    const success=random()<trainingChance(data,training);
    const near=ownerPetPoint(next,id,role,undefined,true);if(!near)return {ok:false,reason:'Нет свободного места рядом с хозяином'};
    const fetch=training==='fetch'&&success?dogFetchRoute(next,role):null;if(training==='fetch'&&success&&!fetch)return {ok:false,reason:'Нет безопасного места для броска мяча'};
    const goal=fetch?.goal??near.point,route=fetch?.route??near.route;
    const yaw=Math.atan2(actor.x-goal.x,actor.z-goal.z);
    const travel=Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
    data.routine={kind:fetch?'fetch':'train',target:0,route,goal,startedAt:now,until:now+travel+(requireTrainingArrival?45:training==='stay'?23:14),...(fetch??{}),training:{command:training,success,role,yaw,practice:true,...(requireTrainingArrival?{awaitingArrival:true}:{})}};
    next.revision++;return {ok:true,state:next,message:(requireTrainingArrival?'Верделл идёт к хозяину: ':'Верделл тренирует команду «')+DOG_COMMAND_NAMES[training]+(requireTrainingArrival?'':'»')};
  }
  // Commands are issued while the player stays put. They MUST NOT call
  // petCarePoint / teleport the human beside the animal.
  if(kind==='call'||kind==='perch'||kind==='fetch'||kind==='mat'||kind==='scratch'||kind==='toy'){
    if(next.world.places[role]!=='home')
      return {ok:false,reason:'Позвать питомца можно только из дома или своего двора'};
    if(actor.pose==='sleep'||actor.pose==='work')
      return {ok:false,reason:'Сначала закончи текущие дела'};
    if(data.satiety<40||data.bladder<35||data.energy<20)
      return {ok:false,reason:spec.name+' сейчас нуждается в еде, отдыхе или туалете'};
    if(data.routine?.kind==='eat'||data.routine?.kind==='toilet')
      return {ok:false,reason:'Не будем отвлекать '+spec.name+' от важного дела'};
    const now=Math.floor(gameMinutes(next.clock));
    if(data.furnitureYield&&now<data.furnitureYield.clearAt)return {ok:false,reason:'Симба ещё спускается с мебели'};
    if(data.routine?.kind==='perch'&&kind!=='perch'){
      const site=catOccupiedPerch(next);
      if(site){
        data.position=sampleWalk(data.routine.route,Math.max(0,now-data.routine.startedAt)*PET_SPEED[id]/GAME_MINUTES_PER_REAL_SECOND).from;
        data.furnitureYield={perch:site,clearAt:now+2,cooldownUntil:now+14};
      }
    }
    if(kind==='perch'&&data.routine?.kind==='perch')return {ok:false,reason:'Симба уже устроился на мебели'};
    if(kind==='toy'){
      if(id==='verdell'&&next.world.dogWalker)return {ok:false,reason:'Верделл на прогулке'};
      if(data.energy<45)return {ok:false,reason:spec.name+' сначала нужно отдохнуть'};
      const geometry=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR);
      const choices=homeToysFor(id).map((toy,index)=>({toy,index})).filter(({toy})=>'id' in toy&&!toy.manual&&toyOwned(data,toy.id));
      if(!choices.length)return {ok:false,reason:'Сначала купи игрушку в зоомагазине'};
      const previous=data.routine?.kind==='toy'?data.routine.target:-1;
      const start=choices.findIndex(c=>c.index===previous)+1;
      let selected=false;
      for(let i=0;i<choices.length;i++){const {toy,index}=choices[(start+i)%choices.length],goal=homeToyApproach(id,index);if(!pointIsClear(toy,geometry.obstacles,geometry.floor)||!pointIsClear(goal,geometry.obstacles,geometry.floor))continue;const route=planPetRoute(data.position,goal,geometry);if(!route||!arrivesAt(route,goal)||route.path.length>60)continue;const travel=Math.ceil(routeLength(route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);data.routine={kind:'toy',target:index,goal,route,startedAt:now,until:now+travel+12};message=spec.name+' играет: '+toy.name;selected=true;break;}
      if(!selected)return {ok:false,reason:'Нет доступного места у игрушек'};
    }else if(kind==='mat'){
      const chosen=findPetBed(next,id);
      if(!chosen)return {ok:false,reason:'Сначала купи и поставь подходящую лежанку для '+spec.name};
      const travel=Math.ceil(routeLength(chosen.route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
      data.routine={kind:'sleep',target:0,startedAt:now,until:now+travel+19,
        route:chosen.route,goal:chosen.goal,equipment:chosen.equipment};
      message=spec.name+' идёт на настоящую лежанку отдыхать';
    }else if(kind==='scratch'){
      if(id!=='simba')return {ok:false,reason:'Когтеточка предназначена для Симбы'};
      const chosen=findScratcher(next);
      if(!chosen)return {ok:false,reason:'Сначала купи и установи когтеточку в доступном месте'};
      const travel=Math.ceil(routeLength(chosen.route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
      data.routine={kind:'scratch',target:0,startedAt:now,until:now+travel+13,
        route:chosen.route,goal:chosen.goal,equipment:chosen.equipment};
      message='Симба идёт к своей когтеточке и точит коготки';
    }else if(kind==='perch'){
      if(id!=='simba')return {ok:false,reason:'Верделл предпочитает отдыхать на полу'};
      const chosen=safeCatPerch(next,data.position,true,0,blocked);
      if(!chosen)return {ok:false,reason:'Нет свободной доступной мягкой мебели для Симбы'};
      const travel=Math.ceil(routeLength(chosen.route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
      data.routine={kind:'perch',target:0,startedAt:now,until:now+travel+27,
        route:chosen.route,perch:chosen.site};
      message='Симба идёт к '+(chosen.site.key.startsWith('starter:')?'домашней мебели':'купленной мебели')+
        ', чтобы запрыгнуть и отдохнуть';
    }else if(kind==='call'){
      const chosen=ownerPetPoint(next,id,role);
      if(!chosen)return {ok:false,reason:'Нет безопасного пути от питомца к хозяину'};
      const travel=Math.ceil(routeLength(chosen.route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
      data.routine={kind:'come',target:0,startedAt:now,until:now+travel+8,
        goal:chosen.point,route:chosen.route};
      message=names[role]+' зовёт '+spec.name+': питомец идёт по дому к хозяину';
    }else{
      if(id!=='verdell')return {ok:false,reason:'Симба предпочитает играть с мышкой'};
      if(data.energy<42)return {ok:false,reason:'Верделл устал — сначала пусть отдохнёт'};
      const chosen=dogFetchRoute(next,role);
      if(!chosen)return {ok:false,reason:'Для броска мячика нет свободного безопасного места'};
      const travel=Math.ceil(routeLength(chosen.route)*GAME_MINUTES_PER_REAL_SECOND/PET_SPEED[id]);
      data.routine={kind:'fetch',target:0,startedAt:now,until:now+travel+9,...chosen};
      message=names[role]+' бросает мячик — Верделл бежит за ним и несёт обратно!';
    }
    next.revision++;
    return {ok:true,state:next,message};
  }

  switch (kind) {
    case 'fishTreat':{
      const fish=freshFish(next);if(id!=='simba'||next.world.places[role]!=='home'||!fish.length||next.world.fishing?.treatDay===next.clock.day)return {ok:false,reason:'Нужна свежая рыба для Симбы (раз в игровой день)'};
      next.world.fishing!.fish=fish.slice(1);next.world.fishing!.treatDay=next.clock.day;
      // The portion is cooked, cooled and deboned; never raw fish or bones.
      data.satiety=100;data.happiness=100;data.bond=clamp(data.bond+35);data.energy=clamp(data.energy+20);delete data.routine;actor.mood=clamp(actor.mood+10);
      message='Симба получил приготовленную рыбку без костей · привязанность +35';break;
    }
    case 'treat':
      if(next.world.places[role]!=='home'||id==='verdell'&&next.world.dogWalker)return {ok:false,reason:'Лакомство можно дать питомцу дома'};
      if(treatsRemaining(data,next.clock.day)<=0)return {ok:false,reason:'Сегодня все три лакомства уже получены'};
      data.treats={day:next.clock.day,used:(data.treats?.day===next.clock.day?data.treats.used:0)+1};
      for(const key of ['satiety','happiness','bond'] as const)data[key]=clamp(data[key]+PET_TREAT_REWARD[key]);
      delete data.routine;
      actor.mood=clamp(actor.mood+3);
      message=spec.name+' получил лакомство! Осталось сегодня: '+treatsRemaining(data,next.clock.day)+'/3';
      break;
    case 'buyFood':
      return {ok:false,reason:'Корм продаётся в супермаркете и через доставку продуктов'};
    case 'loadFeeder': {
      if(next.world.places[role]!=='home')return {ok:false,reason:'Кормушка находится дома'};
      const capacity=feedingStation(next.furnishing,id).model?.capacity??0;
      if(!capacity)return {ok:false,reason:'Сначала установи автоматическую кормушку'};
      const before=feederReserve(data).length;if(before>=capacity)return {ok:false,reason:'Бункер уже заполнен'};
      if(!dryRefills(next,id))return {ok:false,reason:'Для кормушки нужен сухой корм'};
      const count=loadFeeder(next,id)-before;message='В кормушку загружено '+count+' насыпаний';break;
    }
    case 'feed':
      if (next.petBowls[id] > 0)
        return { ok: false, reason: 'В миске ' + spec.name + ' ещё есть корм. Дождись, пока питомец его съест' };
      if(next.petFood[id]<=0&&dispenseFeeder(next,id,false)){message='Корм выдан из запаса кормушки';break;}
      if (next.petFood[id] <= 0)
        return { ok: false, reason: 'Корм для ' + spec.name + ' закончился — купи ещё одну пачку' };
      const food=nextPetFood(data);
      if(!refillPetBowl(next,id))return {ok:false,reason:'Не удалось наполнить миску'};
      message = names[role] + ': насыпано ' + PET_BOWL_CAPACITY + ' порции в миску ' + spec.name +
        ' · осталось насыпаний в запасе: ' + next.petFood[id]+(food?' · '+food.name:'');
      break;
    case 'play':
      if (actor.energy < 5) return { ok: false, reason: 'Для игры с питомцем нужно немного отдохнуть' };
      if (data.satiety < 8) return { ok: false, reason: spec.name + ' проголодался — сначала покорми' };
      data.satiety = clamp(data.satiety - 7);
      data.happiness = clamp(data.happiness + 18);
      data.bond = clamp(data.bond + 9);
      actor.energy = clamp(actor.energy - 5);
      actor.mood = clamp(actor.mood + 5);
      actor.fun = clamp(actor.fun + 12);
      actor.social = clamp(actor.social + 8);
      message = names[role] + ' играет с ' + spec.name;
      break;
    case 'pet':
      data.happiness = clamp(data.happiness + 9);
      data.bond = clamp(data.bond + 6);
      actor.mood = clamp(actor.mood + 3);
      actor.social = clamp(actor.social + 7);
      message = names[role] + ' гладит ' + spec.name;
      break;
    case 'brush':
      data.happiness = clamp(data.happiness + 7);
      data.bond = clamp(data.bond + 11);
      actor.mood = clamp(actor.mood + 2);
      actor.social = clamp(actor.social + 4);
      message = names[role] + ' ухаживает за шерстью ' + spec.name;
      break;
  }
  // The pet stays at its shared position while the household cares for it.
  const point = petCarePoint(next, id, kind,role);
  if (point) Object.assign(actor, point, { pose: 'idle' });
  next.revision++;
  return { ok: true, state: next, message };
}

/** Cancel a reserved climb/rest and give the existing rig time to descend. */
export function yieldSimbaFurniture(source:GameState,role:CharacterId,key:string,now:number):PetResult {
  if(source.world.places[role]!=='home')return {ok:false,reason:'Убрать Симбу можно из дома'};
  const site=catOccupiedPerch(source);
  if(!site||site.key!==key)return {ok:true,state:source,message:'Симба уже освободил место'};
  const next=structuredClone(source),pet=next.pets.simba,routine=pet.routine!;
  const position=sampleWalk(routine.route,Math.max(0,now-routine.startedAt)*PET_SPEED.simba/GAME_MINUTES_PER_REAL_SECOND).from;
  const start=Math.floor(now);
  pet.position=position;
  pet.furnitureYield={perch:site,clearAt:start+4,cooldownUntil:start+14};
  // A stationary floor routine releases the existing client perch, without teleporting.
  pet.routine={kind:'come',target:0,startedAt:start,until:start+4,route:{from:position,path:[]},goal:position};
  next.revision++;
  return {ok:true,state:next,message:'Симба освобождает место'};
}
