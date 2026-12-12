import {pairMealLabel144,isPersonalTableCourse144} from '../src/shared/pairMeal144';
import {planHomeBeauty,beginHomeBeauty,finishHomeBeauty,cancelHomeBeauty,beautyDurationMinutes} from '../src/shared/homeBeauty140';
import {planGuestGreeting,beginGuestGreeting,finishGuestGreeting,cancelGuestGreeting,greetingDurationMinutes} from '../src/shared/guestGreeting128';
import {guestSofaReserved,syncGuestMedia,completeGuestMedia,guestConsoleReady,guestKitchenReserved,guestKitchenCanCook,syncGuestKitchen,completeGuestKitchen,guestHookahReady,syncGuestHookah,type GuestMedia,type GuestStation} from '../src/shared/guestVisits125';
import {lakeAccess,lakeCampFor,LAKE_FIRE_SEAT_OFFSET,lakeCampRest,lakeSeatedMeal,LAKE_MEALS,type LakeMeal,type RestRefreshment} from '../src/shared/lake';
import {acceptSeaControl,type SeaControl} from '../src/shared/seaControls';
import {snowReward,snowTransaction} from './snowValley';
import {seaPair,seaGuest,seaCottage,seaAction,seaTerraceDrinkAction,seaKitchenRest,SEA_KITCHEN_SEATED_SECONDS,SEA_PLACE,SEA_SITES} from '../src/shared/seaBreeze';
import {snowAccess,snowPair,snowActivity,snowScore,newSnowTubeRun,snowTubeRaceSummary} from '../src/shared/snowValley';
import {resortAccess,resortPairRest,RESORT_PAIR_REST,resortRelaxSeat,RESORT_DRINKS,RESORT_ACTIONS,resortRestBase,resortRestRefreshment,resortRestOrder,isResortMassage,type ResortDrink,type ResortAction} from '../src/shared/resort';
import {dishPickupPoint} from '../src/shared/diningSurface';
import {workCoffeeRoute,otherResident} from '../src/shared/workCoffee';
import {recordDailyCompletion} from '../src/shared/dailyRoutine';
import {fitnessTaskSpeed} from '../src/shared/fitness';
import {laptopDesk,laptopWorkplace,diningLocation} from '../src/shared/furnitureUse';
import {isNotebookDesk} from '../src/shared/furniture';
import { routeHitsLayout } from './furnishing';
import type { FloorRect } from '../src/game/navigation';
import { catHomeSeatError, catHomeSeatOverlap } from '../src/shared/catOccupancy';
import type { CatPerch } from '../src/shared/CatPerches';
import { HOME_WORLD_FLOOR } from '../src/shared/district';
import { taskAccessError } from '../src/shared/serviceAccess';
import { LEISURE, isLeisureAction, isFreeLeisureRest, FREE_REST_SECONDS, freeRestReward } from '../src/shared/leisure';
import { furnitureUseLocation, FURNITURE_ACTIONS, installedTvSeat, hasHomeTvSeat } from '../src/shared/furnitureUse';
import { FURNITURE_BY_ID } from '../src/shared/furniture';
import WebSocket from 'ws';
import {bathCare} from '../src/shared/vanity';
import { BATH_ACTIONS, BATH_FIXTURES, GRILL_WORK, HOME_WALK_SPEED, homeSeat, KITCHEN_WORK, LIBRARY_APPROACH } from '../src/shared/home';
import { isGrillRecipe,isHomeDrink,isMediaFood,mediaFoodInfo,mediaFoodKind,type MediaFood,type RecipeId,type TakeoutId } from '../src/shared/food';
import { applyTvFood } from './food';
import {newDarts,newJenga,newGallery,newArchery,newDance,newGladiator,stepTable,tableAction,TABLE_STEP,TABLE_LIMIT,type TableMatch} from '../src/shared/manualTableGames';
import {newPool,poolShot,stepPool,POOL_STEP,POOL_LIMIT,type PoolMatch} from '../src/shared/manualPool';
import {newHockey,hockeyControls,hockeyMove,stepHockey,HOCKEY_STEP,type HockeyMatch,type HockeyControls} from '../src/shared/manualHockey';
import {newBowling,rollBowling,type BowlingMatch} from '../src/shared/manualBowling';
import {bookmarkFor,saveBookmark} from '../src/shared/mediaLibrary';
import {validSelection,type MediaSelection} from '../src/shared/mediaCatalog';
import { GENRES, HOME_SEATS, YOUTUBE, TV_FOOD_SECONDS, type MediaGenre, type HomePresentation, type HomeSeat } from '../src/shared/homeLife';
import { approachFor, floorFor, placeObstacles, stationById, HOME_LAPTOP } from '../src/shared/locations';
import { points, type CharacterId, type GameState, type ServerPacket, type TimedCommand } from '../src/shared/protocol';
import { GAME_MINUTES_PER_REAL_SECOND,gameMinutes } from '../src/shared/life';
import type { StudyMaterial } from '../src/shared/education';
import { MATERIAL_BY_ID, studyQuestion, studyQuestions } from '../src/shared/educationCatalog';
import { answerMatches, awardActivity, completeStudy, saveBookMinutes, studyDenial, studyMinutes } from './education';
import { nearestClearPoint, planWalk, sampleWalk, type WalkRoute } from '../src/game/navigation';
import { otherRole } from './social';
import { electronicsModel } from "../src/shared/electronics";
import { entertainmentReward, evaluateTask, planTask, type TaskPlan } from './tasks';
import {advanceSharedEvening} from './society';
import {creditWeekendTogether,creditWeekend} from '../src/shared/weekends';
import {creditHobby,creditCelebration,creditLifeEvent,creditHolidayPlan} from '../src/shared/familyLife';
import {recordCompletedActivity} from '../src/shared/emotions';
import { wishAtStart, fulfillWish } from './happiness';
import {creditFamilyCare} from '../src/shared/relationshipBond';
import type { Wish } from '../src/shared/wishes';
import { gains } from './needs';
import { familyMoments, momentReward, type FamilyMoment } from '../src/shared/familyMoments';
import {familyAutoTopics,familyAutoLeisure,familyAutonomyReady} from '../src/shared/familyAutonomy';
import { nearbyTalkDenial,seatedTalkPoint } from '../src/shared/nearbyTalk';
import {coupleFollowup,type CoupleExchange} from '../src/shared/social/coupleDialogue139';
import { isNearbyTalk, needsItem, SOCIAL_BY_ID, SOCIAL_TTL_MS, socialText, contextAvailable, type SocialIntent, type SocialOffer, type SocialPhase } from '../src/shared/socialLife';
import { parkConversation, completeTogether, cooperationDenial, pairScenes, socialDuration, socialPet, socialResource, addRelationship } from './society';
import type { PetId } from '../src/shared/pets';

type Started = Extract<ServerPacket, { type: 'task_started' }>;
type Participant = { restDrink?:{drink:RestRefreshment;until:number;timer:ReturnType<typeof setTimeout>;preparing?:true}; restPaid?:number; wish?:Wish; role: CharacterId; socket: WebSocket; packet: Started; arriveMs: number };
type Cooperation = { from:CharacterId; choice:number; moment?:FamilyMoment };
type Session = {
  plan: TaskPlan;
  participants: Participant[];
  started: number;
  activeAt: number | null;
  duration: number;
  timer: ReturnType<typeof setTimeout>;
  cooperation?: Cooperation;
  finishedTogether?: boolean;
  bowling?:BowlingMatch;
  mediaOffset?:number;
  table?:TableMatch;
  pool?:PoolMatch;
  hockey?:HockeyMatch;hockeyControls?:HockeyControls;
  freeRest?: boolean;
  snowCues?: Partial<Record<CharacterId,Set<number>>>;
  seaControls?:Partial<Record<CharacterId,SeaControl[]>>;
  arrivalReady?: Set<CharacterId>;
  activate?: () => void;
  study?: { material: StudyMaterial; start: number; previous: number; minutes: number;
    questions: string[]; correct: number; lastAnswer: number };
};
type Invite = { selection?:import('../src/shared/mediaCatalog').MediaSelection; id: number; from: CharacterId; genre: MediaGenre; food?:MediaFood; timer: ReturnType<typeof setTimeout> };
type Hooks = {
  state(): GameState;
  save(state: GameState): void;
  all(event: ServerPacket): void;
  send(socket: WebSocket, packet: ServerPacket): void;
  socket(role: CharacterId): WebSocket | undefined;
  busy(role: CharacterId): boolean;
  conversationPosition?(role:CharacterId):{x:number;z:number}|undefined;
  prepare(role: CharacterId, tv: boolean): void;
  releaseIdle?(resource:string|null,homes:HomePresentation[]):void;
  nextId(): number;
  timeScale: number;
  gameTime(): number;
  /** Virtual time and pausable delays supplied by the authoritative server. */
  now?: () => number;
  schedule?: (callback: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (handle: ReturnType<typeof setTimeout>) => void;
  resourceBusy(resource: string): boolean;
  pausePet?(pet:PetId):void;
  socialTtlMs?:number;
  requirePairArrival?:boolean;
  requireSoloArrival?:boolean;
};

const length = (route: WalkRoute) => route.path.reduce((sum, point, i) => {
  const from = route.path[i - 1] ?? route.from;
  return sum + Math.hypot(point.x - from.x, point.z - from.z);
}, 0);
function sampled(home: HomePresentation, elapsed: number) {
  const route = home.route;
  if (home.pickup === undefined || home.pickupMs === undefined)
    return { route:sampleWalk(route,elapsed*HOME_WALK_SPEED/1000) };
  const toShelf = length({from:route.from,path:route.path.slice(0,home.pickup)})*1000/HOME_WALK_SPEED;
  const pause = elapsed<toShelf ? 0 : Math.min(home.pickupMs,elapsed-toShelf);
  const remaining = sampleWalk(route,(elapsed-pause)*HOME_WALK_SPEED/1000);
  return {route:remaining, pickup:Math.max(0,home.pickup-route.path.length+remaining.path.length),
    pickupMs:home.pickupMs-pause};
}
import {bedPose} from '../src/shared/bedSleep';
import {CONSOLE_GAMES,newConsoleMatch,consoleMatchWinner,GUEST_CONSOLE_LABELS} from '../src/shared/consoleCatalog';
const isEntertainment = (c: TimedCommand) => c.type === 'movie' || c.type === 'youtube' || c.type === 'read_book' || c.type === 'free_tv' || c.type==='console_play';

function resortSoloRest(command:TimedCommand){return command.type==='local_activity'&&isFreeLeisureRest(command.action)?Object.values(RESORT_PAIR_REST).find(d=>d.action===resortRestBase(command.action)&&d.station===command.station):undefined;}

const lakeRest=(command:TimedCommand)=>command.type==='local_activity'&&lakeCampRest(command.action)&&stationById('lake',command.station)?.action.kind==='lake'&&stationById('lake',command.station)?.id.startsWith('lake-fire-');
const lakeRestAccess=(state:GameState,role:CharacterId,command:TimedCommand)=>lakeRest(command)&&command.type==='local_activity'&&lakeAccess(state,role)&&!!lakeCampFor(state,command.station)?.fire;
const seaSoloRest=(command:TimedCommand)=>command.type==='local_activity'&&(command.action==='seaTerraceRest'&&command.station==='sea-terrace'||seaKitchenRest(command.action)&&command.station==='sea-kitchen');
const seaRest=(command:TimedCommand)=>seaSoloRest(command)||command.type==='together'&&seaPair(command.action)?.[0]==='seaTerraceRest';
const kitchenRest=(command:TimedCommand)=>command.type==='local_activity'&&seaKitchenRest(command.action);
const seaTerraceEnd=(role:CharacterId)=>approachFor(stationById(SEA_PLACE,'sea-terrace')!,role);
const seaRestAccess=(state:GameState,role:CharacterId)=>seaGuest(state,role)&&seaCottage(state);
const snowSoloTub=(command:TimedCommand)=>command.type==='local_activity'&&command.action==='snowHotTub'&&command.station==='snow-tub';

import {RESIDENTIAL_DRINKS,isResidentialDrink,joinResidentialGathering,creditResidentialCompany,residentialCompany,residentialGathering,setResidentialTv,creditResidentialTv,clearResidentialTvIfEmpty,serveResidentialMeal,finishResidentialMeal,residentialMealDenial,startResidentialBarbecue,residentialNeedsPreparation,startResidentialPreparation,finishResidentialPreparation,cancelResidentialPreparation,activeResidentialPreparation} from '../src/shared/residentialLife134';
import {residentialMealRecipe,RESIDENTIAL_MEAL_SECONDS,type ResidentialMealItem} from '../src/shared/npcDomestic135';
import {residentialVisitorSeat,residentialPlan,residentialRoute,residentialContact} from '../src/shared/residentialHomes';
const residenceRest=(command:TimedCommand)=>command.type==='local_activity'&&command.action==='rest'?residentialVisitorSeat(command.station):undefined;
export function usesHomeSession(command: TimedCommand): boolean {
  if(residenceRest(command))return true;
  return command.type==='guest_beauty'||command.type==='guest_greet'||lakeRest(command)||seaSoloRest(command)||snowSoloTub(command)||!!resortSoloRest(command)||command.type==='brew_coffee'&&!!command.seat || command.type === 'serve_work_drink' || command.type === 'serve_work_coffee' || command.type === 'vanity_care' || command.type === 'furniture_use' || command.type === 'study' || isEntertainment(command) || command.type === 'cook' ||
    command.type === 'eat' || command.type === 'eat_takeout' || command.type === 'act' &&
    (Object.hasOwn(BATH_ACTIONS, command.actionId) ||
      ['sofaRest','sofaMusic','sofaCall','sofaScroll','tableRest','tableTalk','tablePlan','officeChairSit','yardLounge','yardHookahSolo','pergolaRest','gardenBenchRest','gardenSwingRest','bedPhone144'].includes(command.actionId));
}

export function createHomeSessions(hooks: Hooks) {
  const now = hooks.now ?? Date.now;
  const schedule: (callback: () => void, ms: number) => ReturnType<typeof setTimeout> =
    hooks.schedule ?? ((callback, ms) => setTimeout(callback, ms) as ReturnType<typeof setTimeout>);
  const clearTimer = hooks.clearTimer ?? clearTimeout;
  const sessions = new Map<CharacterId, Session>();
  let invite: Invite | null = null;
  let nextInviteId = 0;
  let socialInvite: { offer:SocialOffer; command:SocialIntent; timer:ReturnType<typeof setTimeout>; cookTask?:number; parkSession?:Session; couple?:{from:CharacterId;first:number} } | null=null;
  const lastProposal: Partial<Record<CharacterId,number>>={};
  let conversation:{from:CharacterId;action:string;choice:number;automatic:boolean;exchange?:CoupleExchange;wishes:Partial<Record<CharacterId,ReturnType<typeof wishAtStart>>>;until:number;timer:ReturnType<typeof setTimeout>}|null=null;
  function conversationReason(from:CharacterId):string|undefined {
    const s=hooks.state(),positions:Partial<Record<CharacterId,{x:number;z:number}>>={};
    for(const r of ['vlad','alina'] as const){
      if(hooks.socket(r)?.readyState!==WebSocket.OPEN)return 'Второй игрок не в сети';
      const session=sessions.get(r);
      if(session){
        const home=session.participants.find(p=>p.role===r)?.packet.home;
        const cmd=session.plan.command;
        // Contact, sports and private hygiene retain exclusive control of the rig.
        if(!home||session.activeAt===null||session.study?.questions.length||home.pair&&!(session.freeRest&&home.pair.motion==='leisure')&&['breakfastServe','breakfastReceive','gift','sofaMassage','kiss','cheek','hug','closeHug','hands','hair','shoulder','slowDance','highFive','badminton','leisure','cuddle','sofaLean','sofaHands','sofaKiss','sofaHug','bedRest'].includes(home.pair.motion)||
           cmd.type==='guest_beauty'||cmd.type==='vanity_care'||cmd.type==='act'&&Object.hasOwn(BATH_ACTIONS,cmd.actionId)||
           cmd.type==='furniture_use'&&Object.hasOwn(BATH_ACTIONS,cmd.action))return 'Сейчас разговор будет мешать занятию';
        if(kitchenRest(cmd)&&now()-session.activeAt<SEA_KITCHEN_SEATED_SECONDS*1000*hooks.timeScale)return 'Сначала донесите напиток до веранды';
        const end=home.route.path.at(-1)??home.route.from;
        positions[r]=home.furnitureSeat&&home.furniturePose?home.furniturePose:home.pair?.stroll?sampleWalk({from:end,path:home.pair.stroll},HOME_WALK_SPEED*(now()-session.activeAt)/1000).from:s.world.places[r]==='home'&&HOME_SEATS.some(seat=>seat===home.station)?homeSeat(home.station as HomeSeat,r).position:end;
      }else positions[r]=hooks.conversationPosition?hooks.conversationPosition(r):hooks.busy(r)?undefined:seatedTalkPoint(s,r);
    }
    return nearbyTalkDenial(s,from,positions);
  }
  function stopConversation(completed=false){
    if(!conversation)return;
    const c=conversation;conversation=null;clearTimer(c.timer);
    if(completed&&!conversationReason(c.from)&&(!c.automatic||familyAutonomyReady(hooks.state()))){
      const a=SOCIAL_BY_ID.get(c.action)!;
      try{const before=hooks.state(),next=parkConversation(before,c.from,a,c.choice);if(c.exchange)(next.relationship.coupleExchangeMemory??={})[c.action]={...c.exchange,at:gameMinutes(next.clock)};for(const r of ['vlad','alina'] as const){recordCompletedActivity(next,r,{type:'together',action:c.action});if(!c.automatic)fulfillWish(next,r,c.wishes[r],before);}hooks.save(next);broadcastSnapshot();}
      catch{/* No reward if persistence fails. */}
    }
    hooks.all({type:'conversation',from:c.from,remainingMs:0,title:''});
  }
  function startConversation(from:CharacterId,action:string,choice:number,automatic=false,exchange?:CoupleExchange){
    const a=SOCIAL_BY_ID.get(action)!;
    const duration=Math.max(15,Math.round(a.seconds*1000*hooks.timeScale));
    const wishes:Partial<Record<CharacterId,ReturnType<typeof wishAtStart>>>={};if(!automatic)for(const r of ['vlad','alina'] as const)wishes[r]=wishAtStart(hooks.state(),r,{type:'together',action});
    conversation={from,action,choice,automatic,exchange,wishes,until:now()+duration,timer:schedule(()=>stopConversation(true),duration)};
    hooks.all({type:'conversation',from,remainingMs:duration,title:a.title});
  }
  let lastAutoFamily=-Infinity;
  function autoConversation(from:CharacterId):boolean{
    if(conversation||socialInvite||invite||now()-lastAutoFamily<60000||conversationReason(from))return false;
    const topic=familyAutoTopics(hooks.state(),from)[0];
    if(!topic)return false;
    lastAutoFamily=now();startConversation(from,topic,0,true);return true;
  }
  function autoFamilyLeisure(from:CharacterId):boolean{
    if(conversation||socialInvite||invite||now()-lastAutoFamily<60000)return false;
    const socket=hooks.socket(from);if(!socket)return false;
    for(const action of familyAutoLeisure(hooks.state(),from)){
      const a=SOCIAL_BY_ID.get(action)!,command:SocialIntent={type:'together',action};
      if(!pairScenes(hooks.state(),from,command))continue;
      if(start(['vlad','alina'],{command,label:a.title,durationMs:socialDuration(a,command,hooks.state()),resource:socialResource(a)},socket,true,{from,choice:0})){
        lastAutoFamily=now();return true;
      }
    }
    return false;
  }
  function stopAutoConversation(){if(conversation?.automatic)stopConversation();}
  function closeSocial(phase:SocialPhase,message:string,reply?:string) {
    if(!socialInvite)return;
    const {offer,timer}=socialInvite;
    clearTimer(timer);
    socialInvite=null;
    hooks.all({type:'social_closed',inviteId:offer.id,phase,message,reply});
  }
  const busy = (role: CharacterId) => sessions.has(role);
  const available = (role: CharacterId) => hooks.socket(role)?.readyState === WebSocket.OPEN &&
    !busy(role) && !hooks.busy(role);
  const error = (socket: WebSocket, reason: string) => hooks.send(socket, { type: 'error', reason });
  const broadcastSnapshot = () => hooks.all({ type: 'snapshot', state: hooks.state() });
  const closeInvite = (message: string) => {
    stopConversation();
    closeSocial('interrupted',message);
    if (!invite) return;
    clearTimer(invite.timer);
    hooks.all({ type: 'movie_offer_closed', inviteId: invite.id, message });
    invite = null;
  };
  const reserved = (resource: string | null) => resource !== null &&
    [...sessions.values()].some(session => session.plan.resource === resource||session.plan.resource?.startsWith(resource+':float:'));
  const cookFor=(role:CharacterId)=>{
    const session=sessions.get(role);
    const command=session?.plan.command;
    return session?.participants.length===1&&command?.type==='cook'?{ command,id:session.participants[0].packet.taskId }:undefined;
  };

  function presentation(role: CharacterId, command: TimedCommand): HomePresentation | null {
    const { x, z } = hooks.state().characters[role];
    const from = { x, z };
    const residence=residenceRest(command);
    if(residence){
      if(hooks.state().world.places[role]!==residence.place)return null;
      const p=residentialPlan(residence.place),s=residence.seat;
      const origin=nearestClearPoint(from,p.obstacles,p.floor),path=origin&&residentialRoute(residence.place,origin,s.approach);
      if(!origin||!path)return null;
      return {route:{from:origin,path},station:'furniture',furnitureSeat:true,furniturePose:{...s.position,yaw:s.yaw}};
    }
    if(command.type==='guest_beauty'){const beauty=planHomeBeauty(hooks.state(),role,command.contact,command.care);return beauty?{route:beauty.hostRoute,station:'furniture',beauty}:null;}
    if(command.type==='guest_greet'){const greeting=planGuestGreeting(hooks.state(),role,command.contact);return greeting?{route:greeting.hostRoute,station:'furniture',greeting}:null;}
    if(lakeRest(command)&&command.type==='local_activity'){const state=hooks.state(),station=stationById('lake',command.station)!;if(!lakeRestAccess(state,role,command))return null;const route=planWalk(from,approachFor(station,role),placeObstacles('lake'),floorFor('lake'));if(!route)return null;const side=role==='vlad'?-1:1;return {route,station:'furniture',furnitureSeat:true,furniturePose:{x:station.center.x+side*LAKE_FIRE_SEAT_OFFSET,y:-.09,z:station.center.z,yaw:side<0?Math.PI/2:-Math.PI/2}};}
    if(seaSoloRest(command)){
      const state=hooks.state(),station=stationById(SEA_PLACE,kitchenRest(command)?'sea-kitchen':'sea-terrace')!;
      if(!seaRestAccess(state,role))return null;
      const route=planWalk(from,approachFor(station,role),placeObstacles(SEA_PLACE),floorFor(SEA_PLACE));
      if(!route)return null;
      return {route,station:'furniture',furnitureSeat:true,furniturePose:{x:SEA_SITES.terrace.x+(role==='vlad'?-.52:.52),y:0,z:SEA_SITES.terrace.z+.69,yaw:Math.PI}};
    }
    if(snowSoloTub(command)){
      const state=hooks.state(),place='snow-valley',station=stationById(place,'snow-tub')!;
      if(!snowAccess(state,role))return null;
      const route=planWalk(from,approachFor(station,role),placeObstacles(place),floorFor(place));
      if(!route)return null;
      return {route,station:'furniture',pair:{motion:'sitTalk',place,from:role,item:'snowHotTub',target:station.center}};
    }
    const rest=resortSoloRest(command);
    if(rest){const state=hooks.state(),station=stationById('resort',rest.station);if(!station||!resortAccess(state,role))return null;const route=planWalk(from,approachFor(station,role),placeObstacles('resort',state.furnishing,undefined,state.garden?.installed),floorFor('resort'));if(!route)return null;return {route,station:'furniture',furnitureSeat:true,furniturePose:resortRelaxSeat(station.center,role,rest.action),pair:{motion:'sitTalk',place:'resort',from:role,item:rest.action,target:station.center}};}
    const walk = (origin: WalkRoute['from'], to: WalkRoute['from']) =>
      planWalk(origin, to, placeObstacles('home',hooks.state().furnishing,undefined,hooks.state().garden?.installed), HOME_WORLD_FLOOR);
    if(command.type==='act'&&command.actionId==='bedPhone144'){
      const pose=bedPose(hooks.state(),role,'starter'),route=pose&&walk(from,points.bed);
      return route&&pose?{route,station:'furniture',furniturePose:pose}:null;
    }
    if(command.type==='brew_coffee'&&command.seat||command.type==='cook'&&command.drinkSeat){
      const station=command.type==='brew_coffee'?command.seat!:command.drinkSeat!;
      const state=hooks.state(),id=command.furnitureId;
      if(id===undefined&&state.furnishing.soldFixtures?.includes(station as 'sofa'|'officeChair'|'table'))return null;
      const seat=id===undefined?null:station==='table'?diningLocation(state,role,id):furnitureUseLocation(state,role,id,station==='sofa'?'sofaRest':'officeChairSit');
      if(id!==undefined&&(!seat||station==='table'&&(!('seated' in seat)||!seat.seated)))return null;
      const pickup=walk(from,command.type==='cook'?KITCHEN_WORK.tea.position:KITCHEN_WORK.coffee.position),onward=pickup&&walk(pickup.path.at(-1)??pickup.from,seat?(seat.route.path.at(-1)??seat.route.from):homeSeat(station,role).approach);
      if(!pickup||!onward)return null;
      return {station:seat?'furniture':station,...(seat?{furnitureId:seat.item.id,chairId:'chairId' in seat&&typeof seat.chairId==='number'?seat.chairId:undefined,furniturePose:seat.pose,furnitureSeat:true}:{}),route:{from:pickup.from,path:[...pickup.path,...onward.path]},pickup:pickup.path.length,pickupMs:6500};
    }
    if(command.type==='serve_work_coffee'||command.type==='serve_work_drink'){const route=workCoffeeRoute(hooks.state(),role,command.type==='serve_work_drink');return route&&{...route,station:'workCoffee'};}
    if(command.type==='vanity_care'){if(role==='alina'&&bathCare(command.care)){const route=walk(from,BATH_FIXTURES.bathtub.approach);return route&&{route,station:'bathtub'};}if(role==='vlad'){const route=walk(from,BATH_FIXTURES.basin.approach);return route&&{route,station:'basin'};}if(role!=='alina')return null;const route=walk(from,points.vanity);return route&&{route,station:'furniture',vanityCare:command.care,furniturePose:{x:points.vanity.x-.88,y:-.28,z:points.vanity.z,yaw:-Math.PI/2},furnitureSeat:true};}
    if(command.type==='furniture_use'&&!(command.action==='read_book'&&FURNITURE_BY_ID.get(hooks.state().furnishing.placed.find(i=>i.id===command.furnitureId)?.sku??'')?.shape==='shelves')){
      if(!Object.hasOwn(FURNITURE_ACTIONS,command.action))return null;
      const table=hooks.state().furnishing.placed.find(p=>p.id===command.furnitureId);
      const tableAction=['tableRest','tableTalk','tablePlan'].includes(command.action);
      const dining=table&&tableAction?diningLocation(hooks.state(),role,table.id):null;
      if(tableAction&&!dining?.seated)return null;
      const choice=dining??furnitureUseLocation(hooks.state(),role,command.furnitureId,command.action);
      if(!choice)return null;
      const seated=(isLeisureAction(command.action)&&LEISURE[command.action].seated)||['sofaRest','sofaMusic','sofaCall','sofaScroll','officeChairSit','tableRest','tableTalk',
        'tablePlan','youtube','movie','free_tv'].includes(command.action)||
        (command.action==='read_book'&&FURNITURE_BY_ID.get(choice.item.sku)?.shape!=='shelves');
      return {route:choice.route,station:'furniture',furnitureId:choice.item.id,
        furniturePose:choice.pose,furnitureSeat:seated,chairId:dining?.chairId,
        program:command.action==='movie'?command.genre:command.action==='youtube'?'vlog':
          command.action==='free_tv'?'broadcast':undefined};
    }
    // Independent reading and paper study use indoor comfortable seats only.
    const readingSeat=(origin:WalkRoute['from'],prefer: 'officeChair'|'sofa'):HomePresentation|null=>{
      const state=hooks.state();
      const others=[...sessions.values()].flatMap(s=>s.participants.filter(p=>p.role!==role).map(p=>p.packet.home)).filter((h):h is HomePresentation=>!!h);
      const available=(h:HomePresentation)=>!catHomeSeatError(state,role,h)&&!others.some(other=>{
        if(h.station==='officeChair'&&other.station==='officeChair')return true;
        if(h.furnitureId!==undefined&&h.furnitureId===other.chairId)return true;
        if(h.furnitureId===undefined||h.furnitureId!==other.furnitureId)return false;
        if(!other.furnitureSeat||!h.furniturePose||!other.furniturePose)return false;
        return Math.hypot(h.furniturePose.x-other.furniturePose.x,h.furniturePose.z-other.furniturePose.z)<.48;
      });
      for(const station of [prefer,prefer==='sofa'?'officeChair':'sofa'] as const){
        if(!state.furnishing.soldFixtures?.includes(station)){
          const route=walk(origin,homeSeat(station,role).approach);
          const h:HomePresentation|null=route?{station,route}:null;
          if(h&&available(h))return h;
        }
        for(const item of state.furnishing.placed){
          const shape=FURNITURE_BY_ID.get(item.sku)?.shape;
          if(station==='sofa'?!['sofa','corner'].includes(shape??''):shape!=='armchair')continue;
          // A dining chair directly attached to a table is not a reading spot.
          // Only soft armchairs and sofas are automatic reading destinations.

          const seat=furnitureUseLocation(state,role,item.id,'read_book');if(!seat)continue;
          const route=walk(origin,seat.route.path.at(-1)??seat.route.from);if(!route)continue;
          const h:HomePresentation={station:'furniture',route,furnitureId:item.id,furniturePose:seat.pose,furnitureSeat:true};
          if(available(h))return h;
        }
      }
      return null;
    };
    const readFromShelf=(prefer:'officeChair'|'sofa',selectedShelf?:number):HomePresentation|null=>{
      const state=hooks.state();
      const installed=selectedShelf!==undefined||state.furnishing.soldFixtures?.includes('bookcase');
      let pickup:WalkRoute|null;
      if(installed){
        const id=selectedShelf??state.furnishing.placed.find(item=>FURNITURE_BY_ID.get(item.sku)?.shape==='shelves')?.id;
        pickup=id===undefined?null:furnitureUseLocation(state,role,id,'read_book')?.route??null;
      }else pickup=walk(from,LIBRARY_APPROACH);
      if(!pickup)return null;
      const home=readingSeat(pickup.path.at(-1)??pickup.from,prefer);if(!home)return null;
      return {...home,route:{from:pickup.from,path:[...pickup.path,...home.route.path]},pickup:pickup.path.length,pickupMs:installed?0:720};
    };
    if(command.type==='furniture_use'&&command.action==='read_book')return readFromShelf('sofa',command.furnitureId);
    if (command.type === 'study') {
      const material = MATERIAL_BY_ID.get(command.material)!;
      if (material.station) {
        const site = stationById('education', material.station)!;
        const route = planWalk(from, approachFor(site, role), placeObstacles('education'), floorFor('education'));
        return route && { route, station: material.station };
      }
      if (material.channel === 'book') return readFromShelf('officeChair');
      if (material.channel === 'tv') {
        if(hooks.state().furnishing.soldFixtures?.includes('sofa')){
          const sofa=installedTvSeat(hooks.state(),role);
          return sofa&&{station:'furniture',route:sofa.route,furnitureId:sofa.item.id,
            furniturePose:sofa.pose,furnitureSeat:true,program:'lesson',lesson:material.id};
        }
        const route = walk(from, homeSeat('sofa', role).approach);
        return route && { route, station: 'sofa', program: 'lesson', lesson: material.id };
      }
      if (material.channel === 'academy') {
        if (command.computer === 'laptop') {
          const notebook=laptopDesk(hooks.state());
          const route=notebook?(laptopWorkplace(hooks.state(),role)?.route??null):walk(from, stationById('home',HOME_LAPTOP)!.approach);
          return route && { route, station: 'studyLaptop' };
        }
        if(hooks.state().furnishing.soldFixtures?.includes('desk')){
          const deskId=hooks.state().furnishing.placed.find(item=>
            FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku))?.id;
          const desk=deskId!==undefined?
            furnitureUseLocation(hooks.state(),role,deskId,'deskJournal'):null;
          return desk&&{route:desk.route,station:'studyDesk',furnitureId:deskId,
            furniturePose:desk.pose};
        }
        const route = walk(from, points.desk);
        return route && { route, station: 'studyDesk' };
      }
      if (material.skill === 'fitness') {
        const route = walk(from, { x: role === 'vlad' ? -1.59 : -.77, z: 8.68 });
        return route && { route, station: 'studyPractice' };
      }
      return readingSeat(from,'officeChair');
    }
    if (command.type === 'act' && command.actionId in BATH_ACTIONS) {
      const station = BATH_ACTIONS[command.actionId as keyof typeof BATH_ACTIONS];
      const route = walk(from, BATH_FIXTURES[station].approach);
      return route && { route, station };
    }
    if(command.type==='eat'&&command.drinkSeat){const station=command.drinkSeat,state=hooks.state();if(command.furnitureId===undefined&&state.furnishing.soldFixtures?.includes(station as 'sofa'|'officeChair'|'table'))return null;
      if(command.furnitureId!==undefined){const seat=station==='table'?diningLocation(state,role,command.furnitureId):furnitureUseLocation(state,role,command.furnitureId,station==='sofa'?'sofaRest':'officeChairSit');if(!seat||station==='table'&&(!('seated' in seat)||!seat.seated))return null;const pickup=walk(from,dishPickupPoint(state,role));const onward=pickup&&walk(pickup.path.at(-1)??pickup.from,seat.route.path.at(-1)??seat.route.from);return pickup&&onward&&{station:'furniture',furnitureId:seat.item.id,chairId:'chairId' in seat&&typeof seat.chairId==='number'?seat.chairId:undefined,furniturePose:seat.pose,furnitureSeat:true,route:{from:pickup.from,path:[...pickup.path,...onward.path]},pickup:pickup.path.length,pickupMs:650};}
      if(station==='officeChair'&&[...sessions.values()].some(s=>s.participants.some(p=>p.packet.home?.station==='officeChair')))return null;
      const pickup=walk(from,dishPickupPoint(state,role));const onward=pickup&&walk(pickup.path.at(-1)??pickup.from,homeSeat(station,role).approach);
      return pickup&&onward&&{station,route:{from:pickup.from,path:[...pickup.path,...onward.path]},pickup:pickup.path.length,pickupMs:650};}
    if(command.type==='eat_takeout'||command.type==='eat'&&!isGrillRecipe(command.recipe)){
      const state=hooks.state();
      const purchased=command.furnitureId!==undefined||state.furnishing.soldFixtures?.includes('table');
      if(purchased){
        const seat=diningLocation(state,role,command.furnitureId);
        if(!seat)return null;
        return {station:'furniture',route:seat.route,furnitureId:seat.item.id,chairId:seat.chairId,
          furniturePose:seat.pose,furnitureSeat:seat.seated};
      }
      const route=walk(from,homeSeat('table',role).approach);
      return route&&{route,station:'table'};
    }
    if (command.type === 'cook' || command.type === 'eat') {
      if(command.type==='cook'&&!isGrillRecipe(command.recipe)){
        const pantry=walk(from,stationById('home','fridge')!.approach);
        const stove=pantry&&walk(pantry.path.at(-1)??pantry.from,KITCHEN_WORK.stove.position);
        return pantry&&stove&&{station:'kitchenCook',route:{from:pantry.from,path:[...pantry.path,...stove.path]},
          pickup:pantry.path.length,pickupMs:950};
      }
      const station = command.type === 'cook' ? 'grill' : 'yardTable';
      const route = walk(from, station === 'grill' ? GRILL_WORK.position : homeSeat(station, role).approach);
      return route && { route, station };
    }
    if (command.type === 'read_book') return readFromShelf(command.seat??'sofa');
    if((command.type==='movie'||command.type==='youtube'||command.type==='free_tv'||command.type==='console_play')&&
      hooks.state().furnishing.soldFixtures?.includes('sofa')){
      const sofa=installedTvSeat(hooks.state(),role);
      return sofa&&{station:'furniture',route:sofa.route,furnitureId:sofa.item.id,
        furniturePose:sofa.pose,furnitureSeat:true,
        program:command.type==='movie'?command.genre:
          command.type==='youtube'?'vlog':command.type==='free_tv'?'broadcast':undefined,
        consoleGame:command.type==='console_play'?command.game:undefined,
        consoleMatch:command.type==='console_play'&&CONSOLE_GAMES[command.game].mode==='versus'?newConsoleMatch(false,role):undefined};
    }
    const station = command.type==='act'&&command.actionId==='gardenSwingRest'?'gardenSwing':command.type==='act'&&command.actionId==='gardenBenchRest'?'gardenBench':command.type==='act'&&command.actionId==='pergolaRest'?'pergola':command.type==='act'&&['yardLounge','yardHookahSolo'].includes(command.actionId)?'yardTable':command.type === 'act' && command.actionId === 'officeChairSit' ? 'officeChair'
      : command.type === 'act' && command.actionId.startsWith('table') ? 'table' : 'sofa';
    if(station==='officeChair'&&[...sessions.values()].some(s=>s.participants.some(p=>p.packet.home?.station==='officeChair')))return null;
    const route = walk(from, homeSeat(station, role).approach);
    if (!route) return null;
    const program = command.type === 'free_tv' ? 'broadcast' : command.type === 'movie' ? command.genre
      : command.type === 'youtube' ? YOUTUBE[Math.floor(Math.random() * YOUTUBE.length)]
      : undefined;
    return { route, station, program,consoleGame:command.type==='console_play'?command.game:undefined,consoleMatch:command.type==='console_play'&&CONSOLE_GAMES[command.game].mode==='versus'?newConsoleMatch(false,role):undefined };
  }

  // A device confirms its own resident only. Until that confirmation we
  // have no authoritative position along a gated walk.
  function participantElapsed(session:Session,role:CharacterId):number{
    if(session.activeAt!==null)return Infinity;
    if(session.arrivalReady)return session.arrivalReady.has(role)?Infinity:0;
    return Math.max(0,now()-session.started)/hooks.timeScale;
  }

  function clearRestDrink(member:Participant){if(member.restDrink){clearTimer(member.restDrink.timer);member.restDrink=undefined;}}
  function end(session: Session, outcome: 'cancelled' | 'failed', message: string) {
    clearTimer(session.timer);
    for(const member of session.participants)clearRestDrink(member);
    for (const {role,packet} of session.participants) {
      if(sessions.get(role)!==session)continue;
      sessions.delete(role);
      hooks.all({ type: 'task_ended', role, taskId: packet.taskId, outcome, message });
    }
  }

  function complete(session: Session) {
    if (session.participants.some(({role,socket}) => sessions.get(role) !== session ||
        hooks.socket(role) !== socket || socket.readyState !== WebSocket.OPEN)) {
      end(session, 'cancelled', 'Просмотр или занятие прервано'); return;
    }
    if(session.cooperation){completeSocial(session);return;}
    if(residenceRest(session.plan.command)){
      const member=session.participants[0],next=structuredClone(hooks.state()),route=member.packet.home!.route;
      if(next.world.places[member.role]!==residenceRest(session.plan.command)!.place){end(session,'cancelled','Визит завершён');return;}
      Object.assign(next.characters[member.role],route.path.at(-1)??route.from,{pose:'idle'});next.revision++;
      try{hooks.save(next);}catch{end(session,'failed','Не удалось сохранить отдых');return;}
      sessions.delete(member.role);broadcastSnapshot();hooks.all({type:'task_ended',role:member.role,taskId:member.packet.taskId,outcome:'completed',message:'Посиделки завершены'});return;
    }
    if(session.plan.command.type==='guest_beauty'){const member=session.participants[0],before=hooks.state(),next=structuredClone(before);if(!finishHomeBeauty(next,member.role,member.packet.taskId)){cancel(member.role,'Уход не завершён');return;}const h=member.packet.home!;Object.assign(next.characters[member.role],h.route.path.at(-1)??h.route.from,{pose:'idle'});next.revision++;try{hooks.save(next);}catch{end(session,'failed','Не удалось сохранить уход');return;}sessions.delete(member.role);broadcastSnapshot();hooks.all({type:'task_ended',role:member.role,taskId:member.packet.taskId,outcome:'completed',message:'Марафет готов!',effects:gains(before,next,member.role)});return;}
    if(session.plan.command.type==='guest_greet'){const member=session.participants[0],before=hooks.state(),next=structuredClone(before);if(!finishGuestGreeting(next,member.role,member.packet.taskId)){cancel(member.role,'Приветствие не завершено');return;}const h=member.packet.home!;Object.assign(next.characters[member.role],h.route.path.at(-1)??h.route.from,{pose:'idle'});next.revision++;try{hooks.save(next);}catch{end(session,'failed','Не удалось сохранить приветствие');return;}sessions.delete(member.role);broadcastSnapshot();hooks.all({type:'task_ended',role:member.role,taskId:member.packet.taskId,outcome:'completed',message:'Дружеское приветствие',effects:gains(before,next,member.role)});return;}
    if((session.plan.command.type==='serve_work_coffee'||session.plan.command.type==='serve_work_drink')&&hooks.socket(otherResident(session.participants[0].role))?.readyState!==WebSocket.OPEN){end(session,'cancelled','Партнёр вышел из игры');return;}
    const before = hooks.state();
    let next = before;
    const results: { message: string }[] = [];
    for (const { role, packet, wish } of session.participants) {
      const result = session.study ? (() => {
        const state = structuredClone(next);
        const message = completeStudy(state, role, session.study!.material, Math.floor(hooks.gameTime()));
        state.revision++;
        return { ok: true as const, state, message };
      })() : evaluateTask(next, role, (packet.home?.furnitureId!==undefined&&
        (session.plan.command.type==='eat'||session.plan.command.type==='eat_takeout'))
        ? {...session.plan.command,furnitureId:packet.home.furnitureId}
        : session.plan.command, session.participants.length === 2);
      if (!result.ok) { end(session, 'failed', result.reason); return; }
      const route = packet.home!.route;
      const seat = packet.home!.station;
      const seated = seat==='furniture' ? packet.home!.furnitureSeat===true&&session.plan.command.type!=='vanity_care':
        (seat !== 'officeChair'||session.plan.command.type==='eat'&&!!session.plan.command.drinkSeat) && HOME_SEATS.some(item => item === seat);
      Object.assign(result.state.characters[role], route.path.at(-1) ?? route.from,
        { pose: seated ? 'sit' : 'idle' });
      if (!session.study && (!packet.automatic||session.plan.command.type==='cook'))
        awardActivity(result.state, role, session.plan.command, session.plan.label);
      if(session.plan.command.type==='cook'){
        const earned=result.state.education.characters[role].xp.cooking -
          next.education.characters[role].xp.cooking;
        if(earned>0)result.message+=' · 🍲 Кулинария +'+earned+' XP';
      }
      if(!session.study&&!packet.automatic){result.message+=creditHolidayPlan(result.state,role,session.plan.command);result.message+=creditHobby(result.state,role,session.plan.command);result.message+=creditLifeEvent(result.state,role,session.plan.command);}
      if(!session.study&&session.participants.length===1)creditFamilyCare(result.state,next,role,session.plan.command);
      recordCompletedActivity(result.state,role,session.plan.command);
      recordDailyCompletion(result.state,role,session.plan.command);
      result.message+=fulfillWish(result.state,role,wish,next);
      next = result.state;
      completeGuestMedia(next,role,packet.taskId);completeGuestKitchen(next,role,packet.taskId);
      if(session.plan.command.type==='console_play'&&session.plan.command.guest&&CONSOLE_GAMES[session.plan.command.game].mode==='coop')result.message+=' · Совместный уровень пройден!';
      if(session.plan.command.type==='console_play'&&packet.home?.consoleMatch)result.message+=' · Победитель: '+consoleMatchWinner(packet.home.consoleMatch);
      results.push(result);
    }
    const media=session.plan.command;
    if(session.participants.length===2&&(media.type==='movie'||media.type==='youtube')&&(media.food||media.type==='movie'&&media.selection)){
      const action=media.type==='movie'?'film':'youtube';
      addRelationship(next,SOCIAL_BY_ID.get(action)!,0);
      creditWeekendTogether(next,action);
      const celebrated=creditCelebration(next,action);
      const evening=advanceSharedEvening(next,action,undefined);
            const event=session.participants.some(p=>p.packet.automatic)?'':creditLifeEvent(next,session.participants[0].role,{type:'together',action},true)+creditHolidayPlan(next,session.participants[0].role,{type:'together',action},true);
      for(const result of results)result.message+=event+evening+(celebrated.length?' · 🎉 '+celebrated.join(', '):'');
    }
    try { hooks.save(next); }
    catch { end(session, 'failed', 'Не удалось сохранить результат'); return; }
    broadcastSnapshot();
    session.participants.forEach(({role,packet},i) => {
      sessions.delete(role);
      hooks.all({ type: 'task_ended', role, taskId: packet.taskId, outcome: 'completed',
        message: results[i].message, effects: gains(before,next,role) });
    });
    const command = session.plan.command;
    if (command.type === 'act' && command.actionId === 'toiletUse') {
      const { role, socket } = session.participants[0];
      start([role], planTask({ type: 'act', actionId: 'wcWash' })!, socket, true);
    }
  }

  function socialHomes(session:Session):Record<CharacterId,HomePresentation> {
    return Object.fromEntries(session.participants.map(p=>[p.role,p.packet.home!])) as Record<CharacterId,HomePresentation>;
  }
  function completeSocial(session:Session) {
    const before=hooks.state(), roles=session.participants.map(p=>p.role);
    const command=session.plan.command as SocialIntent;
    const {from,choice}=session.cooperation!;
    const result=completeTogether(before,from,command,roles,choice,socialHomes(session),true,session.bowling,session.hockey,session.pool,session.table);
    if(!result.ok){end(session,'failed',result.reason);return;}
    if(snowPair(command.action)?.action==='snowTube'){
      const runs=session.participants.flatMap(p=>p.packet.home?.snowTubeRun?[{role:p.role,run:p.packet.home.snowTubeRun}]:[]);
      if(runs.length===2)result.message+=' · '+snowTubeRaceSummary(runs);
    }
    if(session.snowCues){
      const scores=roles.map(role=>session.snowCues?.[role]?.size??0);
      if(scores.some(Boolean)){
        result.message+=' · Точность '+scores.map((score,i)=>(roles[i]==='vlad'?'Влад ':'Алина ')+score+'/3').join(' · ');
      }
    }
    if(session.finishedTogether&&roles.length===1){
      const completedMoment=session.cooperation?.moment;
      addRelationship(result.state,SOCIAL_BY_ID.get(command.action)!,choice,!!completedMoment);
      if(completedMoment)result.message+=momentReward(result.state,from,completedMoment);
      result.message+=advanceSharedEvening(result.state,command.action,command.item);
    }
    if(!session.participants[0]?.packet.automatic&&(roles.length===2||session.finishedTogether)){
      creditWeekendTogether(result.state,command.action,command.item);
      result.message+=creditHolidayPlan(result.state,from,command,true);const celebrated=creditCelebration(result.state,command.action);if(celebrated.length)result.message+=' · 🎉 '+celebrated.join(', ');
      for(const role of roles)result.message+=creditHobby(result.state,role,command);
      result.message+=creditLifeEvent(result.state,from,command,true);
    }
    for(const {role,wish} of session.participants){recordCompletedActivity(result.state,role,command);result.message+=fulfillWish(result.state,role,wish,before);}
    try{hooks.save(result.state);}
    catch{end(session,'failed','Не удалось сохранить совместное занятие');return;}
    broadcastSnapshot();
    for(const {role,packet} of session.participants){
      sessions.delete(role);
      hooks.all({type:'task_ended',role,taskId:packet.taskId,outcome:'completed',message:result.message,effects:gains(before,result.state,role)});
    }
  }

  function restAction(command:TimedCommand,home?:HomePresentation){
    return command.type==='local_activity'?command.action:command.type==='act'?command.actionId:command.type==='furniture_use'?command.action:command.type==='together'&&['yardRest','yardHookah','pergolaTogether','gardenBenchTogether144','gardenSwingTogether144'].includes(command.action)?command.action:home?.pair?.item;
  }
  function restStrength(session:Session){return Math.min(1,Math.max(0,(now()-session.activeAt!)/session.duration));}
  function accrueRest(state:GameState,session:Session,member:Participant,strength:number){
    const paid=member.restPaid??0,delta=Math.max(0,strength-paid);
    const needs=state.characters[member.role],reward=residenceRest(session.plan.command)?{energy:3,fun:5,comfort:12,mood:4}:freeRestReward(restAction(session.plan.command,member.packet.home));
    for(const key of ['energy','fun','comfort','mood'] as const){
      const amount=(reward[key]??0)*delta;
      needs[key]=Math.min(100,Math.max(0,needs[key]+amount));
    }
  }
  function tickRest(session:Session){
    if(session.activeAt===null||!session.participants.length)return;
    const strength=restStrength(session),before=hooks.state(),next=structuredClone(before);
    const active=session.participants.filter(p=>sessions.get(p.role)===session),members=active.filter(p=>(p.restPaid??0)<strength);
    const residence=residenceRest(session.plan.command);
    let changed=members.length>0;
    for(const member of members)accrueRest(next,session,member,strength);
    if(residence)for(const member of active){
      if(next.world.places[member.role]!==residence.place)continue;
      const id=residentialContact(residence.place)!,old=residentialGathering(next,id);
      joinResidentialGathering(next,member.role);
      if(old!==residentialGathering(next,id))changed=true;
      if(strength>=.75&&creditResidentialCompany(next,member.role))changed=true;
      if(creditResidentialTv(next,member.role))changed=true;
    }
    if(changed){next.revision++;try{hooks.save(next);for(const member of members)member.restPaid=strength;broadcastSnapshot();}catch{/* Retry the unpaid portion; never grant it twice. */}}
    if(active.length&&(residence||active.some(p=>(p.restPaid??0)<1)))session.timer=schedule(()=>tickRest(session),residence?5000:Math.min(5000,Math.max(1000,session.duration-(now()-session.activeAt))));
  }
  function mediaCommand(genre:MediaGenre,food?:MediaFood,selection?:MediaSelection):TimedCommand {
    return genre==='youtube'?{type:'youtube',food}:{type:'movie',genre,food,selection};
  }
  function foodCount(state:GameState,food:MediaFood){
    return state.readyFood.filter(b=>b.kind===mediaFoodKind(food)&&b.item===food&&(b.kind==='takeout'||b.storage==='table')&&b.expiresAt>hooks.gameTime()).reduce((n,b)=>n+b.portions,0);
  }
  function serveMediaFood(session:Session,food:MediaFood){
    const before=hooks.state();
    let next=before;
    const served:Participant[]=[];
    for(const member of session.participants){
      const result=applyTvFood(next,member.role,food);
      if(result.ok){const meal=mediaFoodKind(food)==='meal'?{type:'eat' as const,recipe:food as RecipeId}:{type:'eat_takeout' as const,item:food as TakeoutId};const wish=wishAtStart(next,member.role,meal);if(wish?.id==='favorite-meal')fulfillWish(result.state,member.role,wish,next);next=result.state;recordDailyCompletion(next,member.role,meal);served.push(member);}
      else error(member.socket,result.reason);
    }
    if(served.length){
      try{hooks.save(next);broadcastSnapshot();
        for(const member of served)hooks.all({type:'need_gain',role:member.role,label:mediaFoodInfo(food).name,effects:gains(before,next,member.role)});
      }catch{for(const member of served)error(member.socket,'Не удалось сохранить приём пищи');}
    }
    for(const member of session.participants)if(member.packet.home){
      delete member.packet.home.food;delete member.packet.home.foodMs;
      hooks.all({type:'tv_food_done',role:member.role,taskId:member.packet.taskId});
    }
  }
  function start(roles: CharacterId[], plan: TaskPlan, initiator: WebSocket, automatic = false, cooperation?:Cooperation) {
    const command = plan.command;
    const residence=residenceRest(command);
    if(residence&&(automatic||roles.length!==1||hooks.state().world.places[roles[0]]!==residence.place)){if(!automatic)error(initiator,'Сначала приди в этот дом');return;}
    if(command.type==='guest_beauty'&&(automatic||roles.length!==1||!planHomeBeauty(hooks.state(),roles[0],command.contact,command.care))){if(!automatic)error(initiator,'Подруга пока не готова к домашнему уходу');return;}
    if(command.type==='guest_greet'&&(automatic||roles.length!==1||!planGuestGreeting(hooks.state(),roles[0],command.contact))){if(!automatic)error(initiator,'Друг пока не готов к приветствию');return;}
    if(command.type==='act'&&command.guest&&(automatic||roles.length!==1||!guestHookahReady(hooks.state(),roles[0],command.guest))){if(!automatic)error(initiator,'Гость ещё не готов к посиделкам на веранде');return;}
    if(guestKitchenReserved(hooks.state())&&plan.resource==='kitchen'&&!(command.type==='cook'&&command.withMom&&roles.length===1&&guestKitchenCanCook(hooks.state(),roles[0],command.recipe))){if(!automatic)error(initiator,'Мама сейчас готовит на кухне');return;}
    if(command.type==='console_play'&&command.guest&&(automatic||roles.length!==1||!guestConsoleReady(hooks.state(),roles[0],command.guest,command.game))){if(!automatic)error(initiator,'Гость ещё не готов к игре');return;}
    const food=(command.type==='movie'||command.type==='youtube')?command.food:undefined;
    if(food&&foodCount(hooks.state(),food)<roles.length){if(!automatic)error(initiator,'Недостаточно свежих порций');return;}
    const sharedMedia=roles.length===2&&(command.type==='movie'||command.type==='youtube');
    if(sharedMedia&&!hasHomeTvSeat(hooks.state(),true)){if(!automatic)error(initiator,'Нужен диван на двоих перед телевизором');return;}
    const material = command.type === 'study' ? MATERIAL_BY_ID.get(command.material) : undefined;
    const denial = command.type==='together'&&cooperation?cooperationDenial(hooks.state(),cooperation.from,command):taskAccessError(hooks.state(), command);
    if (denial) { if (!automatic) error(initiator, denial); return; }
    const soloFloat=roles.length===1&&command.type==='furniture_use'&&command.action==='poolFloat';
    const resource = soloFloat?plan.resource+':float:'+roles[0]:plan.resource;
    const shareSeat=(session:Session)=>{
      const other=session.plan.command;
      if(roles.length!==1||session.participants.length!==1||session.participants[0].role===roles[0]||command.type!=='furniture_use'||other.type!=='furniture_use'||command.furnitureId!==other.furnitureId||command.action!==other.action)return false;
      if(command.action==='sofaRest'){const item=hooks.state().furnishing.placed.find(i=>i.id===command.furnitureId),spec=item&&FURNITURE_BY_ID.get(item.sku);return !!spec&&['sofa','corner'].includes(spec.shape)&&spec.width>=1.8;}
      if(command.action==='tableRest'){const a=diningLocation(hooks.state(),roles[0],command.furnitureId),b=diningLocation(hooks.state(),session.participants[0].role,command.furnitureId);return !!a?.seated&&!!b?.seated&&'chairId' in a&&'chairId' in b&&a.chairId!==b.chairId;}
      return false;
    };
    const occupant = [...sessions.values()].find(session => !shareSeat(session)&&resource&&(session.plan.resource===resource||(!soloFloat&&session.plan.resource?.startsWith(resource+':float:'))||(soloFloat&&session.plan.resource===plan.resource&&session.participants.some(p=>p.packet.home?.pair?.item!=='poolFloat'||p.role===roles[0]))));
    if ((occupant && (automatic || !occupant.participants[0].packet.automatic)) ||
        (resource !== null && hooks.resourceBusy(resource))) {
      if (!automatic) error(initiator, 'Это место сейчас занято вторым игроком');
      return;
    }
    if (roles.some(role => !available(role) || !material && !cooperation && (residence?hooks.state().world.places[role]!==residence.place:lakeRest(command)?!lakeRestAccess(hooks.state(),role,command):seaSoloRest(command)?!seaRestAccess(hooks.state(),role):snowSoloTub(command)?!snowAccess(hooks.state(),role):resortSoloRest(command)?!resortAccess(hooks.state(),role):hooks.state().world.places[role] !== 'home'))) {
      if (!automatic) error(initiator, 'Для занятия нужно быть свободным и находиться в нужной локации'); return;
    }
    // Reject impossible pair routes before touching ongoing leisure or pet routines.
    // A failed invitation must leave both residents and their animals undisturbed.
    let pair=command.type==='together'&&cooperation?pairScenes(hooks.state(),cooperation.from,command):undefined;
    if(cooperation&&!pair){
      error(initiator,'Не удалось найти два свободных подхода');
      return;
    }
    const profile = hooks.state().education.characters[roles[0]];
    const study = material && { material, start: 0, previous: profile.studied[material.id]?.minutes ?? 0,
      minutes: studyMinutes(profile, material),
      questions: studyQuestions(material, profile.enrollments[material.id]?.attended ??
        profile.studied[material.id]?.completions ?? 0), correct: 0, lastAnswer: 0 };
    const mediaOffset=command.type==='movie'&&command.selection&&!food?Math.min(...roles.map(r=>bookmarkFor(hooks.state(),r,command.selection!))):0;
    let duration = Math.max(15, Math.round((study ? study.minutes / GAME_MINUTES_PER_REAL_SECOND * 1000 : (plan.durationMs-mediaOffset*1000)/fitnessTaskSpeed(hooks.state(),roles[0],command)) * hooks.timeScale));
    const participants: Participant[] = [];
    const beforePreparation=roles.map(role=>({x:hooks.state().characters[role].x,z:hooks.state().characters[role].z}));
    for(const role of roles) hooks.prepare(role,resource==='tv');
    // Stopping a manually ordered walk advances the resident to their actual
    // position. A pair route planned before that must not start from a stale
    // waypoint. Recompute only when one of those positions really changed.
    if(cooperation&&command.type==='together'&&roles.some((role,i)=>{
      const current=hooks.state().characters[role];
      return current.x!==beforePreparation[i].x||current.z!==beforePreparation[i].z;
    })){
      pair=pairScenes(hooks.state(),cooperation.from,command)??undefined;
      if(!pair){error(initiator,'Не удалось найти подход после остановки движения');return;}
    }
    const mediaPair=sharedMedia&&hooks.state().furnishing.soldFixtures?.includes('sofa')
      ?pairScenes(hooks.state(),roles[0],{type:'together',action:command.type==='movie'?'film':'youtube',item:command.type==='movie'?command.genre:undefined}):undefined;
    if(sharedMedia&&hooks.state().furnishing.soldFixtures?.includes('sofa')&&!mediaPair){
      if(!automatic)error(initiator,'Не удалось найти два свободных подхода к дивану');return;
    }
    for (const role of roles) {
      const reason = material && studyDenial(hooks.state(), role, material, hooks.gameTime());
      if (reason) { error(initiator, reason); return; }
      let home = pair?.[role]??(mediaPair?{...mediaPair[role],pair:undefined}:presentation(role, command));
      if(home?.beauty)duration=Math.ceil((beautyDurationMinutes(home.beauty)/GAME_MINUTES_PER_REAL_SECOND*1000+1200)*hooks.timeScale);
      if(home?.greeting)duration=Math.ceil((greetingDurationMinutes(home.greeting)/GAME_MINUTES_PER_REAL_SECOND*1000+1200)*hooks.timeScale);
      if(home&&command.type==='console_play'&&command.guest&&home.consoleMatch)home.consoleMatch.blueLabel=GUEST_CONSOLE_LABELS[command.guest];
      if(home&&food&&mediaFoodKind(food)==='meal'){const state=hooks.state(),from=state.characters[role],obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed),pickup=planWalk(from,dishPickupPoint(state,role),obstacles,HOME_WORLD_FLOOR);const onward=pickup&&planWalk(pickup.path.at(-1)??pickup.from,home.route.path.at(-1)??home.route.from,obstacles,HOME_WORLD_FLOOR);home=pickup&&onward?{...home,route:{from:pickup.from,path:[...pickup.path,...onward.path]},pickup:pickup.path.length,pickupMs:650}:null;}
      if (!home) {
        const meal=command.type==='eat_takeout'||command.type==='eat'&&!command.drinkSeat&&!isGrillRecipe(command.recipe);
        if(meal){if(!automatic)error(initiator,'Поставь обеденный стол, к которому можно подойти');return;}
        const tableAction=command.type==='furniture_use'&&['tableRest','tableTalk','tablePlan'].includes(command.action);
        if (!automatic) error(initiator,tableAction?'Поставь рядом доступный стул лицом к столу':'Не удалось найти свободный маршрут');
        return;
      }
      // The table and its chair are distinct objects; direct chair rest
      // must not overlap a diner already occupying that chair (or vice versa).
      const conflict=(other:HomePresentation)=>{
        const chairKey=(h:HomePresentation)=>h.chairId??(h.furnitureSeat&&h.furnitureId!==undefined&&['chair','stool','armchair','bench','ottoman'].includes(FURNITURE_BY_ID.get(hooks.state().furnishing.placed.find(i=>i.id===h.furnitureId)?.sku??'')?.shape??'')?h.furnitureId:undefined);
        const chair=chairKey(home);
        if(chair!==undefined&&chairKey(other)===chair)return true;
        if(home.station==='officeChair'&&other.station==='officeChair')return true;
        if(home.furnitureId===undefined||home.furnitureId!==other.furnitureId||!home.furnitureSeat||!other.furnitureSeat)return false;
        const spec=FURNITURE_BY_ID.get(hooks.state().furnishing.placed.find(i=>i.id===home.furnitureId)?.sku??'');
        return !!spec&&['sofa','corner'].includes(spec.shape)&&(spec.width<1.8||
          (!!home.furniturePose&&!!other.furniturePose&&Math.hypot(home.furniturePose.x-other.furniturePose.x,home.furniturePose.z-other.furniturePose.z)<.48));
      };
      if([...sessions.values()].some(s=>s!==occupant&&s.participants.some(p=>p.role!==role&&p.packet.home&&conflict(p.packet.home)))||
        participants.some(p=>p.packet.home&&conflict(p.packet.home))){
        if(!automatic)error(initiator,'Это место уже занято другим персонажем');return;
      }
      if(guestSofaReserved(hooks.state())&&(home.station==='sofa'||home.pair?.seat==='sofa')){if(!automatic)error(initiator,'Диван занят гостем');return;}
      const catReason=residence?undefined:catHomeSeatError(hooks.state(),role,home);
      if(catReason){if(!automatic)error(initiator,catReason);return;}
      if(command.type==='movie'&&command.selection){home.mediaSelection=command.selection;home.mediaOffset=mediaOffset;}
      if(food){home.food=food;home.foodMs=Math.min(duration,TV_FOOD_SECONDS*1000*hooks.timeScale);if(command.type==='youtube')home.program='vlog';}
      if (study?.questions[0]) home.question = study.questions[0];
      const before = hooks.state();
      // Resort rest is routed by this session. Validate the destination, not the pre-walk position.
      const validation=resortSoloRest(command)||snowSoloTub(command)||seaSoloRest(command)||lakeRest(command)?structuredClone(before):before;
      if(validation!==before)Object.assign(validation.characters[role],home.route.path.at(-1)??home.route.from);
      const result = material || cooperation || residence || command.type==='guest_beauty' || command.type==='guest_greet' ? undefined : evaluateTask(validation, role, command, roles.length === 2);
      if (result && !result.ok) { if (!automatic) error(initiator, result.reason); return; }
      const effects = !result ? undefined : isEntertainment(command) ? entertainmentReward(command, roles.length === 2,electronicsModel(before,role,"tv").bonus,electronicsModel(before,role,"tv").comfort)
        : command.type === 'act' && command.actionId === 'bathTeeth' ? {hygiene:20}
        : command.type === 'act' && command.actionId === 'bathShower' ? {hygiene:80}
        : gains(before,result.state,role);
      participants.push({ wish:automatic?undefined:wishAtStart(before,role,command), role, socket: hooks.socket(role)!, arriveMs: 1000*length(home.route)/HOME_WALK_SPEED+(home.pickupMs??0)+(home.pair?.offsetMs??0),
        packet: { type: 'task_started', role, taskId: hooks.nextId(), command, label: plan.label,
          durationMs: duration, home, effects, automatic } });
    }
    if (occupant) cancel(occupant.participants[0].role,'Место освободилось для игрока');
    hooks.releaseIdle?.(resource,participants.map(p=>p.packet.home!));
    // Pause a pet only after both routes and all participant checks are valid.
    if (cooperation && command.type === 'together') {
      const pet = socialPet(command);
      if (pet) hooks.pausePet?.(pet);
    }
    if(command.type==='together'&&snowPair(command.action)?.action==='snowTube')
      for(const p of participants)if(p.packet.home)p.packet.home.snowTubeRun=newSnowTubeRun();
    const travel = Math.max(0,...participants.map(p => p.arriveMs));
    const story=command.type==='together'&&cooperation&&command.moment
      ?familyMoments(hooks.state(),cooperation.from).find(m=>m.id===command.moment):undefined;
    const freeRest=!automatic&&(!!residence||participants.every(p=>isFreeLeisureRest(restAction(command,p.packet.home))));
    const restDuration=freeRest&&!kitchenRest(command)?Math.max(15,Math.round(FREE_REST_SECONDS*1000*hooks.timeScale)):duration;
    if(freeRest)for(const p of participants){p.packet.durationMs=restDuration;p.packet.effects=residence?{energy:3,fun:5,comfort:12,mood:4}:freeRestReward(restAction(command,p.packet.home));}
    const snow=command.type==='together'&&!!snowPair(command.action)||snowSoloTub(command);
    const sea=seaSoloRest(command)||command.type==='together'&&!!seaPair(command.action);
    const gate=!!residence||command.type==='guest_beauty'||command.type==='guest_greet'||sea||snow||lakeRest(command)||command.type==='together'&&(isResortMassage(resortPairRest(command.action)?.action)||command.action==='resortFloatingBreakfastTogether')||command.type==='together'&&command.action==='lakeGatherTogether'||(participants.length===2?hooks.requirePairArrival===true:hooks.requireSoloArrival===true);
    if(gate)for(const p of participants)p.packet.arrivalGroup=participants.length===1?-p.packet.taskId:participants[0].packet.taskId;
    const activate=()=>{
        if(session.activeAt!==null||participants.some(p=>sessions.get(p.role)!==session||hooks.socket(p.role)!==p.socket||p.socket.readyState!==WebSocket.OPEN))return;
        if(session.arrivalReady&&session.arrivalReady.size!==participants.length)return;
        if(cooperation&&command.type==='together'){
          const reason=cooperationDenial(hooks.state(),cooperation.from,command);
          if(reason){cancel(cooperation.from,reason);return;}
        }
        if(residence){
          if(hooks.state().world.places[roles[0]]!==residence.place){cancel(roles[0],'Визит завершён');return;}
          const wait=travel*hooks.timeScale-(now()-session.started);
          if(wait>40){clearTimer(session.timer);session.timer=schedule(activate,Math.ceil(wait));return;}
        }
        if((sea||snow)&&now()-session.started<travel-40){
          clearTimer(session.timer);session.timer=schedule(activate,Math.ceil(travel-(now()-session.started)));return;
        }
        if(command.type==='act'&&command.guest&&!guestHookahReady(hooks.state(),roles[0],command.guest)){end(session,'cancelled','Гость уже ушёл с веранды');return;}
        if(command.type==='cook'&&command.withMom&&!guestKitchenCanCook(hooks.state(),roles[0],command.recipe)){end(session,'cancelled','Мама не готова к совместной готовке');return;}
        if(command.type==='console_play'&&command.guest&&!guestConsoleReady(hooks.state(),roles[0],command.guest,command.game)){end(session,'cancelled','Гость уже не может играть');return;}
        if(command.type==='guest_beauty'){const member=participants[0],b=member.packet.home?.beauty,next=structuredClone(hooks.state());if(!b||!beginHomeBeauty(next,b,member.packet.taskId)){end(session,'cancelled','Гостья или место изменились');return;}next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{end(session,'failed','Не удалось начать уход');return;}}
        if(command.type==='guest_greet'){const member=participants[0],g=member.packet.home?.greeting,next=structuredClone(hooks.state());if(!g||!beginGuestGreeting(next,g,member.packet.taskId)){end(session,'cancelled','Гость или место встречи изменились');return;}next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{end(session,'failed','Не удалось начать приветствие');return;}}
        if(residence){
          const member=participants[0],next=structuredClone(hooks.state()),route=member.packet.home!.route;
          Object.assign(next.characters[member.role],route.path.at(-1)??route.from,{pose:'sit'});joinResidentialGathering(next,member.role);next.revision++;
          try{hooks.save(next);}catch{end(session,'failed','Не удалось занять место');return;}
        }
        clearTimer(session.timer);
        session.activeAt = now();
        if(residence)broadcastSnapshot();
        for (const {role,packet} of participants) {
          hooks.all({ type: 'task_active', role, taskId: packet.taskId, elapsedMs: 0 });
        }
        if(session.freeRest&&resortSoloRest(command)&&command.type==='local_activity'){const item=resortRestRefreshment(command.action);if(item){const member=participants[0];orderRestDrink(member.role,member.socket,{taskId:member.packet.taskId,drink:item});}}
        if(lakeRest(command)&&command.type==='local_activity'){const meal=lakeSeatedMeal(command.action);if(meal){const member=participants[0];orderRestDrink(member.role,member.socket,{taskId:member.packet.taskId,drink:meal});}}
        if(command.type==='together'&&command.manual&&(command.action==='venueJenga'||command.action==='venueDarts'||command.action==='venueGallery'||command.action==='venueArchery'||command.action==='venueDance'||command.action==='venueGladiator'||command.action==='leisureTogether')){
          session.table=command.action==='venueJenga'?newJenga(hooks.nextId(),cooperation!.from):command.action==='venueGallery'?newGallery(hooks.nextId(),cooperation!.from):command.action==='venueArchery'?newArchery(hooks.nextId(),cooperation!.from):command.action==='venueDance'?newDance(hooks.nextId(),cooperation!.from):command.action==='venueGladiator'?newGladiator(hooks.nextId(),cooperation!.from):newDarts(hooks.nextId(),cooperation!.from,command.action==='venueDarts'?'arena-darts':command.item!);hooks.all({type:'table_state',match:session.table});
          const tick=()=>{if(session.participants.some(p=>sessions.get(p.role)!==session||hooks.socket(p.role)!==p.socket||p.socket.readyState!==WebSocket.OPEN)){end(session,'cancelled','Партнёр отключился');return;}const m=session.table!;stepTable(m);if(m.finished){hooks.all({type:'table_state',match:m});complete(session);return;}if(m.tick*TABLE_STEP>=TABLE_LIMIT){cancel(cooperation!.from,'Время партии истекло');return;}if(m.tick%2===0)hooks.all({type:'table_state',match:m});session.timer=schedule(tick,TABLE_STEP);};session.timer=schedule(tick,TABLE_STEP);
        }else if(command.type==='together'&&command.manual&&command.action==='venueBilliards'){
          session.pool=newPool(hooks.nextId(),cooperation!.from);hooks.all({type:'pool_state',match:session.pool});
          const tick=()=>{if(session.participants.some(p=>sessions.get(p.role)!==session||hooks.socket(p.role)!==p.socket||p.socket.readyState!==WebSocket.OPEN)){end(session,'cancelled','Партнёр отключился');return;}const m=session.pool!,wasMoving=m.moving;stepPool(m);if(m.finished){hooks.all({type:'pool_state',match:m});complete(session);return;}if(m.tick>=POOL_LIMIT/POOL_STEP){cancel(cooperation!.from,'Время партии истекло');return;}if(wasMoving&&(m.tick%2===0||!m.moving)||m.tick%40===0)hooks.all({type:'pool_state',match:m});session.timer=schedule(tick,POOL_STEP*1000);};session.timer=schedule(tick,POOL_STEP*1000);
        }else if(command.type==='together'&&command.manual&&command.action==='venueHockey'){
          session.hockey=newHockey(hooks.nextId());session.hockeyControls=hockeyControls();hooks.all({type:'hockey_state',match:session.hockey});
          const tick=()=>{if(session.participants.some(p=>sessions.get(p.role)!==session||hooks.socket(p.role)!==p.socket||p.socket.readyState!==WebSocket.OPEN)){end(session,'cancelled','Партнёр отключился');return;}stepHockey(session.hockey!,session.hockeyControls!);if(session.hockey!.finished){hooks.all({type:'hockey_state',match:session.hockey!});complete(session);return;}if(session.hockey!.tick%2===0)hooks.all({type:'hockey_state',match:session.hockey!});session.timer=schedule(tick,HOCKEY_STEP*1000);};session.timer=schedule(tick,HOCKEY_STEP*1000);
        }else if(command.type==='together'&&command.manual){session.bowling=newBowling(hooks.nextId(),cooperation!.from);hooks.all({type:'bowling_state',match:session.bowling});session.timer=schedule(()=>cancel(cooperation!.from,'Время ручной партии истекло'),300000*hooks.timeScale);}
        else if (study) {
          study.start = hooks.gameTime();
          const tick = () => {
            const elapsed = studyElapsed(session);
            sendProgress(session, elapsed);
            if (elapsed >= study.minutes && study.correct === study.questions.length) complete(session);
            else if (elapsed > study.minutes + 8) end(session, 'failed', 'Занятие закончено. Для зачёта нужен ответ');
            else session.timer = schedule(tick, 500);
          };
          tick();
        } else if(session.freeRest)session.timer=schedule(()=>tickRest(session),Math.min(5000,session.duration));
        else if(food){
          const mealMs=Math.min(session.duration,Math.round(TV_FOOD_SECONDS*1000*hooks.timeScale));
          session.timer=schedule(()=>{
            serveMediaFood(session,food);
            const remaining=session.duration-mealMs;
            if(remaining>0)session.timer=schedule(()=>complete(session),remaining);else complete(session);
          },mealMs);
        }else session.timer = schedule(() => complete(session), session.duration);
    };
    const session: Session = { mediaOffset,plan: { ...plan, resource }, participants, started: now(), activeAt: null, study,freeRest,
      cooperation:cooperation?{...cooperation,moment:story}:undefined,
      duration:restDuration, arrivalReady:gate?new Set<CharacterId>():undefined, activate,
      timer:gate?schedule(()=>{const first=participants[0];if(sessions.get(first.role)===session&&session.activeAt===null)cancel(first.role,participants.length===2?'Не удалось добраться до места вдвоём. Освободите проход и повторите.':'Не удалось добраться до места. Освободи проход и повтори.',first.packet.taskId);},Math.max(45000,Math.round(travel*hooks.timeScale)+30000)):schedule(activate,Math.round(travel*hooks.timeScale)) };
    for (const participant of participants) {
      sessions.set(participant.role, session);
      hooks.all(participant.packet);
    }
    return true;
  }

  function confirmArrival(role:CharacterId,socket:WebSocket,taskId:unknown,group:unknown):void{
    const session=sessions.get(role);
    if(!session?.arrivalReady||session.activeAt!==null||!session.participants.some(p=>p.role===role&&p.socket===socket&&p.packet.taskId===taskId&&p.packet.arrivalGroup===group)||hooks.socket(role)!==socket)return;
    session.arrivalReady.add(role);
    if(session.arrivalReady.size!==session.participants.length)return;
    // Only successful activation or cancellation clears the deadline.
    // A closing peer can fail validation between the two acknowledgements.
    session.activate?.();
  }
  const studyElapsed = (session: Session) => (hooks.gameTime() - session.study!.start) / hooks.timeScale;
  function sendProgress(session: Session, elapsed: number, socket?: WebSocket) {
    for (const { role, packet } of session.participants) {
      const progress: ServerPacket = { type: 'study_progress', role, taskId: packet.taskId,
        elapsed: Math.floor(Math.min(session.study!.minutes, Math.max(0, elapsed)) * 10) / 10, total: session.study!.minutes };
      if (socket) hooks.send(socket, progress); else hooks.all(progress);
    }
  }
  function checkpoint(state: GameState, progress?: Session) {
    const hookah:{role:CharacterId;taskId:number;guest:import('../src/shared/closeContacts125').CloseContactId}[]=[];for(const session of new Set(sessions.values())){const c=session.plan.command;if(c.type==='act'&&c.actionId==='yardHookahSolo'&&c.guest&&session.activeAt!==null){const p=session.participants[0];hookah.push({role:p.role,taskId:p.packet.taskId,guest:c.guest});}}syncGuestHookah(state,hookah);
    const cooking:{role:CharacterId;id:number;recipe:import('../src/shared/food').RecipeId}[]=[];for(const session of new Set(sessions.values())){const c=session.plan.command;if(c.type!=='cook'||!c.withMom||session.activeAt===null)continue;const p=session.participants[0];if(!guestKitchenCanCook(state,p.role,c.recipe)){end(session,'cancelled','Мама закончила помогать');continue;}cooking.push({role:p.role,id:p.packet.taskId,recipe:c.recipe});}syncGuestKitchen(state,cooking);
    const media:GuestMedia[]=[];for(const session of new Set(sessions.values())){if(session.activeAt===null)continue;const c=session.plan.command;const kind=c.type==='movie'?'film':c.type==='free_tv'?'tv':c.type==='youtube'?'youtube':c.type==='console_play'?'console':undefined;if(!kind)continue;if(c.type==='console_play'&&c.guest&&!guestConsoleReady(state,session.participants[0].role,c.guest,c.game)){end(session,'cancelled','Гость завершил игру');continue;}for(const p of session.participants)if(!p.packet.automatic&&p.packet.home?.station==='sofa'&&state.world.places[p.role]==='home')media.push({role:p.role,taskId:p.packet.taskId,kind,...(c.type==='console_play'&&c.guest?{guest:c.guest,game:c.game}:{})});}syncGuestMedia(state,media);
    for (const session of progress ? [progress] : new Set(sessions.values())) {
      const command=session.plan.command;
      if(session.activeAt!==null&&command.type==='movie'&&command.selection){const elapsed=Math.max(0,(now()-session.activeAt)/hooks.timeScale/1000);for(const p of session.participants)saveBookmark(state,p.role,command.selection,(session.mediaOffset??0)+elapsed);}
      if (!session.study || session.activeAt === null) continue;
      const { role } = session.participants[0];
      saveBookMinutes(state, role, session.study.material, session.study.previous + studyElapsed(session));
    }
  }
  function answer(role: CharacterId, socket: WebSocket, taskId: unknown, choice: unknown) {
    const session = sessions.get(role);
    const study = session?.study;
    if (!session || !study?.questions.length || session.activeAt === null || typeof choice !== 'number' ||
        !Number.isInteger(choice) || choice < 0 || choice > 2 ||
        !session.participants.some(person => person.role === role && person.packet.taskId === taskId))
      return error(socket, 'Сейчас нет активного задания для ответа');
    if (study.correct === study.questions.length) return;
    if (now() - study.lastAnswer < 900) return;
    study.lastAnswer = now();
    const current = study.questions[study.correct];
    const correct = answerMatches(current, choice);
    const insight = studyQuestion(current)?.explanation ?? study.material.description;
    if (correct) study.correct++;
    const question = study.questions[study.correct];
    hooks.send(socket, { type: 'education_feedback', taskId: taskId as number, correct, question,
      message: correct
        ? (question ? 'Верно! ' : 'Все задания решены. ') + insight
        : 'Пока неверно. Разбор: ' + insight });
    if (study.material.channel === 'exam' && !correct)
      end(session, 'failed', 'Аттестация пока не сдана. Повтори тему и попробуй ещё раз');
  }

  function cancel(role: CharacterId, message: string, taskId?: number): boolean {
    const session = sessions.get(role);
    if (!session || (taskId !== undefined && !session.participants.some(p => p.role === role && p.packet.taskId === taskId))) return false;
    const cmd=session.plan.command;
    const independent=(session.freeRest||((cmd.type==='movie'||cmd.type==='youtube')&&!!cmd.food)||session.cooperation&&session.plan.command.type==='together'&&
      SOCIAL_BY_ID.get(session.plan.command.action)?.independent)&&session.activeAt!==null&&session.participants.length===2;
    const members=independent?session.participants.filter(p=>p.role===role):session.participants;
    const next = structuredClone(hooks.state());
    checkpoint(next, session);
    if(cmd.type==='guest_beauty')for(const member of members)cancelHomeBeauty(next,member.role,member.packet.taskId);
    if(cmd.type==='guest_greet')for(const member of members)cancelGuestGreeting(next,member.role,member.packet.taskId);
    if(session.freeRest&&session.activeAt!==null)for(const member of members){const strength=restStrength(session);accrueRest(next,session,member,strength);if(strength>=.75&&residenceRest(cmd))creditResidentialCompany(next,member.role);}
    for (const {role,packet} of members) {
      const elapsed = participantElapsed(session,role);
      const home=packet.home!;
      const end=home.route.path.at(-1)??home.route.from;
      const position=home.pair?.stroll&&session.activeAt!==null?
        sampleWalk({from:end,path:home.pair.stroll},HOME_WALK_SPEED*(now()-session.activeAt)/1000).from:sampled(home,elapsed).route.from;
      Object.assign(next.characters[role],kitchenRest(cmd)&&session.activeAt!==null&&now()-session.activeAt>=SEA_KITCHEN_SEATED_SECONDS*1000*hooks.timeScale?seaTerraceEnd(role):position,{pose:'idle'});
    }
    const residence=residenceRest(cmd);if(residence){for(const member of members)cancelResidentialPreparation(next,member.role);clearResidentialTvIfEmpty(next,residentialContact(residence.place)!);}
    next.revision++;
    try { hooks.save(next); broadcastSnapshot(); }
    catch { /* Cancellation still releases every resource if disk writes fail. */ }
    if(independent){
      for(const member of members)clearRestDrink(member);
      session.participants=session.participants.filter(p=>p.role!==role);
      sessions.delete(role);
      hooks.all({type:'task_ended',role,taskId:members[0].packet.taskId,outcome:'cancelled',message});
    }else end(session,'cancelled',message);
    return true;
  }

  function replay(socket: WebSocket) {
    if(socialInvite&&isNearbyTalk(socialInvite.offer.action)){
      const from=socialInvite.couple?.from??socialInvite.offer.from;
      const remainingMs=socialInvite.offer.expiresAt-now();
      const reason=conversationReason(from)??cooperationDenial(hooks.state(),from,socialInvite.command);
      if(remainingMs>0&&!reason)hooks.send(socket,{type:'social_pending',offer:{...socialInvite.offer,remainingMs}});
      else closeSocial(remainingMs<=0?'expired':'interrupted',reason??'Время ответа истекло');
    }
    for(const session of new Set(sessions.values())){if(session.bowling)hooks.send(socket,{type:'bowling_state',match:session.bowling});if(session.hockey)hooks.send(socket,{type:'hockey_state',match:session.hockey});if(session.pool)hooks.send(socket,{type:'pool_state',match:session.pool});if(session.table)hooks.send(socket,{type:'table_state',match:session.table});}
    if(conversation)hooks.send(socket,{type:'conversation',from:conversation.from,remainingMs:Math.max(0,conversation.until-now()),title:SOCIAL_BY_ID.get(conversation.action)!.title});
    for (const [role,session] of sessions) {
      const original = session.participants.find(p => p.role === role)!.packet;
      const home = original.home!;
      const elapsed = participantElapsed(session,role);
      hooks.send(socket,{ ...original, home: { ...home, ...sampled(home,elapsed),
        question: session.study?.questions[session.study.correct] } });
      if (session.activeAt !== null)
        hooks.send(socket,{ type:'task_active', role, taskId:original.taskId, elapsedMs:now()-session.activeAt });
      const controls=session.seaControls?.[role];if(controls)hooks.send(socket,{type:'sea_control_state',role,taskId:original.taskId,controls});
      const drink=session.participants.find(p=>p.role===role)?.restDrink;
      if(drink&&!drink.preparing)hooks.send(socket,{type:'resort_rest_drink',role,taskId:original.taskId,drink:drink.drink,remainingMs:Math.max(0,drink.until-now())});
      if (session.study && session.activeAt !== null) sendProgress(session, studyElapsed(session), socket);
    }
  }

  function finishSocial(role:CharacterId,socket:WebSocket,taskId:unknown) {
    const s=sessions.get(role);
    const command=s?.plan.command;
    const member=s?.participants.find(p=>p.role===role&&p.packet.taskId===taskId);
    if(s?.freeRest&&member&&s.activeAt!==null&&command&&residenceRest(command)){
      if(member.socket!==socket||hooks.socket(role)!==socket)return;
      cancel(role,'Встать · отдых завершён',member.packet.taskId);return;
    }
    if(s?.freeRest&&member&&s.activeAt!==null){
      const before=hooks.state(),home=member.packet.home!;
      const id=home.furnitureId;
      const fixed=command?.type==='act'&&['yardLounge','yardHookahSolo'].includes(command.actionId)||command?.type==='together'&&['yardRest','yardHookah','pergolaTogether','gardenBenchTogether144','gardenSwingTogether144'].includes(command.action);
      const hookah=command?.type==='act'&&command.actionId==='yardHookahSolo'||command?.type==='together'&&command.action==='yardHookah';
      const tableRest=command?.type==='act'&&['tableRest','sofaRest','pergolaRest','gardenBenchRest','gardenSwingRest'].includes(command.actionId)||command?.type==='furniture_use'&&['tableRest','sofaRest'].includes(command.action);
      const resort=command?.type==='together'?resortPairRest(command.action):command?resortSoloRest(command):undefined;
      const lake=!!command&&lakeRest(command);
      if(lake&&!lakeRestAccess(before,role,command!))return error(socket,'Костёр больше недоступен');
      const coast=!!command&&seaRest(command);
      if(coast&&!seaRestAccess(before,role))return error(socket,'Аренда завершена');
      if(command&&kitchenRest(command)&&now()-s.activeAt<SEA_KITCHEN_SEATED_SECONDS*1000*hooks.timeScale)return error(socket,'Сначала донесите напиток до веранды');
      const winter=home.pair?.place==='snow-valley'&&home.pair.item==='snowHotTub';
      if(winter&&!snowAccess(before,role))return error(socket,'Аренда завершена');
      if(resort&&!resortAccess(before,role))return error(socket,'Аренда завершена');
      if(!lake&&!coast&&!winter&&!resort&&!fixed&&!tableRest&&id===undefined)return error(socket,'Место отдыха недоступно');
      // Credit a bounded fraction of the existing reward for actual seated time.
      const strength=restStrength(s);
      const action=command?.type==='furniture_use'?command.action:home.pair?.item;
      if(!lake&&!coast&&!winter&&!resort&&!fixed&&!tableRest&&action!=='terraceRest'&&action!=='poolFloat')return error(socket,'Место отдыха недоступно');
      const restCommand:TimedCommand=lake?command!:coast?{type:'local_activity',station:'sea-terrace',action:'seaTerraceRest'}:winter?{type:'local_activity',station:'snow-tub',action:'snowHotTub'}:resort?{type:'local_activity',station:resort.station,action:resort.action}:tableRest?command!:fixed?{type:'act',actionId:command?.type==='together'&&command.action==='gardenSwingTogether144'?'gardenSwingRest':command?.type==='together'&&command.action==='gardenBenchTogether144'?'gardenBenchRest':command?.type==='together'&&command.action==='pergolaTogether'?'pergolaRest':hookah?'yardHookahSolo':'yardLounge'}:{type:'furniture_use',furnitureId:id!,action:action as 'terraceRest'|'poolFloat'};
      const next=structuredClone(before);
      accrueRest(next,s,member,strength);
      if(hookah)for(const v of next.guestVisits?.items??[])if(v.hookah?.taskId===member.packet.taskId)delete v.hookah;
      next.revision++;
      Object.assign(next.characters[role],command&&kitchenRest(command)?seaTerraceEnd(role):home.route.path.at(-1)??home.route.from,{pose:'idle'});
      const remember=!!s.cooperation&&!s.finishedTogether&&s.participants.length===2&&strength>=1;
      let message='Отдых завершён';
      if(strength>=1){
        recordCompletedActivity(next,role,restCommand);
        if((resortSoloRest(restCommand)||winter||coast||lake)&&!s.cooperation)message+=fulfillWish(next,role,member.wish,before);
        if(remember&&hookah)creditWeekend(next,'hookah');
        if(remember&&action==='poolFloat')creditWeekend(next,'pool');
                if(remember&&!hookah){
          const actionId=(resort||winter||coast)&&command?.type==='together'?command.action:fixed?(command?.type==='together'&&command.action==='gardenSwingTogether144'?'gardenSwingTogether144':command?.type==='together'&&command.action==='gardenBenchTogether144'?'gardenBenchTogether144':command?.type==='together'&&command.action==='pergolaTogether'?'pergolaTogether':'yardRest'):'leisureTogether';
          addRelationship(next,SOCIAL_BY_ID.get(actionId)!,s.cooperation!.choice);
          if(!s.participants.some(p=>p.packet.automatic)){
            message+=creditLifeEvent(next,s.cooperation!.from,{type:'together',action:actionId},true);
            message+=creditHolidayPlan(next,s.cooperation!.from,{type:'together',action:actionId},true);
          }
        }
      }
      try{hooks.save(next);}catch{return error(socket,'Не удалось сохранить отдых');}
      if(remember)s.finishedTogether=true;
      clearRestDrink(member);
      s.participants=s.participants.filter(p=>p!==member);sessions.delete(role);
      if(!s.participants.length)clearTimer(s.timer);
      broadcastSnapshot();
      hooks.all({type:'task_ended',role,taskId:member.packet.taskId,outcome:'completed',message,effects:gains(before,next,role)});
      return;
    }
    if(!s?.cooperation||command?.type!=='together'||!member||s.activeAt===null||s.participants.length!==2||
      !['eat','takeout','cafeMeal'].includes(command.action)||now()-s.activeAt<s.duration*.72)
      return error(socket,'Дайте персонажу время закончить свою порцию');
    const before=hooks.state();
    const result=completeTogether(before,role,command,[role],s.cooperation.choice,socialHomes(s),false);
    if(!result.ok)return error(socket,result.reason);
    try{hooks.save(result.state);}catch{return error(socket,'Не удалось сохранить порцию');}
    s.finishedTogether=true;
    s.participants=s.participants.filter(p=>p!==member);
    sessions.delete(role);
    broadcastSnapshot();
    hooks.all({type:'task_ended',role,taskId:member.packet.taskId,outcome:'completed',message:result.message,effects:gains(before,result.state,role)});
  }

  const parkSessionFor=(role:CharacterId):Session|undefined=>{
    const session=sessions.get(role),command=session?.plan.command;
    return session&&session.activeAt!==null&&session.participants.length===2&&sessions.get(otherRole(role))===session&&command?.type==='together'&&['picnic','parkSwing'].includes(SOCIAL_BY_ID.get(command.action)?.object??'')&&hooks.state().world.places[role]==='park'&&hooks.state().world.places[otherRole(role)]==='park'?session:undefined;
  };
  function orderRestDrink(role:CharacterId,socket:WebSocket,message:Record<string,unknown>,prepared=false){
    const session=sessions.get(role),command=session?.plan.command,member=session?.participants.find(p=>p.role===role&&p.packet.taskId===message.taskId);
    const residence=command&&residenceRest(command);
    if(residence){
      if(!session?.freeRest||session.activeAt===null||!member||member.socket!==socket||hooks.socket(role)!==socket||hooks.state().world.places[role]!==residence.place)return error(socket,'Сначала сядьте в гостях');
      if(member.restDrink)return error(socket,'Сначала закончи текущее угощение');
      const id=residentialContact(residence.place)!;
      const pendingPrep=residentialGathering(hooks.state(),id)?.preparation;
      if(!prepared&&(activeResidentialPreparation(hooks.state(),id)||pendingPrep&&!pendingPrep.cancelled&&sessions.get(pendingPrep.role)?.participants.some(p=>p.role===pendingPrep.role&&p.restDrink?.preparing)))return error(socket,'Хозяин уже готовит угощение');
      if(!prepared&&residentialNeedsPreparation(hooks.state(),role,message.drink)){
        const next=structuredClone(hooks.state()),p=startResidentialPreparation(next,role,message.drink);
        if(!p)return error(socket,'Сначала сядьте рядом с хозяином и дождитесь, когда он освободится');
        next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{return error(socket,'Не удалось начать приготовление');}
        const drink=p.item as RestRefreshment,taskId=member.packet.taskId,pollMs=Math.max(15,500*hooks.timeScale);
        const deliver=()=>{
          if(sessions.get(role)!==session||member.restDrink?.drink!==drink||!member.restDrink.preparing)return;
          if(gameMinutes(hooks.state().clock)<p.serveAt){member.restDrink.timer=schedule(deliver,pollMs);return;}
          member.restDrink=undefined;
          const ready=structuredClone(hooks.state());
          if(!finishResidentialPreparation(ready,role,drink,p.startedAt)){hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:0});return;}
          ready.revision++;try{hooks.save(ready);broadcastSnapshot();}catch{return error(socket,'Не удалось подать угощение');}
          orderRestDrink(role,member.socket,{taskId,drink},true);
        };
        const timer=schedule(deliver,pollMs);
        member.restDrink={drink,until:0,timer,preparing:true};return;
      }
      if(residentialMealRecipe(message.drink)){
        const before=hooks.state(),next=structuredClone(before),reason=residentialMealDenial(next,role,message.drink);
        if(reason)return error(socket,reason);
        const meal=serveResidentialMeal(next,role,message.drink);if(!meal)return error(socket,'Хозяин пока не готов угостить');
        const drink=message.drink as ResidentialMealItem,taskId=member.packet.taskId,duration=RESIDENTIAL_MEAL_SECONDS*1000*hooks.timeScale;
        next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{return error(socket,'Не удалось подать угощение');}
        const timer=schedule(()=>{
          if(sessions.get(role)!==session||member.restDrink?.drink!==drink)return;
          member.restDrink=undefined;hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:0});
          const before=hooks.state(),next=structuredClone(before);
          if(!finishResidentialMeal(next,role,meal.id,meal.recipe))return;
          next.revision++;try{hooks.save(next);}catch{return;}broadcastSnapshot();hooks.all({type:'need_gain',role,label:'Угощение в гостях',effects:gains(before,next,role)});
        },duration);
        member.restDrink={drink,until:now()+duration,timer};hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:duration});return;
      }
      if(!isResidentialDrink(message.drink))return error(socket,'Такого угощения нет');
      const drink=message.drink,d=RESIDENTIAL_DRINKS[drink],taskId=member.packet.taskId,duration=d.seconds*1000*hooks.timeScale;
      const next=structuredClone(hooks.state()),company=residentialCompany(next,role),g=company&&residentialGathering(next,company.id);
      if(g&&drink!=='water'&&!(g.meal&&hooks.gameTime()<g.meal.until)){g.drinkUntil=Math.ceil(hooks.gameTime()+d.seconds*GAME_MINUTES_PER_REAL_SECOND);next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{return error(socket,'Не удалось подать напитки');}}
      const timer=schedule(()=>{
        if(sessions.get(role)!==session||!member.restDrink)return;
        member.restDrink=undefined;hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:0});
        const before=hooks.state();if(before.world.places[role]!==residence.place)return;
        const next=structuredClone(before),c=next.characters[role];
        for(const k of ['energy','comfort','mood'] as const)c[k]=Math.min(100,c[k]+d[k]);
        next.revision++;try{hooks.save(next);}catch{return;}broadcastSnapshot();hooks.all({type:'need_gain',role,label:d.name,effects:gains(before,next,role)});
      },duration);
      member.restDrink={drink,until:now()+duration,timer};hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:duration});return;
    }
    const rest=command?.type==='together'?resortPairRest(command.action):command?resortSoloRest(command):undefined;
    const coast=!!command&&seaRest(command);
    const lake=!!command&&lakeRest(command);
    if(lake&&command?.type==='local_activity'){
      if(!session?.freeRest||session.activeAt===null||!member||member.socket!==socket||hooks.socket(role)!==socket||!lakeRestAccess(hooks.state(),role,command))return error(socket,'Сначала сядьте у костра');
      if(typeof message.drink!=='string'||!Object.hasOwn(LAKE_MEALS,message.drink)||member.restDrink)return error(socket,'Сначала закончите текущую порцию');
      const meal=message.drink as LakeMeal,d=LAKE_MEALS[meal];
      const before=hooks.state(),source=structuredClone(before),camp=lakeCampFor(source,command.station);
      if(!camp?.meals?.[meal])return error(socket,'Сначала приготовьте '+d.name);
      camp.meals[meal]!--;source.revision++;try{hooks.save(source);}catch{return error(socket,'Не удалось сохранить порцию');}
      const duration=(meal==='coffee'?180000:30000)*hooks.timeScale,taskId=member.packet.taskId;
      const timer=schedule(()=>{if(sessions.get(role)!==session||!member.restDrink)return;member.restDrink=undefined;hooks.all({type:'resort_rest_drink',role,taskId,drink:meal,remainingMs:0});if(!lakeRestAccess(hooks.state(),role,command))return;const before=hooks.state(),next=structuredClone(before),c=next.characters[role];if(meal==='coffee')c.energy=Math.min(100,c.energy+18);c.hunger=Math.min(100,c.hunger+d.hunger);c.mood=Math.min(100,c.mood+d.mood);c.comfort=Math.min(100,c.comfort+8);if(meal!=='coffee')c.fun=Math.min(100,c.fun+10);next.revision++;try{hooks.save(next);}catch{return;}broadcastSnapshot();hooks.all({type:'need_gain',role,label:d.name,effects:gains(before,next,role)});},duration);
      member.restDrink={drink:meal,until:now()+duration,timer};broadcastSnapshot();hooks.all({type:'resort_rest_drink',role,taskId,drink:meal,remainingMs:duration});return;
    }
    if(!session?.freeRest||session.activeAt===null||!member||hooks.socket(role)!==socket||member.socket!==socket||(coast?!seaRestAccess(hooks.state(),role):!rest||!['resortTub','resortJacuzzi','resortRest','resortDining','resortCabana'].includes(rest.action)||!resortAccess(hooks.state(),role)))return error(socket,'Еда и напитки доступны на подходящем месте отдыха');
    if(typeof message.drink!=='string')return error(socket,'Неизвестная порция');
    if(member.restDrink||command&&kitchenRest(command)&&now()-session.activeAt<session.duration)return error(socket,'Сначала допей текущий напиток');
    const drink=message.drink as RestRefreshment,action=coast?(Object.hasOwn(RESORT_DRINKS,drink)?seaTerraceDrinkAction(drink as ResortDrink):undefined):resortRestOrder(rest!.action,drink);if(!action)return error(socket,'Эта порция здесь недоступна');
    const route=member.packet.home!.route,taskId=member.packet.taskId;
    const evaluate=()=>{const before=hooks.state(),source=structuredClone(before);Object.assign(source.characters[role],coast?seaTerraceEnd(role):route.path.at(-1)??route.from);const result=evaluateTask(source,role,{type:'local_activity',station:coast?'sea-terrace':rest!.station,action});if(result.ok)Object.assign(result.state.characters[role],{x:before.characters[role].x,z:before.characters[role].z,pose:before.characters[role].pose});return {before,result};};
    const initial=evaluate().result;if(!initial.ok)return error(socket,initial.reason);
    const duration=(coast?seaAction(seaTerraceDrinkAction(drink as ResortDrink)).seconds:RESORT_ACTIONS[action as ResortAction].seconds)*1000*hooks.timeScale;
    const timer=schedule(()=>{
      if(sessions.get(role)!==session||!member.restDrink)return;
      member.restDrink=undefined;hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:0});
      const {before,result}=evaluate(),recipient=hooks.socket(role);
      if(!result.ok){if(recipient)error(recipient,result.reason);return;}
      try{hooks.save(result.state);}catch{if(recipient)error(recipient,'Не удалось сохранить заказ');return;}
      broadcastSnapshot();hooks.all({type:'need_gain',role,label:coast?RESORT_DRINKS[drink as ResortDrink].name:RESORT_ACTIONS[action as ResortAction].name,effects:gains(before,result.state,role)});
    },duration);
    member.restDrink={drink,until:now()+duration,timer};hooks.all({type:'resort_rest_drink',role,taskId,drink,remainingMs:duration});
  }
  function snowDrink(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){
    const session=sessions.get(role);
    const member=session?.participants.find(p=>p.role===role&&p.packet.taskId===message.taskId&&p.socket===socket);
    if(!session?.freeRest||session.activeAt===null||member?.packet.home?.pair?.item!=='snowHotTub'||
      member.packet.home.pair.place!=='snow-valley'||!snowAccess(hooks.state(),role))
      return error(socket,'Сначала устройтесь в купели');
    const before=hooks.state();
    if(message.type==='snow_rest_order'){
      const result=snowTransaction(before,role,{type:'snow_order',item:message.item,target:'tub'},true);
      if(!result.ok)return error(socket,result.reason);
      try{hooks.save(result.state);}catch{return error(socket,'Не удалось сохранить заказ');}
      broadcastSnapshot();hooks.send(socket,{type:'world_event',role,message:result.message});
    }else{
      const order=before.world.snowValley?.orders[role];
      if(!order||order.target!=='tub')return error(socket,'Нет заказа у купели');
      const next=structuredClone(before),reason=snowReward(next,role,'snowTubOrder');
      if(reason)return error(socket,reason);
      next.revision++;
      try{hooks.save(next);}catch{return error(socket,'Не удалось сохранить напиток');}
      broadcastSnapshot();
      hooks.all({type:'world_event',role,message:'Напиток подан к купели'});
    }
  }

  function seaInput(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){
    const session=sessions.get(role),command=session?.plan.command;
    if(!session||session.activeAt===null||command?.type!=='together'||hooks.socket(role)!==socket||!session.participants.some(p=>p.role===role&&p.packet.taskId===message.taskId))return;
    const pair=seaPair(command.action);if(!pair)return;
    const history=(session.seaControls??={})[role]??=[];
    const input=acceptSeaControl(pair[0],role,session.cooperation?.from??role,(now()-session.activeAt)/session.duration,message.move,history);
    if(input){history.push(input);hooks.all({type:'sea_control_state',role,taskId:Number(message.taskId),controls:history});}
  }
  function snowInput(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){
    const session=sessions.get(role),command=session?.plan.command;
    if(!session||session.activeAt===null||command?.type!=='together'||hooks.socket(role)!==socket||
      !session.participants.some(member=>member.role===role&&member.packet.taskId===message.taskId))return;
    const pair=snowPair(command.action);
    if(!pair)return;
    const hits=(session.snowCues??={})[role]??=new Set<number>();
    const elapsed=(now()-session.activeAt)*snowActivity(pair.action).seconds/session.duration;
    if(snowScore(command.action,elapsed,message.gate,hits))hooks.send(socket,{type:'world_event',role,message:'Удачный манёвр · '+hits.size+'/3'});
  }

  function social(role:CharacterId,socket:WebSocket,message:Record<string,unknown>) {
    if(message.type==='residential_bbq'){
      const s=sessions.get(role),member=s?.participants.find(p=>p.role===role&&p.packet.taskId===message.taskId);
      if(!s||s.activeAt===null||!residenceRest(s.plan.command)||!member||member.socket!==socket||hooks.socket(role)!==socket||member.restDrink)return error(socket,'Сначала сядьте за стол в гостях');
      const next=structuredClone(hooks.state());if(!startResidentialBarbecue(next,role,message.recipe))return error(socket,'Хозяин пока не может приготовить гриль');
      next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{return error(socket,'Не удалось начать готовку');}return;
    }
    if(message.type==='residential_tv'){
      const s=sessions.get(role),member=s?.participants.find(p=>p.role===role&&p.packet.taskId===message.taskId);
      if(!s||s.activeAt===null||!residenceRest(s.plan.command)||!member||member.socket!==socket||hooks.socket(role)!==socket)return error(socket,'Сначала сядьте на диван в гостях');
      const next=structuredClone(hooks.state());
      if(!setResidentialTv(next,role,message.program))return error(socket,'Телевизор недоступен или передача уже идёт');
      next.revision++;try{hooks.save(next);broadcastSnapshot();}catch{return error(socket,'Не удалось переключить телевизор');}return;
    }
    if(message.type==='resort_rest_drink'){orderRestDrink(role,socket,message);return;}
    if(message.type==='social_finish'){finishSocial(role,socket,message.taskId);return;}
    if(message.type==='social_propose'){
      if(invite||socialInvite)return error(socket,'Другое приглашение уже ждёт ответа');
      const partner=otherRole(role), helper=message.action==='joinCook', cook=helper?cookFor(partner):undefined;
      if(helper&&!cook)return error(socket,'Партнёр сейчас не готовит');
      const parkSession=typeof message.action==='string'&&SOCIAL_BY_ID.get(message.action)?.object==='parkTalk'?parkSessionFor(role):undefined;
      const near=typeof message.action==='string'&&isNearbyTalk(message.action);
      if(near){const reason=conversation? 'Разговор уже идёт':conversationReason(role);if(reason)return error(socket,reason);}
      if(!near&&!parkSession&&(!available(role)||(!cook&&!available(partner))))return error(socket,'Оба игрока должны быть в сети и свободны');
      if(now()-(lastProposal[role]??0)<600)return error(socket,'Подожди перед следующим приглашением');
      const a=cook?SOCIAL_BY_ID.get(isGrillRecipe(cook.command.recipe)?'grill':'cook'):
        typeof message.action==='string'?SOCIAL_BY_ID.get(message.action):undefined;
      if(!a)return error(socket,'Неизвестное совместное занятие');
      if('moment' in message&&typeof message.moment!=='string')return error(socket,'Неверный семейный момент');
      if(message.manual!==undefined&&(message.manual!==true||!['venueBowling','venueHockey','venueBilliards','venueJenga','venueDarts','venueGallery','venueArchery','venueDance','venueGladiator','leisureTogether'].includes(a.id)))return error(socket,'Ручной режим пока недоступен');
      if(message.furnitureId!==undefined&&(!Number.isSafeInteger(message.furnitureId)||Number(message.furnitureId)<1))return error(socket,'Неверный предмет мебели');
      const cmd:SocialIntent={type:'together',action:a.id,...(message.furnitureId!==undefined?{furnitureId:Number(message.furnitureId)}:{}),...(message.manual===true?{manual:true}:{}),
        item:cook?.command.recipe??(needsItem(a)&&typeof message.item==='string'?message.item:undefined),
        ...(typeof message.moment==='string'?{moment:message.moment}:{})};
      const reason=near?cooperationDenial(hooks.state(),role,cmd):parkSession?(contextAvailable(a,hooks.state(),role)?undefined:'Тема пока не подходит к ситуации'):cooperationDenial(hooks.state(),role,cmd);
      if(reason)return error(socket,reason);
      const resource=socialResource(a,cmd.item,cmd.furnitureId);
      if(!cook&&resource&&(reserved(resource)||hooks.resourceBusy(resource)))return error(socket,'Объект уже используется');
      const ttl=hooks.socialTtlMs??SOCIAL_TTL_MS;
      const story=cmd.moment?familyMoments(hooks.state(),role).find(m=>m.id===cmd.moment):undefined;
      const targetFurniture=hooks.state().furnishing.placed.find(i=>i.id===cmd.furnitureId||(a.object==='leisure'&&String(i.id)===cmd.item));
      const furnitureLabel=targetFurniture&&FURNITURE_BY_ID.get(targetFurniture.sku)?.name;
      const offer:SocialOffer={id:++nextInviteId,from:role,action:a.id,title:cmd.manual?(a.id==='leisureTogether'?'Дартс':a.title)+' · ручная партия':cook?'Помочь с готовкой':(story?.title??a.title)+(furnitureLabel?' · '+furnitureLabel:''),
        text:isPersonalTableCourse144(a.id)?socialText(a,hooks.state(),role)+' · '+pairMealLabel144(cmd.item):cmd.manual?(a.id==='leisureTogether'?'Пять раундов по три броска, дома бесплатно.':a.id==='venueGladiator'?'Мягкие платформы, до трёх побед или пяти раундов. 1000 ₽ за завершённую партию.':a.id==='venueDance'?'Одновременная дуэль: 48 шагов, три темпа, комбо. 900 ₽ за завершённую партию.':a.id==='venueArchery'?'Восемь стрел каждому. Натягивайте тетиву, цельтесь и отпускайте. 800 ₽ за завершённую партию.':a.id==='venueGallery'?'12 попыток каждому, движущиеся световые мишени. 700 ₽ за завершённую партию.':a.id==='venueDarts'?'Пять раундов по три броска. Прицел и сила. 500 ₽ за завершённую партию.':a.id==='venueJenga'?'Вытаскивайте бруски по очереди. 450 ₽ за завершённую партию.':a.id==='venueBilliards'?'Девять шаров, каждый забитый приносит очко. 850 ₽ за завершённую партию.':a.id==='venueHockey'?'До 7 голов или 90 секунд. 650 ₽ за завершённую партию.':'Пять фреймов, каждый бросает сам. 1200 ₽ за завершённую партию.'):cook?'Я могу подготовить продукты или помочь с подачей. Присоединиться?':story?.description??socialText(a,hooks.state(),role),
        replies:cook?['Да, продолжим вместе.','Да, мне пригодится помощь с подачей.']:a.replies,expiresAt:now()+ttl,remainingMs:ttl};
      socialInvite={offer,command:cmd,cookTask:cook?.id,parkSession,timer:schedule(()=>closeSocial('expired','Время ответа истекло'),ttl)};
      lastProposal[role]=now();
      hooks.all({type:'social_pending',offer});
      return;
    }
    if(!socialInvite||message.inviteId!==socialInvite.offer.id)return error(socket,'Это приглашение уже закрыто');
    const {offer,command,cookTask,parkSession,couple}=socialInvite;
    if(now()>=offer.expiresAt)return closeSocial('expired','Время ответа истекло');
    if(message.type==='social_withdraw'&&offer.from===role)return closeSocial('cancelled','Приглашение отозвано');
    if(message.type!=='social_reply'||offer.from===role)return error(socket,'Ответить может только приглашённый игрок');
    if(message.choice===null)return closeSocial('declined',couple?'Разговор завершён без продолжения':'Приглашение отклонено');
    if(typeof message.choice!=='number'||!Number.isInteger(message.choice)||message.choice<0||message.choice>=offer.replies.length)
      return error(socket,'Выбери один из ответов');
    if(isNearbyTalk(offer.action)){
      const origin=couple?.from??offer.from;const reason=conversationReason(origin)??cooperationDenial(hooks.state(),origin,command);
      if(reason||conversation)return closeSocial('interrupted',reason??'Разговор уже идёт');
      if(couple){
        startConversation(couple.from,offer.action,couple.first,false,{...couple,last:message.choice});
        closeSocial('accepted','Разговор начался',offer.replies[message.choice]);return;
      }
      const continuation=coupleFollowup(offer.action,message.choice);
      if(continuation){
        const selected=offer.replies[message.choice],first=message.choice,ttl=hooks.socialTtlMs??SOCIAL_TTL_MS;
        closeSocial('accepted','Продолжение разговора',selected);
        const next:SocialOffer={id:++nextInviteId,from:role,action:offer.action,title:offer.title,text:selected,replies:continuation,expiresAt:now()+ttl,remainingMs:ttl,coupleRound:2};
        socialInvite={offer:next,command,couple:{from:offer.from,first},timer:schedule(()=>closeSocial('expired','Разговор завершён без продолжения'),ttl)};
        hooks.all({type:'social_pending',offer:next});return;
      }
      startConversation(offer.from,offer.action,message.choice);
      closeSocial('accepted','Разговор начался',offer.replies[message.choice]);return;
    }
    if(parkSession){
      const a=SOCIAL_BY_ID.get(offer.action)!;
      if(parkSessionFor(role)!==parkSession||!contextAvailable(a,hooks.state(),offer.from))return closeSocial('interrupted','Совместный отдых закончился');
      try{hooks.save(parkConversation(hooks.state(),offer.from,a,message.choice));}catch{return closeSocial('interrupted','Не удалось сохранить разговор');}
      broadcastSnapshot();closeSocial('accepted','Разговор во время отдыха',offer.replies[message.choice]);return;
    }
    if(cookTask&&cookFor(role)?.id!==cookTask)return closeSocial('interrupted','Эта готовка уже завершена');
    if((!cookTask&&!available(role))||!available(offer.from))return closeSocial('interrupted','Кто-то уже занят или вышел из игры');
    const reason=cooperationDenial(hooks.state(),offer.from,command);
    if(reason)return closeSocial('interrupted',reason);
    const a=SOCIAL_BY_ID.get(offer.action)!;
    const plan={command,label:a.title,durationMs:socialDuration(a,command,hooks.state()),resource:socialResource(a,command.item,command.furnitureId)};
    if(cookTask){
      if(!pairScenes(hooks.state(),role,command))return closeSocial('interrupted','У столешницы нет двух свободных подходов');
      cancel(role,'Готовка продолжится вдвоём',cookTask);
    }
    if(!start([offer.from,role],plan,socket,false,{from:cookTask?role:offer.from,choice:message.choice}))
      return closeSocial('interrupted','Не удалось начать занятие');
    closeSocial('accepted','Приглашение принято',offer.replies[message.choice]);
  }

  function invitation(role: CharacterId, socket: WebSocket, message: Record<string, unknown>) {
    if (message.type === 'movie_invite') {
      const genre = message.genre;
      if (typeof genre !== 'string' || (genre!=='youtube'&&!Object.hasOwn(GENRES, genre))) return error(socket,'Неизвестный жанр');
      const selection=message.selection;
      if(selection!==undefined&&(genre==='youtube'||!validSelection(selection,genre as import('../src/shared/homeLife').Genre)))return error(socket,'Неизвестный фильм или серия');
      const food=message.food;
      if(food!==undefined&&!isMediaFood(food))return error(socket,'Неизвестное блюдо');
      if(food&&foodCount(hooks.state(),food as MediaFood)<2)return error(socket,'Нужно две свежие порции');
      const denial = taskAccessError(hooks.state(), mediaCommand(genre as MediaGenre,food as MediaFood|undefined,selection as MediaSelection|undefined));
      if (denial) return error(socket, denial);
      if(!hasHomeTvSeat(hooks.state(),true))return error(socket,'Нужен диван на двоих перед телевизором');
      if (!hooks.socket(otherRole(role))) return error(socket,'Второй игрок пока не в сети');
      if (invite||socialInvite) return error(socket,'Другое приглашение уже ждёт ответа');
      if (!available(role) || !available(otherRole(role)) || reserved('tv') || [role,otherRole(role)].some(r=>hooks.state().world.places[r]!=='home'))
        return error(socket,'Для просмотра оба должны быть свободны дома, а телевизор — выключен');
      const id = ++nextInviteId;
      invite = { id,from:role,genre:genre as MediaGenre,selection:selection as MediaSelection|undefined,food:food as MediaFood|undefined,timer:schedule(() => closeInvite('Время ответа истекло'),30_000) };
      hooks.all({ type:'movie_offer',inviteId:id,from:role,genre:invite!.genre,food:invite!.food,selection:invite!.selection });
      return;
    }
    if (!invite || message.inviteId !== invite.id) return error(socket,'Это приглашение уже закрыто');
    if (message.type === 'movie_withdraw' && invite.from === role) return closeInvite('Приглашение отозвано');
    if (message.type !== 'movie_reply' || role === invite.from || typeof message.accept !== 'boolean')
      return error(socket,'Ответить может только приглашённый игрок');
    if (!message.accept) return closeInvite('Приглашение отклонено');
    const {from,genre,food,selection} = invite;
    const denial = taskAccessError(hooks.state(), mediaCommand(genre,food,selection));
    if (denial) return closeInvite(denial);
    if(!hasHomeTvSeat(hooks.state(),true))return closeInvite('Нужен диван на двоих перед телевизором');
    if (!available(from) || !available(role) || reserved('tv') || [from,role].some(r=>hooks.state().world.places[r]!=='home')) {
      closeInvite('Кто-то занят или вышел из дома. Попробуйте ещё раз'); return;
    }
    if(food&&foodCount(hooks.state(),food)<2)return closeInvite('Не осталось двух свежих порций');
    if(!start([from,role],planTask(mediaCommand(genre,food,selection))!,socket))
      return closeInvite('Не удалось начать совместный просмотр');
    closeInvite('Приглашение принято');
  }

  function tableInput(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){const s=sessions.get(role);if(!s?.table||s.activeAt===null||s.participants.length!==2||!s.participants.some(p=>p.role===role&&p.socket===socket)||!tableAction(s.table,role,message))return error(socket,'Ход недоступен или уже принят');hooks.all({type:'table_state',match:s.table});if(s.table.finished){clearTimer(s.timer);complete(s);}}
  function poolInput(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){const s=sessions.get(role);if(!s?.pool||s.activeAt===null||s.participants.length!==2||!s.participants.some(p=>p.role===role&&p.socket===socket)||!poolShot(s.pool,role,message))return error(socket,'Удар недоступен или уже принят');hooks.all({type:'pool_state',match:s.pool});}
  function hockeyInput(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){const s=sessions.get(role);if(!s?.hockey||!s.hockeyControls||s.activeAt===null||s.participants.length!==2||!s.participants.some(p=>p.role===role&&p.socket===socket))return;hockeyMove(s.hockey,s.hockeyControls,role,message);}
  function bowlingRoll(role:CharacterId,socket:WebSocket,message:Record<string,unknown>){
    const session=sessions.get(role);if(!session?.bowling||session.activeAt===null||session.participants.length!==2)return error(socket,'Нет активной ручной партии');
    const next=rollBowling(session.bowling,role,message);if(!next)return error(socket,'Бросок недоступен или уже принят');
    session.bowling=next;hooks.all({type:'bowling_state',match:next});if(next.finished){clearTimer(session.timer);complete(session);}
  }
  function recheckNearby() {
    if(socialInvite&&isNearbyTalk(socialInvite.offer.action)){
      const from=socialInvite.couple?.from??socialInvite.offer.from;
      const reason=conversationReason(from)??cooperationDenial(hooks.state(),from,socialInvite.command);
      if(reason)closeSocial('interrupted',reason);
    }
    if(conversation&&(conversationReason(conversation.from)||conversation.automatic&&!familyAutonomyReady(hooks.state())))stopConversation();
  }
  function recheckAccess(){
    recheckNearby();
    for (const session of new Set(sessions.values())) {
      const member = session.participants[0].role;
      const command=session.plan.command;
      if(command.type==='guest_beauty'&&(hooks.state().world.places.alina!=='home'||session.activeAt!==null&&!hooks.state().guestVisits?.items.some(v=>v.contact===command.contact&&v.beauty?.taskId===session.participants[0].packet.taskId&&!v.beauty.cancelled))){cancel(member,'Домашний уход прерван');continue;}
      const residence=residenceRest(command);
      if(residence){for(const participant of [...session.participants])if(hooks.state().world.places[participant.role]!==residence.place)cancel(participant.role,'Визит завершён');continue;}
      if(lakeRest(command)&&session.freeRest){for(const participant of [...session.participants])if(!lakeRestAccess(hooks.state(),participant.role,command))cancel(participant.role,'Костёр больше недоступен');continue;}
      if(seaRest(command)&&session.freeRest){for(const participant of [...session.participants])if(!seaRestAccess(hooks.state(),participant.role))cancel(participant.role,'Аренда завершена');continue;}
      if(snowSoloTub(command)||session.freeRest&&command.type==='together'&&snowPair(command.action)?.action==='snowHotTub'){
        for(const participant of [...session.participants])if(!snowAccess(hooks.state(),participant.role))cancel(participant.role,'Аренда завершена');
        continue;
      }
      if(resortSoloRest(command)||command.type==='together'&&(session.freeRest&&resortPairRest(command.action)||isResortMassage(resortPairRest(command.action)?.action)||command.action==='resortFloatingBreakfastTogether')){
        for(const participant of [...session.participants])if(!resortAccess(hooks.state(),participant.role))cancel(participant.role,'Аренда завершена');
        continue;
      }
      if(session.freeRest&&session.activeAt!==null){
        for(const participant of [...session.participants]){
          const id=participant.packet.home?.furnitureId;
          const fixed=command.type==='act'&&['yardLounge','yardHookahSolo'].includes(command.actionId)||command.type==='together'&&['yardRest','yardHookah','pergolaTogether','gardenBenchTogether144','gardenSwingTogether144'].includes(command.action);
          const tableRest=command.type==='act'&&['tableRest','sofaRest','pergolaRest','gardenBenchRest','gardenSwingRest'].includes(command.actionId)||command.type==='furniture_use'&&['tableRest','sofaRest'].includes(command.action);
          const invalid=tableRest?!!taskAccessError(hooks.state(),command):!fixed&&(id===undefined||!hooks.state().furnishing.placed.some(i=>i.id===id&&(i.sku==='oasis-terrace'||i.sku==='oasis-pool')));
          if(hooks.state().world.places[participant.role]!=='home'||invalid)
            cancel(participant.role,'Место отдыха недоступно');
        }
        continue;
      }
      if(command.type==='together'&&session.cooperation){
        if(session.participants[0].packet.automatic&&!familyAutonomyReady(hooks.state())){cancel(member,'Нужен отдых или управление игрока');continue;}
        const individual=session.participants.length===1;
        const reason=cooperationDenial(hooks.state(),individual?member:session.cooperation.from,command,individual);
        if(reason)for(const participant of [...session.participants])cancel(participant.role,reason);
        continue;
      }
      const reason = session.study?.material.channel === 'academy'
        ? studyDenial(hooks.state(), member, session.study.material, hooks.gameTime())
        : taskAccessError(hooks.state(), session.plan.command);
      if (reason) for(const participant of [...session.participants])cancel(participant.role,reason);
    }
    if (invite) {
      const reason = taskAccessError(hooks.state(), mediaCommand(invite.genre,invite.food));
      if (reason) closeInvite(reason);
      else if(!hasHomeTvSeat(hooks.state(),true))closeInvite('Нужен диван на двоих перед телевизором');
    }
  }

  function interruptLayout(block:FloorRect|undefined,moved:number|undefined,fixture:string|undefined){
    for(const session of new Set(sessions.values())){
      for(const participant of [...session.participants]){
        const home=participant.packet.home;
        if(!home||hooks.state().world.places[participant.role]!=='home')continue;
        const elapsed=participantElapsed(session,participant.role);
        const remaining=sampled(home,elapsed).route;
        const direct=moved!==undefined&&(home.furnitureId===moved||home.chairId===moved||session.plan.resource==='furniture:'+moved)
          ||fixture!==undefined&&(home.station===fixture||home.pair?.seat===fixture||fixture==='bed'&&home.pair?.bed==='starter');
        const stroll=home.pair?.stroll;
        const crossing=routeHitsLayout(remaining,block)||!!stroll?.length&&routeHitsLayout({from:remaining.path.at(-1)??remaining.from,path:stroll},block)
          ||!!home.furniturePose&&routeHitsLayout({from:home.furniturePose,path:[]},block);
        if(direct||crossing)cancel(participant.role,'Мебель переставлена — место занятия изменилось');
      }
    }
  }
  function residentialSeated(role:CharacterId){
    const session=sessions.get(role),seat=session&&residenceRest(session.plan.command);
    return !!seat&&session!.activeAt!==null&&hooks.state().world.places[role]===seat.place;
  }
  function soloCompanionTask(role:CharacterId){
    const session=sessions.get(role);
    if(!session||session.activeAt===null||session.participants.length!==1||
       !(['console_play','free_tv','movie','youtube','cook','eat','eat_takeout','read_book','play_game','computer_video'].includes(session.plan.command.type)||session.plan.command.type==='act'&&['kitchenDishes','kitchenServe','kitchenTea','deskGames','deskJournal','vladStudy','alinaStudy','vladOrder','alinaConsult'].includes(session.plan.command.actionId)))return undefined;
    if(session.duration-(now()-session.activeAt)<5000)return undefined;
    return {id:session.participants[0].packet.taskId,command:session.plan.command};
  }
  const cooks=()=>new Map([...sessions.entries()].flatMap(([role,session])=>{
    const c=session.plan.command;
    if(session.activeAt===null||hooks.state().world.places[role]!=='home'||!(c.type==='cook'&&!isHomeDrink(c.recipe)||c.type==='together'&&['cook','grill','breakfastCare','breakfastBed'].includes(c.action)&&session.cooperation?.from===role))return [];
    const route=session.participants.find(p=>p.role===role)?.packet.home?.route;
    return route?[[role,route.path.at(-1)??route.from] as const]:[];
  }));
  return { residentialSeated, guestSofaBusy:()=>[...sessions.values()].some(s=>s.participants.some(p=>p.packet.home?.station==='sofa'||p.packet.home?.pair?.seat==='sofa')),guestRest:(role:CharacterId,station:GuestStation='pergola')=>{const s=sessions.get(role);const h=s?.participants.find(p=>p.role===role)?.packet.home;return !!s&&s.freeRest&&s.activeAt!==null&&hooks.state().world.places[role]==='home'&&(h?.station===station||h?.pair?.seat===station);},cooks,confirmArrival,seaInput,snowInput,snowDrink,soloCompanionTask,autoConversation,autoFamilyLeisure,stopAutoConversation,conversationActive:()=>!!conversation, diners:()=>new Map([...sessions.entries()].filter(([role,session])=>session.activeAt!==null&&(session.plan.command.type==='eat'&&!isHomeDrink(session.plan.command.recipe)||session.plan.command.type==='eat_takeout'||session.plan.command.type==='together'&&['eat','takeout','bring'].includes(session.plan.command.action)||((session.plan.command.type==='movie'||session.plan.command.type==='youtube')&&!!session.participants.find(p=>p.role===role)?.packet.home?.food&&!isHomeDrink(session.participants.find(p=>p.role===role)?.packet.home?.food)))).map(([role,session])=>{const route=session.participants.find(p=>p.role===role)!.packet.home!.route;return [role,route.path.at(-1)??route.from] as const;})),interruptLayout,busy, reserved, blocksCat:(site:CatPerch)=>[...sessions.values()].some(session=>session.participants.some(p=>p.packet.home&&catHomeSeatOverlap(site,p.role,p.packet.home))), start, cancel, replay, invitation, social, bowlingRoll, hockeyInput, poolInput, tableInput, recheckAccess, recheckNearby, answer, checkpoint,
    furnitureBusy:(id:number)=>[...sessions.values()].some(s=>s.participants.some(p=>p.packet.home?.furnitureId===id||p.packet.home?.chairId===id)),
    automatic: (role: CharacterId) => sessions.get(role)?.participants[0]?.packet.automatic === true,
    closeInvite,
    dispose() {
      for (const session of new Set(sessions.values())){clearTimer(session.timer);for(const member of session.participants)clearRestDrink(member);}
      sessions.clear();
      if(conversation)clearTimer(conversation.timer);
      conversation=null;
      if (invite) clearTimer(invite.timer);
      if(socialInvite)clearTimer(socialInvite.timer);
      socialInvite=null;
      invite = null;
    },
  };
}
