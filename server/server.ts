import { advanceDistrictDogWalk, detourDistrictDogWalk, returnDistrictDogWalk, selectDistrictDogLeash, startDistrictDogWalk } from './districtDogWalk';
import { dogWalkFrame } from '../src/shared/districtDogWalk';
import { townSceneGuests } from '../src/shared/townLife137';
import {advanceAmbientChats} from '../src/shared/ambientChat138';
import {advanceEncounterPrompts,answerEncounterPrompt} from '../src/shared/encounterInitiative138';
import {applyStreetDialogue} from '../src/shared/streetDialogue138';
import {contactProfile,isCloseContactId} from '../src/shared/closeContacts125';
import {advanceTown,townWalkSession,townWalkNext,TOWN_WALK_SPEED,type TownWalkSession} from '../src/shared/townLife137';
import {isResidentialPlace} from '../src/shared/residentialHomes';
import {applyVenueCup} from '../src/shared/venueCup132';
import {makeBowlingCompanyOffer,bowlingCompanyConsent,currentBowlingOffer,bowlingPairDenial,bowlingPartner} from '../src/shared/bowlingCompanyConsent132';
import {applyGuestOuting,outingHostSeated,outingSeatReserved,outingJoinReady,startOutingBadminton,finishOutingBadminton,guestOuting,startOutingHockey,finishOutingHockey,isOutingVenueAction,groupBowlingReady,groupTableStation,outingVenueAction,outingVenueGame} from '../src/shared/guestOutings125';
import {creditFamilyCare} from '../src/shared/relationshipBond';
import {acceptSeaControl,type SeaControl} from '../src/shared/seaControls';
import {feederModel} from '../src/shared/petFeeders';
import {skillRank} from '../src/shared/education';
import {isSalonStep,salonStepIdentity} from '../src/shared/salon';
import {seaTrip, seaLocalActivity, seaSeed, seaWarning} from './seaBreeze';
import {isSeaAction, SEA_PLACE, SEA_PAIR_ENTRY_PRICE} from '../src/shared/seaBreeze';
import {snowTrip,snowCheckout,snowLocalActivity} from './snowValley';
import {SNOW_PASSES,isSnowPass,isSnowAction,type SnowPass,snowMeal,snowScore,snowActivity,snowNeedsDog,newSnowTubeRun,snowTubeResult} from '../src/shared/snowValley';
import {CONSOLE_GAMES,newConsoleMatch,consoleMatchWinner} from '../src/shared/consoleCatalog';
import { advanceGarden, gardenStation, parseGardenBedWork } from '../src/shared/garden';
import { gardenBatch, gardenCheckout, gardenRouteCrossesSite, gardenSetup } from './garden';
import type {WorkBreakEvent} from '../src/shared/workContext';
import {consumableTarget} from '../src/shared/homeConsumables';
import {chooseStaticEncoding,type StaticEncoding} from './staticEncoding';
import {DiagnosticStore} from './diagnostics';
import {coveringById} from '../src/shared/renovation';
import {isDogAgility,agilityCueQuality} from '../src/shared/dogAgility';
import {autoPetAvailable,activityIdentity,rememberFull,rankFull,rankCareChoices,fullIdleChoices,type FullHistory} from '../src/shared/fullAutonomy';
import {isLakeFishAction} from '../src/shared/lake';
import {LAKE_PASSES,lakePass,type LakePass} from '../src/shared/lake';
import {activeHomeWork,workCoffeeChoices,workCompanionChoices} from '../src/shared/workCoffee';
import {isSpaAction,spaProgress,spaDenial,SPA_MASSAGE_PRICE,isSpaProgram,spaProgramSteps,spaPairSteps,SPA_PROGRAMS,type SpaAction} from '../src/shared/spa';
import {addLedger as spaLedger} from '../src/shared/economy';
import {advancePetHealth} from '../src/shared/health';
import {fitnessTaskSpeed,fitnessProgram,fitnessAccess,fitnessProfile,fitnessCoachReady,fitnessCoachStations,fitnessCoachExerciseBudget,fitnessCoachSaunaReady,beginFitnessReport,recordFitnessReport,activeFitnessCoach,FITNESS_COACH_PASSES,type FitnessProgramId} from '../src/shared/fitness';
import {applySpeaker,type SpeakerCommand} from '../src/shared/speaker';
import {dustRoute} from '../src/shared/dustRoute';
import {isNotebookDesk} from '../src/shared/furniture';
import { isHomeJob } from "../src/shared/jobs";
import { computerDevice, computerResource } from "../src/shared/computer";
import { FURNITURE_BY_ID } from "../src/shared/furniture";
import { furnitureUseLocation,laptopWorkplace,laptopApproach,laptopDesk } from "../src/shared/furnitureUse";
import { diningLocation } from '../src/shared/furnitureUse';
import { PET_IDS, treatsRemaining } from '../src/shared/pets';
import { grantStarterPetFurniture } from './starterPets';
import { yieldSimbaFurniture } from './pets';
import { catSeatOverlap } from '../src/shared/catOccupancy';
import type { CatPerch } from '../src/shared/CatPerches';
import { inHomeGrounds } from '../src/shared/district';
import { applyServiceCommand, settleFamilyServices } from './services';
import {createPetReturnTracker} from './petExploration';
import {applyMealPlan} from '../src/shared/mealPlanning';
import {applyWeekend} from '../src/shared/weekends';
import {applyFamilyLife,offerLifeEvent,creditHobby,creditLifeEvent,creditHolidayPlan,occasionsAhead,OCCASIONS,LIFE_EVENTS} from '../src/shared/familyLife';
import { applyBudgetCommand } from './familyBudget';
import { changeComputerFavorite } from './computers';
import { applyEducation, awardActivity } from './education';
import { serviceAvailable } from '../src/shared/services';
import { taskAccessError } from '../src/shared/serviceAccess';
import {familyAutonomyReady,familyAutoInitiator} from '../src/shared/familyAutonomy';
import {recordCompletedActivity} from '../src/shared/emotions';
import {applyLifeMoments} from '../src/shared/lifeMoments';
import { rewardCommand, wishAtStart, fulfillWish } from './happiness';
import type { Wish } from '../src/shared/wishes';
import { protectNeeds } from '../src/shared/happiness';
import {dogBathPlan} from '../src/shared/dogBath';
import {seatedTalkPoint} from '../src/shared/nearbyTalk';
import {manualDogBedPlan,chooseDogBed,dogBedSleeping} from '../src/shared/dogBed';
import {isTrainingAction} from '../src/shared/dogTraining';
import { recordCarRide,isCarReturn,activeCarRide } from '../src/shared/carRide';
import {isResortPass,type ResortPass,RESORT_PASSES,RESORT_MEALS,resortService,resortRestRefreshment,isResortMassage} from '../src/shared/resort';
import { applyPairRide,applyWorld, resortTogetherTrip, clinicTogetherTrip, lakeTogetherTrip, spaTogetherTrip, venueTogetherTrip, fitnessTogetherTrip, setDogParkPosition, worldMessages } from './locations';
import { openDevices } from './devices';
import { createAdmission, ADMISSION_CODE } from './admission';
import { clockMinutes, stationById, approachFor,placeObstacles,floorFor,type Point } from '../src/shared/locations';
import { createServer, type IncomingMessage, type Server as HttpServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, relative, isAbsolute } from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import WebSocket, { WebSocketServer, type RawData } from 'ws';
import {broadcastPacket,sendSerialized} from './transport';
import {
  ACTIONS, points, names, type CharacterId, type GameState, type ServerPacket,
} from '../src/shared/protocol';
import {openAlbum} from './familyAlbum';
import {markMedia} from '../src/shared/mediaLibrary';
import {applyFamilyMessage} from '../src/shared/familyMessages';
import {applyContactExchange} from '../src/shared/contactPhone125';
import {applyIncomingContact} from '../src/shared/contactInbox125';
import {applySocialPlan} from '../src/shared/socialPlans130';
import {applyGuestVisit,guestSofaReserved,guestLivingRoomOccupied,guestKitchenReserved,guestDiningOccupied} from '../src/shared/guestVisits125';
import {applyWorkMessage} from '../src/shared/workMessages';
import {changeFoodFavorite} from '../src/shared/foodTastes';
import { applyFoodAction } from './food';
import { checkout } from './market';
import { applyFurnishing,layoutBlock,routeHitsLayout,settleLayout } from './furnishing';
import { advanceGuestDogBath,applyGuestDogBath,advanceGuestDogFeed,applyGuestDogFeed,advanceGuestDogCare,applyGuestDogCare,advanceGuestDogTreat,applyGuestDogTreat,applyGuestDogCall,applyGuestCatCall,applyGuestCatPet,advanceGuestCatPet,applyGuestPetPlay,applyCatPlay,applyPetAction, confirmDogTrainingArrival, pausePetRoutine, petCarePoint, runPetRoutines } from './pets';
import { leisureDurationMs, planLeisureRoute, urgentHomeAction } from './home';
import { autonomyCandidates, fullLeisureCandidates, urgentPhysicalNeed, AUTONOMY_MODES } from '../src/shared/autonomy';
import { homeHabitCommands } from '../src/shared/personalityHabits';
import {dailyRoutineChoices,companionChoices,dailyCompleted,recordDailyCompletion} from '../src/shared/dailyRoutine';
import { BATH_ACTIONS, HOME_WALK_SPEED, KITCHEN_ACTIONS, KITCHEN_WORK, homeSeat,
  type HomeLeisure, type HomeLeisureRoute } from '../src/shared/home';
import { otherRole } from './social';
import { openServerFiles } from './storage';
import { planTask, evaluateTask, type TaskPlan } from './tasks';
import { createHomeSessions, usesHomeSession } from './homeSessions';
import { gains } from './needs';
import { isKitchenErrand,kitchenErrandPlan } from '../src/shared/kitchenErrand';
import { diningSurface } from '../src/shared/diningSurface';
import { advanceLife } from './life';
import { expireReadyFood, readyFoodName } from '../src/shared/readyFood';
import { CLOCK_SYNC_MS, GAME_MINUTES_PER_REAL_SECOND } from '../src/shared/life';
import { timeMultiplier, sleepTarget, type SleepMode, type TimeStatus } from '../src/shared/timeControl';
import { selectSleepBed } from '../src/shared/bedSleep';
import { recoverSleep } from './timeControl';
import { PausableTimers } from './pausableTimers';
import type { PetId } from '../src/shared/pets';
import { beginShift, leaveShiftEarly, settleCompletedShifts, answerHomeQuest, expireHomeQuests } from './jobs';
import {settleProductSales} from './ownProducts';
import {applyFlagship} from './flagship';
import { advanceCareers, applyCareer, careerCommands } from './careers';
import { sampleWalk,planWalk, type WalkRoute } from '../src/game/navigation';

export interface ServerOptions {
  port?: number;
  host?: string;
  dataDir?: string;
  distDir?: string;
  /** Explicit HTTPS reverse-proxy mode; never expose the upstream listener publicly. */
  publicOrigin?: string;
  /** Opt-in private single-code admission for public HTTPS sites. */
  publicAdmission?: boolean;
  /** Deterministic integration test timing; slower timing requires an isolated localhost test server. */
  taskTimeScale?: number;
  requirePairArrival?:boolean;
  requireSoloArrival?:boolean;
  onResetHousehold?:()=>Promise<void>;
  socialTtlMs?: number;
  /** Localhost-only, separate-save convenience mode for private previews. */
  testNoCodes?:boolean;
  /** Money only for a brand-new, isolated no-code preview household. */
  previewStartMoney?:number;
  /** The actual game entry point provisions free starter pet furniture. */
  starterPetFurniture?:boolean;
  /** Deterministic clock input and tick cadence for isolated integration tests. */
  lifeClock?: { now: () => number; tickMs: number };
  /** Isolated integration tests can shorten the real-world autonomy delays. */
  autonomyTiming?: { idleMs:number; careCooldownMs:number; leisureCooldownMs:number };
}
export interface RunningServer {
  httpServer: HttpServer;
  port: number;
  close(): Promise<void>;
}

const types: Record<string, string> = {
  '.wav':'audio/wav', '.mp3':'audio/mpeg', '.mp4':'video/mp4',
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.woff2': 'font/woff2',
};
const sameCode = (a: string, b: string): boolean => {
  const supplied = Buffer.from(a), expected = Buffer.from(b);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
};
const packet = (socket: WebSocket, value: ServerPacket): void => {
  if (socket.readyState === WebSocket.OPEN) sendSerialized(socket,JSON.stringify(value));
};

function validatePublicOrigin(value:string,host:string,noCodes:boolean):URL {
  if(host!=='127.0.0.1'||noCodes)throw new Error('Public HTTPS mode requires loopback and real access codes');
  let url:URL;
  try {url=new URL(value);}catch{throw new Error('Invalid public HTTPS origin');}
  if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||
    ![url.origin,url.origin+'/'].includes(value))
    throw new Error('Expected canonical HTTPS origin without path or credentials');
  return url;
}

/** Legacy visual actions with an explicit final arrival callback on the client.
 * Other location-specific simulations retain their current protocol until audited. */
export function requiresLegacyHomeArrival(command:import('../src/shared/protocol').TimedCommand):boolean{
 return command.type==='home_consumable'||command.type==='act'||command.type==='play_game'||command.type==='computer_video'||command.type==='brew_coffee'||command.type==='clean_room'||command.type==='eat'||command.type==='eat_takeout'||command.type==='pet_action';
}

export async function startServer(options: ServerOptions = {}): Promise<RunningServer> {
  const port = options.port ?? 3101;
  const host = options.host ?? '127.0.0.1';
  const publicOrigin = options.publicOrigin===undefined ? undefined : validatePublicOrigin(options.publicOrigin,host,options.testNoCodes===true);
  if(options.publicAdmission&&!publicOrigin)throw new Error('Public admission requires HTTPS origin');
  // Explicit no-code previews must have separate saves and a non-production
  // port. Binding to 0.0.0.0 permits trusted home-LAN phone testing only.
  const previewNoCodes=options.testNoCodes===true &&
    (host==='127.0.0.1'||host==='0.0.0.0') &&
    (port===0&&host==='127.0.0.1'||port>=3120&&port<=3199) &&
    options.dataDir!==undefined &&
    resolve(options.dataDir).toLowerCase()!==resolve('server-data').toLowerCase() &&
    !resolve(options.dataDir).toLowerCase().endsWith('sim-life\\server-data');
  if(options.testNoCodes===true&&!previewNoCodes)
    throw new Error('Passwordless test mode requires a dedicated preview port and isolated household data');
  if(options.previewStartMoney!==undefined && (!previewNoCodes ||
    !Number.isSafeInteger(options.previewStartMoney) || options.previewStartMoney<0))
    throw new Error('Preview starting money requires a valid, isolated no-code test server');
  const scale = options.taskTimeScale ?? 1;
  const maxScale = previewNoCodes && host === '127.0.0.1' && port === 0 ? 3 : 1;
  if (!Number.isFinite(scale) || scale <= 0 || scale > maxScale) throw new Error('Invalid task time scale');
  const files = openServerFiles(options.dataDir ?? resolve('server-data'));
  const devices = openDevices(files.dataDir);
  const diagnostics=new DiagnosticStore(files.dataDir);
  const admittedSockets=new Map<WebSocket,{role:CharacterId;token:string}>();
  const admission=options.publicAdmission&&publicOrigin?createAdmission(publicOrigin.origin,files.access,devices,token=>{
    for(const [socket,session] of admittedSockets)if(session.token===token)socket.close(1008,'Private session expired');
  }):undefined;
  const album=openAlbum(files.dataDir);
  const distDir = resolve(options.distDir ?? resolve('dist'));
  // Fresh preview builds can start with test spending money without changing
  // the production economy or overwriting any existing household progress.
  const freshPreview = previewNoCodes && options.previewStartMoney!==undefined &&
    !existsSync(resolve(files.dataDir,'household.json'));
  let state: GameState = files.load();
  const petReturns=createPetReturnTracker(state.world.places);
  if(freshPreview){
    state.money=options.previewStartMoney!;
    files.save(state);
  }
  if(options.starterPetFurniture&&grantStarterPetFurniture(state))files.save(state);
  const spoiledOnBoot = expireReadyFood(state);
  const serviceUpdatesOnBoot = settleFamilyServices(state, false, false);
  if (spoiledOnBoot.length || serviceUpdatesOnBoot.length) {
    state.revision++;
    files.save(state);
  }
  // Sleepers are recovered from their saved bed and target below. No energy
  // is awarded while the server is offline; sleep resumes when players return.
  if (state.world.dogWalker&&!state.world.districtDogWalk&&state.world.places[state.world.dogWalker]!=='lake') {
    state.world.dogWalker = null;
    setDogParkPosition(state);
  }
  const pauseTimers = new PausableTimers();
  let isPaused = false;
  let pauseRequestedBy: CharacterId | null = null;
  let pauseVoteTimer: ReturnType<typeof setTimeout> | null = null;
  const active = new Map<CharacterId, WebSocket>();
  let closing=false;
  let resetInProgress=false;
  let resetVote:import('../src/shared/gameSettings').ResetVote|undefined;
  let resetVoteTimer:ReturnType<typeof setTimeout>|undefined;
  let resetSerial=0;
  let closePromise:Promise<void>|undefined;
  let fitnessTripOffer:{from:CharacterId;expires:number;dog?:boolean;pets?:boolean;destination:'sea-breeze'|`snow-${SnowPass}`|'fitness'|'clinic'|'spa-pair'|'spa-package'|'venue'|`resort-${ResortPass}`|`lake-${LakePass}`}|undefined;
  const lastAction = new Map<CharacterId, number>();
  const lastIntent = new Map<CharacterId, number>();
  const lastAutoCare = new Map<CharacterId, number>();
  const idleAutonomyMs=options.autonomyTiming?.idleMs??3500;
  const legacyIdleMs=options.autonomyTiming?.idleMs??18000;
  const careCooldownMs=options.autonomyTiming?.careCooldownMs??3500;
  const leisureCooldownMs=options.autonomyTiming?.leisureCooldownMs??4500;
  const leisure = new Map<CharacterId, { activity: HomeLeisure; startedAt: number; until: number; route: HomeLeisureRoute }>();
  // Keep full autonomy from repeating the same entertainment at every idle tick.
  const recentLeisure = new Map<CharacterId, HomeLeisure[]>();
  const fullHistory=new Map<CharacterId,FullHistory>();
  const fullRetry=new Map<CharacterId,number>();
  const leisureResource=(activity:HomeLeisure)=>activity==='computer'?'desk':activity==='tv'?'tv':activity==='simba'||activity==='verdell'?'pet:'+activity:null;
  const idleResourceBusy=(role:CharacterId,resource:string|null)=>!!resource&&[...leisure.entries()].some(([r,l])=>r!==role&&leisureResource(l.activity)===resource);
  const fullRoutineTurn=new Map<CharacterId,number>();
  const companionUsed=new Map<CharacterId,number>();
  const workCompanionUsed=new Map<CharacterId,string>();
  // Ephemeral habit memory: never alter saved household state or manual queues.
  const recentHomeHabits=new Map<CharacterId,import('../src/shared/protocol').ActionId[]>();

  const walkingHome = new Map<CharacterId, { route: WalkRoute; started: number; station?:string; town?:TownWalkSession }>();
  const movementSpeed=(walk:{town?:TownWalkSession})=>walk.town?TOWN_WALK_SPEED:HOME_WALK_SPEED;
  const stationMenuOpen = new Map<CharacterId, string>();
  interface RunningTask { sea?:{action:import('../src/shared/seaBreeze').SeaAction;started:number;duration:number;controls:SeaControl[]}; snow?:{action:import('../src/shared/snowValley').SnowAction;started:number;duration:number;hits:Set<number>}; agility?:{start:number;duration:number;cue?:number;helper?:CharacterId};id: number; role: CharacterId; plan: TaskPlan; timer: ReturnType<typeof setTimeout>; automatic: boolean; spaTimer?:ReturnType<typeof setTimeout>; talkSpot?:{x:number;z:number}; talkAt?:number; waitingArrival?:boolean; gardenWalk?:{route:WalkRoute;started:number}; beginActivity?:()=>void }
  const running = new Map<CharacterId, RunningTask>();
  let bowlingPair:{host:CharacterId;partner:CharacterId;hostId:number;partnerId:number;arrived:Set<CharacterId>;partnerReadyAt:number;partnerTarget:{x:number;z:number};arrivalTimer?:ReturnType<typeof setTimeout>}|undefined;
  const pathLengthForTalk=(route:WalkRoute)=>route.path.reduce((sum,p,i)=>{const prev=route.path[i-1]??route.from;return sum+Math.hypot(p.x-prev.x,p.z-prev.z);},0);
  // Only the owner can enqueue. Each queue is per resident, in memory, and
  // never serialized into the household save; revalidation happens at execution.
  type QueuedEntry={id:number;label:string;plan?:TaskPlan;sleep?:{mode:SleepMode;furnitureId?:number}};
  const queuedTasks = new Map<CharacterId, QueuedEntry[]>();
  let spaOffer:{from:CharacterId;program:import('../src/shared/spa').SpaProgram;expires:number}|undefined;
  let spaPair:{program:import('../src/shared/spa').SpaProgram;steps:ReturnType<typeof spaPairSteps>;index:number;arrived:Set<CharacterId>;done:Set<CharacterId>;ids:Partial<Record<CharacterId,number>>}|undefined;
  const spaRoles=['vlad','alina'] as const;
  let nextQueueId = 0;
  let nextTaskId = 0;

  const online = (): CharacterId[] => Array.from(active.keys());
  const sleepers = new Map<CharacterId, SleepMode>();
  const sleepWishes = new Map<CharacterId,Wish>();
  const autoSleeping = new Set<CharacterId>();
  // Active sleep was already persisted in the household. Resume it when the
  // server restarts instead of leaving a permanently sleeping visual with
  // no wake-up action or recovery timer.
  let repairedSleep=false;
  for(const resident of ['vlad','alina'] as const){
    const sleeper=state.characters[resident];
    if(sleeper.pose!=='sleep'||state.world.places[resident]!=='home')continue;
    const chosen=selectSleepBed(state,resident,
      typeof sleeper.sleepingOn==='number'?sleeper.sleepingOn:undefined);
    if(chosen.ok){
      sleeper.sleepingOn=chosen.bed.id;
      sleepers.set(resident,sleeper.sleepMode==='half'?'half':'full');
      if(sleeper.sleepAutomatic)autoSleeping.add(resident);
    }else{
      sleeper.pose='idle';
      delete sleeper.sleepingOn;
      delete sleeper.sleepMode;delete sleeper.sleepAutomatic;
      repairedSleep=true;
    }
  }
  if(repairedSleep){state.revision++;files.save(state);}
  const shiftVotes = new Set<CharacterId>();
  const timeStatus = (): TimeStatus => ({
    multiplier: timeMultiplier(online(), { vlad: state.activeShifts.vlad || state.careers.residents.vlad.shift,
      alina: state.activeShifts.alina || state.careers.residents.alina.shift }, sleepers, shiftVotes),
    shiftVotes: [...shiftVotes],
    sleepers: Object.fromEntries(sleepers) as TimeStatus['sleepers'],
    paused: isPaused,
    pauseRequestedBy,
  });
  const all = (event: ServerPacket): void => {
    broadcastPacket(active.values(),event);
    if(bowlingPair&&event.type==='task_active'&&event.role===bowlingPair.host&&event.taskId===bowlingPair.hostId){const pair=bowlingPair,task=running.get(pair.partner);if(task){task.waitingArrival=false;broadcastPacket(active.values(),{type:'task_active',role:pair.partner,taskId:pair.partnerId,elapsedMs:0});}}
    if(bowlingPair&&event.type==='task_ended'&&event.role===bowlingPair.host&&event.taskId===bowlingPair.hostId){const pair=bowlingPair;bowlingPair=undefined;if(pair.arrivalTimer)pauseTimers.clear(pair.arrivalTimer);const task=running.get(pair.partner);if(task?.id===pair.partnerId){pauseTimers.clear(task.timer);running.delete(pair.partner);if(task.waitingArrival&&task.gardenWalk){const {route,started}=task.gardenWalk;Object.assign(state.characters[pair.partner],sampleWalk(route,Math.max(0,pauseTimers.now()-started)/1000*HOME_WALK_SPEED/scale).from,{pose:'idle'});state.revision++;try{files.save(state);}catch{}broadcastPacket(active.values(),{type:'snapshot',state});}broadcastPacket(active.values(),{...event,role:pair.partner,taskId:pair.partnerId,effects:undefined});if(queuedTasks.get(pair.partner)?.length)setTimeout(()=>startNextQueued(pair.partner),0);}}
    // Defer until all completion bookkeeping and saves have finished.
    // This also works for homeSessions (including toilet -> hand washing).
    if(event.type==='task_ended'&&spaPair?.ids[event.role]===event.taskId){const pair=spaPair;if(event.outcome!=='completed'){setTimeout(()=>{if(spaPair===pair)cancelSpaPair('Совместная программа прервана');},0);}else{pair.done.add(event.role);if(pair.done.size===2)setTimeout(()=>{if(spaPair===pair)advanceSpaPair();},0);}}
    if(event.type==='task_ended' && (queuedTasks.get(event.role)?.length??0)>0)
      setTimeout(()=>startNextQueued(event.role),0);
  };
  const settingsPacket=():Extract<ServerPacket,{type:'game_settings'}>=>({type:'game_settings',reset:resetVote,resetAvailable:!!options.onResetHousehold});
  const clearResetVote=()=>{if(resetVoteTimer)clearTimeout(resetVoteTimer);resetVoteTimer=undefined;resetVote=undefined;all(settingsPacket());};
  const queueSnapshot = (role:CharacterId) => ({
    type:'task_queue' as const,role,
    tasks:(queuedTasks.get(role)??[]).map(({id,label})=>({id,label})),
  });
  const publishQueue=(role:CharacterId)=>all(queueSnapshot(role));
  const clearQueue=(role:CharacterId)=>{
    if(spaPair)cancelSpaPair('Совместная программа отменена');
    if(!queuedTasks.has(role))return;
    queuedTasks.delete(role);
    publishQueue(role);
  };
  const announceTime = () => {
    all({ type: 'time_status', status: timeStatus() });
    sendClock();
  };
  const clearPauseRequest = () => {
    if (pauseVoteTimer) clearTimeout(pauseVoteTimer);
    pauseVoteTimer = null;
    pauseRequestedBy = null;
  };
  const setPaused = (value: boolean) => {
    if (value === isPaused) return;
    if(value)commitLife();else accountTime(); // commit whole elapsed minutes at the old rate
    clearPauseRequest();
    if (value) pauseTimers.pause(); else pauseTimers.resume();
    isPaused = value;
    lastLifeTick = lifeNow();
    announceTime();
    syncDistrictWalk(!value&&!dogWalkWasBlocked);
    if(!value&&spaPair?.done.size===2)setTimeout(advanceSpaPair,0);
    if(!value)for(const role of active.keys())if(queuedTasks.get(role)?.length)setTimeout(()=>startNextQueued(role),0);
  };
  const leisureRoute = (role: CharacterId, now: number) => {
    const task = leisure.get(role)!;
    return {...sampleWalk(task.route, Math.max(0, Math.min(task.until, now) - task.startedAt) / 1000 * HOME_WALK_SPEED),furnitureId:task.route.furnitureId};
  };
  const sendLeisure = (socket: WebSocket): void => {
    const now = pauseTimers.now();
    for (const [resident, current] of leisure) {
      if (current.until <= now || (current.activity === 'chat' && resident === 'alina')) continue;
      const roles: CharacterId[] = current.activity === 'chat' ? ['vlad', 'alina'] : [resident];
      const routes = Object.fromEntries(roles.map(id => [id, leisureRoute(id, now)]));
      packet(socket, { type: 'home_leisure', roles, activity: current.activity, routes });
    }
    for (const [role, station] of stationMenuOpen) if(station==='fridge'||station==='cupboard')packet(socket, { type: 'storage_event', role, station });
  };
  const closeStorage = (role: CharacterId): void => {
    const station=stationMenuOpen.get(role);
    stationMenuOpen.delete(role);
    if(station==='fridge'||station==='cupboard')all({type:'storage_event',role});
  };
  const stopLeisure = (role: CharacterId, now = pauseTimers.now()): void => {
    const current = leisure.get(role);
    if (!current) return;
    const roles = current.activity === 'chat' ? [role, otherRole(role)] : [role];
    const routes: Partial<Record<CharacterId, WalkRoute>> = {};
    for (const resident of roles) {
      const point = leisureRoute(resident, now).from;
      Object.assign(state.characters[resident], point, { pose: 'idle' });
      routes[resident] = { from: point, path: [] };
      leisure.delete(resident);
    }
    all({ type: 'home_leisure', roles, activity: null, routes });
    if(current.activity==='chat'&&now>=current.until){
      const next=structuredClone(state);
      for(const resident of roles){
        next.characters[resident].social=Math.min(100,next.characters[resident].social+9);
        next.characters[resident].mood=Math.min(100,next.characters[resident].mood+2);
      }
      next.revision++;
      try{files.save(next);state=next;all({type:'snapshot',state});}
      catch(error){console.error('Could not save completed autonomous chat:',error);}
    }
  };
  const stopSleep = (role: CharacterId): void => {
    if (!sleepers.has(role)) {autoSleeping.delete(role);return;}
    accountTime();
    if (state.characters[role].pose === 'sleep') {
      const next = structuredClone(state);
      next.characters[role].pose = 'idle';
      delete next.characters[role].sleepingOn;
      delete next.characters[role].sleepMode;delete next.characters[role].sleepAutomatic;
      next.revision++;
      try { files.save(next); state = next; }
      catch (error) { console.error('Could not save wake-up:', error); return; }
      all({ type: 'snapshot', state });
    }
    sleepers.delete(role);
    autoSleeping.delete(role);
    sleepWishes.delete(role);
    announceTime();
    if(queuedTasks.get(role)?.length)setTimeout(()=>startNextQueued(role),0);
  };
  // Remote career work and ordinary home orders share physical computers.
  // A new remote shift may select either device; a selected device is reserved
  // until the shift ends or its owner explicitly chooses another one.
  const careerDevice=(role:CharacterId)=>{
    const shift=state.careers.residents[role].shift;
    return shift?.mode==='remote'?(shift.homeDevice??(shift.task&&shift.task.phase!=='new'?'laptop':undefined)):undefined;
  };
  const workingComputer=(role:CharacterId)=>state.world.places[role]==='dev-studio'?undefined:state.activeShifts[role]?.homeDevice??careerDevice(role);
  const workReserves=(role:CharacterId,resource:string|null)=>{
    const device=workingComputer(role);
    return !!device&&computerResource(device)===resource;
  };
  const homeTasks = createHomeSessions({
    requirePairArrival:options.requirePairArrival===true,requireSoloArrival:options.requireSoloArrival===true,
    state: () => state, save(next) { files.save(next); state = next; },
    all, send: packet, socket: role => active.get(role),
    busy: role => running.has(role) || sleepers.has(role) || Boolean(state.activeShifts[role] || state.careers.residents[role].shift),
    conversationPosition(role){
      if(sleepers.has(role)||stationMenuOpen.has(role)||state.activeShifts[role]||state.careers.residents[role].shift)return undefined;
      const task=running.get(role);
      if(task)return !task.waitingArrival&&task.talkSpot&&task.talkAt!==undefined&&pauseTimers.now()>=task.talkAt?task.talkSpot:undefined;
      const walk=walkingHome.get(role);
      if(walk)return sampleWalk(walk.route,(pauseTimers.now()-walk.started)/1000*movementSpeed(walk)).from;
      const routine=leisure.get(role);
      if(routine)return leisureRoute(role,pauseTimers.now()).from;
      return seatedTalkPoint(state,role);
    },
    gameTime: () => liveGameTime(),
    now: () => pauseTimers.now(),
    schedule: (cb, ms) => pauseTimers.schedule(cb, ms),
    clearTimer: handle => pauseTimers.clear(handle),
    pausePet: pet => {
      if(state.pets[pet].routine){
        pausePetRoutine(state,pet,liveGameTime());
        all({type:'snapshot',state});
      }
    }, socialTtlMs:options.socialTtlMs,
    resourceBusy: resource => [...running.values()].some(task => task.plan.resource === resource||resource==='pet:verdell'&&task.plan.command.type==='pet_action'&&task.plan.command.action==='bathe')||(['vlad','alina'] as const).some(role=>workReserves(role,resource)),
    releaseIdle(resource,homes){
      for(const [role,idle] of leisure)if(resource!==null&&leisureResource(idle.activity)===resource||idle.route.furnitureId!==undefined&&homes.some(h=>h.furnitureId===idle.route.furnitureId||h.chairId===idle.route.furnitureId))stopLeisure(role);
    },
    prepare(role) {
      closeStorage(role);
      stopLeisure(role);
      const walk = walkingHome.get(role);
      if (walk) {
        const distance = (pauseTimers.now()-walk.started)/1000*movementSpeed(walk);
        Object.assign(state.characters[role],sampleWalk(walk.route,distance).from,{pose:'idle'});
        walkingHome.delete(role);
      }
      lastIntent.set(role, pauseTimers.now());
    },
    nextId: () => ++nextTaskId, timeScale: scale,
  });
  const needsEvent = (role: CharacterId, label: string, before: GameState, after: GameState) => {
    const effects = gains(before, after, role);
    if (Object.keys(effects).length) all({ type: 'need_gain', role, label, effects });
  };
  const lifeNow = options.lifeClock?.now ?? (() => performance.now());
  let lastLifeTick = lifeNow();
  let minuteCarry = 0;
  const timeSinceTick = (now: number) => Math.min(30_000, Math.max(0, now - lastLifeTick));
  /** Charge elapsed real time at the OLD rate before any player changes the rate. */
  const accountTime = (): void => {
    const now = lifeNow();
    const elapsed = timeSinceTick(now);
    lastLifeTick = now;
    if (active.size && !isPaused) minuteCarry += elapsed / 1000 * GAME_MINUTES_PER_REAL_SECOND * timeStatus().multiplier;
  };
  const liveGameTime = (multiplier = timeStatus().multiplier) => clockMinutes(state.clock) + minuteCarry +
    (isPaused ? 0 : timeSinceTick(lifeNow()) / 1000 * GAME_MINUTES_PER_REAL_SECOND * multiplier);
  const sendClock = () => {
    if (!active.size) return;
    const { multiplier } = timeStatus();
    all({ type: 'clock_sync', sample: { minutes: liveGameTime(multiplier), multiplier: isPaused ? 0 : multiplier } });
  };
  const clockSync = setInterval(sendClock, CLOCK_SYNC_MS);
  clockSync.unref();
  // Only the authoritative server moves the clock. With nobody online the
  // household is paused; reconnects never drain the absent player's needs.
  // Free seated rest is a social opportunity, not a blocking work task.
  const friendConversationAvailable=(role:CharacterId)=>state.world.districtDogWalk?.owner!==role&&!isPaused&&!running.has(role)&&!walkingHome.has(role)&&!sleepers.has(role)&&!leisure.has(role)&&!activeCarRide(state,role)&&!homeTasks.conversationActive()&&(!homeTasks.busy(role)||homeTasks.residentialSeated(role)||homeTasks.guestRest(role,'pergola')||homeTasks.guestRest(role,'yardTable')||homeTasks.guestRest(role,'sofa')||homeTasks.guestRest(role,'table'));
  const nextToWalk=(role:CharacterId)=>state.world.districtDogWalk?.owner!==role;
  const commitLife = (): boolean => {
    if (isPaused) return false;
    const now = pauseTimers.now();
    const speedBefore = timeStatus().multiplier;
    accountTime();
    if (!active.size) return false;
    const gameMinutes = Math.min(1440, Math.floor(minuteCarry));
    if (gameMinutes < 1) return false;
    for (const [role, activity] of leisure) {
      if (activity.until <= now) stopLeisure(role, now);
      else {
        const { from, path } = leisureRoute(role, now);
        const pose = path.length ? 'idle' : activity.activity === 'tv' ? 'sit' : activity.activity === 'computer' ? 'work' : 'idle';
        Object.assign(state.characters[role], from, { pose });
      }
    }
    const workEvents:WorkBreakEvent[]=[];
    const bondAvailable=online().filter(role=>nextToWalk(role)&&!running.has(role)&&!homeTasks.busy(role)&&!sleepers.has(role)&&!walkingHome.has(role)&&!leisure.has(role)&&!activeCarRide(state,role));
    const advanced=advanceLife(state, gameMinutes, online(),workEvents,bondAvailable);
    advanceTown(advanced);
    const socialAvailable=online().filter(friendConversationAvailable);
    advanceEncounterPrompts(advanced,socialAvailable);
    advanceAmbientChats(advanced,socialAvailable);
    const winterStored=Object.keys(state.familyLife?.decor?.installed??{}).length-Object.keys(advanced.familyLife?.decor?.installed??{}).length;
    const gardenChange=advanceGarden(advanced.garden,clockMinutes(state.clock),clockMinutes(advanced.clock));
    const alarms=Object.entries(advanced.speakers??{}).filter(([id,d])=>d.reply?.to==='all'&&d.reply.seq!==state.speakers?.[Number(id)]?.reply?.seq).map(([id])=>Number(id));
    expireHomeQuests(advanced);
    const productSales=settleProductSales(advanced);
    const next = settleCompletedShifts(advanced);
    for(const id of ["vlad","alina"] as const){const job=next.state.activeShifts[id];if(job?.homeDevice&&job.startedAt<=clockMinutes(next.state.clock))next.state.characters[id].pose="work";}
    advanceCareers(next.state, clockMinutes(state.clock), clockMinutes(next.state.clock), online());
    homeTasks.checkpoint(next.state);
    const spoiled = expireReadyFood(next.state);
    const sleepBefore = sleepers.size ? structuredClone(next.state) : null;
    const finishedSleeping = recoverSleep(next.state, gameMinutes, sleepers);
    // Only interrupt sleep chosen by the autonomous planner. A manual sleep
    // order retains its explicit target, even with a low bladder need.
    const interruptedSleeping = [...autoSleeping].filter(role=>
      active.has(role)&&sleepers.has(role)&&!finishedSleeping.includes(role)&&
      next.state.characters[role].pose==='sleep'&&next.state.characters[role].bladder<=15);
    for(const role of interruptedSleeping){
      const resident=next.state.characters[role];
      resident.pose='idle';
      delete resident.sleepingOn;
      delete resident.sleepMode;delete resident.sleepAutomatic;
    }
    for(const role of finishedSleeping){fulfillWish(next.state,role,sleepWishes.get(role),state);}
    protectNeeds(next.state);
    const occupiedPets = new Set<PetId>();
    for (const { plan } of running.values()) {
      if (plan.command.type === 'pet_action'&&!['feed','loadFeeder'].includes(plan.command.action)) occupiedPets.add(plan.command.pet);
      if(plan.command.type==='local_activity'&&isSeaAction(plan.command.action)){
        if(plan.command.action==='seaDogWalk'||plan.command.action==='seaPetCare')occupiedPets.add('verdell');
        if(plan.command.action==='seaPetCare')occupiedPets.add('simba');
      }
      if(plan.command.type==='local_activity'&&isSnowAction(plan.command.action)&&plan.resource==='pet:verdell'){
        occupiedPets.add('verdell');
        if(snowActivity(plan.command.action).facility==='pets'&&!snowNeedsDog(plan.command.action))occupiedPets.add('simba');
      }
    }
    for (const { activity } of leisure.values()) if (activity === 'verdell' || activity === 'simba') occupiedPets.add(activity);
    for(const pet of ['simba','verdell'] as const) if(homeTasks.reserved('pet:'+pet))occupiedPets.add(pet);
    const diners=homeTasks.diners();
    for(const [role,task] of running)if(task.plan.command.type==='eat'||task.plan.command.type==='eat_takeout'){const r=diningLocation(next.state,role,task.plan.command.furnitureId)?.route;diners.set(role,r?(r.path.at(-1)??r.from):homeSeat('table',role).approach);}
    const lessonOwner=next.state.pets.verdell.routine?.training?.role;
    if(lessonOwner&&(!active.has(lessonOwner)||running.has(lessonOwner)||homeTasks.busy(lessonOwner)||sleepers.has(lessonOwner)||walkingHome.has(lessonOwner)||leisure.has(lessonOwner)))pausePetRoutine(next.state,'verdell',clockMinutes(next.state.clock));
    const availableOwners=new Set([...active.keys()].filter(role=>!running.has(role)&&!homeTasks.busy(role)&&!sleepers.has(role)&&!walkingHome.has(role)&&!leisure.has(role)&&!next.state.activeShifts[role]&&!next.state.careers.residents[role].shift&&!activeCarRide(next.state,role)));
    runPetRoutines(next.state, gameMinutes, clockMinutes(next.state.clock), occupiedPets,Math.random,catReserved,diners,{cooks:homeTasks.cooks(),availableOwners,returns:petReturns(next.state.world.places,clockMinutes(next.state.clock)),departing:new Map([...walkingHome].flatMap(([role,walk])=>next.state.world.places[role]==='home'&&['home-gate','family-car','alina-car'].includes(walk.station??'')?[[role,walk.route.path.at(-1)??walk.route.from] as const]:[]))});
    if(online().length){advanceGuestCatPet(next.state,clockMinutes(next.state.clock),occupiedPets);advanceGuestDogTreat(next.state,clockMinutes(next.state.clock),occupiedPets);advanceGuestDogCare(next.state,clockMinutes(next.state.clock),occupiedPets);advanceGuestDogFeed(next.state,clockMinutes(next.state.clock),occupiedPets);advanceGuestDogBath(next.state,clockMinutes(next.state.clock),occupiedPets,homeTasks.reserved('bathtub')||[...running.values()].some(t=>t.plan.resource==='bathtub'));advancePetHealth(next.state,gameMinutes);}
    applyLifeMoments(next.state,clockMinutes(state.clock),[...active.keys()].filter(role=>
      !sleepers.has(role)&&!running.has(role)&&!homeTasks.busy(role)&&
      !leisure.has(role)&&!walkingHome.has(role)&&!stationMenuOpen.has(role)&&
      !(queuedTasks.get(role)?.length??0)&&!next.state.activeShifts[role]&&
      !next.state.careers.residents[role].shift));
    const newFamilyEvent=offerLifeEvent(next.state,clockMinutes(state.clock),online());
    const newHolidays=state.clock.day!==next.state.clock.day?occasionsAhead(next.state,0):[];
    const seaNotices=seaWarning(next.state,clockMinutes(state.clock));
    const snowStay=state.world.snowValley;
    const snowPrevious=clockMinutes(state.clock),snowNow=clockMinutes(next.state.clock);
    const snowFinished=snowCheckout(next.state,role=>running.has(role)||homeTasks.busy(role)||sleepers.has(role)||
      (next.state.world.carRides?.[role]?.endsAt??0)>Date.now());
    if(snowFinished.length)recordCarRide(state,next.state,snowFinished);
    const mealBefore=snowMeal(state),mealAfter=snowMeal(next.state);
    const billingMessages = settleFamilyServices(next.state, next.state.money > state.money);
    try { files.save(next.state); }
    catch (error) { console.error('Could not save daily-life clock:', error); return false; }
    minuteCarry -= gameMinutes;
    if (sleepBefore) for (const role of sleepers.keys()) needsEvent(role,'🌙 Сон',sleepBefore,next.state);
    for (const role of [...finishedSleeping,...interruptedSleeping]) { sleepers.delete(role); autoSleeping.delete(role); sleepWishes.delete(role); }
    const careerEnded=(['vlad','alina'] as const).some(role=>state.careers.residents[role].shift&&!next.state.careers.residents[role].shift);
    if (next.completed.length||careerEnded) shiftVotes.clear();
    const arrived = state.world.deliveries.some(d => d.readyAt > clockMinutes(state.clock) &&
      d.readyAt <= clockMinutes(next.state.clock));
    const oldService=resortService(state),newService=resortService(next.state);
    state = next.state;
    all({ type: 'snapshot', state });
    for(const role of seaNotices)all({type:'world_event',role,message:'Морской бриз · до конца аренды домика час'});
    const gardenNotices=[];
    if(winterStored>0)gardenNotices.push('Весна наступила! Ёлка и зимние гирлянды убраны на хранение. Все покупки сохранены.');
    if(gardenChange.ripe)gardenNotices.push('Теплица · созрело грядок: '+gardenChange.ripe);
    if(gardenChange.dry)gardenNotices.push('Теплицу пора полить');
    if(gardenNotices.length)all({type:'billing_event',messages:gardenNotices});
    for(const event of workEvents)if(event.kind!=='toilet')all({type:'world_event',role:event.role,message:event.message});
    for(const role of snowFinished){
      walkingHome.delete(role);clearQueue(role);closeStorage(role);
      all({type:'world_event',role,message:'Снежная долина · аренда завершена, вы вернулись домой'});
    }
    if(snowStay&&!snowFinished.length&&snowPrevious<snowStay.until-60&&snowNow>=snowStay.until-60)
      for(const role of snowStay.guests)all({type:'world_event',role,message:'До выезда из шале остался один игровой час'});
    if(mealAfter?.served&&(!mealBefore?.served||mealBefore.key!==mealAfter.key))
      for(const role of mealAfter.remaining)all({type:'world_event',role,message:'Снежная долина · питание подано в шале'});
    for(const role of ['vlad','alina'] as const){
      const order=state.world.snowValley?.orders[role];
      if(order&&order.readyAt>snowPrevious&&order.readyAt<=snowNow)all({type:'world_event',role,message:'Кафе «У камина» · ваш заказ подан'});
    }
    if(newService?.served&&(!oldService?.served||oldService.key!==newService.key))for(const role of newService.remaining)all({type:'world_event',role,message:'Лазурный берег · '+RESORT_MEALS[newService.meal].name+' подан на веранду'});
    if(productSales.length)all({type:'world_event',role:'vlad',message:productSales.join(' · ')});
    if(newFamilyEvent&&state.familyLife?.event)all({type:'billing_event',messages:['✨ '+LIFE_EVENTS[state.familyLife.event.id].title+' · Телефон → События']});
    if(newHolidays.length)all({type:'billing_event',messages:newHolidays.map(h=>'🎉 Сегодня: '+OCCASIONS[h.id].title+' · Телефон → Праздники')});
    for(const id of alarms){const speaker=state.furnishing.placed.find(p=>p.id===id);if(!speaker)continue;for(const role of online())if(state.world.places[role]==='home'&&Math.hypot(state.characters[role].x-speaker.x,state.characters[role].z-speaker.z)<=8){stopSleep(role);packet(active.get(role)!,{type:'world_event',role,message:'Будильник: пора вставать!'});}}
    if (spoiled.length) {
      const portions = spoiled.reduce((count,batch)=>count+batch.portions,0);
      const samples = [...new Set(spoiled.map(batch=>readyFoodName(batch.kind,batch.item)))].slice(0,2);
      all({ type: 'ready_food_spoiled', message: '🥀 Испортилась готовая еда: '+samples.join(', ')+
        (spoiled.length>2?' и другое':'')+' · выброшено порций: '+portions });
    }
    if (finishedSleeping.length || interruptedSleeping.length || next.completed.length || careerEnded || speedBefore !== timeStatus().multiplier) announceTime();
    for(const id of [...finishedSleeping,...interruptedSleeping])if(queuedTasks.get(id)?.length)setTimeout(()=>startNextQueued(id),0);
    if (arrived) all({ type: 'delivery_arrived' });
    homeTasks.recheckAccess();
    if (billingMessages.length) {
      all({ type: 'billing_event', messages: billingMessages });
      homeTasks.recheckAccess();
      for (const [role, task] of running) {
        const reason = taskAccessError(state, task.plan.command);
        if (reason) stopTask(role, reason);
      }
      if (!serviceAvailable(state.billing, 'internet', clockMinutes(state.clock)))
        for (const [role, task] of leisure) if (task.activity === 'computer') stopLeisure(role);
    }
    for (const done of next.completed) all({type:'job_event',role:done.role,outcome:'finished',message:done.message});
    return true;
  };
  const reapFinishedWalks = (now: number,townOnly=false): void => {
    for(const [role,walk] of walkingHome){
      if(townOnly&&!walk.town)continue;
      const length=walk.route.path.reduce((distance,point,index)=>{
        const prev=walk.route.path[index-1]??walk.route.from;
        return distance+Math.hypot(point.x-prev.x,point.z-prev.z);
      },0);
      // Companion walks replan only at a completed leg. The same walkingHome
      // entry is replaced by normal manual movement/task/travel/disconnect paths,
      // so no separate follow timer can unexpectedly restart a cancelled walk.
      const arrival=walk.started+length/movementSpeed(walk)*1000;
      if(walk.town&&now>=arrival){
        const socket=active.get(role);
        const at=liveGameTime();
        const route=socket&&timeStatus().multiplier===1&&!running.has(role)&&!homeTasks.busy(role)&&!sleepers.has(role)&&!leisure.has(role)&&!activeCarRide(state,role)&&!state.activeShifts[role]&&!state.careers.residents[role].shift
          ?townWalkNext(state,walk.town,role,at):undefined;
        if(route){
          const next=structuredClone(state);Object.assign(next.characters[role],route.path.at(-1)??route.from,{pose:'idle'});next.revision++;
          let saved=false;try{files.save(next);saved=true;}catch{}
          if(saved){state=next;walkingHome.set(role,{route,started:now,town:walk.town});all({type:'snapshot',state});all({type:'world_path',place:state.world.places[role],role,path:route.path,walkSpeed:TOWN_WALK_SPEED,walkMinute:at});continue;}
        }
        walkingHome.delete(role);lastIntent.set(role,now);
        if(socket)packet(socket,{type:'town_reply',message:'Прогулка завершена. Можно продолжить свои дела.'});
        continue;
      }
      // Leave a small grace period for ordinary mobile animation interpolation.
      if(now>=arrival+700){
        walkingHome.delete(role);
        lastIntent.set(role,Math.max(lastIntent.get(role)??0,arrival));
      }
    }
  };
  // Ordinary life ticks are four seconds apart. A follower cannot wait that
  // long at every waypoint without losing the NPC. This lightweight poll
  // examines at most two active walks and plans only on a completed leg.
  const companionTicker=setInterval(()=>{if(!isPaused&&[...walkingHome.values()].some(w=>w.town))reapFinishedWalks(pauseTimers.now(),true);},100);
  companionTicker.unref();
  let lastDistrictWalkTick=pauseTimers.now();
  let nextDogWalkSync=0;
  let dogWalkWasBlocked=false;
  let dogWalkObstacleSince=0;
  let nextDogWalkDetour=0;
  const syncDistrictWalk=(running:boolean)=>{
    const walk=state.world.districtDogWalk;
    if(walk)all({type:'district_dog_clock',id:walk.id,elapsed:walk.elapsed,running});
  };
  const dogWalkTicker=setInterval(()=>{
    const now=pauseTimers.now();
    const delta=Math.min(250,Math.max(0,now-lastDistrictWalkTick));
    lastDistrictWalkTick=now;
    const walk=state.world.districtDogWalk;
    if(!walk||isPaused||!active.size||!delta)return;
    const current=dogWalkFrame(walk);
    const look=dogWalkFrame(walk,walk.elapsed+Math.max(delta,360));
    let obstacle:Point|undefined;
    if(current.place===look.place&&current.index===look.index){
      const other=otherRole(walk.owner);
      const otherWalk=walkingHome.get(other);
      const otherPoint=otherWalk?sampleWalk(otherWalk.route,Math.max(0,now-otherWalk.started)*movementSpeed(otherWalk)/1000).from:state.characters[other];
      const people=active.has(other)&&state.world.places[other]===current.place?[otherPoint]:[];
      if(current.place==='district')people.push(...townSceneGuests(state,'district',liveGameTime()).poses.values());
      const obstructs=(start:Point,end:Point,p:Point,gap:number)=>{
        const d=Math.hypot(end.x-p.x,end.z-p.z);
        return d<gap&&d+.018<Math.hypot(start.x-p.x,start.z-p.z);
      };
      obstacle=people.find(p=>obstructs(current.owner.point,look.owner.point,p,.64)||obstructs(current.dog.point,look.dog.point,p,.40));
    }
    if(!obstacle)dogWalkObstacleSince=0;
    else if(!dogWalkObstacleSince)dogWalkObstacleSince=now;
    let detour=false;
    if(obstacle&&now-dogWalkObstacleSince>1050&&now>=nextDogWalkDetour){
      nextDogWalkDetour=now+1600;
      detour=detourDistrictDogWalk(walk,obstacle);
      if(detour)obstacle=undefined;
    }
    const blocked=!!obstacle;
    const before=state.world.places[walk.owner];
    const changed=detour||!blocked&&advanceDistrictDogWalk(state,delta);
    if(changed){
      state.revision++;
      try{files.save(state);}catch(error){console.error('Could not save dog walk checkpoint',error);}
      all({type:'snapshot',state});
      if(!state.world.districtDogWalk){
        lastIntent.set(walk.owner,now);
        all({type:'world_event',role:walk.owner,message:'Верделл вернулся домой'});
        return;
      }
    }
    if(changed||before!==state.world.places[walk.owner]||now>=nextDogWalkSync||blocked!==dogWalkWasBlocked){
      syncDistrictWalk(!blocked);
      nextDogWalkSync=now+450;
      dogWalkWasBlocked=blocked;
    }
  },70);
  dogWalkTicker.unref();
  const lifeTicker = setInterval(() => {
    if (isPaused) return;
    reapFinishedWalks(pauseTimers.now());
    const lifeChanged=commitLife();
    for(const [role,socket] of active)startCoachedFitness(role,socket);
    if (!lifeChanged) return;
    const now = pauseTimers.now();
    const available: CharacterId[] = [];
    const legacyIdle: CharacterId[] = [];
    for (const [role, socket] of active) {
      const mode=state.autonomy[role];
      if(mode!=='off'&&urgentPhysicalNeed(state,role)&&leisure.has(role))stopLeisure(role);
      // Offline players, manual tasks, work, sleep, travelling and interactive
      // storage sessions are never taken over by the automatic decision engine.
      if(!nextToWalk(role)||state.world.places[role]!=='home'||!inHomeGrounds(state.characters[role])||sleepers.has(role)||
        running.has(role)||homeTasks.busy(role)||(queuedTasks.get(role)?.length??0)>0||state.activeShifts[role]||
        state.careers.residents[role].shift||stationMenuOpen.has(role)||
        walkingHome.has(role)||state.pets.verdell.routine?.training?.role===role||
        now-(lastIntent.get(role)??now)<(mode==='off'?legacyIdleMs:idleAutonomyMs))continue;
      // Off means the exact existing 0.16 background routine, not a frozen
      // resident: rare idle walks and rescue only when a vital need reaches 8%.
      if(mode==='off'){
        const oldCommand=now-(lastAutoCare.get(role)??0)>=
          (options.autonomyTiming?.careCooldownMs??70_000)&&urgentHomeAction(state,role);
        const oldPlan=oldCommand&&planTask(oldCommand);
        if(oldPlan&&!taskAccessError(state,oldPlan.command)&&
          ![...running.values()].some(task=>oldPlan.resource&&task.plan.resource===oldPlan.resource)){
          stopLeisure(role);
          lastAutoCare.set(role,now);
          beginTask(role,socket,oldPlan,true);
        }else if(!leisure.has(role))legacyIdle.push(role);
        continue;
      }
      // Real sleep uses the existing bed-reservation and time-control system,
      // including bought beds. Never lie down on a sold invisible starter bed.
      const resident=state.characters[role];
      const energyMostUrgent=resident.energy<=Math.min(
        resident.bladder,resident.hunger,resident.hygiene);
      const emergency=urgentPhysicalNeed(state,role);
      if(resident.energy<=50&&energyMostUrgent&&(!emergency||emergency==='energy')){
        if(startSleepRequest(role,socket,{mode:'full'},true)){lastAutoCare.set(role,now);continue;}
      }
      let started=false;
      const mostCritical=Math.min(...(['bladder','hunger','energy','hygiene'] as const)
        .map(need=>state.characters[role][need]));
      if(now-(lastAutoCare.get(role)??0)>=careCooldownMs||mostCritical<=15){
        const choices=autonomyCandidates(state,role);
        for(const candidate of mode==='full'?rankCareChoices(state,role,choices,fullHistory.get(role)??[]):choices){
          if(emergency&&!['bladder','hunger','energy','hygiene'].includes(candidate.need))continue;
          if(mode==='full'&&candidate.command.type==='pet_action'&&!autoPetAvailable(state,candidate.command.pet))continue;
          const plan=planTask(candidate.command);
          if(!plan||taskAccessError(state,plan.command))continue;
          if(idleResourceBusy(role,plan.resource)||workReserves(otherRole(role),plan.resource))continue;
          if((plan.resource&&homeTasks.reserved(plan.resource))||
            [...running.values()].some(task=>plan.resource&&task.plan.resource===plan.resource))continue;
          const validation=evaluateTask(state,role,plan.command);
          if(!validation.ok)continue;
          // Preparing food is a legitimate intermediate step.
          const preparesFood=candidate.need==='hunger'&&(plan.command.type==='cook'||plan.command.type==='act'&&plan.command.actionId==='kitchenServe');
          if(!preparesFood&&validation.state.characters[role][candidate.need]<=resident[candidate.need])continue;
          stopLeisure(role);
          beginTask(role,socket,plan,true);
          if(!running.has(role)&&!homeTasks.busy(role))continue;
          lastAutoCare.set(role,now);
          if(mode==='full')fullHistory.set(role,rememberFull(fullHistory.get(role)??[],activityIdentity(candidate.command)));
          started=true;
          break;
        }
      }
      if(started||mode==='needs')continue;
      if(emergency){stopLeisure(role);continue;}
      if(!leisure.has(role)&&now-(lastAutoCare.get(role)??0)>=leisureCooldownMs) {
        if(mode==='full'){
          // Alternate ordinary household chores with leisure: without this
          // both residents could only repeat TV/computer/pet interactions.
          const turn=fullRoutineTurn.get(role)??0;
          const remember=(command?:import('../src/shared/protocol').TimedCommand)=>{fullRoutineTurn.set(role,turn+1);if(command)fullHistory.set(role,rememberFull(fullHistory.get(role)??[],activityIdentity(command)));};
          // Keep a short natural chat window from being consumed by a new
          // solo chore. Critical needs still execute before this block.
          const partner=otherRole(role);
          if(now<(fullRetry.get(role)??0))continue;
          const sharedWindow=active.has(partner)&&familyAutonomyReady(state)&&!running.has(partner)&&!homeTasks.busy(partner)&&!leisure.has(partner)&&!stationMenuOpen.has(partner)&&!walkingHome.has(partner)&&(queuedTasks.get(partner)?.length??0)===0&&
            Math.floor(clockMinutes(state.clock)/125)%3===0;
          // The first idle turn preserves the established spontaneous leisure.
          // Later turns prefer bounded useful routines and independent company.
          const legacyPeer=running.get(partner);
          const peerTask=homeTasks.soloCompanionTask(partner)??(legacyPeer?.talkAt!==undefined&&now>=legacyPeer.talkAt?{id:legacyPeer.id,command:legacyPeer.plan.command}:undefined);
          const daily=dailyCompleted(state,role);
          const tryEveryday=(command:import('../src/shared/protocol').TimedCommand)=>{
            if(command.type==='pet_action'&&!autoPetAvailable(state,command.pet))return false;
            const plan=planTask(command);
            if(!plan||idleResourceBusy(role,plan.resource)||taskAccessError(state,plan.command)||
               plan.resource&&(homeTasks.reserved(plan.resource)||[...running.values()].some(t=>t.plan.resource===plan.resource))||
               !evaluateTask(state,role,plan.command).ok)return false;
            beginTask(role,socket,plan,true);
            if(!running.has(role)&&!homeTasks.busy(role))return false;
            lastAutoCare.set(role,now);remember(command);return true;
          };
          const peerShift=active.has(partner)?activeHomeWork(state,partner):undefined;
          if(peerShift){
            for(const command of workCoffeeChoices(state,role)){
              if(tryEveryday(command)){started=true;break;}
            }
            if(started)continue;
            const key=peerShift.job+':'+peerShift.startedAt;
            if(workCompanionUsed.get(role)!==key)for(const command of workCompanionChoices(state,role)){
              if(tryEveryday(command)){workCompanionUsed.set(role,key);started=true;break;}
            }
          }
          if(started)continue;
          if(peerTask&&companionUsed.get(role)!==peerTask.id){
            for(const command of companionChoices(state,role,peerTask.command)){
              if(tryEveryday(command)){companionUsed.set(role,peerTask.id);started=true;break;}
            }
          }
          if(started)continue;
          if(turn>0&&!sharedWindow){
            for(const choice of dailyRoutineChoices(state,role,daily)){
              if(tryEveryday(choice.command)){started=true;break;}
            }
          }
          if(started)continue;
          if(role==='alina'&&!sharedWindow&&!daily.has('morningHair')&&turn%3===1&&state.clock.minute>=360&&state.clock.minute<720&&(!state.vanity?.hair||state.vanity.hair.until<=clockMinutes(state.clock))&&mostCritical>50){
            const plan=planTask({type:'vanity_care',care:'brush'})!;beginTask(role,socket,plan,true);if(homeTasks.busy(role)){lastAutoCare.set(role,now);remember(plan.command);started=true;continue;}
          }
          if(turn%3===2&&!sharedWindow){
            for(const command of rankFull(state,role,fullLeisureCandidates(state,role,Math.floor(turn/3)),fullHistory.get(role)??[])){
              const plan=planTask(command);
              if(!plan||idleResourceBusy(role,plan.resource)||taskAccessError(state,plan.command)||
                plan.resource&&(homeTasks.reserved(plan.resource)||[...running.values()].some(t=>t.plan.resource===plan.resource))||
                !evaluateTask(state,role,plan.command).ok)continue;
              beginTask(role,socket,plan,true);
              if(!running.has(role)&&!homeTasks.busy(role))continue;
              lastAutoCare.set(role,now);remember(plan.command);started=true;break;
            }
          }
          if(turn%3===1&&!sharedWindow){
            const recent=recentHomeHabits.get(role)??[];
            const chores=homeHabitCommands(state,role,Math.floor(turn/3),recent).filter(({habit})=>
              habit!=='bedMake'||(!daily.has('makeBed')&&state.characters[partner].pose!=='sleep')).filter(({habit})=>
              habit!=='bathTeeth'||!(state.clock.minute<660?daily.has('morningTeeth'):state.clock.minute>=1200?daily.has('eveningTeeth'):false));
            for(const {habit,command} of chores){
              const plan=planTask(command);
              if(!plan || idleResourceBusy(role,plan.resource) || taskAccessError(state,plan.command) ||
                  plan.resource && (homeTasks.reserved(plan.resource) ||
                    [...running.values()].some(t=>t.plan.resource===plan.resource)))continue;
              if(!evaluateTask(state,role,plan.command).ok)continue;
              beginTask(role,socket,plan,true);
              if(!running.has(role)&&!homeTasks.busy(role))continue;
              lastAutoCare.set(role,now);
              // Remember *started* work, not an unavailable suggestion.
              recentHomeHabits.set(role,[...recent.filter(id=>id!==habit),habit].slice(-3));remember(plan.command);
              started=true;
              break;
            }
          }
        }
        if(!started)available.push(role);
      }
    }
    // Keep the original 0.16 idle entertainment in OFF mode as well. The
    // expanded planner must not replace it or invent new obligations.
    if(legacyIdle.length){
      const oldOptions:HomeLeisure[]=['tv','computer','simba'];
      if(!serviceAvailable(state.billing,'internet',clockMinutes(state.clock)))
        oldOptions.splice(oldOptions.indexOf('computer'),1);
      if(!state.world.dogWalker)oldOptions.push('verdell');
      const oldChoices=oldOptions.filter(activity=>
        (activity!=='verdell'&&activity!=='simba'||autoPetAvailable(state,activity))&&!(activity==='tv'&&guestSofaReserved(state))&&
        ![...leisure.values()].some(current=>current.activity===activity)&&
        !(activity==='computer'&&(['vlad','alina'] as const).some(role=>workReserves(role,'desk')))&&
        !homeTasks.reserved(activity==='tv'?'tv':activity==='computer'?'desk':'pet:'+activity)&&
        ![...running.values()].some(task=>task.plan.resource===
          leisureResource(activity)));
      const activity=oldChoices[Math.floor(Math.random()*oldChoices.length)];
      if(activity){
        const role=legacyIdle[Math.floor(Math.random()*legacyIdle.length)];
        const route=planLeisureRoute(state,role,activity);
        if(route&&(route.furnitureId===undefined||!homeTasks.furnitureBusy(route.furnitureId))){
          if(activity==='verdell'||activity==='simba'){
            pausePetRoutine(state,activity,liveGameTime());
            state.revision++;
            all({type:'snapshot',state});
          }
          leisure.set(role,{activity,startedAt:now,until:now+leisureDurationMs(route),route});
          all({type:'home_leisure',roles:[role],activity,routes:{[role]:route}});
        }
      }
    }
    // Full autonomy on both devices is permission for lightweight, free
    // companionship only. Never seize a manual task or queued command.
    if((['vlad','alina'] as const).every(r=>active.has(r)&&state.autonomy[r]==='full'&&
      !sleepers.has(r)&&!stationMenuOpen.has(r)&&!walkingHome.has(r)&&state.pets.verdell.routine?.training?.role!==r&&(queuedTasks.get(r)?.length??0)===0&&
      now-(lastIntent.get(r)??now)>=idleAutonomyMs&&(!running.has(r)||running.get(r)?.automatic)&&(!homeTasks.busy(r)||homeTasks.automatic(r)))){
      const from:CharacterId=Math.floor(clockMinutes(state.clock)/125)%2===0?'vlad':'alina';
      if(homeTasks.autoConversation(familyAutoInitiator(state,from)))return;
    }
    if(homeTasks.conversationActive())return;
    if(!available.length)return;
    // A full-autonomy pair may become idle on adjacent 20ms ticks because
    // their login/manual-intent timestamps differ. Without a short pairing
    // grace the first player starts a 20-second solo activity and the shared
    // chat never happens. Wait only when the other FULL-mode player is
    // physically at home, unoccupied and about to clear their idle timer;
    // never commandeer a busy or manually controlled resident.
    if(available.length===1&&state.autonomy[available[0]]==='full'&&
        Math.floor(clockMinutes(state.clock)/125)%3===0){
      const other=otherRole(available[0]);
      const age=now-(lastIntent.get(other)??now);
      const otherIdleThreshold=idleAutonomyMs;
      if(active.has(other)&&state.autonomy[other]==='full'&&
          state.world.places[other]==='home'&&inHomeGrounds(state.characters[other])&&
          !sleepers.has(other)&&!running.has(other)&&!homeTasks.busy(other)&&
          (queuedTasks.get(other)?.length??0)===0&&!state.activeShifts[other]&&
          !state.careers.residents[other].shift&&!walkingHome.has(other)&&
          !stationMenuOpen.has(other)&&!leisure.has(other)&&
          (age>=0&&age<otherIdleThreshold ||
           now-(lastAutoCare.get(other)??0)<leisureCooldownMs &&
           leisureCooldownMs-(now-(lastAutoCare.get(other)??0))<=3000)){
        return;
      }
    }
    // Only two idle residents who explicitly opted into FULL autonomy may
    // perform a shared spontaneous chat; neither character is commandeered
    // from manual control, study, sleep or any other task.
    if(available.length===2&&familyAutonomyReady(state)&&available.every(role=>state.autonomy[role]==='full')&&
        Math.floor(clockMinutes(state.clock)/125)%3===0){
      if(Math.floor(clockMinutes(state.clock)/125)%2===1&&homeTasks.autoFamilyLeisure(available[0]))return;
      const routes:Partial<Record<CharacterId,WalkRoute>>={};
      for(const role of available){
        const route=planLeisureRoute(state,role,'chat');
        if(!route)return;
        routes[role]=route;
      }
      const chatUntil=now+Math.max(...available.map(role=>leisureDurationMs(routes[role]!)));
      for(const role of available){
        leisure.set(role,{activity:'chat',startedAt:now,until:chatUntil,route:routes[role]!});
        lastAutoCare.set(role,now);
        fullRoutineTurn.set(role,(fullRoutineTurn.get(role)??0)+1);
      }
      all({type:'home_leisure',roles:available,activity:'chat',routes});
      return;
    }
    for(const role of available){
      const turn=fullRoutineTurn.get(role)??0;
      const ordered=fullIdleChoices(state,role,Math.floor(clockMinutes(state.clock)/135),recentLeisure.get(role)??[]).filter(a=>turn>0||a!=='stroll');
      let idleStarted=false;
      for(const activity of ordered){
        if(activity==='tv'&&guestSofaReserved(state))continue;
        if(activity==='computer'&&(!serviceAvailable(state.billing,'internet',clockMinutes(state.clock))||(['vlad','alina'] as const).some(role=>workReserves(role,'desk'))))continue;
        if((activity==='verdell'||activity==='simba')&&!autoPetAvailable(state,activity))continue;
        const resource=activity==='tv'?'tv':activity==='computer'?'desk':'pet:'+activity;
        if([...leisure.values()].some(current=>current.activity===activity)||
           homeTasks.reserved(resource)||
           [...running.values()].some(task=>task.plan.resource===resource))continue;
        const route=planLeisureRoute(state,role,activity);
        if(!route||route.furnitureId!==undefined&&homeTasks.furnitureBusy(route.furnitureId))continue;
        if(activity==='verdell'||activity==='simba'){
          pausePetRoutine(state,activity,liveGameTime());
          state.revision++;
          all({type:'snapshot',state});
        }
        leisure.set(role,{activity,startedAt:now,until:now+leisureDurationMs(route),route});
        recentLeisure.set(role,[...(recentLeisure.get(role)??[]),activity].slice(-4));
        fullRoutineTurn.set(role,turn+1);idleStarted=true;
        lastAutoCare.set(role,now);
        all({type:'home_leisure',roles:[role],activity,routes:{[role]:route}});
        break;
      }
      if(!idleStarted){fullRetry.set(role,now+Math.max(500,leisureCooldownMs));fullRoutineTurn.set(role,turn+1);}
    }
  }, options.lifeClock?.tickMs ?? 4000);
  lifeTicker.unref();
  const stopTask = (role: CharacterId, reason: string): void => {
    if(bowlingPair?.partner===role){stopTask(bowlingPair.host,reason);return;}
    if (homeTasks.cancel(role, reason)) return;
    const task = running.get(role);
    if (!task) return;
    pauseTimers.clear(task.timer);
    if(task.spaTimer)pauseTimers.clear(task.spaTimer);
    running.delete(role);
    if(guestOuting(state)?.venueMatch?.taskId===task.id||guestOuting(state)?.badminton?.taskId===task.id){finishOutingHockey(state,role,task.id,false);finishOutingBadminton(state,role,task.id,false);state.revision++;try{files.save(state);}catch(error){console.warn('Cancelled guest match save failed',error);}all({type:'snapshot',state});}
    if(task.waitingArrival&&task.gardenWalk){
      const {route,started}=task.gardenWalk;
      Object.assign(state.characters[role],sampleWalk(route,(pauseTimers.now()-started)/1000*HOME_WALK_SPEED).from,{pose:'idle'});
      state.revision++;
      all({type:'snapshot',state});
    }
    if(task.plan.command.type==='pet_action'&&(task.plan.command.action==='bathe'||task.plan.command.action==='bedTogether')){pausePetRoutine(state,'verdell',liveGameTime());state.revision++;all({type:'snapshot',state});}
    if(task.plan.fitnessProgram||task.plan.spaProgram)clearQueue(role);
    if(task.plan.command.type==='garden_work'){
      const waiting=queuedTasks.get(role);
      if(waiting&&task.plan.gardenBatch){
        const remaining=waiting.filter(entry=>!entry.plan?.gardenBatch);
        if(remaining.length)queuedTasks.set(role,remaining);else queuedTasks.delete(role);
        publishQueue(role);
      }
      if(queuedTasks.get(role)?.length)setTimeout(()=>startNextQueued(role),0);
    }
    all({ type: 'task_ended', role, taskId: task.id, outcome: 'cancelled', message: reason });
  };
  function catReserved(site:CatPerch):boolean {
    if(homeTasks.blocksCat(site)||site.key==='starter:sofa'&&(guestSofaReserved(state)||guestLivingRoomOccupied(state)))return true;
    for(const [role,routine] of leisure)if(routine.activity==='tv'){
      if(site.key==='starter:sofa'&&catSeatOverlap(site,site.key,homeSeat('sofa',role).position))return true;
      if(site.key.startsWith('placed:')&&Math.hypot((routine.route.path.at(-1)??routine.route.from).x-site.approach.x,(routine.route.path.at(-1)??routine.route.from).z-site.approach.z)<1.6)return true;
    }
    return [...running.values()].some(t=>t.plan.command.type==='sleep_approach'?site.key===(t.plan.command.bed==='starter'?'starter:bed':'placed:'+t.plan.command.bed):t.plan.command.type==='act'&&['bedSleep','bedNap','bedMake','bedStretch'].includes(t.plan.command.actionId)&&site.key==='starter:bed');
  }
  const beginTask = (role: CharacterId, socket: WebSocket, plan: TaskPlan, automatic = false): void => {
    if(plan.command.type==='local_activity'&&outingSeatReserved(state,role,state.world.places[role],plan.command.station)){if(!automatic)packet(socket,{type:'error',reason:'Место занято другом'});return;}
    if(spaPair&&!plan.spaPaired){if(!automatic)packet(socket,{type:'error',reason:'Сначала заверши совместную программу SPA'});return;}
    if (usesHomeSession(plan.command)&&!(automatic&&plan.command.type==='local_activity'&&resortRestRefreshment(plan.command.action))) {
      homeTasks.start([role], plan, socket, automatic);
      return;
    }
    if (state.activeShifts[role] || running.has(role) || homeTasks.busy(role)) {
      if(!automatic) packet(socket, { type: 'error', reason: 'Персонаж занят. Сначала заверши или отмени текущее действие' });
      return;
    }
    const incomingWalk=walkingHome.get(role);
    if((plan.command.type==='garden_work'||plan.command.type==='local_activity'&&(isSnowAction(plan.command.action)||isSeaAction(plan.command.action)))&&incomingWalk){
      const distance=(pauseTimers.now()-incomingWalk.started)/1000*HOME_WALK_SPEED;
      Object.assign(state.characters[role],sampleWalk(incomingWalk.route,distance).from,{pose:'idle'});
    }
    walkingHome.delete(role);
    if(workReserves(otherRole(role),plan.resource)){if(!automatic) packet(socket,{type:"error",reason:"Компьютер занят работой второго персонажа"});return;}
    const bath=plan.command.type==='pet_action'&&plan.command.action==='bathe';
    const assisted=plan.command.type==='pet_action'&&plan.command.action==='bedTogether';
    const bedPlacement=assisted?manualDogBedPlan(state,role):null;
    if(assisted&&(!bedPlacement||state.pets.verdell.routine?.kind==='bedTogether')){if(!automatic)packet(socket,{type:'error',reason:'Нет свободного подхода к двуспальной кровати'});return;}
    if(bedPlacement&&plan.command.type==='pet_action')plan={...plan,command:{...plan.command,placement:bedPlacement.placement}};
    const dogCare=plan.command.type==='pet_action'&&plan.command.pet==='verdell';
    if(dogCare&&([...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.pet==='verdell'&&(bath||assisted||t.plan.command.action==='bathe'||t.plan.command.action==='bedTogether'))||(bath||assisted)&&homeTasks.reserved('pet:verdell'))){if(!automatic) packet(socket,{type:'error',reason:'Верделл сейчас занят'});return;}
    // A personal program reserves its upcoming equipment for the duration of the visit.
    if(plan.resource?.startsWith('fitness:')&&[...queuedTasks.entries()].some(([owner,queue])=>owner!==role&&queue.some(e=>e.plan?.coached&&e.plan.resource===plan.resource))){if(!automatic)packet(socket,{type:'error',reason:'Тренажёр зарезервирован персональным тренером второго игрока'});return;}
    const occupied = plan.resource && [...running.values()].find(task => task.plan.resource === plan.resource);
    if ((plan.resource && homeTasks.reserved(plan.resource)) || (plan.command.type==='local_activity'&&
        plan.command.action==='unpack'&&homeTasks.reserved('shopping'))) {
      if (!automatic) packet(socket, { type: 'error', reason: 'Это место сейчас занято вторым игроком' });
      return;
    }
    if (occupied && (automatic || !occupied.automatic)) {
      if(!automatic) packet(socket, { type: 'error', reason: 'Это место сейчас занято вторым игроком' });
      return;
    }
    const fitnessRoute=plan.command.type==='local_activity'&&((plan.command.action==='fitnessTrain'||plan.coached)&&state.world.places[role]==='fitness'||plan.command.action.startsWith('spa')&&state.world.places[role]==='spa')
      ?applyWorld(state,role,{type:'approach',place:state.world.places[role],station:plan.command.station},active.has(otherRole(role))):undefined;
    if(fitnessRoute&&!fitnessRoute.ok){if(!automatic) packet(socket,{type:'error',reason:fitnessRoute.reason});return;}
    const gardenWork=plan.command.type==='garden_work'?plan.command:undefined;
    const gardenApproach=gardenWork?applyWorld(state,role,{type:'approach',place:'home',station:gardenStation(gardenWork)},active.has(otherRole(role))):undefined;
    if(gardenApproach&&!gardenApproach.ok){packet(socket,{type:'error',reason:gardenApproach.reason});return;}
    const gardenTarget=gardenApproach?.ok?{x:gardenApproach.state.characters[role].x,z:gardenApproach.state.characters[role].z}:undefined;
    if(gardenWork&&gardenTarget)plan={...plan,command:{...gardenWork,target:gardenTarget,hose:gardenWork.action==='water'&&state.garden?.equipment.hose===true}};
    const seaCommand=plan.command.type==='local_activity'&&isSeaAction(plan.command.action)?plan.command:undefined;
    const seaApproach=seaCommand&&applyWorld(state,role,{type:'approach',place:SEA_PLACE,station:seaCommand.station},active.has(otherRole(role)));
    if(seaApproach&&!seaApproach.ok){packet(socket,{type:'error',reason:seaApproach.reason});return;}
    const seaTarget=seaApproach?.ok?seaApproach.state.characters[role]:undefined;
    const seaRun=seaCommand?seaSeed(state,role):undefined;
    const snowCommand=plan.command.type==='local_activity'&&isSnowAction(plan.command.action)?plan.command:undefined;
    const snowApproach=snowCommand&&applyWorld(state,role,{type:'approach',place:'snow-valley',station:snowCommand.station},active.has(otherRole(role)));
    if(snowApproach&&!snowApproach.ok){packet(socket,{type:'error',reason:snowApproach.reason});return;}
    const snowTarget=snowApproach?.ok?snowApproach.state.characters[role]:undefined;
    const outing=guestOuting(state);if(plan.command.type==='local_activity'&&plan.command.action==='badminton'&&outing?.role===role&&outing.place==='park'&&outing.station==='park-badminton'&&!outingJoinReady(state,role,'park-badminton','badminton')){if(!automatic)packet(socket,{type:'error',reason:'Друг ещё не готов или времени на матч недостаточно'});return;}
    if(plan.command.type==='local_activity'&&(isOutingVenueAction(plan.command.action))&&(automatic||!outingJoinReady(state,role,plan.command.station,plan.command.action))){if(!automatic)packet(socket,{type:'error',reason:'Друг ещё не готов к партии'});return;}
    if(plan.command.type==='local_activity'&&plan.command.groupBowling&&!groupBowlingReady(state,role,false,plan.bowlingPartner)){if(!automatic)packet(socket,{type:'error',reason:'Для групповой партии нужны оба друга и свободное время'});return;}
    const outingApproach=plan.command.type==='local_activity'&&outingJoinReady(state,role,plan.command.station,plan.command.action)?applyWorld(state,role,{type:'approach',place:outing!.place,station:plan.command.station},active.has(otherRole(role))):undefined;
    if(outingApproach&&!outingApproach.ok){if(!automatic)packet(socket,{type:'error',reason:outingApproach.reason});return;}
    const validation = seaCommand&&isSeaAction(seaCommand.action)?seaLocalActivity(state,role,seaCommand.action,seaCommand.station,true):snowCommand&&isSnowAction(snowCommand.action)?
      snowLocalActivity(state,role,snowCommand.action,snowCommand.station,!!snowTarget,true):
      evaluateTask(outingApproach?.ok?outingApproach.state:fitnessRoute?.ok?fitnessRoute.state:state, role, plan.command);
    if (!validation.ok) { if(!automatic) packet(socket, { type: 'error', reason: validation.reason }); return; }
    const salonIdentity=plan.command.type==='local_activity'&&isSalonStep(plan.command.action)?salonStepIdentity(state):undefined;
    const errand=plan.command.type==='act'&&isKitchenErrand(plan.command.actionId)?kitchenErrandPlan(state,role,plan.command.actionId):undefined;
    if(errand===null){if(!automatic)packet(socket,{type:'error',reason:'Освободи проход к столу, холодильнику или раковине'});return;}
    if (occupied) stopTask(occupied.role, 'Место освободилось для игрока');
    for (const [resident, routine] of leisure) {
      const resource = leisureResource(routine.activity);
      if (resource !== null && resource === plan.resource) stopLeisure(resident);
    }
    // Filling the bowl must not interrupt a pet that is walking to eat.
    if (plan.command.type === 'pet_action' && plan.command.action !== 'feed' && plan.command.action !== 'loadFeeder' &&
        state.pets[plan.command.pet].routine) {
      pausePetRoutine(state, plan.command.pet, liveGameTime());
      state.revision++;
      all({ type: 'snapshot', state });
    }
    // A long walk through the room must not consume the entire activity timer.
    // This estimates travel conservatively without calculating a second path.
    const cleaningRoute=plan.command.type==='clean_room'?dustRoute(state,role,plan.command.room):null;
    const destination = gardenTarget??(bedPlacement?bedPlacement.placement.owner:plan.command.type==='home_consumable'?consumableTarget(role,plan.command.seated,plan.command.seat):cleaningRoute?(cleaningRoute.path.at(-1)??cleaningRoute.from):plan.command.type === 'local_activity'
      ? approachFor(stationById(state.world.places[role], plan.command.station)!, role)
      : plan.command.type === 'act' ? plan.command.actionId in KITCHEN_ACTIONS
        ? KITCHEN_WORK[KITCHEN_ACTIONS[plan.command.actionId as keyof typeof KITCHEN_ACTIONS]].position
        : plan.command.computer === 'laptop' && ACTIONS[plan.command.actionId].item === 'desk'
          ? laptopApproach(state,role) : points[ACTIONS[plan.command.actionId].item]
      : plan.command.type === 'play_game' || plan.command.type === 'computer_video'
        ? plan.command.device === 'laptop' ? laptopApproach(state,role) : points.desk
      : plan.command.type === 'brew_coffee' ? KITCHEN_WORK.coffee.position
      : plan.command.type === 'pet_action' ? petCarePoint(state, plan.command.pet, plan.command.action,role) ?? state.characters[role]
        : plan.command.type === 'cook' ? points.kitchen
        : homeSeat('table', role).approach);
    const position = state.characters[role];
    const travelBudgetMs = Math.round(Math.hypot(position.x - destination.x,
      position.z - destination.z) * 1200 + 4200);
    const cookBudget = plan.command.type === 'cook' ? 19_000 : 0;
    // Dishwashing makes an actual collection trip past the dirty tables and
    // back to the kitchen. Never end the timer before the actor reaches sink.
    const dishBudget=errand?Math.round(errand.distance/HOME_WALK_SPEED*1000+errand.stops.length*1500+8500):0;
    const personalCare = plan.command.type === 'act' && Object.hasOwn(BATH_ACTIONS, plan.command.actionId);
    const bathRoute=bath?dogBathPlan(state,role):null;
    if(bath&&!bathRoute){if(!automatic) packet(socket,{type:'error',reason:'Нет свободного подхода к ванной'});return;}
    const gardenRoute=gardenTarget&&gardenApproach?.ok?{from:{x:position.x,z:position.z},path:gardenApproach.path??[]}:undefined;
    const gardenStarted=pauseTimers.now();
    const gardenArrivalMs=gardenRoute?1000*pathLengthForTalk(gardenRoute)/HOME_WALK_SPEED:0;
    const activityMs=(gardenWork?.action==='water'&&state.garden?.equipment.hose?6500:plan.durationMs)/fitnessTaskSpeed(state,role,plan.command);
    const gymTravelMs=fitnessRoute?.ok&&fitnessRoute.path?.length?Math.ceil(pathLengthForTalk({from:position,path:fitnessRoute.path})/HOME_WALK_SPEED*1000)+1000:0;
    const duration = fitnessRoute?.ok?activityMs+gymTravelMs:cleaningRoute?activityMs+Math.ceil(pathLengthForTalk(cleaningRoute)/HOME_WALK_SPEED*1000)+2000:bathRoute?plan.durationMs+bathRoute.travelMs+5000:personalCare ? activityMs + travelBudgetMs
      : Math.max(activityMs, travelBudgetMs, cookBudget, dishBudget);
    const snowRoute=snowApproach?.ok?{from:{x:position.x,z:position.z},path:snowApproach.path??[]}:undefined;
    const seaRoute=seaApproach?.ok?{from:{x:position.x,z:position.z},path:seaApproach.path??[]}:undefined;
    const seaArrivalMs=seaRoute?1000*pathLengthForTalk(seaRoute)/HOME_WALK_SPEED:0;
    const snowArrivalMs=snowRoute?1000*pathLengthForTalk(snowRoute)/HOME_WALK_SPEED:0;
    const gymRoute=plan.coached&&fitnessRoute?.ok?{from:{x:position.x,z:position.z},path:fitnessRoute.path??[]}:undefined;
    const gymTarget=gymRoute&&fitnessRoute?.ok?fitnessRoute.state.characters[role]:undefined;
    const guestHockey=outingApproach?.ok&&plan.command.type==='local_activity'&&(isOutingVenueAction(plan.command.action));
    const guestBadminton=outingApproach?.ok&&plan.command.type==='local_activity'&&plan.command.action==='badminton';
    const outingRoute=outingApproach?.ok?{from:{x:position.x,z:position.z},path:outingApproach.path??[]}:undefined;
    const outingTarget=outingApproach?.ok?outingApproach.state.characters[role]:undefined;
    const outingArrivalMs=outingRoute?1000*pathLengthForTalk(outingRoute)/HOME_WALK_SPEED*scale:0;
    const gymArrivalMs=gymRoute?1000*pathLengthForTalk(gymRoute)/HOME_WALK_SPEED*scale:0;
    const arrivalGate=plan.command.type==='local_activity'&&(plan.command.action==='lakeGatherMushrooms'||plan.command.action==='resortFloatingBreakfast'||isResortMassage(plan.command.action))||!!plan.spaPaired||!!gymRoute||!!outingRoute||!!snowRoute||!!seaRoute||!!gardenWork||assisted||options.requireSoloArrival===true&&(plan.command.type==='local_activity'||state.world.places[role]==='home'&&requiresLegacyHomeArrival(plan.command));
    const durationMs = Math.max(15, Math.round((arrivalGate?activityMs:duration) * scale));
    if(fitnessRoute?.ok&&!gymRoute)state=fitnessRoute.state;
    const id = ++nextTaskId;
    const tubeRun=snowCommand?.action==='snowTube'?newSnowTubeRun():undefined;
    const game=snowCommand&&isSnowAction(snowCommand.action)?snowActivity(snowCommand.action).game:undefined;
    const snowMatch=game&&CONSOLE_GAMES[game].mode==='versus'?newConsoleMatch(false,role):undefined;
    const wish=automatic?undefined:wishAtStart(state,role,plan.command);
    const completeTask = () => {
      const current = running.get(role);
      if (!current || current.id !== id || active.get(role) !== socket) return;
      if(current.spaTimer)pauseTimers.clear(current.spaTimer);
      running.delete(role);
      if(gardenWork&&queuedTasks.get(role)?.length)setTimeout(()=>startNextQueued(role),0);
      // Revalidate against the freshest household snapshot, so two simultaneous
      // players cannot create food, rewards or inventory from stale resources.
      const support=current.agility?{cue:current.agility.cue,helper:current.agility.helper&&state.world.places[current.agility.helper]==='park'?current.agility.helper:undefined}:undefined;
      const bedRoutine=state.pets.verdell.routine;
      const result = salonIdentity!==undefined&&salonStepIdentity(state)!==salonIdentity?{ok:false as const,reason:'Запись клиентки изменилась — начни этап заново'}:seaCommand&&isSeaAction(seaCommand.action)?seaLocalActivity(state,role,seaCommand.action,seaCommand.station,false,seaRun):snowCommand&&isSnowAction(snowCommand.action)?snowLocalActivity(state,role,snowCommand.action,snowCommand.station,!!snowTarget):assisted&&(!bedRoutine?.dogBed?.assisted||bedRoutine.dogBed.awaitingPlacement)?{ok:false as const,reason:'Верделл не оказался на кровати'}:evaluateTask(state, role, plan.command,false,support);
      if(guestHockey&&guestOuting(state)?.venueMatch?.taskId!==id){all({type:'task_ended',role,taskId:id,outcome:'cancelled',message:'Встреча завершена'});return;}
      if(guestBadminton&&guestOuting(state)?.badminton?.taskId!==id){all({type:'task_ended',role,taskId:id,outcome:'cancelled',message:'Встреча завершена'});return;}
      if (!result.ok) {
        if(guestHockey){finishOutingHockey(state,role,id,false);state.revision++;all({type:'snapshot',state});}
        if(guestBadminton){finishOutingBadminton(state,role,id,false);state.revision++;all({type:'snapshot',state});}
        const skipSauna=plan.coached&&plan.command.type==='local_activity'&&plan.command.action==='fitnessSauna';
        if((plan.fitnessProgram&&!skipSauna)||plan.spaProgram)clearQueue(role);
        if(skipSauna)setTimeout(()=>startNextQueued(role),0);
        if(bath||assisted){pausePetRoutine(state,'verdell',liveGameTime());state.revision++;all({type:'snapshot',state});}
        all({ type: 'task_ended', role, taskId: id, outcome: 'failed', message: result.reason });
        return;
      }
      // Cooking is real practice even when initiated by household autonomy.
      if (!automatic || plan.command.type==='cook')
        awardActivity(result.state, role, plan.command, plan.label);
      if(plan.command.type==='cook'){
        const earned=result.state.education.characters[role].xp.cooking -
          state.education.characters[role].xp.cooking;
        if(earned>0)result.message+=' · 🍲 Кулинария +'+earned+' XP';
      }
      if(!automatic){result.message+=creditHolidayPlan(result.state,role,plan.command);result.message+=creditHobby(result.state,role,plan.command);result.message+=creditLifeEvent(result.state,role,plan.command);}
      if(plan.coached&&plan.command.type==='local_activity'){const station=stationById('fitness',plan.command.station);recordFitnessReport(state,result.state,role,plan.command.action,station?.action.kind==='fitness'?station.action.facility:undefined);}
      creditFamilyCare(result.state,state,role,plan.command);
      recordCompletedActivity(result.state,role,plan.command);
      recordDailyCompletion(result.state,role,plan.command);
      result.message+=fulfillWish(result.state,role,wish,state);
      if(guestHockey){const outcome=finishOutingHockey(result.state,role,id,true);if(outcome)result.message+=' · '+outcome;}
      if(guestBadminton){const outcome=finishOutingBadminton(result.state,role,id,true);if(outcome)result.message+=' · '+outcome;}
      if(tubeRun)result.message+=' · '+snowTubeResult(role,tubeRun);
      if(snowMatch)result.message+=' · Победитель: '+consoleMatchWinner(snowMatch);
      if(current.snow?.hits.size)result.message+=' · Точность '+current.snow.hits.size+'/3';
      try { files.save(result.state); }
      catch (error) {
        if(plan.fitnessProgram||plan.spaProgram)clearQueue(role);
        console.error('Could not persist completed task:', error);
        all({ type: 'task_ended', role, taskId: id, outcome: 'failed', message: 'Не удалось сохранить результат' });
        return;
      }
      const effects = gains(state,result.state,role);
      state = result.state;
      lastAction.set(role, pauseTimers.now());
      all({ type: 'task_ended', role, taskId: id, outcome: 'completed', message: result.message, effects });
      if (plan.command.type === 'local_activity' || plan.command.type === 'garden_work' && plan.command.action==='harvest') {
        all({ type: 'world_event', role, message: result.message });
      } else if (plan.command.type === 'act') {
        all({ type: 'action', role, actionId: plan.command.actionId, message: result.message });
      } else if (plan.command.type === 'pet_action') {
        all({ type: 'pet_event', role, pet: plan.command.pet, action: plan.command.action, message: result.message });
      } else if (plan.command.type === 'cook' || plan.command.type === 'eat' || plan.command.type === 'eat_takeout') {
        all({ type: 'food_event', role, action: plan.command.type === 'eat_takeout' ? 'eat' : plan.command.type, message: result.message });
      }
      all({ type: 'snapshot', state });
      if(plan.coached&&plan.command.type==='local_activity'&&plan.command.action==='fitnessShower')all({type:'world_event',role,message:'Персональная тренировка завершена · '+(fitnessProfile(state,role).coachReport?.exercises.length??0)+' упр. · фитнес +'+(fitnessProfile(state,role).coachReport?.xp??0)+' XP · отчёт в телефоне'});
      if(plan.command.type==='local_activity'&&isLakeFishAction(plan.command.action)&&!state.world.lake?.[role]?.catch&&active.get(role)===socket)beginTask(role,socket,plan,automatic);
    };
    const arrivalTimeoutMs=Math.max(45000,Math.round(duration*scale)+30000);
    const timer=arrivalGate?pauseTimers.schedule(()=>{if(running.get(role)?.id===id)stopTask(role,'Не удалось добраться до места действия. Попробуйте ещё раз.');},arrivalTimeoutMs):pauseTimers.schedule(completeTask,durationMs);
    let startSpaProgress:(()=>void)|undefined;
    let gardenWaiting=false;
    const beginActivity=()=>{const task=running.get(role);if(!task||task.id!==id||!task.waitingArrival||active.get(role)!==socket)return;
      if(salonIdentity!==undefined&&salonStepIdentity(state)!==salonIdentity){stopTask(role,'Запись клиентки изменилась — начни этап заново');return;}
      const gatedTarget=gardenTarget??snowTarget??seaTarget??gymTarget??outingTarget;
      if(gatedTarget){
        const wait=gardenStarted+(outingTarget?outingArrivalMs:gymTarget?gymArrivalMs:snowTarget?snowArrivalMs:seaTarget?seaArrivalMs:gardenArrivalMs)-pauseTimers.now();
        if(wait>5){
          if(!gardenWaiting){
            gardenWaiting=true;
            pauseTimers.clear(task.timer);
            task.timer=pauseTimers.schedule(()=>{gardenWaiting=false;beginActivity();},Math.ceil(wait));
          }
          return;
        }
        Object.assign(state.characters[role],{x:gatedTarget.x,z:gatedTarget.z,pose:'idle'});
      }
      if(guestHockey){if(!startOutingHockey(state,role,id,plan.command.type==='local_activity'&&plan.command.groupBowling===true,plan.bowlingPartner)){stopTask(role,'Друг уже не готов к партии');return;}state.revision++;try{files.save(state);}catch{stopTask(role,'Не удалось сохранить партию');return;}all({type:'snapshot',state});}
      if(guestBadminton){if(!startOutingBadminton(state,role,id)){stopTask(role,'Друг уже не готов к игре');return;}state.revision++;try{files.save(state);}catch{stopTask(role,'Не удалось сохранить матч');return;}all({type:'snapshot',state});}
      pauseTimers.clear(task.timer);task.waitingArrival=false;if(task.sea)task.sea.started=pauseTimers.now();if(task.snow)task.snow.started=pauseTimers.now();if(task.agility)task.agility.start=pauseTimers.now();if(bedPlacement){const dog=state.pets.verdell,r=dog.routine;if(!r?.dogBed?.assisted||!r.dogBed.awaitingPlacement||!manualDogBedPlan(state,role,bedPlacement.placement)||dog.satiety<40||dog.bladder<35||dog.energy<15){stopTask(role,'Не удалось уложить Верделла');return;}r.dogBed.awaitingPlacement=false;r.until=Math.ceil(liveGameTime())+90;r.route={from:bedPlacement.site.approach,path:[]};dog.position={...bedPlacement.site.approach};state.revision++;all({type:'snapshot',state});}task.timer=pauseTimers.schedule(completeTask,durationMs);startSpaProgress?.();all({type:'task_active',role,taskId:id,elapsedMs:0});};
    // Legacy timed actions do not expose an active-arrival packet. Only use
    // a known station and a conservative route arrival estimate, never the old spawn.
    const cmd=plan.command,place=state.world.places[role];
    let talkSpot:{x:number;z:number}|undefined;
    if(cmd.type==='eat'||cmd.type==='eat_takeout'){
      const dining=diningLocation(state,role,cmd.furnitureId);
      talkSpot=dining?(dining.route.path.at(-1)??dining.route.from):!state.furnishing.soldFixtures?.includes('table')&&cmd.furnitureId===undefined?homeSeat('table',role).approach:undefined;
    }else if(cmd.type==='play_game'||cmd.type==='computer_video'){
      if(cmd.device==='laptop')talkSpot=laptopApproach(state,role);
      else if(cmd.furnitureId!==undefined||state.furnishing.soldFixtures?.includes('desk')){
        const deskId=cmd.furnitureId??state.furnishing.placed.find(item=>FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku))?.id;
        const loc=deskId!==undefined?furnitureUseLocation(state,role,deskId,'deskGames'):null;
        talkSpot=loc?(loc.route.path.at(-1)??loc.route.from):undefined;
      }else talkSpot=points.desk;
    }else if(cmd.type==='brew_coffee')talkSpot=KITCHEN_WORK.coffee.position;
    else if(cmd.type==='act'&&['kitchenTea','kitchenTidy','deskGames','deskJournal','vladStudy','alinaStudy','vladOrder','alinaConsult'].includes(cmd.actionId)&&!state.furnishing.soldFixtures?.includes('desk'))talkSpot=destination;
    else if(cmd.type==='local_activity'&&['dine','rest','swing'].includes(cmd.action))talkSpot=destination;
    const talkRoute=talkSpot&&planWalk(position,talkSpot,placeObstacles(place,state.furnishing,undefined,state.garden?.installed),floorFor(place));
    const talkAt=talkRoute?pauseTimers.now()+1000*pathLengthForTalk(talkRoute)/HOME_WALK_SPEED+900:undefined;
    running.set(role, { id, role, plan, timer, automatic,sea:seaCommand&&isSeaAction(seaCommand.action)?{action:seaCommand.action,started:pauseTimers.now(),duration:durationMs,controls:[]}:undefined,snow:snowCommand&&isSnowAction(snowCommand.action)?{action:snowCommand.action,started:0,duration:durationMs,hits:new Set()}:undefined,agility:plan.command.type==='local_activity'&&isDogAgility(plan.command.action)?{start:pauseTimers.now(),duration:durationMs}:undefined,talkSpot:talkRoute?talkSpot:undefined,talkAt,waitingArrival:arrivalGate,gardenWalk:(gardenRoute??snowRoute??seaRoute??gymRoute??outingRoute)?{route:(gardenRoute??snowRoute??seaRoute??gymRoute??outingRoute)!,started:gardenStarted}:undefined,beginActivity });
    if(cmd.type==='local_activity'&&isSpaAction(cmd.action)&&cmd.action!=='spaLocker'){
      const a:SpaAction=cmd.action,task=running.get(role)!;
      startSpaProgress=()=>{
      const travel=arrivalGate?0:gymTravelMs;
      const begin=pauseTimers.now()+travel*scale,base=state.world.spa?.[role]?.progress?.[a]??0;
      const tick=()=>{
        if(running.get(role)!==task)return;
        const fraction=Math.min(.999,base+Math.max(0,pauseTimers.now()-begin)/Math.max(15,activityMs*scale));
        if(fraction>(state.world.spa?.[role]?.progress?.[a]??0)&&!spaDenial(state,role,a)){
          const next=structuredClone(state);
          if(a==='spaMassage'&&next.world.spa![role]!.pass!=='package'&&!next.world.spa![role]!.progress?.[a]){next.money-=SPA_MASSAGE_PRICE;spaLedger(next,role,'expense','services',SPA_MASSAGE_PRICE,'SPA · Массаж');}
          spaProgress(next,role,a,fraction);next.revision++;
          try{files.save(next);state=next;all({type:'snapshot',state});}catch{/* Retry next tick without double payment. */}
        }
        if(running.get(role)===task)task.spaTimer=pauseTimers.schedule(tick,Math.max(50,Math.round(5000*scale)));
      };
      task.spaTimer=pauseTimers.schedule(tick,Math.max(50,Math.round((travel+5000)*scale)));
      };
      if(!arrivalGate)startSpaProgress();
    }
    if(bedPlacement){
      const p=manualDogBedPlan(state,role,bedPlacement.placement),now=Math.floor(liveGameTime());
      if(!p){stopTask(role,'Проход к кровати занят');return;}
      const dog=state.pets.verdell;
      dog.routine={kind:'bedTogether',target:0,startedAt:now,until:now+Math.ceil((arrivalTimeoutMs+durationMs)/1000*GAME_MINUTES_PER_REAL_SECOND)+2,route:p.route,goal:p.site.approach,dogBed:{bed:p.site.bed,assisted:true,awaitingPlacement:arrivalGate,joined:dogBedSleeping(state,p.site.bed)}};
      state.revision++;all({type:'snapshot',state});
    }
    if(bathRoute){const now=Math.floor(liveGameTime());state.pets.verdell.routine={kind:'bath',target:0,startedAt:now,until:now+Math.ceil((durationMs+(arrivalGate?arrivalTimeoutMs:0))/1000*GAME_MINUTES_PER_REAL_SECOND)+2,goal:bathRoute.goal,route:bathRoute.route};state.revision++;all({type:'snapshot',state});}
    all({ type: 'task_started', role, taskId: id, label: plan.label,
      durationMs, command: plan.command, automatic, arrivalGroup:arrivalGate?-id:undefined,
      home:seaRoute?{station:'furniture',route:seaRoute,seaSeed:seaRun}:snowRoute?{station:'furniture',route:snowRoute,snowTubeRun:tubeRun,consoleMatch:snowMatch}:undefined,effects: gains(state,validation.state,role) });
  };
  /** Sleep is an authentic, long-running action: the next queued command
   * waits for recovery or explicit waking, just like other completed tasks. */
  function starterBedBusy(role:CharacterId):boolean{
    return [...running.entries()].some(([owner,task])=>owner!==role&&task.plan.resource==='bed'&&task.plan.command.type!=='sleep_approach')||homeTasks.reserved('bed');
  }
  function reservedSingleBeds(role:CharacterId){
    const beds=new Set<import('../src/shared/bedSleep').SleepBedId>();
    for(const [owner,task] of running)if(owner!==role&&task.plan.command.type==='sleep_approach'&&task.plan.command.capacity===1)beds.add(task.plan.command.bed);
    return beds;
  }
  function startSleepRequest(role:CharacterId,socket:WebSocket,
      command:{mode:SleepMode;furnitureId?:number},automatic=false):boolean {
    const reject=(reason:string)=>{if(!automatic)packet(socket,{type:'error',reason});return false;};
    if(state.world.places[role]!=='home'||state.activeShifts[role]||state.careers.residents[role].shift||sleepers.has(role)||
        (running.has(role)&&!running.get(role)?.automatic)||
        (homeTasks.busy(role)&&!homeTasks.automatic(role)))return reject('Для сна нужно находиться дома и закончить текущее дело');
    commitLife();
    if(state.characters[role].energy>=sleepTarget(command.mode))return reject('Энергия уже достигла выбранной отметки');
    const chosen=selectSleepBed(state,role,command.furnitureId,starterBedBusy(role),reservedSingleBeds(role));
    if(!chosen.ok)return reject(chosen.reason);
    const bed=chosen.bed,resource=bed.id==='starter'?'bed':'furniture:'+bed.id;
    if(homeTasks.reserved(resource)||[...running.entries()].some(([owner,task])=>owner!==role&&task.plan.resource===resource&&task.plan.command.type!=='sleep_approach'))return reject('Кровать сейчас занята');
    closeStorage(role);stopLeisure(role);walkingHome.delete(role);
    if(running.get(role)?.automatic||homeTasks.automatic(role))stopTask(role,'Время спать');
    const wish=automatic?undefined:wishAtStart(state,role,{type:'sleep_start',mode:command.mode});
    const enterSleep=()=>{
      const next=structuredClone(state);
      Object.assign(next.characters[role],bed.approach,{pose:'sleep',sleepingOn:bed.id,sleepMode:command.mode});
      if(automatic)next.characters[role].sleepAutomatic=true;else delete next.characters[role].sleepAutomatic;
      next.revision++;
      try{files.save(next)}catch{return false;}
      accountTime();state=next;sleepers.set(role,command.mode);
      if(wish)sleepWishes.set(role,wish);
      if(automatic)autoSleeping.add(role);else autoSleeping.delete(role);
      shiftVotes.delete(role);lastIntent.set(role,pauseTimers.now());
      return true;
    };
    if(options.requireSoloArrival!==true){
      if(!enterSleep())return reject('Не удалось сохранить начало сна');
      all({type:'snapshot',state});announceTime();return true;
    }
    const route=planWalk(state.characters[role],bed.approach,placeObstacles('home',state.furnishing,undefined,state.garden?.installed),floorFor('home'));
    if(!route)return reject('Нет свободного подхода к кровати');
    const id=++nextTaskId,durationMs=1000,label='🌙 Идёт к кровати';
    const timeoutMs=Math.max(45000,Math.ceil(pathLengthForTalk(route)/HOME_WALK_SPEED*1000)+30000);
    const timer=pauseTimers.schedule(()=>{if(running.get(role)?.id===id)stopTask(role,'Не удалось добраться до кровати');},timeoutMs);
    const plan:TaskPlan={command:{type:'sleep_approach',mode:command.mode,bed:bed.id,target:bed.approach,capacity:bed.capacity},label,durationMs,resource};
    const beginActivity=()=>{
      const task=running.get(role);
      if(!task||task.id!==id||!task.waitingArrival||active.get(role)!==socket)return;
      const current=selectSleepBed(state,role,typeof bed.id==='number'?bed.id:undefined,starterBedBusy(role),reservedSingleBeds(role));
      if(!current.ok||current.bed.id!==bed.id||Math.hypot(current.bed.approach.x-bed.approach.x,current.bed.approach.z-bed.approach.z)>.05){
        stopTask(role,'Место сна изменилось');return;
      }
      pauseTimers.clear(task.timer);running.delete(role);
      const ok=enterSleep();
      all({type:'task_ended',role,taskId:id,outcome:ok?'completed':'failed',message:ok?'Персонаж лёг спать':'Не удалось сохранить начало сна'});
      if(ok){all({type:'snapshot',state});announceTime();}
    };
    running.set(role,{id,role,plan,timer,automatic,waitingArrival:true,beginActivity});
    lastIntent.set(role,pauseTimers.now());
    all({type:'task_started',role,taskId:id,label,durationMs,command:plan.command,automatic,arrivalGroup:-id});
    return true;
  }
  function startCoachedFitness(role:CharacterId,socket:WebSocket):void{
    if(isPaused||closing||!fitnessCoachReady(state,role)||activeCarRide(state,role)||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||stationMenuOpen.has(role)||state.activeShifts[role]||state.careers.residents[role].shift||queuedTasks.get(role)?.length||pauseTimers.now()-(lastIntent.get(role)??0)<1200)return;
    const coach=activeFitnessCoach(state,role)!;
    const blocked=new Set<string>();
    for(const [r,t] of running)if(r!==role&&t.plan.resource?.startsWith('fitness:'))blocked.add(t.plan.resource.slice(8));
    for(const [r,queue] of queuedTasks)if(r!==role)for(const e of queue)if(e.plan?.resource?.startsWith('fitness:'))blocked.add(e.plan.resource.slice(8));
    const visit=Math.max(0,10-Math.ceil((coach.until-clockMinutes(state.clock))/1440));
    const stations=fitnessCoachStations(coach.focus,role,blocked,visit,skillRank(state.education.characters[role].xp.fitness).level);
    if(!stations.length)return;
    const selected=fitnessCoachExerciseBudget(state,role,stations,id=>{const s=stationById('fitness',id);return s?.action.kind==='fitness'?s.action.facility:undefined;});
    if(!selected.length)return;
    const mat=(role==='vlad'?['fitness-mat-a','fitness-mat-b']:['fitness-mat-b','fitness-mat-a']).find(id=>!blocked.has(id)&&(!stations.includes(id)||selected.includes(id)));
    if(!mat)return;
    const stages: {station:string;action:import('../src/shared/locations').LocalActivity}[]=[{station:mat,action:'fitnessWarmup'}];
    for(const [i,station] of selected.entries()){stages.push({station,action:'fitnessTrain'});if(i===0&&selected.length>1)stages.push({station,action:'fitnessCoachWater'});}
    stages.push({station:mat,action:'fitnessCooldown'},{station:'fitness-sauna',action:'fitnessSauna'},{station:role==='vlad'?'fitness-shower-v':'fitness-shower-a',action:'fitnessShower'});
    const plans=stages.map(step=>planTask({type:'local_activity',...step}));
    if(plans.some(p=>!p))return;
    const tagged=plans.map(p=>({...p!,fitnessProgram:coach.focus,coached:true,label:'Тренер · '+p!.label}));
    // Do not suppress exercise XP: these are paid, owner-selected activities, not idle autonomy.
    beginTask(role,socket,tagged[0]);
    if(!running.has(role))return;
    const next=structuredClone(state);fitnessProfile(next,role).coach!.startedDay=next.clock.day;beginFitnessReport(next,role,coach.focus,selected.length);next.revision++;
    try{files.save(next);}catch{stopTask(role,'Не удалось сохранить персональную тренировку');return;}
    state=next;
    queuedTasks.set(role,tagged.slice(1).map(plan=>({id:++nextQueueId,plan,label:plan.label})));publishQueue(role);
    all({type:'snapshot',state});all({type:'world_event',role,message:FITNESS_COACH_PASSES[coach.focus].name+' · тренировка началась'});
  }
  function cancelSpaPair(reason:string){
    const pair=spaPair;spaPair=undefined;spaOffer=undefined;if(!pair)return;
    for(const r of spaRoles){if(running.get(r)?.plan.spaPaired)stopTask(r,reason);all({type:'world_event',role:r,message:reason});}
  }
  function spaAvailable(r:CharacterId){return active.has(r)&&state.world.places[r]==='spa'&&!!state.world.spa?.[r]&&!isPaused&&!activeCarRide(state,r)&&!running.has(r)&&!homeTasks.busy(r)&&!sleepers.has(r)&&!state.activeShifts[r]&&!state.careers.residents[r].shift&&!queuedTasks.get(r)?.length;}
  function advanceSpaPair(){
    const pair=spaPair;if(!pair||isPaused||closing||pair.done.size!==2)return;
    if(!spaRoles.every(spaAvailable)){cancelSpaPair('Совместная программа прервана');return;}
    while(pair.index<pair.steps.length&&spaRoles.some(r=>spaDenial(state,r,pair.steps[pair.index][r].action)))pair.index++;
    if(pair.index>=pair.steps.length){spaPair=undefined;for(const r of spaRoles)all({type:'world_event',role:r,message:'Совместная программа SPA завершена'});return;}
    const stage=pair.steps[pair.index++];pair.arrived.clear();pair.done.clear();pair.ids={};
    for(const r of spaRoles){
      const plan=planTask({type:'local_activity',...stage[r]});if(!plan){cancelSpaPair('Процедура недоступна');return;}
      beginTask(r,active.get(r)!,{...plan,spaProgram:pair.program,spaPaired:true,label:SPA_PROGRAMS[pair.program].name+' · вместе · '+plan.label});
      const task=running.get(r);if(!task){cancelSpaPair('Не удалось начать совместную процедуру');return;}pair.ids[r]=task.id;
    }
  }
  function startNextQueued(role: CharacterId): void {
    if (isPaused||closing) return;
    if(running.has(role)||homeTasks.busy(role)||sleepers.has(role))return;
    const tasks=queuedTasks.get(role);
    if(!tasks?.length)return;
    const socket=active.get(role);
    const candidate=tasks[0];
    if(!socket||(state.world.places[role]!=='home'&&
        candidate.plan?.command.type!=='local_activity')||
        state.activeShifts[role]||state.careers.residents[role].shift){
      clearQueue(role);return;
    }
    const next=tasks.shift()!;
    if(!tasks.length)queuedTasks.delete(role);
    publishQueue(role);
    if(next.plan?.coached&&next.plan.command.type==='local_activity'&&next.plan.command.action==='fitnessSauna'&&!fitnessCoachSaunaReady(state,role)){all({type:'world_event',role,message:'Сауна пропущена: восстановление или уже посещена сегодня. Следующий этап — душ.'});setTimeout(()=>startNextQueued(role),0);return;}
    if(next.plan?.spaProgram&&next.plan.command.type==='local_activity'&&isSpaAction(next.plan.command.action)&&spaDenial(state,role,next.plan.command.action)){all({type:'world_event',role,message:'SPA: процедура пропущена — '+spaDenial(state,role,next.plan.command.action)});setTimeout(()=>startNextQueued(role),0);return;}
    if(next.sleep)startSleepRequest(role,socket,next.sleep);
    else if(next.plan){beginTask(role,socket,next.plan);if((next.plan.fitnessProgram||next.plan.spaProgram)&&!running.has(role))clearQueue(role);}
    // Invalid or stale queued work never strands later valid requests.
    if(!running.has(role)&&!homeTasks.busy(role)&&!sleepers.has(role)&&
        (queuedTasks.get(role)?.length??0)>0)
      setTimeout(()=>startNextQueued(role),0);
  }
  function queueAction(role:CharacterId,socket:WebSocket,
    item:Omit<QueuedEntry,'id'>):boolean {
    const busy=running.has(role)||homeTasks.busy(role)||sleepers.has(role);
    const tasks=queuedTasks.get(role)??[];
    if(!busy&&!tasks.length)return false;
    if(tasks.length>= (busy?2:3)){
      packet(socket,{type:'error',reason:'Очередь заполнена: максимум 3 действия вместе с текущим'});
      return true;
    }
    tasks.push({id:++nextQueueId,...item});
    queuedTasks.set(role,tasks);
    lastIntent.set(role,pauseTimers.now());
    publishQueue(role);
    if(!busy)setTimeout(()=>startNextQueued(role),0);
    return true;
  }
  function submitTimed(role:CharacterId,socket:WebSocket,plan:TaskPlan):void {
    if(!queueAction(role,socket,{plan,label:plan.label}))beginTask(role,socket,plan);
  }

  const httpServer = createServer((req, res) => {
    if(publicOrigin&&req.headers.host?.toLowerCase()!==publicOrigin.host){
      res.writeHead(421,{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'});res.end('Unexpected host');return;
    }
    if(admission&&admission.handle(req,res))return;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405); res.end(); return;
    }
    let pathname: string;
    try { pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname); }
    catch { res.writeHead(400); res.end(); return; }

    if (pathname === '/health') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      res.end(JSON.stringify({ ok: true, version: 2, online: online().length,
        testNoCodes:previewNoCodes, paused:isPaused,...(admission?{admittedRole:admission.session(req)?.role}: {}) }));
      return;
    }
    if (pathname.includes('\\') || pathname.includes('\0')) {
      res.writeHead(400); res.end(); return;
    }
    const route = pathname === '/' || !extname(pathname) ? '/index.html' : pathname;
    const requested = resolve(distDir, '.' + route);
    const rel = relative(distDir, requested);
    if (rel.startsWith('..') || isAbsolute(rel)) { res.writeHead(403); res.end(); return; }
    if (!existsSync(requested) || !statSync(requested).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found. Run npm run build first.'); return;
    }
    // Stream audio and video byte ranges for mobile Safari without blocking the game server.
    if(['.mp3','.mp4'].includes(extname(requested))){
      const size=statSync(requested).size,range=req.headers.range;let start=0,end=size-1,status=200;
      const headers:Record<string,string|number>={'content-type':types[extname(requested)],'accept-ranges':'bytes','cache-control':'private, max-age=3600','x-content-type-options':'nosniff'};
      if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2])){res.writeHead(416,{...headers,'content-range':'bytes */'+size});res.end();return;}
        if(!m[1]){const suffix=Number(m[2]);start=Math.max(0,size-suffix);}else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
        if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=size){res.writeHead(416,{...headers,'content-range':'bytes */'+size});res.end();return;}
        status=206;headers['content-range']='bytes '+start+'-'+end+'/'+size;
      }
      headers['content-length']=Math.max(0,end-start+1);res.writeHead(status,headers);if(req.method==='HEAD'||!size){res.end();return;}
      const stream=createReadStream(requested,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);return;
    }
    // Vite fingerprints these assets; cache them between visits and stream
    // precompressed JS/CSS/GLB without spending CPU on compression per request.
    const hashed=/^assets[\\/][^\\/]+-[A-Za-z0-9_-]{8}\.[a-z0-9]+$/i.test(rel);
    const compressible=hashed&&['.js','.css','.glb'].includes(extname(requested));
    const variants=new Set<StaticEncoding>(['identity']);
    if(compressible){
      if(existsSync(requested+'.br'))variants.add('br');
      if(existsSync(requested+'.gz'))variants.add('gzip');
    }
    const encoding=compressible?chooseStaticEncoding(req.headers['accept-encoding'],variants):'identity';
    if(encoding===null){res.writeHead(406,{'vary':'Accept-Encoding','cache-control':'no-store'});res.end();return;}
    const file=encoding==='br'?requested+'.br':encoding==='gzip'?requested+'.gz':requested;
    const size=statSync(file).size;
    const headers:Record<string,string|number>={
      'content-type': types[extname(requested)] ?? 'application/octet-stream',
      'cache-control': (extname(requested)==='.html'||route==='/app.webmanifest'||route==='/mobile-shell.js')?'no-store':hashed?'public, max-age=31536000, immutable':'public, max-age=3600',
      'x-content-type-options':'nosniff',
      'content-length':size,
    };
    if(compressible)headers.vary='Accept-Encoding';
    if(encoding!=='identity')headers['content-encoding']=encoding;
    res.writeHead(200,headers);
    if(req.method==='HEAD'||!size){res.end();return;}
    const stream=createReadStream(file);
    stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 125000 });
  const heartbeat = setInterval(() => {
    for (const socket of wss.clients) {
      const session=admittedSockets.get(socket);
      if(admission&&(!session||!devices.verify(session.role,session.token))){socket.close(1008,'Private session expired');continue;}
      const tracked = socket as WebSocket & { isAlive?: boolean };
      if (tracked.isAlive === false) { socket.terminate(); continue; }
      tracked.isAlive = false;
      socket.ping();
    }
  }, 15000);
  heartbeat.unref();
  httpServer.on('upgrade', (req, socket, head) => {
    if(closing){socket.destroy();return;}
    let url: URL;
    try { url = new URL(req.url ?? '', 'http://localhost'); }
    catch { socket.destroy(); return; }
    if (url.pathname !== '/sync') { socket.destroy(); return; }
    const origin = req.headers.origin;
    if(publicOrigin&&(req.headers.host?.toLowerCase()!==publicOrigin.host||origin!==publicOrigin.origin)){socket.destroy();return;}
    if (origin) {
      try {
        if (new URL(origin).host !== req.headers.host) { socket.destroy(); return; }
      } catch { socket.destroy(); return; }
    }
    if(admission&&!admission.session(req)){socket.destroy();return;}
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  });
  wss.on('connection', (socket: WebSocket, req: IncomingMessage) => {
    const tracked = socket as WebSocket & { isAlive?: boolean };
    tracked.isAlive = true;
    socket.on('pong', () => { tracked.isAlive = true; });
    const admitted=admission?.session(req);
    if(admission&&!admitted){socket.close(1008,'Private session expired');return;}
    if(admitted){admittedSockets.set(socket,admitted);socket.once('close',()=>admittedSockets.delete(socket));}
    let role: CharacterId | null = null;
    // An unauthenticated peer must not occupy a socket indefinitely.
    const authDeadline=setTimeout(()=>socket.terminate(),15000);
    authDeadline.unref();
    let invalidLogins = 0;
    let deviceToken: string | null = null;
    const sendPacket=packet;
    socket.on('message', (raw: RawData, isBinary: boolean) => {
      let deliverySequence:number|undefined;
      const packet=(recipient:WebSocket,value:ServerPacket)=>{
        if(recipient===socket&&value.type==='error'&&deliverySequence!==undefined)
          sendPacket(recipient,{...value,deliverySequence});
        else sendPacket(recipient,value);
      };
      if(closing||resetInProgress)return;
      if (isBinary) { socket.close(1003, 'JSON only'); return; }
      let input: unknown;
      try { input = JSON.parse(raw.toString()); }
      catch { packet(socket, { type: 'error', reason: 'Повреждённое сообщение' }); return; }
      if (!input || typeof input !== 'object' || !('type' in input)) return;
      const message = input as Record<string, unknown>;
      if(role&&message.type==='delivery_order'&&typeof message.sequence==='number'&&Number.isSafeInteger(message.sequence))
        deliverySequence=message.sequence;
      if(Buffer.byteLength(raw.toString())>8192&&(!role||message.type!=='album_add')){packet(socket,{type:'error',reason:'Слишком большое сообщение'});return;}

      if (!role) {
        if ((message.type !== 'auth' && message.type !== 'resume') ||
            (message.role !== 'vlad' && message.role !== 'alina')) {
          packet(socket, { type: 'error', reason: 'Нужна авторизация персонажа' }); return;
        }
        const requested = message.role;
        const valid = admission
          ? admitted?.role===requested&&devices.verify(requested,admitted.token)&&message.type==='auth'&&message.code===ADMISSION_CODE
          : message.type === 'resume'
            ? devices.verify(requested, message.token)
            : typeof message.code === 'string' &&
              (previewNoCodes&&message.code==='TEST-LOCAL-NO-CODES'||sameCode(message.code, files.access[requested]));
        if (!valid) {
          invalidLogins++;
          packet(socket, { type: 'error', reason: message.type === 'resume'
            ? 'Доверие устройства истекло. Введи код доступа' : 'Неверный код доступа' });
          if (invalidLogins >= 5) socket.close(1008, 'Too many invalid logins');
          return;
        }
        if (active.has(requested)) {
          packet(socket, { type: 'error', reason: 'Этот персонаж уже занят на другом устройстве' });
          return;
        }
        if(admission&&admitted)deviceToken=admitted.token;
        else if (message.type === 'resume') deviceToken = message.token as string;
        if (!admission&&message.type === 'auth' && message.remember === true) {
          try { deviceToken = devices.issue(requested); }
          catch { packet(socket, { type: 'error', reason: 'Не удалось запомнить устройство. Войди без этой опции' }); return; }
        }
        clearTimeout(authDeadline);
        role = requested;
        if (active.size === 0) lastLifeTick = lifeNow();
        else commitLife();
        if(resetVote?.solo)clearResetVote();
        active.set(role, socket);
        lastIntent.set(role, pauseTimers.now());
        packet(socket, { type: 'ready', role, state, online: online(), ...(previewNoCodes?{residentialPreview:true}:{}) });
        packet(socket,settingsPacket());
        if (state.world.places[role] === 'home') sendLeisure(socket);
        homeTasks.replay(socket);
        for(const id of ['vlad','alina'] as const)packet(socket,queueSnapshot(id));
        announceTime();
        syncDistrictWalk(!isPaused&&!dogWalkWasBlocked);
        if (!admission&&deviceToken && message.type === 'auth') packet(socket, { type: 'device_token', role, token: deviceToken });
        all({ type: 'online', online: online() });
        return;
      }

      if(admission&&(!admitted||!devices.verify(role,admitted.token))){socket.close(1008,'Private session expired');return;}
      if(active.get(role)!==socket)return;
      if(message.type==='diagnostic_batch'){diagnostics.accept(role,message,Date.now(),(session,seq)=>{if(active.get(role!)===socket)packet(socket,{type:'diagnostic_ack',session,seq});});return;}
      if(message.type==='game_cheat_money'||message.type==='game_cheat_needs'){
        if(message.type==='game_cheat_needs'&&typeof message.enabled!=='boolean')return;
        if(message.type==='game_cheat_money'&&!Number.isSafeInteger(state.money+100000))return;
        const next=structuredClone(state);
        if(message.type==='game_cheat_money'){next.money+=100000;spaLedger(next,role,'income','test',100000,'Читы · тестовые средства');}
        else next.needsFrozen=message.enabled===true;
        next.revision++;
        try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить настройки игры'});return;}
        state=next;all({type:'snapshot',state});return;
      }
      if(message.type==='game_reset_request'){
        if(!options.onResetHousehold||resetInProgress||resetVote){packet(socket,{type:'error',reason:'Сброс сейчас недоступен или уже запрошен'});return;}
        resetVote={id:++resetSerial,from:role,...(active.size===1?{solo:true}:{})};
        resetVoteTimer=setTimeout(clearResetVote,30000);
        all(settingsPacket());return;
      }
      if(message.type==='game_reset_reply'){
        if(!resetVote||message.id!==resetVote.id||typeof message.accept!=='boolean')return;
        if(!message.accept){clearResetVote();return;}
        if(resetInProgress||!options.onResetHousehold)return;
        if(resetVote.solo?(active.size!==1||resetVote.from!==role):(active.size!==2||resetVote.from===role))return;
        resetInProgress=true;clearResetVote();
        for(const who of online())packet(active.get(who)!,{type:'world_event',role:who,message:'Начинаем новую игру. Переподключение…'});
        void options.onResetHousehold().catch(error=>{console.error('Household reset failed:',error);resetInProgress=false;});
        return;
      }
      if(message.type==='album_add'||message.type==='album_get'||message.type==='album_delete'){
        try{
          if(message.type==='album_get'){const jpeg=album.get(state,message.id);if(!jpeg){packet(socket,{type:'album_error',reason:'Снимок недоступен',id:typeof message.id==='string'?message.id:undefined});return;}packet(socket,{type:'album_image',id:message.id as string,jpeg});return;}
          if(message.type==='album_add'){const r=album.add(state,role,message.jpeg,message.caption);if(!r.ok){packet(socket,{type:'album_error',reason:r.reason});return;}try{files.save(r.state);}catch(e){r.rollback();throw e;}state=r.state;all({type:'snapshot',state});return;}
          const r=album.remove(state,role,message.id);if(!r.ok){packet(socket,{type:'album_error',reason:r.reason});return;}files.save(r.state);state=r.state;r.cleanup();all({type:'snapshot',state});
        }catch{packet(socket,{type:'album_error',reason:'Не удалось сохранить или открыть снимок'});}return;
      }
      if(message.type==='media_mark'){
        const result=markMedia(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить медиатеку'});return;}state=result.state;all({type:'snapshot',state});}
        return;
      }
      if(message.type==='venue_cup_start'||message.type==='venue_cup_cancel'){if(isPaused){packet(socket,{type:'error',reason:'Снимите паузу'});return;}if(message.type==='venue_cup_start'&&message.size!==3&&message.size!==4){packet(socket,{type:'error',reason:'Неверный размер компании'});return;}const next=structuredClone(state),r=applyVenueCup(next,role,message.type==='venue_cup_cancel'?{type:'venue_cup_cancel'}:{type:'venue_cup_start',size:message.size===4?4:3});if(!r.ok){packet(socket,{type:'error',reason:r.reason});return;}next.revision++;try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить кубок'});return;}state=next;all({type:'snapshot',state});return;}
      if(message.type==='group_bowling_offer'||message.type==='group_bowling_answer'){
        const available=(r:CharacterId)=>active.has(r)&&!running.has(r)&&!homeTasks.busy(r)&&!sleepers.has(r)&&!walkingHome.has(r)&&!leisure.has(r)&&!activeCarRide(state,r)&&!queuedTasks.get(r)?.length;
        if(message.type==='group_bowling_offer'){
          const denial=bowlingPairDenial(state,role);
          if(message.confirmedPrice!==(guestOuting(state)?.station==='venue-billiards'?850:groupTableStation(guestOuting(state)?.station??'')?450:1200)||isPaused||bowlingPair||denial||!available(role)||!available(otherRole(role))){packet(socket,{type:'error',reason:denial??'Оба игрока должны быть онлайн и свободны'});return;}
          if(currentBowlingOffer(state)){packet(socket,{type:'error',reason:'Сначала ответьте на текущее приглашение'});return;}
          const offer=makeBowlingCompanyOffer(state,role);if(!offer)return;
          const next=structuredClone(state);next.guestVisits!.bowlingOffer=offer;next.revision++;
          try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить приглашение'});return;}state=next;all({type:'snapshot',state});packet(active.get(otherRole(role))!,{type:'world_event',role:otherRole(role),message:names[role]+' предлагает '+(offer.station==='venue-billiards'?'командный бильярд':offer.station==='venue-uno'?'UNO вчетвером':offer.station==='venue-jenga'?'Дженгу вчетвером':'боулинг вчетвером')+'. Ответьте в телефоне → Контакты.'});return;
        }
        const offer=currentBowlingOffer(state);
        if(!offer||offer.createdAt!==message.createdAt||typeof message.accept!=='boolean'||message.accept&&role===offer.host){packet(socket,{type:'error',reason:'Приглашение недоступно'});return;}
        if(message.accept&&(isPaused||bowlingPair||!available(offer.host)||!available(role)||!bowlingCompanyConsent(state,offer,role,message.createdAt))){packet(socket,{type:'error',reason:'Состав компании или положение игроков изменились'});return;}
        const next=structuredClone(state);delete next.guestVisits!.bowlingOffer;next.revision++;try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить ответ'});return;}state=next;all({type:'snapshot',state});
        if(!message.accept)return;
        const station=offer.station??'venue-bowling',g=outingVenueGame(station)!,label=g==='venueBilliards'?'Командный бильярд':g==='venueBowling'?'Боулинг вчетвером':g==='venueUno'?'UNO вчетвером':'Дженга вчетвером';const plan=planTask({type:'local_activity',action:outingVenueAction(station),station,confirmedPrice:g==='venueBilliards'?850:groupTableStation(station)?450:1200,groupBowling:true});if(!plan)return;
        const host=offer.host,partner=bowlingPartner(host),approach=applyWorld(state,partner,{type:'approach',place:'venue',station},true);if(!approach.ok){packet(socket,{type:'error',reason:approach.reason});return;}const target=approach.state.characters[partner],route={from:{x:state.characters[partner].x,z:state.characters[partner].z},path:approach.path??[]};beginTask(host,active.get(host)!,{...plan,bowlingPartner:partner,label});
        const task=running.get(host);if(!task||task.plan.bowlingPartner!==partner)return;
        const partnerId=++nextTaskId,timer=pauseTimers.schedule(()=>stopTask(host,'Совместная партия прервана'),Math.max(60000,task.plan.durationMs*2+60000));
        const started=pauseTimers.now();running.set(partner,{id:partnerId,role:partner,plan:{...plan,label,resource:null},timer,automatic:false,waitingArrival:true,gardenWalk:{route,started}});
        bowlingPair={host,partner,hostId:task.id,partnerId,arrived:new Set(),partnerReadyAt:started+pathLengthForTalk(route)/HOME_WALK_SPEED*1000*scale,partnerTarget:{x:target.x,z:target.z}};all({type:'task_started',role:partner,taskId:partnerId,label,durationMs:Math.max(15,Math.round(plan.durationMs*scale)),command:plan.command,automatic:false,arrivalGroup:-partnerId});return;
      }
      if(message.type==='pair_ride_offer'||message.type==='pair_ride_answer'){
        const partner=otherRole(role),otherSocket=active.get(partner),accept=message.type==='pair_ride_answer'&&message.accept===true;
        const available=(r:CharacterId)=>active.has(r)&&!running.has(r)&&!homeTasks.busy(r)&&!sleepers.has(r)&&!walkingHome.has(r)&&!leisure.has(r)&&!activeCarRide(state,r)&&!queuedTasks.get(r)?.length;
        if((message.type==='pair_ride_offer'||accept)&&(isPaused||!available(role)||!available(partner))){packet(socket,{type:'error',reason:'Оба игрока должны быть онлайн, свободны и без паузы'});return;}
        const offer=state.world.pairRideOffer,result=applyPairRide(state,role,message);if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(accept&&offer)recordCarRide(state,result.state,[role,partner],Date.now(),offer.mode==='taxi',offer.mode==='mini');
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить поездку'});return;}
        if(accept)for(const r of [role,partner]){walkingHome.delete(r);stopLeisure(r);closeStorage(r);clearQueue(r);lastIntent.set(r,pauseTimers.now()+Math.max(0,(result.state.world.carRides?.[r]?.endsAt??Date.now())-Date.now()));}
        state=result.state;all({type:'snapshot',state});packet(socket,{type:'world_event',role,message:result.message});if(otherSocket)packet(otherSocket,{type:'world_event',role:partner,message:message.type==='pair_ride_offer'?names[role]+' предлагает поездку вдвоём. Подтверди в телефоне → Контакты.':result.message});return;
      }
      if(message.type==='taxi_travel'||message.type==='parked_car_return'){
        if(isPaused||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||leisure.has(role)||activeCarRide(state,role)||queuedTasks.get(role)?.length){packet(socket,{type:'error',reason:'Сначала завершите текущее действие и снимите паузу'});return;}
        const result=applyWorld(state,role,message,active.has(otherRole(role)));if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        recordCarRide(state,result.state,[role],Date.now(),message.type==='taxi_travel');try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить поездку'});return;}
        walkingHome.delete(role);stopLeisure(role);closeStorage(role);clearQueue(role);lastIntent.set(role,pauseTimers.now()+Math.max(0,(result.state.world.carRides?.[role]?.endsAt??Date.now())-Date.now()));state=result.state;all({type:'snapshot',state});all({type:'world_event',role,message:result.message});return;
      }
      if(message.type==='social_pub_plan'||message.type==='social_pub_cancel'||message.type==='social_pub_start'){
        if(isPaused||message.type==='social_pub_start'&&(running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||leisure.has(role)||activeCarRide(state,role))){packet(socket,{type:'error',reason:'Сначала закончите текущее действие и снимите паузу'});return;}
        const result=applySocialPlan(state,role,message);if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить план встречи'});return;}state=result.state;all({type:'snapshot',state});return;
      }
      if(message.type==='contact_meet_here'||message.type==='contact_story_answer'||message.type==='contact_invitation_answer'||message.type==='contact_loan_answer'||message.type==='contact_incoming_read'||message.type==='contact_incoming_reply'||message.type==='contact_incoming_decline'||message.type==='contact_incoming_continue'){
        if(message.type==='contact_story_answer'&&isPaused){packet(socket,{type:'error',reason:'Снимите паузу'});return;}
        if((message.type==='contact_meet_here'||message.type==='contact_invitation_answer'&&message.accept===true)&&(isPaused||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||leisure.has(role)||activeCarRide(state,role))){packet(socket,{type:'error',reason:'Сначала закончите текущее действие и снимите паузу'});return;}
        const result=applyIncomingContact(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить ответ'});return;}state=result.state;all({type:'snapshot',state});}return;
      }
      if(message.type==='guest_pet_play'){const pet=message.pet;const busy=isPaused||homeTasks.reserved('pet:'+pet)||[...running.values()].some(t=>t.plan.resource==='pet:'+pet||t.plan.command.type==='pet_action'&&t.plan.command.pet===pet);const result=applyGuestPetPlay(state,role,message.contact,pet,busy);if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить действие'});return;}state=result.state;all({type:'snapshot',state});return;}
      if(message.type==='guest_cat_call'||message.type==='guest_cat_pet'){const busy=isPaused||homeTasks.reserved('pet:simba')||[...running.values()].some(t=>t.plan.resource==='pet:simba'||t.plan.command.type==='pet_action'&&t.plan.command.pet==='simba');const result=(message.type==="guest_cat_pet"?applyGuestCatPet:applyGuestCatCall)(state,role,message.contact,busy);if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить действие'});return;}state=result.state;all({type:'snapshot',state});return;}
      if(message.type==='guest_dog_call'||message.type==='guest_dog_treat'||message.type==='guest_dog_care'||message.type==='guest_dog_feed'||message.type==='guest_dog_bath'){
        const busy=isPaused||homeTasks.reserved('pet:verdell')||[...running.values()].some(t=>t.plan.resource==='pet:verdell'||t.plan.command.type==='pet_action'&&t.plan.command.pet==='verdell')||[...leisure.values()].some(t=>t.activity==='verdell');
        const result=message.type==='guest_dog_bath'?applyGuestDogBath(state,role,message.contact,busy||homeTasks.reserved('bathtub')||[...running.values()].some(t=>t.plan.resource==='bathtub')):message.type==='guest_dog_feed'?applyGuestDogFeed(state,role,message.contact,busy):message.type==='guest_dog_care'?applyGuestDogCare(state,role,message.contact,message.action,busy):(message.type==='guest_dog_call'?applyGuestDogCall:applyGuestDogTreat)(state,role,message.contact,busy);if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить действие'});return;}state=result.state;all({type:'snapshot',state});return;
      }
      if(message.type==='guest_outing_switch'&&(running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||leisure.has(role)||activeCarRide(state,role))){packet(socket,{type:'error',reason:'Сначала завершите текущее действие'});return;}
      if(message.type==='guest_outing_switch'||message.type==='guest_outing_extend'||message.type==='guest_outing_invite'||message.type==='guest_outing_end'||message.type==='guest_outing_order'||message.type==='guest_outing_move'){if(isPaused){packet(socket,{type:'error',reason:'Снимите паузу'});return;}const result=applyGuestOuting(state,role,message);if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить встречу'});return;}const endedMatch=message.type==='guest_outing_end'&&(guestOuting(state)?.contact===message.contact||guestOuting(state)?.venueMatch?.groupGuest===message.contact)?(guestOuting(state)?.venueMatch??guestOuting(state)?.badminton):undefined;state=result.state;if(endedMatch&&running.get(role)?.id===endedMatch.taskId)stopTask(role,'Встреча завершена');all({type:'snapshot',state});return;}
      if(message.type==='guest_group_serve144'||message.type==='guest_group_move144'||message.type==='guest_invite'||message.type==='guest_depart'||message.type==='guest_drink'||message.type==='guest_coffee'||message.type==='guest_meal'||message.type==='guest_extend'||message.type==='guest_alcohol'||message.type==='guest_move'||message.type==='guest_dice_start'||message.type==='guest_dice_roll'||message.type==='guest_dice_cancel'||message.type==='guest_overnight'||message.type==='guest_kitchen'||message.type==='guest_kitchen_cancel'){
        const result=applyGuestVisit(state,role,message,!isPaused&&homeTasks.guestRest(role,state.guestVisits?.items.find(v=>v.contact===message.contact)?.station??'pergola'),homeTasks.guestSofaBusy()||[...leisure.values()].some(t=>t.activity==='tv')||[...running.values()].some(t=>t.plan.resource==='tv'||t.plan.resource==='sofa'),homeTasks.reserved('kitchen')||[...running.values()].some(t=>t.plan.resource==='kitchen'));if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить визит'});return;}state=result.state;all({type:'snapshot',state});return;
      }
      if(message.type==='town_walk'){
        if(!isCloseContactId(message.contact))return;
        if(isPaused||timeStatus().multiplier!==1||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||leisure.has(role)||activeCarRide(state,role)||state.activeShifts[role]||state.careers.residents[role].shift){
          packet(socket,{type:'error',reason:'Освободись от дел и включи обычную скорость времени'});return;
        }
        if(walkingHome.get(otherRole(role))?.town?.contact===message.contact){packet(socket,{type:'error',reason:'Этот знакомый уже гуляет с другим игроком'});return;}
        const at=liveGameTime(),town=townWalkSession(state,message.contact,role,at);
        const route=town&&townWalkNext(state,town,role,at);
        if(!route||!town){packet(socket,{type:'error',reason:'Подойди ближе к гуляющему знакомому'});return;}
        const next=structuredClone(state);Object.assign(next.characters[role],route.path.at(-1)??route.from,{pose:'idle'});next.revision++;
        try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить прогулку'});return;}
        clearQueue(role);state=next;walkingHome.set(role,{route,started:pauseTimers.now(),town});
        all({type:'snapshot',state});all({type:'world_path',place:state.world.places[role],role,path:route.path,walkSpeed:TOWN_WALK_SPEED,walkMinute:at});
        packet(socket,{type:'town_reply',message:contactProfile(message.contact).name+' · Давай немного пройдёмся вместе!'});return;
      }
      if(message.type==='contact_encounter_answer'){
        const available=!!friendConversationAvailable(role);
        const result=answerEncounterPrompt(state,role,message,available);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить ответ'});return;}
        state=result.state;all({type:'snapshot',state});return;
      }
      if(message.type==='town_chat'){
        if(!isCloseContactId(message.contact)||message.topic!=='hello'&&message.topic!=='plans'&&message.topic!=='day'&&message.topic!=='goodbye')return;
        const walk=walkingHome.get(role);
        if(isPaused||running.has(role)||sleepers.has(role)||activeCarRide(state,role)||
          walk&&pauseTimers.now()<walk.started+pathLengthForTalk(walk.route)/movementSpeed(walk)*1000){
          packet(socket,{type:'error',reason:'Остановись рядом со знакомым'});return;
        }
        const contact=message.contact,result=applyStreetDialogue(state,role,contact,message.topic);
        if(!result){packet(socket,{type:'error',reason:'Подойди поближе к знакомому'});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить разговор'});return;}
        state=result.state;all({type:'snapshot',state});
        packet(socket,{type:'town_reply',message:contactProfile(contact).name+' · '+result.reply});
        return;
      }
      if(message.type==='contact_group_talk'||message.type==='contact_group_continue'||message.type==='contact_exchange'||message.type==='contact_exchange_continue'||message.type==='contact_story_visit'){
        const outsideGroup=(message.type==='contact_group_talk'||message.type==='contact_group_continue')&&state.world.places[role]!=='home'&&!running.has(role)&&!walkingHome.has(role)&&!homeTasks.busy(role)&&!sleepers.has(role)&&!leisure.has(role)&&!activeCarRide(state,role);
        // Saved walk endpoints are not arrival proof. Use the same monotonic
        // travel-time gate even if the housekeeping ticker has not reaped a walk.
        const residenceWalk=walkingHome.get(role);
        const residenceArrived=!residenceWalk||pauseTimers.now()>=residenceWalk.started+pathLengthForTalk(residenceWalk.route)/HOME_WALK_SPEED*1000;
        const result=applyContactExchange(state,role,message,!isPaused&&(outsideGroup||homeTasks.guestRest(role,state.guestVisits?.items.find(v=>v.contact===message.contact)?.station??'pergola')),!isPaused&&outingHostSeated(state,role,message.contact),!isPaused&&!running.has(role)&&residenceArrived&&(!homeTasks.busy(role)||homeTasks.residentialSeated(role))&&!sleepers.has(role)&&!leisure.has(role)&&!activeCarRide(state,role),!isPaused&&!running.has(role)&&!walkingHome.has(role)&&!homeTasks.busy(role)&&!sleepers.has(role)&&!leisure.has(role)&&!activeCarRide(state,role));
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить разговор'});return;}state=result.state;all({type:'snapshot',state});}
        return;
      }
      if(message.type==='work_message_read'||message.type==='work_message_reply'){
        const result=applyWorkMessage(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){
          try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить рабочую переписку'});return;}
          state=result.state;all({type:'snapshot',state});
        }
        return;
      }
      if(message.type==='family_message_send'||message.type==='family_message_read'){
        const result=applyFamilyMessage(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){
          try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить переписку'});return;}
          state=result.state;all({type:'snapshot',state});
        }
        return;
      }
      if (message.type === 'food_favorite') {
        const result=changeFoodFavorite(state,role,message.kind,message.item,message.enabled);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){
          try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить любимое блюдо'});return;}
          state=result.state;all({type:'snapshot',state});
        }
        return;
      }
      if (message.type === 'pause_toggle') {
        if (isPaused) { setPaused(false); return; }
        if (pauseRequestedBy === role) { clearPauseRequest(); announceTime(); return; }
        if (pauseRequestedBy) { packet(socket,{type:'error',reason:'Другой игрок уже запросил паузу'}); return; }
        if (online().length === 1) { setPaused(true); return; }
        pauseRequestedBy = role;
        pauseVoteTimer = setTimeout(() => {
          clearPauseRequest();
          announceTime();
        }, 25000);
        announceTime();
        return;
      }
      if (message.type === 'pause_reply') {
        if (!pauseRequestedBy || pauseRequestedBy === role || typeof message.accept !== 'boolean') {
          packet(socket,{type:'error',reason:'Нет запроса паузы, ожидающего твоего ответа'});return;
        }
        if (message.accept) setPaused(true);
        else {clearPauseRequest();announceTime();}
        return;
      }
      if (isPaused) {
        packet(socket,{type:'error',reason:'Игра на паузе. Для продолжения нажми ▶'});
        return;
      }
      if(message.type==='district_dog_select'||message.type==='district_dog_start'||message.type==='district_dog_return'){
        const next=structuredClone(state);
        let reason='';
        if(message.type==='district_dog_select'){
          if(!selectDistrictDogLeash(next,role,message.leash))reason='Выбери купленный поводок вне прогулки';
        }else if(message.type==='district_dog_return'){
          if(typeof message.id!=='string'||!returnDistrictDogWalk(next,role,message.id))reason='Прогулка или путь домой сейчас недоступны';
        }else{
          const occupied=running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||
            leisure.has(role)||activeCarRide(state,role)||!!queuedTasks.get(role)?.length||
            homeTasks.reserved('pet:verdell')||[...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.pet==='verdell')||
            [...leisure.values()].some(t=>t.activity==='verdell');
          if(occupied)reason='Сначала закончите текущее занятие';
          else{
            const started=startDistrictDogWalk(next,role);
            if(typeof started==='string')reason=started;
          }
        }
        if(reason){packet(socket,{type:'error',reason});return;}
        next.revision++;
        try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить прогулку'});return;}
        const priorWalk=state.world.districtDogWalk;
        const nextWalk=next.world.districtDogWalk;
        const planChanged=priorWalk?.id!==nextWalk?.id||priorWalk?.returning!==nextWalk?.returning;
        state=next;
        // Buying/choosing gear for the other resident must not restart an
        // active walk's clock or incorrectly unfreeze a blocked passage.
        if(planChanged){
          lastDistrictWalkTick=pauseTimers.now();
          dogWalkObstacleSince=0;nextDogWalkDetour=0;dogWalkWasBlocked=false;
        }
        stationMenuOpen.delete(role);
        all({type:'snapshot',state});
        syncDistrictWalk(!dogWalkWasBlocked);
        return;
      }
      if(state.world.districtDogWalk?.owner===role&&
        !['contact_inbox_read','family_message_read','album_save','album_delete','close_storage'].includes(String(message.type))){
        packet(socket,{type:'error',reason:'Сначала закончи прогулку с Верделлом'});return;
      }
      if(message.type==='happiness_buy'||message.type==='happiness_activate'){
        if(message.type==='happiness_activate'&&sleepers.has(role)&&message.reward==='energy'){packet(socket,{type:'error',reason:'Сначала разбуди персонажа'});return;}
        const result=rewardCommand(state,role,message.type,message.reward);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить награду'});return;}
        state=result.state;all({type:'snapshot',state});packet(socket,{type:'world_event',role,message:result.message});return;
      }
      if(message.type==='simba_yield'){
        if(typeof message.key!=='string')return;
        const result=yieldSimbaFurniture(state,role,message.key,liveGameTime());
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if(result.state!==state){
          try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось освободить мебель'});return;}
          state=result.state;
          all({type:'snapshot',state});
          const release=state.pets.simba.furnitureYield!;
          // The rig's descent takes .88s; a short pause-aware grace period
          // keeps both clients clear without waiting for the 10s life tick.
          pauseTimers.schedule(()=>{
            const current=state.pets.simba.furnitureYield;
            if(!current||current.clearAt!==release.clearAt||current.perch.key!==release.perch.key)return;
            const next=structuredClone(state);
            next.pets.simba.furnitureYield!.clearAt=clockMinutes(next.clock);
            next.revision++;
            try{files.save(next);state=next;all({type:'snapshot',state});}
            catch(error){console.error('Could not save furniture release:',error);}
          },1700);
        }
        return;
      }
      if (message.type === 'autonomy_mode') {
        if (typeof message.mode !== 'string' || !AUTONOMY_MODES.includes(message.mode as typeof AUTONOMY_MODES[number])) {
          packet(socket,{type:'error',reason:'Неизвестный режим самостоятельности'});return;
        }
        if (state.autonomy[role] !== message.mode) {
          const previousMode=state.autonomy[role];
          const next=structuredClone(state);
          next.autonomy[role]=message.mode as typeof AUTONOMY_MODES[number];
          next.revision++;
          try {files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить режим самостоятельности'});return;}
          state=next;
          // The owner regains control immediately, even if the character was
          // in the middle of a previous autonomous chore or an idle walk.
          if(message.mode==='off'||(previousMode==='full'&&message.mode==='needs')) {
            homeTasks.stopAutoConversation();
            // Dropping FULL must also stop full-only leisure and chats, while
            // preserving manual tasks and an already ongoing restorative sleep.
            if(message.mode==='off'&&autoSleeping.has(role))stopSleep(role);
            stopLeisure(role);
            if(running.get(role)?.automatic)stopTask(role,'Режим самостоятельности изменён');
            if(homeTasks.automatic(role))homeTasks.cancel(role,'Режим самостоятельности изменён');
          }
          // A legacy idle stroll must not delay the newly selected planner.
          if(previousMode==='off'&&message.mode!=='off')stopLeisure(role);
          lastIntent.set(role,pauseTimers.now()-idleAutonomyMs);
          lastAutoCare.set(role,0);fullRetry.delete(role);
          all({type:'snapshot',state});
        }
        return;
      }
      if (message.type === 'shift_speed') {
        commitLife();
        if (typeof message.enabled !== 'boolean') {
          packet(socket, { type: 'error', reason: 'Неверный режим скорости' }); return;
        }
        if (!Object.values(state.activeShifts).some(Boolean) && !Object.values(state.careers.residents).some(person => person.shift)) {
          packet(socket, { type: 'error', reason: 'Сейчас нет активной смены' }); return;
        }
        accountTime();
        if (message.enabled) shiftVotes.add(role); else shiftVotes.delete(role);
        announceTime();
        return;
      }
      if (message.type === 'sleep_start') {
        if(message.mode!=='full'&&message.mode!=='half'){
          packet(socket,{type:'error',reason:'Неизвестная длительность сна'});return;
        }
        const requested=message.furnitureId===undefined?undefined:
          typeof message.furnitureId==='number'?message.furnitureId:NaN;
        const command={mode:message.mode as SleepMode,furnitureId:requested};
        if(!queueAction(role,socket,{sleep:command,label:command.mode==='full'?'😴 Полноценный сон':'😴 Вздремнуть'}))
          startSleepRequest(role,socket,command);
        return;
      }
      if (message.type === 'sleep_stop') {
        if (!sleepers.has(role)) { packet(socket, { type: 'error', reason: 'Персонаж не спит' }); return; }
        commitLife();
        stopSleep(role);
        lastIntent.set(role, pauseTimers.now());
        return;
      }
      if (message.type === 'forget_device') {
        try { if (deviceToken) devices.revoke(deviceToken); }
        catch { packet(socket, { type: 'error', reason: 'Не удалось забыть устройство' }); return; }
        deviceToken = null;
        socket.close(1000, 'Signed out');
        return;
      }
      if(message.type==='dog_training_arrival'){
        if(isPaused||active.get(role)!==socket||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||leisure.has(role))return;
        const next=structuredClone(state);
        if(confirmDogTrainingArrival(next,role,message.startedAt,message.command,message.point,liveGameTime())){try{files.save(next);}catch{return;}state=next;all({type:'snapshot',state});}
        return;
      }
      if(message.type==='pair_arrival'){const task=running.get(role);if(task?.waitingArrival&&task.id===message.taskId&&message.group===-task.id&&active.get(role)===socket){if(bowlingPair&&(role===bowlingPair.host&&task.id===bowlingPair.hostId||role===bowlingPair.partner&&task.id===bowlingPair.partnerId)){const pair=bowlingPair;pair.arrived.add(role);if(pair.arrived.size===2&&!pair.arrivalTimer){const begin=()=>{if(bowlingPair!==pair)return;pair.arrivalTimer=undefined;Object.assign(state.characters[pair.partner],pair.partnerTarget,{pose:'idle'});running.get(pair.host)?.beginActivity?.();};const wait=pair.partnerReadyAt-pauseTimers.now();if(wait>5)pair.arrivalTimer=pauseTimers.schedule(begin,Math.ceil(wait));else begin();}}else if(task.plan.spaPaired&&spaPair?.ids[role]===task.id){spaPair.arrived.add(role);if(spaPair.arrived.size===2)for(const r of spaRoles)running.get(r)?.beginActivity?.();}else task.beginActivity?.();}else homeTasks.confirmArrival(role,socket,message.taskId,message.group);return;}
      if(message.type==='table_throw'||message.type==='table_pull'||message.type==='table_draw'||message.type==='table_draw_cancel'||message.type==='table_dance'||message.type==='table_gladiator'){homeTasks.tableInput(role,socket,message);return;}
      if(message.type==='pool_shot'){homeTasks.poolInput(role,socket,message);return;}
      if(message.type==='hockey_move'){homeTasks.hockeyInput(role,socket,message);return;}
      if(message.type==='bowling_roll'){homeTasks.bowlingRoll(role,socket,message);return;}
      if(message.type==='snow_rest_order'||message.type==='snow_rest_sip'){homeTasks.snowDrink(role,socket,message);return;}
      if(message.type==='sea_control'){
        if(isPaused||active.get(role)!==socket)return;
        const task=running.get(role);
        if(task&&task.id===message.taskId&&task.sea&&!task.waitingArrival){
          const sea=task.sea,p=(pauseTimers.now()-sea.started)/sea.duration;
          const input=acceptSeaControl(sea.action,role,role,p,message.move,sea.controls);
          if(input){sea.controls.push(input);all({type:'sea_control_state',role,taskId:task.id,controls:sea.controls});}
        }else homeTasks.seaInput(role,socket,message);
        return;
      }
      if(message.type==='snow_input'){
        const task=running.get(role);
        if(task&&task.id===message.taskId&&task.snow&&!task.waitingArrival){
          const elapsed=(pauseTimers.now()-task.snow.started)*snowActivity(task.snow.action).seconds/task.snow.duration;
          if(snowScore(task.snow.action,elapsed,message.gate,task.snow.hits))packet(socket,{type:'world_event',role,message:'Удачный манёвр · '+task.snow.hits.size+'/3'});
        }else homeTasks.snowInput(role,socket,message);
        return;
      }
      if(message.type==='resort_rest_drink'||message.type==='residential_tv'||message.type==='residential_bbq'){homeTasks.social(role,socket,message);return;}
      if (typeof message.type==='string'&&['social_propose','social_reply','social_withdraw','social_finish'].includes(message.type)) {
        homeTasks.stopAutoConversation();homeTasks.social(role,socket,message); return;
      }
      if (message.type==='social_offer') {
        homeTasks.social(role,socket,{type:'social_propose',action:message.kind==='hug'?'softHug':message.kind});return;
      }
      if (message.type === 'close_storage') {
        // A delayed close from the previous panel must not release a new station.
        if(message.station!==undefined&&message.station!==stationMenuOpen.get(role))return;
        closeStorage(role);
        lastIntent.set(role, pauseTimers.now());
        return;
      }
      if(message.type==='studio_open'||message.type==='studio_rename'||message.type==='studio_buy'||message.type==='studio_delegate'||message.type==='studio_expand'||message.type==='studio_hire'||message.type==='flagship_accept'||message.type==='flagship_cancel'||message.type==='flagship_decide'||message.type==='flagship_dev'||message.type==='flagship_hair'||typeof message.type==='string'&&['product_create','product_publish','product_update','product_promote','product_retire'].includes(message.type)){
        commitLife();
        if((message.type==='flagship_dev'||message.type==='flagship_hair'||message.type.startsWith('product_')||message.type.startsWith('studio_'))&&(running.has(role)||homeTasks.busy(role)||sleepers.has(role)||state.world.places[role]!=='dev-studio'&&(workReserves(otherRole(role),computerResource(message.type==='flagship_hair'?'laptop':'desktop'))||homeTasks.reserved(computerResource(message.type==='flagship_hair'?'laptop':'desktop'))))){packet(socket,{type:'error',reason:'Компьютер или персонаж занят'});return;}
        const result=applyFlagship(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить проект'});return;}
        state=result.state;all({type:'snapshot',state});packet(socket,{type:'world_event',role,message:result.message});return;
      }
      const careerShift = state.careers.residents[role].shift;
      if (typeof message.type === 'string' && careerCommands.has(message.type)) {
        commitLife();
        const time = Math.floor(liveGameTime());
        const occupied = running.has(role) || homeTasks.busy(role) || sleepers.has(role);
        if (message.type === 'career_start' && !occupied) { closeStorage(role); stopLeisure(role); }
        if(message.type==='career_approach'&&state.careers.residents[role].shift?.mode==='remote'&&(message.device===undefined||computerDevice(message.device))){
          const resource=computerResource(message.device??'laptop'),partner=otherRole(role);
          if(workReserves(partner,resource)||homeTasks.reserved(resource)||
            [...running.values()].some(t=>t.role!==role&&t.plan.resource===resource)||idleResourceBusy(role,resource)){
            packet(socket,{type:'error',reason:'Компьютер занят вторым персонажем'});return;
          }
        }
        const result = applyCareer(state, role, message, time, occupied, active.has(otherRole(role)),options.requireSoloArrival===true);
        if (!result.ok) { packet(socket,{type:'error',reason:result.reason}); return; }
        if (message.type === 'career_start' && result.state.world.dogWalker === role) {
          result.state.world.dogWalker = null;
          setDogParkPosition(result.state);
        }
        const billingMessages = settleFamilyServices(result.state, result.state.money > state.money);
        try { files.save(result.state); }
        catch { packet(socket,{type:'error',reason:'Не удалось сохранить рабочее действие'}); return; }
        state = result.state;
        if (message.type === 'career_start' || message.type === 'career_leave') {
          walkingHome.delete(role);
          shiftVotes.clear();
          announceTime();
        }
        lastIntent.set(role,pauseTimers.now());
        all({type:'snapshot',state});
        if (result.path) {
          const task=state.careers.residents[role].shift?.task,arrival=message.type==='career_approach'?task?.arrival:undefined;
          all({type:'world_path',place:state.world.places[role],role,path:arrival&&result.path.length===0?[arrival.target]:result.path,
            careerArrival:arrival&&task?{nonce:task.nonce,arrivalId:arrival.id}:undefined});
        }
        packet(socket,{type:'world_event',role,message:result.message});
        if (billingMessages.length) all({type:'billing_event',messages:billingMessages});
        return;
      }
      if (careerShift && message.type !== 'walk' && !['service_connect','service_renewal','service_pay','budget_deposit','budget_withdraw','budget_goal','budget_limit','education_goal'].includes(String(message.type))) {
        packet(socket,{type:'error',reason:'Заверши рабочую смену через приложение «Работа и карьера»'});
        return;
      }
      if (message.type === 'computer_favorite') {
        const result=changeComputerFavorite(state,role,message.game,message.enabled);
        if (!result.ok) {packet(socket,{type:'error',reason:result.reason});return;}
        if (result.state!==state) {
          try {files.save(result.state);} catch {packet(socket,{type:'error',reason:'Не удалось сохранить избранное'});return;}
          state=result.state;
          all({type:'snapshot',state});
        }
        lastIntent.set(role,pauseTimers.now());
        return;
      }
      if (message.type === 'education_answer') {
        homeTasks.answer(role, socket, message.taskId, message.choice);
        return;
      }
      if (message.type === 'education_buy' || message.type === 'education_cancel' ||
          message.type === 'education_reschedule' || message.type === 'education_goal') {
        if (message.type !== 'education_goal' && homeTasks.busy(role)) {
          packet(socket, { type: 'error', reason: 'Сначала закончи текущее занятие' }); return;
        }
        const result = applyEducation(state, role, message, Math.floor(liveGameTime()));
        if (!result.ok) { packet(socket, { type: 'error', reason: result.reason }); return; }
        try { files.save(result.state); }
        catch { packet(socket, { type: 'error', reason: 'Не удалось сохранить учебную операцию' }); return; }
        state = result.state;
        all({ type: 'snapshot', state });
        packet(socket, { type: 'education_notice', role, message: result.message });
        return;
      }
      if(message.type==='family_date'||message.type==='family_event'||message.type==='holiday_decor'){
        if(message.type==='holiday_decor'&&(isPaused||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||activeCarRide(state,role)||homeTasks.reserved('holiday-decor'))){packet(socket,{type:'error',reason:'Сначала заверши текущее действие'});return;}
        const result=applyFamilyLife(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить событие'});return;}
        state=result.state;all({type:'snapshot',state});all({type:'billing_event',messages:[result.message]});return;
      }
      if(message.type==='meal_plan_change'||message.type==='meal_plan_clear'){
        const result=applyMealPlan(state,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить план питания'});return;}
        state=result.state;lastIntent.set(role,pauseTimers.now());all({type:'snapshot',state});return;
      }
      if(typeof message.type==='string'&&['weekend_propose','weekend_accept','weekend_cancel','weekend_finish'].includes(message.type)){
        const result=applyWeekend(state,role,message);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить семейный план'});return;}
        state=result.state;lastIntent.set(role,pauseTimers.now());all({type:'snapshot',state});all({type:'billing_event',messages:[result.message]});return;
      }
      if (message.type==='budget_deposit'||message.type==='budget_withdraw'||
          message.type==='budget_goal'||message.type==='budget_limit'){
        // Transport packets are untrusted: the budget handler checks types,
        // bounds, ownership and funds before touching household state.
        const result=applyBudgetCommand(state,role,
          message as unknown as import('../src/shared/familyBudget').BudgetCommand);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}
        catch{packet(socket,{type:'error',reason:'Не удалось сохранить семейный бюджет'});return;}
        state=result.state;
        lastIntent.set(role,pauseTimers.now());
        all({type:'snapshot',state});
        all({type:'billing_event',messages:[result.message]});
        return;
      }
      if (message.type === 'service_connect' || message.type === 'service_renewal' || message.type === 'service_pay') {
        const result = applyServiceCommand(state, role, message);
        if (!result.ok) { packet(socket, { type: 'error', reason: result.reason }); return; }
        const retry = message.type === 'service_renewal' && message.enabled === true;
        const messages = [result.message, ...settleFamilyServices(result.state, retry)];
        try { files.save(result.state); }
        catch { packet(socket, { type: 'error', reason: 'Не удалось сохранить платёж' }); return; }
        state = result.state;
        all({ type: 'snapshot', state });
        all({ type: 'billing_event', messages });
        homeTasks.recheckAccess();
        return;
      }
      if (message.type === 'movie_invite' || message.type === 'movie_reply' || message.type === 'movie_withdraw') {
        homeTasks.invitation(role, socket, message);
        return;
      }
      if(message.type==='cancel_queued_task'){
        if(spaPair){cancelSpaPair('Совместная программа отменена');return;}
        const tasks=queuedTasks.get(role)??[];
        const index=tasks.findIndex(item=>item.id===message.queueId);
        if(index<0){packet(socket,{type:'error',reason:'Задание уже вышло из очереди'});return;}
        tasks.splice(index,1);
        if(!tasks.length)queuedTasks.delete(role);
        publishQueue(role);
        return;
      }
      if(message.type==='clear_task_queue'){
        clearQueue(role);return;
      }
      if (message.type === 'cancel_task') {
        lastIntent.set(role, pauseTimers.now());
        if (typeof message.taskId === 'number' && homeTasks.cancel(role, names[role] + ': занятие прервано', message.taskId)) return;
        const current = running.get(role);
        if (!current || message.taskId !== current.id) {
          packet(socket, { type: 'error', reason: 'Это действие уже завершено или не существует' });
        } else {
          stopTask(role, names[role] + ': действие прервано');
        }
        return;
      }
      if (typeof message.type==='string' && [
        'furniture_order','furniture_set_order','furniture_set_unbox','furniture_unbox','furniture_place','furniture_feed_install','furniture_light',
        'furniture_move','furniture_store','furniture_sell','furniture_sell_static',
      ].includes(message.type)) {
        if(message.type==='furniture_order'&&typeof message.sku==='string'&&FURNITURE_BY_ID.get(message.sku)?.category==='lighting'){packet(socket,{type:'error',reason:'Освещение продаётся в ДомСтрое'});return;}
        // Editing the layout is independent of both residents' actions.
        const feedingInstall=message.type==='furniture_feed_install';
        if(feedingInstall){
          const stored=state.furnishing.stored.find(i=>i.id===message.id),model=stored&&feederModel(stored.sku);
          if(model&&(homeTasks.reserved('pet:'+model.pet)||[...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.pet===model.pet))){
            packet(socket,{type:'error',reason:'Сначала заверши действие с питомцем'});return;
          }
        }
        const moved=typeof message.id==='number'&&['furniture_move','furniture_store','furniture_sell'].includes(message.type)
          ?state.furnishing.placed.find(item=>item.id===message.id):feedingInstall&&typeof message.expected==='number'?state.furnishing.placed.find(item=>item.id===message.expected):undefined;
        const fixture=message.type==='furniture_sell_static'&&typeof message.fixture==='string'?message.fixture:undefined;
        const spatial=!!moved||!!fixture||message.type==='furniture_place'||feedingInstall;
        if(spatial&&(guestSofaReserved(state)||guestLivingRoomOccupied(state)||guestKitchenReserved(state)||guestDiningOccupied(state))){packet(socket,{type:'error',reason:'Сначала проводите гостя из комнаты — проход к его месту должен оставаться свободным'});return;}
        const adding=message.type==='furniture_place'?state.furnishing.stored.find(p=>p.id===message.id):undefined;
        const deskEdit=fixture==='desk'||[moved,adding].some(p=>p&&FURNITURE_BY_ID.get(p.sku)?.shape==='desk');
        if(deskEdit&&(Object.values(state.activeShifts).some(s=>s?.homeDevice)||Object.values(state.careers.residents).some(r=>r.shift?.mode==='remote')||homeTasks.reserved('career-laptop')||homeTasks.reserved('desk')||[...running.values()].some(t=>['career-laptop','desk'].includes(t.plan.resource??'')))){packet(socket,{type:'error',reason:'Нельзя переставлять рабочий стол во время заказа'});return;}
        const before=state;
        const result=applyFurnishing(state,role,message as import('../src/shared/furniture').FurnishingCommand,
          Math.floor(liveGameTime()));
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}
        catch{packet(socket,{type:'error',reason:'Не удалось сохранить мебель'});return;}
        state=result.state;
        if(spatial){
          const added=message.type==='furniture_place'||message.type==='furniture_move'||feedingInstall
            ?state.furnishing.placed.find(item=>item.id===message.id):undefined;
          const block=layoutBlock(added),now=pauseTimers.now();
          const obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed),floor=floorFor('home');
          homeTasks.interruptLayout(block,moved?.id,fixture);
          for(const resident of ['vlad','alina'] as const){
            if(state.world.places[resident]!=='home')continue;
            if(sleepers.has(resident)&&before.characters[resident].pose==='sleep'&&state.characters[resident].pose!=='sleep')stopSleep(resident);
            const task=running.get(resident);
            if(task){
              const c=task.plan.command;
              const direct=moved&&('furnitureId' in c&&c.furnitureId===moved.id||task.plan.resource==='furniture:'+moved.id);
              const crossing=routeHitsLayout({from:before.characters[resident],path:[]},block);
              const kitchenChanged=c.type==='act'&&isKitchenErrand(c.actionId)&&(!kitchenErrandPlan(state,resident,c.actionId)||JSON.stringify(diningSurface(before))!==JSON.stringify(diningSurface(state)));
              if(direct||crossing||kitchenChanged||c.type==='sleep_approach'&&fixture==='bed'&&c.bed==='starter'||taskAccessError(state,c))stopTask(resident,'Мебель переставлена — место занятия изменилось');
            }
            const rest=leisure.get(resident);
            if(rest&&(moved!==undefined&&rest.route.furnitureId===moved.id||routeHitsLayout(leisureRoute(resident,now),block)||fixture==='sofa'&&rest.activity==='tv'||fixture==='desk'&&rest.activity==='computer'))stopLeisure(resident,now);
          }
          const reroutes:{role:CharacterId;path:import('../src/game/navigation').FloorPoint[];station?:string}[]=[];
          for(const [resident,walk] of walkingHome){
            if(state.world.places[resident]!=='home')continue;
            const remaining=sampleWalk(walk.route,Math.max(0,now-walk.started)/1000*movementSpeed(walk));
            if(!routeHitsLayout(remaining,block))continue;
            const target=remaining.path.at(-1)??remaining.from;
            const replacement=planWalk(remaining.from,target,obstacles,floor);
            if(replacement){
              walkingHome.set(resident,{route:replacement,started:now,station:walk.station});
              Object.assign(state.characters[resident],replacement.path.at(-1)??replacement.from,{pose:'idle'});
              reroutes.push({role:resident,path:[replacement.from,...replacement.path],station:walk.station});
            }else{
              walkingHome.delete(resident);
              closeStorage(resident);
              Object.assign(state.characters[resident],remaining.from,{pose:'idle'});
            }
          }
          homeTasks.recheckAccess();
          settleLayout(state,added,Math.floor(liveGameTime()));
          try{files.save(state);}catch(error){console.error('Could not checkpoint adjusted furniture routes:',error);}
          all({type:'snapshot',state});
          for(const reroute of reroutes)all({type:'world_path',place:'home',...reroute});
        }else all({type:'snapshot',state});
        lastIntent.set(role,pauseTimers.now());
        all({type:'store_event',role,message:result.message});
        return;
      }
      if(message.type==='agility_cue'){
        const task=[...running.values()].find(t=>t.id===message.taskId&&t.agility),a=task?.agility;
        if(!task||!a||task.waitingArrival||state.world.places[role]!=='park'||!state.world.dogWalker||state.world.places[state.world.dogWalker]!=='park'||Math.hypot(state.characters[role].x-3.82,state.characters[role].z-2.12)>3.5){packet(socket,{type:'error',reason:'Подойди к площадке Верделла'});return;}
        if(role!==task.role&&(running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||state.activeShifts[role]||state.careers.residents[role].shift)){packet(socket,{type:'error',reason:'Сначала закончи текущее дело'});return;}
        const fraction=(pauseTimers.now()-a.start)/a.duration;if(fraction>=.9||fraction<.08){packet(socket,{type:'error',reason:'Команда доступна во время прохождения'});return;}
        if(role===task.role){if(a.cue!==undefined)return;a.cue=agilityCueQuality(fraction);all({type:'agility_feedback',taskId:task.id,role,quality:a.cue});}
        else{if(a.helper)return;a.helper=role;all({type:'agility_feedback',taskId:task.id,role});}return;
      }
      if(message.type==='cat_play'){
        const now=pauseTimers.now();if(now-(lastAction.get(role)??0)<1500){packet(socket,{type:'error',reason:'Подожди немного перед движением игрушки'});return;}
        if(running.has(role)||homeTasks.busy(role)||sleepers.has(role)||walkingHome.has(role)||state.activeShifts[role]||state.careers.residents[role].shift||homeTasks.reserved('pet:simba')||[...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.pet==='simba')){packet(socket,{type:'error',reason:'Хозяин или Симба сейчас занят'});return;}
        commitLife();const result=applyCatPlay(state,role,message.toy,message.point??message.direction,liveGameTime());if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить игру с Симбой'});return;}
        state=result.state;lastAction.set(role,now);lastIntent.set(role,now);all({type:'snapshot',state});return;
      }
      // A snack handed to a begging pet at the table is a side interaction:
      // keep the owner's 32-second meal running and charge the shared limit once.
      if(message.type==='pet_action'&&message.pet==='verdell'&&[...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.action==='bathe')){packet(socket,{type:'error',reason:'Верделл сейчас купается'});return;}
      if(message.type==='pet_action'&&PET_IDS.some(id=>id===message.pet)&&
        (['call','perch','fetch','mat','scratch','toy','bedTogether','leaveBed','treat'].includes(String(message.action))||isTrainingAction(message.action))&&
        ([...running.entries()].some(([owner,t])=>owner!==role&&t.plan.command.type==='pet_action'&&t.plan.command.pet===message.pet)||homeTasks.reserved('pet:'+message.pet))){
        packet(socket,{type:'error',reason:'Питомец сейчас занят с другим хозяином'});return;
      }
      if(message.type==='pet_action'&&message.action==='treat'&&PET_IDS.some(id=>id===message.pet)){
        const pet=message.pet as PetId,animal=state.pets[pet];
        const ownerEating=homeTasks.diners().has(role)||['eat','eat_takeout'].includes(running.get(role)?.plan.command.type??'');
        if(ownerEating&&state.world.places[role]==='home'&&animal.routine?.kind==='beg'&&animal.routine.target===(role==='vlad'?0:1)){
          if(treatsRemaining(animal,state.clock.day)<=0){packet(socket,{type:'error',reason:'Сегодня уже получены три лакомства'});return;}
          const next=structuredClone(state);
          pausePetRoutine(next,pet,liveGameTime());
          const result=applyPetAction(next,role,pet,'treat');
          if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
          Object.assign(result.state.characters[role],{x:state.characters[role].x,z:state.characters[role].z,pose:state.characters[role].pose});
          try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить лакомство'});return;}
          state=result.state;
          all({type:'snapshot',state});
          all({type:'pet_event',role,pet,action:'treat',message:result.message});
          return;
        }
      }
      if(message.type==='pet_action'&&isTrainingAction(message.action)&&(walkingHome.has(role)||leisure.has(role)||sleepers.has(role)||running.has(role)||homeTasks.busy(role))){packet(socket,{type:'error',reason:'Сначала закончи текущее действие, затем позови Верделла'});return;}
      if(message.type==='pet_action'&&['bedTogether','leaveBed'].includes(String(message.action))){
        if(message.pet==='verdell'&&[...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.action==='bedTogether')){packet(socket,{type:'error',reason:'Алина сейчас укладывает Верделла'});return;}
        if(message.pet==='verdell'&&message.action==='bedTogether'&&role==='alina'&&!chooseDogBed(state,role)){
          const plan=planTask(message);if(plan)submitTimed(role,socket,plan);return;
        }
        if(state.pets.verdell.routine?.dogBed?.awaitingPlacement){packet(socket,{type:'error',reason:'Алина сейчас укладывает Верделла'});return;}
        const result=applyPetAction(state,role,String(message.pet),String(message.action),catReserved);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить действие'});return;}
        state=result.state;all({type:'snapshot',state});return;
      }
      if(message.type==='speaker_control'){
        commitLife();const next=structuredClone(state),error=applySpeaker(next,role,message as SpeakerCommand);
        if(error){packet(socket,{type:'error',reason:error});return;}
        next.revision++;
        try{files.save(next);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить настройки колонки'});return;}
        state=next;all({type:'snapshot',state});return;
      }
      const queueable=typeof message.type==='string'&&[
        'home_consumable','clean_room','serve_work_drink','serve_work_coffee','play_game','computer_video','study','local_activity','act','furniture_use',
        'brew_coffee','cook','eat','eat_takeout','movie','youtube','free_tv','read_book','console_play','vanity_care',
        'pet_action','garden_work','garden_batch',
      ].includes(message.type)&&!(message.type==='pet_action'&&
        (['buyFood','call','perch','fetch','mat','scratch','toy'].includes(String(message.action))||isTrainingAction(message.action)));
      if(sleepers.has(role)&&queueable&&message.type!=='garden_batch'){
        const plan=planTask(message);
        if(!plan){packet(socket,{type:'error',reason:'Неизвестное действие'});return;}
        submitTimed(role,socket,plan);
        return;
      }
      homeTasks.stopAutoConversation();
      // Walking, starting work, using a station or any other manual action wakes the sleeper.
      stopSleep(role);
      lastIntent.set(role, pauseTimers.now());
      const held=stationMenuOpen.get(role);
      // Inventory edits leave the current panel open. Retain the server-side
      // hold for successive edits, including rejected edits.
      const keepMenu=held==='fridge'&&['ready_food_move','ready_food_serve','ready_food_discard','picnic_pack','picnic_unpack','camp_pack'].includes(String(message.type))
        || (held==='parcel'||held==='courier-handoff')&&['delivery_claim','delivery_handoff'].includes(String(message.type))
        || held?.startsWith('garden-')&&['garden_work','garden_batch','garden_checkout','garden_setup'].includes(String(message.type))
        || (held==='wardrobe-vlad'||held==='wardrobe-alina')&&['clothing_wear','clothing_auto','clothing_context','clothing_equip','clothing_save','clothing_saved_wear','clothing_saved_delete'].includes(String(message.type));
      if(!keepMenu)closeStorage(role);
      stopLeisure(role);
      if (running.get(role)?.automatic) stopTask(role, 'Управление возвращено игроку');
      if (homeTasks.automatic(role)) homeTasks.cancel(role, 'Управление возвращено игроку');
      if(message.type==='home_job_answer'){
        commitLife();
        const result=answerHomeQuest(state,role,message.nonce,message.choice);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить ответ'});return;}
        state=result.state;
        all({type:'snapshot',state});
        packet(socket,{type:'world_event',role,message:result.message});
        return;
      }
      if (message.type === 'job_cancel' || message.type === 'job_leave_early') {
        if(running.get(role)?.plan.command.type==='job_approach'){stopTask(role,'Подход к рабочему месту отменён');return;}
        // Settle all elapsed whole minutes before calculating proportional pay.
        // If the shift ended in that interval, its normal payout is definitive.
        const hadShift=!!state.activeShifts[role];
        commitLife();
        if(hadShift&&!state.activeShifts[role])return;
        const result=leaveShiftEarly(state,role);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        const billingMessages = settleFamilyServices(result.state, result.state.money > state.money);
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить досрочный уход'});return;}
        state=result.state;
        shiftVotes.clear();
        announceTime();
        all({type:'job_event',role,outcome:'left_early',message:result.message});
        all({type:'snapshot',state});
        if (billingMessages.length) all({type:'billing_event',messages:billingMessages});
        return;
      }
      if(message.type==='spa_program_cancel'){spaOffer=undefined;if(spaPair)cancelSpaPair('Совместная программа отменена');else if(running.get(role)?.plan.spaProgram)stopTask(role,'Программа SPA отменена');return;}
      if(spaPair&&queueable){packet(socket,{type:'error',reason:'Сначала заверши совместную программу SPA'});return;}
      if ((running.has(role) || homeTasks.busy(role)) && !queueable) {
        packet(socket, { type: 'error', reason: 'Персонаж сейчас занят — заверши или отмени действие' });
        return;
      }
      if(message.type==='fitness_trip'||message.type==='clinic_trip'||message.type==='spa_trip'||message.type==='venue_trip'||message.type==='lake_trip'||message.type==='resort_trip'||message.type==='snow_trip'||message.type==='sea_trip'){
        if(message.type==='spa_trip'&&message.pass!=='pair'&&message.pass!=='package'){packet(socket,{type:'error',reason:'Выбери пакет SPA'});return;}
        if(message.type==='lake_trip'&&!lakePass(message.pass)){packet(socket,{type:'error',reason:'Выбери билет клуба'});return;}
        const snow=message.type==='snow_trip',sea=message.type==='sea_trip';
        if(sea&&(typeof message.pets!=='boolean'||typeof message.solo!=='boolean')){
          packet(socket,{type:'error',reason:'Выберите состав поездки'});return;
        }
        if(snow&&(!isSnowPass(message.pass)||message.pets!==undefined&&typeof message.pets!=='boolean'||message.solo!==undefined&&typeof message.solo!=='boolean')){
          packet(socket,{type:'error',reason:'Выберите тариф и состав поездки'});return;
        }
        const withPets=(sea||snow||message.type==='resort_trip')&&message.pets===true;
        if(message.type==='resort_trip'&&!isResortPass(message.pass)){packet(socket,{type:'error',reason:'Выбери срок аренды'});return;}
        const destination=sea?SEA_PLACE:snow?`snow-${message.pass as SnowPass}` as const:message.type==='resort_trip'?`resort-${message.pass as ResortPass}` as const:message.type==='lake_trip'?`lake-${message.pass as LakePass}` as const:message.type==='venue_trip'?'venue':message.type==='spa_trip'?(message.pass==='pair'?'spa-pair':'spa-package'):message.type==='clinic_trip'?'clinic':'fitness',label=sea?'«Морской бриз» · '+(SEA_PAIR_ENTRY_PRICE)+' ₽ на двоих':snow?'Снежная долина · '+SNOW_PASSES[message.pass as SnowPass].name:destination.startsWith('resort-')?'Лазурный берег · '+RESORT_PASSES[destination.slice(7) as ResortPass].name:destination.startsWith('lake-')?'Лесное озеро · '+LAKE_PASSES[destination.slice(5) as LakePass].name:destination==='venue'?'PLAY ARENA':destination==='spa-pair'?'SPA · вдвоём (3200 ₽)':destination==='spa-package'?'SPA · пакет с массажем (4900 ₽)':destination==='clinic'?'«Добрый доктор»':'PULSE Fitness';
        if(message.type==='resort_trip'&&message.pets!==undefined&&typeof message.pets!=='boolean'){packet(socket,{type:'error',reason:'Выбери вариант аренды'});return;}
        if(withPets&&PET_IDS.some(id=>homeTasks.reserved('pet:'+id)||[...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.pet===id))){packet(socket,{type:'error',reason:'Питомец занят'});return;}
        const partner=otherRole(role),otherSocket=active.get(partner),now=pauseTimers.now();
        const available=(r:CharacterId)=>state.world.places[r]==='home'&&!running.has(r)&&!homeTasks.busy(r)&&!sleepers.has(r)&&!(queuedTasks.get(r)?.length)&&!state.activeShifts[r]&&!state.careers.residents[r].shift&&state.world.dogWalker!==r;
        if(message.type==='resort_trip'&&message.solo!==undefined&&typeof message.solo!=='boolean'){packet(socket,{type:'error',reason:'Выбери вариант поездки'});return;}
        if((sea||snow||message.type==='resort_trip')&&message.solo===true){
          if(!available(role)){packet(socket,{type:'error',reason:'Нужно быть дома и свободным'});return;}
          const result=sea?seaTrip(state,role,withPets,true):snow?snowTrip(state,role,message.pass,withPets,true):resortTogetherTrip(state,role,message.pass as ResortPass,withPets,true);
          if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
          recordCarRide(state,result.state,[role]);
          try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить поездку'});return;}
          fitnessTripOffer=undefined;walkingHome.delete(role);stopLeisure(role);closeStorage(role);clearQueue(role);
          lastIntent.set(role,now+(result.state.world.carRides?.[role]?.endsAt??Date.now())-Date.now());
          state=result.state;all({type:'snapshot',state});all({type:'world_event',role,message:result.message});return;
        }
        if(!otherSocket||state.world.carDriver||!available(role)||!available(partner)){fitnessTripOffer=undefined;packet(socket,{type:'error',reason:'Для поездки вдвоём оба игрока должны быть дома, онлайн и свободны'});return;}
        if(!fitnessTripOffer||fitnessTripOffer.expires<now||fitnessTripOffer.from===role||fitnessTripOffer.destination!==destination||!!fitnessTripOffer.pets!==withPets||!!fitnessTripOffer.dog!==(message.type==='lake_trip'&&message.dog===true)){
          fitnessTripOffer={from:role,expires:now+60000,destination,pets:withPets,dog:message.type==='lake_trip'&&message.dog===true};
          packet(socket,{type:'world_event',role,message:snow?'Предложение отправлено. Партнёру нужно выбрать тот же тариф и состав поездки.':destination.startsWith('resort-')?'Предложение отправлено. Партнёру нужно выбрать тот же срок аренды и вариант с питомцами у машины.':destination.startsWith('lake-')?'Предложение отправлено. Партнёру нужно выбрать тот же билет клуба у машины.':destination==='venue'?'Предложение отправлено. Партнёру нужно выбрать поездку в PLAY ARENA у машины.':destination.startsWith('spa-')?'Предложение отправлено. Партнёру нужно выбрать тот же пакет SPA в телефоне или у машины.':'Предложение отправлено. Второму игроку нужно нажать «Поехать вдвоём» в '+label+'.'});
          packet(otherSocket,{type:'world_event',role:partner,message:names[role]+' предлагает поехать в '+label+(snow?'. Выбери такой же тариф и состав поездки у семейной машины.':destination.startsWith('resort-')?'. Выбери такой же срок аренды и вариант с питомцами у машины.':destination.startsWith('lake-')?'. Выбери такой же билет клуба у машины.':destination==='venue'?'. Выбери поездку в PLAY ARENA у машины.':destination.startsWith('spa-')?'. Выбери такой же пакет SPA в телефоне или у машины для подтверждения.':'. Подтверди в телефоне: «Поехать вдвоём».')});
          return;
        }
        const result=sea?seaTrip(state,fitnessTripOffer.from,withPets,false):snow?snowTrip(state,fitnessTripOffer.from,message.pass,withPets):destination.startsWith('resort-')?resortTogetherTrip(state,fitnessTripOffer.from,destination.slice(7) as ResortPass,fitnessTripOffer.pets):destination.startsWith('lake-')?lakeTogetherTrip(state,fitnessTripOffer.from,destination.slice(5) as LakePass,fitnessTripOffer.dog):destination==='venue'?venueTogetherTrip(state,fitnessTripOffer.from):destination==='spa-pair'||destination==='spa-package'?spaTogetherTrip(state,fitnessTripOffer.from,destination==='spa-pair'?'pair':'package'):(destination==='clinic'?clinicTogetherTrip:fitnessTogetherTrip)(state,fitnessTripOffer.from);fitnessTripOffer=undefined;
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        recordCarRide(state,result.state,[role,partner]);
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить поездку'});return;}
        for(const r of [role,partner]){walkingHome.delete(r);stopLeisure(r);closeStorage(r);clearQueue(r);lastIntent.set(r,now+(result.state.world.carRides?.[r]?.endsAt??Date.now())-Date.now());}
        state=result.state;all({type:'snapshot',state});
        for(const r of [role,partner])all({type:'world_event',role:r,message:result.message});
        return;
      }
      if(message.type==='spa_program'){
        if(spaPair){packet(socket,{type:'error',reason:'Совместная программа уже идёт'});return;}
        if(message.together===true){
          if(!isSpaProgram(message.program)||!spaRoles.every(spaAvailable)){spaOffer=undefined;packet(socket,{type:'error',reason:'Оба игрока должны быть онлайн, свободны и в SPA'});return;}
          const steps=spaPairSteps(state,message.program);if(!steps.some(x=>x.vlad.action!=='spaLocker')){packet(socket,{type:'error',reason:'Нет общих доступных процедур. Проверьте одежду и выполненные этапы'});return;}
          const now=pauseTimers.now();
          if(!spaOffer||spaOffer.from===role||spaOffer.program!==message.program||spaOffer.expires<now){spaOffer={from:role,program:message.program,expires:now+60000};all({type:'world_event',role:otherRole(role),message:names[role]+' предлагает SPA: '+SPA_PROGRAMS[message.program].name+'. Выбери эту программу и нажми «Вдвоём»'});packet(socket,{type:'world_event',role,message:'Ожидаем согласия второго игрока'});return;}
          spaOffer=undefined;spaPair={program:message.program,steps,index:0,arrived:new Set(),done:new Set(spaRoles),ids:{}};advanceSpaPair();return;
        }
        spaOffer=undefined;
        if(!isSpaProgram(message.program)||state.world.places[role]!=='spa'||!state.world.spa?.[role]||isPaused||activeCarRide(state,role)||running.has(role)||homeTasks.busy(role)||sleepers.has(role)||state.activeShifts[role]||state.careers.residents[role].shift||queuedTasks.get(role)?.length){packet(socket,{type:'error',reason:'Для программы SPA нужен свободный персонаж и оплаченный визит'});return;}
        const steps=spaProgramSteps(state,role,message.program),plans=steps.map(step=>planTask({type:'local_activity',...step}));
        if(!plans.length||plans.some(p=>!p)){packet(socket,{type:'error',reason:'Нет доступных процедур программы'});return;}
        const program=message.program,tagged=plans.map(p=>({...p!,spaProgram:program,label:SPA_PROGRAMS[program].name+' · '+p!.label}));
        beginTask(role,socket,tagged[0]);
        if(running.has(role)){queuedTasks.set(role,tagged.slice(1).map(plan=>({id:++nextQueueId,plan,label:plan.label})));publishQueue(role);}
        return;
      }
      if(message.type==='fitness_program'){
        const program=fitnessProgram(message.program);
        if(activeFitnessCoach(state,role)){packet(socket,{type:'error',reason:'У тебя активен персональный тренер. Программа запускается автоматически при посещении клуба.'});return;}
        if(!program||isPaused||activeCarRide(state,role)||running.has(role)||homeTasks.busy(role)||state.world.places[role]!=='fitness'||!fitnessAccess(state,role)||state.activeShifts[role]||state.careers.residents[role].shift||sleepers.has(role)||(queuedTasks.get(role)?.length??0)>0){packet(socket,{type:'error',reason:'Для программы нужен оплаченный вход в клуб и свободный персонаж'});return;}
        const plans=program.stations.map(station=>planTask({type:'local_activity',action:'fitnessTrain',station})!);
        if(plans.some(p=>!p)){packet(socket,{type:'error',reason:'Программа недоступна'});return;}
        const tagged=plans.map(p=>({...p,fitnessProgram:message.program as FitnessProgramId,label:program.name+' · '+p.label}));
        beginTask(role,socket,tagged[0]);
        if(running.has(role)){queuedTasks.set(role,tagged.slice(1).map(plan=>({id:++nextQueueId,plan,label:plan.label})));publishQueue(role);}
        return;
      }
      if((message.type==='dog_leash'||message.type==='lake_dog_treat'||(message.type==='travel'||message.type==='car_travel')&&message.dog===true)&&([...running.values()].some(t=>t.plan.resource==='pet:verdell'||t.plan.command.type==='pet_action'&&t.plan.command.pet==='verdell')||homeTasks.reserved('pet:verdell'))){packet(socket,{type:'error',reason:'Верделл сейчас занят'});return;}
      if(message.type==='car_travel'&&(message.place==='work-clinic'||message.place==='grooming')&&(message.pet==='verdell'||message.pet==='simba')&&([...running.values()].some(t=>t.plan.command.type==='pet_action'&&t.plan.command.pet===message.pet)||homeTasks.reserved('pet:'+message.pet))){packet(socket,{type:'error',reason:'Питомец занят'});return;}
      if(message.type==='renovation_install'){
        const fixture=coveringById(message.sku)?.fixture;
        if(fixture){
          const resource=fixture==='toilet'||fixture==='wcBasin'?'wc':fixture;
          if(homeTasks.reserved(resource)||[...running.values()].some(t=>t.plan.resource===resource||t.plan.resource===fixture)){
            packet(socket,{type:'error',reason:'Сантехника сейчас используется. Дождись окончания действия'});return;
          }
        }
      }
      if (typeof message.type === 'string' && worldMessages.has(message.type)) {
        const winter=state.world.places[role]==='snow-valley',seaside=state.world.places[role]===SEA_PLACE,walking=walkingHome.get(role);
        // Current clients open a station menu after walking. Do not treat
        // the saved route endpoint as proof that the avatar has arrived.
        const stationTransaction=['coffeehouse_sit','coffeehouse_order','coffeehouse_consume','coffeehouse_leave','coffeehouse_invite','coffeehouse_dismiss','coffeehouse_extend','coffeehouse_talk','coffeehouse_group_continue','coffeehouse_pair_talk','coffeehouse_pair_answer','pub_sit','pub_order','pub_consume','pub_leave','pub_guest_order','pub_extend','pub_pair_talk','pub_pair_answer','pub_take','pub_invite','pub_dismiss','pub_talk','pub_group_continue','market_carrier_set','store_pay','cafe_seat','cafe_order','cafe_pickup','pet_cart_pay','pet_food_buy','pet_toy_buy','pet_furniture_buy','console_buy','speaker_buy','vacuum_buy','electronics_buy','clothing_buy','resort_buy_meat','lake_rent','lake_buy_bait','lake_pitch','lake_fire','lake_dog_treat','dog_leash','snow_order','snow_extend'].includes(message.type);
        if(walking&&((String(message.type).startsWith('pub_')||String(message.type).startsWith('coffeehouse_'))||winter&&['snow_order','snow_extend','travel'].includes(message.type)||seaside&&['sea_rent','travel','clothing_wear'].includes(message.type)||message.type==='travel'&&(isResidentialPlace(message.place)||isResidentialPlace(state.world.places[role]))||options.requireSoloArrival===true&&stationTransaction)&&
          pauseTimers.now()<walking.started+pathLengthForTalk(walking.route)/movementSpeed(walking)*1000-240){
          packet(socket,{type:'error',reason:'Дождись, пока персонаж подойдёт к месту'});return;
        }
        if(message.type==='lake_dog_treat'&&options.requireSoloArrival===true&&state.world.dogWalker){
          const dogWalk=walkingHome.get(state.world.dogWalker);
          if(dogWalk&&pauseTimers.now()<dogWalk.started+pathLengthForTalk(dogWalk.route)/HOME_WALK_SPEED*1000-240){
            packet(socket,{type:'error',reason:'Дождись, пока Верделл подойдёт к костру'});return;
          }
        }
        if(message.type==='travel'||message.type==='car_travel'||message.type==='walk')clearQueue(role);
        const interrupted = message.type==='walk'||message.type==='approach' ? walkingHome.get(role) : undefined;
        const travelSource=interrupted?structuredClone(state):state;
        if(interrupted){
          const distance=Math.max(0,pauseTimers.now()-interrupted.started)/1000*movementSpeed(interrupted);
          Object.assign(travelSource.characters[role],sampleWalk(interrupted.route,distance).from,{pose:'idle'});
        }
        const from = travelSource.characters[role];
        const result = applyWorld(travelSource, role, message, active.has(otherRole(role)),previewNoCodes);
        if (!result.ok) { packet(socket, { type: 'error', reason: result.reason }); return; }
        const carJourney=message.type==='car_travel'||(message.type==='travel'&&isCarReturn(state,result.state,role));
        if(carJourney)recordCarRide(state,result.state,[role]);
        try { files.save(result.state); }
        catch { packet(socket, { type: 'error', reason: 'Не удалось сохранить действие в локации' }); return; }
        if(carJourney)lastIntent.set(role,pauseTimers.now()+Math.max(0,(result.state.world.carRides?.[role]?.endsAt??Date.now())-Date.now()));
        state = result.state;
        if(interrupted?.town)walkingHome.delete(role); // A successful manual command always ends the shared walk, including in the park.
        all({ type: 'snapshot', state });
        if (message.type === 'travel'||message.type==='car_travel') {
          walkingHome.delete(role);
          if (state.world.places[role] === 'home') sendLeisure(socket);
          homeTasks.replay(socket);
        }
        if (result.path) {
          if (options.requireSoloArrival===true||isResidentialPlace(state.world.places[role])||['home','district','garden-shop','pub','snow-valley',SEA_PLACE].includes(state.world.places[role])) walkingHome.set(role,{
            route:{from:{x:from.x,z:from.z},path:result.path},started:pauseTimers.now(),station:result.station,
          });
          if(state.world.places[role]==='home'&&result.station){
            const site=stationById('home',result.station);
            if(site&&['car','fridge','cupboard','wardrobe','courier','parcel'].includes(site.action.kind))
              stationMenuOpen.set(role,result.station);
          }
          if(result.station?.startsWith('garden-'))stationMenuOpen.set(role,result.station);
          all({ type: 'world_path', place: state.world.places[role], role, path: result.path, station: result.station });
        } else if(result.message)all({ type: 'world_event', role, message: result.message });
        if(message.type==='lake_catch'&&isLakeFishAction(message.again)&&typeof message.station==='string'){const nextPlan=planTask({type:'local_activity',action:message.again,station:message.station});if(nextPlan)beginTask(role,socket,nextPlan);}
        return;
      }
      if (message.type === 'job_start') {
        if((state.world.vetVisit?.owner===role||state.world.groomVisit?.owner===role)){packet(socket,{type:'error',reason:'Сначала вернись домой с питомцем'});return;}
        clearQueue(role);
        commitLife();
        const home=isHomeJob(message.job), device=message.device,studio=state.world.places[role]==='dev-studio'&&role==='vlad'&&!!state.flagship.vlad.studio&&!!message.flagship;
        let route:WalkRoute|null=null;
        if(home&&studio){
          if(device!=='desktop'){packet(socket,{type:'error',reason:'Нужен рабочий ПК студии'});return;}
          const target=stationById('dev-studio','studio-desk')!.approach;
          route=planWalk(state.characters[role],target,placeObstacles('dev-studio'),floorFor('dev-studio'));
          if(!route){packet(socket,{type:'error',reason:'Освободи подход к рабочему ПК'});return;}
        }else if(home){
          if(!computerDevice(device)||state.world.places[role]!=='home'){packet(socket,{type:'error',reason:'Открой компьютер дома'});return;}
          const resource=computerResource(device),partner=otherRole(role);
          if(homeTasks.reserved(resource)||[...running.values()].some(t=>t.plan.resource===resource)||
            workReserves(partner,resource)||idleResourceBusy(role,resource)){
            packet(socket,{type:'error',reason:'Компьютер занят вторым персонажем'});return;
          }
          const notebook=device==='laptop'?laptopDesk(state):undefined;
          const replacement=device==='desktop'&&state.furnishing.soldFixtures?.includes('desk')
            ?state.furnishing.placed.find(p=>FURNITURE_BY_ID.get(p.sku)?.shape==='desk'&&!isNotebookDesk(p.sku)):undefined;
          if(device==='desktop'&&state.furnishing.soldFixtures?.includes('desk')&&!replacement){packet(socket,{type:'error',reason:'Установи компьютерный стол'});return;}
          const target=device==='laptop'?laptopApproach(state,role):points.desk;
          route=notebook?laptopWorkplace(state,role)?.route??null:replacement?furnitureUseLocation(state,role,replacement.id,'deskJournal')?.route??null:
            planWalk(state.characters[role],target,placeObstacles('home',state.furnishing,undefined,state.garden?.installed),floorFor('home'));
          if(!route){packet(socket,{type:'error',reason:'Освободи подход к компьютеру'});return;}
        }
        let last=route?.from,meters=0;
        for(const point of route?.path??[]){meters+=Math.hypot(point.x-last!.x,point.z-last!.z);last=point;}
        const travel=Math.ceil(meters/HOME_WALK_SPEED*GAME_MINUTES_PER_REAL_SECOND);
        const verified=home&&route&&last&&computerDevice(device)&&options.requireSoloArrival===true;
        if(verified&&last&&computerDevice(device)){
          const owner=role;
          // Validate on a disposable clone. No wages, project expenses, work
          // minutes or persistent shift may exist while the avatar approaches.
          const check=beginShift(state,owner,message.job,device,0,message.flagship);
          if(!check.ok){packet(socket,{type:'error',reason:check.reason});return;}
          const target={x:last.x,z:last.z},place=state.world.places[owner],resource=studio?'studio-desk':computerResource(device);
          const job=message.job,flagship=message.flagship,id=++nextTaskId,label='💻 Идёт к рабочему месту';
          const plan:TaskPlan={command:{type:'job_approach',target,device},label,durationMs:1000,resource};
          walkingHome.delete(owner);
          const timer=pauseTimers.schedule(()=>{if(running.get(owner)?.id===id)stopTask(owner,'Не удалось добраться до рабочего места');},Math.max(45000,Math.ceil(meters/HOME_WALK_SPEED*1000)+30000));
          const beginActivity=()=>{
            const task=running.get(owner);
            if(!task||task.id!==id||!task.waitingArrival||active.get(owner)!==socket)return;
            commitLife();
            if(running.get(owner)?.id!==id)return;
            if(state.world.places[owner]!==place||(!studio&&(workReserves(otherRole(owner),resource)||homeTasks.reserved(resource)))){
              stopTask(owner,'Рабочее место больше недоступно');return;
            }
            const result=beginShift(state,owner,job,device,0,flagship);
            if(!result.ok){stopTask(owner,result.reason);return;}
            Object.assign(result.state.characters[owner],target,{pose:'work'});
            if(result.state.world.dogWalker===owner){result.state.world.dogWalker=null;setDogParkPosition(result.state);}
            try{files.save(result.state);}catch{stopTask(owner,'Не удалось сохранить начало смены');return;}
            pauseTimers.clear(task.timer);running.delete(owner);state=result.state;
            shiftVotes.clear();lastIntent.set(owner,pauseTimers.now());
            all({type:'task_ended',role:owner,taskId:id,outcome:'completed',message:'Персонаж приступил к работе'});
            all({type:'job_event',role:owner,outcome:'started',message:result.message});
            all({type:'snapshot',state});announceTime();
          };
          running.set(owner,{id,role:owner,plan,timer,automatic:false,waitingArrival:true,beginActivity});
          lastIntent.set(owner,pauseTimers.now());
          all({type:'task_started',role:owner,taskId:id,label,durationMs:1000,command:plan.command,arrivalGroup:-id});
          return;
        }
        const result=beginShift(state,role,message.job,device,travel,message.flagship);
        if(result.ok&&home&&last)Object.assign(result.state.characters[role],last,{pose:travel?'idle':'work'});
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        if (result.state.world.dogWalker === role) {
          result.state.world.dogWalker = null;
          setDogParkPosition(result.state);
        }
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить начало смены'});return;}
        state=result.state;
        shiftVotes.clear();
        announceTime();
        walkingHome.delete(role);
        all({type:'job_event',role,outcome:'started',message:result.message});
        all({type:'snapshot',state});
        if(route?.path.length)all({type:'world_path',place:studio?'dev-studio':'home',role,path:route.path});
        return;
      }
      if (state.activeShifts[role]) {
        packet(socket,{type:'error',reason:'Ты сейчас на подработке. Дождись окончания или прерви смену'});
        return;
      }

      if(message.type==='garden_checkout'||message.type==='garden_setup'){
        const walk=walkingHome.get(role);
        if(walk&&sampleWalk(walk.route,(pauseTimers.now()-walk.started+240)/1000*movementSpeed(walk)).path.length){
          packet(socket,{type:'error',reason:'Дождись, пока персонаж подойдёт'});return;
        }
        if(message.type==='garden_setup'&&message.item==='kit'){
          for(const [resident,walk] of walkingHome){
            if(resident===role||state.world.places[resident]!=='home')continue;
            const pending=sampleWalk(walk.route,(pauseTimers.now()-walk.started)/1000*movementSpeed(walk));
            if(gardenRouteCrossesSite(pending)){
              packet(socket,{type:'error',reason:'Дождись, пока второй игрок пройдёт мимо площадки'});return;
            }
          }
        }
        const result=message.type==='garden_checkout'?gardenCheckout(state,role,message):gardenSetup(state,role,message.item);
        if(!result.ok){packet(socket,{type:'error',reason:result.reason});return;}
        try{files.save(result.state);}catch{packet(socket,{type:'error',reason:'Не удалось сохранить теплицу'});return;}
        state=result.state;
        all({type:'snapshot',state});
        if(message.type==='garden_setup')all({type:'billing_event',messages:[result.message]});
        else all({type:'world_event',role,message:result.message});
        return;
      }
      if(message.type==='garden_batch'){
        const work=parseGardenBedWork(message);
        const plans=work?gardenBatch(state,work).flatMap(command=>planTask(command)??[]):[];
        if(state.world.places[role]!=='home'||!plans.length){packet(socket,{type:'error',reason:'Нет подходящих грядок или материалов'});return;}
        if(running.has(role)||homeTasks.busy(role)||queuedTasks.get(role)?.length){packet(socket,{type:'error',reason:'Дождись завершения текущих действий'});return;}
        queuedTasks.set(role,plans.map(plan=>({id:++nextQueueId,plan:{...plan,gardenBatch:true},label:plan.label})));
        publishQueue(role);
        startNextQueued(role);
        return;
      }
      if(message.type==='local_activity'&&outingSeatReserved(state,role,state.world.places[role],String(message.station))){packet(socket,{type:'error',reason:'Это место занято другом'});return;}
      if (message.type === 'guest_beauty' || message.type === 'guest_greet' || message.type === 'garden_work' || message.type === 'home_consumable' || message.type === 'serve_work_drink' || message.type === 'serve_work_coffee' || message.type === 'clean_room' || message.type === 'play_game' || message.type === 'computer_video' || message.type === 'study' || message.type === 'local_activity' || message.type === 'act' || message.type === 'furniture_use' || message.type === 'brew_coffee' || message.type === 'cook' || message.type === 'eat' || message.type === 'eat_takeout' || message.type === 'movie' || message.type === 'youtube' || message.type === 'free_tv' || message.type === 'vanity_care' || message.type === 'console_play' || message.type === 'read_book' ||
          (message.type === 'pet_action' && !(['buyFood','call','perch','fetch','mat','scratch','toy'].includes(String(message.action))||isTrainingAction(message.action)))) {
        const plan = planTask(message);
        if (!plan) { packet(socket, { type: 'error', reason: 'Неизвестное действие' }); return; }
        submitTimed(role, socket, plan);
        return;
      }

      if (message.type === 'buy' || message.type === 'checkout' || (message.type === 'pet_action' && (['buyFood','call','perch','fetch','mat','scratch','toy'].includes(String(message.action))||isTrainingAction(message.action)))) {
        const now = pauseTimers.now();
        if (now - (lastAction.get(role) ?? 0) < 1500) {
          packet(socket, { type: 'error', reason: 'Немного подожди перед следующей командой' });
          return;
        }
        const result = message.type === 'checkout'
          ? checkout(state, role, message.lines)
          : message.type === 'buy'
            ? applyFoodAction(state, role, { type: 'buy',
                item: typeof message.item === 'string' ? message.item : '' })
            : applyPetAction(state, role,
                typeof message.pet === 'string' ? message.pet : '',
                typeof message.action === 'string' ? message.action : '',catReserved,Math.random,options.requireSoloArrival===true);
        if (!result.ok) { packet(socket, { type: 'error', reason: result.reason }); return; }
        try { files.save(result.state); }
        catch (error) {
          console.error('Could not persist purchase:', error);
          packet(socket, { type: 'error', reason: 'Не удалось сохранить покупку' });
          return;
        }
        state = result.state;
        lastAction.set(role, now);
        if (message.type === 'checkout') {
          all({ type: 'store_event', role, message: result.message });
        } else if (message.type === 'buy') {
          all({ type: 'food_event', role, action: 'buy', message: result.message });
        } else {
          all({ type: 'pet_event', role,
            pet: message.pet as import('../src/shared/pets').PetId,
            action: message.action as import('../src/shared/pets').PetAction, message: result.message });
        }
        all({ type: 'snapshot', state });
        return;
      }
      packet(socket, { type: 'error', reason: 'Неизвестная команда' });
    });
    socket.on('close', () => {
      clearTimeout(authDeadline);
      if (role && active.get(role) === socket) {
        if(resetVote)clearResetVote();
        clearQueue(role);
        const companion=walkingHome.get(role);
        if(companion?.town){
          const next=structuredClone(state);
          Object.assign(next.characters[role],sampleWalk(companion.route,Math.max(0,pauseTimers.now()-companion.started)/1000*movementSpeed(companion)).from,{pose:'idle'});
          next.revision++;
          try{files.save(next);state=next;all({type:'snapshot',state});}catch{}
        }
        walkingHome.delete(role);
        closeStorage(role);
        stopLeisure(role);
        stopTask(role, names[role] + ': действие отменено из-за отключения');
        homeTasks.closeInvite('Игрок отключился');
        commitLife();
        fitnessTripOffer=undefined;spaOffer=undefined;
        if(state.guestVisits?.bowlingOffer){delete state.guestVisits.bowlingOffer;state.revision++;try{files.save(state);}catch{}all({type:'snapshot',state});}
        active.delete(role);
        homeTasks.recheckNearby();
        if (pauseRequestedBy === role) {clearPauseRequest();announceTime();}
        else if (pauseRequestedBy && active.size === 1) setPaused(true);
        if (isPaused && active.size === 0) setPaused(false);
        shiftVotes.delete(role);
        stopSleep(role);
        announceTime();
        if(state.world.districtDogWalk?.owner===role){try{files.save(state);}catch{}}
        if (state.world.dogWalker === role && !state.world.districtDogWalk && state.world.places[role]!=='lake') {
          const home = structuredClone(state);
          home.world.dogWalker = null;
          setDogParkPosition(home);
          home.revision++;
          try { files.save(home); state = home; all({ type: 'snapshot', state }); }
          catch { console.error('Could not save return of Verdell'); }
        }
        all({ type: 'online', online: online() });
      }
    });
    socket.on('error', (error) => console.warn('WebSocket:', error.message));
  });

  await new Promise<void>((done, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(port, host, () => {
      httpServer.removeListener('error', reject);
      done();
    });
  });
  const addr = httpServer.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  return {
    httpServer, port: actualPort,
    close(): Promise<void> {
      if(closePromise)return closePromise;
      closing=true;
      closePromise=(async()=>{
        clearInterval(heartbeat);
        clearInterval(clockSync);
        clearInterval(lifeTicker);clearInterval(companionTicker);clearInterval(dogWalkTicker);
        if(state.world.districtDogWalk){try{files.save(state);}catch{}}
        // Persist elapsed whole minutes, then use normal disconnect cleanup
        // while session and timer registries still exist.
        commitLife();
        const httpClosed=new Promise<void>(resolveClose=>httpServer.close(()=>resolveClose()));
        for(const role of active.keys())clearQueue(role);
        for(const socket of wss.clients)socket.terminate();
        await new Promise<void>(resolveClose=>wss.close(()=>resolveClose()));
        for(const task of running.values()){pauseTimers.clear(task.timer);if(task.spaTimer)pauseTimers.clear(task.spaTimer);}
        running.clear();
        homeTasks.dispose();
        pauseTimers.dispose();
        clearPauseRequest();
        if(resetVoteTimer)clearTimeout(resetVoteTimer);
        await httpClosed;
      })();
      return closePromise;
    },
  };
}
