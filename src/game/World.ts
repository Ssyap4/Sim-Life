import { dogWalkDuration, dogWalkFrame, type DistrictDogWalk } from '../shared/districtDogWalk';
import { DistrictLeash } from './DistrictLeash';
import {residentialMealRecipe} from '../shared/npcDomestic135';
import {townCafeOrders,townSceneGuests} from '../shared/townLife137';
import {isResidentialPlace,residentialContact,residentialLot,residentialPlan,residentialGate,RESIDENTIAL_LOTS,residentialVisitorSeat} from '../shared/residentialHomes';
import {residentialOwnerPose,residentialOwnerStatus,residentialGathering,residentialSeatAt,residentialTv,residentialDomesticActivity,activeResidentialPreparation} from '../shared/residentialLife134';
import {coffeehouseSeated,coffeehouseResidentSeat,coffeehouseGuestPose} from '../shared/coffeehouseService136';
import {COFFEEHOUSE_SEAT_TOP,COFFEEHOUSE_TABLE_TOP,coffeehousePlatePoint} from '../shared/coffeehouseLayout136';
import {coffeehouseItem,coffeehouseDessertMotion} from '../shared/coffeehouse136';
import {pubSeated,pubResidentSeat,pubGuestPose,pubBeer} from '../shared/pubService129';
import {PUB_SEAT_TOP,PUB_TABLE_TOP,PUB_TABLES} from '../shared/pub129';
import type {CafeServiceGuest} from './CafeWaiter';
import {guestOuting,guestOutings,outingSeat,outingVisualPose,outingVenueGame,isOutingVenueAction} from '../shared/guestOutings125';
import {petGuestTarget} from '../shared/petGuest127';
import {guestStation,guestEating,type GuestVisit} from '../shared/guestVisits125';
import {isResortMassage,resortLieAnchor,isResortPremiumDish,RESORT_CABANA,resortRestOrder,RESORT_FLOAT_BREAKFAST,RESORT_WATER} from '../shared/resort';
import type {ResortAction} from '../shared/resort';
import {groveFrame} from '../shared/lakeGrove';
import {seaPetStop} from '../shared/seaLife';
import {RESORT_PET_LEISURE,SNOW_PET_GESTURES,keepPetLeisure,outdoorDogCue} from './ResortPetLeisure133';
import {SEA_PLACE,SEA_PETS,SEA_SITES,isSeaAction,seaAction,seaTan,type SeaFacility} from '../shared/seaBreeze';
import {seaMotion} from '../shared/seaMotion';
import {SeaActivities} from './SeaActivities';
import {CleanerNPC} from './CleanerNPC';
import {bedsideGlow} from './InteriorArt';
import {IMPULSE_RECEIPT_SECONDS,impulseReceiptPhase,impulseReceiptTarget} from './ImpulseCheckout107';
import type {ImpulseDemoSelection} from './ImpulseDemo107';
import {marketBasket,marketReachTarget,disposeMarketProp} from './MarketProps106';
import {buildMarketGoods,marketGoodsKind,marketTrolley,marketTrolleyPosition,marketPaymentProps,marketPaymentStage,marketPaymentHand,marketPaymentTarget,MARKET_PAY_SECONDS,type MarketGoodsKind} from './MarketGoods106';
import type {BasketLine} from '../shared/market';
import {parcelObservationPoint} from '../shared/petHouseholdEvents';
import {insideSnowChalet,SNOW_LAYOUT,SNOW_PETS,SNOW_TUB,SNOW_MENU,snowDogWalkFrame,snowNeedsDog,isSnowAction,snowActivity,snowLane,snowMeal,snowSkateFrame,snowTubeFrame,snowTubeStage,snowSkateActive,snowSkateScale,snowInnerHand,SNOW_TUBE_CONTACT,SNOW_SKATE_CONTACT,SNOW_ICE,SNOW_BATH_CONTACT,SNOW_BED_CONTACT,SNOW_PET_IDLE,snowBallFrame,snowServingPoint,snowWeather,type SnowAction} from '../shared/snowValley';
import { buildGardenArt, gardenHarvestPoint } from './GardenArt';
import { GARDEN_BEDS, gardenWorkPoint } from '../shared/garden';
import {consumableTarget,isCigarette,homeDrinkColor,HOME_ALCOHOL} from '../shared/homeConsumables';
import {frameFurnitureEntries} from './FrameFurniture';
import {generatedSalonClient} from '../shared/salonGenerated';
import {salonStaffOnDuty} from '../shared/salonStaff';
import {salonExpanded,salonStudioName,salonBefore,salonCurrentBooking,salonBookingActive,isSalonStep,salonOutcome} from '../shared/salon';
import {buildBathFixture,batchBathFixture,disposeBathMaterials} from './BathroomArt';
import {fitWardrobe,fitSpaWardrobe,fitLakeWardrobe,fitSnowWardrobe,bindSnowWardrobe,outfitChoices} from './Wardrobe';
import {buildRoomCeilings,ceilingAnchors} from './RenovationLights';
import {coveringById} from '../shared/renovation';
import {collectRenovation} from './RenovationArt';
import {roomById,type RenovationPreview} from '../shared/renovation';
import {HOME_DRINK_COLORS} from '../shared/food';
import {isHomeDrink} from '../shared/food';
import {interiorLighting} from './InteriorAtmosphere';
import {updateWater} from './WaterArt';
import {lakeCampRest,type LakeMeal,isLakeMealAction,LAKE_MEAL_ACTIONS,isLakeFishAction,FISH_ACTIONS,isLakeRestAction,isLakeCareAction,isLakeLeisureAction,lakeSwimFrame,LAKE_FIRE_SEAT_OFFSET,lakeCampFor,lakeSleepAnchor} from '../shared/lake';
import {syncLakeTents,syncLakeCutaway} from './LakeArt';
import {configureLightingExperiment} from './LightingExperiment';
import {nearestPickHit} from './NearestPickHit';
import {economyHomeFill,economyHomePoint,economyLampDistance} from './HomeEconomyLight';
import {StaticHomeBatches,STATIC_PICK_LAYER} from './StaticHomeBatches';
import {withPickTriangleBlocks} from './PickTriangleBlocks';
import {ResidentOverview,loadResidentOverview} from './ResidentOverview';
import {GpuFrameProbe} from './GpuFrameProbe';
import {WORK_COFFEE_DROP} from '../shared/workCoffee';
import {isVenueGame,venueStation,venueHandFrame} from '../shared/venue';
import {companyReaction,type CompanyMatch} from '../shared/venueReactions132';
import {groupBowlingFrame,groupBowlingSlot} from '../shared/groupBowling132';
import {outingGroupBowling,outingTeamPool,outingGroupTable,groupPoolSlot,groupBowlingGuestPose} from '../shared/guestOutings125';
import {groupTableHand,groupTableView,type GroupTable} from '../shared/groupTableView132';
import {teamPoolFrame,teamPoolHand,poolWorldPoint,POOL_SETUP,POOL_RELEASE,type TeamPoolMatch} from '../shared/teamPool132';
import {fitnessExercise,fitnessBarItem} from '../shared/fitness';
import {fitnessGripPoints,animateFitnessGrip} from './FitnessGrip';
import {speakerSurfaces,speakerHeight} from '../shared/speakerPlacement';
import {isSurfaceDevice} from '../shared/consoleCatalog';
import {VACUUM_MODELS,type VacuumSku} from '../shared/vacuumCatalog';
import {vacuumItem,vacuumState} from '../shared/vacuum';
import {DustArt} from './DustArt';
import {dustRoute} from '../shared/dustRoute';
import { residentEmotion } from '../shared/emotions';
import { LandscapeHorizon } from './LandscapeHorizon';
import {weatherAt} from '../shared/weather';
import {applySeason} from './SeasonalPalette';
import { WeatherArt } from './WeatherArt';
import {isNotebookDesk,workstationLayout,furnishingGeometryKey} from '../shared/furniture';
import { installedElectronics } from '../shared/electronics';
import { gameAudio } from './GameAudio';
import { cafeSeatAt, isCafeCoffee, isCafeWine, isCafeItem, STATIONS } from '../shared/locations';
import { HomeEffects } from './HomeEffects';
import { buildFamilyCar } from './FamilyCarArt';
import {PrivateParking132,type PrivateBays} from './PrivateParking132';
import {StreetLife132,type StreetLane,type StreetWalk} from './StreetLife132';
import {buildMiniCooper} from './MiniCooperArt';
import {CarRideScene} from './CarRideScene';
import type {CarRide} from '../shared/carRide';
import { buildHomeWing } from './HomeWing';
import { NeighborPeople } from './NeighborPeople';
import { courierVisit } from '../shared/courier';
import { DISTRICT_OFFSET_Z, districtArrival, districtPoint, districtSite, inDistrictPond, inHomeGrounds } from '../shared/district';
import { HomeComputerScreens } from './HomeComputerScreens';
import type { ComputerScene } from './ComputerScreenArt';
import type { ComputerDevice } from '../shared/computer';
import { GAME_BY_ID } from '../shared/computerGames';
import { tennisPlayer,tennisBall } from '../shared/tableTennis';
import { badmintonPlayer,badmintonShuttle } from '../shared/badminton';
import {DOG_AGILITY,isDogAgility,agilityPath} from '../shared/dogAgility';
import { PICNIC_SECONDS,isCampRecipe,isParkDogAction,PARK_BENCH_TOP } from '../shared/park';
import { isLeisureAction } from '../shared/leisure';
import {floatBob,poolSwimFrame,poolEntryFrame,POOL_ENTRY_SECONDS,POOL_MOUNT_SECONDS} from '../shared/oasisPool';
import { picnicPortions } from '../shared/picnic';
import { isContact } from '../shared/socialLife';
import {HOME_GARDEN_SWING} from '../shared/home';
import { BOOKS, HOME_SEATS, type HomePresentation } from '../shared/homeLife';
import { MATERIAL_BY_ID } from '../shared/educationCatalog';
import { isCareerPlace, type CareerShift } from '../shared/careers';
import { GRILL_RECIPES, ingredientList, isGrillRecipe, type RecipeId, type TakeoutId } from '../shared/food';
import { carryingBag, createHomeDistrict, createLocation, homeExtensions } from './LocationScene';
import { floorFor, approachFor, clockMinutes, HOME_LAPTOP, meeting, placeObstacles, spawn, stationById, type PlaceId, type Station, type CafeItem } from '../shared/locations';
import { GROCERY_DETAILS } from '../shared/storageSpace';
import {feedingStation,feedingOwnerPoint} from '../shared/petFeeders';
import {DOG_BATH_OWNER,DOG_BATH_APPROACH,DOG_BATH_SURFACE} from '../shared/dogBath';
import { BATH_FIXTURES, DINING_TOP, GRILL_WORK, LOUNGE_HOOKAH, HOME_FLOOR, HOME_PLACEMENTS, HOUSE_ENTRY,
  KITCHEN_ACTIONS, KITCHEN_WORK, HOME_YARD, homeSeat, type BathFixture, type HomeLeisure, type HomeLeisureRoute } from '../shared/home';
import * as THREE from 'three';
import {stopUfcHighlight} from './UfcHighlights';
import {diagnostics} from '../core/diagnostics';
import {attachRenderStallProbe} from './RenderStallProbe';
import {sameBufferSize,type BufferSize} from './ViewportBuffer';
import {visibleRayTarget,visibleOccluders} from './VisibleRayTargets';
import {withPickVertexCache} from './PickVertexCache';
import {selectElectronicsVariant,watchElectronicsModels} from './ElectronicsArt';
import {spaSwimFrame} from '../shared/spa';
import { graphicsProfile, showGraphicsProblem, clearGraphicsProblem, isBlankGraphicsFrame, AdaptiveGraphics, worldPixelRatio } from './GraphicsCompatibility';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { steadyPanSpeed, TOUCH_CAMERA_DAMPING } from './CameraPan';
import { adjustHeight, protectCameraFloor, HEIGHT_MAX_POLAR } from './CameraHeight';
import { CanvasGestureGate, type PointerContact } from './CanvasGestureGate';
import {groomingStage,isGroomAction,type GroomAction} from '../shared/grooming';
import {groomAnchor} from './GroomingArt';
import {clinicPatientAnchor,vetTransfer,VET_TABLE_HEIGHT,type VetTableSession} from './MedicalMotion110';
import {RESORT_PET_ANCHORS,RESORT_SAUNA_SEAT,RESORT_ACTIONS,RESORT_GRILL,RESORT_DRINKS,RESORT_MEAL_DISHES,resortMedia,resortService,isResortAction,resortSwimFrame,isResortCraft,resortCraftTimeline} from '../shared/resort';
import { frameTiming,advanceActiveVisualClock,type ActiveVisualClock } from './FrameTiming';
import { StableModelParts } from './StableModelParts';
import { petStepPace } from './PetMotion';
import { subtleHaptic } from '../mobileHaptics';
import { Actor, type DomesticMotion } from './Actor';
import { kitchenErrandPlan } from '../shared/kitchenErrand';
import { type DishStation } from '../shared/dirtyDishes';
import { diningSurface, tabletopPoint } from '../shared/diningSurface';
import { tableSpread144 } from '../shared/tableSpread144';
import {buildHomeTableSettings144} from './HomeTableSettings144';
import { mealServingScale } from './MealGesture';
import { ceramicPlate, selectIndoorDish, type ServedDish } from './MealArt';
import { servingOffset } from './CookingChoreography';
import { buildCookingStation } from './KitchenArt';
import type { CharacterModel } from './CharacterArt';
import { PetActor } from './PetActor';
import type { SimbaRig } from './SimbaRig';
import { currentCatPerch } from '../shared/CatPerches';
import {dogBedSites,currentDogBed,currentAssistedDogBed} from '../shared/dogBed';
import {currentPetEquipment,petScratchPoint} from '../shared/petFurniture';
import { PET_PERSON_CLEARANCE, RESIDENT_BLOCKING_PETS, separatePetBodies } from './PetTraffic';
import { petNavigationGeometry } from './PetNavigation';
import { doorwayRefuge, inEntryZone, isPassageStep } from './DoorwayTraffic';
import {newWalkStall,walkStalled,recoveryDestinationClear,type WalkStall} from './WalkRecovery';
import { PETS, PET_IDS, PET_SPEED, PET_BOWL_CAPACITY, petHungerLevel, petApproach, type PetId, type PetAction } from '../shared/pets';
import { findRoute, nearestClearPoint, pointIsClear, sampleWalk, segmentIsClear, type FloorRect } from './navigation';
import { ACTIONS, itemNames, points, type ItemId as SharedItemId, type ActionId, type CharacterId, type SocialKind, type GameState, type TimedCommand } from '../shared/protocol';
import { decorateHome } from './HomeStyling';
import {buildHomeSideWalls} from './HomeSideWalls';
import { batchRigidParts, cube, softCube, drum, finish } from './ArtKit';
import { FittingStage } from './FittingStage';
import { inspectionFrame, inspectionSegmentBlocked, type ViewBand } from './InspectionFrame';
import { portraitHomeFrame, renderProfile, overviewZoomLimit, pairViewDistance } from './HomeFrame';
import { buildFurniture, buildPersonalFurniture, buildSoftRugs } from './InteriorArt';
import { buildFurnishingModel, createPlacementGhost } from './FurnishingArt';
import {reconcileFurnitureModels,disposeFurnitureModel,preferredFurniture} from './FurnitureModels';
import { FURNITURE_BY_ID, lampLevel, isStaticFurnitureId, type StaticFurnitureId, type FurnitureFinish, type PlacedFurniture, type Rotation } from '../shared/furniture';
import { bedPose, selectSleepBed, type SleepBedId } from '../shared/bedSleep';
import { DUST_ROOMS } from '../shared/homeDust';
import {pickBuildFurniture} from './BuildPick111';
import { diningLocation, furnitureUseLocation,laptopWorkplace,laptopApproach } from '../shared/furnitureUse';
import { buildCottageLights } from './CottageLights';
import { polishFurniture } from './FurnitureSurfaceArt';
import { pergolaRoofVisible,buildYard, grilledFood, selectGrilledFood } from './YardArt';
import {buildHolidayTree,buildHolidayGarlands,updateHolidayTree} from './HolidayArt';
import { clockAt, dayPhase, gameMinutes, GAME_MINUTES_PER_REAL_SECOND } from '../shared/life';
import { RESIDENT_CLEARANCE, unoccupiedDestination } from './residentCollision';
import { residentTraffic, resetResidentTraffic, smoothResidentTrafficStep, type TrafficBody } from './ResidentFlow';

type ItemId = Exclude<SharedItemId, 'delivery'>;
type Point = { x: number; z: number };
type BowlPick = 'bowl:verdell' | 'bowl:simba' | 'dirtyDishes';

// Reuse one helper, not a per-frame closure for each resident on mobile.
function relativeLookYaw(root: THREE.Object3D, target: THREE.Vector3): number {
  const dx = target.x - root.position.x, dz = target.z - root.position.z;
  return THREE.MathUtils.euclideanModulo(Math.atan2(dx, dz) - root.rotation.y + Math.PI,
    Math.PI * 2) - Math.PI;
}

// Coordinates of the visible keys and pan in InteriorArt. These are pose
// targets only: the server and route planner still use the approach tiles.
const deskKeys = [
  new THREE.Vector3(HOME_PLACEMENTS.desk.x + .17, 1.116, HOME_PLACEMENTS.desk.z + .388),
  new THREE.Vector3(HOME_PLACEMENTS.desk.x - .17, 1.116, HOME_PLACEMENTS.desk.z + .388),
  new THREE.Vector3(HOME_PLACEMENTS.desk.x - .47, 1.100, HOME_PLACEMENTS.desk.z + .34),
] as const;
const cookingPan = new THREE.Vector3().copy(KITCHEN_WORK.stove.target);
// Reuse the existing light articulated rig instead of loading extra animations.
const DOMESTIC_MOTIONS: Partial<Record<ActionId, DomesticMotion>> = {
  sofaRead: 'read', sofaMusic: 'music', sofaCall: 'phone', sofaScroll:'scrollPhone',
  bedMake: 'tidy', bedStretch: 'stretch',
  deskGames: 'games', deskJournal: 'journal',
  kitchenWash: 'wash', kitchenTidy: 'tidy', kitchenTea: 'tea',
  tvMusic: 'music', tableTalk: 'phone', tablePlan: 'journal',
};

const homePosition = new THREE.Vector3(15, 19, 22);
const locationTarget = new THREE.Vector3(0, 1.45, 0);
const portraitAspect = 390 / 844;
const compactPortraitQuery = '(max-width: 640px) and (orientation: portrait)';

type Frame = { position: THREE.Vector3; target: THREE.Vector3 };

export const objectNames = itemNames;

const SOLAR_KEYS = [
      {t:0,sky:0x344461,sun:.25,ambient:.94,warm:0x9fb9ef,glow:1.36},
      {t:300,sky:0x55657f,sun:.30,ambient:1.02,warm:0xb7cbed,glow:1.18},
      {t:365,sky:0xd29b8c,sun:1.24,ambient:1.12,warm:0xffa36b,glow:.55},
      {t:445,sky:0xeac6a0,sun:2.05,ambient:1.46,warm:0xffc28c,glow:.15},
      {t:625,sky:0xb1d2e2,sun:2.42,ambient:1.57,warm:0xffeed8,glow:0},
      {t:900,sky:0xaacfe1,sun:2.46,ambient:1.63,warm:0xfff0df,glow:0},
      {t:1050,sky:0xeac39d,sun:2.02,ambient:1.36,warm:0xffbd76,glow:.12},
      {t:1145,sky:0xd38c86,sun:1.28,ambient:1.13,warm:0xffa36b,glow:.74},
      {t:1230,sky:0x566382,sun:.42,ambient:1.04,warm:0x9eb7ef,glow:1.20},
      {t:1320,sky:0x344461,sun:.25,ambient:.94,warm:0x9fb9ef,glow:1.36},
      {t:1440,sky:0x344461,sun:.25,ambient:.94,warm:0x9fb9ef,glow:1.36},
    ];

export class World {
  private residentialPreview=false;
  get canPreviewResidential(){return this.residentialPreview;}
  setResidentialPreview(on:boolean){
    if(this.residentialPreview===on)return;
    this.residentialPreview=on;
    if(this.place!=='district'||!this.district)return;
    this.remoteMeshes=this.remoteMeshes.filter(mesh=>!String(mesh.userData.station).startsWith('residential-gate-'));
    for(const lot of RESIDENTIAL_LOTS){
      const id=residentialGate(lot.contact),entry=this.district.entries.get(id);
      if(entry)this.trackStation(this.remoteMeshes,id,entry);
    }
  }

  scene = new THREE.Scene();
  private readonly homeScene = this.scene;
  private readonly fieldsStarted=diagnostics.start();
  private sideWalls!:ReturnType<typeof buildHomeSideWalls>;
  private readonly seaActivities=new SeaActivities();
  seaVolleyScore(role:CharacterId){return this.seaActivities.frames[role]?.frame.volley?.score;}
  seaControl(role:CharacterId,controls:import('../shared/seaControls').SeaControl[]){this.seaActivities.control(role,controls);}
  private seaFocus:CharacterId|null=null;
  private seaPetModes:Partial<Record<PetId,string>>={};
  private seaPetGoals:Partial<Record<PetId,Point>>={};
  private seaPetRetry:Partial<Record<PetId,number>>={};
  private seaPetCue:Partial<Record<PetId,string>>={};
  private readonly neighbors = new NeighborPeople();
  private district: ReturnType<typeof createHomeDistrict>|null=null;
  private neighborMinute = 0;
  // Active companion paths and their town contact share one server-time anchor.
  private companionClock?:{minute:number;last:number};
  private entryLeaf?: THREE.Group;
  private readonly extensions = homeExtensions();
  private readonly subjectMeshes: THREE.Object3D[] = [];
  private readonly homeViewOccluders: THREE.Object3D[];
  private readonly stationMeshes: THREE.Object3D[] = [];
  private readonly bags = { vlad: carryingBag(), alina: carryingBag() };
  private bathingRole:CharacterId|undefined;
  private bathWashing=false;
  private guestBathWashing=false;
  private readonly preparations = new Map<CharacterId, { remaining: number; next: () => void }>();
  private served: THREE.Group | null = null;
  private readonly extraServed:THREE.Group[]=[];
  private readonly tableSettings144=buildHomeTableSettings144();
  private readonly meals = new Map<CharacterId, THREE.Group>();
  private readonly vector = new THREE.Vector3();
  private remote: ReturnType<typeof createLocation> | null = null;
  private externalObstacles: FloorRect[] = [];
  private remoteMeshes: THREE.Object3D[] = [];
  private readonly openDoors = new Map<CharacterId, string>();
  private household: GameState | null = null;
  private bathModels=new Map<BathFixture,{holder:THREE.Group;stock:THREE.Group;replacement?:THREE.Group;sku?:string}>();
  private syncBathModels(){
    const preview=this.renovationPreview,product=coveringById(preview?.sku),state=this.household?.world.renovation;
    for(const [id,b] of this.bathModels){
      const sku=product?.fixture===id?product.id:state?.fixtures?.[id];
      if(b.sku===sku)continue;
      if(b.replacement){
        const old=new Set<THREE.Object3D>();b.replacement.traverse(o=>old.add(o));
        for(let i=this.interactiveMeshes.length-1;i>=0;i--)if(old.has(this.interactiveMeshes[i]))this.interactiveMeshes.splice(i,1);
        b.replacement.removeFromParent();disposeFurnitureModel(b.replacement);disposeBathMaterials(b.replacement);b.replacement=undefined;
      }
      b.sku=sku;b.stock.visible=!sku;
      if(sku){const model=buildBathFixture(id,sku);batchBathFixture(model);polishFurniture(model,false);
        model.traverse(o=>{if(o instanceof THREE.Mesh){o.userData.interactable=id;this.interactiveMeshes.push(o);}});
        b.holder.add(model);b.replacement=model;
      }
    }
    if(this.cameraQA)this.canvas.dataset.sanitaryModels=JSON.stringify(Object.fromEntries([...this.bathModels].map(([id,b])=>[id,b.sku??null])));
  }
  private renovationPortable?:THREE.Group;
  private renovationCeilings?:ReturnType<typeof buildRoomCeilings>;
  private syncRenovationLights(){this.renovationCeilings?.apply(this.household?.world.renovation,this.renovationPreview,this.lampNight);this.cottageLamps?.setReplaced(id=>!!this.renovationCeilings?.has(id));}
  private renovationArt?:ReturnType<typeof collectRenovation>;
  private renovationPreview?:RenovationPreview;
  private renovationCamera?:{eye:THREE.Vector3;target:THREE.Vector3;min:number};
  previewRenovation(preview?:RenovationPreview){
    if(preview&&this.place!=='home')return;
    const old=this.renovationPreview;this.renovationPreview=preview;
    if(this.renovationPortable){this.renovationPortable.removeFromParent();disposeFurnitureModel(this.renovationPortable);this.renovationPortable=undefined;}
    if(preview?.spot){const m=buildFurnishingModel(preview.sku,'oak');m.position.set(preview.spot.x,preview.spot.y,preview.spot.z);m.traverse(o=>{if(o instanceof THREE.Mesh)o.raycast=()=>{};});this.homeScene.add(m);this.renovationPortable=m;}
    if(preview&&(old?.room!==preview.room||old?.sku!==preview.sku||old?.spot!==preview.spot)){this.setFollowPlayer(false);this.inspected=null;const r=roomById(preview.room)!;this.renovationCamera??={eye:this.camera.position.clone(),target:this.controls.target.clone(),min:this.controls.minDistance};this.controls.minDistance=3.4;const x=(r.x1+r.x2)/2,z=(r.z1+r.z2)/2,span=Math.max(r.x2-r.x1,r.z2-r.z1);if(preview.spot){const p=preview.spot;this.controls.target.set(p.x,p.y+.6,p.z);this.camera.position.set(p.x+2.1,p.y+3.1,p.z+3.6);}else if(coveringById(preview.sku)?.fixture){const id=coveringById(preview.sku)!.fixture!;const p=BATH_FIXTURES[id].center;this.controls.target.set(p.x,id==='shower'?1.0:.65,p.z);this.camera.position.set(p.x+(id==='basin'?2.45:id==='toilet'||id==='wcBasin'?2.4:-2.6),3.8,p.z+3.1);}else if(coveringById(preview.sku)?.kind==='ceiling'){const [cx,cz]=ceilingAnchors[preview.room];this.controls.target.set(cx,2.76,cz);this.camera.position.set(cx+1.8,2.93,cz+3.4);}else{this.controls.target.set(x,.5,z);this.camera.position.set(x+span*.43,span*1.57,z+span*.98);}this.camera.lookAt(this.controls.target);this.controls.update();}
    if(!preview&&this.renovationCamera){if(this.place==='home'){this.controls.minDistance=this.renovationCamera.min;this.camera.position.copy(this.renovationCamera.eye);this.controls.target.copy(this.renovationCamera.target);this.controls.update();}this.renovationCamera=undefined;}
    this.renovationArt?.apply(this.household?.world.renovation,preview);this.syncRenovationLights();this.syncBathModels();
    if(this.cameraQA)this.canvas.dataset.renovationPreview=JSON.stringify(preview??null);
  }
  private roadScene?:CarRideScene;
  private carRide?:CarRide;
  setCarRide(ride?:CarRide):void{this.carRide=ride;}
  private nearbyChat:{from:CharacterId;until:number;started:number}|null=null;
  nearbyConversation(from:CharacterId,remainingMs:number):void{
    this.nearbyChat=remainingMs>0?{from,started:this.visualSeconds,until:this.visualSeconds+remainingMs/1000}:null;
    if(this.cameraQA)this.canvas.dataset.nearbyConversationQA=JSON.stringify(this.nearbyChat);
  }
  private readonly sleepingOffline = new Set<CharacterId>();
  private familyCar!: THREE.Group;
  private readonly privateParking=new PrivateParking132();
  private readonly streetLife=new StreetLife132();
  private updateStreetParking(state:GameState){
    const data=this.place==="district"?this.district?.root.userData:this.remote?.root.userData;
    this.privateParking.update(this.scene,this.place,state,data?.privateBays as PrivateBays|undefined,Date.now(),data?.districtBays);
    const lane=data?.streetLane as StreetLane|undefined,walk=data?.streetWalk as StreetWalk|undefined;
    this.streetLife.update(this.scene,lane&&this.place==="district"?{...lane,z:lane.z+DISTRICT_OFFSET_Z}:lane,walk&&this.place==="district"?{...walk,z:walk.z+DISTRICT_OFFSET_Z}:walk,this.visualSeconds,state.clock.minute);
  }
  private miniCar!: THREE.Group;
  private readonly rememberedBeds=new Map<CharacterId,SleepBedId>();
  private readonly homeLeisure = new Set<CharacterId>();
  private readonly petRoutines = new Map<PetId, string>();
  private localRole: CharacterId = 'vlad';
  private cart: THREE.Group | null = null;
  private cartSize = 0;
  private marketBasketModel?:ReturnType<typeof marketBasket>;
  private marketItem?:THREE.Group;
  private marketItemKind?:MarketGoodsKind;
  private marketPayProps?:ReturnType<typeof marketPaymentProps>;
  private marketTrolleyModel?:ReturnType<typeof marketTrolley>;
  private marketTrolleyMode=false; private marketBasketSelected=false;
  private marketCarrierPickup?:{role:CharacterId;carrier:'basket'|'trolley';start:number;from:THREE.Vector3;station:Station};
  private readonly marketCarrierRest=new THREE.Vector3();
  private marketPartnerBasket?:ReturnType<typeof marketBasket>;
  private marketPartnerTrolley?:ReturnType<typeof marketTrolley>;
  private updateMarketPartner(){
    const role=this.localRole==='vlad'?'alina':'vlad',actor=this.actors[role];
    const carrier=this.place==='market'&&actor.root.visible&&this.household?.world.places[role]==='market'?this.household.world.marketCarriers?.[role]:undefined;
    if(carrier==='basket'&&!this.marketPartnerBasket){this.marketPartnerBasket=marketBasket();this.scene.add(this.marketPartnerBasket.root);}
    if(carrier==='trolley'&&!this.marketPartnerTrolley){this.marketPartnerTrolley=marketTrolley();this.scene.add(this.marketPartnerTrolley.root);}
    const basket=this.marketPartnerBasket?.root,trolley=this.marketPartnerTrolley;
    if(basket){basket.visible=carrier==='basket';if(basket.visible){actor.snowPalm(0,basket.position);basket.rotation.set(0,actor.root.rotation.y+Math.PI/2,0);}}
    if(trolley){
      const pos=carrier==='trolley'?marketTrolleyPosition(actor.root.position,actor.root.rotation.y,actor.isWalking(),this.currentObstacles(),floorFor('market'),[this.actors[this.localRole].root.position]):null;
      trolley.root.visible=!!pos;
      if(pos){
        const moved=Math.hypot(pos.x-trolley.root.position.x,pos.z-trolley.root.position.z);
        trolley.root.position.set(pos.x,0,pos.z);
        trolley.root.rotation.y=pos.pushing?actor.root.rotation.y:Math.atan2(pos.x-actor.root.position.x,pos.z-actor.root.position.z);
        for(const wheel of trolley.wheels)wheel.rotation.x+=Math.min(.15,moved)/.072;
        if(pos.pushing)for(const [hand,x] of [[0,-.17],[1,.17]] as const){trolley.root.localToWorld(this.marketTrolleyGrip.set(x,.96,-.33));actor.snowLinkHand(hand,this.marketTrolleyGrip);}
      }
    }
  }
  private marketStandAvailability(){
    if(this.place!=='market')return;
    const other=this.localRole==='vlad'?'alina':'vlad';
    const partner=this.household?.world.places[other]==='market'?this.household.world.marketCarriers?.[other]:undefined;
    const baskets=Number(this.marketBasketSelected)+Number(partner==='basket');
    const trolleys=Number(this.marketTrolleyMode)+Number(partner==='trolley');
    const bs=this.remote?.stations.get('market-baskets'),ts=this.remote?.stations.get('market-trolleys');
    for(let i=0;i<3;i++){const b=bs?.getObjectByName('Entrance basket '+i);if(b)b.visible=i<3-baskets;}
    for(let i=0;i<2;i++){const t=ts?.getObjectByName('Entrance trolley '+i);if(t)t.visible=i>=trolleys;}
  }
  beginMarketCarrierPickup(station:Station){
    if(this.place!=='market'||station.action.kind!=='market-carrier')return;
    const actor=this.actors[this.localRole];
    if(!actor.root.visible||actor.isWalking())return;
    this.clearMarketCue();
    const carrier=station.action.carrier;
    this.marketCarrierPickup={role:this.localRole,carrier,start:this.visualSeconds,
      from:new THREE.Vector3(station.center.x+(carrier==='trolley'?-.23:0),carrier==='basket'?.55:0,station.center.z),station};
    actor.faceTowards(this.marketTarget.set(station.center.x,0,station.center.z));
    this.marketStandAvailability();
  }
  private marketGoods:MarketGoodsKind[]=[];
  private marketTrolleyGrip=new THREE.Vector3();
  private impulseCue?:{role:CharacterId;start:number;station:Station};
  private marketCue?:{role:CharacterId;start:number;station:Station;kind:'pick'|'pay'};
  private readonly marketGrip=new THREE.Vector3();
  private readonly marketTarget=new THREE.Vector3();
  private dogTravel = 0;
  private parkDogUntil=0;
  private agilityOwner?:CharacterId;
  private agilityAction?:import('../shared/dogAgility').DogAgilityAction;
  private agilityWaiting?:{entry:Point;releaseAt:number};
  private agilityGatedRole?:CharacterId;
  private agilityResidentArrived=false;
  private agilityCueOwner?:CharacterId;
  private agilityQAExit?:import('../shared/dogAgility').DogAgilityAction;
  releaseAgility(role:CharacterId){this.agilityCueOwner=role;}
  private snowClothes:THREE.SkinnedMesh[][]=[];
  private snowSessions=new Map<CharacterId,{action:SnowAction;social?:string;paired:boolean;arrived:boolean;started?:true;clock?:ActiveVisualClock;seconds:number;tubeRun?:import('../shared/snowValley').SnowTubeRun;consoleMatch?:import('../shared/consoleCatalog').ConsoleMatch}>();
  private snowSportFrames:Parameters<NonNullable<NonNullable<ReturnType<typeof createLocation>['snowArt']>['update']>>[2]={};
  private snowSportPosition={vlad:new THREE.Vector3(),alina:new THREE.Vector3()};
  private snowPetModes:Partial<Record<PetId,string>>={};
  private snowPetGoals:Partial<Record<PetId,Point>>={};
  private snowPetRetry:Partial<Record<PetId,number>>={};
  private resortPetModes:Partial<Record<PetId,string>>={};
  private resortPetGoals:Partial<Record<PetId,Point>>={};
  private resortPetRetry:Partial<Record<PetId,number>>={};
  private resortPetCue:Partial<Record<PetId,string>>={};
  private snowPetCue:Partial<Record<PetId,string>>={};
  private lakeDogMode="";
  private parkDogToiletStamp=0;
  private dogTrail: Point[] = [];
  private lastDogPoint: Point | null = null;
  place: PlaceId = 'home';
  private rentalRoofHidden=false;
  toggleRentalRoof(){
    if(!['sea-breeze','snow-valley','lake','resort'].includes(this.place))return;
    this.rentalRoofHidden=!this.rentalRoofHidden;
    if(this.place==='resort'){const outline=this.remote?.root.getObjectByName('rental-roof-outline');if(outline)outline.visible=!this.rentalRoofHidden;}
    this.syncRentalRoofButton();
  }
  private syncRentalRoofButton(){
    const button=document.querySelector<HTMLButtonElement>('#rental-roof');
    if(!button)return;
    button.hidden=!['sea-breeze','snow-valley','lake','resort'].includes(this.place);
    button.setAttribute('aria-pressed',String(this.rentalRoofHidden));
    button.title=this.rentalRoofHidden?'Вернуть автоматическое отображение крыши':'Скрыть крышу вручную';button.setAttribute('aria-label',button.title);
  }
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly actors: Record<CharacterId, Actor>;
  readonly pets: Record<PetId, PetActor>;
  private readonly raycaster = new THREE.Raycaster();
  private staticHomeBatches?:StaticHomeBatches;
  private lastStaticBatchCalls=-1;
  private readonly staticBatchRoots:THREE.Object3D[]=[];
  private readonly staticBatchesOff=new URLSearchParams(location.search).get('staticHomeBatches')==='off';
  private coffeeModels?:THREE.Group;
  private workCoffeeCup?:THREE.Group;
  private kitchenCurtains?:THREE.Group;
  private readonly interactiveMeshes: THREE.Object3D[] = [];
  private readonly itemPoints = new Map<string, THREE.Vector3>();
  private readonly obstacles = placeObstacles('home');
  private petGeometry = petNavigationGeometry(this.obstacles, HOME_FLOOR);
  private furnishedGeometryKey = '';
  private furnishingModels=new Map<number,THREE.Group>();
  private frameFurniture:[number,THREE.Group][]=[];
  private readonly stableParts=new StableModelParts();
  private readonly framePartPosition=new THREE.Vector3();
  private readonly frameShuttleDirection=new THREE.Vector3();
  private readonly frameDown=new THREE.Vector3(0,-1,0);
  private staticFixtureModels=new Map<StaticFurnitureId,THREE.Group>();
  private furnishingVisualKey='';
  private furnishingGhost:THREE.Group|null=null;
  private buildPan=false;
  private buildBrowsing=false;
  private buildGrid?:THREE.GridHelper;
  private buildSource?:number;
  private buildCamera?:{position:THREE.Vector3;target:THREE.Vector3;min:number;max:number;polar:number;rotate:boolean;distance:number};
  private speakerGhost=false;
  private speakerSurfaceGuides:THREE.Group|null=null;
  private furnishingPlaceCallback:((x:number,z:number,precise?:boolean)=>{x:number;z:number;y?:number;rotation?:Rotation}|null)|null=null;
  private furnishingFootprint:THREE.Mesh|null=null;
  private furnishingOutline:THREE.LineSegments|null=null;
  private furnishingGhostMaterials:THREE.MeshStandardMaterial[]=[];
  private lastFurnitureHover=0;
  private furnishingItemCallback:((id:number)=>void)|null=null;
  private furnishingParcels=new THREE.Group();
  private lastFrame = performance.now();
  private paused = false;
  private visualSeconds = 0;
  private homeSwingAngle144=0;
  private homeSwingAmplitude144=0;
  private vetTable?:VetTableSession;
  private yardSnow=0;
  private vacuumStamp=0;
  private quality: 'standard'|'high'|'low' = 'standard';
  private readonly graphics = graphicsProfile(navigator.userAgent, window.location.search);
  private readonly horizon = new LandscapeHorizon();
  private readonly weather = new WeatherArt(window.location.search,
    window.matchMedia('(prefers-reduced-motion: reduce)').matches, this.graphics.safe);
  private graphicsLost = false;
  private graphicsChecked = false;
  private graphicsStartedAt = performance.now();
  private readonly adaptiveGraphics = new AdaptiveGraphics();

  private readonly ownedLampGlow=new THREE.PointLight(0xffc98d,0,5.2,2);
  private lampNight=0;
  private lampStamp=-1;
  private readonly roomGlow = new THREE.PointLight(0xffd5a5, 0, 14, 2);
  private cottageLamps?:ReturnType<typeof buildCottageLights>;
  private socialSequence = 0;
  private badmintonStarted:number|null=null;
  private tennisStarted:number|null=null;
  private readonly pairStages = new Map<CharacterId,{ arrived:boolean; active:boolean; playing:boolean; action:string; giftClock?:ActiveVisualClock }>();
  private readonly dustArt = new DustArt(this.homeScene);
  private readonly cleaner = new CleanerNPC(this.homeScene);
  private readonly homeEffects = new HomeEffects(this.homeScene);
  private readonly kitchenEffects = buildCookingStation(this.homeScene);
  private kitchenCooking = false;
  private cookingClock = 0;
  private grillClock = 0;
  private activeGrillRecipe: RecipeId | undefined;
  private computerScreens!:HomeComputerScreens;
  private readonly homeTasks = new Map<CharacterId, HomePresentation>();
  private readonly homeArrived=new Set<CharacterId>();
  private readonly gatedWalks=new Map<CharacterId,WalkStall>();
  private gardenArt?:ReturnType<typeof buildGardenArt>;
  private readonly fitnessCoachTargets=new Map<CharacterId,string>();
  private readonly pendingConsumables=new Map<CharacterId,{arrived:boolean;active:boolean;start:()=>void}>();
  hasHomeArrival(role:CharacterId):boolean{return this.homeArrived.has(role);}
  snowWaitingForDog(role:CharacterId):boolean{
    const session=this.snowSessions.get(role);
    return !!session?.arrived&&snowNeedsDog(session.action)&&!this.homeArrived.has(role);
  }
  dogTrainingArrival(role:CharacterId){
    const r=this.household?.pets.verdell.routine,t=r?.training,g=r?.goal,dog=this.pets.verdell,owner=this.actors[role];
    if(this.place!=='home'||!r||!t?.awaitingArrival||t.role!==role||!g||!owner.root.visible||owner.isWalking()||!dog.trainingArrivalReady(g)||Math.hypot(owner.root.position.x-g.x,owner.root.position.z-g.z)>1.95)return undefined;
    return {startedAt:r.startedAt,command:t.command,point:{x:dog.root.position.x,z:dog.root.position.z}};
  }
  private readonly mediaFoodArrived = new Set<CharacterId>();
  private readonly mediaFoodStarted = new Map<CharacterId,number>();
  private readonly hobbyWorks=new Map<CharacterId,{id:number;action:string;start:number}>();
  private readonly poolMotions=new Map<CharacterId,{mode:'poolFloat'|'poolSwim';started:number;wet:boolean}>();
  private readonly dishTasks = new Set<CharacterId>();
  private readonly dirtyVisuals: Record<DishStation, THREE.Mesh[]> = { table: [], yardTable: [] };
  private readonly taskSequence = { vlad: 0, alina: 0 };
  private inspected: CharacterId | PetId | null = null;
  private petInspectionArrival?:{id:PetId;x:number;z:number;routine:string|null;walking:boolean};
  private manualPetInspection=false;
  private nextOutdoorDogCue=0;
  private nextLakeDogRetry=0;
  private activityFocused = false;
  private careReframe:CharacterId|null=null;
  private heldReframe:CharacterId|null=null;
  private readonly careElapsed=new Map<CharacterId,number>();
  private readonly sanitaryPhase=new Map<CharacterId,{elapsed:number;last:number}>();
  private readonly sanitaryArrivals=new Map<CharacterId,{home:HomePresentation;goal:THREE.Vector3;arrive:()=>void;activeAt?:number}>();
  private yard!: ReturnType<typeof buildYard>;
  private readonly festiveTree=buildHolidayTree();
  private readonly festiveGarlands=buildHolidayGarlands();
  private festiveKey='';
  private grillCooking = false;
  private readonly otherBody = new THREE.Vector3();
  private readonly chatBody = new THREE.Vector3();
  private readonly chatPartnerBody = new THREE.Vector3();
  private readonly feederVisual:Partial<Record<PetId,{reserve:number;servings:number;id?:number;started?:number}>>={};
  private readonly starterBowls:Partial<Record<PetId,THREE.Group>>={};
  private readonly bowlHits:Partial<Record<PetId,THREE.Mesh>>={};
  private readonly bowlFood: Record<PetId, THREE.Mesh[]> = { verdell: [], simba: [] };
  private nextDoorwayYield=0;
  private readonly collisionFlow = { vlad: residentTraffic(), alina: residentTraffic() };
  private movementDt = 1 / 60;
  private readonly steering = {
    vlad: (from: Point, target: Point) => this.steerPast('vlad','alina', from, target),
    alina: (from: Point, target: Point) => this.steerPast('alina','vlad', from, target),
  };
  private followSubject: THREE.Object3D | null = null;
  private followingPlayer = false;
  private followingPair = false;
  private manualCameraHeight = false;
  private readonly cameraQA = new URLSearchParams(location.search).get('cameraQA')==='1';
  private readonly staticBaselineQA=this.cameraQA&&new URLSearchParams(location.search).get('staticBaselineQA')==='1';
  private readonly perfQA = new URLSearchParams(location.search).get('perfQA')==='1';
  private readonly overviewOff=new URLSearchParams(location.search).get('residentOverview')==='off';
  private lastPerfReport=0;
  private lastHomeLightReport=-Infinity;
  private lastHomeLightPhase:ReturnType<typeof dayPhase>|null=null;
  private lastHomeLightQuality='';
  private gpuFrameProbe?:GpuFrameProbe;
  private residentOverview?:Record<CharacterId,ResidentOverview>;
  private overviewStarted=false;
  private lastSceneSwitchMs=0;
  private sceneSwitches=0;
  private readonly manualPairAnchor = new THREE.Vector3();
  private readonly pairCameraTarget = new THREE.Vector3();
  private readonly pairCameraEye = new THREE.Vector3();
  private readonly pairCameraVlad = new THREE.Vector3();
  private readonly pairCameraAlina = new THREE.Vector3();
  private readonly pairCameraDirection = new THREE.Vector3(.46,.76,1).normalize();
  private snowFocusRole:CharacterId|null=null;
  private readonly snowFocusDirection=new THREE.Vector3();
  private readonly followPoint = new THREE.Vector3();
  private readonly followDelta = new THREE.Vector3();
  private cameraMove: Frame | null = null;
  private neighborhoodView=false;
  private districtWide=false;
  private districtFocus: Point | null=null;
  private neighborBodies:TrafficBody[]=[];
  private readonly savedCameras=new Map<PlaceId,Frame & {manualHeight:boolean}>();
  private readonly tapLayer=document.createElement('div');
  private defaultFrame: Frame | null = null;
  private viewport: { width: number; height: number; pixelRatio: number; compact: boolean; band: ViewBand } | null = null;
  private readonly compactPortrait = window.matchMedia(compactPortraitQuery);
  private bufferSize:BufferSize|null=null;
  private readonly sun = new THREE.DirectionalLight(0xffe5ce, 2.48);
  private readonly ambient = new THREE.HemisphereLight(0xeef2fb, 0xc6b39e, 1.87);
  private lastDayPhase: ReturnType<typeof dayPhase> | null = null;

  constructor(private readonly canvas: HTMLCanvasElement,
    private readonly onPick: (id: ItemId | CharacterId | PetId | BowlPick) => void,
    private readonly viewBand: (inspection: boolean) => ViewBand = () => ({ top: 0.16, bottom: 0.86 }),
    characters: Partial<Record<CharacterId, CharacterModel>> = {},
    private readonly onRenderedFrame?: (nowMs: number, drawCalls: number, triangles: number, scope: string) => void,
    private readonly navigation?: { station(id: string): void; ground(x: number, z: number): void;
      dismissTap?: () => boolean; pondTap?: () => void; toyTap?: (x:number,z:number)=>boolean; toyDragActive?:()=>boolean;
      townContact?: (id:import('../shared/closeContacts125').CloseContactId)=>void;
      onActivityFocus?: (focused: boolean) => void }, simbaRig?: SimbaRig) {
    this.scene.background = new THREE.Color(0xc0c7ad);
    this.scene.fog = new THREE.Fog(0xc0c7ad, 125, 171);

    diagnostics.duration('worldFields',this.fieldsStarted,0);
    this.tapLayer.className='world-tap-feedback';
    this.tapLayer.setAttribute('aria-hidden','true');
    this.canvas.parentElement?.append(this.tapLayer);
    // Use adaptive graphics on Android Chrome and the installed WebView.
    // Emergency mode remains available after actual GPU/context failures.
    this.quality = this.graphics.safe ? 'low' : this.graphics.full ? 'high' : 'standard';
    const rendererStarted=diagnostics.start();
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas,
        antialias: this.graphics.antialias,
        powerPreference: this.graphics.powerPreference,
        stencil: false,
      });
    } catch (error) {
      showGraphicsProblem(canvas, 'Браузер не смог создать WebGL-контекст.');
      throw error;
    }
    canvas.addEventListener('webglcontextlost', event => {
      diagnostics.event('contextLost');this.gpuFrameProbe?.reset();
      event.preventDefault(); // permit the browser to restore the context
      this.graphicsLost = true;
      showGraphicsProblem(canvas, 'Графический контекст был потерян.');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      diagnostics.event('contextRestored');
      this.graphicsLost = false;
      this.graphicsChecked = false;
      this.graphicsStartedAt = performance.now();
      clearGraphicsProblem(canvas);
      this.bufferSize=null;this.viewport=null;
      this.refreshViewport();
    });
    diagnostics.duration('rendererInit',rendererStarted,0);
    attachRenderStallProbe(this.renderer.getContext(),diagnostics);
    if(diagnostics.enabled)diagnostics.event('lightingMode',['baseline','stable','guarded','range','economy'].indexOf(this.lightingExperiment)+1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = false; // no shadow-map render passes

    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 180);
    this.camera.position.copy(homePosition);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 1.0, 1.8);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = TOUCH_CAMERA_DAMPING;
    this.controls.touches.ONE = THREE.TOUCH.PAN;
    // Pinch zoom + two-finger pan. Rotation comes only from the explicit
    // twist handler below, so a slightly uneven pinch cannot rotate twice.
    this.controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
    this.controls.enablePan = true;
    // 0.18: allow pinch/pan to inspect neighbors and their wider gardens.
    this.controls.maxTargetRadius = 23;
    this.controls.minDistance = 10;
    this.controls.maxDistance = this.place === 'district' ? (this.districtWide ? 132 : 96) : this.place===SEA_PLACE?165:this.place==='home'||this.place==='resort'||this.place==='snow-valley'?120:(this.place==='fitness'||this.place==='venue'||this.place==='lake')?88:51;
    this.controls.minPolarAngle = 0.24;
    this.controls.maxPolarAngle = 1.25;
    this.updatePanFeel();
    this.controls.update();

    const homeStarted=diagnostics.start();
    this.createLights();
    this.createHome();
    diagnostics.duration('homeBuild',homeStarted,0);
    this.homeViewOccluders = this.scene.children.filter(object => !(object instanceof THREE.Light));
    // District geometry is created only on the first actual trip outside.
    // No district meshes or animated neighborhood rigs belong to homeScene.
    this.homeScene.add(this.neighbors.group);
    this.weather.enter(this.scene,this.place);
    this.horizon.enter(this.scene,this.place);
    // Grill portions are tappable just like the plates on the indoor table.
    // Invisible dishes are ignored by pick(), preventing ghost actions.
    for(const dish of [this.yard.platter,...this.yard.servings.values()])dish.traverse(part=>{
      if(part instanceof THREE.Mesh){
        part.userData.interactable='yardTable';
        this.interactiveMeshes.push(part);
      }
    });
    this.createDirtyDishes();
    const actorStarted=diagnostics.start();
    const vlad = spawn('home', 'vlad'), alina = spawn('home', 'alina');
    this.actors = { vlad: new Actor('vlad', [vlad.x, vlad.z], characters.vlad), alina: new Actor('alina', [alina.x, alina.z], characters.alina) };
    this.pets = { verdell: new PetActor('verdell'), simba: new PetActor('simba',simbaRig) };
    diagnostics.duration('actorBuild',actorStarted,0);
    this.homeScene.add(this.pets.verdell.homeToys,this.pets.simba.homeToys);
    for (const subject of [...Object.values(this.actors), ...Object.values(this.pets)]) {
      const visual = subject.root.children[0];
      this.scene.add(subject.root);
      visual.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.userData.interactable = subject.id;
        this.subjectMeshes.push(part);
      });
      const held=visual.getObjectByName('Held phone');
      if(held)watchElectronicsModels(held,model=>model.traverse(part=>{
        if(part instanceof THREE.Mesh){part.userData.interactable=subject.id;this.subjectMeshes.push(part);}
      }));
    }
    for (const id of ['vlad', 'alina'] as const) {
      this.bags[id].visible = false;
      this.scene.add(this.bags[id]);
      const plate = new THREE.Group();
      const dish = ceramicPlate();dish.name='Serving ceramic';
      const food = new THREE.Group();
      food.name = 'Indoor serving';
      food.position.y = .035;
      selectIndoorDish(food,undefined);
      const grilled = grilledFood();
      grilled.position.y = .016;
      grilled.visible = false;
      const tray=new THREE.Group();tray.name='Breakfast tray';tray.visible=false;const wood=new THREE.MeshStandardMaterial({color:0xb68b5b,roughness:.72}),edge=new THREE.MeshStandardMaterial({color:0x725336,roughness:.72});
      const part=(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);tray.add(mesh);};
      part(0,-.035,0,.62,.045,.44,wood);for(const x of [-.30,.30]){part(x,-.002,0,.025,.035,.44,edge);for(const z of [-.15,.15])part(x,-.115,z,.035,.14,.035,edge);}for(const z of [-.21,.21])part(0,-.002,z,.60,.035,.025,edge);
      plate.add(dish, food, grilled,tray);
      plate.visible = false;
      this.scene.add(plate);
      this.meals.set(id, plate);
    }
    const serving = this.meals.get('vlad')!.clone();
    serving.position.set(HOME_PLACEMENTS.table.x, DINING_TOP + .014, HOME_PLACEMENTS.table.z - .28);
    serving.visible = false;
    serving.traverse(object=>{
      if(object instanceof THREE.Mesh){
        object.userData.interactable='table';
        this.interactiveMeshes.push(object);
      }
    });
    this.homeScene.add(serving);
    this.served = serving;
    this.homeScene.add(this.tableSettings144.root);
    for(let i=0;i<2;i++){
      const extra=serving.clone();extra.visible=false;this.homeScene.add(extra);this.extraServed.push(extra);
      extra.traverse(object=>{if(object instanceof THREE.Mesh){object.userData.interactable='table';this.interactiveMeshes.push(object);}});
    }
    this.setActive('vlad');

    this.bindCanvasInput();
    window.addEventListener('resize', () => this.refreshViewport());
    this.compactPortrait.addEventListener('change', () => this.refreshViewport());
    this.refreshViewport();
    this.animate();
  }

  /** Consistent ground travel per drag pixel regardless of zoom or scene edge. */
  private updatePanFeel():void {
    this.controls.panSpeed=steadyPanSpeed(this.camera.position.distanceTo(this.controls.target));
  }

  private bindCanvasInput(): void {
    const gate = new CanvasGestureGate();
    let lastCameraDiagnostic=-Infinity;
    const contact = (event: PointerEvent): PointerContact => ({
      id: event.pointerId, x: event.clientX, y: event.clientY,
      type: event.pointerType === 'touch' ? 'touch' :
        event.pointerType === 'pen' ? 'pen' : 'mouse',
      primary: event.isPrimary, button: event.button, time: event.timeStamp,
    });

    let toyPointer:number|null=null,buildPointer:number|null=null;
    const toyPoint=(e:PointerEvent)=>{const b=this.canvas.getBoundingClientRect();this.raycaster.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1),this.camera);const p=this.raycaster.ray.intersectPlane(new THREE.Plane(THREE.Object3D.DEFAULT_UP,0),this.vector);if(p)this.navigation?.toyTap?.(p.x,p.z);};
    const releaseToy=(id:number)=>{if(toyPointer!==id)return false;toyPointer=null;if(this.canvas.hasPointerCapture(id))this.canvas.releasePointerCapture(id);return true;};
    this.canvas.addEventListener('pointerdown', event => {
      this.manualPetInspection=true;
      this.heldReframe=null;
      if(this.place==='home'&&this.furnishingGhost&&!this.buildPan){if(event.isPrimary&&event.button===0){buildPointer=event.pointerId;this.canvas.setPointerCapture(event.pointerId);this.previewFurnitureAt(event.clientX,event.clientY);}event.stopImmediatePropagation();event.preventDefault();return;}
      if(this.place==='home'&&!this.furnishingGhost&&!this.buildBrowsing&&this.navigation?.toyDragActive?.()&&event.isPrimary&&event.button===0){toyPointer=event.pointerId;this.canvas.setPointerCapture(event.pointerId);toyPoint(event);event.stopImmediatePropagation();event.preventDefault();return;}
      const touch = event.pointerType === 'touch';
      gate.down(contact(event));
      if (event.isPrimary) {
        this.controls.enablePan = touch || this.place==='home' || this.place==='district' || this.place==='park'||this.place==='lake'||this.place==='resort';
        this.controls.dampingFactor = TOUCH_CAMERA_DAMPING;
        this.updatePanFeel();
      }
    }, { capture: true });

    // IMPORTANT: capture before OrbitControls' document-level move handler.
    // stopPropagation on a bubble listener was too late: small finger tremors
    // already panned the camera while the touch still counted as a tap.
    this.canvas.addEventListener('pointermove', event => {
      if(this.furnishingGhost&&!this.buildPan){if(buildPointer===event.pointerId&&performance.now()-this.lastFurnitureHover>90){this.lastFurnitureHover=performance.now();this.previewFurnitureAt(event.clientX,event.clientY);}event.stopImmediatePropagation();event.preventDefault();return;}
      if(toyPointer===event.pointerId){if(this.navigation?.toyDragActive?.())toyPoint(event);event.stopImmediatePropagation();event.preventDefault();return;}
      const motion = gate.move(contact(event));
      if (motion.holdTap) {
        event.stopPropagation();
        return;
      }
      if ((this.followingPlayer || this.followingPair || this.activityFocused) &&
          (event.buttons || event.pointerType === 'touch')) this.setFollowPlayer(false);
      if(diagnostics.enabled&&(event.buttons||event.pointerType==='touch')&&performance.now()-lastCameraDiagnostic>500){lastCameraDiagnostic=performance.now();diagnostics.event('camera');}
      if (motion.twistRadians)
        this.controls.rotateLeft(-motion.twistRadians);
      if (event.pointerType === 'mouse' && this.furnishingGhost && !this.buildPan &&
          performance.now() - this.lastFurnitureHover > 125) {
        this.lastFurnitureHover = performance.now();
        this.previewFurnitureAt(event.clientX, event.clientY);
      }
    }, { capture: true });

    this.canvas.addEventListener('pointerup', event => {
      if(buildPointer===event.pointerId){buildPointer=null;if(this.furnishingGhost&&!this.buildPan)this.previewFurnitureAt(event.clientX,event.clientY);if(this.canvas.hasPointerCapture(event.pointerId))this.canvas.releasePointerCapture(event.pointerId);event.stopImmediatePropagation();event.preventDefault();return;}
      if(toyPointer===event.pointerId){if(this.navigation?.toyDragActive?.())toyPoint(event);releaseToy(event.pointerId);event.stopImmediatePropagation();event.preventDefault();return;}
      const picked = gate.up(contact(event),this.buildBrowsing?Infinity:undefined);
      if (picked) {
        // Let OrbitControls finish releasing capture before opening an item
        // menu or sending a walking command. No visible tap delay.
        const { clientX, clientY } = event;
        const touch=event.pointerType==='touch';
        queueMicrotask(() => {const started=diagnostics.start();try{this.pick(clientX, clientY, touch);}finally{diagnostics.duration('pick',started);}});
      }
    }, { capture: true });

    const cancel = (event: PointerEvent) => {if(buildPointer===event.pointerId)buildPointer=null;releaseToy(event.pointerId);gate.cancel(event.pointerId);};
    this.canvas.addEventListener('pointercancel', cancel, { capture: true });
    this.canvas.addEventListener('wheel', () => {
      this.manualPetInspection=true;
      if (this.followingPlayer || this.followingPair || this.activityFocused) this.setFollowPlayer(false);
    }, { passive: true });
    this.canvas.addEventListener('lostpointercapture', cancel);
    window.addEventListener('blur', () => gate.reset());
    document.addEventListener('visibilitychange', () => {
      gate.reset();
      this.lastFrame = performance.now();
      this.adaptiveGraphics.reset();
    });
  }

  adjustCameraHeight(direction: 1|-1, seconds: number): void {
    if(this.fittingStage)return;
    this.setActivityFocus(false);
    if(!this.manualCameraHeight && this.followingPair)this.manualPairAnchor.copy(this.pairCameraTarget);
    this.heldReframe=null;
    this.manualCameraHeight=true;
    this.manualPetInspection=true;
    this.cameraMove=null;
    this.neighborhoodView=false;
    this.controls.maxPolarAngle=HEIGHT_MAX_POLAR;
    adjustHeight(this.camera.position,this.controls.target,direction,seconds,this.controls.minPolarAngle);
    this.controls.update();
    protectCameraFloor(this.camera.position,this.controls.target);
  }

  setResidentLook(role:CharacterId,worn:string,choices?:readonly string[]):void{
    const actor=this.actors[role];
    const custom=choices?.length?choices:undefined;
    const key=custom?worn+'|'+custom.join('|'):worn;
    if(actor.root.userData.wornLook===key){if(worn==='sea-swim'||worn==='sea-vest')actor.syncBathPrivacy();return;}
    actor.suspendBathPrivacy();
    if(worn==='spa-visit'||worn==='sea-swim'||worn==='sea-vest')fitSpaWardrobe(actor.root,role);
    else if(worn==='snow-visit'||worn==='snow-skate')fitSnowWardrobe(actor.root,role,worn==='snow-skate');
    else if(worn==='lake-visit')fitLakeWardrobe(actor.root,role);
    else fitWardrobe(actor.root,role,custom??outfitChoices(worn));
    actor.root.userData.wornLook=key;
    actor.syncBathPrivacy();
  }

  seaWet(role:CharacterId){return this.place===SEA_PLACE&&this.seaActivities.needsSwimwear(role);}
  seaLook(role:CharacterId){return this.place===SEA_PLACE?this.seaActivities.swimLook(role):undefined;}
  seaCamera(view:SeaFacility|'overview'|'coast'|'cottage'|'exterior'|'reef'|'sunSeat'|'waves'){
    if(this.place!==SEA_PLACE)return;
    this.setFollowPlayer(false);this.inspected=null;this.followSubject=null;this.manualCameraHeight=false;
    this.updateViewLens();
    if(view==='overview'){this.camera.fov=62;this.camera.updateProjectionMatrix();}
    const refs:Partial<Record<typeof view,readonly [number[],number[]]>>={
      overview:[[-.65,.45,10],[4,64,-50]], coast:[[-2.8,.06,2.1],[-3.72,3.9,9.1]],
      exterior:[[-16.4,1.65,16.3],[-.90,7.15,-18.95]],
      waves:[[-4.7,.13,-3.0],[1.30,1.52,7.53]],
      cottage:[[-16.4,.95,17.8],[5.3,6.4,11.1]], kitchen:[[-12.65,.88,21.72],[.10,2.25,-5.15]], bath:[[-12.45,.93,17.0],[4.4,2.1,.25]], terrace:[[-15.95,.85,12.4],[5.3,2.65,-.18]], walk:[[-9.15,.85,5.25],[.0,2.85,-7.2]], bed:[[-19.9,.80,21.25],[3.6,5.8,-5.5]],
      reef:[[9.55,-2.16,-10],[3.28,.56,4.8]], cliff:[[23,1.65,1.82],[-8.9,5.98,-6.0]],
      yacht:[[20,.65,.1],[6.68,6.10,10]], sunset:[[-2.8,.28,-1.7],[-2.2,3.6,6.6]],
      bar:[[7.7,1.1,13.3],[.0,2.9,6.7]],sun:[[-11.4,.57,8.15],[1.65,7.25,-8.6]],
      sunSeat:[[-11.94,.65,8.00],[-.95,3.8,4.35]],
      surf:[[-20.7,.26,2.95],[2.5,4.95,8.0]],ski:[[13,0,1.22],[2.5,5.9,9.3]],
    };
    const station=SEA_SITES[view as SeaFacility];
    const pet=this.pets.verdell.root.position;
    const [look,offset]=view==='pets'&&this.pets.verdell.root.visible?[[pet.x,.28,pet.z],[1.2,1.35,-3.4]]:refs[view]??[[station.x,.9,station.z],[2.7,5.3,7.6]];
    const target=new THREE.Vector3().fromArray(look);
    this.controls.minDistance=2;this.controls.maxDistance=160;
    this.controls.maxPolarAngle=view==='reef'?1.65:1.55;
    this.cameraMove={target,position:target.clone().add(new THREE.Vector3().fromArray(offset))};
  }
  focusSeaActivity(){
    if(this.place!==SEA_PLACE||!this.seaActivities.has(this.localRole))return;
    if(!this.seaActivities.frames[this.localRole]){
      const action=this.seaActivities.action(this.localRole);
      if(action)this.seaCamera(action==='seaTea'||action==='seaCoffee'?'terrace':seaAction(action).facility);
      if(action&&!seaMotion(action,this.localRole,0,0))return;
    }
    this.setFollowPlayer(false);this.followSubject=null;this.inspected=null;this.manualCameraHeight=false;
    this.seaFocus=this.localRole;this.controls.minDistance=2.2;this.controls.maxPolarAngle=1.65;
    this.setActivityFocus(true);
  }

  focusSnowActivity(){
    const session=this.snowSessions.get(this.localRole);
    if(!session)return;
    if(snowActivity(session.action).facility==='media'){this.snowCamera('media');return;}
    if(session.paired&&this.focusSharedActivity())return;
    if(['snowTube','snowSkate','snowDogWalk','snowWalk'].includes(session.action)){
      this.focusSnowMoving(this.localRole);
      return;
    }
    const facility=snowActivity(session.action).facility;
    const frame={tub:'deck',hearth:'hearth',dining:'dining',bed:'bed',basin:'basin',bath:'bath-seat',toilet:'toilet',shower:'shower',
      tubing:'tubing',skate:'skate',cafe:'cafe',snow:'snow',pets:'pet',lookout:'lookout',walk:'dog',media:'media'} as const;
    this.snowCamera(facility in frame?frame[facility as keyof typeof frame]:'overview');
  }
  private focusSnowMoving(role:CharacterId){
    this.setFollowPlayer(false);this.inspected=null;this.neighborhoodView=false;this.manualCameraHeight=false;
    this.controls.minDistance=2;this.controls.maxDistance=96;this.controls.maxPolarAngle=1.40;
    this.snowFocusRole=role;this.setActivityFocus(true);
    this.updateSnowMovingFrame(role);
    this.cameraMove={target:this.pairCameraTarget.clone(),position:this.pairCameraEye.clone()};
  }
  private updateSnowMovingFrame(role:CharacterId){
    const session=this.snowSessions.get(role),body=this.actors[role].bodyPosition(this.pairCameraVlad);
    const walk=session?.action==='snowDogWalk'||session?.action==='snowWalk';
    this.pairCameraTarget.copy(body);
    if(session?.action==='snowDogWalk'&&this.pets.verdell.root.visible&&(session.started||body.distanceTo(this.pets.verdell.root.position)<2))
      this.pairCameraTarget.lerp(this.pets.verdell.root.position,.32);
    this.pairCameraTarget.y+=walk?.50:.72;
    const dir=this.snowFocusDirection;
    if(walk){
      // Stay outside the chalet instead of watching through its walls.
      dir.set(body.x+8.4,0,body.z+5.25).normalize();
      if(dir.lengthSq()<.01)dir.set(-1,0,0);
      dir.multiplyScalar(4.7);dir.y=5.1;
    }else dir.set(2.1,5.6,4.2);
    this.pairCameraEye.copy(this.pairCameraTarget).add(dir);
  }
  snowCamera(view:'overview'|'arrival'|'chalet'|'dining'|'hearth'|'bed'|'bath'|'window'|'deck'|'tubing'|'skate'|'snow'|'cafe'|'lookout'|'pet'|'dog'|'sport-close'|'media'|'basin'|'bath-seat'|'toilet'|'shower'){
    if(this.place!=='snow-valley')return;
    if(view==='sport-close'){
      const sports=Object.values(this.snowSportFrames).filter(f=>f.action==='snowTube'||f.action==='snowSkate');
      if(!sports.length)return;
      if(sports.length>1&&this.focusSharedActivity())return;
      this.focusSnowMoving(this.snowSportFrames[this.localRole]?this.localRole:this.localRole==='vlad'?'alina':'vlad');return;
    }
    const frames:Record<typeof view,readonly [readonly number[],readonly number[]]>={
      overview:[[-.4,.4,.0],[3,53,49]],arrival:[[-4.7,1.0,12.85],[-1.2,6.6,9.3]],
      chalet:[[-8.3,1.9,-4.7],[-7,12.5,24.7]],hearth:[[-10.0,1.05,-8.8],[5.3,2.95,2.0]],dining:[[-6.3,.99,-5.5],[1.98,2.4,4.0]],
      media:[[-5.32,.85,-8.95],[-3.1,3.8,6.9]],
      bed:[[-11.7,.76,-1.7],[2.65,2.7,4.35]],bath:[[-4.98,.83,-1.95],[3.1,3.7,6.1]],
      basin:[[-5.52,1.02,-3.15],[-2.2,2.5,4.9]],shower:[[-4.16,1.02,-3.12],[-2.6,2.6,4.9]],
      toilet:[[-6.16,.83,-.95],[2.35,2.65,4.7]],'bath-seat':[[-4.43,.79,-.95],[-2.9,2.65,4.7]],
      window:[[-8.4,1.45,-8.85],[.92,1.48,5.25]],deck:[[-12.1,.75,2.6],[-3.4,3.3,4.7]],
      tubing:[[11,1.5,-2.5],[-10,16,19]],skate:[[3.6,.6,5.6],[-5,8,11]],
      snow:[[2.05,.85,-4.3],[2.65,5.1,8.6]],cafe:[[-9.35,1.1,8.35],[3.2,3.0,4.35]],
      lookout:[[SNOW_LAYOUT.lookout.x,6.1,-28],[.9,-2.6,31.0]],
      pet:[[-11.55,.48,-3.42],[3.4,3.5,5.45]],
      dog:[[-15.0,.62,5.2],[1.7,3.8,5.9]],
    };
    const [look,offset]=frames[view];
    this.setFollowPlayer(false);
    this.controls.maxPolarAngle=view==='lookout'?1.76:1.40;
    this.inspected=null;
    this.controls.minDistance=2;
    const target=new THREE.Vector3().fromArray(look);
    this.cameraMove={target,position:target.clone().add(new THREE.Vector3().fromArray(offset))};
  }
  snowLook(role:CharacterId,ordinary:string){
    if(this.place!=='snow-valley'||this.household?.world.places[role]!=='snow-valley'||this.snowClothes.length!==2)return ordinary;
    const task=this.snowSessions.get(role);
    if(task?.started!==undefined){
      const mode=snowActivity(task.action).mode;
      if(['tub','bath','shower'].includes(mode))return 'spa-visit';
      if(mode==='skate'&&snowSkateActive(this.snowSportFrames[role]?.elapsed??0))return 'snow-skate';
    }
    const p=this.actors[role].root.position,wasWinter=String(this.actors[role].root.userData.wornLook).startsWith('snow-');
    return insideSnowChalet(p,wasWinter?.29:-.17)?ordinary:'snow-visit';
  }

  setFollowPlayer(enabled: boolean): void {
    this.setActivityFocus(false);
    this.snowFocusRole=null;
    if(enabled)this.manualCameraHeight=false;
    this.followingPair = false;
    this.followingPlayer = enabled;
    const button = document.querySelector<HTMLButtonElement>('#camera-follow');
    button?.setAttribute('aria-pressed', String(enabled));
    if (!enabled) {
      this.followSubject = null;
      this.cameraMove = null;
      return;
    }
    this.inspected = null;
    this.followSubject = this.actors[this.localRole].root;
    this.followSubject.getWorldPosition(this.followPoint);
    this.cameraMove = this.household?.world.districtDogWalk?.owner===this.localRole
      ? this.districtDogFollowFrame(this.followPoint)
      : this.residentDistrictFrame(this.followPoint, this.compactPortrait.matches);
  }

  toggleFollowPlayer(): void { this.setFollowPlayer(!this.followingPlayer); }

  private setActivityFocus(focused: boolean): void {
    if(!focused)this.seaFocus=null;
    if (this.activityFocused === focused) return;
    this.activityFocused = focused;
    this.navigation?.onActivityFocus?.(focused);
  }

  /** Explicit, one-tap close-up for shared actions. Never steals the free camera automatically. */
  private updatePairFrame():void{
    const v=this.actors.vlad.bodyPosition(this.pairCameraVlad);
    const a=this.actors.alina.bodyPosition(this.pairCameraAlina);
    this.pairCameraTarget.copy(v).add(a).multiplyScalar(.5);
    const winterSports=this.place==='snow-valley'&&['snowTube','snowSkate'].includes(this.snowSessions.get(this.localRole)?.action??'');
    this.pairCameraTarget.y+=winterSports?.65:1.06;
    // A higher downhill view keeps foreground fir crowns and finish rails
    // out of the riders' silhouettes. Home framing remains unchanged.
    const axis=winterSports?this.snowFocusDirection.set(.28,1.35,.90).normalize():this.pairCameraDirection;
    const distance=pairViewDistance(v,a,axis,this.camera.fov,this.camera.aspect)*(winterSports?1.10:1);
    this.pairCameraEye.copy(this.pairCameraTarget).addScaledVector(axis,distance);
    this.controls.maxDistance=Math.max(this.controls.maxDistance,distance+.1);
  }

  focusSharedActivity(): boolean {
    if(this.place==='venue'){
      const p=this.homeTasks.get(this.localRole)?.pair;
      if(!p||!isVenueGame(p.item))return false;
      const station=stationById('venue',venueStation(p.item))!;
      return this.focusVenueStation(station);
    }
    if(this.place!=='home'&&this.place!=='snow-valley'||!this.actors.vlad.root.visible||!this.actors.alina.root.visible)return false;
    if(this.followingPlayer||this.snowFocusRole)this.setFollowPlayer(false);
    this.inspected=null;
    this.followSubject=null;
    this.neighborhoodView=false;
    this.updateViewLens();
    // Use the rendered bodies rather than floor approach points.
    this.controls.minDistance=3.4;
    this.controls.maxDistance=96;
    this.controls.maxPolarAngle=1.4;
    this.manualCameraHeight=false;
    this.updatePairFrame();
    this.followingPair=true;
    this.cameraMove={target:this.pairCameraTarget.clone(),position:this.pairCameraEye.clone()};
    this.setActivityFocus(true);
    return true;
  }

  private residentialCompanyFrame(role:CharacterId,fov=this.camera.fov){
    if(!isResidentialPlace(this.place)||!this.household)return;
    const plan=residentialPlan(this.place),seat=residentialSeatAt(this.household,role);
    if(!seat)return;
    const points=[seat.position],other=role==='vlad'?'alina':'vlad',partner=residentialSeatAt(this.household,other);
    if(partner?.room===seat.room&&this.actors[other].root.visible)points.push(partner.position);
    // The host's reserved destination is stable while their visual walk catches up
    // to the server clock. Frame that seat, not a stale sampled position.
    const gathering=residentialGathering(this.household,plan.contact);
    const status=residentialOwnerStatus(this.household,plan.contact,this.neighborMinute);
    const host=plan.sockets.find(s=>s.id===(gathering?.to??status.step.socket));
    if(host?.room===seat.room&&host.action.includes('sit'))points.push(host.position);
    const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minZ=Math.min(...points.map(p=>p.z)),maxZ=Math.max(...points.map(p=>p.z));
    const target=new THREE.Vector3((minX+maxX)/2,.81,(minZ+maxZ)/2);
    const span=Math.hypot(maxX-minX,maxZ-minZ),halfWidth=Math.tan(THREE.MathUtils.degToRad(fov/2))*Math.max(.35,this.camera.aspect);
    const distance=Math.max(4.35,(span+.92)/(2*halfWidth)*1.25);
    if(seat.room==='yard'){
      // Stay outside the front wall, even when the bench faces the house.
      const side=seat.position.x<plan.entryX?1:-1;
      const eye=new THREE.Vector3(target.x+side*Math.max(3.2,distance*.79),target.y+2.35,Math.max(plan.front+.55,target.z-1.45));
      return {target,position:eye};
    }
    if(seat.room==='kitchen'){
      // Frame the dining table from the kitchen side, not through the hallway.
      const side=plan.style.mirror?-1:1,axis=new THREE.Vector3(side,1.05,.72).normalize();
      const horizontal=new THREE.Vector3(axis.z,0,-axis.x).normalize();
      const projected=points.map(p=>p.x*horizontal.x+p.z*horizontal.z),width=Math.max(...projected)-Math.min(...projected);
      const range=Math.max(5.2,(width+1.35)/(2*halfWidth)*1.24);
      return {target,position:target.clone().addScaledVector(axis,range)};
    }
    const direction=new THREE.Vector3(Math.sin(seat.yaw),.48,Math.cos(seat.yaw));
    direction.applyAxisAngle(new THREE.Vector3(0,1,0),.12).normalize();
    return {target,position:target.clone().addScaledVector(direction,distance)};
  }
  private residentialTelevisionFrame(role:CharacterId,fov=this.camera.fov){
    if(!isResidentialPlace(this.place)||!this.household)return;
    const plan=residentialPlan(this.place),seat=residentialSeatAt(this.household,role),tv=plan.items.find(i=>i.kind==='tv');
    if(!tv||seat?.room!=='living')return;
    const sofa=plan.sockets.find(s=>s.id==='sofa-1')!,front=new THREE.Vector3(Math.sin(tv.yaw),0,Math.cos(tv.yaw));
    const screen=new THREE.Vector3(tv.x,.382+tv.w*(plan.contact==='vityok'?.237:.256),tv.z).addScaledVector(front,.12);
    const target=new THREE.Vector3((screen.x+sofa.position.x)/2,.66,(screen.z+sofa.position.z)/2);
    const side=new THREE.Vector3(Math.cos(tv.yaw),0,-Math.sin(tv.yaw));if(side.z<0)side.negate();
    const direction=side.addScaledVector(front,.50);direction.y=.72;direction.normalize();
    const span=Math.hypot(screen.x-sofa.position.x,screen.z-sofa.position.z);
    const distance=Math.max(6.3,(span+1.18)/(2*Math.tan(THREE.MathUtils.degToRad(fov/2))*Math.max(.35,this.camera.aspect))*1.12);
    return {target,position:target.clone().addScaledVector(direction,distance)};
  }
  focusResidentialCompany():boolean{
    const contact=residentialContact(this.place),tv=contact&&this.household&&residentialTv(this.household,contact);
    if(!contact||!this.household||!residentialSeatAt(this.household,this.localRole))return false;
    this.setFollowPlayer(false);this.inspected=null;this.followSubject=null;this.followingPair=false;this.neighborhoodView=false;this.manualCameraHeight=false;this.updateViewLens();
    const frame=(tv?this.residentialTelevisionFrame(this.localRole):undefined)??this.residentialCompanyFrame(this.localRole);if(!frame)return false;
    this.controls.minDistance=2.1;this.controls.maxDistance=88;this.controls.maxPolarAngle=1.4;
    this.cameraMove=null;this.controls.target.copy(frame.target);this.camera.position.copy(frame.position);this.camera.lookAt(frame.target);this.controls.update();this.setActivityFocus(true);return true;
  }
  focusSoloLounge():boolean{
    if(this.place!=='home'||this.homeTasks.get(this.localRole)?.station!=='yardTable')return false;
    this.showcase(this.localRole);
    this.setActivityFocus(true);
    return true;
  }
  focusSalonActivity(id:string):boolean{
    if(this.place!=='salon'||!['salon-chair','salon-wash'].includes(id))return false;
    const station=stationById('salon',id)!;this.setFollowPlayer(false);this.inspected=null;this.neighborhoodView=false;this.manualCameraHeight=false;this.updateViewLens();
    const wash=id==='salon-wash',target=new THREE.Vector3(station.center.x,wash?.86:1.04,station.center.z-(wash?.54:.19));
    const direction=new THREE.Vector3(.97,.49,.60).normalize();this.controls.minDistance=2.0;this.controls.maxDistance=88;this.controls.maxPolarAngle=1.4;
    this.cameraMove={target,position:target.clone().addScaledVector(direction,wash?4.7:4.9)};
    this.setActivityFocus(true);
    return true;
  }
  focusSpaActivity(id:string):boolean{const station=stationById('spa',id);return this.place==='spa'&&!!station&&this.focusVenueStation(station);}
  focusVenueStation(station:Station):boolean{
    this.manualCameraHeight=false;
    if(this.place!=='venue'&&this.place!=='spa')return false;
    this.setFollowPlayer(false);this.inspected=null;this.neighborhoodView=false;
    const target=new THREE.Vector3(station.center.x,.85,station.center.z);
    const ufc=station.id==='venue-ufc',bowling=station.id==='venue-bowling';
    const direction=new THREE.Vector3(ufc?.16:bowling?.18:.75,ufc?.62:bowling?1.22:1.04,1).normalize();
    if(bowling)target.z+=1.0;
    const distance=ufc?12.4:bowling?18.0:station.id.startsWith('spa-massage')?12.6:station.id==='spa-pool'?18.2:station.id==='spa-jacuzzi'?10.5:9.6;
    this.controls.minDistance=3.4;this.controls.maxDistance=88;this.controls.maxPolarAngle=1.4;
    this.cameraMove={target,position:target.clone().addScaledVector(direction,distance)};
    this.setActivityFocus(true);
    return true;
  }
  setActive(id: CharacterId): void {
    for (const actor of Object.values(this.actors)) actor.select(actor.id === id);
  }

  setAway(id:CharacterId,away:boolean):void {
    const resident=this.actors[id];
    if(resident.root.visible===!away)return;
    resident.root.visible=!away;
    if(away && this.inspected===id)this.showcase(null);
  }

  private fittingStage:FittingStage|null=null;
  fittingCamera(role:CharacterId|null,angle=0,look?:string,choices?:readonly string[]):void{
    if(role===null){this.fittingStage?.dispose();this.fittingStage=null;return;}
    if(!this.fittingStage)this.fittingStage=new FittingStage(this.actors[role].root.children[0],role);
    if(choices)this.fittingStage.wearChoices(choices);
    else if(look)this.fittingStage.wear(look);
    this.fittingStage.rotate(angle);
  }
  showcase(subject: CharacterId | PetId | null): void {
    this.snowFocusRole=null;
    if (!subject || subject !== this.inspected) this.setActivityFocus(false);
    this.heldReframe=null;
    this.manualCameraHeight=false;
    this.followingPair=false;
    if (this.followingPlayer) this.setFollowPlayer(false);
    this.neighborhoodView=false;
    this.inspected = subject;
    this.manualPetInspection=false;
    this.petInspectionArrival=undefined;
    if(subject==='verdell'||subject==='simba'){
      const pet=this.pets[subject],m=pet.audioMotion();
      this.petInspectionArrival={id:subject,x:pet.root.position.x,z:pet.root.position.z,routine:m.routine,walking:m.walking};
    }
    this.updateViewLens();
    this.controls.minDistance = subject ? 1.10 : 10;
    // Keep the full transition in range before applying the inspection limit.
    this.controls.maxDistance = this.place === 'district' ? (this.districtWide ? 132 : 96) : this.place===SEA_PLACE?165:this.place==='home'||this.place==='resort'||this.place==='snow-valley'?120:(this.place==='fitness'||this.place==='venue'||this.place==='lake')?88:51;
    this.controls.maxPolarAngle = subject ? 1.52 : 1.25;
    if (!subject) {
      this.followSubject = null;
      const band = this.viewBand(false);
      this.defaultFrame = this.homeFrame(this.compactPortrait.matches, band);
      this.controls.maxDistance=overviewZoomLimit(this.controls.maxDistance,this.defaultFrame);
      this.cameraMove = this.defaultFrame;
      return;
    }
    const person = subject === 'vlad' || subject === 'alina';
    const subjectRoot = person ? this.actors[subject].root : this.pets[subject].root;
    subjectRoot.updateWorldMatrix(true, true);
    this.followSubject = subjectRoot.children[0];
    this.followSubject.getWorldPosition(this.followPoint);
    const heldView=person&&this.actors[subject].hasHeldMotion();
    if(heldView&&person&&!this.actors[subject].heldInspectionReady())this.heldReframe=subject;
    const bounds = heldView?this.actors[subject].heldInspectionBounds():new THREE.Box3().setFromObject(this.followSubject, true);
    // When Simba perches on a real sofa/bed, the old inspection angle can
    // sit behind the tall backrest: only the tip of his tail is visible.
    // Favor a view from the validated FLOOR approach (the open seat/front).
    // The automatic camera is still optional; normal touch gestures work.
    const candidate = subject==='simba' && this.place==='home'
      ? this.household?.pets.simba.routine?.perch : undefined;
    const perch = candidate && this.household &&
      currentCatPerch(this.household.furnishing,candidate) ? candidate : null;
    const resting=person&&this.actors[subject].isSleeping();
    // A low standing-portrait camera hides the sleeping body behind the bed.
    // Inspect from above and from the foot, respecting a rotated mattress.
    const pairMotion=person?this.homeTasks.get(subject)?.pair?.motion:undefined;
    const romanticSeat=pairMotion&&['sofaLean','sofaHands','sofaKiss','sofaHug','cuddle','musicTogether'].includes(pairMotion);
    const standingPair=pairMotion&&['hug','closeHug','kiss','cheek','hands','slowDance'].includes(pairMotion);
    const partner=person?this.actors[subject==='vlad'?'alina':'vlad']:null;
    const pairClose=!!partner&&(romanticSeat||standingPair)&&
      partner.root.position.distanceTo(subjectRoot.position)<2.1;
    if(pairClose&&partner)bounds.union(new THREE.Box3().setFromObject(partner.root.children[0],true));
    const coupleAngle=pairClose&&standingPair?new THREE.Vector3(.98,.30,.15)
      .applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    // During care, include the nearby animal instead of cropping the coat
    // out of the resident portrait. This remains an optional inspection.
    const care=person&&['pet','brush','play','treat'].includes(this.actors[subject].audioMotion().activity??'');
    let careAngle:THREE.Vector3|null=null;
    if(care){
      let nearest:PetActor|null=null,distance=1.6;
      for(const id of PET_IDS){const pet=this.pets[id],d=pet.root.position.distanceTo(subjectRoot.position);if(d<distance){nearest=pet;distance=d;}}
      if(nearest){
        bounds.union(new THREE.Box3().setFromObject(nearest.root.children[0],true));
        careAngle=new THREE.Vector3(.98,.70,.28).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y);
      }
    }
    const bedAngle=resting||pairMotion==='bedRest'||person&&this.actors[subject].audioMotion().activity==='bedPhone144'?new THREE.Vector3(.72,1.15,1).applyAxisAngle(new THREE.Vector3(0,1,0),subjectRoot.rotation.y):
      romanticSeat?new THREE.Vector3(.18,.55,1).applyAxisAngle(new THREE.Vector3(0,1,0),subjectRoot.rotation.y):null;
    const station=person?this.homeTasks.get(subject)?.station:undefined;
    const careView=person&&this.homeTasks.get(subject)?.vanityCare;
    const bathView=person&&station==='bathtub';
    // Aim above the tub rim and desk top. A low portrait can look straight
    // through the mirror, bed or bathtub shell after the seat transfer.
    if(bathView||careView)bounds.min.y=Math.min(bounds.max.y-.15,Math.max(bounds.min.y,bathView?.63:.60));
    const vanityAngle=bathView?new THREE.Vector3(-.95,1.12,-.38):careView?new THREE.Vector3(-.12,.85,1):null;
    const loungeAngle=person&&this.homeTasks.get(subject)?.station==='yardTable'?new THREE.Vector3(.65,.48,1).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    const catalogSeat=person&&this.homeTasks.get(subject)?.station==='furniture'&&this.homeTasks.get(subject)?.furnitureSeat;
    const catalogAngle=catalogSeat?new THREE.Vector3(.38,.48,1).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    const handheld=person&&['read','phone','scrollPhone','bedPhone144'].includes(this.actors[subject].audioMotion().activity??'');
    const handheldAngle=handheld?new THREE.Vector3(.40,.48,1).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    const heldSeated=heldView&&person&&this.actors[subject].audioMotion().pose==='sit';
    const heldYard=heldSeated&&person&&this.actors[subject].bodyPosition(new THREE.Vector3()).z>HOME_PLACEMENTS.yardTable.z-.8;
    const heldAngle=heldView?new THREE.Vector3(heldYard?.95:.42,heldSeated?.62:.36,heldYard?.24:1).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    const remoteRestAngle=!person&&this.remote&&['sleep','event'].includes(this.pets[subject].audioMotion().routine??'')
      ?new THREE.Vector3(.55,2.1,1).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    const homeToyAngle=!person&&this.place==='home'&&subject==='simba'&&this.pets[subject].audioMotion().routine==='toy'
      ?new THREE.Vector3(.55,1.45,1).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y):null;
    const angle = homeToyAngle??remoteRestAngle??heldAngle??loungeAngle??vanityAngle??bedAngle??coupleAngle??careAngle??handheldAngle??catalogAngle??(perch
      ? new THREE.Vector3(
          perch.approach.x-perch.surface.x,.65,
          perch.approach.z-perch.surface.z)
      : subject === 'simba' ? new THREE.Vector3(-0.46, 0.29, 1)
        : new THREE.Vector3(person?0.29:0.93, person ? 0.11 : 0.32, person?1:.60));
    const band = this.viewBand(true);
    const frame = (direction: THREE.Vector3) => inspectionFrame(bounds,direction,this.camera.fov,this.camera.aspect,band);
    this.cameraMove = frame(angle);
    // Held actions may sit down after the task starts. Check the actual
    // seated portrait and current furnishing transforms, not the walking pose.
    const remotePetView=!person&&!!this.remote;
    const remotePetOccluders=remotePetView&&this.remote
      ? (this.remote.root.updateWorldMatrix(true,true),visibleOccluders([this.remote.root]).filter(o=>o instanceof THREE.Mesh&&
        !(Array.isArray(o.material)?o.material.every(m=>m.transparent&&m.opacity<.65):o.material.transparent&&o.material.opacity<.65)))
      : undefined;
    const heldOccluders=(heldView||!person)&&this.place==='home'
      ? (this.scene.updateMatrixWorld(true),visibleOccluders([...this.homeViewOccluders,...this.furnishingModels.values()])):undefined;
    const clear=(candidate:Frame,headOnly=false)=>this.canSeeCharacter(bounds,candidate,remotePetOccluders??heldOccluders,headOnly);
    if ((this.place === 'home'||remotePetView) && !perch && !clear(this.cameraMove)) {
      // Both humans AND small pets need a clear line of sight. In particular,
      // a low Spitz behind the dining table otherwise shows just two ears.
      // Try alternate azimuths before a mildly raised view of the same model.
      const directions = heldView ? [[.95,.62,.24],[-.95,.62,.24],[.85,.85,.7],[-.85,.85,.7],[.20,.55,1],[-.38,.55,1],[.4,1.3,1],[-.4,1.3,1],[1,.85,-.35],[-1,.85,-.35],[.25,1.6,-1],[-.25,1.6,-1]].map(d=>new THREE.Vector3(...d).applyAxisAngle(THREE.Object3D.DEFAULT_UP,subjectRoot.rotation.y).toArray()) : bathView ? [[-1,1.4,-.16],[-.65,1.4,-.8],[.35,1.5,-1],[-1,1.8,.15]] : careView ? [[.32,1.05,1],[.25,1.2,-1],[-.15,1.3,-1],[.9,1.5,.4]] : person
        ? [[-.66,.20,1],[.98,.30,.50],[-1,.38,.31],[.50,.55,-1]]
        : [[-.92,.43,.24],[.90,.55,.35],[-.8,.65,-.7],[.7,.85,-.6],
          [-.68,1.15,.3],[.45,1.30,1],[.2,2.4,-1],[-1,2.4,.15],[1,2.4,.15],[.4,2.4,1],[-.4,3.8,-1],[.4,3.8,1],[.1,7,.2],[-.2,7,-.1],[.1,7,-.2]];
      let selected=false;
      for (const direction of directions) {
        const alternative=frame(new THREE.Vector3(...direction));
        if (!clear(alternative)) continue;
        this.cameraMove=alternative;
        selected=true;
        break;
      }
      // A low table may legitimately cover the torso. At least preserve a
      // clear face instead of falling back to an entirely obstructed camera.
      if((heldView||!person)&&!selected){
        for(const direction of directions){
          const alternative=frame(new THREE.Vector3(...direction));
          if(!clear(alternative,true))continue;
          this.cameraMove=alternative;break;
        }
      }
    }
    if(this.cameraQA&&!person)this.canvas.dataset.petInspectionQA=JSON.stringify({
      subject,place:this.place,clear:clear(this.cameraMove),faceClear:clear(this.cameraMove,true),
      position:this.cameraMove.position.toArray(),target:this.cameraMove.target.toArray()
    });
  }

  private canSeeCharacter(bounds: THREE.Box3, frame: Frame,heldOccluders?:THREE.Object3D[],headOnly=false): boolean {
    const point = bounds.getCenter(new THREE.Vector3());
    const eye = point.clone();
    eye.y = THREE.MathUtils.lerp(bounds.min.y,bounds.max.y,.82);
    const side = new THREE.Vector3().subVectors(frame.position,frame.target)
      .cross(THREE.Object3D.DEFAULT_UP).normalize().multiplyScalar(.16);
    const candidates=heldOccluders??visibleOccluders(this.homeViewOccluders);
    for (const target of headOnly?[eye]:[eye, point.clone().add(side), point.sub(side)]) {
      const rayStarted=diagnostics.start();
      const blocked=inspectionSegmentBlocked(this.raycaster,frame.position,target,candidates,!!heldOccluders);
      diagnostics.duration('inspectRay',rayStarted);
      if (blocked) return false;
    }
    return true;
  }

  private neighborCameraFrame():Frame {
    // Focus an actual named resident, never an obsolete background pedestrian.
    const active=this.household?townSceneGuests(this.household,'district',this.neighborMinute).poses:undefined;
    const visiting=active?.values().next().value;
    const point=visiting??districtPoint({x:-7.1,z:-20.3});
    const target=new THREE.Vector3(point.x,.65,point.z);
    const direction=new THREE.Vector3(.18,1.20,1.43).normalize();
    return {target,position:target.clone().addScaledVector(direction,21.5)};
  }
  focusNeighborhood():void {
    if(this.place!=='district')return;
    this.showcase(null);
    this.neighborhoodView=true;
    this.cameraMove=this.neighborCameraFrame();
  }
  focusDistrict(place:PlaceId):void {
    const site=districtSite(place);
    if(this.place!=='district'||place!=='home'&&!site)return;
    this.districtWide=false;
    this.districtFocus=districtArrival(place,this.localRole);
    this.showcase(null);
    if(site) {
      const target=new THREE.Vector3(site.x,2.05,site.z+DISTRICT_OFFSET_Z);
      const direction=new THREE.Vector3(1,.45,.02).normalize();
      this.cameraMove={target,position:target.clone().addScaledVector(direction,15)};
    }
  }
  overviewDistrict():void {
    if(this.place!=='district')return;
    this.districtWide=true;
    this.showcase(null);
  }

  private frameDistrictResident():void {
    this.districtWide=false;
    this.districtFocus=null;
    this.updateViewLens();
  }

  /** One deliberate, predictable camera reset at any location. */
  resetCamera():void {
    this.setActivityFocus(false);
    this.manualCameraHeight=false;
    this.followingPair=false;
    if (this.followingPlayer) this.setFollowPlayer(false);
    this.savedCameras.delete(this.place);
    if(this.place==='home'||this.place==='district')this.frameDistrictResident();
    this.inspected=null;
    this.neighborhoodView=false;
    this.followSubject=null;
    this.controls.minDistance=10;
    this.controls.maxDistance=this.place==='district'?96:this.place===SEA_PLACE?165:this.place==='home'||this.place==='resort'||this.place==='snow-valley'?120:(this.place==='fitness'||this.place==='venue'||this.place==='lake')?88:51;
    this.controls.maxPolarAngle=1.25;
    this.defaultFrame=this.homeFrame(this.compactPortrait.matches,this.viewBand(false));
    this.controls.maxDistance=overviewZoomLimit(this.controls.maxDistance,this.defaultFrame);
    this.cameraMove=this.defaultFrame;
  }

  restoreCharacter(id: CharacterId, x: number, z: number, pose: 'idle' | 'sit' | 'sleep' | 'work',
    selectedBed?:SleepBedId): void {
    const obstacles = this.currentObstacles(), floor = floorFor(this.place);
    let safe = nearestClearPoint({ x, z }, obstacles, floor);
    const other = this.actors[id === 'vlad' ? 'alina' : 'vlad'];
    if (safe && pose === 'idle' && other.root.visible) {
      safe = unoccupiedDestination(safe, other.bodyPosition(this.otherBody), obstacles, floor) ?? safe;
    }
    if (safe) this.actors[id].root.position.set(safe.x, 0, safe.z);
    if (this.place !== 'home') {
      if(isResidentialPlace(this.place)&&pose==='sit'){
        const seat=residentialPlan(this.place).sockets.find(s=>s.action.includes('sit')&&Math.hypot(x-s.approach.x,z-s.approach.z)<.15);
        if(seat){this.actors[id].setResidentialSeat(seat.position.x,seat.position.z,seat.position.y,seat.yaw);return;}
      }
      if(this.place==='coffeehouse'&&pose==='sit'&&this.household){const visit=coffeehouseSeated(this.household,id);if(visit){const seat=coffeehouseResidentSeat(visit.table,id);this.actors[id].setSpaSeat(seat.x,seat.z,COFFEEHOUSE_SEAT_TOP,seat.yaw);return;}}
      if(this.place==='pub'&&pose==='sit'&&this.household){const visit=pubSeated(this.household,id);if(visit){const seat=pubResidentSeat(visit.table,id);this.actors[id].setSpaSeat(seat.x,seat.z,PUB_SEAT_TOP,seat.yaw);return;}}
      const seat = [...(this.place==='district'?this.district?.entries.keys()??[]:this.remote?.stations.keys()??[])].map(key => stationById(this.place, key)!)
        .find(s => {
          const point = approachFor(s, id);
          return (s.action.kind === 'rest' || s.action.kind === 'dine' || s.action.kind === 'swing' || s.action.kind === 'picnic') && Math.hypot(x - point.x, z - point.z) < .22;
        });
      if (pose === 'sit' && seat) this.sitAt(id, seat);
      else this.actors[id].setPose('idle');
      return;
    }
    if(pose==='sleep'&&this.household){
      const character=this.household.characters[id];
      const sleepingOn:SleepBedId=selectedBed??character.sleepingOn??'starter';
      const bed=bedPose(this.household,id,sleepingOn);
      if(bed){
        this.actors[id].setFurniturePose('sleep',
          new THREE.Vector3(bed.x,bed.y,bed.z),bed.yaw);
        this.actors[id].snapFurnitureOffset();
        return;
      }
    }
    const seat = pose === 'sit' && HOME_SEATS.map(seatId => ({...homeSeat(seatId,id),seatId}))
      .find(({approach}) => Math.hypot(approach.x-x,approach.z-z)<.20);
    if(seat) {
      this.actors[id].setFurniturePose('sit',new THREE.Vector3().copy(seat.position),seat.yaw);
      if(seat.seatId==='gardenSwing')this.actors[id].markParkSwing(this.yard.gardenSwingPivot.getWorldPosition(new THREE.Vector3()),HOME_GARDEN_SWING.seatTop);
      return;
    }
    const item = (['bed', 'sofa', 'desk', 'table'] as const).find((candidate) => {
      const location = points[candidate];
      return Math.hypot(location.x - x, location.z - z) < 0.5;
    });
    if (item && ((pose === 'sleep' && item === 'bed') ||
        (pose === 'work' && item === 'desk') ||
        (pose === 'sit' && (item === 'sofa' || item === 'table')))) {
      this.applyFurniturePose(id, item, pose);
    } else {
      // Avoid sinking below the floor when an older save has no matching chair/bed.
      this.actors[id].setPose('idle');
    }
  }

  private placedDeskKeys(id:number|undefined):readonly [THREE.Vector3,THREE.Vector3,THREE.Vector3?]|undefined{
    if(id===undefined)return undefined;const model=this.furnishingModels.get(id);if(!model)return undefined;
    const layout=workstationLayout(String(model.userData.sku));
    if(!layout)return [model.localToWorld(new THREE.Vector3(.14,.80,.29)),model.localToWorld(new THREE.Vector3(-.14,.80,.29))];
    const input=(x:number,y:number,z:number)=>model.localToWorld(new THREE.Vector3(x*layout.scale,layout.top+y*layout.scale,layout.z+z*layout.scale));
    return [input(.17,.063,.388),input(-.17,.063,.388),input(-.47,.047,.34)];
  }
  private laptopPose(role: CharacterId): void {
    const site = stationById('home', HOME_LAPTOP)!;
    const actor = this.actors[role];
    const replacement=this.household&&laptopWorkplace(this.household,role);
    if(replacement){const p=replacement.pose;const model=this.furnishingModels.get(replacement.item.id);const keys=model&&[new THREE.Vector3(.16,.81,-.175),new THREE.Vector3(-.16,.81,-.175)].map(v=>model.localToWorld(v)) as [THREE.Vector3,THREE.Vector3]|undefined;actor.setFurniturePose('work',new THREE.Vector3(p.x,p.y,p.z),p.yaw,keys);actor.playDomesticActivity('games');return;}
    const { x, z } = site.center;
    const keys = [new THREE.Vector3(x+.16,.90,z-.025),new THREE.Vector3(x-.16,.90,z-.025)] as const;
    actor.setFurniturePose('work',new THREE.Vector3(x,role==='alina'?-.23:-.28,z+.64),Math.PI,keys);
    actor.playDomesticActivity('games');
  }

  private applyFurniturePose(id: CharacterId, itemId: string, pose: 'idle' | 'sit' | 'sleep' | 'work'): void {
    const actor = this.actors[id];
    const vlad = id === 'vlad';
    if((itemId==='yardTable'||itemId==='pergola'||itemId==='gardenBench'||itemId==='gardenSwing')&&pose==='sit'){
      const seat=homeSeat(itemId,id);actor.setFurniturePose('sit',new THREE.Vector3().copy(seat.position),seat.yaw);if(itemId==='gardenSwing')actor.markParkSwing(this.yard.gardenSwingPivot.getWorldPosition(new THREE.Vector3()),HOME_GARDEN_SWING.seatTop);return;
    }
    const anchors = {
      sofa: { x: vlad ? -.50 : .50, y: vlad ? .057 : .106, z: -.27, yaw: Math.PI },
      bed: { x: vlad ? -.55 : .55, y: 1.055, z: 1.01, yaw: 0 },
      desk: { x: 0, y: vlad ? -.24 : -.19, z: 1.01, yaw: Math.PI },
      table: { x: vlad ? .99 : -.99, y: vlad ? -.37 : -.32, z: 0, yaw: vlad ? -Math.PI / 2 : Math.PI / 2 },
    } as const;
    const item = itemId as keyof typeof anchors;
    const anchor = anchors[item];
    if (!anchor || pose === 'idle') {
      actor.setPose(pose);
      return;
    }
    const placement = HOME_PLACEMENTS[item];
    actor.setFurniturePose(pose, new THREE.Vector3(placement.x + anchor.x, anchor.y, placement.z + anchor.z), anchor.yaw,
      itemId === 'desk' ? deskKeys : undefined);
  }

  perform(id: CharacterId, itemId: string, pose: 'idle' | 'sit' | 'sleep' | 'work', onArrive: () => void): boolean {
    const location = this.itemPoints.get(itemId);
    if (!location) return false;
    ++this.socialSequence;
    return this.walkTo(id, location, () => {
      this.applyFurniturePose(id, itemId, pose);
      onArrive();
    });
  }

  /** Client-only presentation. Sleep ownership and recovery remain server-authoritative. */
  showSleep(id: CharacterId, sleeping: boolean): void {
    if(this.place!=='home'||!this.household||this.household.world.places[id]!=='home')return;
    if(!sleeping&&this.sleepingOffline.has(id))return;
    const resident=this.household.characters[id];
    if(sleeping){
      const bed=bedPose(this.household,id,resident.sleepingOn??'starter');
      if(!bed){this.actors[id].setPose('idle');return;}
      const arrived=()=>this.actors[id].setFurniturePose('sleep',
        new THREE.Vector3(bed.x,bed.y,bed.z),bed.yaw);
      if(!this.walkTo(id,{x:resident.x,z:resident.z},arrived))
        this.restoreCharacter(id,resident.x,resident.z,'sleep');
    }else{
      // The navigation root remains at the bed's accessible edge throughout sleep.
      const root=this.actors[id].root.position;
      this.restoreCharacter(id,root.x,root.z,'idle');
      if(!this.homeTasks.has(id))this.actors[id].beginWakeStretch144();
    }
  }

  performFood(id: CharacterId, action: 'cook' | 'eat', current = () => true,
    furnitureId?:number, dish?:RecipeId|TakeoutId): boolean {
    if (action === 'cook') {
      return this.perform(id, 'kitchen', 'idle', () => {
        if (!current()) return;
        const actor = this.actors[id];
        actor.faceTowards(cookingPan);
        actor.playActivity('cook', cookingPan, dish as RecipeId|undefined);
        if(dish){this.kitchenEffects.recipe(dish as RecipeId);this.cookingClock=0;}
        this.kitchenCooking=true;
      });
    }
    // Use each person's *own* seat and approach. The old shared table marker
    // placed two co-op players at the same navigation position.
    const bought=this.household&&diningLocation(this.household,id,furnitureId);
    if(bought){
      const place=bought.route.path.at(-1)??bought.route.from;
      return this.walkTo(id,place,()=>{
        if(!current())return;
        const actor=this.actors[id],pose=bought.pose;
        if(bought.seated)actor.setFurniturePose('sit',
          new THREE.Vector3(pose.x,pose.y,pose.z),pose.yaw);
        else {
          actor.setPose('idle');
          actor.faceTowards(new THREE.Vector3(bought.item.x,0,bought.item.z));
        }
        // Place a personal dish inside the actual rotated tabletop, near
        // this resident's visual seat. Never balance every plate at its center.
        const info=FURNITURE_BY_ID.get(bought.item.sku)!;
        const yaw=bought.item.rotation*Math.PI/2;
        const c=Math.cos(yaw),s=Math.sin(yaw);
        const dx=pose.x-bought.item.x,dz=pose.z-bought.item.z;
        const near=servingOffset(info.width,info.depth,dx*c-dz*s,dx*s+dz*c);
        const px=bought.item.x+near.x*c+near.z*s;
        const pz=bought.item.z-near.x*s+near.z*c;
        const serving=this.showMeal(id,px,info.height+.025,pz,dish);
        actor.playActivity('eat',serving,dish);
      });
    }
    if(furnitureId!==undefined||this.household?.furnishing.soldFixtures?.includes('table'))
      return false;
    const seat = homeSeat('table', id);
    return this.walkTo(id, seat.approach, () => {
      if (!current()) return;
      const actor = this.actors[id];
      actor.setFurniturePose('sit', new THREE.Vector3().copy(seat.position), seat.yaw);
      const plateX = seat.position.x + (id === 'vlad' ? -.59 : .59);
      const serving=this.showMeal(id, plateX, DINING_TOP + .014, seat.position.z,dish);
      actor.playActivity('eat',serving,dish);
    });
  }

  private bathroomPose(role: CharacterId, item: BathFixture, command: TimedCommand): void {
    const { center } = BATH_FIXTURES[item];
    const actor = this.actors[role];
    const action = command.type === 'act' ? command.actionId : undefined;
    if (item === 'toilet' || item === 'bathtub') {
      const toilet = item === 'toilet';
      actor.setFurniturePose('sit',
        new THREE.Vector3(center.x + (toilet ? .18 : 0), toilet ? -.22 : -.36, center.z + (toilet ? 0 : .25)),
        toilet ? Math.PI / 2 : Math.PI);
      actor.playDomesticActivity(toilet ? 'toilet' : 'bath');
      if(command.type==='vanity_care'){const color=command.care==='bathLavender'?0xd7c8f1:command.care==='bathRose'?0xf5c9d9:command.care==='bathMilk'?0xfff0d7:0xeaf8ee;if(command.care.startsWith('bathHair'))this.homeEffects.water('bathtub',true,0xf5f4ec);else this.homeEffects.beginBathCare(color,command.care==='bathLavender'?0xc2a5ed:command.care==='bathRose'?0xe8a3c2:0xf0dfc3);actor.playBathCare(command.care);}
      else if (action === 'bathFoam') this.homeEffects.water('bathtub',true);
    } else {
      const shower = item === 'shower';
      const hands = item === 'wcBasin';
      const target = new THREE.Vector3(center.x + (shower ? .62 : 0), 1.03, center.z + (shower ? 0 : hands ? .13 : .09));
      actor.faceTowards(target);
      if (shower) actor.setFurniturePose('idle',actor.root.position.clone().setY(.083),actor.root.rotation.y);
      actor.playDomesticActivity(shower ? 'shower' : hands ? 'washHands' : action === 'bathTeeth' ? 'teeth' : 'wash',
        shower ? undefined : target);
      if (shower) this.homeEffects.water('shower',true);
      if (hands) this.homeEffects.water('wcBasin', true);
    }
  }

  finishSofaFood(role:CharacterId):void {
    const home=this.homeTasks.get(role);
    if(!home?.food)return;
    delete home.food;delete home.foodMs;
    this.mediaFoodStarted.delete(role);
    this.meals.get(role)!.visible=false;
    if(this.mediaFoodArrived.has(role))this.actors[role].watch(home.program==='comedy'?1:home.program==='horror'?-1:0);
  }
  private playSofaFood(role:CharacterId,home:HomePresentation):boolean {
    const started=this.mediaFoodStarted.get(role);
    if(!home.food||started===undefined||!this.mediaFoodArrived.has(role)||this.visualSeconds-started>=(home.foodMs??0)/1000)return false;
    if(this.actors[role].eatingElapsed()!==null)return true;
    const actor=this.actors[role];
    const pose=home.furniturePose??homeSeat('sofa',role).position;
    const yaw=home.furniturePose?.yaw??homeSeat('sofa',role).yaw;
    const offset=new THREE.Vector3(0,0,.40).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
    const plate=this.showMeal(role,pose.x+offset.x,pose.y+.83,pose.z+offset.z,home.food);
    const serving=this.meals.get(role)!;serving.rotation.y=yaw;
    serving.getObjectByName('Breakfast tray')!.visible=!isHomeDrink(home.food);
    actor.playActivity('eat',plate,home.food,true);
    return true;
  }
  private startHomeTask(role: CharacterId, command: TimedCommand, home: HomePresentation): boolean {
    const inCenter = home.station === 'classroom' || home.station === 'lab' || home.station === 'workshop';
    const atLake=command.type==='local_activity'&&lakeCampRest(command.action)&&command.station.startsWith('lake-fire-');
    const residence=command.type==='local_activity'&&command.action==='rest'?residentialVisitorSeat(command.station):undefined;
    if (this.place !== (residence?.place??(atLake?'lake':inCenter ? 'education' : 'home'))) return true;
    this.clearHomeTask(role);
    this.preparations.delete(role);
    this.homeTasks.set(role,home);
    const actor = this.actors[role];
    const {route,station,pickup,program} = home;
    const study = command.type === 'study' ? MATERIAL_BY_ID.get(command.material) : undefined;
    const shelfReading=command.type==='furniture_use'&&command.action==='read_book';
    actor.root.position.set(route.from.x,0,route.from.z);
    const path = route.path.map(p => new THREE.Vector3(p.x,0,p.z));
    const current = () => this.homeTasks.get(role) === home;
    const arrive = () => {
      if (!current()) return;
      this.homeArrived.add(role);
      this.sanitaryArrivals.delete(role);
      if(residence){const s=residence.seat;actor.setResidentialSeat(s.position.x,s.position.z,s.position.y,s.yaw);return;}
      if(home.greeting){actor.setPose('idle');actor.faceTowards(new THREE.Vector3(home.greeting.guest.x,0,home.greeting.guest.z));return;}
      if(home.food)actor.hideFoodContainer();
      if (station === 'classroom' || station === 'lab' || station === 'workshop') {
        const { x, z } = stationById('education', station)!.center;
        const seatX = x + (role === 'vlad' ? -.63 : .63);
        const keys = station === 'lab' ? [new THREE.Vector3(seatX + .14, .91, z - .035),
          new THREE.Vector3(seatX - .14, .91, z - .035)] as const : undefined;
        actor.setFurniturePose(station === 'lab' ? 'work' : 'sit',
          new THREE.Vector3(seatX, role === 'vlad' ? -.28 : -.23, z + .64), Math.PI, keys);
        if(station==='lab')actor.playDomesticActivity('games');else actor.playStudyWorkbook();
        return;
      }
      if (station === 'studyLaptop') { this.laptopPose(role); return; }
      if (station === 'studyDesk') {
        const target=home.furniturePose;
        if(target)actor.setFurniturePose('work',
          new THREE.Vector3(target.x,target.y,target.z),target.yaw,this.placedDeskKeys(home.furnitureId));
        else this.applyFurniturePose(role,'desk','work');
        actor.playDomesticActivity('games');
        return;
      }
      if(station==='workCoffee'){
        const target=new THREE.Vector3().copy(WORK_COFFEE_DROP);
        actor.faceTowards(target);actor.playDomesticActivity('reach',target);
        if(command.type==='serve_work_drink')actor.carryHomeDrink(command.recipe,target);else actor.carryWorkCoffee(target);return;
      }
      if (station === 'studyPractice') { actor.playDomesticActivity('stretch'); return; }
      if (station === 'kitchenCook') {
        actor.faceTowards(cookingPan);
        actor.playActivity('cook',cookingPan,command.type==='cook'?command.recipe:undefined);
        if(command.type==='cook')this.kitchenEffects.recipe(command.recipe);
        this.kitchenCooking=true;
        this.cookingClock=0;
        return;
      }
      if (station === 'grill') {
        const target = new THREE.Vector3().copy(GRILL_WORK.target);
        actor.faceTowards(target);
        actor.playDomesticActivity('grill', target,command.type==='cook'?command.recipe:undefined);
        if (command.type === 'cook') {
          selectGrilledFood(this.yard.contents, command.recipe);
          this.activeGrillRecipe=command.recipe;
        }
        this.grillClock=0;
        this.grillCooking = true;
        return;
      }
      if (station === 'basin' || station === 'wcBasin' || station === 'shower' || station === 'toilet' || station === 'bathtub') {
        this.bathroomPose(role,station,command);
        if(command.type==='vanity_care'&&station!=='bathtub')actor.playVanity(command.care);
        if(command.type==='vanity_care'){const started=this.careElapsed.get(role);if(started!==undefined)actor.syncCareElapsed(started);if(station==='bathtub'&&this.inspected===role)this.careReframe=role;}
        return;
      }
      if(station==='furniture'){
        const pose=home.furniturePose;
        if(!pose)return;
        if(command.type==='furniture_use'&&(command.action==='poolFloat'||command.action==='poolSwim')){
          this.startPoolMotion(role,command.action,home);return;
        }
        if(command.type==='act'&&command.actionId==='bedPhone144'){
          actor.playBedPhone144(new THREE.Vector3(pose.x,pose.y,pose.z),pose.yaw);return;
        }
        if(home.furnitureSeat){
          actor.setFurniturePose('sit',new THREE.Vector3(pose.x,pose.y,pose.z),pose.yaw);
        }else if(command.type==='furniture_use'&&
          ['deskJournal','deskGames','vladOrder','vladStudy','alinaStudy','alinaConsult'].includes(command.action)){
          actor.setFurniturePose('work',new THREE.Vector3(pose.x,pose.y,pose.z),pose.yaw,this.placedDeskKeys(home.furnitureId));
        }else actor.faceTowards(new THREE.Vector3(pose.x,0,pose.z));
        if(command.type==='brew_coffee'&&command.seat||command.type==='cook'&&command.drinkSeat){actor.finishActivity();actor.playResortDrink(command.type==='cook'?0x9b6332:0x75462f,true);return;}
        if(command.type==='eat'&&command.drinkSeat){actor.playActivity('eat',undefined,command.recipe, true);return;}
        if(command.type==='eat'||command.type==='eat_takeout'){
          const table=this.household?.furnishing.placed.find(i=>i.id===home.furnitureId);
          const info=table&&FURNITURE_BY_ID.get(table.sku);
          if(table&&info){
            if(!home.furnitureSeat){actor.setPose('idle');actor.faceTowards(new THREE.Vector3(table.x,0,table.z));}
            const yaw=table.rotation*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
            const dx=pose.x-table.x,dz=pose.z-table.z,near=servingOffset(info.width,info.depth,dx*c-dz*s,dx*s+dz*c);
            const dish=command.type==='eat_takeout'?command.item:command.recipe;
            const plate=this.showMeal(role,table.x+near.x*c+near.z*s,info.height+.025,table.z-near.x*s+near.z*c,dish);
            actor.playActivity('eat',plate,dish);
          }
          return;
        }
        if(command.type==='vanity_care'){actor.playVanity(command.care);const started=this.careElapsed.get(role);if(started!==undefined)actor.syncCareElapsed(started);if(this.inspected===role)this.careReframe=role;return;}
        if(command.type==='read_book'||study?.channel==='book'){
          // Replacement shelves may have no pickup waypoint; a reader must
          // still open the correct prop on arrival.
          if(pickup===undefined)actor.carryBook(command.type==='read_book'?BOOKS[command.book][4]:'#507e76');
          actor.playDomesticActivity('read');
        }
        if(study?.channel==='practice')actor.playStudyWorkbook();
        if(command.type==='furniture_use'){
          if(command.action==='read_book'){actor.carryBook(BOOKS[command.book!][4]);actor.playDomesticActivity('read');}
          else if(['deskJournal','tablePlan'].includes(command.action))actor.playDomesticActivity('journal');
          else if(['deskGames','vladOrder','vladStudy','alinaStudy','alinaConsult'].includes(command.action))
            actor.playDomesticActivity('games');
          else if(isLeisureAction(command.action)){
            if(['buildCottage','buildCar'].includes(command.action)){
              const model=this.furnishingModels.get(command.furnitureId);
              if(model){this.hobbyWorks.set(role,{id:command.furnitureId,action:command.action,start:this.visualSeconds});actor.faceTowards(model.localToWorld(new THREE.Vector3(0,0,0)));actor.playDomesticActivity('modeling',model.localToWorld(new THREE.Vector3(.07,1.04,.04)));}
            }
            else if(command.action==='boardGame'||command.action==='chessGame')actor.playDomesticActivity('chess');
            else if(command.action==='dartsGame')actor.playDomesticActivity('darts');
            else if(command.action==='pingPong')actor.playDomesticActivity('pingPong');
            else if(command.action==='billiards')actor.playDomesticActivity('billiards');
          }
          else if(command.action==='tidy')actor.playDomesticActivity('tidy');
          else if(command.action==='sofaScroll')actor.playDomesticActivity('scrollPhone');
          else if(command.action==='sofaCall')actor.playDomesticActivity('phone');
          else if(command.action==='sofaMusic')actor.playDomesticActivity('watch');
        }
        if(home.consoleGame)actor.playConsole(home.consoleGame);
        else if(program){this.mediaFoodArrived.add(role);if(!this.playSofaFood(role,home))actor.watch(program==='horror'?-1:program==='comedy'?1:0);}
        return;
      }
      const seat = homeSeat(station,role);
      actor.setFurniturePose('sit',new THREE.Vector3().copy(seat.position),seat.yaw);
      if(station==='gardenSwing')actor.markParkSwing(this.yard.gardenSwingPivot.getWorldPosition(new THREE.Vector3()),HOME_GARDEN_SWING.seatTop);
      if(home.consoleGame)actor.playConsole(home.consoleGame);
      else if (program) {
        this.mediaFoodArrived.add(role);if(!this.playSofaFood(role,home))actor.watch(program === 'comedy' ? 1 : program === 'horror' ? -1 : 0);
      } else if (command.type === 'read_book' || study?.channel === 'book' || shelfReading) actor.playDomesticActivity('read');
      else if (study?.channel === 'practice') actor.playStudyWorkbook();
      else if(command.type==='brew_coffee'&&command.seat||command.type==='cook'&&command.drinkSeat){actor.finishActivity();actor.playResortDrink(command.type==='cook'?0x9b6332:0x75462f,true);}
      else if(command.type==='eat'&&command.drinkSeat){actor.playActivity('eat',undefined,command.recipe,true);}
      else if(station==='table'&&(command.type==='eat'||command.type==='eat_takeout')){
        const dish=command.type==='eat_takeout'?command.item:command.recipe;
        const plate=this.showMeal(role,seat.position.x+(role==='vlad'?-.59:.59),DINING_TOP+.014,seat.position.z,dish);
        actor.playActivity('eat',plate,dish);
      }
      else if (station === 'yardTable' && command.type === 'eat') {
        const point=this.showMeal(role, seat.position.x, DINING_TOP, HOME_PLACEMENTS.yardTable.z + .22, command.recipe);
        actor.playActivity('eat',point,command.recipe);
      }
      else if (command.type === 'act') {
        if(command.actionId==='yardHookahSolo'){actor.playPartnerGesture('yardHookah',true,new THREE.Vector3().copy(LOUNGE_HOOKAH));return;}
        const motion = DOMESTIC_MOTIONS[command.actionId];
        if (motion) actor.playDomesticActivity(motion);
      }
    };
    if((command.type==='movie'||command.type==='youtube')&&home.food&&pickup!==undefined){
      const food=home.food;const carry=()=>{if(!current())return;actor.walkPath(path.slice(pickup),arrive);if(isHomeDrink(food))actor.carryHomeDrink(food as RecipeId);else actor.carryFoodContainer();};
      const take=()=>{if(!current())return;const top=this.household?diningSurface(this.household):undefined;if(top){const target=new THREE.Vector3(top.x,top.height+.12,top.z);actor.faceTowards(target);actor.playDomesticActivity('reach',target);}else actor.playDomesticActivity('reach');this.preparations.set(role,{remaining:(home.pickupMs??650)/1000,next:carry});};
      if(pickup>0)actor.walkPath(path.slice(0,pickup),take);else take();
    }else if(command.type==='eat'&&command.drinkSeat&&pickup!==undefined){
      const carry=()=>{if(!current())return;actor.walkPath(path.slice(pickup),arrive);actor.carryHomeDrink(command.recipe);};
      const take=()=>{if(!current())return;const top=this.household?diningSurface(this.household):undefined;if(top){const target=new THREE.Vector3(top.x,top.height+.12,top.z);actor.faceTowards(target);actor.playDomesticActivity('reach',target);}else actor.playDomesticActivity('reach');this.preparations.set(role,{remaining:(home.pickupMs??650)/1000,next:carry});};
      if(pickup>0)actor.walkPath(path.slice(0,pickup),take);else take();
    }else if((command.type==='brew_coffee'&&command.seat||command.type==='cook'&&command.drinkSeat)&&pickup!==undefined){
      const carry=()=>{if(!current())return;actor.walkPath(path.slice(pickup),arrive);if(command.type==='cook')actor.carryHomeDrink(command.recipe);else actor.carryWorkCoffee();};
      const prepare=()=>{if(!current())return;const target=new THREE.Vector3().copy(command.type==='cook'?KITCHEN_WORK.tea.target:KITCHEN_WORK.coffee.target);actor.faceTowards(target);actor.playDomesticActivity(command.type==='cook'?'tea':'coffee',target);this.preparations.set(role,{remaining:(home.pickupMs??6500)/1000,next:carry});};
      if(pickup>0)actor.walkPath(path.slice(0,pickup),prepare);else prepare();
    }else if(station==='workCoffee'&&pickup!==undefined){
      const carry=()=>{if(!current())return;actor.walkPath(path.slice(pickup),arrive);if(command.type==='serve_work_drink')actor.carryHomeDrink(command.recipe);else actor.carryWorkCoffee();};
      const prepare=()=>{
        if(!current())return;
        if(!home.pickupMs){carry();return;}
        const top=command.type==='serve_work_drink'&&this.household?diningSurface(this.household):undefined;
        const target=top?new THREE.Vector3(top.x,top.height+.12,top.z):new THREE.Vector3().copy(KITCHEN_WORK.coffee.target);
        actor.faceTowards(target);actor.playDomesticActivity(top?'reach':'coffee',target);
        this.preparations.set(role,{remaining:home.pickupMs/1000,next:carry});
      };
      if(pickup>0)actor.walkPath(path.slice(0,pickup),prepare);else prepare();
    }else if(pickup!==undefined&&station==='kitchenCook'){
      actor.walkPath(path.slice(0,pickup),()=>{
        if(!current())return;
        const fridge=stationById('home','fridge')!;
        actor.faceTowards(new THREE.Vector3(fridge.center.x,0,fridge.center.z));
        this.openStorage('fridge',role);
        actor.playDomesticActivity('reach');
        this.preparations.set(role,{remaining:(home.pickupMs??0)/1000,next:()=>{
          this.closeStorage(role); if(current())actor.walkPath(path.slice(pickup),arrive);
        }});
      });
    }else if (pickup !== undefined && (command.type === 'read_book' || study?.channel === 'book' || shelfReading)) {
      const takeBook = () => {
        if (!current()) return;
        actor.carryBook(command.type === 'read_book' ? BOOKS[command.book][4] : command.type==='furniture_use'&&command.action==='read_book'?BOOKS[command.book!][4]:'#507e76');
        actor.walkPath(path.slice(pickup),arrive);
      };
      const reach = () => {
        if (!current()) return;
        if (!home.pickupMs) { takeBook(); return; }
        const shelf = HOME_PLACEMENTS.bookcase;
        const target = new THREE.Vector3(shelf.x-.29,1.23,shelf.z);
        actor.faceTowards(target);
        actor.playDomesticActivity('reach',target);
        this.preparations.set(role,{remaining:home.pickupMs/1000,next:takeBook});
      };
      if (pickup) actor.walkPath(path.slice(0,pickup),reach);
      else reach();
    } else {
      if(Object.hasOwn(BATH_FIXTURES,station)){const goal=path.at(-1)??new THREE.Vector3(route.from.x,0,route.from.z);this.sanitaryArrivals.set(role,{home,goal,arrive});}
      actor.walkPath(path,arrive);
    }
    return true;
  }

  activateHomeTask(role: CharacterId,elapsedMs=0): void {
    this.seaActivities.activate(role,elapsedMs);
    const snow=this.snowSessions.get(role);
    if(snow){snow.clock={elapsed:Math.max(0,elapsedMs/1000),last:performance.now()};this.beginSnowSession(role);}

    const consumable=this.pendingConsumables.get(role);if(consumable){consumable.active=true;if(consumable.arrived){this.pendingConsumables.delete(role);consumable.start();}}
    if(this.agilityGatedRole===role&&this.agilityWaiting){this.agilityWaiting.releaseAt=this.visualSeconds+Math.max(0,8-elapsedMs/1000);this.parkDogUntil=this.visualSeconds+30;}
    const salon=this.remote?.root.userData.salonAction;if(salon?.role===role){salon.clock={elapsed:Math.max(0,elapsedMs/1000),last:performance.now()};salon.elapsed=salon.clock.elapsed;this.actors[role].syncSalonElapsed(salon.elapsed);}
    const groom=this.remote?.root.userData.groomAction;if(groom?.role===role){groom.clock={elapsed:Math.max(0,elapsedMs/1000),last:performance.now()};groom.elapsed=groom.clock.elapsed;}
    const home = this.homeTasks.get(role);
    const arrival=this.sanitaryArrivals.get(role);if(arrival&&arrival.home===home)arrival.activeAt=performance.now()-Math.max(0,elapsedMs);
    if(home?.station==='wcBasin'||home?.station==='basin')this.sanitaryPhase.set(role,{elapsed:Math.max(0,elapsedMs/1000),last:performance.now()});
    if(home?.vanityCare||home?.station==='bathtub'){const elapsed=Math.max(0,elapsedMs/1000);this.careElapsed.set(role,elapsed);this.actors[role].syncCareElapsed(elapsed);}
    const pair=this.pairStages.get(role);
    if(pair) {
      pair.active=true;
      if(home?.pair&&['gift','holidayCelebrate','holidayDecorate'].includes(home.pair.motion))pair.giftClock={elapsed:Math.max(0,elapsedMs/1000),last:performance.now()};
      if(home?.pair?.motion==='resortMedia'&&this.remote)this.remote.root.userData.resortMedia={id:home.pair.item,roles:['vlad','alina'],started:this.visualSeconds-elapsedMs/1000,match:home.consoleMatch};
      if(home?.pair?.motion==='venue'&&isVenueGame(home.pair.item)&&home.consoleMatch&&this.remote)this.remote.root.userData.venuePlay={game:home.pair.item,match:home.consoleMatch,started:this.visualSeconds-elapsedMs/1000};
      else if(home?.consoleGame)this.homeEffects.console(role,home.consoleGame,this.visualSeconds-elapsedMs/1000,home.consoleMatch);
      if(home?.pair?.item==='pingPong'&&this.tennisStarted===null)this.tennisStarted=this.visualSeconds-elapsedMs/1000;
      if(pair.action==='parkBadminton'&&this.badmintonStarted===null)this.badmintonStarted=this.visualSeconds-elapsedMs/1000;
      this.playPair(role);
      this.playPair(role==='vlad'?'alina':'vlad');
      return;
    }
    if(home?.consoleGame)this.homeEffects.console(role,home.consoleGame,this.visualSeconds-elapsedMs/1000,home.consoleMatch);
    if(home?.food){this.mediaFoodStarted.set(role,this.visualSeconds-elapsedMs/1000);this.playSofaFood(role,home);}
    if (home?.program) this.homeEffects.television(role,home.program,home.lesson,home.mediaSelection,this.visualSeconds-elapsedMs/1000-(home.mediaOffset??0));
  }

  private startPair(role:CharacterId,action:string,home:HomePresentation):boolean {
    const pair=home.pair!;
    if(this.place!==pair.place)return true;
    this.clearHomeTask(role);
    this.preparations.delete(role);
    this.homeTasks.set(role,home);
    const stage={arrived:false,active:false,playing:false,action};
    this.pairStages.set(role,stage);
    const actor=this.actors[role];
    actor.root.position.set(home.route.from.x,0,home.route.from.z);
    const route=home.route.path.map(p=>new THREE.Vector3(p.x,0,p.z));
    const arrived=()=>{
      if(this.pairStages.get(role)!==stage)return;
      stage.arrived=true;this.homeArrived.add(role);
      if(pair.motion==='breakfastReceive'&&home.furniturePose){const p=home.furniturePose;actor.setFurniturePose('sit',new THREE.Vector3(p.x,p.y,p.z),p.yaw);}
      this.playPair(role);
      this.playPair(role==='vlad'?'alina':'vlad');
    };
    const walk=()=>{
      if(home.pickup!==undefined) {
        actor.walkPath(route.slice(0,home.pickup),()=>{
          if(this.pairStages.get(role)!==stage)return;
          if(pair.motion==='breakfastServe'){actor.faceTowards(cookingPan);actor.playActivity('cook',cookingPan,pair.item as RecipeId);this.kitchenEffects.recipe(pair.item as RecipeId);this.kitchenCooking=true;this.cookingClock=0;this.preparations.set(role,{remaining:(home.pickupMs??0)/1000,next:()=>{if(this.pairStages.get(role)!==stage)return;actor.finishActivity();this.kitchenCooking=false;actor.carryFoodContainer();actor.walkPath(route.slice(home.pickup),arrived);}});return;}
          if(pair.carry==='food'){
            const top=this.household?diningSurface(this.household):undefined;
            const target=top?new THREE.Vector3(top.x,top.height+.12,top.z):undefined;
            if(target)actor.faceTowards(target);
            actor.playDomesticActivity('reach',target);
            this.preparations.set(role,{remaining:(home.pickupMs??600)/1000,next:()=>{
              if(this.pairStages.get(role)!==stage)return;
              actor.walkPath(route.slice(home.pickup),arrived);
              if(isHomeDrink(pair.item))actor.carryHomeDrink(pair.item as RecipeId);else actor.carryFoodContainer();
            }});return;
          }
          if(pair.carry==='book')actor.carryBook(BOOKS[pair.item as keyof typeof BOOKS]?.[4]??'#688e7c');
          if(pair.carry==='plate')actor.carryDirtyPlate();
          this.preparations.set(role,{remaining:(home.pickupMs??0)/1000,next:()=>actor.walkPath(route.slice(home.pickup),arrived)});
        });
      }else actor.walkPath(route,arrived);
    };
    const seated=this.household&&pair.place==='cafe'&&pair.station&&cafeSeatAt(this.household,role)?.id===pair.station;
    if(seated||this.household?.characters[role].pose==='sit'&&home.route.path.length===0&&(pair.seat==='sofa'||home.furnitureSeat)) {arrived();return true;}
    actor.setPose('idle');
    if(pair.offsetMs) this.preparations.set(role,{remaining:pair.offsetMs/1000,next:walk});
    else walk();
    return true;
  }

  private arenaTargetSeen:Partial<Record<CharacterId,string>>={};
  syncArenaTarget(match:import('../shared/manualTableGames').TableMatch){if(this.place!=='venue'||!(match.game==='gallery'||match.game==='archery'||match.game==='darts'&&match.item==='arena-darts'))return;for(const role of ['vlad','alina'] as const){const pair=this.homeTasks.get(role)?.pair;if(!pair||!['venueDarts','venueGallery','venueArchery'].includes(pair.item??'')||!this.pairStages.get(role)?.playing)continue;const last=match.game==='archery'?match.flight??match.hits.at(-1):match.hits.at(-1),key=match.id+':'+match.sequence+':'+(match.game==='archery'&&match.flight?'flight':'hit');const release=!!last&&last.role===role&&this.arenaTargetSeen[role]!==key&&(match.game!=='archery'||!!match.flight);if(release)this.arenaTargetSeen[role]=key;this.actors[role].syncArenaTarget(!match.finished&&match.turn===role&&(match.game!=='archery'||!match.flight),match.game==='archery'&&match.drawAt!==undefined?Math.min(1,(match.tick-match.drawAt)/22):0,release);}}
  syncArenaGladiator(match:import('../shared/manualTableGames').TableMatch){if(match.game!=='gladiator'||this.place!=='venue')return;for(const role of ['vlad','alina'] as const){if(this.homeTasks.get(role)?.pair?.item!=='venueGladiator'||!this.pairStages.get(role)?.playing)continue;const p=match.arena.players[role];this.actors[role].syncArenaGladiator(p.balance,p.move,match.arena.fallen.includes(role));}}
  private arenaDanceSeen:Partial<Record<CharacterId,string>>={};
  syncArenaDance(match:import('../shared/manualTableGames').TableMatch){if(match.game!=='dance'||this.place!=='venue')return;for(const role of ['vlad','alina'] as const){if(this.homeTasks.get(role)?.pair?.item!=='venueDance'||!this.pairStages.get(role)?.playing)continue;const grades=match.players[role].grades;let i=grades.length-1;while(i>=0&&grades[i]===null)i--;if(i<0)continue;const key=match.id+':'+i;if(this.arenaDanceSeen[role]===key)continue;this.arenaDanceSeen[role]=key;if(!match.finished&&grades[i]!=='miss'&&Math.abs(match.tick-match.chart[i].tick)<=7)this.actors[role].playArenaDanceStep(match.chart[i].lane);}}
  private playPair(role:CharacterId):void {
    const stage=this.pairStages.get(role), home=this.homeTasks.get(role), pair=home?.pair;
    if(!stage?.active||!stage.arrived||stage.playing||!pair)return;
    const other=role==='vlad'?'alina':'vlad', opposite=this.pairStages.get(other);
    if((isSeaAction(pair.item)||isSnowAction(pair.item)||isResortCraft(pair.item)||isContact(pair.motion)||pair.motion==='holidayDecorate'||pair.motion==='holidayCelebrate'||pair.motion==='console'||pair.motion==='resortMedia'||(pair.motion==='venue'||pair.motion==='venueManual')||pair.motion==='badminton'||pair.item==='pingPong')&&opposite&&(!opposite.active||!opposite.arrived))return;
    stage.playing=true;
    const actor=this.actors[role], partner=this.actors[other];
    const focus=pair.target?new THREE.Vector3(pair.target.x,0,pair.target.z):undefined;
    if(pair.motion==='bedRest'&&home.furniturePose){const p=home.furniturePose;actor.setFurniturePose('idle',new THREE.Vector3(p.x,p.y,p.z),p.yaw);}
    else if(home.furniturePose&&home.furnitureSeat){const p=home.furniturePose;actor.setFurniturePose('sit',new THREE.Vector3(p.x,p.y,p.z),p.yaw);}
    else if(pair.seat) {
      const seat=homeSeat(pair.seat,role);
      actor.setFurniturePose('sit',new THREE.Vector3().copy(seat.position),seat.yaw);
      if(pair.seat==='gardenSwing')actor.markParkSwing(this.yard.gardenSwingPivot.getWorldPosition(new THREE.Vector3()),HOME_GARDEN_SWING.seatTop);
    }else if(pair.station){
      const station=stationById(this.place,pair.station);
      if(station&&station.action.kind!=='badminton')this.sitAt(role,station);
      else if(focus)actor.faceTowards(focus);
    }else if(focus)actor.faceTowards(focus);
    if(pair.place==='lake'&&pair.item==='lakeGatherMushrooms'){actor.playLakeGather();return;}
    if(pair.place===SEA_PLACE&&isSeaAction(pair.item)){
      this.seaActivities.arrive(role);
      return;
    }
    if(pair.place==='snow-valley'&&isSnowAction(pair.item)){
      const snow=this.snowSessions.get(role);
      if(snow){snow.arrived=true;this.beginSnowSession(role);}
      return;
    }
    if(pair.place==='resort'&&isResortCraft(pair.item)){this.startResortCraft(role,pair.item,true);return;}
    if(pair.place==='resort'&&pair.motion==='sitTalk'&&home.furniturePose){
      const p=home.furniturePose;
      if(pair.item==='resortFloatingBreakfast'){this.startFloatingBreakfast(role);return;}
      if(pair.item==='resortLounger'||pair.item==='resortCabana'||isResortMassage(pair.item)){actor.setFurniturePose('idle',new THREE.Vector3(p.x,p.y,p.z),p.yaw);actor.snapFurnitureOffset();actor.playDomesticActivity(isResortMassage(pair.item)?'spaMassage':'spaRecline');if(isResortMassage(pair.item)&&this.remote)(this.remote.root.userData.resortMassageKinds??={})[role]=pair.item;return;}
      const seat=pair.item==='resortTub'?.50:pair.item==='resortSauna'?RESORT_SAUNA_SEAT.top:pair.item==='resortJacuzzi'?.45:pair.item==='resortSwing'?.58:pair.item==='resortDining'||pair.item==='resortRest'?.51:.45;
      actor.setSpaSeat(p.x,p.z,seat,p.yaw);
      if(this.remote&&(pair.item==='resortTub'||pair.item==='resortSauna'))(this.remote.root.userData.resortWellness??={})[role]=pair.item;
      if(this.remote&&pair.item==='resortJacuzzi')(this.remote.root.userData.resortJacuzziRoles??={})[role]=true;
      if(pair.item==='resortSauna'){actor.playDomesticActivity('resortSauna');return;}
      if(pair.item==='resortSwing'){const pivot=this.remote?.stations.get('resort-swing')?.getObjectByName('resort-swing-pivot');if(pivot)actor.markParkSwing(pivot.getWorldPosition(new THREE.Vector3()),.58);}
    }
    if(pair.place==='resort'&&isResortAction(stage.action)&&pair.motion==='sitTalk')return;
    const leads=pair.from===role;
    switch(pair.motion){
      case 'breakfastServe':actor.hideFoodContainer();actor.playPartnerGesture('talk',true);break;
      case 'breakfastReceive':{if(!home.furniturePose)break;const p=home.furniturePose;const tray=new THREE.Vector3(0,0,.40).applyAxisAngle(new THREE.Vector3(0,1,0),p.yaw);const plate=this.showMeal(role,p.x+tray.x,p.y+.83,p.z+tray.z,pair.item as RecipeId);const serving=this.meals.get(role)!;serving.rotation.y=p.yaw;serving.getObjectByName('Breakfast tray')!.visible=!isHomeDrink(home.food);actor.playActivity('eat',plate,pair.item as RecipeId);break;}
      case 'resortMedia':{const d=resortMedia(pair.item);if(d?.game)actor.playConsole(d.game);else actor.watch(0);break;}
      case 'venueManual':{actor.setPose('idle');if(pair.item==='venueDance'){const s=stationById('venue','arena-dance')!;actor.setFurniturePose('idle',new THREE.Vector3(s.center.x+(role==='vlad'?-1.65:1.65),.23,s.center.z-.16),0);actor.snapFurnitureOffset();delete this.arenaDanceSeen[role];}else if(pair.item==='venueGladiator'){const s=stationById('venue','arena-gladiator')!;actor.beginArenaGladiator(new THREE.Vector3(s.center.x+(role==='vlad'?-1.25:1.25),.755,s.center.z));}else if(['venueDarts','venueGallery','venueArchery'].includes(pair.item??'')){const kind=pair.item==='venueDarts'?'darts':pair.item==='venueGallery'?'gallery':'archery',s=stationById('venue','arena-'+kind)!;actor.beginArenaTarget(kind,new THREE.Vector3(s.approach.x+(role==='vlad'?-1:1)*(kind==='archery'?2.30:1.03),0,s.approach.z));delete this.arenaTargetSeen[role];}else if(focus)actor.faceTowards(focus);break;}
      case 'venue':{
        if(pair.item==='venueUfc')actor.playConsole('ufc6');
        else if(pair.item==='venueBowling')actor.playDomesticActivity('venueBowl');
        else if(pair.item==='venueHockey'){const s=stationById('venue','venue-hockey')!,side=role==='vlad'?-1:1;actor.setFurniturePose('idle',new THREE.Vector3(s.center.x,0,s.center.z+side*1.57),side<0?0:Math.PI);actor.playDomesticActivity('venueHockey');}
        else if(pair.item==='venueBilliards'){const s=stationById('venue','venue-billiards')!,side=role==='vlad'?-1:1;actor.setFurniturePose('idle',new THREE.Vector3(s.center.x,0,s.center.z+side*1.15),side<0?0:Math.PI);actor.playDomesticActivity('venueCue');}
        else if(pair.item==='venueJenga')actor.playDomesticActivity('venueJenga');
        else if(pair.item==='venueUno')actor.playDomesticActivity('venueCards');
        break;
      }
      case 'leisure':{
        if(pair.item==='poolFloat'||pair.item==='poolSwim'){this.startPoolMotion(role,pair.item,home);break;}
        if(pair.item==='boardGame'||pair.item==='chessGame')actor.playDomesticActivity('chess');
        else if(pair.item==='dartsGame')actor.playDomesticActivity('darts');
        else if(pair.item==='pingPong'){
          const model=home.furnitureId===undefined?undefined:this.furnishingModels.get(home.furnitureId);
          if(model){const side=role==='vlad'?-1:1;actor.root.rotation.y=model.rotation.y+(side>0?Math.PI:0);}
          actor.playDomesticActivity('pingPong');
        }
        else if(pair.item==='billiards')actor.playDomesticActivity('billiards');
        break;
      }
      case 'badminton':if(focus)actor.faceTowards(new THREE.Vector3(actor.root.position.x,0,focus.z));actor.playDomesticActivity('badminton');break;
      case 'chess':actor.playDomesticActivity('chess');break;
      case 'stroll':
        actor.walkPath((pair.stroll??[]).map(p=>new THREE.Vector3(p.x,0,p.z)),()=>actor.playPartnerGesture('talk',leads));break;
      case 'console':if(home.consoleGame)actor.playConsole(home.consoleGame);break;
      case 'watch':
        actor.watch(home?.program==='comedy'?1:home?.program==='horror'?-1:0);
        this.homeEffects.television(role,home?.program,home?.lesson);break;
      case 'read':actor.playDomesticActivity('read');break;
      case 'cook':
        actor.faceTowards(cookingPan);
        actor.playActivity('cook',cookingPan,pair.item as RecipeId|undefined);
        if(pair.item)this.kitchenEffects.recipe(pair.item as RecipeId);
        this.kitchenCooking=true;this.cookingClock=0;break;
      case 'grill':
        actor.playDomesticActivity('grill',new THREE.Vector3().copy(GRILL_WORK.target),pair.item as RecipeId|undefined);
        if(pair.item){
          selectGrilledFood(this.yard.contents,pair.item as RecipeId);
          this.activeGrillRecipe=pair.item as RecipeId;
        }
        this.grillClock=0;
        this.grillCooking=true;break;
      case 'prep': {
        // During cooperative cooking the helper prepares ingredients at a
        // separate counter (or the garden table), not in empty air beside
        // the cook. Keep both residents at their server-assigned stations.
        const prepTarget=pair.item&&isGrillRecipe(pair.item as RecipeId)
          ? new THREE.Vector3(HOME_PLACEMENTS.yardTable.x,DINING_TOP+.045,HOME_PLACEMENTS.yardTable.z)
          : new THREE.Vector3().copy(KITCHEN_WORK.wash.target);
        actor.faceTowards(prepTarget);
        actor.playDomesticActivity('prep',prepTarget,pair.item as RecipeId|undefined);
        break;
      }
      case 'wash':actor.playDomesticActivity('dishes',new THREE.Vector3().copy(KITCHEN_WORK.dishes.target));break;
      case 'serve':
        actor.carryDirtyPlate();
        actor.playDomesticActivity('reach',focus?.setY(.95));break;
      case 'unpack':actor.playDomesticActivity('tidy');break;
      case 'eat':{
        if((pair.seat==='table'||home.furnitureSeat)&&isHomeDrink(pair.item)){
          actor.hideFoodContainer();this.meals.get(role)!.visible=false;
          const placed=home.furnitureId!==undefined?this.household?.furnishing.placed.find(i=>i.id===home.furnitureId):undefined;
          const top=placed?FURNITURE_BY_ID.get(placed.sku)?.height??DINING_TOP:DINING_TOP;
          actor.playHomeTableDrink144(pair.item as RecipeId,top);break;
        }
        if(pair.seat==='pergola'&&pair.carry==='food'){
          actor.hideFoodContainer();this.meals.get(role)!.visible=false;
          if(isHomeDrink(pair.item))actor.playActivity('eat',undefined,pair.item as RecipeId,true);
          else actor.playCampMeal(pair.item as RecipeId|TakeoutId,pair.item as RecipeId|TakeoutId);
          break;
        }
        const table=home.furnitureId!==undefined&&this.household?.furnishing.placed.find(i=>i.id===home.furnitureId);
        if(table&&home.furniturePose){
          const info=FURNITURE_BY_ID.get(table.sku)!;const yaw=table.rotation*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
          const dx=home.furniturePose.x-table.x,dz=home.furniturePose.z-table.z,near=servingOffset(info.width,info.depth,dx*c-dz*s,dx*s+dz*c);
          const plate=this.showMeal(role,table.x+near.x*c+near.z*s,info.height+.025,table.z-near.x*s+near.z*c,pair.item as RecipeId|TakeoutId);
          actor.playActivity('eat',plate,pair.item as RecipeId);break;
        }
        if(pair.seat){
          const seat=homeSeat(pair.seat,role).position;
          const x=pair.seat==='yardTable'?seat.x:seat.x+(role==='vlad'?-.59:.59);
          const plate=this.showMeal(role,x,DINING_TOP+.014,pair.seat==='table'?seat.z:seat.z-.14,pair.item as RecipeId|undefined);
          actor.playActivity('eat',plate,pair.item as RecipeId|undefined,this.place==='park');
        }else if(pair.station) {
          const site=stationById(this.place,pair.station)!;
          const plate=this.showMeal(role,site.center.x+(role==='vlad'?-.40:.40),site.action.kind==='picnic'?.21:1.01,site.center.z-.10,pair.item as CafeItem|RecipeId|TakeoutId|undefined);
          if(this.place==='cafe'&&this.playCafeDrink(role,pair.item))this.meals.get(role)!.visible=false;
          else actor.playActivity('eat',plate,pair.item as RecipeId|CafeItem|undefined,this.place==='park');
        }break;
      }
      case 'feed': {
        const bowl=pair.pet&&pair.pet in PETS?(this.household?feedingStation(this.household.furnishing,pair.pet as PetId).point:PETS[pair.pet as PetId].bowl):undefined;
        if(leads&&bowl)actor.playPetActivity('feed',new THREE.Vector3(bowl.x,.28,bowl.z));
        else actor.playPartnerGesture('listen',false);
        break;
      }
      case 'pet':{
        const action=stage.action==='petPlay'?'play':stage.action==='petBrush'?'brush':'pet';
        const pet=pair.pet&&pair.pet in this.pets?this.pets[pair.pet as PetId]:undefined;
        const petContact=pet ? (target:THREE.Vector3,stroke?:number)=>pet.coatContact(target,stroke) : undefined;
        if(leads) {
          actor.playPetActivity(action,petContact);
          pet?.react(action,role);
        } else {
          // Two human players take turns; otherwise the helper stood motionless
          // throughout the entire "brush together" action.
          actor.playPartnerGesture('listen',false);
          this.preparations.set(role,{remaining:stage.action==='petBrush'?4.2:3.3,next:()=>{
            if(this.pairStages.get(role)!==stage)return;
            partner.finishActivity();
            if(stage.action==='petBrush')partner.playPartnerGesture('listen',true);
            actor.playPetActivity(action,petContact);
            pet?.react(action,role);
          }});
        }
        break;
      }
      case 'highFive':
        actor.playGesture('highFive',actor.root.position.clone().lerp(partner.root.position,.5).setY(1.59));break;
      case 'holidayDecorate':case 'holidayCelebrate':actor.playHolidayProp(stage.action,leads);actor.syncGiftElapsed(stage.giftClock?advanceActiveVisualClock(stage.giftClock,performance.now(),this.paused):0);break;
      case 'gift':actor.playGift(stage.action,leads,actor.root.position.clone().lerp(partner.root.position,.5).setY(1.06));actor.syncGiftElapsed(stage.giftClock?advanceActiveVisualClock(stage.giftClock,performance.now(),this.paused):0);break;
      case 'sofaMassage':actor.playPartnerGesture('sofaMassage',leads,undefined,partner);break;
      case 'hands':case 'slowDance':
        actor.playPartnerGesture(pair.motion,leads,actor.root.position.clone().lerp(partner.root.position,.5).setY(pair.motion==='hands'?.99:1.20));break;
      case 'hair':case 'shoulder':
        actor.playPartnerGesture(pair.motion,leads,actor.root.position.clone().lerp(partner.root.position,.82).setY(pair.motion==='hair'?1.61:1.27));break;
      case 'yardHookah':actor.playPartnerGesture('yardHookah',leads,new THREE.Vector3().copy(LOUNGE_HOOKAH),partner);break;
      case 'teaTogether':case 'sofaLean':case 'sofaHands':case 'sofaKiss':case 'sofaHug':case 'bedRest':case 'cuddle':
        actor.playPartnerGesture(pair.motion,leads,undefined,partner);break;
      case 'hug':case 'closeHug':
        actor.playPartnerGesture(pair.motion,leads,undefined,partner);break;
      default:actor.playPartnerGesture(pair.motion,leads);
    }
  }

  private beginSnowSession(role:CharacterId){
    const session=this.snowSessions.get(role);
    if(!session?.arrived||!session.clock||session.started||this.place!=='snow-valley')return;
    if(snowNeedsDog(session.action)&&!this.homeArrived.has(role))return;
    session.started=true;
    const d=snowActivity(session.action),site=SNOW_LAYOUT[d.facility],actor=this.actors[role],side=snowLane(role);
    const x=site.x,z=site.z;
    const target=new THREE.Vector3(x,0,z);
    actor.faceTowards(target);
    if(d.mode==='tube'){
      actor.setFurniturePose('idle',actor.root.position.clone(),0);
      actor.playDomesticActivity('snowTube');
    }else if(d.mode==='skate'){
      actor.setFurniturePose('idle',actor.root.position.clone(),Math.PI);
      actor.snowSkateStage(false);
      actor.playDomesticActivity('snowSkate');
    }else if(d.mode==='walk'){
      const f=snowDogWalkFrame(role,0);
      actor.setFurniturePose('idle',new THREE.Vector3(f.x,0,f.z),f.yaw);
      if(session.action==='snowDogWalk'){
        this.pets.verdell.stop();
        this.snowPetModes.verdell='snowDogWalk:active';
      }
    }else if(d.mode==='angel'){
      actor.setFurniturePose('idle',new THREE.Vector3(3.55,.14,-4.1),Math.PI);
      actor.playDomesticActivity('snowAngel');
    }else if(d.mode==='build'||d.mode==='snowball'){
      actor.setFurniturePose('idle',new THREE.Vector3(x+side*(d.mode==='build'?.63:1.55),0,z+.31),side<0?Math.PI/2:-Math.PI/2);
      actor.playDomesticActivity(d.mode==='build'?'snowPack':'snowToss');
    }else if(d.mode==='tub'){
      actor.setSpaSeat(x+side*.52,z-.56,SNOW_TUB.seat,0);
      actor.playDomesticActivity('snowTubRest');
    }else if(session.action==='snowDogSnow'||session.action==='snowPetStroke'||session.action==='snowPetTreat'){
      const dog=this.pets.verdell;
      actor.faceTowards(this.pets.verdell.root.position);
      actor.playPetActivity(session.action==='snowPetTreat'?'treat':session.action==='snowDogSnow'?'play':'pet',
        (point,stroke)=>dog.coatContact(point,stroke),session.action==='snowDogSnow');
    }else if(d.mode==='sleep'){
      actor.setFurniturePose('sleep',new THREE.Vector3(x+side*SNOW_BED_CONTACT.lane,SNOW_BED_CONTACT.anchorY,z+SNOW_BED_CONTACT.footZ),0);
    }else if(d.mode==='shower'){
      actor.setFurniturePose('idle',new THREE.Vector3(x,SNOW_BATH_CONTACT.showerFloor,z),Math.PI);
      actor.playDomesticActivity('shower');
    }else if(d.mode==='bath'||d.mode==='toilet'){
      actor.setSpaSeat(x+(d.mode==='bath'?-.32:0),z,d.mode==='bath'?SNOW_BATH_CONTACT.seat:SNOW_BATH_CONTACT.toiletSeat,d.mode==='bath'?Math.PI/2:0);
      actor.playDomesticActivity(d.mode);
    }else if(d.mode==='wash'){
      actor.playDomesticActivity(session.action==='snowTeeth'?'teeth':'washHands',target.setY(SNOW_BATH_CONTACT.basinTop));
    }else if(d.mode==='sit'||d.mode==='read'||d.mode==='eat'){
      const hearth=d.facility==='hearth',lookout=d.facility==='lookout',cafe=d.facility==='cafe';
      if(d.game){
        actor.setSpaSeat(x+side*.57,z,.57,Math.PI);
        actor.playConsole(d.game);
      }else{
      actor.setSpaSeat(x+side*(hearth?.61:.46),z+(hearth?.46:lookout?-.11:cafe?.91:.61),hearth?SNOW_BATH_CONTACT.sofaSeat:lookout?.46:.545,Math.PI);
      const meal=this.household&&snowMeal(this.household);
      const order=this.household?.world.snowValley?.orders[role];
      const item=order&&SNOW_MENU[order.item],dish=d.meal?meal?.dishes[0]:item&&'recipe' in item?item.recipe:undefined;
      if(d.mode==='read')actor.playDomesticActivity('read');
      else if(d.mode==='eat'&&dish){
        const serving=d.delivery?snowServingPoint(d.delivery,role):{x:x+side*.44,y:.85,z};
        const plate=this.showMeal(role,serving.x,serving.y+.012,serving.z,dish);
        actor.playActivity('eat',plate,dish,true);
      }else if(d.mode==='eat'&&item&&'color' in item)actor.playRestDrink(item.color,true,'tea');
      else actor.playDomesticActivity('watch');
      }
    }else actor.playDomesticActivity('reach',target.setY(1.05));
    if(d.mode==='tub'&&d.delivery){
      const o=this.household?.world.snowValley?.orders[role],item=o&&SNOW_MENU[o.item];
      if(item&&'color' in item)actor.playRestDrink(item.color,true,'tea');
    }
    const partner=session.paired?this.actors[role==='vlad'?'alina':'vlad']:undefined;
    if(session.social==='snowTogetherHug')actor.playPartnerGesture('sofaHug',role==='vlad',undefined,partner);
    if(session.social==='snowTogetherKiss'){
      actor.setFurniturePose('idle',new THREE.Vector3(x+side*.37,0,z+.81),side<0?Math.PI/2:-Math.PI/2);
      actor.playPartnerGesture('kiss',role==='vlad',undefined,partner);
    }
    if(session.social==='snowTogetherTalk')actor.playPartnerGesture(role==='vlad'?'talk':'listen',role==='vlad',undefined,partner);
    actor.snapFurnitureOffset();
  }

  private snowDogContactPoint(role:CharacterId){
    const session=this.snowSessions.get(role);
    if(session?.action==='snowDogWalk'){
      const f=snowDogWalkFrame(role,0);return new THREE.Vector3(f.dogX,0,f.dogZ);
    }
    const p=this.actors[role].root.position;
    return new THREE.Vector3(p.x-.60,0,p.z-.37);
  }

  private animateSnowResident(role:CharacterId,actor:Actor,now:number){
    const session=this.snowSessions.get(role);
    if(!session?.started||!session.clock)return;
    const elapsed=advanceActiveVisualClock(session.clock,now,this.paused)*snowActivity(session.action).seconds/session.seconds;
    const action=session.action, position=this.snowSportPosition[role];
    let tubeAlpha=0,yaw=0,spill=0;
    if(action==='snowTube'){
      const f=snowTubeFrame(role,elapsed,session.tubeRun);
      position.set(f.tubeX,f.tubeY,f.tubeZ);yaw=f.yaw;spill=f.spill;
      const stage=snowTubeStage(elapsed,session.tubeRun);
      tubeAlpha=stage.unmount<.995?1:0;
      actor.snowTubeStage(!stage.walking);
      actor.snowTubeSpill(spill*stage.seated);
      const stance=actor.resortSeatOffset(f.y+THREE.MathUtils.lerp(SNOW_TUBE_CONTACT.seat,.025,spill));
      const standHeight=elapsed<5?Math.min(f.y,Math.floor(stage.mount*14)*.274)+.025:f.y+.04;
      actor.updateWaterAnchor(this.framePartPosition.set(
        THREE.MathUtils.lerp(actor.root.position.x,f.x,stage.mount)+snowLane(role)*.22*spill*(1-stage.unmount),THREE.MathUtils.lerp(standHeight,stance,stage.seated),
        THREE.MathUtils.lerp(actor.root.position.z,f.z,stage.mount)-(1-stage.seated)*.42*(1-stage.mount)+stage.unmount*.95),yaw,stage.walking);
    }else if(action==='snowSkate'){
      const f=snowSkateFrame(role,elapsed,session.paired);
      const edge=THREE.MathUtils.smoothstep(elapsed,0,4)*(1-THREE.MathUtils.smoothstep(elapsed,43,48));
      position.set(f.x,f.y,f.z);yaw=f.yaw;
      const active=snowSkateActive(elapsed);
      actor.snowSkateStage(active);
      actor.updateWaterAnchor(this.framePartPosition.set(THREE.MathUtils.lerp(actor.root.position.x,f.x,edge),
        active?f.y+.05:f.y*edge,THREE.MathUtils.lerp(actor.root.position.z,f.z,edge)),yaw,!active);
    }
    if(action==='snowDogWalk'||action==='snowWalk'){
      const f=snowDogWalkFrame(role,elapsed);
      position.set(f.x,0,f.z);yaw=f.yaw;
      actor.updateWaterAnchor(position,yaw,true);
    }
    if(action==='snowSnowball')actor.snowPlayTime(elapsed,session.paired);
    this.snowSportFrames[role]={action,elapsed,seconds:snowActivity(action).seconds,paired:session.paired,position,yaw,tubeAlpha,tubeRun:session.tubeRun,consoleMatch:session.consoleMatch,spill};
  }

  private startResortCraft(role:CharacterId,kind:import('../shared/resort').ResortCraft,paired:boolean){
    const actor=this.actors[role],f=resortCraftTimeline(0,kind,role,paired);
    actor.setFurniturePose('idle',new THREE.Vector3(f.actorX,f.actorY,f.actorZ),Math.PI);
    actor.snapFurnitureOffset();actor.playDomesticActivity(kind);actor.resortCraftStage(true);
  }

  private startPoolMotion(role:CharacterId,mode:'poolFloat'|'poolSwim',home:HomePresentation):void{
    const p=home.furniturePose;if(!p)return;
    const actor=this.actors[role];
    actor.setPose('idle');
    this.poolMotions.set(role,{mode,started:this.visualSeconds+(role==='alina'&&home.pair?1.6:0),wet:false});
  }
  private clearHomeTask(role: CharacterId): boolean {
    const home = this.homeTasks.get(role);
    if (!home) return false;
    this.homeArrived.delete(role);this.homeTasks.delete(role);this.sanitaryArrivals.delete(role);this.sanitaryPhase.delete(role);this.careElapsed.delete(role);this.hobbyWorks.delete(role);this.mediaFoodArrived.delete(role);this.mediaFoodStarted.delete(role);
    this.poolMotions.delete(role);
    if(home.pair&&['venueDarts','venueGallery','venueArchery'].includes(home.pair.item??'')){delete this.arenaTargetSeen[role];this.actors[role].setPose('idle');}
    if(home.pair?.item==='venueGladiator')this.actors[role].setPose('idle');
    if(home.pair?.item==='venueDance'){delete this.arenaDanceSeen[role];this.actors[role].setPose('idle');}
    if(home.pair?.motion==='venue'&&this.remote){delete this.remote.root.userData.venuePlay;this.actors[role].setPose('idle');}
    this.pairStages.delete(role);
    if(![...this.homeTasks.values()].some(h=>h.pair?.item==='pingPong'))this.tennisStarted=null;
    if(![...this.pairStages.values()].some(p=>p.action==='parkBadminton'))this.badmintonStarted=null;
    // Hold the last framing when the shared action ends, then return to free camera.
    if(this.pairStages.size===0)this.followingPair=false;
    this.homeEffects.television(role);this.homeEffects.console(role);
    if (home.station === 'shower' || home.station === 'bathtub' || home.station === 'wcBasin')
      this.homeEffects.water(home.station,false);
    if (home.station === 'grill'||home.pair?.motion==='grill') this.grillCooking = false;
    if (home.station === 'kitchenCook'||home.pair?.motion==='cook'||home.pair?.motion==='prep'||home.pair?.motion==='breakfastServe')
      this.kitchenCooking = false;
    return true;
  }

  previewSalonResult(result?:import('./SalonArt').SalonVisual){if(this.place==='salon'&&this.remote){this.remote.root.userData.salonPreview=result;}}
  startTimedAction(role: CharacterId, command: TimedCommand, home?: HomePresentation, arrivalGroup?:number,visualDuration?:number,coached=false): boolean {
    if(coached&&command.type==='local_activity'&&['fitnessTrain','fitnessWarmup','fitnessCooldown','fitnessCoachWater'].includes(command.action))this.fitnessCoachTargets.set(role,command.station);else this.fitnessCoachTargets.delete(role);
    this.gatedWalks.delete(role);this.homeArrived.delete(role);
    if(arrivalGroup!==undefined)this.gatedWalks.set(role,newWalkStall());
    if (this.household && this.household.world.places[role] !== this.place) return true;
    this.closeStorage(role);
    const snowId=command.type==='local_activity'?command.action:home?.pair?.item;
    if(this.place===SEA_PLACE&&isSeaAction(snowId)&&home){
      this.seaActivities.start(role,snowId,visualDuration??seaAction(snowId).seconds,home.seaSeed,home.pair?.from??role,!!home.pair);
      if(home.pair)return this.startPair(role,command.type==='together'?command.action:snowId,home);
      const actor=this.actors[role];
      actor.root.position.set(home.route.from.x,0,home.route.from.z);
      actor.walkPath(home.route.path.map(p=>new THREE.Vector3(p.x,0,p.z)),()=>{
        this.homeArrived.add(role);
        this.seaActivities.arrive(role);
      });
      return true;
    }
    if(this.place==='snow-valley'&&isSnowAction(snowId)){
      const d=snowActivity(snowId),station=stationById('snow-valley','snow-'+d.facility)!;
      const session={action:snowId,social:command.type==='together'?command.action:undefined,arrived:false,paired:!!home?.pair,seconds:Math.max(.015,visualDuration??d.seconds),tubeRun:home?.snowTubeRun,consoleMatch:home?.consoleMatch};
      this.snowSessions.set(role,session);
      if(home?.pair)return this.startPair(role,command.type==='together'?command.action:snowId,home);
      const arrive=()=>{
        if(this.snowSessions.get(role)!==session)return;
        session.arrived=true;
        // A dog activity is not ready merely because the owner has arrived.
        // The pet routing loop releases the same server arrival gate at contact.
        if(!snowNeedsDog(session.action))this.homeArrived.add(role);
        this.beginSnowSession(role);
      };
      if(!home)return this.walkTo(role,approachFor(station,role),arrive);
      const actor=this.actors[role];
      actor.root.position.set(home.route.from.x,0,home.route.from.z);
      actor.walkPath(home.route.path.map(p=>new THREE.Vector3(p.x,0,p.z)),arrive);
      return true;
    }
    if(command.type==='together'||command.type==='local_activity'&&home?.pair?.place==='resort')return home?.pair?this.startPair(role,command.action,home):false;
    if(home) {
      if(command.type==='furniture_use'&&
        ['deskGames','deskJournal','vladOrder','vladStudy','alinaStudy','alinaConsult'].includes(command.action)){
        const mode:ComputerScene['mode']=command.action==='deskGames'?'game':
          command.action==='deskJournal'?'notes':role==='vlad'?'code':'hair';
        this.computerScreens.task(role,'desktop',{mode,role});
      }
      if(command.type==='study' && (home.station==='studyDesk'||home.station==='studyLaptop')) {
        const device=home.station==='studyLaptop'?'laptop':'desktop';
        this.computerScreens.task(role,device,{mode:'study',role});
      }
      return this.startHomeTask(role,command,home);
    }
    if(command.type==='garden_work'){
      const actor=this.actors[role];
      const bed=command.action==='water'?GARDEN_BEDS[7]:GARDEN_BEDS[command.bed];
      const crop=command.action==='plant'?command.crop:command.action==='water'?undefined:this.household?.garden?.beds[command.bed].plant?.crop;
      const point=command.action==='harvest'?gardenHarvestPoint(command.bed,crop):
        {x:bed.x-bed.side*.54,z:bed.z};
      const pending={arrived:false,active:arrivalGroup===undefined,start:()=>actor.playGardenWork(command.action,point,crop,command.hose)};
      this.pendingConsumables.set(role,pending);
      const walking=this.runVerifiedPath(role,command.target??gardenWorkPoint(command),()=>{
        if(this.pendingConsumables.get(role)!==pending)return;
        pending.arrived=true;
        if(pending.active){this.pendingConsumables.delete(role);pending.start();}
      });
      if(!walking)this.pendingConsumables.delete(role);
      return walking;
    }
    if(command.type==='home_consumable'){
      const actor=this.actors[role];
      const pending={arrived:false,active:arrivalGroup===undefined,start:()=>{
        if(command.seated){const seat=homeSeat(command.seat??'yardTable',role);actor.setFurniturePose('sit',new THREE.Vector3().copy(seat.position),seat.yaw);}
        if(isCigarette(command.item))actor.playCigarette();else actor.playResortDrink(homeDrinkColor(command.item),false,HOME_ALCOHOL[command.item]);
        if(this.inspected===role)this.heldReframe=role;
      }};
      this.pendingConsumables.set(role,pending);
      const walking=this.runVerifiedPath(role,consumableTarget(role,command.seated,command.seat),()=>{
        if(this.pendingConsumables.get(role)!==pending)return;
        pending.arrived=true;if(pending.active){this.pendingConsumables.delete(role);pending.start();}
      });
      if(!walking)this.pendingConsumables.delete(role);
      return walking;
    }
    if(command.type==='sleep_approach'||command.type==='job_approach')return this.runVerifiedPath(role,command.target,()=>{});
    if (command.type === 'local_activity') {
      const station = stationById(this.place, command.station);
      if (!station) return false;
      const actor = this.actors[role];
      const sequence=++this.taskSequence[role];
      // Prepare the dog and resident independently. Only the owner client
      // acknowledges once both reach the course, not when either starts walking.
      if(isDogAgility(command.action)){
        this.agilityGatedRole=arrivalGroup!==undefined?role:undefined;this.agilityResidentArrived=false;
        this.playParkDog(command.action,role);
        if(arrivalGroup!==undefined&&!this.agilityWaiting)return false;
      }
      const start = () => {
        if(sequence!==this.taskSequence[role])return;
        if(arrivalGroup!==undefined){if(isDogAgility(command.action))this.agilityResidentArrived=true;else this.homeArrived.add(role);}
        if(station.action.kind==='resort'&&isResortAction(command.action)){
          const x=station.center.x,z=station.center.z,offset=role==='vlad'?-.8:.8;
          if(isResortCraft(command.action)){this.startResortCraft(role,command.action,false);}
          else if(command.action==='resortFloatingBreakfast'){const start=()=>this.startFloatingBreakfast(role);if(arrivalGroup===undefined)start();else this.pendingConsumables.set(role,{arrived:true,active:false,start});}
          else if(command.action==='resortPool'||command.action==='resortLake'){const f=resortSwimFrame(0,role,command.action==='resortLake');actor.setFurniturePose('idle',new THREE.Vector3(f.x,f.y,f.z),f.yaw);actor.playDomesticActivity('spaSwim');}
          else if(command.action==='resortJacuzzi'){actor.setSpaSeat(x+offset,z-.7,.45,0);if(this.remote)(this.remote.root.userData.resortJacuzziRoles??={})[role]=true;}
          else if(command.action==='resortTub'||command.action==='resortSauna'){
            actor.setSpaSeat(x+(command.action==='resortTub'?offset*.70:offset),z+(command.action==='resortTub'?-.43:RESORT_SAUNA_SEAT.z),command.action==='resortTub'?.50:RESORT_SAUNA_SEAT.top,0);
            if(this.remote)(this.remote.root.userData.resortWellness??={})[role]=command.action;
            if(command.action==='resortSauna')actor.playDomesticActivity('resortSauna');
          }
          else if(command.action==='resortSwing'){actor.setSpaSeat(x+offset*.72,z,.58,0);const pivot=this.remote?.stations.get(station.id)?.getObjectByName('resort-swing-pivot');if(pivot)actor.markParkSwing(pivot.getWorldPosition(new THREE.Vector3()),.58);}
          else if(command.action==='resortDining'){actor.setSpaSeat(x+offset*.8125,z+.86,.51,Math.PI);}
          else if(command.action==='resortBath'){actor.setSpaSeat(x-.44,z,.31,Math.PI/2);actor.playDomesticActivity('bath');}
          else if(isResortMassage(command.action)){const start=()=>{const p=resortLieAnchor(station.center,role,command.action);actor.setFurniturePose('idle',new THREE.Vector3(p.x,p.y,p.z),p.yaw);actor.snapFurnitureOffset();actor.playDomesticActivity('spaMassage');if(this.remote)(this.remote.root.userData.resortMassageKinds??={})[role]=command.action;};if(arrivalGroup===undefined)start();else this.pendingConsumables.set(role,{arrived:true,active:false,start});}
          else if(command.action==='resortSleep'){actor.setFurniturePose('sleep',new THREE.Vector3(x+offset,.70,z+.2),Math.PI);}
          else if(command.action==='resortShower'){actor.setFurniturePose('idle',new THREE.Vector3(x,.13,z),Math.PI);actor.playDomesticActivity('shower');if(this.remote)(this.remote.root.userData.resortShowers??={})[role]=true;}else if(command.action==='resortToilet'){actor.setSpaSeat(x,z+.125,.585,0);actor.playDomesticActivity('toilet');}else if(command.action==='resortWash'||command.action==='resortTeeth'){const p=new THREE.Vector3(x,1.06,z);actor.faceTowards(p);actor.playDomesticActivity(command.action==='resortTeeth'?'teeth':'washHands',p);}
          else {const d=RESORT_ACTIONS[command.action];if(d.facility==='pets'){actor.faceTowards(new THREE.Vector3(x,0,z));actor.playDomesticActivity('reach',new THREE.Vector3(x,.26,z));if(this.remote){this.remote.root.userData.resortPetAction=command.action;this.remote.root.userData.resortPetOwner=role;}}else if(d.media){const media=resortMedia(d.media)!;actor.setFurniturePose('sit',new THREE.Vector3(x+(role==='vlad'?-.72:.72),-.14,z+1.12),Math.PI);if(media.game)actor.playConsole(media.game);else actor.watch(0);if(this.remote)this.remote.root.userData.resortMedia={id:d.media,roles:[role],started:this.visualSeconds};}
          else if(d.cook){const p=new THREE.Vector3(x,1.08,z);actor.faceTowards(p);actor.playDomesticActivity('grill',p,RESORT_GRILL[d.cook].dish);if(this.remote)(this.remote.root.userData.resortGrill??={})[role]=d.cook;}
          else if(d.drink){if(d.facility==='tub'||d.facility==='jacuzzi'){actor.setSpaSeat(x+(d.facility==='tub'?offset*.70:offset),z+(d.facility==='tub'?-.43:-.7),d.facility==='tub'?.50:.45,0);if(this.remote){if(d.facility==='tub')(this.remote.root.userData.resortWellness??={})[role]='resortTub';else (this.remote.root.userData.resortJacuzziRoles??={})[role]=true;}}else actor.faceTowards(new THREE.Vector3(x,1,z));actor.playResortDrink(RESORT_DRINKS[d.drink].color,d.drink==='coffee'||d.drink==='tea',d.drink);}
          else{if(d.facility==='dining')actor.setSpaSeat(x+offset*.8125,z+.86,.51,Math.PI);else actor.setFurniturePose('sit',new THREE.Vector3(x+offset,.02,z+1.12),Math.PI);const dish=d.meal?RESORT_MEAL_DISHES[d.meal][0]:d.eat?RESORT_GRILL[d.eat].dish:undefined;if(dish){if(d.meal&&this.remote)(this.remote.root.userData.resortDining??={})[role]=true;const plate=this.showMeal(role,x+(d.facility==='dining'?offset*.81:offset),d.facility==='dining'?.82:.872,z+.27,d.eat&&isResortPremiumDish(d.eat)?`resortDish-${d.eat}`:dish);actor.playActivity('eat',plate,dish,true);}}}
        }
        if(station.action.kind==='spa'){
 const a=station.action.facility,x=station.center.x,z=station.center.z,offset=role==='vlad'?-.44:.44;
 if(a==='spaLocker'){actor.faceTowards(new THREE.Vector3(x,0,z));actor.playDomesticActivity('tidy');}
 else if(a==='spaShower'){actor.setFurniturePose('idle',new THREE.Vector3(x,.12,z),Math.PI);actor.playDomesticActivity('shower');if(this.remote)(this.remote.root.userData.spaShowers??={})[role]=station.id;}
 else if(a==='spaPool'){actor.setFurniturePose('idle',new THREE.Vector3(x+(role==='vlad'?-1.35:1.35),.20,z+.45),0);actor.playDomesticActivity('spaSwim');if(this.remote)(this.remote.root.userData.spaWaterUsers??={})[role]=station.id;}
 else if(a==='spaJacuzzi'){actor.setSpaSeat(x+(role==='vlad'?-.70:.70),z-.60,.37,0);if(this.remote)(this.remote.root.userData.spaWaterUsers??={})[role]=station.id;}
 else if(a==='spaHammam'||a==='spaSalt')actor.setSpaSeat(x+offset*1.65,z-.38,.60,0);
 else if(a==='spaTea'||a==='spaFruit'){actor.setSpaSeat(x+offset*1.07,z+.49,.545,Math.PI);if(a==='spaTea')actor.playResortDrink(0x9b713a,true,'tea');else{const plate=this.showMeal(role,x+offset*1.07,.827,z-.20,'fruitSalad');actor.playActivity('eat',plate,'fruitSalad',true);}}
 else if(a==='spaSauna')actor.setFurniturePose('sit',new THREE.Vector3(x+offset,-.10,z-.28),0);
 else if(a==='spaLounge'||a==='spaMassage'){actor.setFurniturePose('idle',new THREE.Vector3(x,a==='spaMassage'?1.06:.71,z+.98),a==='spaMassage'?Math.PI:0);actor.playDomesticActivity(a==='spaMassage'?'spaMassage':'spaRecline');if(a==='spaMassage'&&this.remote)(this.remote.root.userData.spaMassages??={})[role]=station.id;}
 }
        if(station.action.kind==='grooming'&&isGroomAction(command.action)){actor.faceTowards(new THREE.Vector3(station.center.x,0,station.center.z));if(this.remote)this.remote.root.userData.groomAction={action:command.action,role,started:this.visualSeconds,clock:{elapsed:0,last:performance.now()},elapsed:0};}
        if(station.action.kind==='salon'&&isSalonStep(command.action)){this.previewSalonResult();actor.playSalon(command.action);if(this.remote)this.remote.root.userData.salonAction={step:command.action,role,clock:{elapsed:0,last:performance.now()},elapsed:0};}
        if((this.place==='clinic'&&command.action.startsWith('clinic')||this.place==='work-clinic'&&command.action.startsWith('vet'))&&this.remote){
          actor.faceTowards(new THREE.Vector3(station.center.x,0,station.center.z));
          (this.remote.root.userData.healthActions??={})[role]={action:command.action,station:station.id,started:this.visualSeconds};
          if(command.action==='clinicDiagnosis'||command.action==='clinicProcedure'){
            const anchor=clinicPatientAnchor(station.id,role);if(anchor){actor.setFurniturePose('idle',anchor.point,anchor.yaw);actor.playDomesticActivity('spaRecline');}
          }else if(command.action==='clinicMedicine'||command.action==='vetMedicine')actor.playDomesticActivity('reach',new THREE.Vector3(station.center.x,1.05,station.center.z+station.depth*.42));
          else if(this.place==='clinic')actor.playDomesticActivity('chat');
        }
        if(station.action.kind==='barber'&&station.action.facility==='chair'){actor.setFurniturePose('sit',new THREE.Vector3(station.center.x,-.15,station.center.z),Math.PI);if(this.remote)this.remote.root.userData.barberAction=command.action;}
        if (command.action === 'rest' || command.action === 'dine' || command.action === 'swing' || command.action === 'picnic') this.sitAt(role, station);
        if(isOutingVenueAction(command.action)){const side=role==='vlad'?-1:1,x=station.center.x,z=station.center.z,g=outingVenueGame(station.id)!;if(g==='venueUfc'){actor.setSpaSeat(x+side*.65,z+.99,.49,Math.PI);actor.playConsole('ufc6');}else if(g==='venueJenga'||g==='venueUno'){const begin=()=>{actor.setSpaSeat(x,z+side*.61,.49,side<0?0:Math.PI);actor.playDomesticActivity(g==='venueJenga'?'venueJenga':'venueCards');};if(command.groupBowling&&arrivalGroup!==undefined)this.pendingConsumables.set(role,{arrived:true,active:false,start:begin});else begin();}else if(g==='venueBowling'){const begin=()=>{actor.setFurniturePose('idle',new THREE.Vector3(x+side*(command.groupBowling?.96:.52),0,z+4.22),Math.PI);actor.playDomesticActivity('venueBowl');};if(command.groupBowling&&arrivalGroup!==undefined)this.pendingConsumables.set(role,{arrived:true,active:false,start:begin});else begin();}else{const begin=()=>{actor.setFurniturePose('idle',new THREE.Vector3(x,0,z+side*(g==='venueHockey'?1.51:command.groupBowling?1.355:1.15)),side<0?0:Math.PI);actor.playDomesticActivity(g==='venueHockey'?'venueHockey':'venueCue');};if(g==='venueBilliards'&&command.groupBowling&&arrivalGroup!==undefined)this.pendingConsumables.set(role,{arrived:true,active:false,start:begin});else begin();}}
        if(command.action==='badminton'){actor.faceTowards(new THREE.Vector3(station.center.x,0,station.center.z));actor.playDomesticActivity('badminton');}
        if(isLakeLeisureAction(command.action)){
          if(command.action==='lakeGatherMushrooms'){if(arrivalGroup===undefined)actor.playLakeGather();else this.pendingConsumables.set(role,{arrived:true,active:false,start:()=>actor.playLakeGather()});}
          else if(command.action==='lakeSwim'){const f=lakeSwimFrame(0,role);actor.setFurniturePose('idle',new THREE.Vector3(f.x,f.y,f.z),f.yaw);actor.playDomesticActivity('spaSwim');}
          else if(command.action==='lakeView')actor.setFurniturePose('sit',new THREE.Vector3(station.center.x,-.16,station.center.z+(role==='vlad'?-.43:.43)),Math.PI/2);
          else {this.lakeDogMode='';this.playParkDog(command.action==='lakeDogFetch'?'dogFetch':'dogRoll',role);this.parkDogUntil=this.visualSeconds+25;}
        }
        if(isLakeCareAction(command.action)){if(command.action==='lakeWash'){const target=new THREE.Vector3(station.center.x,1.06,station.center.z);actor.faceTowards(target);actor.playDomesticActivity('washHands',target);}else{actor.setFurniturePose('sit',new THREE.Vector3(station.center.x,role==='vlad'?-.29:-.24,station.center.z-.18),0);actor.playDomesticActivity('toilet');}}
        if(isLakeRestAction(command.action)&&this.household){
          if(command.action==='lakeFireRest'){const side=role==='vlad'?-1:1;actor.setFurniturePose('sit',new THREE.Vector3(station.center.x+side*LAKE_FIRE_SEAT_OFFSET,-.09,station.center.z),side<0?Math.PI/2:-Math.PI/2);}
          else {const tent=lakeCampFor(this.household,station.id)?.tent;if(tent){const p=lakeSleepAnchor(tent,role);actor.setFurniturePose('sleep',new THREE.Vector3(station.center.x+p.x,p.y,station.center.z+p.z),p.yaw);}}
        }
        if(isLakeFishAction(command.action)){actor.faceTowards(new THREE.Vector3(station.center.x+5,0,station.center.z));actor.playFishing(FISH_ACTIONS[command.action]);}
        if(isLakeMealAction(command.action)){const p=LAKE_MEAL_ACTIONS[command.action],fire=this.remote?.stations.get(station.id)?.userData.fire;if(p.cook){const target=new THREE.Vector3(station.center.x,.60,station.center.z);actor.faceTowards(target);actor.playDomesticActivity('grill',target);if(fire){fire.userData.cookRole=role;fire.userData.setFood(p.meal);}}else{const side=role==='vlad'?-1:1,x=station.center.x+side*LAKE_FIRE_SEAT_OFFSET,z=station.center.z;actor.setFurniturePose('sit',new THREE.Vector3(x,-.09,z),side<0?Math.PI/2:-Math.PI/2);if(p.meal==='coffee'){/* The authoritative portion packet starts the mug animation. */}else{const dish=p.meal==='sausages'?'campSkewers':p.meal==='marshmallow'?'campMarshmallow':p.meal==='fish'||p.meal==='foil'?'lakeFish':p.meal==='potato'?'campPotato':p.meal==='skewers'?'campSkewers':'lakeSoup';const plate=this.showMeal(role,x-side*.25,.62,z,dish);actor.playActivity('eat',plate,(p.meal==='soup'?'chickenSoup':p.meal==='fish'?'salmonLemon':dish) as RecipeId,true);}}}
        if(command.action==='campIgnite'||isCampRecipe(command.action)){const target=new THREE.Vector3(station.center.x,.60,station.center.z);actor.faceTowards(target);actor.playDomesticActivity('grill',target);}
        if(command.action==='picnic'&&this.household){
          const dish=picnicPortions(this.household,role)[0];
          if(dish){const plate=this.showMeal(role,station.center.x+(role==='vlad'?-.40:.40),.21,station.center.z-.10,dish.item as RecipeId|TakeoutId);actor.playActivity('eat',plate,dish.item as RecipeId|TakeoutId,true);}
        }
        if(command.action==='fitnessTrain'&&station.action.kind==='fitness'){
          const e=fitnessExercise(station.action.facility);if(!e)return;
          const f=station.action.facility, x=station.center.x,z=station.center.z;
          if(['bike','rower','legpress','latpull','seatedrow','chestpress','legextension','legcurl'].includes(f)){
            const height=f==='bike'?.16:f==='rower'?-.40:f==='legpress'?-.32:-.12;
            actor.setFurniturePose('sit',new THREE.Vector3(x,height+(role==='alina'?.05:0),z+(f==='bike'?.34:.24)),Math.PI);
          }else if(f==='treadmill')actor.setFurniturePose('idle',new THREE.Vector3(x,.26,z+.1),Math.PI);
          else if(f==='mat')actor.setFurniturePose('idle',new THREE.Vector3(x,.04,z),0);
          else if(f==='stepper'||f==='elliptical')actor.setFurniturePose('idle',new THREE.Vector3(x,.28,z+.25),Math.PI);
          else actor.faceTowards(new THREE.Vector3(x,0,z));
          actor.playDomesticActivity(e.motion);
        }
        if(command.action==='fitnessWarmup'||command.action==='fitnessCooldown'){actor.setFurniturePose('idle',new THREE.Vector3(station.center.x,.04,station.center.z),0);actor.playDomesticActivity(command.action==='fitnessWarmup'?'gymWarmup':'gymCooldown');}
        if(command.action==='fitnessCoachWater'){actor.faceTowards(new THREE.Vector3(station.center.x,0,station.center.z));actor.playResortDrink(0xb8dbed,false,'lemonade');}
        if(command.action==='fitnessLocker')actor.setFurniturePose('sit',new THREE.Vector3(station.center.x,role==='vlad'?-.25:-.20,station.center.z+.31),0);
        if(command.action==='fitnessShower'){actor.setFurniturePose('idle',new THREE.Vector3(station.center.x,.10,station.center.z-.2),Math.PI);actor.playDomesticActivity('shower');}
        if(command.action==='fitnessToilet'){actor.setFurniturePose('sit',new THREE.Vector3(station.center.x-.38,role==='vlad'?-.29:-.24,station.center.z-.06),0);actor.playDomesticActivity('toilet');}
        if(fitnessBarItem(command.action)){actor.faceTowards(new THREE.Vector3(station.center.x,0,station.center.z));actor.playDomesticActivity('tea');}
        if(command.action==='fitnessSauna'){actor.setSpaSeat(station.center.x+(role==='vlad'?-.43:.43),station.center.z-.52,.62,0);actor.playDomesticActivity('resortSauna');}
        if (command.action === 'exercise') actor.playDomesticActivity('stretch');
        if (command.action === 'unpack') actor.playDomesticActivity('tidy');
        if(isParkDogAction(command.action)){
          actor.faceTowards(isDogAgility(command.action)?new THREE.Vector3(DOG_AGILITY[command.action].x,0,DOG_AGILITY[command.action].z):this.pets.verdell.root.position);
          if(command.action!=='dogToilet')actor.playPetActivity('play');
          if(!isDogAgility(command.action))this.playParkDog(command.action,role);
        }
        if (command.action === 'dine' && (this.household?.world.cafe[role]?.pickedUp || this.household?.world.cafe[role]?.table===station.id)) {
          const plate=this.showMeal(role, station.center.x + (role === 'vlad' ? -.40 : .40), 1.01, station.center.z - .10,this.household?.world.cafe[role]?.item);
          if(this.playCafeDrink(role,this.household?.world.cafe[role]?.item))this.meals.get(role)!.visible=false;
          else actor.playActivity('eat',plate,this.household?.world.cafe[role]?.item);
        }
      };
      if(isDogAgility(command.action)&&Math.hypot(actor.root.position.x-station.center.x,actor.root.position.z-station.center.z)<1.9){start();return true;}
      const approach=approachFor(station,role);
      if(this.household&&command.action==='dine'&&cafeSeatAt(this.household,role)?.id===station.id&&Math.hypot(actor.root.position.x-approach.x,actor.root.position.z-approach.z)<.22){start();return true;}
      return this.walkTo(role, approach, start);
    }
    const sequence = ++this.taskSequence[role];
    const current = () => sequence === this.taskSequence[role];
    const arrived=()=>{if(!current())return false;this.homeArrived.add(role);return true;};
    if (command.type === 'play_game' || command.type === 'computer_video') {
      const device=command.device,scene:ComputerScene=command.type==='play_game'
        ? {mode:'game',role,game:command.game}
        : {mode:'video',role,clip:command.clip};
      this.computerScreens.task(role,device,scene);
      const begin=()=>{
        if(!arrived())return;
        if(device==='laptop')this.laptopPose(role);
        else this.applyFurniturePose(role,'desk','work');
        if(command.type==='play_game')this.actors[role].playDomesticActivity('games');
        else this.actors[role].playDomesticActivity('read');
      };
      if(device==='desktop'&&this.household&&
        (command.furnitureId!==undefined||this.household.furnishing.soldFixtures?.includes('desk'))){
        const deskId=command.furnitureId??this.household.furnishing.placed.find(item=>
          FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku))?.id;
        const place=deskId!==undefined?furnitureUseLocation(this.household,role,deskId,'deskGames'):null;
        if(!place)return false;
        const destination=place.route.path.at(-1)??place.route.from;
        return this.walkTo(role,destination,()=>{
          if(!arrived())return;
          const pose=place.pose;
          this.actors[role].setFurniturePose('work',
            new THREE.Vector3(pose.x,pose.y,pose.z),pose.yaw,this.placedDeskKeys(place.item.id));
          if(command.type==='play_game')this.actors[role].playDomesticActivity('games');
          else this.actors[role].playDomesticActivity('read');
        });
      }
      return device==='laptop'
        ? this.walkTo(role,(this.household?laptopApproach(this.household,role):stationById('home',HOME_LAPTOP)!.approach),begin)
        : this.perform(role,'desk','work',begin);
    }
    if (command.type === 'brew_coffee') {
      const work = KITCHEN_WORK.coffee;
      return this.walkTo(role, work.position, () => {
        if (!arrived()) return;
        const target = new THREE.Vector3().copy(work.target);
        this.actors[role].faceTowards(target);
        this.actors[role].playDomesticActivity('coffee', target);
      });
    }
    if(command.type==='clean_room'){
      const route=this.household&&dustRoute(this.household,role,command.room);
      const point=route&&(route.path.at(-1)??route.from);if(!point)return false;
      return this.walkTo(role,point,()=>{if(!arrived())return;this.actors[role].playDomesticActivity('tidy',new THREE.Vector3(point.x+.4,.35,point.z));});
    }
    if (command.type === 'act') {
      const def = ACTIONS[command.actionId];
      if (def.item==='desk') {
        const mode:ComputerScene['mode']=command.actionId==='deskGames'?'game':
          command.actionId==='deskJournal'?'notes':
          role==='vlad'?'code':'hair';
        this.computerScreens.task(role,command.computer??'desktop',{mode,role,...(mode==='game'?{game:GAME_BY_ID.keys().next().value}: {})});
      }
      if(command.actionId==='curtainsOpen'||command.actionId==='curtainsClose'||command.actionId==='windowOpen'||command.actionId==='windowClose'){
        return this.walkTo(role,points.kitchenWindow,()=>{if(!arrived())return;const target=new THREE.Vector3(-3.12,1.67,-7.28);this.actors[role].faceTowards(target);this.actors[role].playDomesticActivity('reach',target);});
      }
      if (command.actionId === 'kitchenServe') {
        if (!this.household?.readyFood.some(batch=>batch.storage==='fridge' &&
            batch.portions>0 && batch.expiresAt>gameMinutes(this.household!.clock))) return false;
        const actor=this.actors[role];
        const fridge=stationById('home','fridge')!;
        const route=kitchenErrandPlan(this.household,role,'kitchenServe');if(!route)return false;
        return this.walkTo(role,route.stops[0],()=>{
          if(!current())return;
          actor.faceTowards(new THREE.Vector3(fridge.center.x,.93,fridge.center.z));
          actor.playDomesticActivity('reach');
          this.preparations.set(role,{remaining:.7,next:()=>{
            if(!current())return;
            actor.carryFoodContainer();
            void this.walkTo(role,route.stops[1],()=>{
              if(!arrived())return;
              actor.hideFoodContainer();
              const top=diningSurface(this.household!);
              actor.faceTowards(new THREE.Vector3(top.x,top.height,top.z));
              actor.playDomesticActivity('tidy');
            },true);
          }});
        },true);
      }
      if (command.actionId === 'kitchenLeftovers') {
        // Pick up REAL table portions, walk them to the fridge, and only
        // register the move when the authoritative server finishes the task.
        if (!this.household?.readyFood.some(batch=>batch.storage==='table' &&
            batch.portions>0 && batch.expiresAt>gameMinutes(this.household!.clock))) return false;
        const actor=this.actors[role];
        const fridge=stationById('home','fridge')!;
        const route=kitchenErrandPlan(this.household,role,'kitchenLeftovers');if(!route)return false;
        return this.walkTo(role,route.stops[0],()=>{
          if(!current())return;
          const top=diningSurface(this.household!);actor.faceTowards(new THREE.Vector3(top.x,top.height,top.z));
          actor.playDomesticActivity('reach');
          this.preparations.set(role,{remaining:.75,next:()=>{
            if(!current())return;
            actor.carryFoodContainer();
            void this.walkTo(role,route.stops[1],()=>{
              if(!arrived())return;
              actor.hideFoodContainer();
              actor.faceTowards(new THREE.Vector3(fridge.center.x,.93,fridge.center.z));
              actor.playDomesticActivity('tidy');
            },true);
          }});
        },true);
      }
      if (command.actionId === 'kitchenDishes') {
        // One errand collects plates at the used tables, then brings them to
        // the kitchen sink. Both players see the same server-backed counters.
        const route=this.household&&kitchenErrandPlan(this.household,role,'kitchenDishes');
        if(!route||route.stops.length<2)return false;
        const stops=route.stops.slice(0,-1);
        const actor = this.actors[role];
        const sink = KITCHEN_WORK.dishes;
        const visit = (index: number): boolean => {
          if (!current()) return false;
          if (index >= stops.length) {
            return this.walkTo(role, sink.position, () => {
              if (!arrived()) return;
              const target = new THREE.Vector3().copy(sink.target);
              actor.faceTowards(target);
              actor.playDomesticActivity('dishes', target);
            },true);
          }
          return this.walkTo(role, stops[index], () => {
            if (!current()) return;
            actor.playDomesticActivity('reach');
            this.preparations.set(role, { remaining: .8, next: () => {
              if (!current()) return;
              actor.carryDirtyPlate();
              visit(index + 1);
            } });
          },true);
        };
        const started = visit(0);
        if (started) this.dishTasks.add(role);
        return started;
      }
      if (command.actionId in KITCHEN_ACTIONS) {
        const motion = KITCHEN_ACTIONS[command.actionId as keyof typeof KITCHEN_ACTIONS];
        const work = KITCHEN_WORK[motion];
        return this.walkTo(role, work.position, () => {
          if (!arrived()) return;
          const target = new THREE.Vector3().copy(work.target);
          this.actors[role].faceTowards(target);
          this.actors[role].playDomesticActivity(motion, target);
        });
      }
      if (def.item === 'desk' && command.computer === 'laptop') {
        return this.walkTo(role,(this.household?laptopApproach(this.household,role):stationById('home',HOME_LAPTOP)!.approach),() => {
          if (!arrived()) return;
          this.laptopPose(role);
          const motion = DOMESTIC_MOTIONS[command.actionId];
          if (motion) this.actors[role].playDomesticActivity(motion);
        });
      }
      return this.perform(role, def.item, def.pose, () => {
        if (!arrived()) return;
        const motion = DOMESTIC_MOTIONS[command.actionId];
        if (motion) this.actors[role].playDomesticActivity(motion);
      });
    }
    if(command.type==='pet_action'&&command.action==='bedTogether'&&command.placement){
      const p=command.placement,actor=this.actors[role],dog=this.pets.verdell;
      const wait=()=>{if(!current())return;if(Math.hypot(actor.root.position.x-p.owner.x,actor.root.position.z-p.owner.z)>.15||!dog.trainingArrivalReady(p.approach)){this.preparations.set(role,{remaining:.25,next:wait});return;}
        if(!arrived())return;actor.faceTowards(new THREE.Vector3(p.approach.x,0,p.approach.z));actor.playPetActivity('bedTogether',(target:THREE.Vector3)=>dog.coatContact(target));};
      return this.walkTo(role,p.owner,wait);
    }
    if (command.type === 'pet_action') return this.performPet(role, command.pet, command.action, command.action==='bathe'?current:arrived,arrived);
    if (command.type === 'eat_takeout') return this.performFood(role, 'eat', arrived,command.furnitureId,command.item);
    if (command.type === 'cook') return this.prepareFood(role, command.recipe, current);
    return command.type === 'eat' && this.performFood(role, command.type, arrived,command.furnitureId,command.recipe);
  }

  private prepareFood(role: CharacterId, recipe: RecipeId, current: () => boolean): boolean {
    const cold = ingredientList(recipe).some(([id]) => GROCERY_DETAILS[id].area === 'fridge');
    const station = stationById('home', cold ? 'fridge' : 'cupboard')!;
    const actor = this.actors[role];
    const approach = approachFor(station, role);
    const start = nearestClearPoint(actor.root.position, this.obstacles, floorFor('home'));
    const towardStorage = start && findRoute(start, approach, this.obstacles, floorFor('home'));
    const towardStove = findRoute(approach, points.kitchen, this.obstacles, HOME_FLOOR);
    const length = (origin: Point, route: Point[]) => route.reduce((acc, next, index) => {
      const previous = route[index - 1] ?? origin;
      return acc + Math.hypot(next.x - previous.x, next.z - previous.z);
    }, 0);
    if (!start || !towardStorage || !towardStove ||
      length(start, towardStorage) + length(approach, towardStove) > 22) {
      return this.performFood(role, 'cook', current,undefined,recipe);
    }
    return this.walkTo(role, approach, () => {
      if (!current()) return;
      actor.faceTowards(this.vector.set(station.center.x, 0, station.center.z));
      this.openStorage(station.id, role);
      actor.playDomesticActivity('reach');
      this.preparations.set(role, { remaining: 1.25, next: () => {
        if (!current()) return;
        this.closeStorage(role);
        this.performFood(role, 'cook', current,undefined,recipe);
      } });
    });
  }

  private clearLakeFood(role:CharacterId){if(this.place==='lake'&&this.remote)for(const g of this.remote.stations.values()){const f=g.userData.fire;if(f?.userData.cookRole===role){delete f.userData.cookRole;f.userData.setFood();}}}
  private endAgility(role:CharacterId){if(this.agilityOwner!==role){if(this.agilityCueOwner===role)this.agilityCueOwner=undefined;return;}const action=this.agilityAction;this.agilityOwner=undefined;this.agilityAction=undefined;this.agilityWaiting=undefined;this.agilityGatedRole=undefined;this.agilityResidentArrived=false;this.agilityCueOwner=undefined;const dog=this.pets.verdell;dog.stop();this.parkDogUntil=0;this.dogTrail=[];this.lastDogPoint=null;const walker=this.household?.world.dogWalker;if(this.place==='park'&&walker&&dog.root.visible){const blocks=placeObstacles('park'),floor=floorFor('park'),position={x:dog.root.position.x,z:dog.root.position.z};let start=nearestClearPoint(position,blocks,floor),exit:Point[]=[];if(action&&!pointIsClear(position,blocks,floor)){const course=agilityPath(action),open=placeObstacles('park',undefined,action),ends=[course[0],course.at(-1)!].filter(p=>pointIsClear(p,blocks,floor)).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z));for(const e of ends){const p=findRoute(position,e,open,floor);if(p){exit=p;start=e;break;}}}const goal=nearestClearPoint(this.household?.pets.verdell.parkPosition??this.actors[walker].root.position,blocks,floor),tail=start&&goal&&findRoute(start,goal,blocks,floor),route=tail?[...exit,...tail]:null;if(route?.length){dog.followRoute(route.map(p=>new THREE.Vector3(p.x,0,p.z)),'wander');if(exit.length&&action)dog.setAgility(action);this.parkDogUntil=this.visualSeconds+Math.min(16,route.reduce((n,p,i)=>n+Math.hypot(p.x-(route[i-1]?.x??start!.x),p.z-(route[i-1]?.z??start!.z)),0)/PET_SPEED.verdell+1);}}}
  finishTimedAction(role: CharacterId): void {
    delete this.actors[role].root.userData.autoDive;
    this.seaActivities.clear(role,this.actors[role],this.household??undefined,true);
    this.fitnessCoachTargets.delete(role);
    this.pendingConsumables.delete(role);
    this.endAgility(role);
    for(const id of PET_IDS)this.pets[id].endOwnerReaction(role);
    this.clearLakeFood(role);
    if(this.snowSessions.has(role)){
      const snow=this.snowSessions.get(role)!;this.snowSessions.delete(role);
      if(snowNeedsDog(snow.action)){this.snowPetModes.verdell=undefined;this.snowPetGoals.verdell=undefined;}
      delete this.snowSportFrames[role];
      const actor=this.actors[role],saved=this.household?.characters[role];
      actor.setPose('idle');
      if(saved&&this.place==='snow-valley')actor.root.position.set(saved.x,0,saved.z);
    }
    if(this.place==='resort'){this.actors[role].setPose('idle');if(this.remote?.root.userData.resortBreakfasts)delete this.remote.root.userData.resortBreakfasts[role];if(this.remote?.root.userData.resortWellness)delete this.remote.root.userData.resortWellness[role];if(this.remote?.root.userData.resortGrill)delete this.remote.root.userData.resortGrill[role];if(this.remote?.root.userData.resortJacuzziRoles)delete this.remote.root.userData.resortJacuzziRoles[role];if(this.remote?.root.userData.resortShowers)delete this.remote.root.userData.resortShowers[role];if(this.remote?.root.userData.resortDining)delete this.remote.root.userData.resortDining[role];if(this.remote?.root.userData.resortMedia?.roles.includes(role))delete this.remote.root.userData.resortMedia;}
    if(this.place==='spa'){this.actors[role].setPose('idle');if(this.remote?.root.userData.spaMassages)delete this.remote.root.userData.spaMassages[role];if(this.remote?.root.userData.spaShowers)delete this.remote.root.userData.spaShowers[role];if(this.remote?.root.userData.spaWaterUsers)delete this.remote.root.userData.spaWaterUsers[role];}
    if(this.remote?.root.userData.healthActions?.[role]){delete this.remote.root.userData.healthActions[role];this.actors[role].setPose('idle');}
    if(this.place==='grooming'&&this.remote?.root.userData.groomAction?.role===role){delete this.remote.root.userData.groomAction;delete this.remote.root.userData.groomTarget;for(const id of PET_IDS)this.pets[id].setGroomingHeld(false);}
    if(this.place==='resort'&&this.remote?.root.userData.resortPetOwner===role){delete this.remote.root.userData.resortPetAction;delete this.remote.root.userData.resortPetOwner;}
    if(this.place==='salon'&&role==='alina'){if(this.remote)delete this.remote.root.userData.salonAction;this.actors[role].setPose('idle');}
    if(this.place==='barber'&&role==='vlad'){if(this.remote)delete this.remote.root.userData.barberAction;this.actors[role].setPose('idle');}
    this.computerScreens.endTask(role);
    this.gatedWalks.delete(role);this.preparations.delete(role);
    this.endDogBath(role);
    const dishes = this.dishTasks.delete(role);
    if (this.household && this.household.world.places[role] !== this.place) return;
    this.meals.get(role)!.visible = false;
    this.closeStorage(role);
    ++this.taskSequence[role];
    const home = this.homeTasks.get(role);
    this.clearHomeTask(role);
    this.actors[role].finishActivity();
    if(this.place==='lake'||isResidentialPlace(this.place))this.actors[role].setPose('idle');
    if(home?.furnitureId!==undefined&&this.household?.furnishing.placed.some(i=>i.id===home.furnitureId&&['oasis-pool','oasis-terrace'].includes(i.sku)))this.actors[role].setPose('idle');
    if(home?.station==='yardTable'&&this.household?.characters[role].pose==='idle')this.actors[role].setPose('idle');
    if(home?.pair?.motion==='stroll'||home?.pair?.motion==='bedRest'||home?.pair?.motion==='breakfastReceive')this.actors[role].setPose('idle');
    if (dishes||home?.vanityCare||home?.beauty) this.actors[role].setPose('idle');
    if (home && ['basin','wcBasin','bathtub','shower','toilet','officeChair','grill'].includes(home.station))
      this.actors[role].setPose('idle');
  }

  cancelTimedAction(role: CharacterId): void {
    delete this.actors[role].root.userData.autoDive;
    this.seaActivities.clear(role,this.actors[role],this.household??undefined);
    this.fitnessCoachTargets.delete(role);
    this.pendingConsumables.delete(role);
    this.endAgility(role);
    for(const id of PET_IDS)this.pets[id].endOwnerReaction(role);
    this.clearLakeFood(role);
    if(this.snowSessions.has(role)){
      const snow=this.snowSessions.get(role)!;this.snowSessions.delete(role);
      if(snowNeedsDog(snow.action)){this.snowPetModes.verdell=undefined;this.snowPetGoals.verdell=undefined;}
      delete this.snowSportFrames[role];
      const actor=this.actors[role],saved=this.household?.characters[role];
      actor.setPose('idle');
      if(saved&&this.place==='snow-valley')actor.root.position.set(saved.x,0,saved.z);
    }
    if(this.place==='resort'){this.actors[role].setPose('idle');if(this.remote?.root.userData.resortBreakfasts)delete this.remote.root.userData.resortBreakfasts[role];if(this.remote?.root.userData.resortWellness)delete this.remote.root.userData.resortWellness[role];if(this.remote?.root.userData.resortGrill)delete this.remote.root.userData.resortGrill[role];if(this.remote?.root.userData.resortJacuzziRoles)delete this.remote.root.userData.resortJacuzziRoles[role];if(this.remote?.root.userData.resortShowers)delete this.remote.root.userData.resortShowers[role];if(this.remote?.root.userData.resortDining)delete this.remote.root.userData.resortDining[role];if(this.remote?.root.userData.resortMedia?.roles.includes(role))delete this.remote.root.userData.resortMedia;}
    if(this.place==='spa'){this.actors[role].setPose('idle');if(this.remote?.root.userData.spaMassages)delete this.remote.root.userData.spaMassages[role];if(this.remote?.root.userData.spaShowers)delete this.remote.root.userData.spaShowers[role];if(this.remote?.root.userData.spaWaterUsers)delete this.remote.root.userData.spaWaterUsers[role];}
    if(this.remote?.root.userData.healthActions?.[role]){delete this.remote.root.userData.healthActions[role];this.actors[role].setPose('idle');}
    if(this.place==='grooming'&&this.remote?.root.userData.groomAction?.role===role){delete this.remote.root.userData.groomAction;delete this.remote.root.userData.groomTarget;for(const id of PET_IDS)this.pets[id].setGroomingHeld(false);}
    if(this.place==='resort'&&this.remote?.root.userData.resortPetOwner===role){delete this.remote.root.userData.resortPetAction;delete this.remote.root.userData.resortPetOwner;}
    if(this.place==='barber'&&role==='vlad'){if(this.remote)delete this.remote.root.userData.barberAction;this.actors[role].setPose('idle');}
    this.computerScreens.endTask(role);
    this.gatedWalks.delete(role);this.preparations.delete(role);
    this.endDogBath(role);
    this.dishTasks.delete(role);
    if (this.household && this.household.world.places[role] !== this.place) return;
    this.meals.get(role)!.visible = false;
    this.closeStorage(role);
    ++this.taskSequence[role];
    ++this.socialSequence;
    this.clearHomeTask(role);
    this.actors[role].clearProps();
    this.actors[role].setPose('idle');
  }

  private endDogBath(role:CharacterId){if(this.bathingRole!==role)return;this.bathingRole=undefined;this.bathWashing=false;this.pets.verdell.setBath(false);this.homeEffects.dogBath(null);}
  showPetTreat(id:PetId):void{if(this.place==='home')this.pets[id].react('treat');}

  performPet(role: CharacterId, petId: PetId, action: PetAction, current = () => true,bathArrival=()=>true): boolean {
    if(action==='bathe'){
      if(petId!=='verdell')return false;this.bathingRole=role;this.bathWashing=false;const actor=this.actors[role],dog=this.pets.verdell;
      const wait=()=>{if(!current()||this.bathingRole!==role)return;if(Math.hypot(dog.root.position.x-DOG_BATH_APPROACH.x,dog.root.position.z-DOG_BATH_APPROACH.z)>.15){this.preparations.set(role,{remaining:.25,next:wait});return;}
        if(!bathArrival())return;
        actor.faceTowards(new THREE.Vector3(DOG_BATH_SURFACE.x,0,DOG_BATH_SURFACE.z));dog.setBath(true);this.bathWashing=true;
        actor.playPetActivity('bathe',(target:THREE.Vector3)=>dog.coatContact(target));};
      const walking=this.walkTo(role,DOG_BATH_OWNER,wait);if(!walking)this.endDogBath(role);return walking;
    }
    if (action === 'buyFood') return true;
    const actor = this.actors[role];
    const pet = this.pets[petId];
    const filling = action === 'feed'||action==='loadFeeder';
    const station=this.household?feedingStation(this.household.furnishing,petId):undefined;
    const position = filling ? station?.point??PETS[petId].bowl : pet.root.position;
    if (!filling) pet.stop();
    const target = filling&&station?.item?feedingOwnerPoint(station,{x:actor.root.position.x,z:actor.root.position.z},this.obstacles,HOME_FLOOR):petApproach(position, this.obstacles, HOME_FLOOR);
    const walking = target && this.walkTo(role, target, () => {
      if (!current()) return;
      actor.faceTowards(new THREE.Vector3(position.x,0,position.z));
      actor.playPetActivity(action==='loadFeeder'?'feed':action==='fishTreat'?'treat':action,filling
        ? new THREE.Vector3(position.x,action==='loadFeeder'?(station?.model?.height??.28)+.10:.28,position.z)
        : (hand:THREE.Vector3,stroke?:number)=>action==='treat'||action==='fishTreat'?pet.muzzleContact(hand):pet.coatContact(hand,stroke));
      // The animal eats during its own routine, not when the player pours food.
      if (!filling) pet.react(action==='fishTreat'?'treat':action,role);
    });
    if (!walking) return false;
    ++this.socialSequence;
    return true;
  }

  setHomeLeisure(roles: CharacterId[], activity: HomeLeisure | null, routes?: Partial<Record<CharacterId, HomeLeisureRoute>>): void {
    if (this.place !== 'home') return;
    if (!activity) {
      for (const role of roles) if (this.homeLeisure.delete(role)) {
        ++this.taskSequence[role];
        const actor = this.actors[role];
        const point = routes?.[role]?.from;
        if (point) actor.root.position.set(point.x, 0, point.z);
        actor.setPose('idle');
      }
      return;
    }
    if (roles.some(role => !this.actors[role].root.visible || this.sleepingOffline.has(role))) return;
    const follow = (role: CharacterId, arrive: () => void) => {
      const route = routes?.[role];
      if (!route) return;
      const actor = this.actors[role];
      actor.root.position.set(route.from.x, 0, route.from.z);
      actor.walkPath(route.path.map(p => new THREE.Vector3(p.x, 0, p.z)), arrive);
    };
    for (const role of roles) this.homeLeisure.add(role);
    if (activity === 'chat') {
      let arrived = 0;
      for (const role of roles) follow(role, () => {
        if (++arrived !== roles.length || roles.some(id => !this.homeLeisure.has(id))) return;
        const vlad = this.actors.vlad, alina = this.actors.alina;
        vlad.faceTowards(alina.root.position);
        alina.faceTowards(vlad.root.position);
        vlad.playDomesticActivity('chat');
        alina.playDomesticActivity('chat');
      });
      return;
    }
    for (const role of roles) {
      follow(role, () => {
        if(activity==='stroll'){this.actors[role].setPose('idle');return;}
        if (activity === 'tv' || activity === 'computer') {
          const fixture=activity==='tv'?'sofa':'desk';
          const action=activity==='tv'?'free_tv':'deskGames';
          const pose=activity==='tv'?'sit':'work';
          const id=routes?.[role]?.furnitureId;
          const use=this.household&&id!==undefined?furnitureUseLocation(this.household,role,id,action):null;
          const starter=id===undefined&&!this.household?.furnishing.soldFixtures?.includes(fixture);
          if(use)this.actors[role].setFurniturePose(pose,new THREE.Vector3(use.pose.x,use.pose.y,use.pose.z),use.pose.yaw);
          else if(starter)this.applyFurniturePose(role,fixture,pose);
          else this.actors[role].setPose('idle');
          if(activity==='computer'&&(use||starter))this.actors[role].playDomesticActivity('games');
        } else {
          const pet = this.pets[activity];
          this.actors[role].faceTowards(pet.root.position);
          this.actors[role].playPetActivity('play');
          pet.react('play');
        }
      });
    }
  }

  playSocial(kind: SocialKind): boolean {
    const paths = (['vlad', 'alina'] as const).map((role) => {
      const actor = this.actors[role];
      const spot = meeting(this.place, role);
      return findRoute(
        { x: actor.root.position.x, z: actor.root.position.z }, spot, this.currentObstacles(), floorFor(this.place),
      );
    });
    if (!paths[0] || !paths[1]) return false;
    const sequence = ++this.socialSequence;
    let arrived = 0;
    (['vlad', 'alina'] as const).forEach((role, index) => {
      const route = paths[index]!;
      this.actors[role].walkPath(
        route.map((point) => new THREE.Vector3(point.x, 0, point.z)),
        () => {
          if (sequence !== this.socialSequence) return;
          arrived++;
          if (arrived === 2) {
            this.actors.vlad.faceTowards(this.actors.alina.root.position);
            this.actors.alina.faceTowards(this.actors.vlad.root.position);
            const v=meeting(this.place,'vlad'),a=meeting(this.place,'alina');
            const target = kind === 'highFive' ? new THREE.Vector3((v.x+a.x)/2,1.64,(v.z+a.z)/2-.16) : undefined;
            this.actors.vlad.playGesture(kind, target);
            this.actors.alina.playGesture(kind, target);
          }
        },
      );
    });
    return true;
  }

  private qaLightMinute?:number;
  private qaRenderedLightMinute?:number;
  private qaRequestedLightMinute?:number;
  private readonly lightingExperiment=configureLightingExperiment(this.perfQA,location.search);
  setTimeOfDay(minute: number): void {
    if(this.perfQA&&this.qaRequestedLightMinute!==undefined)minute=this.qaRequestedLightMinute;
    if(this.cameraQA||this.perfQA)this.qaLightMinute=minute;
    const clock=clockAt(Math.max(0,minute));
    const current=weatherAt(clock);
    const festiveKey=clock.day+':'+JSON.stringify(this.household?.familyLife?.dates??{})+':'+JSON.stringify(this.household?.familyLife?.decor?.installed??{});
    if(this.yard&&festiveKey!==this.festiveKey){this.festiveKey=festiveKey;this.festiveGarlands.update(clock.day,this.household??undefined);updateHolidayTree(this.festiveTree,this.household??undefined);this.yard.gardenPlants.visible=!this.festiveTree.visible;}
    if(this.place===SEA_PLACE)this.remote?.seaArt?.setTime(minute);
    this.remote?.residentialArt?.setLight(minute);
    this.weather.setWeather(this.place==='snow-valley'||this.place===SEA_PLACE?'clear':current.kind,this.scene,this.place);
    applySeason(current,this.weather.visualKind);
    for(const blooms of this.yard.seasonalBlooms)blooms.visible=current.season!=='winter';
    this.yardSnow=this.weather.visualKind==='snow'?Math.max(.75,current.snow):current.snow;
    const hour = THREE.MathUtils.euclideanModulo(minute,1440);
    const phase = dayPhase({day:1,minute:hour});
    if(phase!==this.lastDayPhase) {
      this.lastDayPhase=phase;
      const night=phase==='night'||phase==='evening';
      this.remote?.setNight(night);
      if(this.place==='district')this.district?.setNight(night);
    }
    // Smooth solar cycle: cool predawn, amber sunrise, clear midday, honeyed
    // golden hour and a blue twilight. No shadow maps or extra render passes.
    const keys=SOLAR_KEYS;
    const index = keys.findIndex(key=>key.t>=hour);
    const end = keys[Math.max(1,index)];
    const begin = keys[Math.max(0,Math.max(1,index)-1)];
    const progress=THREE.MathUtils.smoothstep(hour,begin.t,end.t);
    const mix=(a:number,b:number)=>THREE.MathUtils.lerp(a,b,progress);
    const mixed=(a:number,b:number)=>new THREE.Color(a).lerp(new THREE.Color(b),progress);
    this.sun.intensity=mix(begin.sun,end.sun)*1.07;
    this.sun.color.copy(mixed(begin.warm,end.warm));
    this.ambient.intensity=mix(begin.ambient,end.ambient)*.90;
    if(this.place==='home'){
      // Slightly stronger key/fill separation in daylight; no extra lights.
      const daylight=THREE.MathUtils.smoothstep(this.sun.intensity,.8,2.1);
      this.ambient.intensity*=1-.065*daylight;
      this.sun.intensity*=1+.035*daylight;
    }
    this.ambient.color.copy(mixed(0xbdcee4,0xeef2fb))
      .lerpColors(new THREE.Color(0xbdcee4),new THREE.Color(0xeef2fb),
        THREE.MathUtils.smoothstep(this.sun.intensity,.33,1.7));
    this.ambient.groundColor.setHex(0xbca58b).lerp(new THREE.Color(0x687a86),
      1-THREE.MathUtils.smoothstep(this.sun.intensity,.40,1.70));
    const sky=mixed(begin.sky,end.sky);
    (this.scene.background as THREE.Color).copy(sky);
    if(this.scene.fog)this.scene.fog.color.copy(sky);
    const lampLevel=this.place==='home'?THREE.MathUtils.clamp(mix(begin.glow,end.glow)/1.36,0,1):0;
    this.lampNight=lampLevel;bedsideGlow.emissiveIntensity=lampLevel*.85;
    const stableHome=this.place==='home'&&this.lightingExperiment!=='baseline';
    this.roomGlow.intensity=stableHome&&lampLevel<=.04?0:lampLevel*12;
    this.roomGlow.visible=stableHome||lampLevel>.04;
    this.cottageLamps?.setLevel(lampLevel,stableHome);this.syncRenovationLights();
    if(this.place==='home'&&this.lightingExperiment==='economy'){
      economyHomeFill(this.ambient,lampLevel);
      economyHomePoint(this.roomGlow,this.cottageLamps?.bedroom,this.ownedLampGlow,lampLevel);
    }
    if(this.yard?.night)this.yard.night.visible=this.place==='home'&&(hour>=1135||hour<375);
    const solarAngle=(hour-360)/720*Math.PI;
    this.sun.position.set(-2.6+Math.cos(solarAngle)*6,
      1.8+Math.max(0,Math.sin(solarAngle))*11,
      4.2+Math.cos(solarAngle)*3);
    if(this.place!==SEA_PLACE&&this.place!=='snow-valley')this.weather.light(this.scene,this.place,this.sun,this.ambient);
    else if(this.place==='snow-valley'){
      this.ambient.intensity=Math.max(1.21,this.ambient.intensity);
      this.ambient.groundColor.setHex(0xb9cbd8);
      this.sun.intensity=Math.max(.56,this.sun.intensity);
      if(hour>450&&hour<1035){
        const local=snowWeather(clock);
        this.sun.color.setHex(0xfff0de);
        (this.scene.background as THREE.Color).setHex(local.kind==='clear'?0xa6c8dd:0xb4c9d4);
        this.scene.fog?.color.copy(this.scene.background as THREE.Color);
        if(local.kind!=='clear')this.sun.intensity*=.77;
      }
    }
    if(this.place===SEA_PLACE){
      this.ambient.groundColor.setHex(0xb69b77);this.sun.castShadow=false;
      if(this.scene.fog instanceof THREE.Fog){this.scene.fog.near=94;this.scene.fog.far=185;}
    }
    if(isResidentialPlace(this.place)){
      const lamps=1-THREE.MathUtils.smoothstep(hour,320,480)*(1-THREE.MathUtils.smoothstep(hour,1085,1255));
      this.ambient.intensity=Math.max(.82+lamps*.20,this.ambient.intensity);
      this.ambient.color.lerp(new THREE.Color(0xf6e3cb),lamps*.51);
      this.sun.intensity=Math.max(.40,this.sun.intensity);
      this.sun.color.lerp(new THREE.Color(0xf7ba77),lamps*.44);
      this.sun.castShadow=false;
    }
    if(this.place==='venue'||this.place==='spa'){
      (this.scene.background as THREE.Color).setHex(this.place==='venue'?0x899aa4:0xb8cdc8);
      this.sun.color.setHex(0xfff1de);this.sun.intensity=1.7;this.sun.position.set(-5,11,7);
      this.ambient.color.setHex(0xe4f0ff);this.ambient.groundColor.setHex(0x9ba9a6);this.ambient.intensity=1.45;
    }
    if(this.place==='pub'){(this.scene.background as THREE.Color).setHex(0xb4a89a);this.scene.fog?.color.copy(this.scene.background as THREE.Color);}
    const indoor=interiorLighting(this.place);
    if(indoor){
      this.sun.color.setHex(indoor.warm);this.sun.intensity=indoor.key;this.sun.position.set(-4,10,7);
      this.ambient.color.setHex(0xe4edf4);this.ambient.groundColor.setHex(indoor.floor);this.ambient.intensity=indoor.fill;
    }
    // Mixed indoor/outdoor resort: keep the night sky and readable surfaces.
    if(this.place==='resort'){this.ambient.intensity=Math.max(this.ambient.intensity,1.23);this.sun.intensity=Math.max(this.sun.intensity,.72);}
    if(this.cameraQA||this.perfQA){this.canvas.dataset.venueLight=JSON.stringify({place:this.place,key:this.sun.intensity,fill:this.ambient.intensity,night:phase==='night'||phase==='evening',shadow:this.sun.castShadow});}
    this.horizon.tint(this.scene.background as THREE.Color,this.weather.haze,this.place==='snow-valley'?1:current.snow);
  }

  private createLights(): void {
    this.scene.add(this.ambient);
    // One inexpensive shadowless practical light for evening interiors.
    this.roomGlow.position.set(1.2, 2.65, -2.0);
    this.roomGlow.castShadow = false;
    this.scene.add(this.roomGlow,this.ownedLampGlow);
    this.ownedLampGlow.castShadow=false;
    if(this.lightingExperiment==='economy'){this.roomGlow.visible=false;this.ownedLampGlow.visible=false;}
    // Broad daylight illuminates faces from the open side facing the home camera.
    const sun = this.sun;
    sun.position.set(-2.6, 9, 5.5);
    sun.castShadow = false;
    this.scene.add(sun, sun.target);
  }

  private frameSun(home: boolean): void {
    const offset = home ? 1.8 : 0;
    this.sun.target.position.z = offset;
    this.sun.position.z = 5.5 + offset;

  }

  private register(id: ItemId, group: THREE.Group, point: Point): void {
    this.scene.add(group);
    if(isStaticFurnitureId(id))this.staticFixtureModels.set(id,group);
    if(['sofa','bed','officeChair','table','desk','tv','bookcase','vanity'].includes(id))this.staticBatchRoots.push(group);
    this.itemPoints.set(id, new THREE.Vector3(point.x, 0, point.z));
    group.traverse((part) => {
      if (part instanceof THREE.Mesh) {
        part.userData.interactable = id;
        this.interactiveMeshes.push(part);
      }
    });
  }

  private createHome(): void {
    let stageStarted=diagnostics.start();
    const stage=(id:number)=>{
      if(stageStarted!==null){diagnostics.event('homeStage',performance.now()-stageStarted,id);stageStarted=performance.now();}
    };
    this.entryLeaf = decorateHome(this.scene);
    stage(1);
    this.kitchenCurtains=this.scene.getObjectByName('KitchenWindowCurtains') as THREE.Group;
    if(this.kitchenCurtains)this.register('kitchenWindow',this.kitchenCurtains,points.kitchenWindow);
    this.cottageLamps=buildCottageLights(this.scene);this.renovationCeilings=buildRoomCeilings(this.scene);
    const wing=buildHomeWing(this.scene);
    this.staticBatchRoots.push(this.entryLeaf.parent!,wing);
    this.sideWalls=buildHomeSideWalls(this.scene);
    this.renovationArt=collectRenovation(this.scene);
    stage(2);
    this.yard = buildYard(this.scene);
    stage(3);
    this.homeScene.add(this.festiveTree,this.festiveGarlands.root);
    this.familyCar=buildFamilyCar();
    this.scene.add(this.familyCar);
    this.trackStation(this.stationMeshes,'family-car',this.familyCar);
    this.miniCar=buildMiniCooper();this.scene.add(this.miniCar);this.trackStation(this.stationMeshes,'alina-car',this.miniCar);
    stage(4);
    this.register('grill', this.yard.grill, points.grill);
    polishFurniture(this.yard.table,false);
    this.register('yardTable', this.yard.table, points.yardTable);
    this.register('pergola',this.yard.pergolaTouch,points.pergola);
    this.register('gardenBench',this.yard.gardenBenchTouch,points.gardenBench);
    this.register('gardenSwing',this.yard.gardenSwingTouch,points.gardenSwing);
    buildPersonalFurniture(this.scene, model => this.register('bookcase',model,
      new THREE.Vector3(points.bookcase.x,0,points.bookcase.z)),
      (id,model)=>this.staticFixtureModels.set(id,model),model=>this.register('vanity',model,points.vanity));
    buildSoftRugs(this.scene,(id,model)=>this.staticFixtureModels.set(id,model));
    stage(5);
    let desktop:THREE.Group|undefined;
    buildFurniture((id, furniture, point) => {
      batchRigidParts(furniture, true);
      polishFurniture(furniture,false);
      if(id==='desk')desktop=furniture;
      if(id==='coffeeMaker'){
        this.coffeeModels=furniture;
        watchElectronicsModels(furniture.children[0],model=>{
          polishFurniture(model,false);
          model.traverse(part=>{if(part instanceof THREE.Mesh){part.userData.interactable=id;this.interactiveMeshes.push(part);}});
        });
      }
      if(id==='tv'){
        const hardware=this.homeEffects.mountTv(furniture);
        watchElectronicsModels(hardware,model=>model.traverse(part=>{
          if(part instanceof THREE.Mesh){part.userData.interactable=id;this.interactiveMeshes.push(part);}
        }));
      }
      if(Object.hasOwn(BATH_FIXTURES,id)){const holder=new THREE.Group();holder.name='Bath slot '+id;holder.add(furniture);this.bathModels.set(id as BathFixture,{holder,stock:furniture});this.register(id,holder,point);}else this.register(id, furniture, point);
    });
    stage(6);
    this.computerScreens=new HomeComputerScreens(desktop!,this.extensions.stations.get(HOME_LAPTOP)!);
    this.computerScreens.hardwareGroup('desktop').traverse(part=>{if(part instanceof THREE.Mesh){part.userData.interactable='desk';this.interactiveMeshes.push(part);}});
    for(const device of ['desktop','laptop'] as const){
      const hardware=this.computerScreens.hardwareGroup(device);
      watchElectronicsModels(hardware,model=>model.traverse(part=>{
        if(!(part instanceof THREE.Mesh))return;
        const id=hardware.parent?.userData.furnitureId;
        if(typeof id==='number')part.userData.furnitureId=id;
        else if(device==='desktop')part.userData.interactable='desk';
        else part.userData.station=HOME_LAPTOP;
        (device==='desktop'?this.interactiveMeshes:this.stationMeshes).push(part);
      }));
    }
    this.scene.add(this.extensions.group);
    this.gardenArt=buildGardenArt(this.homeScene,(id,root)=>this.trackStation(this.stationMeshes,id,root));
    for (const [id, group] of this.extensions.stations) this.trackStation(this.stationMeshes, id, group);
    stage(7);
    this.createPetBowls();
    this.createFurnitureParcels();
    this.staticBatchRoots.push(this.yard.night.parent!,this.familyCar,this.miniCar);
    for(const id of ['nightstandLeft','nightstandRight','rugLiving','rugWork','rugSleep'] as const){const root=this.staticFixtureModels.get(id);if(root)this.staticBatchRoots.push(root);}
    this.raycaster.layers.enable(STATIC_PICK_LAYER);
    stage(8);
  }

  /** Dirty plates are lightweight, shared visual props. The authoritative
   * counts live on the server and survive reloading the household. */
  updateFurnitureDeliveryTime(nowMinute:number):void {
    if(!this.household||this.place!=='home')return;
    const count=this.household.furnishing.orders.filter(item=>item.readyAt<=nowMinute).length;
    this.furnishingParcels.visible=count>0;
    this.furnishingParcels.children.forEach((model,index)=>{model.visible=index<count;});
  }

  private createFurnitureParcels():void {
    this.furnishingParcels.name='Доставленные коробки мебели';
    for(let i=0;i<4;i++){
      const box=new THREE.Mesh(cube,finish([0xc79a69,0xb99064,0xdeb88e,0xc49a6c][i],'wood'));
      box.scale.set(.65+i%2*.12,.38+i%3*.11,.58);
      box.position.set(3.40+(i%2)*.72,.21+i%3*.045,5.85+Math.floor(i/2)*.68);
      this.furnishingParcels.add(box);
      const tape=new THREE.Mesh(cube,finish(0xe9d5a9,'fabric'));
      tape.scale.set(.07,.012,.60);
      tape.position.set(0,.51,0);box.add(tape);
    }
    this.furnishingParcels.visible=false;
    this.homeScene.add(this.furnishingParcels);
  }

  private renderOwnedFurniture(placed:readonly PlacedFurniture[]):void {
    const signature=JSON.stringify([placed,this.household?.furnishing.soldFixtures?.includes('desk')??false,this.household?.furnishing.soldFixtures?.includes('bed')??false]);
    if(signature===this.furnishingVisualKey)return;
    this.furnishingVisualKey=signature;
    const desktop=this.computerScreens.hardwareGroup('desktop');
    const laptop=this.computerScreens.hardwareGroup('laptop');
    const desktopId=desktop.parent?.userData.furnitureId as number|undefined;
    const laptopId=laptop.parent?.userData.furnitureId as number|undefined;
    reconcileFurnitureModels(this.furnishingModels,placed,item=>{
      const model=buildFurnishingModel(item.sku,item.finish);
      model.traverse(part=>{
        if(part instanceof THREE.Mesh){
          part.userData.furnitureId=item.id;
          this.interactiveMeshes.push(part);
        }
      });
      this.homeScene.add(model);
      return model;
    },model=>{
      // Shared hardware must be detached before model-owned buffers are freed.
      if(desktop.parent===model)this.computerScreens.hostDesktop(null);
      if(laptop.parent===model)this.computerScreens.hostLaptop(null);
      const removed=new Set<THREE.Object3D>();
      model.traverse(part=>removed.add(part));
      for(let i=this.interactiveMeshes.length-1;i>=0;i--)
        if(removed.has(this.interactiveMeshes[i]))this.interactiveMeshes.splice(i,1);
      model.removeFromParent();
      disposeFurnitureModel(model);
    },(model,item)=>{
      model.position.set(item.x,isSurfaceDevice(item.sku)&&this.household?(speakerHeight(this.household.furnishing,item)??.01):.01,item.z);
      model.rotation.y=item.rotation*Math.PI/2;model.visible=item.id!==this.buildSource;
      if(item.sku==='pet-bed-stairs'&&this.household){
        const site=dogBedSites(this.household,item)[0];
        model.scale.y=site?site.height/.76:model.userData.originalScaleY;
      }
    });
    this.frameFurniture=frameFurnitureEntries(this.furnishingModels);
    const notebook=preferredFurniture(placed,laptopId,item=>isNotebookDesk(item.sku));
    const notebookModel=notebook?this.furnishingModels.get(notebook.id)!:null;
    this.computerScreens.hostLaptop(notebookModel);
    const replacement=this.household?.furnishing.soldFixtures?.includes('desk')
      ?preferredFurniture(placed,desktopId,item=>FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku)):undefined;
    this.computerScreens.hostDesktop(replacement?this.furnishingModels.get(replacement.id)!:null);
  }

  focusDesktopFurniture(id:number):void{
    if(!this.household?.furnishing.soldFixtures?.includes('desk'))return;
    const item=this.household.furnishing.placed.find(entry=>entry.id===id);
    if(item&&FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku)){
      const model=this.furnishingModels.get(id);
      if(model)this.computerScreens.hostDesktop(model);
    }
  }

  setFurnishingPick(onTarget:(x:number,z:number,precise?:boolean)=>{x:number;z:number;y?:number;rotation?:Rotation}|null,onItem:(id:number)=>void):void {
    this.furnishingPlaceCallback=onTarget;
    this.furnishingItemCallback=onItem;
  }

  beginFurnishingPlacement(sku:string,finish:FurnitureFinish,rotation:Rotation,source?:PlacedFurniture):void {
    this.endFurnishingPlacement();
    this.setFollowPlayer(false);this.inspected=null;this.cameraMove=null;
    this.buildCamera={position:this.camera.position.clone(),target:this.controls.target.clone(),min:this.controls.minPolarAngle,max:this.controls.maxPolarAngle,polar:this.controls.minDistance,rotate:this.controls.enableRotate,distance:this.controls.maxDistance};
    this.buildPan=false;this.buildSource=source?.id;
    if(source){const model=this.furnishingModels.get(source.id);if(model)model.visible=false;}
    this.speakerGhost=isSurfaceDevice(sku);
    this.furnishingGhost=createPlacementGhost(sku,finish);
    this.furnishingGhost.rotation.y=rotation*Math.PI/2;
    const info=FURNITURE_BY_ID.get(sku)!;
    const sizeW=info.width+.065,sizeD=info.depth+.065;
    this.furnishingFootprint=new THREE.Mesh(new THREE.PlaneGeometry(sizeW,sizeD),
      new THREE.MeshBasicMaterial({color:0x66ad78,transparent:true,opacity:.25,
        depthWrite:false,side:THREE.DoubleSide}));
    this.furnishingFootprint.rotation.x=-Math.PI/2;
    this.furnishingFootprint.position.y=.018;
    this.furnishingFootprint.renderOrder=2;
    this.furnishingGhost.add(this.furnishingFootprint);
    this.furnishingOutline=new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(sizeW,sizeD)),
      new THREE.LineBasicMaterial({color:0x268f51,transparent:true,opacity:.95}));
    this.furnishingOutline.rotation.x=-Math.PI/2;
    this.furnishingOutline.position.y=.023;
    this.furnishingGhost.add(this.furnishingOutline);
    this.furnishingGhostMaterials=[];
    this.furnishingGhost.traverse(obj=>{
      if(obj instanceof THREE.Mesh && obj!==this.furnishingFootprint)
        this.furnishingGhostMaterials.push(obj.material as THREE.MeshStandardMaterial);
    });
    this.homeScene.add(this.furnishingGhost);
    this.buildGrid=new THREE.GridHelper(40,80,0x699b84,0x799486);this.buildGrid.position.set(4,.052,0);const gridMat=this.buildGrid.material as THREE.Material;gridMat.transparent=true;gridMat.opacity=.22;gridMat.depthWrite=false;this.homeScene.add(this.buildGrid);
    if(this.speakerGhost&&this.household){const guides=new THREE.Group();for(const s of speakerSurfaces(this.household.furnishing)){const mesh=new THREE.Mesh(new THREE.PlaneGeometry(s.w,s.d),new THREE.MeshBasicMaterial({color:0x38b875,transparent:true,opacity:.20,depthWrite:false,side:THREE.DoubleSide}));const a=s.rotation*Math.PI/2;mesh.rotation.set(-Math.PI/2,0,a);mesh.position.set(s.x+s.u*Math.cos(a)+s.v*Math.sin(a),s.y+.005,s.z-s.u*Math.sin(a)+s.v*Math.cos(a));guides.add(mesh);}this.homeScene.add(guides);this.speakerSurfaceGuides=guides;}
    this.setFurnishingValidity(false);
    // Start with a meaningful home-room location instead of a ghost floating
    // above the center of the house. The same callback updates the UI.
    const first=this.speakerGhost&&this.household?speakerSurfaces(this.household.furnishing)[0]:undefined;
    const a=(first?.rotation??0)*Math.PI/2;
    const target=source?this.furnishingPlaceCallback?.(source.x,source.z,true):first?this.furnishingPlaceCallback?.(first.x+first.u*Math.cos(a)+first.v*Math.sin(a),first.z-first.u*Math.sin(a)+first.v*Math.cos(a)):this.furnishingPlaceCallback?.(13.45,-5.65);
    if(target){this.furnishingGhost.position.set(target.x,target.y??.04,target.z);if(target.rotation!==undefined)this.furnishingGhost.rotation.y=target.rotation*Math.PI/2;}
    this.controls.target.set(this.furnishingGhost.position.x,0,this.furnishingGhost.position.z+1.15);this.setBuildView(true);
  }

  turnFurnishingPlacement(rotation:Rotation):void {
    const ghost=this.furnishingGhost;
    if(!ghost)return;
    ghost.rotation.y=rotation*Math.PI/2;
    const newTarget=this.furnishingPlaceCallback?.(ghost.position.x,ghost.position.z,true);
    if(newTarget){ghost.position.set(newTarget.x,newTarget.y??.04,newTarget.z);if(newTarget.rotation!==undefined)ghost.rotation.y=newTarget.rotation*Math.PI/2;}
  }

  moveFurnishingPreview(x:number,z:number,rotation:Rotation):void{const ghost=this.furnishingGhost;if(!ghost)return;const point=this.furnishingPlaceCallback?.(x,z,true);ghost.position.set(point?.x??x,point?.y??.04,point?.z??z);ghost.rotation.y=(point?.rotation??rotation)*Math.PI/2;}
  setBuildPan(pan:boolean){this.buildPan=pan;}
  browseBuild(on:boolean){if(!on){if(!this.buildBrowsing)return;this.buildBrowsing=false;this.restoreBuildCamera();return;}if(this.place!=='home')return;this.endFurnishingPlacement();this.setFollowPlayer(false);this.inspected=null;this.cameraMove=null;this.buildCamera={position:this.camera.position.clone(),target:this.controls.target.clone(),min:this.controls.minPolarAngle,max:this.controls.maxPolarAngle,polar:this.controls.minDistance,rotate:this.controls.enableRotate,distance:this.controls.maxDistance};this.buildBrowsing=true;this.buildPan=true;this.focusBuildRoom('all');}
  focusBuildItem(){if(!this.furnishingGhost)return;const p=this.furnishingGhost.position,delta=this.camera.position.clone().sub(this.controls.target);this.controls.target.set(p.x,0,p.z+1.15);this.camera.position.copy(this.controls.target).add(delta);this.controls.update();}
  focusBuildRoom(id:string){if(!this.buildBrowsing&&!this.furnishingGhost)return;const room=DUST_ROOMS.find(r=>r.id===id);const x=room?(room.minX+room.maxX)/2:id==='yard'?3:3.1,z=room?(room.minZ+room.maxZ)/2:id==='yard'?10:-1.2;this.controls.target.set(x,0,z+1.1);this.setBuildView(true);const width=room?room.maxX-room.minX:id==='yard'?32:27;const height=room?room.maxZ-room.minZ:id==='yard'?13:14;const fov=Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2));const h=Math.max(10,width/(2*fov*this.camera.aspect)*1.12,height/(2*fov)*1.12);this.controls.maxDistance=Math.max(this.controls.maxDistance,h+2);this.camera.position.copy(this.controls.target).add(new THREE.Vector3(0,h,h*.055));this.controls.update();}
  private restoreBuildCamera(){if(this.buildCamera){const c=this.buildCamera;const damping=this.controls.enableDamping;this.controls.enableDamping=false;this.controls.update();this.controls.minPolarAngle=c.min;this.controls.maxPolarAngle=c.max;this.controls.minDistance=c.polar;this.controls.enableRotate=c.rotate;this.controls.maxDistance=c.distance;this.camera.position.copy(c.position);this.controls.target.copy(c.target);this.controls.update();this.controls.enableDamping=damping;this.buildCamera=undefined;}this.buildPan=false;}
  setBuildView(top:boolean){if(!this.furnishingGhost&&!this.buildBrowsing)return;this.cameraMove=null;this.controls.minPolarAngle=top?.055:.24;this.controls.maxPolarAngle=top?.055:1.25;this.controls.minDistance=3;this.controls.enableRotate=!top;const t=this.controls.target;this.camera.position.copy(t).add(new THREE.Vector3(top?0:4,top?11:7,top?.61:6));this.controls.update();}
  zoomBuild(direction:number){if(!this.furnishingGhost&&!this.buildBrowsing)return;const delta=this.camera.position.clone().sub(this.controls.target);delta.setLength(THREE.MathUtils.clamp(delta.length()*(direction>0?.8:1.25),3.2,Math.max(45,this.controls.maxDistance)));this.camera.position.copy(this.controls.target).add(delta);this.controls.update();}

  setFurnishingValidity(valid:boolean):void {
    const tint=valid?0x36be73:0xe45555;
    if(this.furnishingFootprint){
      (this.furnishingFootprint.material as THREE.MeshBasicMaterial).color.setHex(tint);
    }
    if(this.furnishingOutline){
      (this.furnishingOutline.material as THREE.LineBasicMaterial).color.setHex(tint);
    }
    for(const material of this.furnishingGhostMaterials)
      material.emissive.setHex(tint).multiplyScalar(.20);
  }

  private previewFurnitureAt(clientX:number,clientY:number):void {
    if(this.place!=='home'||!this.furnishingGhost)return;
    const bounds=this.canvas.getBoundingClientRect();
    const x=(clientX-bounds.left)/bounds.width*2-1;
    const y=-(clientY-bounds.top)/bounds.height*2+1;
    this.raycaster.setFromCamera(new THREE.Vector2(x,y),this.camera);
    let surfacePoint:THREE.Vector3|undefined;
    if(this.speakerGhost&&this.household){let distance=Infinity;for(const s of speakerSurfaces(this.household.furnishing)){
      const hit=this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-s.y),new THREE.Vector3());if(!hit)continue;
      const a=s.rotation*Math.PI/2,dx=hit.x-s.x,dz=hit.z-s.z,u=dx*Math.cos(a)-dz*Math.sin(a),v=dx*Math.sin(a)+dz*Math.cos(a);
      const dist=hit.distanceTo(this.raycaster.ray.origin);if(Math.abs(u-s.u)<=s.w/2+.12&&Math.abs(v-s.v)<=s.d/2+.12&&dist<distance){distance=dist;surfacePoint=hit;}
    }}
    const point=surfacePoint??this.raycaster.ray.intersectPlane(
      new THREE.Plane(new THREE.Vector3(0,1,0),0),this.vector);
    if(!point)return;
    const selected=this.furnishingPlaceCallback?.(
      Math.round(point.x*100)/100,Math.round(point.z*100)/100);
    if(selected){this.furnishingGhost.position.set(selected.x,selected.y??.04,selected.z);if(selected.rotation!==undefined)this.furnishingGhost.rotation.y=selected.rotation*Math.PI/2;}
  }

  endFurnishingPlacement():void {
    if(this.speakerSurfaceGuides){this.speakerSurfaceGuides.removeFromParent();this.speakerSurfaceGuides.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();(obj.material as THREE.Material).dispose();}});this.speakerSurfaceGuides=null;}
    if(!this.furnishingGhost)return;
    if(this.buildGrid){this.buildGrid.removeFromParent();this.buildGrid.geometry.dispose();(this.buildGrid.material as THREE.Material).dispose();this.buildGrid=undefined;}
    if(this.buildSource!==undefined){const source=this.furnishingModels.get(this.buildSource);if(source)source.visible=true;}this.buildSource=undefined;
    this.restoreBuildCamera();
    const ghost=this.furnishingGhost;
    ghost.removeFromParent();
    disposeFurnitureModel(ghost,true);
    this.furnishingGhost=null;this.speakerGhost=false;
    this.furnishingFootprint=null;
    this.furnishingOutline=null;
    this.furnishingGhostMaterials=[];
  }

  private createDirtyDishes(): void {
    const plateMaterial = finish(0xd6c4ac, 'ceramic');
    const crumbsMaterial = finish(0x8a664c, 'wood');
    for (const station of ['table', 'yardTable'] as const) {
      const place = HOME_PLACEMENTS[station];
      for (let index = 0; index < 6; index++) {
        // Three places along the far tabletop edge, then a little stack
        // directly above the first three. A meal can still use either seat.
        const mesh = new THREE.Mesh(drum, plateMaterial);
        mesh.scale.set(.132, .022, .132);
        mesh.position.set(place.x + (index % 3 - 1) * .34,
          DINING_TOP + .02 + Math.floor(index / 3) * .042,
          place.z + (station === 'table' ? -.37 : .36));
        // A tiny brown residue distinguishes these from ready-to-eat plates.
        const residue = new THREE.Mesh(softCube, crumbsMaterial);
        residue.scale.set(.26, .14, .19);
        residue.position.set(.12, .65, -.08);
        mesh.add(residue);
        mesh.visible = false;
        this.homeScene.add(mesh);
        this.dirtyVisuals[station].push(mesh);
        mesh.userData.interactable='dirtyDishes';
        this.interactiveMeshes.push(mesh);
        residue.userData.interactable='dirtyDishes';this.interactiveMeshes.push(residue);
        const touch=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.55,1,12),new THREE.MeshBasicMaterial({visible:false,transparent:true,opacity:0,depthWrite:false}));
        touch.position.y=.55;touch.userData.interactable='dirtyDishes';mesh.add(touch);this.interactiveMeshes.push(touch);
      }
    }
  }

  /** The original ceramic bowls remain in the batched room geometry. Add only
   * two generous touch targets and six tiny food pieces that reflect server state. */
  private createPetBowls(): void {
    const hitGeometry = new THREE.CylinderGeometry(.255, .255, .09, 16);
    const hitMaterial = new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true,
      opacity:.008, depthWrite:false });
    for (const id of PET_IDS) {
      const { x, z } = PETS[id].bowl;
      const base=buildFurnishingModel('pet-feed-'+id+'-ceramic',id==='verdell'?'sage':'terracotta');base.position.set(x,0,z);this.homeScene.add(base);this.starterBowls[id]=base;
      const hit = new THREE.Mesh(hitGeometry, hitMaterial);
      this.bowlHits[id]=hit;hit.position.set(x, .145, z);
      hit.userData.interactable = 'bowl:' + id;
      this.scene.add(hit);
      this.interactiveMeshes.push(hit);
      for (let i = 0; i < PET_BOWL_CAPACITY; i++) {
        const pellet = new THREE.Mesh(drum, finish(id==='verdell' ? 0x945c31 : 0xb78551, 'wood'));
        const angle = (i / PET_BOWL_CAPACITY) * Math.PI * 2;
        pellet.scale.set(.052,.026,.052);
        pellet.position.set(x + Math.cos(angle)*.075,.118,z + Math.sin(angle)*.075);
        pellet.visible=false;
        this.scene.add(pellet);
        this.bowlFood[id].push(pellet);
      }
    }
  }

  private trackStation(target: THREE.Object3D[], id: string, object: THREE.Group): void {
    const track=(root:THREE.Object3D)=>root.traverse(part => {
      if (part instanceof THREE.Mesh) {
        part.userData.station = id;
        target.push(part);
      }
    });
    track(object);
    // Lake rental and grill models are constructed only when needed.
    if(object.userData.ensureTent||object.userData.fire?.userData.onFoodAdded)object.userData.trackAddedPart=track;
  }

  private currentObstacles() {
    return this.place === 'home' ? this.obstacles : this.externalObstacles;
  }

  private steerPast(role:CharacterId,other: CharacterId, from: Point, target: Point): Point {
    if(this.place==='home'&&isPassageStep(from,target,this.currentObstacles(),floorFor(this.place))){
      resetResidentTraffic(this.collisionFlow[role]);
      return target;
    }
    const bodies: TrafficBody[] = [];
    const neighbor = this.actors[other];
    if (neighbor.root.visible && !this.sleepingOffline.has(other)) {
      const body = neighbor.bodyPosition(this.otherBody);
      bodies.push({ position: { x: body.x, z: body.z }, clearance: RESIDENT_CLEARANCE, person:true, moving:neighbor.isWalking() });
    }
    // Both pets are pass-through for people, including ordinary movement.
    // Static furniture and walls still constrain pet routes.
    if (this.place === 'home'&&!this.gatedWalks.has(role)) for (const id of RESIDENT_BLOCKING_PETS) {
      const pet = this.pets[id].root;
      if (pet.visible && this.pets[id].isGroundTrafficBody()) bodies.push({
        position: { x: pet.position.x, z: pet.position.z },
        clearance: PET_PERSON_CLEARANCE,
      });
    }
    if(this.place==='home'||this.place==='district'||this.place==='park')for(const body of this.neighborBodies){
      if(Math.hypot(body.position.x-from.x,body.position.z-from.z)<2.8)bodies.push(body);
    }
    const actor = this.actors[role];
    const dx=target.x-from.x,dz=target.z-from.z;
    const otherDirection={x:Math.sin(neighbor.root.rotation.y),z:Math.cos(neighbor.root.rotation.y)};
    const dist=Math.hypot(neighbor.root.position.x-from.x,neighbor.root.position.z-from.z);
    const opposed=dx*otherDirection.x+dz*otherDirection.z < -.35*Math.hypot(dx,dz);
    const approaching=dx*(neighbor.root.position.x-from.x)+dz*(neighbor.root.position.z-from.z) > 0;
    const yieldToOncoming=role==='vlad'&&actor.isWalking()&&neighbor.isWalking()&&dist<1.15&&opposed&&approaching;
    return smoothResidentTrafficStep(from,target,bodies,this.currentObstacles(),floorFor(this.place),
      this.collisionFlow[role],this.movementDt,yieldToOncoming);
  }

  parkConversation():void{if(this.place==='park')for(const role of ['vlad','alina'] as const)this.actors[role].parkConversation();}
  private playParkDog(action:string,role:CharacterId):void{
    const dog=this.pets.verdell,actor=this.actors[role],obstacles=this.place==='park'&&isDogAgility(action)?placeObstacles('park',undefined,action):this.currentObstacles(),floor=floorFor(this.place);
    const start=nearestClearPoint(dog.root.position,obstacles,floor);if(!start)return;
    if(this.place==='park'&&isDogAgility(action)){const course=agilityPath(action),entry=course[0],route=findRoute(start,entry,obstacles,floor);if(route&&course.slice(1).every((p,i)=>segmentIsClear(course[i],p,obstacles,floor))){this.parkDogUntil=this.visualSeconds+30;this.dogTrail=[];this.lastDogPoint=null;dog.followRoute(route.map(p=>new THREE.Vector3(p.x,0,p.z)),'wander');this.agilityOwner=role;this.agilityAction=action;this.agilityWaiting={entry,releaseAt:this.agilityGatedRole===role?Infinity:this.visualSeconds+8};if(this.agilityGatedRole===role)this.parkDogUntil=Infinity;this.agilityQAExit=undefined;}return;}
    const owner=nearestClearPoint({x:actor.root.position.x-.55,z:actor.root.position.z+.35},obstacles,floor);if(!owner)return;
    const goal=nearestClearPoint({x:owner.x-2.0,z:owner.z+1.3},obstacles,floor);if(!goal)return;
    this.parkDogUntil=this.visualSeconds+(isDogAgility(action)?23:action==='dogToilet'?6:15);
    this.dogTrail=[];this.lastDogPoint=null;
    if(action==='dogRoll'){dog.parkRoll();return;}
    if(action==='dogToilet'){
      const route=findRoute(start,goal,obstacles,floor);if(route)dog.followRoute(route.map(p=>new THREE.Vector3(p.x,0,p.z)),'toilet');return;
    }
    if(action==='dogFetch'||action==='dogChase'){
      const first=findRoute(start,goal,obstacles,floor),second=findRoute(goal,owner,obstacles,floor);if(first&&second){
        const points=[...first,...second].map(p=>new THREE.Vector3(p.x,0,p.z));
        if(action==='dogFetch'){dog.followRoute(points,'fetch',undefined,undefined,{point:goal,pickupRemaining:1});dog.setParkStick();}
        else{const loop=findRoute(owner,goal,obstacles,floor);dog.followRoute([...points,...(loop??[]).map(p=>new THREE.Vector3(p.x,0,p.z)),...second.map(p=>new THREE.Vector3(p.x,0,p.z))],'wander');}
        return;
      }
    }
    dog.react('play');
  }

  private sitAt(role: CharacterId, station: Station): void {
    const actor = this.actors[role];
    if(station.id==='studio-rest'){actor.setFurniturePose('sit',new THREE.Vector3(station.center.x-.70,-.31,station.center.z+.045),0);return;}
    if(station.action.kind==='lake'&&station.action.facility==='fire'){const side=role==='vlad'?-1:1;actor.setFurniturePose('sit',new THREE.Vector3(station.center.x+side*LAKE_FIRE_SEAT_OFFSET,-.09,station.center.z),side<0?Math.PI/2:-Math.PI/2);return;}
    if(station.action.kind==='picnic'){
      actor.setFurniturePose('sit',new THREE.Vector3(station.center.x+(role==='vlad'?-.50:.50),role==='vlad'?-.76:-.71,station.center.z+.39),Math.PI);return;
    }
    if(station.action.kind==='swing'){
      actor.setFurniturePose('sit',new THREE.Vector3(station.center.x+(role==='vlad'?-.47:.47),0,station.center.z+.12),0);
      const pivot=this.remote?.stations.get(station.id)?.getObjectByName('Leisure swing pivot');
      if(pivot)actor.markParkSwing(pivot.getWorldPosition(new THREE.Vector3()),.6575);
      return;
    }
    const cafe = station.action.kind === 'dine';
    if(this.place==='park'&&station.action.kind==='rest'){actor.setSpaSeat(approachFor(station,role).x,station.center.z+.12,PARK_BENCH_TOP,0);return;}
    actor.setFurniturePose('sit', new THREE.Vector3(approachFor(station, role).x,
      role === 'vlad' ? -.24 : -.19, station.center.z + (cafe ? .51 : .12)), cafe ? Math.PI : 0);
  }

  private syncCafeServings(state:GameState){
    const minute=clockMinutes(state.clock),ready=this.remote?.root.userData.cafeTableReady;
    for(const id of ['vlad','alina'] as const){
      const order=state.world.cafe[id],plate=this.meals.get(id)!,station=stationById('cafe',order?.table);
      const eating=this.actors[id].audioMotion().activity==='eat';
      if(eating)continue; // Task start owns the plate or held glass.
      const visible=!!station&&!!order&&order.readyAt<=minute&&(!ready||ready(id,order,minute));
      if(visible){const key=order!.item+':'+order!.readyAt+':'+station!.id;if(!plate.visible||plate.userData.cafeKey!==key){this.showMeal(id,station!.center.x+(id==='vlad'?-.40:.40),1.01,station!.center.z-.10,order!.item);plate.userData.cafeKey=key;}}
      else if(plate.userData.cafeKey){plate.visible=false;delete plate.userData.cafeKey;}
    }
  }

  private playCafeDrink(role:CharacterId,item:unknown):boolean {
    if(!isCafeItem(item))return false;
    const actor=this.actors[role];
    if(isCafeWine(item)){const red=item==='cafeRedDry'||item==='cafeRedSemi',color=item==='cafeRedDry'?0x6a2639:item==='cafeRedSemi'?0x9d354b:item==='cafeWhiteDry'?0xe1ce8a:0xe9b968;actor.playResortDrink(color,false,red?'redWine':'whiteWine');return true;}
    if(isCafeCoffee(item)||item==='tea'||item==='cafeCocoa'){actor.playResortDrink(item==='tea'?0xaa6c36:item==='cafeMocha'||item==='cafeCocoa'?0x805034:0xba8a5c,true);return true;}
    if(item==='cafeLemonade'){actor.playResortDrink(0xe7d999,false,'lemonade');return true;}
    return false;
  }

  private startFloatingBreakfast(role:CharacterId){const actor=this.actors[role],x=RESORT_WATER.pool.x+(role==='vlad'?-1:1)*RESORT_FLOAT_BREAKFAST.offset;actor.setSpaSeat(x,RESORT_FLOAT_BREAKFAST.seatZ,RESORT_FLOAT_BREAKFAST.seatTop,0);actor.snapFurnitureOffset();actor.playActivity('eat',new THREE.Vector3(x-.16,RESORT_WATER.pool.surface+.115,RESORT_FLOAT_BREAKFAST.trayZ-.02),'butterCroissant',true);if(this.remote)(this.remote.root.userData.resortBreakfasts??={})[role]={started:this.visualSeconds,phase:0};}
  playCabanaRefreshment(role:CharacterId,item:import('../shared/lake').RestRefreshment,active:boolean){
    const actor=this.actors[role],station=stationById('resort','resort-cabana')!,p=resortLieAnchor(station.center,role,'resortCabana');
    if(!active){actor.finishRestDrink();actor.setFurniturePose('idle',new THREE.Vector3(p.x,p.y,p.z),p.yaw);actor.snapFurnitureOffset();actor.playDomesticActivity('spaRecline');return;}
    const action=resortRestOrder('resortCabana',item);if(!action)return;const d=RESORT_ACTIONS[action];
    actor.finishActivity();actor.setSpaSeat(p.x,station.center.z+RESORT_CABANA.length/2-.16,RESORT_CABANA.top,0);actor.snapFurnitureOffset();
    if(d.eat){const dish=RESORT_GRILL[d.eat].dish;actor.playCampMeal(isResortPremiumDish(d.eat)?`resortDish-${d.eat}`:dish,dish);}
    else if(d.drink){const drink=RESORT_DRINKS[d.drink];actor.playRestDrink(drink.color,d.drink==='coffee'||d.drink==='tea',d.drink);}
  }
  playResortTableRefreshment(role:CharacterId,action:ResortAction,active:boolean){const actor=this.actors[role],d=RESORT_ACTIONS[action];if(!active){actor.finishRestDrink();this.meals.get(role)!.visible=false;if(this.remote?.root.userData.resortDining)delete this.remote.root.userData.resortDining[role];return;}const station=stationById('resort',d.facility==='dining'?'resort-dining':'resort-terrace')!,x=station.center.x,z=station.center.z,offset=(role==='vlad'?-1:1)*(d.facility==='dining'?.65:.8),dish=d.meal?RESORT_MEAL_DISHES[d.meal][0]:d.eat?RESORT_GRILL[d.eat].dish:undefined;if(!dish)return;if(d.meal&&this.remote)(this.remote.root.userData.resortDining??={})[role]=true;const plate=this.showMeal(role,x+offset,d.facility==='dining'?.82:.872,z+.27,d.eat&&isResortPremiumDish(d.eat)?`resortDish-${d.eat}`:dish);actor.playResortTableMeal(plate,dish);}
  playCampRefreshment(role:CharacterId,meal:LakeMeal,active:boolean){const actor=this.actors[role];if(!active){actor.finishRestDrink();this.meals.get(role)!.visible=false;return;}if(meal==='coffee'){actor.playCampCoffee();return;}const dish=meal==='mushroomSoup'||meal==='chanterelleCream'||meal==='mushroomMix'?meal:meal==='sausages'||meal==='skewers'?'campSkewers':meal==='marshmallow'?'campMarshmallow':meal==='fish'||meal==='foil'?'lakeFish':meal==='potato'?'campPotato':'lakeSoup';this.meals.get(role)!.visible=false;actor.playCampMeal(dish,(meal==='mushroomSoup'||meal==='soup'?'chickenSoup':'salmonLemon') as RecipeId);}
  private showMeal(role: CharacterId, x: number, y: number, z: number,
    dish?:ServedDish): THREE.Vector3 {
    const meal = this.meals.get(role)!;
    meal.position.set(x, y, z);meal.rotation.y=0;const tray=meal.getObjectByName('Breakfast tray');if(tray)tray.visible=false;
    const grilled = dish!==undefined && isGrillRecipe(dish as RecipeId);
    // Give each ordered/selected dish its own recognizable light 3D serving.
    // Reinitialize on task START only, never regenerate meshes every frame.
    const indoor = meal.getObjectByName('Indoor serving')! as THREE.Group;
    indoor.scale.setScalar(1);
    const ceramic=meal.getObjectByName('Serving ceramic');if(ceramic)ceramic.visible=!(this.place==='cafe'&&isCafeItem(dish)&&isCafeWine(dish));
    indoor.position.y=this.place==='cafe'&&isCafeItem(dish)&&isCafeWine(dish)?0:.035;
    indoor.visible = !grilled;
    if(!grilled)selectIndoorDish(indoor,dish);
    const food = meal.getObjectByName('Grilled serving')!;
    food.scale.setScalar(1);
    food.visible = grilled;
    if(grilled)selectGrilledFood(food,dish as RecipeId);
    meal.visible = !isHomeDrink(dish);
    return new THREE.Vector3(x,y+.08,z);
  }

  walkTo(role: CharacterId, target: { x: number; z: number }, onArrive = () => {}, exact=false): boolean {
    const actor = this.actors[role];
    const obstacles = this.currentObstacles();
    const from = nearestClearPoint(actor.root.position, obstacles, floorFor(this.place));
    const to = exact?(pointIsClear(target,obstacles,floorFor(this.place))?target:null):nearestClearPoint(target, obstacles, floorFor(this.place));
    const routeStarted=diagnostics.start();
    let path = from && to ? findRoute(from, to, obstacles, floorFor(this.place)) : null;
    if(this.place==='spa'&&from&&to){
      const peer=this.actors[role==='vlad'?'alina':'vlad'];
      if(peer.root.visible&&!peer.isWalking()){
        const body=peer.bodyPosition(this.otherBody),r=RESIDENT_CLEARANCE+.04;
        const occupied=[...obstacles,{minX:body.x-r,maxX:body.x+r,minZ:body.z-r,maxZ:body.z+r}];
        path=findRoute(from,to,occupied,floorFor(this.place))??path;
      }
    }
    diagnostics.duration('route',routeStarted);
    if (!path) return false;
    actor.walkPath(path.map(p => new THREE.Vector3(p.x, 0, p.z)), onArrive);
    return true;
  }

  /** Unlike visual-only navigation, a work approach must reach the requested point. */
  runVerifiedPath(role:CharacterId,target:Point,onArrive:()=>void):boolean{
    const sequence=++this.taskSequence[role],place=this.place,actor=this.actors[role];
    this.closeStorage(role);this.preparations.delete(role);
    this.homeArrived.delete(role);this.gatedWalks.set(role,newWalkStall());
    const walking=this.walkTo(role,target,()=>{
      if(sequence!==this.taskSequence[role]||this.place!==place)return;
      this.gatedWalks.delete(role);
      if(Math.hypot(actor.root.position.x-target.x,actor.root.position.z-target.z)>.15)return;
      this.homeArrived.add(role);onArrive();
    });
    if(!walking)this.gatedWalks.delete(role);
    return walking;
  }

  runLocationPath(role: CharacterId, path: { x: number; z: number }[], station?: string, onArrive = () => {},walkSpeed?:number,walkMinute?:number): void {
    this.gatedWalks.delete(role);++this.taskSequence[role];
    const target = path.at(-1);
    if (!target) { onArrive(); return; }
    this.closeStorage(role);
    this.preparations.delete(role);
    const arrival = () => {
      const site = stationById(this.place, station);
      if (site) {
        const actor = this.actors[role];
        actor.faceTowards(this.vector.set(site.center.x, 0, site.center.z));
        if (site.action.kind === 'fridge' || site.action.kind === 'cupboard') {
          this.openStorage(site.id, role);
          actor.playDomesticActivity('reach');
          this.preparations.set(role, { remaining: 1.5, next: () => actor.finishActivity() });
        }
      }
      onArrive();
    };
    const actor=this.actors[role];
    if (this.followingPlayer && this.place==='district' && role===this.localRole) {
      this.neighborhoodView=false;
      this.inspected=null;
      this.frameDistrictResident();
      this.controls.minDistance=10;
      this.controls.maxDistance=96;
      this.followSubject=actor.root;
      this.followPoint.copy(actor.root.position);
      this.cameraMove=this.residentDistrictFrame(actor.root.position,this.compactPortrait.matches);
    }
    // Use the server's route directly. A moving body can briefly lag or steer
    // aside, so replan only if the visible avatar cannot join the first leg.
    if(walkSpeed!==undefined){
      if(walkMinute!==undefined){this.neighborMinute=walkMinute;this.companionClock={minute:walkMinute,last:performance.now()};}
      // Companion paths are pre-validated against static geometry. If the
      // visual client is behind, reconnect to the first safe waypoint rather
      // than shortcutting the entire route at normal speed.
      const points=path.map(p=>new THREE.Vector3(p.x,0,p.z));
      if(!segmentIsClear(actor.root.position,path[0],this.currentObstacles(),floorFor(this.place))){
        const prefix=findRoute(actor.root.position,path[0],this.currentObstacles(),floorFor(this.place));
        if(!prefix)return;
        points.unshift(...prefix.map(p=>new THREE.Vector3(p.x,0,p.z)));
      }
      actor.walkPath(points,arrival,walkSpeed);return;
    }
    if (segmentIsClear(actor.root.position,path[0],this.currentObstacles(),floorFor(this.place)) ||
        !this.walkTo(role,target,arrival)) actor.walkPath(path.map(p=>new THREE.Vector3(p.x,0,p.z)),arrival);
  }

  openStorage(id: string, role = this.localRole): void {this.openDoors.set(role,id);}
  closeStorage(role = this.localRole): void {this.openDoors.delete(role);}

  impulseReceipt(){
    const shop=this.place==='petshop'?'petshop':'electronics';
    const actor=this.actors[this.localRole],station=stationById(shop,shop==='petshop'?'pet-cash':'tech-cash')!;
    if(this.place!==shop||!actor.root.visible||actor.isWalking()||Math.hypot(actor.root.position.x-station.approach.x,actor.root.position.z-station.approach.z)>1.1)return;
    const motion=actor.audioMotion();if(motion.activity&&motion.activity!=='reach'||motion.pose!=='idle')return;
    this.clearImpulseCue();
    if(!this.marketPayProps){this.marketPayProps=marketPaymentProps();for(const p of Object.values(this.marketPayProps)){p.visible=false;this.scene.add(p);}}
    if(!this.marketItem||this.marketItemKind!=='box'){if(this.marketItem)disposeMarketProp(this.marketItem);this.marketItem=buildMarketGoods('box');this.marketItemKind='box';this.scene.add(this.marketItem);}
    this.marketItem.visible=false;this.impulseCue={role:this.localRole,start:this.visualSeconds,station};
    if(this.cameraQA){this.canvas.dataset.shopReceiptQA=JSON.stringify({phase:'start',station:station.id});for(const key of ['Card','Receipt','Box']){delete this.canvas.dataset['shopFrame'+key];delete this.canvas.dataset['shopPhase'+key];}}
    actor.faceTowards(this.marketTarget.set(station.center.x,0,station.center.z));actor.playDomesticActivity('reach',this.marketTarget.set(station.center.x+.52,1.12,station.center.z+.22));
  }
  private clearImpulseCue(){if(!this.impulseCue)return;const actor=this.actors[this.impulseCue.role];if(actor.audioMotion().activity==='reach')actor.finishActivity();this.impulseCue=undefined;if(this.marketItem)this.marketItem.visible=false;if(this.marketPayProps)for(const p of Object.values(this.marketPayProps))p.visible=false;if(this.cameraQA)this.canvas.dataset.shopReceiptQA=JSON.stringify({phase:'done',activity:actor.audioMotion().activity??null,propsHidden:!this.marketItem?.visible&&(!this.marketPayProps||Object.values(this.marketPayProps).every(p=>!p.visible))});}
  private updateImpulseCue(){
    const cue=this.impulseCue;if(!cue)return;const a=this.actors[cue.role],t=this.visualSeconds-cue.start;
    if((cue.station.id==='pet-cash'?this.place!=='petshop':this.place!=='electronics')||cue.role!==this.localRole||a.isWalking()||a.audioMotion().activity!=='reach'||t>=IMPULSE_RECEIPT_SECONDS){this.clearImpulseCue();return;}
    const phase=impulseReceiptPhase(t);impulseReceiptTarget(cue.station,a.root.position,t,this.marketTarget);a.updateMarketReach(this.marketTarget);a.snowLinkHand(1,this.marketTarget);
    if(this.marketPayProps){const p=this.marketPayProps;p.card.visible=phase==='card';p.receipt.visible=phase==='receipt';p.bag.visible=false;for(const prop of [p.card,p.receipt]){a.snowPalm(1,prop.position);prop.rotation.set(.15,a.root.rotation.y,0);}}
    if(this.marketItem){this.marketItem.visible=phase==='box';a.snowPalm(1,this.marketItem.position);this.marketItem.rotation.set(0,a.root.rotation.y,0);}
    if(this.cameraQA){const palm=a.snowPalm(1,new THREE.Vector3());this.canvas.dataset.shopReceiptQA=JSON.stringify({phase,t,station:cue.station.id,activity:a.audioMotion().activity,palm:palm.toArray(),target:this.marketTarget.toArray(),error:palm.distanceTo(this.marketTarget),card:!!this.marketPayProps?.card.visible,receipt:!!this.marketPayProps?.receipt.visible,goods:!!this.marketItem?.visible});}
  }
  previewImpulse(value?:ImpulseDemoSelection){if(this.place==='electronics')return this.remote?.root.userData.impulseDemoSelect?.(value)===true;return false;}
  previewComputer(device:ComputerDevice,scene:ComputerScene|null):void {
    this.computerScreens.preview(device,scene);
  }

  setMarketBasketSelected(enabled:boolean){if(!enabled&&this.marketCarrierPickup?.carrier==='basket')this.marketCarrierPickup=undefined;this.marketBasketSelected=enabled;if(enabled&&!this.marketBasketModel){this.marketBasketModel=marketBasket();this.cart=this.marketBasketModel.root;this.scene.add(this.cart);}if(this.cart&&!enabled)this.cart.visible=false;}
  setMarketTrolley(enabled:boolean){if(!enabled&&this.marketCarrierPickup?.carrier==='trolley')this.marketCarrierPickup=undefined;this.marketTrolleyMode=enabled;if(!enabled&&this.marketTrolleyModel)this.marketTrolleyModel.root.visible=false;if(enabled&&this.place==='market'&&!this.marketTrolleyModel){this.marketTrolleyModel=marketTrolley();this.marketTrolleyModel.root.visible=false;this.scene.add(this.marketTrolleyModel.root);this.marketTrolleyModel.setGoods(this.marketGoods);}}
  setCart(count:number,station?:Station,product?:string,lines:readonly BasketLine[]=[]):void {
    const kinds=lines.flatMap(line=>Array.from({length:Math.min(8,line.quantity)},()=>marketGoodsKind(line.id))).slice(0,8);
    if(kinds.join(',')!==this.marketGoods.join(',')){this.marketGoods=kinds;this.marketTrolleyModel?.setGoods(kinds);}
    if(!this.marketBasketModel&&this.marketBasketSelected){
      this.marketBasketModel=marketBasket();this.cart=this.marketBasketModel.root;this.scene.add(this.cart);
    }
    const increased=count>this.cartSize;this.cartSize=count;
    if(this.cart){this.cart.visible=this.marketBasketSelected&&this.place==='market'&&!this.marketTrolleyMode;this.marketBasketModel?.setCount(count);}
    if(increased&&station?.action.kind==='shelf'){this.beginMarketCue(station,'pick',product);if(this.marketCue?.kind==='pick')this.marketBasketModel?.setCount(Math.max(0,count-1));}
  }
  marketReceipt(station:Station,product?:string){if(station.action.kind==='checkout')this.beginMarketCue(station,'pay',product);}
  marketQueueBusy():boolean{return this.place==='market'&&this.remote?.root.userData.marketQueueBusy===true;}
  private beginMarketCue(station:Station,kind:'pick'|'pay',product?:string){
    const actor=this.actors[this.localRole];
    if(this.place!=='market'||actor.isWalking()||!actor.root.visible||Math.hypot(actor.root.position.x-station.approach.x,actor.root.position.z-station.approach.z)>1.1)return;
    const motion=actor.audioMotion();if(motion.activity&&motion.activity!=='reach'||motion.pose!=='idle')return;
    const model=marketGoodsKind(product??'');
    if(!this.marketItem||this.marketItemKind!==model){if(this.marketItem)disposeMarketProp(this.marketItem);this.marketItem=buildMarketGoods(model);this.marketItemKind=model;this.scene.add(this.marketItem);}
    this.marketItem.visible=false;
    if(this.marketPayProps)for(const p of Object.values(this.marketPayProps))p.visible=false;
    if(kind==='pay'&&!this.marketPayProps){this.marketPayProps=marketPaymentProps();for(const p of Object.values(this.marketPayProps)){p.visible=false;this.scene.add(p);}}
    this.marketCue={role:this.localRole,start:this.visualSeconds,station,kind};
    actor.faceTowards(this.marketTarget.set(station.center.x,0,station.center.z));
    actor.playDomesticActivity('reach',this.marketTarget.set(station.center.x,1.05,station.center.z+station.depth/2+.03));
  }
  private clearMarketCue(){
    if(this.marketItem)this.marketItem.visible=false;
    if(this.marketPayProps)for(const p of Object.values(this.marketPayProps))p.visible=false;
    if(this.marketCue){const role=this.marketCue.role,a=this.actors[role];if(a.audioMotion().activity==='reach')a.finishActivity();if(this.marketCue.kind==='pay'&&this.place==='market')this.bags[role].visible=a.root.visible&&(this.household?.world.bags[role]??0)>0;}
    this.marketBasketModel?.setCount(this.cartSize);
    this.marketCue=undefined;
  }
  private updateMarketProps(){
    const actor=this.actors[this.localRole],cue=this.marketCue;
    const active=this.place==='market'&&actor.root.visible;
    this.marketStandAvailability();
    this.updateMarketPartner();
    const pickup=this.marketCarrierPickup;
    if(pickup&&(!active||actor.isWalking()||pickup.role!==this.localRole||this.visualSeconds-pickup.start>=.92))this.marketCarrierPickup=undefined;
    const taking=this.marketCarrierPickup;
    const trolley=this.marketTrolleyModel;let rolling=false;
    if(trolley){
      const others:Point[]=[];if(active&&this.marketTrolleyMode){const partner=this.actors[this.localRole==='vlad'?'alina':'vlad'];if(partner.root.visible)others.push(partner.root.position);for(const guest of this.remote?.root.userData.marketVisitorQA??[])if(guest.visible&&guest.position)others.push(guest.position);}
      const pos=active&&this.marketTrolleyMode?marketTrolleyPosition(actor.root.position,actor.root.rotation.y,actor.isWalking(),this.currentObstacles(),floorFor('market'),others):null;
      rolling=!!pos;trolley.root.visible=rolling;
      const pulling=taking?.carrier==='trolley'?taking:undefined;
      if(pos||pulling){
        const oldX=trolley.root.position.x,oldZ=trolley.root.position.z;
        const yaw=pos?(pos.pushing?actor.root.rotation.y:Math.atan2(pos.x-actor.root.position.x,pos.z-actor.root.position.z)):0;
        trolley.root.position.set(pos?.x??pulling!.from.x,0,pos?.z??pulling!.from.z);
        trolley.root.rotation.y=yaw;
        if(pulling){
          const blend=THREE.MathUtils.smoothstep(this.visualSeconds-pulling.start,.10,.92);
          trolley.root.position.lerp(pulling.from,1-blend);
          trolley.root.rotation.y=Math.atan2(Math.sin(yaw),Math.cos(yaw))*blend;
          trolley.root.visible=true;
        }
        const moved=Math.hypot(trolley.root.position.x-oldX,trolley.root.position.z-oldZ);
        for(const wheel of trolley.wheels)wheel.rotation.x+=Math.min(.15,moved)/.072;
        if(!cue&&(pos?.pushing||pulling)){
          for(const [hand,x] of [[0,-.17],[1,.17]] as const){
            trolley.root.localToWorld(this.marketTrolleyGrip.set(x,.96,-.33));actor.snowLinkHand(hand,this.marketTrolleyGrip);
          }
        }else if(!cue&&pos&&!actor.isWalking()&&actor.audioMotion().pose==='idle'&&!actor.audioMotion().activity){
          // A parked trolley turns its handle toward its shopper; the closer
          // hand rests on it instead of leaving the cart floating beside them.
          trolley.root.localToWorld(this.marketTrolleyGrip.set(0,.96,-.33));
          const left=actor.snowPalm(0,this.marketCarrierRest).distanceToSquared(this.marketTrolleyGrip);
          const right=actor.snowPalm(1,this.marketCarrierRest).distanceToSquared(this.marketTrolleyGrip);
          actor.snowLinkHand(left<right?0:1,this.marketTrolleyGrip);
        }
      }
    }
    if(this.cart){this.cart.visible=active&&this.marketBasketSelected&&!this.marketTrolleyMode;if(this.cart.visible){actor.snowPalm(0,this.cart.position);this.cart.rotation.set(0,actor.root.rotation.y+Math.PI/2,0);}}
    if(taking){
      const blend=THREE.MathUtils.smoothstep(this.visualSeconds-taking.start,.15,.92);
      if(taking.carrier==='basket'&&this.cart){
        actor.snowPalm(0,this.marketCarrierRest);
        this.cart.visible=true;this.cart.position.copy(taking.from).lerp(this.marketCarrierRest,blend);
        this.cart.rotation.y=actor.root.rotation.y+Math.PI/2;
        actor.snowLinkHand(0,this.cart.position);
        if(blend>.95)actor.snowPalm(0,this.cart.position);
      }
    }

    if(!cue)return;
    const a=this.actors[cue.role],elapsed=this.visualSeconds-cue.start,station=cue.station;
    if(this.place!=='market'||cue.role!==this.localRole||a.isWalking()||a.audioMotion().activity!=='reach'||elapsed>(cue.kind==='pay'?MARKET_PAY_SECONDS:1.75)){this.clearMarketCue();return;}
    const t=Math.max(0,elapsed);
    if(cue.kind==='pay')this.bags[cue.role].visible=false;
    if(cue.kind==='pick')this.marketBasketModel?.setCount(t<1.48?Math.max(0,this.cartSize-1):this.cartSize);
    a.snowPalm(0,this.marketGrip);this.marketGrip.y-=.14;
    if(cue.kind==='pick'&&rolling&&trolley){this.marketGrip.copy(trolley.root.position);this.marketGrip.y=.70;}
    const hand=cue.kind==='pay'?marketPaymentHand(station,t):1;
    if(cue.kind==='pay'){marketPaymentTarget(station,a.root.position,t,this.marketTarget);a.updateMarketReach(hand===1?this.marketTarget:this.marketGrip.set(a.root.position.x-.21,.84,a.root.position.z-.08));a.snowLinkHand(hand,this.marketTarget);}else{marketReachTarget(station,a.root.position,this.marketGrip,cue.kind,t,this.marketTarget);a.updateMarketReach(this.marketTarget);}
    if(this.marketItem){
      this.marketItem.visible=cue.kind==='pick'?t>.40&&t<1.48:t>.15&&t<1.72;
      a.snowPalm(hand,this.marketItem.position);
      this.marketItem.rotation.set(0,a.root.rotation.y,0);
    }
    if(cue.kind==='pay'&&this.marketPayProps){const p=this.marketPayProps,stage=marketPaymentStage(t);p.card.visible=stage==='card';p.receipt.visible=stage==='receipt';p.bag.visible=t>.95;for(const prop of [p.card,p.receipt]){a.snowPalm(hand,prop.position);prop.rotation.set(.15,a.root.rotation.y,0);}p.bag.position.set(station.center.x+.27,station.id==='self-checkout'?1.02:1.04,station.center.z+.32);}
  }

  private switchPlace(place: PlaceId): void {
    this.clearImpulseCue();this.clearMarketCue();this.marketCarrierPickup=undefined;this.marketTrolleyMode=false;this.marketBasketSelected=false;if(this.marketTrolleyModel)this.marketTrolleyModel.root.visible=false;
    this.setActivityFocus(false);
    const switchStarted=performance.now();
    this.followingPair=false;
    this.previewRenovation();
    this.fittingCamera(null);
    if(!this.inspected&&!this.cameraMove&&!this.neighborhoodView){
      this.savedCameras.set(this.place,{
        position:this.camera.position.clone(),target:this.controls.target.clone(),manualHeight:this.manualCameraHeight,
      });
    }
    this.manualCameraHeight=false;
    this.openDoors.clear();
    this.cameraMove = null;
    this.followSubject = null;
    this.inspected = null;
    this.defaultFrame = null;
    this.viewport = null;
    this.lastDayPhase = null;
    this.preparations.clear();
    if(this.bathingRole)this.endDogBath(this.bathingRole);
    if(this.guestBathWashing){this.guestBathWashing=false;this.pets.verdell.setBath(false);this.homeEffects.dogBath(null);}
    this.petRoutines.clear();
    this.homeLeisure.clear();
    this.sleepingOffline.clear();
    for (const pet of Object.values(this.pets)) pet.stop();
    this.dogTrail = [];
    this.snowFocusRole=null;
    this.seaFocus=null;this.seaPetModes={};this.seaPetGoals={};this.seaPetRetry={};this.seaPetCue={};this.seaActivities.stopAll(this.actors);gameAudio.setSea();
    this.lastDogPoint = null;this.agilityOwner=undefined;this.agilityAction=undefined;this.agilityWaiting=undefined;this.agilityGatedRole=undefined;this.agilityResidentArrived=false;this.agilityCueOwner=undefined;this.parkDogUntil=0;this.parkDogToiletStamp=0;this.lakeDogMode='';this.nextOutdoorDogCue=0;this.nextLakeDogRetry=0;this.petInspectionArrival=undefined;this.resortPetModes={};this.resortPetGoals={};this.resortPetRetry={};this.resortPetCue={};this.snowPetCue={};this.snowPetModes={};this.snowPetGoals={};this.snowPetRetry={};this.snowSessions.clear();this.snowSportFrames={};
    for(const role of ['vlad','alina'] as const){
      const actor=this.actors[role];
      const ordinary=actor.root.userData.snowOrdinary as string|undefined;
      if(ordinary&&/^(snow-|spa-visit$)/.test(String(actor.root.userData.wornLook)))this.setResidentLook(role,ordinary);
      delete actor.root.userData.snowOrdinary;
      const sea=actor.root.userData.seaOrdinary as {look:string;choices?:readonly string[]}|undefined;
      if(sea&&/^sea-(swim|vest)$/.test(String(actor.root.userData.wornLook)))this.setResidentLook(role,sea.look,sea.choices);
      delete actor.root.userData.seaOrdinary;
    }
    for(const outfits of this.snowClothes)for(const mesh of outfits){mesh.removeFromParent();mesh.skeleton.dispose();}
    this.snowClothes=[];
    this.remote?.root.removeFromParent();
    this.remote?.dispose();
    this.remoteMeshes = [];
    this.externalObstacles = placeObstacles(place);
    this.district?.root.removeFromParent();
    this.remote = place === 'home'||place==='district' ? null : createLocation(place,!this.staticBaselineQA);
    this.scene = place === 'home' ? this.homeScene : new THREE.Scene();
    const winter=this.remote?.snowArt;
    if(winter?.wardrobes)void winter.wardrobes.then(scenes=>{
      if(this.remote?.snowArt!==winter)return;
      this.snowClothes=scenes.map((scene,i)=>bindSnowWardrobe(this.actors[i===0?'vlad':'alina'].root,scene));
    });
    if(place==='district'){
      this.district??=createHomeDistrict();
      this.scene.add(this.district.root);
      this.neighbors.bindDoors(this.district.root);
      for(const [id,group] of this.district.entries)
        this.trackStation(this.remoteMeshes,id,group);
    }
    // The same rigs are reparented; they never render in two scenes on one device.
    if(isResidentialPlace(place)||place==='district'||place==='home'||place==='cafe'||place==='park'||place==='venue'||place==='pub'||place==='coffeehouse'||place==='market'||place==='electronics'||place==='clothing'||place==='petshop'||place==='buildshop')this.scene.add(this.neighbors.group);
    else this.neighbors.group.removeFromParent();
    this.neighbors.group.visible=false;
    this.scene.background = new THREE.Color(0xc0c7ad);
    this.scene.fog = place==='venue'||place==='spa'?null:place === 'district' ? new THREE.Fog(0xc0c7ad, 125, 171) : new THREE.Fog(0xc0c7ad, place==='home'?125:place==='snow-valley'?56:place===SEA_PLACE?95:place==='resort'?145:place==='lake'?85:place==='fitness'?85:49, place==='home'?185:place==='snow-valley'?110:place===SEA_PLACE?185:place==='resort'?205:place==='lake'?115:place==='fitness'?115:75);
    if (this.remote) {
      this.scene.add(this.remote.root);
      for (const [id, group] of this.remote.stations) this.trackStation(this.remoteMeshes, id, group);
    }
    this.scene.add(this.ambient, this.sun, this.sun.target,
      ...Object.values(this.actors).map(actor => actor.root), ...Object.values(this.pets).map(pet => pet.root),
      ...Object.values(this.bags), ...this.meals.values());
    for (const meal of this.meals.values()) {meal.visible=false;delete meal.userData.cafeKey;}
    if (this.cart) { this.cart.visible = false; this.scene.add(this.cart); }
    if(this.marketItem){this.marketItem.visible=false;this.scene.add(this.marketItem);}
    if(this.marketPayProps)for(const p of Object.values(this.marketPayProps)){p.visible=false;this.scene.add(p);}
    if(this.marketTrolleyModel){this.marketTrolleyModel.root.visible=false;this.scene.add(this.marketTrolleyModel.root);}
    if(this.marketPartnerBasket){this.marketPartnerBasket.root.visible=false;this.scene.add(this.marketPartnerBasket.root);}
    if(this.marketPartnerTrolley){this.marketPartnerTrolley.root.visible=false;this.scene.add(this.marketPartnerTrolley.root);}
    this.homeEffects.reset();
    this.grillCooking = false;
    this.kitchenCooking=false;
    this.kitchenEffects.root.visible=false;
    this.pendingConsumables.clear();this.gatedWalks.clear();this.homeArrived.clear();this.homeTasks.clear();this.hobbyWorks.clear();this.poolMotions.clear();this.mediaFoodArrived.clear();this.mediaFoodStarted.clear();
    this.neighborhoodView=false;
    this.frameDistrictResident();
    this.neighborBodies=[];
    this.computerScreens.resetPreviews();
    for(const role of ['vlad','alina'] as const)this.computerScreens.endTask(role);
    this.pairStages.clear();this.badmintonStarted=null;this.tennisStarted=null;
    this.dishTasks.clear();
    for (const actor of Object.values(this.actors)) actor.clearProps();
    stopUfcHighlight();
    this.place = place;
    this.rentalRoofHidden=false;this.syncRentalRoofButton();
    this.weather.enter(this.scene,place);
    this.horizon.enter(this.scene,place);
    this.camera.far=place==='snow-valley'?160:place==='resort'||place===SEA_PLACE?230:place==='district'||place==='home'?180:110;
    this.camera.updateProjectionMatrix();
    this.controls.maxTargetRadius = place === 'district' ? 110 : place==='home'?23:place==='snow-valley'?32:place===SEA_PLACE?46:place==='resort'?42:place==='lake'?40:18;
    this.controls.enablePan = isResidentialPlace(place)||place === 'home' || place==='district' || place === 'park' || place === 'industrial' || place === 'market' || place === 'education' || place==='venue'||place==='spa'||place==='lake'||place==='resort'||place===SEA_PLACE|| isCareerPlace(place);
    this.frameSun(place === 'home');
    this.controls.maxDistance = this.place === 'district' ? (this.districtWide ? 132 : 96) : this.place===SEA_PLACE?165:this.place==='home'||this.place==='resort'||this.place==='snow-valley'?120:(this.place==='fitness'||this.place==='venue'||this.place==='lake')?88:51;
    this.controls.minDistance = isResidentialPlace(place)?3.6:10;
    this.controls.maxPolarAngle = isResidentialPlace(place)?1.42:1.25;
    this.refreshViewport();
    const remembered=place==='district'?undefined:this.savedCameras.get(place);
    if(remembered){
      this.controls.maxDistance=overviewZoomLimit(this.controls.maxDistance,remembered);
      this.manualCameraHeight=remembered.manualHeight;
      if(remembered.manualHeight)this.controls.maxPolarAngle=HEIGHT_MAX_POLAR;
      this.camera.position.copy(remembered.position);
      this.controls.target.copy(remembered.target);
      this.controls.update();
    }
    if(this.followingPlayer)this.setFollowPlayer(true);
    this.renderer.renderLists.dispose();
    this.lastSceneSwitchMs=performance.now()-switchStarted;
    diagnostics.event('sceneBuild',this.lastSceneSwitchMs);
    this.sceneSwitches++;
  }

  private showCareerStation(id: CharacterId, shift: CareerShift): void {
    if (shift.mode === 'remote' && shift.homeDevice === 'desktop') {
      if(this.household?.furnishing.soldFixtures?.includes('desk')){
        const desk=this.household.furnishing.placed.find(item=>
          FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku));
        const target=desk&&furnitureUseLocation(this.household,id,desk.id,'deskJournal');
        if(!target)return;
        const pose=target.pose;
        this.actors[id].setFurniturePose('work',
          new THREE.Vector3(pose.x,pose.y,pose.z),pose.yaw,this.placedDeskKeys(target.item.id));
      }else this.applyFurniturePose(id,'desk','work');
      this.actors[id].playDomesticActivity('games');
      return;
    }
    const key = shift.mode === 'remote' ? HOME_LAPTOP : shift.station;
    const site = stationById(this.place,key);
    if (!site || !shift.station) return;
    const actor = this.actors[id];
    const {x,z} = site.center;
    if (key === HOME_LAPTOP) this.laptopPose(id);
    else if (shift.station === 'desk') {
      const keyboard = [new THREE.Vector3(x+.16,.90,z-.025),new THREE.Vector3(x-.16,.90,z-.025)] as const;
      actor.setFurniturePose('work',new THREE.Vector3(x,id==='alina'?-.23:-.28,z+.64),Math.PI,keyboard);
      actor.playDomesticActivity('games');
    } else {
      actor.setPose('idle');
      actor.faceTowards(new THREE.Vector3(x,0,z));
      actor.playDomesticActivity(shift.station==='lead'?'phone':shift.station==='service'?'reach':'journal',
        shift.station==='service'?new THREE.Vector3(x,.91,z):undefined);
    }
  }

  private districtLeash?:DistrictLeash;
  private districtDogClock?:{id:string;returning:boolean;elapsed:number;received:number;running:boolean};
  private readonly districtDogPalm=new THREE.Vector3();
  private readonly districtDogCollar=new THREE.Vector3();
  private readonly districtDogSprayPoint=new THREE.Vector3();

  syncDistrictDogClock(id:string,elapsed:number,running:boolean){
    const walk=this.household?.world.districtDogWalk;
    if(walk?.id!==id)return;
    this.districtDogClock={id,returning:walk.returning,elapsed,received:performance.now(),running};
  }

  districtDogWaiting(walk:DistrictDogWalk){
    const sync=this.districtDogClock;
    return !this.paused&&sync?.id===walk.id&&sync.returning===walk.returning&&!sync.running;
  }

  districtDogElapsed(walk:DistrictDogWalk,now=performance.now()){
    const sync=this.districtDogClock;
    if(!sync||sync.id!==walk.id||sync.returning!==walk.returning)return walk.elapsed;
    return Math.min(dogWalkDuration(walk),sync.elapsed+(sync.running&&!this.paused?Math.min(530,Math.max(0,now-sync.received)):0));
  }

  syncHousehold(state: GameState, role: CharacterId, reset = false, online: CharacterId[] = [role],visualMinute=gameMinutes(state.clock)): void {
    const previous = this.household;
    const place = state.world.places[role];
    const changed = place !== this.place;
    this.localRole = role;
    this.household = state;
    this.renovationArt?.apply(state.world.renovation,this.renovationPreview);this.syncBathModels();
    if(this.cameraQA){this.canvas.dataset.renovationInstalled=JSON.stringify(state.world.renovation?.surfaces??{});this.canvas.dataset.renovationModes=JSON.stringify(state.world.renovation?.lights??{});}
    // One delivered cup lives on the actual desk while that same order is active.
    const worker=(['vlad','alina'] as const).find(id=>state.activeShifts[id]?.homeDevice==='desktop'&&state.activeShifts[id]?.coffeeServed);
    if(worker&&!state.furnishing.soldFixtures?.includes('desk')){
      if(!this.workCoffeeCup){this.workCoffeeCup=this.actors[worker==='vlad'?'alina':'vlad'].workCoffeeModel();this.homeScene.add(this.workCoffeeCup);}
      const recipe=state.activeShifts[worker]?.servedDrink,cold=!!recipe&&['bananaShake','berrySmoothie','orangeJuice','mintLemonade'].includes(recipe);const cup=this.workCoffeeCup;cup.getObjectByName('Cold glass')!.visible=cold;cup.getObjectByName('Drink handle')!.visible=!cold;cup.getObjectByName('Drink vessel')!.visible=!cold;const liquid=cup.getObjectByName('Drink liquid') as THREE.Mesh<THREE.CircleGeometry,THREE.MeshStandardMaterial>;liquid.material.color.setHex(recipe?HOME_DRINK_COLORS[recipe]??0x9b6332:0x9b6332);liquid.position.y=cold?.062:.0415;
      this.workCoffeeCup.position.set(WORK_COFFEE_DROP.x,WORK_COFFEE_DROP.y+(cold?.062:.0415),WORK_COFFEE_DROP.z);
      this.workCoffeeCup.visible=true;
    }else if(this.workCoffeeCup)this.workCoffeeCup.visible=false;
    if(!previous||previous.clock.day!==state.clock.day||previous.clock.minute!==state.clock.minute||JSON.stringify(previous.vacuum)!==JSON.stringify(state.vacuum))this.vacuumStamp=this.visualSeconds;
    this.dustArt.sync(state.homeDust);
    this.computerScreens.setHardware(installedElectronics(state,role,'desktop'),installedElectronics(state,role,'laptop'));
    this.homeEffects.setTv(installedElectronics(state,role,'tv'));
    for(const leaf of this.kitchenCurtains?.children??[]){
      if(leaf.name.startsWith('Curtain'))leaf.scale.x=state.kitchenCurtainsClosed?1:.25;
      if(leaf.name==='WindowSash')leaf.rotation.y=state.kitchenWindowOpen?1.05:0;
    }
    const coffee=installedElectronics(state,role,'coffee');
    if(this.coffeeModels?.children[0])selectElectronicsVariant(this.coffeeModels.children[0],coffee);
    this.gardenArt?.sync(state.garden,visualMinute);
    const furnishingKey = furnishingGeometryKey(state.furnishing)+':'+!!state.garden?.installed;
    if(furnishingKey!==this.furnishedGeometryKey){
      const previousObstacles=[...this.obstacles];
      this.furnishedGeometryKey=furnishingKey;
      this.obstacles.splice(0,this.obstacles.length,...placeObstacles('home',state.furnishing,undefined,state.garden?.installed));
      this.petGeometry=petNavigationGeometry(this.obstacles,HOME_FLOOR);
      for(const id of PET_IDS)this.pets[id].setHomeToyAvailability(this.petGeometry.obstacles,this.petGeometry.floor,state.pets[id].ownedToys);
      if(place==='home'&&!changed)for(const actor of Object.values(this.actors)){
        const pos=actor.root.position;
        if(pointIsClear(pos,previousObstacles,HOME_FLOOR)&&!pointIsClear(pos,this.obstacles,HOME_FLOOR)){
          const safe=nearestClearPoint(pos,this.obstacles,HOME_FLOOR);
          if(safe)pos.set(safe.x,0,safe.z);
        }
      }
    }
    const minute = gameMinutes(state.clock);
    // House NPCs share the server clock, without persisting visual-only traffic.
    if(reset||changed)this.companionClock=undefined;
    if (!this.companionClock&&(reset || Math.abs(minute - this.neighborMinute) > 1.25)) this.neighborMinute = minute;
    if(changed&&this.vetTable){const pet=this.pets[this.vetTable.pet];pet.setGroomingHeld(false);pet.stop();pet.root.position.y=0;this.vetTable=undefined;}
    if (changed) this.switchPlace(place);
    this.updateStreetParking(state);
    if(place==='dev-studio'&&this.remote){this.remote.root.userData.devStudioName=state.flagship.vlad.studio?.name;this.remote.root.userData.devStudioEquipment=state.flagship.vlad.studio?.equipment;this.remote.root.userData.devStudioExpanded=state.flagship.vlad.studio?.expandedAt!==undefined;this.remote.root.userData.devStudioTeam=state.flagship.vlad.studio?.team;this.remote.root.userData.devStudioWorking=!!state.activeShifts.vlad?.flagship;}
    if(place==='salon'&&this.remote){this.remote.root.userData.salonOwned=!!state.salon?.owned;this.remote.root.userData.salonExpanded=salonExpanded(state.salon);this.remote.root.userData.salonStudioName=salonStudioName(state.salon);this.remote.root.userData.salonEquipment=state.salon?.owned?.equipment;this.remote.root.userData.salonDuty={administrator:salonStaffOnDuty(state.salon,'administrator',state.clock.day),assistant:salonStaffOnDuty(state.salon,'assistant',state.clock.day)};const b=salonCurrentBooking(state),last=state.salon?.history.at(-1),now=gameMinutes(state.clock);this.remote.root.userData.salonPreload=b&&salonBookingActive(state)?{client:b.client,profile:generatedSalonClient(state.salon?.generated,b.client),score:salonBefore(state,b.client)}:undefined;this.remote.root.userData.salonVisual=b&&salonBookingActive(state)&&(b.phase||now>=b.at-30)?{client:b.client,profile:generatedSalonClient(state.salon?.generated,b.client),score:b.phase===2?salonOutcome(state,b.client,b.service).after:salonBefore(state,b.client),phase:b.phase??0}:last&&now-last.at<=30?{client:last.client,profile:generatedSalonClient(state.salon?.generated,last.client),score:last.after}:undefined;}
    if(place==='resort'&&this.remote)this.remote.root.userData.resortService=resortService(state);
    if(place==='cafe'&&this.remote){this.remote.root.userData.cafeOrders=state.world.cafe;this.remote.root.userData.cafeMinute=clockMinutes(state.clock);}
    if(place==='lake'&&this.remote)syncLakeTents(this.remote.stations,state.world.lake,gameMinutes(state.clock));
    if(place==='snow-valley'&&previous)for(const resident of ['vlad','alina'] as const){
      const before=previous.world.snowValley?.orders[resident];
      if(before?.target==='tub'&&!state.world.snowValley?.orders[resident]&&this.snowSessions.get(resident)?.action==='snowHotTub'){
        const actor=this.actors[resident],item=SNOW_MENU[before.item];
        if('color' in item){
          actor.playRestDrink(item.color,true,'tea');
          this.preparations.set(resident,{remaining:6,next:()=>{
            actor.finishRestDrink();
            if(this.place==='snow-valley'&&this.snowSessions.get(resident)?.action==='snowHotTub')
              actor.playDomesticActivity('snowTubRest');
          }});
        }
      }
    }
    this.setTimeOfDay(visualMinute);
    for (const id of ['vlad', 'alina'] as const) {
      // Both clients animate from the same authoritative household needs.
      this.actors[id].showLakeCatch(place==='lake'&&state.world.places[id]==='lake'?state.world.lake?.[id]?.catch:undefined);
      this.actors[id].setSeaTan(seaTan(state,id));
      this.actors[id].setNeeds(state.characters[id],residentEmotion(state,id).id);
      if(id==='alina'){const v=state.vanity;this.actors[id].setCareAppearance(v?.hair&&v.hair.until>minute?v.hair.appearance??v.hair.id:'',v?.makeup&&v.makeup.until>minute?v.makeup.id:'');}
      this.actors[id].setPhoneModel(installedElectronics(state,id,'phone'));
      const offline = id !== role && !online.includes(id) && state.world.districtDogWalk?.owner!==id;
      const wasSleeping = this.sleepingOffline.has(id);
      if(state.characters[id].pose==='sleep')this.rememberedBeds.set(id,state.characters[id].sleepingOn??'starter');
      const work = state.careers.residents[id].shift;
      this.computerScreens.career(id,place==='home' && state.world.places[id]==='home'
        ? (work?.mode==='remote'?work.homeDevice??'laptop':state.activeShifts[id]?.homeDevice??null):null,state.activeShifts[id]?.homeDevice?state.activeShifts[id]?.job:undefined);
      const homeOrder=state.activeShifts[id]?.homeDevice?state.activeShifts[id]:undefined;
      const priorOrder=previous?.activeShifts[id]?.homeDevice?previous.activeShifts[id]:undefined;
      const previousWork = previous?.careers.residents[id].shift;
      const sleep = offline && place === 'home' && state.world.places[id]==='home' && !state.activeShifts[id] && !work;
      const away = (!!state.activeShifts[id]&&!homeOrder) || (offline&&!homeOrder ? !sleep : state.world.places[id] !== place);
      const appeared = !away && (!!previous?.activeShifts[id]&&!priorOrder || previous?.world.places[id] !== place || (place==='snow-valley'||place===SEA_PLACE||place==='pub')&&!this.actors[id].root.visible);
      this.setAway(id, away);
      if (away || sleep) this.closeStorage(id);
      if (sleep && (!wasSleeping || reset || changed || !this.actors[id].isSleeping())) {
        this.sleepingOffline.add(id);
        const resident=state.characters[id];
        // A resident already in bed must not have their bed reassigned or be sent
        // to the gate just because a different player reentered the scene.
        const savedBed=resident.sleepingOn??this.rememberedBeds.get(id)??'starter';
        if(resident.pose==='sleep'&&bedPose(state,id,savedBed)) {
          this.restoreCharacter(id,resident.x,resident.z,'sleep',savedBed);
        }else{
          let bed=selectSleepBed(state,id,typeof savedBed==='number'?savedBed:undefined);
          if(!bed.ok&&typeof savedBed==='number')bed=selectSleepBed(state,id);
          if(bed.ok){
            this.rememberedBeds.set(id,bed.bed.id);
            this.restoreCharacter(id,bed.bed.approach.x,bed.bed.approach.z,'sleep',bed.bed.id);
          }else this.restoreCharacter(id,resident.x,resident.z,'idle');
        }
      } else if (!away && !sleep && (reset || changed || appeared || wasSleeping || ((place==='cafe'||place==='pub')&&state.characters[id].pose==='sit'&&previous?.characters[id].pose!=='sit')||(place==='pub'&&previous?.characters[id].pose==='sit'&&state.characters[id].pose!=='sit')||(place==='home'&&previous?.characters[id].pose==='sleep'&&state.characters[id].pose!=='sleep'))) {
        const resident = state.characters[id];
        this.restoreCharacter(id, resident.x, resident.z, resident.pose);
      }
      if (!sleep) this.sleepingOffline.delete(id);
      if (!away && !sleep && work?.station && (reset || changed || appeared || work.station !== previousWork?.station ||
          work.task?.phase !== previousWork?.task?.phase && work.task?.phase !== 'walking')) {
        this.showCareerStation(id,work);
      }
      if(!away&&homeOrder&&place==='dev-studio'&&minute>=homeOrder.startedAt){
        if(reset||changed||homeOrder.startedAt!==priorOrder?.startedAt||previous?.characters[id].pose!=='work'||this.actors[id].audioMotion().pose!=='work'){const {x,z}=stationById('dev-studio','studio-desk')!.center;const actor=this.actors[id];actor.root.position.set(state.characters[id].x,0,state.characters[id].z);actor.setFurniturePose('work',new THREE.Vector3(x,-.28,z+.64),Math.PI,[new THREE.Vector3(x+.16,.90,z-.025),new THREE.Vector3(x-.16,.90,z-.025)]);actor.setHomeWorkStyle(homeOrder.job);}
      }
      if(!away&&homeOrder&&place==='home'&&minute>=homeOrder.startedAt){
        this.computerScreens.career(id,homeOrder.homeDevice!,homeOrder.job);
        if(reset||changed||homeOrder.startedAt!==priorOrder?.startedAt||previous?.characters[id].pose!=='work'){
          this.actors[id].root.position.set(state.characters[id].x,0,state.characters[id].z);
          if(homeOrder.homeDevice==='laptop')this.laptopPose(id);
          else if(state.furnishing.soldFixtures?.includes('desk')){
            const desk=state.furnishing.placed.find(item=>FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku));
            const target=desk&&furnitureUseLocation(state,id,desk.id,'deskJournal');
            if(target){const p=target.pose;this.actors[id].setFurniturePose('work',new THREE.Vector3(p.x,p.y,p.z),p.yaw,this.placedDeskKeys(target.item.id));}
          }else this.applyFurniturePose(id,'desk','work');
          this.actors[id].setHomeWorkStyle(homeOrder.job);
        }
      }
      if(!away&&!homeOrder&&priorOrder){this.actors[id].setPose('idle');}
      if (!away && !work && previousWork?.mode === 'remote') this.actors[id].setPose('idle');
      const carryingThroughGate = !changed && place==='home' && this.bags[id].visible &&
        !inHomeGrounds(this.actors[id].root.position);
      this.bags[id].visible = !away && (state.world.bags[id] > 0 || carryingThroughGate);
    }
    const partner=role==='vlad'?'alina':'vlad';
    if(previous&&place==='home'&&previous.world.places[role]==='home'&&online.includes(partner)&&
      state.world.places[partner]==='home'&&
      (previous.world.places[partner]!=='home'||previous.activeShifts[partner]&&!previous.activeShifts[partner]?.homeDevice&&!state.activeShifts[partner]))
      this.actors[role].noticePartnerArrival();
    const dog = this.pets.verdell.root;
    const walker = state.world.dogWalker;
    dog.visible = state.world.districtDogWalk ? state.world.places[state.world.districtDogWalk.owner]===place : walker ? (place === 'park'||place==='district'||place==='lake') && state.world.places[walker] === place && !state.activeShifts[walker] : place === 'home';
    this.pets.simba.root.visible = place === 'home';
    for(const id of state.world.seaVisit?.pets??[]){
      const pet=this.pets[id];pet.root.visible=place===SEA_PLACE;
      if(place===SEA_PLACE&&(changed||!previous?.world.seaVisit?.pets?.includes(id))){
        const anchor=SEA_PETS[id].bed;pet.stop();pet.syncGround(anchor.x,anchor.z+.32);
      }
    }
    const winterPets=state.world.snowValley?.pets??[];
    for(const id of winterPets){
      const pet=this.pets[id];pet.root.visible=place==='snow-valley';
      if(place==='snow-valley'&&(changed||!previous?.world.snowValley?.pets?.includes(id))){
        const point=SNOW_PETS[id].bed;pet.stop();pet.syncGround(point.x,point.z+.53);
      }
    }
    const groom=state.world.groomVisit,holidayPets=state.world.resort?.pets??[];
    for(const id of PET_IDS){const pet=this.pets[id];if(holidayPets.includes(id)){pet.root.visible=place==='resort';if(place==='resort'&&(changed||!previous?.world.resort?.pets?.includes(id))){pet.stop();pet.syncGround(id==='verdell'?-13.65:-12.35,-4.25);}}if(groom?.pet===id){pet.root.visible=place==='grooming';if(place==='grooming'&&(changed||previous?.world.groomVisit?.pet!==id)){pet.stop();pet.syncGround(.8,.3);}}}
    const vet=state.world.vetVisit;
    if(vet){const pet=this.pets[vet.pet];pet.root.visible=place==='work-clinic';if(place==='work-clinic'&&(changed||previous?.world.vetVisit?.pet!==vet.pet)){const c=state.characters[vet.owner],p=nearestClearPoint({x:c.x+.65,z:c.z-.3},this.currentObstacles(),floorFor(place));if(p){pet.stop();pet.syncGround(p.x,p.z);}}}
    // Signals come from authoritative shared stats, so both players see the
    // same warnings as the pet roams, sleeps or accompanies a dog walker.
    for (const id of PET_IDS) this.pets[id].setHungerLevel(petHungerLevel(state.pets[id].satiety));
    if (!walker && previous?.world.dogWalker) this.petRoutines.delete('verdell');
    const districtWalk=state.world.districtDogWalk;
    if(districtWalk&&(!previous?.world.districtDogWalk||changed||reset)){
      this.pets.verdell.stop();
      this.petRoutines.delete('verdell');
      this.actors[districtWalk.owner].setPose('idle');
      if(this.followingPlayer&&districtWalk.owner===role)this.setFollowPlayer(true);
    }
    if(!districtWalk&&previous?.world.districtDogWalk&&place==='home'){
      this.pets.verdell.stop();
      this.pets.verdell.syncGround(state.pets.verdell.position.x,state.pets.verdell.position.z);
    }
    if (!districtWalk && (place === 'park'||place==='district'||place==='lake') && walker && (changed || previous?.world.dogWalker !== walker)) {
      const point = state.pets.verdell.parkPosition ?? this.actors[walker].root.position;
      this.pets.verdell.stop();
      this.pets.verdell.followRoute([],'wander');
      dog.position.set(point.x, 0, point.z);
      this.dogTrail = [];
      this.lastDogPoint = null;
    }
    if(place==='lake'&&dog.visible&&previous&&((state.pets.verdell.treats?.used??0)>(previous.pets.verdell.treats?.used??0))){this.pets.verdell.react('treat');this.parkDogUntil=this.visualSeconds+5;this.lakeDogMode='';}
    if (place === 'home') {
      this.familyCar.visible=!state.world.carDriver;
      this.miniCar.visible=!state.world.miniDriver;
      const top=diningSurface(state);
      for (const station of ['table','yardTable'] as const) {
        this.dirtyVisuals[station].forEach((plate,index)=>{
          if(station==='table'){
            const step=top.kind==='counter'?.18:Math.min(.34,top.width*.23);
            const starter=top.kind==='starter';
            const point=tabletopPoint(top,starter?(index%2===0?-.47:.47):(index%3-1)*step,
              starter?-.56:top.kind==='counter'?0:-Math.min(.37,top.depth*.32));
            plate.position.set(point.x,top.height+.02+Math.floor(index/(starter?2:3))*.042,point.z);
          }
          plate.visible=index<state.dirtyDishes[station];
        });
      }
      const onTable=(kind:'meal'|'takeout',item:string)=>
        state.readyFood.some(batch=>batch.kind===kind&&batch.item===item&&
          batch.storage==='table'&&batch.portions>0&&batch.expiresAt>clockMinutes(state.clock));
      this.yard.platter.visible = GRILL_RECIPES.some(recipe => onTable('meal',recipe));
      for (const [recipe, serving] of this.yard.servings) serving.visible = onTable('meal',recipe);
      for(const [id,model] of this.staticFixtureModels)
        model.visible=!state.furnishing.soldFixtures?.includes(id);
      this.renderOwnedFurniture(state.furnishing.placed);
      this.updateFurnitureDeliveryTime(clockMinutes(state.clock));
      this.updateHomePets(state);
      if(this.served){
        const spread=tableSpread144(state,top);
        if(this.cameraQA)this.canvas.dataset.tableSpreadQA=JSON.stringify(spread);
        this.tableSettings144.root.visible=top.kind==='starter'&&!spread.some(s=>s.celebration)&&(spread.length>0||(state.guestVisits?.items??[]).some(v=>v.phase==='visiting'&&guestStation(v)==='table')||(['vlad','alina'] as const).some(role=>{const c=state.characters[role],p=homeSeat('table',role).approach;return state.world.places[role]==='home'&&c.pose==='sit'&&Math.hypot(c.x-p.x,c.z-p.z)<.20;}));
        if(this.cameraQA)this.canvas.dataset.tableSettingsQA=String(this.tableSettings144.root.visible?this.tableSettings144.plates.size:0);
        for(const [index,serving] of [this.served,...this.extraServed].entries()){
          const entry=spread[index];serving.visible=!!entry;
          if(!entry)continue;
          serving.position.set(entry.x,top.height+.014,entry.z);
          serving.scale.setScalar(entry.scale);
          serving.getObjectByName('Serving ceramic')!.visible=!entry.drink;
          const key=entry.item+':'+entry.celebration;
          if(serving.userData.spreadKey!==key){
            selectIndoorDish(serving.getObjectByName('Indoor serving')! as THREE.Group,entry.item,entry.celebration);
            serving.userData.spreadKey=key;
          }
        }
      }
      this.extensions.parcel.visible = state.world.deliveries.some(d => d.handedAt!==undefined);
      const counts = { fridge: 0, cupboard: 0 };
      for (const [name, amount] of Object.entries(state.pantry)) {
        if (amount > 0) counts[GROCERY_DETAILS[name as keyof typeof GROCERY_DETAILS].area]++;
      }
      for (const [key, models] of this.extensions.stock) {
        models.forEach((model, index) => { model.visible = index < counts[key as keyof typeof counts]; });
      }
    }
  }

  private updateHomePets(state: GameState): void {
    for (const id of PET_IDS) {
      const station=feedingStation(state.furnishing,id),base=this.starterBowls[id],hit=this.bowlHits[id];
      const previous=this.feederVisual[id],reserve=state.pets[id].feederReserve?.length??0,servings=state.petBowls[id];
      const dropped=!!station.model?.capacity&&previous?.id===station.item?.id&&previous!==undefined&&reserve<previous.reserve&&servings>previous.servings;
      this.feederVisual[id]={reserve,servings,id:station.item?.id,started:dropped?this.visualSeconds:previous?.id===station.item?.id?previous?.started:undefined};
      if(base)base.visible=!station.item;if(hit){hit.visible=!station.item;hit.position.set(station.point.x,.145,station.point.z);}
      this.bowlFood[id].forEach((piece,index) => {const angle=index/PET_BOWL_CAPACITY*Math.PI*2;piece.position.set(station.point.x+Math.cos(angle)*.075,station.foodY,station.point.z+Math.sin(angle)*.075);piece.visible = index < state.petBowls[id]; });
      const pet = this.pets[id];
      pet.setHomeToyAvailability(this.petGeometry.obstacles,this.petGeometry.floor,state.pets[id].ownedToys);
      if(id==='verdell'&&state.world.districtDogWalk)continue;
      // A brief local clearance walk must not be reset by life snapshots.
      const candidate = state.pets[id].routine;
      if(pet.doorwayYielding()&&pet.root.visible&&(!candidate||candidate.kind==='wander'||candidate.kind==='sleep'))continue;
      const dogSite=candidate?.kind==='bedTogether'&&candidate.dogBed?(candidate.dogBed.assisted&&candidate.goal?currentAssistedDogBed(state,candidate.dogBed.bed,candidate.goal):candidate.equipment?currentDogBed(state,candidate.equipment.id,candidate.dogBed.bed):undefined):undefined;
      const routine = candidate && (candidate.kind==='perch' &&
        (!candidate.perch||!currentCatPerch(state.furnishing,candidate.perch)) ||
        candidate.equipment&&!currentPetEquipment(state.furnishing,candidate.equipment)||candidate.kind==='bedTogether'&&!dogSite)
        ? undefined : candidate;
      if (!pet.root.visible || !routine) {
        this.petRoutines.delete(id);
        if (pet.root.visible&&!pet.audioMotion().reaction) {
          pet.stop();
          const position = state.pets[id].position;
          pet.syncGround(position.x,position.z);
        }
        continue;
      }
      const routineKey=routine.kind+':'+(routine.event??'')+':'+routine.startedAt+':'+(routine.training?'lesson:'+routine.training.command+':'+routine.training.role:routine.until)+':' +
        (routine.perch?.key??'')+':'+(routine.goal?.x??'')+':'+(routine.goal?.z??'')+
        ':'+(routine.equipment?.id??'')+':'+(routine.manualToy?.owner??'')+':'+routine.target+
        (routine.kind==='eat'?':'+station.point.x+':'+station.point.z+':'+station.yaw:'')+(routine.dogBed?.assisted?':assisted:'+Boolean(routine.dogBed.awaitingPlacement):'');
      if (this.petRoutines.get(id) === routineKey){if(routine.training)pet.syncTraining(routine.training);continue;}
      this.petRoutines.set(id, routineKey);
      let distance = Math.max(0, clockMinutes(state.clock) - routine.startedAt) * PET_SPEED[id] / GAME_MINUTES_PER_REAL_SECOND;
      // A pending lesson must visibly traverse its original route. Do not fast-forward
      // to the expected position just because the network/render was delayed.
      if(routine.training?.awaitingArrival||routine.dogBed?.awaitingPlacement)distance=0;
      const route = sampleWalk(routine.route, distance);
      pet.syncGround(route.from.x,route.from.z);
      const scratchPoint=routine.kind==='scratch'&&routine.equipment?petScratchPoint(routine.equipment):undefined;
      const scratchFace=scratchPoint&&routine.goal
        ? Math.atan2(scratchPoint.x-routine.goal.x,scratchPoint.z-routine.goal.z):undefined;
      // Read support height once per route from the rotated physical model.
      // The server's X/Z, floor approach and attachment key still apply.
      const perch=routine.perch?currentCatPerch(state.furnishing,routine.perch):null;
      const bed=routine.kind==='sleep'?routine.equipment:undefined;
      let supportHeight: number | undefined;
      let support:THREE.Object3D|undefined;
      if(perch){
        const [scope,id]=perch.key.split(':');
        support=scope==='starter'&&(id==='sofa'||id==='bed')?this.staticFixtureModels.get(id)
          :this.furnishingModels.get(Number(id));
      }else if(bed) {
        support=this.furnishingModels.get(bed.id);
      }
      if(support){
        support.updateWorldMatrix(true,true);
        const at=perch?.surface??bed!;
        const origin=new THREE.Vector3(at.x,perch?perch.surface.y+.11:.25,at.z);
        const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0),0,.42);
        // Probe the seat itself, not a nearby tall armrest or back. The old
        // maximum-of-three could raise Simba onto a piece of the backrest.
        const side=perch?.yaw??0;
        const sideways=new THREE.Vector3(Math.cos(side),0,-Math.sin(side));
        const expected=perch?perch.surface.y-.085:0.16;
        const heights:number[]=[];
        for(const offset of [0,-.13,.13,-.23,.23]){
          ray.ray.origin.copy(origin).addScaledVector(sideways,offset);
          const y=ray.intersectObject(support,true).find(hit=>{
            for(let part:THREE.Object3D|null=hit.object;part;part=part.parent){
              if(!part.visible)return false;
              if(part===support)break;
            }
            return true;
          })?.point.y;
          if(y!==undefined&&(!perch||Math.abs(y-expected)<.21))
            heights.push(y);
        }
        // Median support resists cushion seams and decorative raised details.
        if(heights.length){
          heights.sort((a,b)=>a-b);
          supportHeight=heights[Math.floor(heights.length/2)];
        }
      }
      const guestLook=routine.guestInterest?petGuestTarget(state,routine.guestInterest,gameMinutes(state.clock)):undefined;
      pet.followRoute(route.path.map(p => new THREE.Vector3(p.x, 0, p.z)), routine.kind,
        scratchFace??(guestLook&&routine.goal?Math.atan2(guestLook.x-routine.goal.x,guestLook.z-routine.goal.z):undefined)??(routine.guestCaller&&routine.kind==='come'?Math.PI:undefined)??routine.training?.yaw??(routine.kind==='event'&&routine.event==='parcelLook'&&routine.goal?Math.atan2(parcelObservationPoint().x-routine.goal.x,parcelObservationPoint().z-routine.goal.z):undefined)??(routine.kind==='event'&&(routine.event==='visitFriend'||routine.event==='pairMeet'||routine.event==='pairPlay'||routine.event==='pairPlayReturn'||routine.event==='pairTease'||routine.event==='pairChase')&&routine.goal?Math.atan2((state.pets[id==='simba'?'verdell':'simba'].routine?.goal??state.pets[id==='simba'?'verdell':'simba'].position).x-routine.goal.x,(state.pets[id==='simba'?'verdell':'simba'].routine?.goal??state.pets[id==='simba'?'verdell':'simba'].position).z-routine.goal.z):undefined)??((routine.kind==='beg'||routine.kind==='event'&&(routine.event==='welcome'||routine.event==='blink'||routine.event==='watchCook'||routine.event==='invitePlay'||routine.event==='bagLook'||routine.event==='seeOff'))&&routine.goal?Math.atan2(state.characters[routine.target===0?'vlad':'alina'].x-routine.goal.x,state.characters[routine.target===0?'vlad':'alina'].z-routine.goal.z):routine.kind==='toy'?0:routine.kind === 'eat' ? station.yaw : routine.kind === 'sleep' ? Math.PI / 2 : undefined),
        perch??undefined,
        routine.kind==='fetch'&&routine.fetchPoint?{
          point:routine.fetchPoint,
          pickupRemaining:Math.max(0,(routine.fetchPickupDistance??0)-distance),
        }:undefined,!!bed,supportHeight,scratchPoint,
        routine.startedAt,routine.kind==='toy'?routine.target:undefined,routine.training,routine.event,routine.dogBed?.awaitingPlacement?undefined:dogSite,routine.manualToy?.point);
    }
  }

  private touchPulse(clientX: number,clientY: number,kind:'select'|'walk'|'place'):void {
    const layerRect=this.tapLayer.getBoundingClientRect();
    const marker=document.createElement('span');
    marker.className='world-tap-pulse '+kind;
    marker.style.left=(clientX-layerRect.left)+'px';
    marker.style.top=(clientY-layerRect.top)+'px';
    this.tapLayer.append(marker);
    marker.addEventListener('animationend',()=>marker.remove(),{once:true});
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      window.setTimeout(()=>marker.remove(),350);
    subtleHaptic(kind==='place'?'place':'select');
  }

  private pick(clientX: number, clientY: number, touch = false): void {
    if(this.renovationPreview)return; // Free orbit/pinch, no accidental interactions during material trial.
    // Outside an open action menu, the first tap only dismisses the menu.
    // Never send an unexpected walk or open a different interaction behind it.
    if(this.navigation?.dismissTap?.())return;
    if(this.place==='home'&&this.furnishingGhost){
      if(this.buildPan)return;
      this.previewFurnitureAt(clientX,clientY);
      this.touchPulse(clientX,clientY,'place');
      return;
    }
    const bounds=this.canvas.getBoundingClientRect();
    const ndc=(px:number,py:number)=>new THREE.Vector2(
      ((px-bounds.left)/bounds.width)*2-1,
      -((py-bounds.top)/bounds.height)*2+1);
    if(this.place==='home'&&this.buildBrowsing){
      this.raycaster.setFromCamera(ndc(clientX,clientY),this.camera);
      const meshes=this.interactiveMeshes.filter(m=>typeof m.userData.furnitureId==='number'&&visibleRayTarget(m));
      const hit=withPickVertexCache(meshes,()=>withPickTriangleBlocks(meshes,()=>nearestPickHit(this.raycaster,meshes)));
      const id=typeof hit?.object.userData.furnitureId==='number'?hit.object.userData.furnitureId:pickBuildFurniture(this.raycaster.ray,this.household?.furnishing.placed??[],p=>this.furnishingModels.get(p.id)?.position.y??0);
      if(id!==undefined){this.touchPulse(clientX,clientY,'select');this.furnishingItemCallback?.(id);}
      return;
    }
    if(this.place==='home'&&!this.furnishingGhost&&this.navigation?.toyTap){this.raycaster.setFromCamera(ndc(clientX,clientY),this.camera);const target=this.raycaster.ray.intersectPlane(new THREE.Plane(THREE.Object3D.DEFAULT_UP,0),this.vector);if(target&&this.navigation.toyTap(target.x,target.z)){this.touchPulse(clientX,clientY,'select');return;}}

    const setupStarted=diagnostics.start();
    const meshes=(this.place==='home'
      ? [...this.interactiveMeshes,...this.stationMeshes,...this.subjectMeshes,...(this.household&&courierVisit(this.household.world,this.neighborMinute)?.waiting?this.neighbors.courierMeshes():[])]
      : [...this.remoteMeshes,...this.subjectMeshes]).filter(visibleRayTarget);
    const stage=(start:number|null,kind:number,rays=0)=>{if(start!==null){const ms=performance.now()-start;if(ms>=8)diagnostics.event('pickStage',ms,kind,meshes.length,rays);}};
    stage(setupStarted,1);
    let rays=0;
    const intersections=(px:number,py:number):THREE.Intersection|undefined=>{
      rays++;
      this.raycaster.setFromCamera(ndc(px,py),this.camera);
      return nearestPickHit(this.raycaster,meshes);
    };
    const cacheStarted=diagnostics.start();
    const {hit,exactHit}=withPickVertexCache(meshes,()=>withPickTriangleBlocks(meshes,()=>{
    stage(cacheStarted,2);
    const exactStarted=diagnostics.start();
    let hit=intersections(clientX,clientY);
    // Do not let a neighboring furniture hit from the touch-radius fallback steal a direct NPC tap.
    const exactHit=hit;
    stage(exactStarted,3,1);
    // On phones the target's invisible hit zone is larger than its model.
    // Extra ray casts run only if the exact tap missed, never every frame.
    if(!hit&&touch&&!this.furnishingGhost){
      const fallbackStarted=diagnostics.start();
      let nearest: { hit:THREE.Intersection;score:number }|null=null;
      for(const [ox,oy] of [[-9,0],[9,0],[0,-9],[0,9],
        [-13,-13],[13,-13],[-13,13],[13,13]]){
        // Do not search a wider ring once the nearer ring hit a target.
        if(nearest&&Math.abs(ox)===13)break;
        const px=clientX+ox,py=clientY+oy;
        if(px<bounds.left||px>=bounds.right||py<bounds.top||py>=bounds.bottom||document.elementFromPoint(px,py)!==this.canvas)continue;
        const candidate=intersections(px,py);
        if(!candidate)continue;
        // Screen-space proximity first, with slight depth priority to avoid
        // selecting furniture behind a more obvious foreground object.
        const score=Math.hypot(ox,oy)+candidate.distance*.035;
        if(!nearest||score<nearest.score)nearest={hit:candidate,score};
      }
      hit=nearest?.hit;
      // Put the ray back on the actual finger location for walking.
      this.raycaster.setFromCamera(ndc(clientX,clientY),this.camera);
      stage(fallbackStarted,4,rays-1);
    }

    return {hit,exactHit};
    }));
    const dispatchStarted=diagnostics.start();
    try{
    if(this.household&&this.navigation?.townContact&&!this.furnishingGhost){
      this.raycaster.setFromCamera(ndc(clientX,clientY),this.camera);
      const sphere=new THREE.Sphere(),point=new THREE.Vector3();
      let nearest=exactHit?exactHit.distance+.10:Infinity;
      let contact:import('../shared/closeContacts125').CloseContactId|undefined;
      for(const p of this.neighbors.contactPickPoints()){
        sphere.center.copy(p.center);sphere.radius=p.radius;
        if(!this.raycaster.ray.intersectSphere(sphere,point))continue;
        const distance=this.raycaster.ray.origin.distanceTo(point);
        if(distance<nearest){contact=p.contact;nearest=distance;}
      }
      if(contact){this.touchPulse(clientX,clientY,'select');this.navigation.townContact(contact);return;}
    }
    const furnitureId:unknown=hit?.object.userData.furnitureId;
    if(this.place==='home'&&typeof furnitureId==='number'){
      this.touchPulse(clientX,clientY,'select');
      this.furnishingItemCallback?.(furnitureId);
      return;
    }
    let station:unknown=hit?.object.userData.station;
    if(this.place==='market'&&!hit){
      this.raycaster.setFromCamera(ndc(clientX,clientY),this.camera);
      let nearest=Infinity;
      for(const id of ['market-baskets','market-trolleys']){
        const site=stationById('market',id)!;
        const h=id==='market-baskets'?.64:1.10;
        const zone=new THREE.Box3(new THREE.Vector3(site.center.x-.48,0,site.center.z-.55),new THREE.Vector3(site.center.x+.48,h,site.center.z+.55));
        const p=this.raycaster.ray.intersectBox(zone,this.vector);
        if(p){const d=p.distanceTo(this.raycaster.ray.origin);if(d<nearest){nearest=d;station=id;}}
      }
    }
    if(this.cameraQA&&this.place==='market')this.canvas.dataset.marketLastTap=JSON.stringify({x:clientX,y:clientY,station,hit:hit?.object.name,interactable:hit?.object.userData.interactable});
    if(typeof station==='string'){
      this.touchPulse(clientX,clientY,'select');
      this.navigation?.station(station);
      return;
    }
    const id:unknown=hit?.object.userData.interactable;
    if(id==='vlad'||id==='alina'||id==='verdell'||id==='simba'||
       id==='bowl:verdell'||id==='bowl:simba'||id==='dirtyDishes'){
      this.touchPulse(clientX,clientY,'select');
      this.onPick(id);
    } else if(typeof id==='string'&&id in objectNames){
      this.touchPulse(clientX,clientY,'select');
      this.onPick(id as ItemId);
    } else {
      this.raycaster.setFromCamera(ndc(clientX,clientY),this.camera);
      let surfacePoint:THREE.Vector3|undefined;
    if(this.speakerGhost&&this.household){let distance=Infinity;for(const s of speakerSurfaces(this.household.furnishing)){
      const hit=this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-s.y),new THREE.Vector3());if(!hit)continue;
      const a=s.rotation*Math.PI/2,dx=hit.x-s.x,dz=hit.z-s.z,u=dx*Math.cos(a)-dz*Math.sin(a),v=dx*Math.sin(a)+dz*Math.cos(a);
      const dist=hit.distanceTo(this.raycaster.ray.origin);if(Math.abs(u-s.u)<=s.w/2+.12&&Math.abs(v-s.v)<=s.d/2+.12&&dist<distance){distance=dist;surfacePoint=hit;}
    }}
    const point=surfacePoint??this.raycaster.ray.intersectPlane(
        new THREE.Plane(THREE.Object3D.DEFAULT_UP,0),this.vector);
      if(point&&pointIsClear(point,this.currentObstacles(),floorFor(this.place))){
        this.touchPulse(clientX,clientY,'walk');
        this.navigation?.ground(point.x,point.z);
      } else if(point&&this.place==='district'&&inDistrictPond(point)) {
        this.navigation?.pondTap?.();
      }
    }
    }finally{stage(dispatchStarted,5,rays);}
  }

  private applyResidentialView(view:string){
    let target:THREE.Vector3,offset:THREE.Vector3;
    if(this.place==='district'){
      if(view==='street'||view==='street-wide'){
        target=new THREE.Vector3(0,.72,DISTRICT_OFFSET_Z-22.2);
        offset=view==='street-wide'?new THREE.Vector3(1,63,29):new THREE.Vector3(31,83,37);
      }else{
        const contact=residentialContact(view);
        if(!contact)return;
        const lot=residentialLot(contact);
        target=new THREE.Vector3(lot.x,1.45,lot.front-.28+DISTRICT_OFFSET_Z);
        offset=new THREE.Vector3(lot.x<0?4.1:-4.1,7.25,12.7);
      }
    }else if(isResidentialPlace(this.place)){
      const plan=residentialPlan(this.place);
      const room=Object.values(plan.rooms).find(r=>r.id===view);
      if(!room&&view!=='plan'&&view!=='dining'&&view!=='yard-detail'&&view!=='owner-close'&&view!=='visitor-tv'&&view!=='grill-close'&&view!=='prep-close')return;
      if(view==='visitor-tv'){
        const frame=this.residentialTelevisionFrame(this.localRole,54);if(!frame)return;target=frame.target;offset=frame.position.clone().sub(target);
      }else if(view==='owner-close'){
        const company=this.residentialCompanyFrame(this.localRole,54);
        if(company){target=company.target;offset=company.position.clone().sub(target);}else{
          const seat=plan.sockets.find(s=>s.id==='sofa-1')!;
          const dx=seat.approach.x-seat.position.x,dz=seat.approach.z-seat.position.z,n=Math.hypot(dx,dz)||1;
          target=new THREE.Vector3((seat.position.x+seat.approach.x)*.5,.9,(seat.position.z+seat.approach.z)*.5);
          offset=new THREE.Vector3(dx/n*3.1-dz/n*1.35,2.4,dz/n*3.1+dx/n*1.35);
        }
      }else if(view==='prep-close'){
        const counter=plan.sockets.find(s=>s.id==='cook-right');if(!counter)return;
        const dx=counter.approach.x-counter.position.x,dz=counter.approach.z-counter.position.z,n=Math.hypot(dx,dz)||1;
        target=new THREE.Vector3(counter.approach.x,.95,counter.approach.z);offset=new THREE.Vector3(dx/n*2.7-dz/n*1.35,2.1,dz/n*2.7+dx/n*1.35);
      }else if(view==='grill-close'){
        const grill=plan.items.find(item=>item.kind==='grill');if(!grill)return;
        target=new THREE.Vector3(grill.x,.9,grill.z-.28);offset=new THREE.Vector3(grill.x<0?2.45:-2.45,3.2,-2.8);
      }else if(view==='dining'){
        const table=plan.items.find(item=>item.kind==='dining')!;
        target=new THREE.Vector3(table.x,.67,table.z);
        offset=new THREE.Vector3(plan.style.mirror?2.45:-2.45,3.8,4.8);
      }else if(view==='yard-detail'){
        const feature=plan.items.find(item=>item.id==='yard-feature')!;
        target=new THREE.Vector3(feature.x,.28,feature.z);
        offset=new THREE.Vector3(feature.x<0?-1.35:1.35,3.8,4.4);
      }else if(room?.id==='yard'){
        target=new THREE.Vector3(0,.25,plan.front+2.10);
        offset=new THREE.Vector3(1.0,18,8.0);
      }else if(room){
        const x=(room.minX+room.maxX)*.5,z=(room.minZ+room.maxZ)*.5;
        target=new THREE.Vector3(x,room.id==='bath'?.44:.64,z);
        const zoom=room.id==='bath'?.75:room.id==='hall'?.84:1;
        offset=new THREE.Vector3(room.id==='kitchen'&&plan.style.mirror?-2.2:2.2,4.35,5.75).multiplyScalar(zoom);
      }else{
        target=new THREE.Vector3(0,.3,1.65);offset=new THREE.Vector3(3.15,21,8.0);
      }
    }else return;
    this.setFollowPlayer(false);this.followSubject=null;this.inspected=null;this.manualCameraHeight=false;
    this.updateViewLens();
    this.camera.fov=view==='street-wide'?52:view==='street'?92:view==='plan'?46:view==='yard'?60:54;
    this.camera.updateProjectionMatrix();
    this.controls.minDistance=2.1;this.controls.maxDistance=160;
    this.controls.target.copy(target);this.camera.position.copy(target).add(offset);
    this.camera.lookAt(target);this.controls.update();this.cameraMove=null;
    this.canvas.dataset.residentialFrame=view;
  }

  private districtDogFollowFrame(point:Point):Frame {
    const target=new THREE.Vector3(point.x,.62,point.z);
    const axis=new THREE.Vector3(.70,1.48,1.05).normalize();
    return {target,position:target.clone().addScaledVector(axis,this.compactPortrait.matches?10.6:12.0)};
  }

  private residentDistrictFrame(point:Point,compact:boolean):Frame {
    const target=new THREE.Vector3(point.x,.58,point.z);
    const axis=new THREE.Vector3(.38,1.17,1.14).normalize();
    return {target,position:target.clone().addScaledVector(axis,compact?18:22)};
  }

  private homeFrame(compact: boolean, band: ViewBand): Frame {
    if(this.place==='home')return portraitHomeFrame(this.camera.fov,this.camera.aspect,band);
    if(this.place==='district'){
      if(this.districtWide&&this.district)return portraitHomeFrame(this.camera.fov,this.camera.aspect,band,
        this.district.bounds,this.district.bounds,[.25,1.65,1.02],130);
      const resident=this.districtFocus ?? this.household?.characters[this.localRole] ?? districtArrival('home',this.localRole);
      const siteView=this.residentDistrictFrame(resident,compact);
      if(this.districtFocus&&resident.z>49){
        siteView.position.z=2*siteView.target.z-siteView.position.z;
      }
      return siteView;
    }
    if(this.remote&&isResidentialPlace(this.place))return portraitHomeFrame(this.camera.fov,this.camera.aspect,band,
      this.remote.horizontal,this.remote.vertical,[.30,1.63,.88],48);
    if(this.place===SEA_PLACE){const target=new THREE.Vector3(0,.35,10);return {target,position:target.clone().add(new THREE.Vector3(3,62,-54))};}
    if(this.place==='snow-valley'){const target=new THREE.Vector3(-3.2,.65,2.1);return {target,position:target.clone().add(new THREE.Vector3(5,37,45))};}
    if(this.place==='resort'&&this.remote)return portraitHomeFrame(this.camera.fov,this.camera.aspect,band,this.remote.horizontal,this.remote.vertical,[.10,1.22,1.0],120);
    if(this.place==='lake'){const p=this.household?.characters[this.localRole]??{x:-5,z:7};const target=new THREE.Vector3(p.x+2,.45,p.z-3);return {target,position:target.clone().add(new THREE.Vector3(-12,19,21))};}
    if(this.remote&&this.place==='venue')return portraitHomeFrame(this.camera.fov,this.camera.aspect,band,this.remote.horizontal,this.remote.vertical,[2,1.55,.65],88);
    if(this.remote&&this.place==='fitness')return portraitHomeFrame(this.camera.fov,this.camera.aspect,band,this.remote.horizontal,this.remote.vertical,[.12,1.12,1.0],88);
    if (this.remote && this.place === 'market')
      return portraitHomeFrame(this.camera.fov,this.camera.aspect,band,this.remote.horizontal,this.remote.vertical,[.14,1.09,1.0],88);
    if (compact && this.remote) return portraitHomeFrame(this.camera.fov, this.camera.aspect, band,
      this.remote.horizontal, this.remote.vertical, [.24, .98, 1.10],88);
    const fit = THREE.MathUtils.clamp((0.69 - this.camera.aspect) / (0.69 - portraitAspect), 0, 1);
    return { position: homePosition.clone().multiplyScalar(1 + fit * .35).add(locationTarget), target: locationTarget.clone() };
  }

  setPaused(value: boolean): void {
    if(value)stopUfcHighlight();
    const now=performance.now();
    for(const actor of Object.values(this.actors))actor.syncHeldMotion(now,this.paused);
    for(const stage of this.pairStages.values())if(stage.giftClock)advanceActiveVisualClock(stage.giftClock,now,this.paused);
    for(const session of this.snowSessions.values())if(session.clock)advanceActiveVisualClock(session.clock,now,this.paused);
    this.seaActivities.pause(now,this.paused);
    const groom=this.remote?.root.userData.groomAction;if(groom?.clock)groom.elapsed=advanceActiveVisualClock(groom.clock,now,this.paused);const salon=this.remote?.root.userData.salonAction;if(salon?.clock)salon.elapsed=advanceActiveVisualClock(salon.clock,now,this.paused);
    this.paused = value;
    gameAudio.setPaused(value);
    this.lastFrame = performance.now();
  }

  private updateViewLens():void {
    const reference=this.place==='district' && this.districtWide && !this.inspected ? 34 : 23;
    this.camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(
      Math.tan(THREE.MathUtils.degToRad(reference))*Math.max(1,portraitAspect/this.camera.aspect)));
    this.camera.updateProjectionMatrix();
  }

  refreshViewport(): void {
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    const compact = this.compactPortrait.matches;
    const { pixelRatio: initialRatio } = renderProfile(compact, window.devicePixelRatio);
    const pixelRatio = worldPixelRatio(compact, window.devicePixelRatio, initialRatio,
      this.place === 'home', this.quality, this.graphics);
    const band = this.viewBand(this.inspected !== null);
    const previous = this.viewport;
    const sizeChanged = !previous || previous.width !== width || previous.height !== height;
    const scaleChanged = !previous || previous.pixelRatio !== pixelRatio;
    // Detail policy can change even when a device caps both tiers at the
    // same physical pixel ratio. Keep scene LOD in sync before the fast exit.
    this.camera.userData.compactLow=compact&&this.quality==='low';
    if (!sizeChanged && !scaleChanged && previous.compact === compact &&
        previous.band.top === band.top && previous.band.bottom === band.bottom) return;
    this.viewport = { width, height, pixelRatio, compact, band };

    if (sizeChanged) {
      this.camera.aspect = width / height;
      this.updateViewLens();
    }
    // Three.js setPixelRatio also resizes the canvas. Apply size and DPR
    // atomically, preserving CSS sizing and avoiding two framebuffer resets.
    if(!sameBufferSize(this.bufferSize,{width,height,pixelRatio})){
      const bufferStarted=diagnostics.start();
      this.renderer.setDrawingBufferSize(width,height,pixelRatio);
      this.bufferSize={width,height,pixelRatio};
      if(bufferStarted!==null)diagnostics.event('bufferResize',performance.now()-bufferStarted,width,height,pixelRatio*100);
    }
    if(this.manualCameraHeight)return;
    if (this.inspected) {
      this.showcase(this.inspected);
      return;
    }
    const current = this.defaultFrame;
    this.defaultFrame = this.homeFrame(compact, band);
    const nextFrame=this.neighborhoodView ? this.neighborCameraFrame() : this.defaultFrame;
    // The automatic fit must not be clamped by a smaller manual zoom limit
    // on narrow screens. Keep the existing limit whenever it already fits.
    this.controls.maxDistance=overviewZoomLimit(this.controls.maxDistance,nextFrame);
    if (this.cameraMove) {
      // A HUD resize or adaptive resolution change must not replace an explicit visit close-up.
      if(isResidentialPlace(this.place)&&this.activityFocused)return;
      this.cameraMove = nextFrame;
    } else if (this.neighborhoodView || !current ||
        (this.camera.position.distanceTo(current.position) < 0.07 &&
        this.controls.target.distanceTo(current.target) < 0.07)) {
      this.camera.position.copy(nextFrame.position);
      this.controls.target.copy(nextFrame.target);
      this.controls.update();
    }
  }

  private followBag(bag: THREE.Group, actor: Actor): void {
    const { position, rotation } = actor.root;
    bag.position.set(position.x + Math.cos(rotation.y) * .37, .20, position.z - Math.sin(rotation.y) * .37);
    bag.rotation.y = rotation.y;
  }

  private photoRequest?:{resolve:(jpeg:string|null)=>void;timer:number};
  capturePhoto():Promise<string|null>{
    if(this.graphicsLost||document.hidden||this.fittingStage||this.carRide||this.photoRequest)return Promise.resolve(null);
    return new Promise(resolve=>{const timer=window.setTimeout(()=>{if(this.photoRequest){this.photoRequest=undefined;resolve(null);}},1500);this.photoRequest={resolve,timer};});
  }
  private finishPhoto(){
    const request=this.photoRequest;if(!request)return;this.photoRequest=undefined;window.clearTimeout(request.timer);
    try{
      const out=document.createElement('canvas'),scale=Math.min(1,640/Math.max(this.canvas.width,this.canvas.height));
      out.width=Math.max(1,Math.round(this.canvas.width*scale));out.height=Math.max(1,Math.round(this.canvas.height*scale));
      const ctx=out.getContext('2d');if(!ctx){request.resolve(null);return;}
      ctx.drawImage(this.canvas,0,0,out.width,out.height);
      for(const q of [.78,.62,.46,.32]){const data=out.toDataURL('image/jpeg',q),jpeg=data.split(',')[1];if(jpeg&&jpeg.length<=120000){request.resolve(jpeg);return;}}
      request.resolve(null);
    }catch{request.resolve(null);}
  }
  private recoverPairWalk(role:CharacterId,dt:number):void{
    const stall=this.gatedWalks.get(role);
    if(!stall||this.homeArrived.has(role)){this.gatedWalks.delete(role);return;}
    if(dt<=0||this.paused||this.preparations.has(role))return;
    const actor=this.actors[role],target=actor.walkingTarget(),goal=actor.walkingDestination();
    if(!target||!goal)return;
    if(!walkStalled(stall,actor.root.position,target,dt))return;
    // The fallback is a discrete arrival, not walking through a wall.
    // Never use the partner's coordinates or an occupied destination.
    const other=this.actors[role==='vlad'?'alina':'vlad'];
    const bodies:{position:Point;clearance:number}[]=[];
    if(other.root.visible)bodies.push({position:other.bodyPosition(new THREE.Vector3()),clearance:.54});
    if(this.place==='home')for(const id of RESIDENT_BLOCKING_PETS){const pet=this.pets[id];if(pet.root.visible&&pet.isGroundTrafficBody())bodies.push({position:pet.root.position,clearance:PET_PERSON_CLEARANCE});}
    for(const body of this.neighborBodies)bodies.push(body);
    if(!recoveryDestinationClear(goal,this.currentObstacles(),floorFor(this.place),bodies)){stall.seconds=5.25;return;}
    resetResidentTraffic(this.collisionFlow[role]);
    this.gatedWalks.set(role,newWalkStall());
    actor.recoverWalk();
  }
  private updateVetTable(dt:number){
    const visit=this.household?.world.vetVisit,active=visit&&this.place==='work-clinic'&&this.remote?.root.userData.healthActions?.[visit.owner]?.station==='service';
    let s=this.vetTable;
    if(s&&(!visit||visit.pet!==s.pet||visit.owner!==s.owner||this.place!=='work-clinic')){
      const pet=this.pets[s.pet];pet.setGroomingHeld(false);pet.stop();pet.root.position.copy(s.landing);this.vetTable=s=undefined;
    }
    if(!visit||this.place!=='work-clinic')return;
    const pet=this.pets[visit.pet],p=pet.root.position;
    if(active&&!s){
      const station=stationById('work-clinic','service')!,floor=floorFor('work-clinic'),blocks=this.currentObstacles();
      const landing=nearestClearPoint({x:station.center.x+.64,z:station.approach.z+.12},blocks,floor);
      const origin=nearestClearPoint(p,blocks,floor);
      const route=origin&&landing&&findRoute(origin,landing,blocks,floor);
      if(!landing)return;
      s=this.vetTable={pet:visit.pet,owner:visit.owner,phase:route?'approach':'unavailable',elapsed:0,from:p.clone(),landing:new THREE.Vector3(landing.x,0,landing.z),table:new THREE.Vector3(station.center.x,VET_TABLE_HEIGHT,station.center.z)};
      if(route?.length){pet.stop();pet.followRoute(route.map(q=>new THREE.Vector3(q.x,0,q.z)),'wander');}
    }
    if(!s)return;
    if(!active&&s.phase!=='lowering'){
      if(s.phase==='approach'||s.phase==='unavailable'){pet.stop();pet.setGroomingHeld(false);this.vetTable=undefined;return;}
      s.phase='lowering';s.elapsed=0;s.from.copy(p);
    }
    if(s.phase==='approach'){
      if(Math.hypot(p.x-s.landing.x,p.z-s.landing.z)<.20){pet.stop();pet.setGroomingHeld(true);s.phase='lifting';s.from.copy(p);s.elapsed=0;}
      return;
    }
    if(s.phase==='unavailable')return;
    if(s.phase==='exam'){p.copy(s.table);return;}
    s.elapsed+=dt;
    const up=s.phase==='lifting',result=vetTransfer(s.from,up?s.table:s.landing,s.elapsed,up,p);
    pet.root.rotation.y=result.yaw;
    if(result.done){if(up)s.phase='exam';else{pet.setGroomingHeld(false);pet.stop();pet.syncGround(s.landing.x,s.landing.z);this.vetTable=undefined;}}
  }
  private animate = (): void => {
    requestAnimationFrame(this.animate);
    if (this.graphicsLost) return;
    const now = performance.now();
    // Keep paths in real time in a slow frame. A short cap still prevents a
    // jump when returning from a suspended tab.
    const elapsedMs=now-this.lastFrame;
    const {dt, qualitySample} = frameTiming(elapsedMs, this.paused, document.hidden);
    // Keep timed coffee choreography in step with the server even when a
    // mobile GPU drops frames. Paused/hidden/interrupted frames still freeze.
    const coffeeDt=dt>0?Math.min(elapsedMs/1000,1):0;
    this.lastFrame = now;
    if (document.hidden) return;
    if(this.perfQA){const raw=this.canvas.dataset.qaLightOverride;const requested=raw===undefined?undefined:Number(raw);if(requested!==undefined&&Number.isFinite(requested)&&requested>=0&&requested!==this.qaRequestedLightMinute){this.qaRequestedLightMinute=requested;this.setTimeOfDay(requested);}}
    if(this.carRide&&Date.now()<this.carRide.endsAt&&this.household){
      try{
        this.adaptiveGraphics.reset();this.roadScene??=new CarRideScene();
        this.roadScene.frame(this.carRide,this.household.clock,this.canvas.width/Math.max(1,this.canvas.height));
        const carStarted=diagnostics.start();this.renderer.render(this.roadScene.scene,this.roadScene.camera);diagnostics.duration('carDraw',carStarted);
        this.onRenderedFrame?.(now,this.renderer.info.render.calls,this.renderer.info.render.triangles,'car-ride');
        return;
      }catch(error){console.warn('Car ride scene fallback',error);this.carRide=undefined;}
    }
    if(this.household)this.updateStreetParking(this.household);
    this.visualSeconds += dt;
    if (this.viewport?.compact) {
      const nextQuality=this.adaptiveGraphics.update(qualitySample,this.graphics,this.quality,this.fittingStage?'fitting':this.place);
      if(nextQuality!==this.quality){this.quality=nextQuality;this.refreshViewport();diagnostics.event('quality',nextQuality==='low'?1:nextQuality==='standard'?2:3,this.renderer.getPixelRatio()*100);}
    }else this.adaptiveGraphics.reset();
    this.movementDt=dt;
    let companionDt=0;
    if(this.companionClock){
      const c=this.companionClock,elapsed=Math.max(0,(now-c.last)/1000);c.last=now;
      if(!this.paused){companionDt=elapsed;c.minute+=elapsed*GAME_MINUTES_PER_REAL_SECOND;}
      this.neighborMinute=c.minute;
      if(!Object.values(this.actors).some(a=>a.isCompanionWalking()))this.companionClock=undefined;
    }
    if(this.household){
      if(!this.companionClock&&!companionDt)this.neighborMinute+=dt*GAME_MINUTES_PER_REAL_SECOND;
      const visit=courierVisit(this.household.world,this.neighborMinute);
      if(this.place==='home'){
        this.neighborBodies=this.neighbors.updateCourier(this.neighborMinute,visit);
        const guests=this.household.guestVisits?.items??[];
        for(const slot of [0,1] as const){const plate=this.tableSettings144.plates.get('guest'+slot);if(plate)plate.visible=!guests.some(v=>v.slot===slot&&guestStation(v)==='table'&&guestEating(v,this.neighborMinute));}
        const bath=guests.find(v=>v.contact==='alinaMom')?.dogBath,dog=this.pets.verdell;
        const guestWash=!this.bathingRole&&bath?.status==='pending'&&this.household.pets.verdell.routine?.guestCaller==='alinaMom'&&this.household.pets.verdell.routine.kind==='bath'&&this.neighborMinute>=bath.washAt&&this.neighborMinute<bath.returnAt-2&&Math.hypot(dog.root.position.x-DOG_BATH_APPROACH.x,dog.root.position.z-DOG_BATH_APPROACH.z)<.15;
        if(!!guestWash!==this.guestBathWashing){this.guestBathWashing=!!guestWash;if(!this.bathingRole)dog.setBath(!!guestWash);if(!guestWash&&!this.bathWashing)this.homeEffects.dogBath(null);}
        const mom=guests.find(v=>v.contact==='alinaMom'),careGuest=guests.find(v=>v.contact===this.household!.pets.verdell.routine?.guestCaller),meet=careGuest?.dogMeet,careAtDog=!!meet&&Math.hypot(dog.root.position.x-meet.dogPoint.x,dog.root.position.z-meet.dogPoint.z)<.18;
        if(careAtDog){const groom=careGuest?.dogCare?.pet?.status==='pending'||careGuest?.dogCare?.brush?.status==='pending';dog.faceGuestCare(groom?-Math.PI/2:Math.PI);}
        const feed=mom?.dogFeed,station=feed&&feedingStation(this.household.furnishing,'verdell');
        const cat=this.pets.simba,catGuest=guests.find(v=>v.contact===this.household!.pets.simba.routine?.guestCaller),catMeet=catGuest?.catPet,catReady=!!catMeet&&Math.hypot(cat.root.position.x-catMeet.dogPoint.x,cat.root.position.z-catMeet.dogPoint.z)<.15;
        if(catReady)cat.faceGuestCare(-Math.PI/2);
        const playId=(["verdell","simba"] as const).find(id=>this.household!.pets[id].routine?.guestToy),playRef=playId&&this.household.pets[playId].routine?.guestToy;
        const play=playId&&playRef&&petGuestTarget(this.household,playRef,this.neighborMinute)?{contact:playRef.contact,point:this.pets[playId].root.position}:undefined;
        const contacts=mom||careGuest||catReady||play?{play,catCoat:catReady?cat.coatContact(new THREE.Vector3(),Math.sin(this.visualSeconds*2.7)):undefined,catContact:catReady?catGuest?.contact:undefined,coat:careAtDog?dog.guestCoatContact(new THREE.Vector3(),Math.sin(this.visualSeconds*2.7)):undefined,muzzle:careAtDog?dog.muzzleContact(new THREE.Vector3()):undefined,bath:this.guestBathWashing?dog.guestCoatContact(new THREE.Vector3(),.62+.22*Math.sin(this.visualSeconds*3.1)):undefined,bathLeft:this.guestBathWashing?dog.guestCoatContact(new THREE.Vector3(),-.62+.22*Math.sin(this.visualSeconds*3.1)):undefined,bowl:feed&&station&&feed.status==='pending'?new THREE.Vector3(station.point.x,station.foodY+.15,station.point.z):undefined}:undefined;
        this.neighborBodies.push(...this.neighbors.updateGuests(this.neighborMinute,guests,contacts));
        if(this.cameraQA){this.canvas.dataset.guestQA=JSON.stringify(this.neighbors.guestTelemetry(guests));this.canvas.dataset.guestBathQA=JSON.stringify({active:this.guestBathWashing,phase:dog.bathPhase,coat:dog.coatContact(new THREE.Vector3()).toArray()});}
        this.cleaner.update(this.household.cleaning,this.visualSeconds,this.neighborMinute-gameMinutes(this.household.clock));
        if(this.cleaner.root.visible)this.neighborBodies.push({position:{x:this.cleaner.root.position.x,z:this.cleaner.root.position.z},clearance:.62,person:true,moving:this.household.cleaning?.phase==='walking'||this.household.cleaning?.phase==='leaving'});
      }
      else if(isResidentialPlace(this.place)){
        const id=residentialContact(this.place)!;
        const override=this.cameraQA?Number(this.canvas.dataset.residentialOwnerMinute):NaN;
        const at=Number.isFinite(override)?override:this.neighborMinute;
        const pose=residentialOwnerPose(this.household,id,at);
        const gathering=residentialGathering(this.household,id),tv=residentialTv(this.household,id,at),domestic=residentialDomesticActivity(this.household,id,at),prep=activeResidentialPreparation(this.household,id,at);
        this.remote?.residentialArt?.setTelevision(tv?.program,tv?(at-tv.startedAt)/GAME_MINUTES_PER_REAL_SECOND:0);
        this.remote?.residentialArt?.setGrill(domestic?.kind==='cook'&&domestic.mode==='grill',domestic?.recipe==='grillVegetables');
        const visits:GuestVisit[]=pose?[{contact:id,host:'vlad',slot:0,phase:'visiting',route:{from:pose,path:[]},startAt:0,arriveAt:0,endAt:Number.MAX_SAFE_INTEGER,station:tv?'sofa':undefined,media:tv?{role:tv.by,taskId:0,kind:'tv'}:undefined,drink:!prep&&domestic?.kind!=='meal'&&gathering?.drinkUntil&&at<gathering.drinkUntil?{item:'blackTeaCup',until:gathering.drinkUntil,count:1}:undefined}]:[];
        this.neighborBodies=this.neighbors.updateCourier(at,null);
        this.neighborBodies.push(...this.neighbors.updateGuests(at,visits,undefined,()=>pose,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,domestic||prep?{contact:id,prepTarget:domestic?.kind==='cook'?new THREE.Vector3(domestic.target.x,domestic.target.y,domestic.target.z):undefined,dish:domestic?.kind==='meal'?domestic.recipe:undefined,prepMode:domestic?.kind==='cook'?domestic.mode:undefined,beverage:domestic?.kind==='cook'&&'beverage' in domestic?domestic.beverage:undefined,carrying:prep&&at>=prep.returnAt?(prep.item==='tea'||prep.item==='coffee'?'cup':'meal'):undefined,carryDish:prep&&at>=prep.returnAt?residentialMealRecipe(prep.item):undefined}:undefined));
        if(this.cameraQA)this.canvas.dataset.residentialOwnerQA=JSON.stringify({status:residentialOwnerStatus(this.household,id,at).presence,pose,domestic,preparation:prep??null,tv:tv?.program??null,actors:this.neighbors.guestTelemetry(visits)});
      }
      else if(this.place==='district'){
        this.neighborBodies=this.neighbors.updateCourier(this.neighborMinute,visit,'district');
        const town=townSceneGuests(this.household,this.place,this.neighborMinute);
        this.neighbors.swingTownDoors(town.poses);
        this.neighborBodies.push(...this.neighbors.updateGuests(this.neighborMinute,town.visits,undefined,v=>town.poses.get(v.contact)??null));
        if(this.cameraQA){this.canvas.dataset.townQA=JSON.stringify(this.neighbors.guestTelemetry(town.visits));this.canvas.dataset.townAmbientQA=JSON.stringify(this.neighbors.legacyVisibleIndices());}
      }
      else if(this.place==='coffeehouse'){const guests=this.household.coffeehouse?.guests??[];this.neighborBodies=this.neighbors.updateCourier(this.neighborMinute,null);const town=townSceneGuests(this.household,this.place,this.neighborMinute);const visits:GuestVisit[]=guests.map(g=>({contact:g.contact,host:g.host,slot:0,phase:g.leaving?'leaving':this.neighborMinute>=g.arriveAt?'visiting':'walking',route:g.route,startAt:g.startAt,arriveAt:g.arriveAt,endAt:g.endAt,drink:g.order&&this.neighborMinute>=g.order.readyAt&&g.order.until!==undefined&&coffeehouseItem(g.order.item)?.group!=='dessert'?{item:'blackTeaCup',until:g.order.until,count:1}:undefined,meal:g.order&&this.neighborMinute>=g.order.readyAt&&g.order.until!==undefined&&coffeehouseItem(g.order.item)?.group==='dessert'?{kind:'meal',item:'berryCheesecake',until:g.order.until}:undefined}));visits.push(...town.visits);this.neighborBodies.push(...this.neighbors.updateGuests(this.neighborMinute,visits,undefined,(v,at)=>{const g=guests.find(g=>g.contact===v.contact);return g?coffeehouseGuestPose(g,at):town.poses.get(v.contact)??null;}));if(this.cameraQA)this.canvas.dataset.townQA=JSON.stringify(this.neighbors.guestTelemetry(town.visits));if(this.cameraQA)this.canvas.dataset.guestQA=JSON.stringify(this.neighbors.guestTelemetry(visits));}
      else if(this.place==='pub'){const guests=this.household.pub?.guests??[];this.neighborBodies=this.neighbors.updateCourier(this.neighborMinute,null);const town=townSceneGuests(this.household,this.place,this.neighborMinute);const visits:GuestVisit[]=guests.map(g=>({contact:g.contact,host:g.host,slot:0,phase:g.leaving?'leaving':this.neighborMinute>=g.arriveAt?'visiting':'walking',route:g.route,startAt:g.startAt,arriveAt:g.arriveAt,endAt:g.endAt,meal:g.snack?{kind:'meal',item:g.snack.item,until:g.snack.until}:g.order&&this.neighborMinute>=g.order.readyAt+5&&!pubBeer(g.order.item)&&g.order.item!=='water'?{kind:'meal',item:g.order.item,until:g.order.until}:undefined,drink:g.order&&this.neighborMinute>=g.order.readyAt+5&&(pubBeer(g.order.item)||g.order.item==='water')?{item:'blackTeaCup',until:g.order.until,count:1,alcohol:pubBeer(g.order.item)?.abv?true:undefined}:undefined}));visits.push(...town.visits);this.neighborBodies.push(...this.neighbors.updateGuests(this.neighborMinute,visits,undefined,(v,at)=>{const g=guests.find(g=>g.contact===v.contact);return g?pubGuestPose(g,at):town.poses.get(v.contact)??null;}));if(this.cameraQA)this.canvas.dataset.townQA=JSON.stringify(this.neighbors.guestTelemetry(town.visits));if(this.cameraQA)this.canvas.dataset.guestQA=JSON.stringify(this.neighbors.guestTelemetry(visits));}
      else if(this.place==='park'||this.place==='cafe'||this.place==='venue'){const o=guestOuting(this.household);this.neighborBodies=this.neighbors.updateCourier(this.neighborMinute,null);const pivot=o?.place==='park'&&o.station==='park-swing'&&o.phase==='meeting'?this.remote?.stations.get('park-swing')?.getObjectByName('Leisure swing pivot'):undefined;const swing=pivot?{angle:Math.sin(this.visualSeconds*1.7)*.15,hinge:pivot.getWorldPosition(new THREE.Vector3())}:undefined;const hockey=o?.place==='venue'&&this.place==='venue'?o.venueMatch:undefined;const forced=hockey?.groupGuest&&this.cameraQA&&new URLSearchParams(location.search).get('sideWallsQA')==='1'&&this.canvas.dataset.venueTimeQA!==undefined?Number(this.canvas.dataset.venueTimeQA):NaN;const htime=hockey?(Number.isFinite(forced)?Math.max(0,Math.min(149.9,forced)):Math.max(0,(this.neighborMinute-hockey.startedAt)/GAME_MINUTES_PER_REAL_SECOND)):0;const game=o&&outingVenueGame(o.station);const group=hockey&&this.household?outingGroupBowling(this.household):undefined,gf=group?groupBowlingFrame(group,htime):undefined,pool=hockey&&this.household?outingTeamPool(this.household):undefined,pf=pool?teamPoolFrame(pool,htime):undefined,table=hockey&&this.household?outingGroupTable(this.household):undefined,tf=table?groupTableView(table,htime):undefined;if(this.cameraQA)this.canvas.dataset.venueFrameQA=JSON.stringify(gf?{seconds:htime,player:gf.turn.player,phase:gf.phase,reach:gf.reach}:pf?{seconds:htime,player:pf.shot.player,phase:pf.phase,reach:pf.playing&&pf.phase>=POOL_SETUP&&pf.phase<POOL_RELEASE}:tf?{seconds:htime,player:tf.turn.player,phase:tf.f.phase,reach:tf.moving}:null);const companyMatch=group??pool??table;const hs=hockey&&o?stationById('venue',o.station)!:undefined;const hf=table&&tf?groupTableHand(table,htime,tf.turn.player):pool&&pf&&o?teamPoolHand(pool,htime,pf.shot.player,groupPoolSlot(pf.shot.player==='guest:'+o.contact?2:3,o.role)):gf?{x:gf.x,y:.66,z:3.85,reach:gf.reach&&gf.turn.player.startsWith('guest:')}:hockey&&o&&game?venueHandFrame(game,o.role==='alina'?'vlad':'alina',htime,hockey.match):undefined;if(this.place==='venue'&&this.remote){const data=this.remote.root.userData;if(hockey&&game)data.venuePlay={game,match:hockey.match,started:this.visualSeconds-htime,guest:true,group,pool,table};else if(data.venuePlay?.guest)delete data.venuePlay;}const outings=guestOutings(this.household).filter(g=>g.place===this.place);const town=townSceneGuests(this.household,this.place,this.neighborMinute);const visits:GuestVisit[]=outings.map((g,i)=>({contact:g.contact,host:g.role,slot:i as 0|1,phase:g.phase==='meeting'?'visiting':g.phase,route:g.route,startAt:g.startAt,arriveAt:g.arriveAt,endAt:g.endAt}));visits.push(...town.visits);this.neighborBodies.push(...this.neighbors.updateGuests(this.neighborMinute,visits,undefined,v=>{const g=outings.find(g=>g.contact===v.contact);return g?(group||pool||table?groupBowlingGuestPose(this.household!,g,hockey!.startedAt+htime*GAME_MINUTES_PER_REAL_SECOND)??outingVisualPose(g,this.neighborMinute):outingVisualPose(g,this.neighborMinute)):town.poses.get(v.contact)??null;},o?.order&&o.place==='cafe'&&this.place==='cafe'&&(!this.remote?.root.userData.cafeTableReady||this.remote.root.userData.cafeTableReady(o.role==='alina'?'guest-vlad':'guest-alina',{...o.order,table:o.station,pickedUp:false},Math.floor(this.neighborMinute)))?{contact:o.contact,...o.order}:undefined,swing,o?.place==='park'&&o.badminton?badmintonPlayer(o.role==='alina'?'vlad':'alina',Math.max(0,(this.neighborMinute-o.badminton.startedAt)/GAME_MINUTES_PER_REAL_SECOND),o.badminton.winner):undefined,hf&&hs&&game==='venueHockey'?new THREE.Vector3(hs.center.x+hf.x,hf.y,hs.center.z+hf.z):undefined,hf&&hs&&game==='venueBilliards'?{goal:new THREE.Vector3(hs.center.x+hf.x,hf.y,hs.center.z+hf.z),center:pf?(()=>{const cue=poolWorldPoint(pf.shot.start[0]);return new THREE.Vector3(hs.center.x+cue.x,.944,hs.center.z+cue.z);})():new THREE.Vector3(hs.center.x,.94,hs.center.z),reach:hf.reach&&(!pf||pf.shot.player.startsWith('guest:')),group:!!pool,stroke:hf&&'stroke' in hf&&typeof hf.stroke==='number'?hf.stroke:undefined,bridgeBack:hf&&'bridgeBack' in hf&&typeof hf.bridgeBack==='number'?hf.bridgeBack:undefined}:undefined,hf&&hs&&game&&game!=='venueHockey'&&game!=='venueBilliards'?{game,goal:new THREE.Vector3(hs.center.x+hf.x,hf.y,hs.center.z+hf.z),reach:hf.reach&&(!tf||tf.turn.player.startsWith('guest:')),time:htime,group:!!group,table:!!table}:undefined,tf&&tf.turn.player.startsWith('guest:')?tf.turn.player.slice(6) as import('../shared/closeContacts125').CloseContactId:pf&&pf.shot.player.startsWith('guest:')?pf.shot.player.slice(6) as import('../shared/closeContacts125').CloseContactId:gf&&gf.turn.player.startsWith('guest:')?gf.turn.player.slice(6) as import('../shared/closeContacts125').CloseContactId:o?.contact,companyMatch?contact=>companyReaction(companyMatch,htime,`guest:${contact}`):undefined));if(this.cameraQA){this.canvas.dataset.townQA=JSON.stringify(this.neighbors.guestTelemetry(town.visits));this.canvas.dataset.townAmbientQA=JSON.stringify(this.neighbors.legacyVisibleIndices());}if(this.cameraQA)this.canvas.dataset.guestQA=JSON.stringify(this.neighbors.guestTelemetry(visits));}
      else if(this.place==='market'||this.place==='electronics'||this.place==='clothing'||this.place==='petshop'||this.place==='buildshop'){
        this.neighborBodies=this.neighbors.updateCourier(this.neighborMinute,null);
        const town=townSceneGuests(this.household,this.place,this.neighborMinute);
        this.neighborBodies.push(...this.neighbors.updateGuests(this.neighborMinute,town.visits,undefined,v=>town.poses.get(v.contact)??null));
        if(this.cameraQA)this.canvas.dataset.townQA=JSON.stringify(this.neighbors.guestTelemetry(town.visits));
      }
    }
    const walk=this.household?.world.districtDogWalk;
    const sampled=walk?dogWalkFrame(walk,this.districtDogElapsed(walk,now)):undefined;
    const districtWalk=walk&&sampled?.place===this.place&&this.household?.world.places[walk.owner]===this.place?sampled:undefined;
    if(walk&&districtWalk)this.actors[walk.owner].districtWalkStep(districtWalk.owner.point,districtWalk.owner.yaw,coffeeDt);
    for (const id of ['vlad', 'alina'] as const) {
      const actor = this.actors[id];
      if (!actor.root.visible) continue;
      const dogGesture=walk?.owner===id?districtWalk:undefined;
      actor.setDistrictGesture(dogGesture?.phase,dogGesture?.progress,dogGesture?.time);
      const venuePlay=this.place==='venue'?this.remote?.root.userData.venuePlay:undefined;
      if(venuePlay&&(this.pairStages.get(id)?.playing||venuePlay.guest&&this.household&&(guestOuting(this.household)?.role===id||guestOuting(this.household)?.venueMatch?.groupPartner===id))){const game=venuePlay.game;const station=stationById('venue',venueStation(game))!;const t=Math.max(0,this.visualSeconds-venuePlay.started),group=venuePlay.group,gf=group?groupBowlingFrame(group,t):undefined;const pool=venuePlay.pool as TeamPoolMatch|undefined,anchor=pool?groupPoolSlot(id===guestOuting(this.household!)?.role?0:1,guestOuting(this.household!)?.role):undefined;const table=venuePlay.table as GroupTable|undefined;actor.setVenueFrame(game,station.center,t,venuePlay.match,!!venuePlay.guest,table?groupTableHand(table,t,id):pool&&anchor?teamPoolHand(pool,t,id,anchor):gf?{x:groupBowlingSlot(group,id),y:.66,z:3.85,reach:gf.reach&&gf.turn.player===id}:undefined,(group??pool??table)?companyReaction((group??pool??table) as CompanyMatch,t,id):undefined);}
      // Local, visual-only awareness for spontaneous glances. Never steer
      // people toward a pet/partner or change server gameplay state.
      const center = actor.bodyPosition(this.chatBody);
      const partnerId = id === 'vlad' ? 'alina' : 'vlad';
      const partner = this.actors[partnerId];
      const partnerBody=partner.bodyPosition(this.chatPartnerBody);
      const floatSelf=this.poolMotions.get(id)?.mode==='poolFloat'?this.homeTasks.get(id)?.furniturePose:undefined;
      const floatPartner=this.poolMotions.get(partnerId)?.mode==='poolFloat'?this.homeTasks.get(partnerId)?.furniturePose:undefined;
      const partnerYaw = floatSelf&&floatPartner?THREE.MathUtils.euclideanModulo(Math.atan2(floatPartner.x-floatSelf.x,floatPartner.z-floatSelf.z)-actor.root.rotation.y+Math.PI,Math.PI*2)-Math.PI:partner.root.visible && !this.sleepingOffline.has(partnerId) &&
        Math.hypot(partnerBody.x-center.x,partnerBody.z-center.z)<2.6
        ? THREE.MathUtils.euclideanModulo(Math.atan2(partnerBody.x-center.x,partnerBody.z-center.z)-actor.root.rotation.y+Math.PI,Math.PI*2)-Math.PI : null;
      let petYaw: number | null = null;
      let petDistance = 2.5;
      for (const pet of Object.values(this.pets)) {
        if (!pet.root.visible) continue;
        const distance = Math.hypot(pet.root.position.x - center.x, pet.root.position.z - center.z);
        if (distance < petDistance) {
          petDistance = distance;
          petYaw = relativeLookYaw(actor.root, pet.root.position);
        }
      }
      actor.setIdleSurroundings(petYaw, partnerYaw);
      const chat=this.nearbyChat;
      const phase=chat?Math.floor((this.visualSeconds-chat.started)/3)%2:0;
      actor.setConversation(chat&&chat.until>this.visualSeconds&&partnerYaw!==null?partnerYaw:null,!!chat&&(phase===0?id===chat.from:id!==chat.from));
      if (!actor.isWalking()) resetResidentTraffic(this.collisionFlow[id]);
      if(this.place==='home'&&id==='vlad'){
        const occupied=(['vlad','alina'] as const).some(r=>this.actors[r].root.visible&&this.actors[r].isParkSwing());
        this.homeSwingAmplitude144=THREE.MathUtils.lerp(this.homeSwingAmplitude144,occupied?.15:0,1-Math.exp(-dt*1.8));
        this.homeSwingAngle144=Math.sin(this.visualSeconds*1.7)*this.homeSwingAmplitude144;
      }
      if((this.place==='park'||this.place==='resort'||this.place==='home')&&actor.isParkSwing())actor.parkSwing(this.place==='home'?this.homeSwingAngle144:Math.sin(this.visualSeconds*1.7)*.15);
      const outing=this.place==='park'&&this.household?guestOuting(this.household):undefined;if(outing?.badminton&&outing.role===id){const s=stationById('park','park-badminton')!,f=badmintonPlayer(id,Math.max(0,(this.neighborMinute-outing.badminton.startedAt)/GAME_MINUTES_PER_REAL_SECOND),outing.badminton.winner);actor.setBadmintonFrame(s.center.x+f.x,s.center.z+f.z,f.hit,f.height,f.aim);}
      if(this.place==='park'&&this.badmintonStarted!==null&&this.pairStages.get(id)?.action==='parkBadminton'&&this.pairStages.get(id)?.playing){
        const s=stationById('park','park-badminton')!,f=badmintonPlayer(id,this.visualSeconds-this.badmintonStarted,this.homeTasks.get(id)?.pair?.badmintonWinner);
        actor.setBadmintonFrame(s.center.x+f.x,s.center.z+f.z,f.hit,f.height,f.aim);
      }
      if(this.place==='home'&&this.tennisStarted!==null&&this.pairStages.get(id)?.playing){
        const h=this.homeTasks.get(id),model=h?.furnitureId!==undefined?this.furnishingModels.get(h.furnitureId):undefined;
        if(model&&h?.pair?.item==='pingPong'){
          const f=tennisPlayer(id,this.visualSeconds-this.tennisStarted,h.pair.tennisWinner);
          const end=h.route.path.at(-1)??h.route.from,base=model.worldToLocal(new THREE.Vector3(end.x,0,end.z));
          let p=model.localToWorld(new THREE.Vector3(base.x+f.x,0,base.z));
          if(!pointIsClear(p,this.currentObstacles(),floorFor('home')))p=new THREE.Vector3(end.x,0,end.z);
          const target=f.strike?model.localToWorld(new THREE.Vector3(f.strike.x,f.strike.y,f.strike.z)):undefined;
          actor.setTennisFrame(p.x,p.z,f.hit,target);
        }
      }
      if(this.place==='resort'&&isResortCraft(actor.audioMotion().activity)){const motion=actor.audioMotion(),kind=motion.activity as import('../shared/resort').ResortCraft,paired=isResortCraft(this.homeTasks.get(id)?.pair?.item);const other=id==='vlad'?'alina':'vlad',otherMotion=this.actors[other].audioMotion(),t=paired&&otherMotion.activity===kind?Math.min(motion.activityTime,otherMotion.activityTime):motion.activityTime;const f=resortCraftTimeline(t,kind,id,paired);actor.resortCraftStage(f.walking,f.pedalTime);actor.updateWaterAnchor(this.framePartPosition.set(f.actorX,kind==='resortCatamaran'&&!f.walking?actor.resortSeatOffset(f.actorY):f.actorY,f.actorZ),f.walking?(t<3?Math.PI:0):f.yaw,f.walking);}
      if(this.place==='resort'&&actor.audioMotion().activity==='spaSwim'){const f=resortSwimFrame(actor.audioMotion().activityTime,id,actor.root.position.x>6);actor.updateWaterAnchor(this.framePartPosition.set(f.x,f.y,f.z),f.yaw);}
      if(this.place==='lake'&&actor.audioMotion().activity==='lakeGather'){const f=groveFrame(id,actor.audioMotion().activityTime+dt);actor.updateWaterAnchor(this.framePartPosition.set(f.x,0,f.z),f.yaw,f.walking);}
      if(this.place==='lake'&&actor.audioMotion().activity==='spaSwim'){const f=lakeSwimFrame(actor.audioMotion().activityTime,id);actor.updateWaterAnchor(this.framePartPosition.set(f.x,f.y,f.z),f.yaw);}
      if(this.place==='spa'&&actor.audioMotion().activity==='spaSwim'&&this.remote?.root.userData.spaWaterUsers?.[id]==='spa-pool'){
        const s=stationById('spa','spa-pool')!,f=spaSwimFrame(actor.audioMotion().activityTime,id);
        actor.updateWaterAnchor(this.framePartPosition.set(s.center.x+f.x,f.y,s.center.z+f.z),f.yaw);
      }
      const pool=this.poolMotions.get(id),poolHome=this.homeTasks.get(id);
      if(this.place==='home'&&pool&&poolHome?.furniturePose){
        const p=poolHome.furniturePose;
        const model=poolHome.furnitureId!==undefined?this.furnishingModels.get(poolHome.furnitureId):undefined;
        const t=this.visualSeconds-pool.started;
        if(t<0){actor.update(dt,this.steering[id]);continue;}
        if(model&&t<POOL_ENTRY_SECONDS){
          const f=poolEntryFrame(t,id),n=poolEntryFrame(t+.04,id);
          const yaw=Math.atan2(n.x-f.x,n.z-f.z)+model.rotation.y;
          const anchor=model.localToWorld(this.framePartPosition.set(f.x,f.y,f.z));
          actor.updateWaterAnchor(anchor,yaw,true);
        }else{
          if(!pool.wet){pool.wet=true;actor.playDomesticActivity(pool.mode==='poolFloat'?'spaRecline':'spaSwim');}
          let yaw=p.yaw;
          const elapsed=Math.max(0,t-POOL_ENTRY_SECONDS-POOL_MOUNT_SECONDS);
          const anchor=this.framePartPosition.set(p.x,p.y+floatBob(this.visualSeconds,id),p.z);
          if(pool.mode==='poolSwim'&&model){const f=poolSwimFrame(elapsed,id);model.localToWorld(anchor.set(f.x,f.y,f.z));yaw=model.rotation.y+f.yaw;}
          if(model&&t<POOL_ENTRY_SECONDS+POOL_MOUNT_SECONDS){
            const entry=poolEntryFrame(POOL_ENTRY_SECONDS,id),start=model.localToWorld(this.frameShuttleDirection.set(entry.x,entry.y,entry.z));
            anchor.lerpVectors(start,anchor,THREE.MathUtils.smoothstep(t,POOL_ENTRY_SECONDS,POOL_ENTRY_SECONDS+POOL_MOUNT_SECONDS));
          }
          actor.updateWaterAnchor(anchor,yaw);
        }
      }
      const careTime=this.careElapsed.get(id);
      if(careTime!==undefined){const elapsed=careTime+coffeeDt;this.careElapsed.set(id,elapsed);actor.syncCareElapsed(Math.max(0,elapsed-dt));}
      const giftClock=this.pairStages.get(id)?.giftClock;if(giftClock){const elapsed=advanceActiveVisualClock(giftClock,now,this.paused);actor.syncGiftElapsed(Math.max(0,elapsed-dt));}
      const homeMotion=this.homeTasks.get(id);const timedRoute=homeMotion?.station==='workCoffee'||homeMotion?.pair?.motion==='gift'||!!homeMotion&&Object.hasOwn(BATH_FIXTURES,homeMotion.station)||this.bathingRole===id;
      const arrival=this.sanitaryArrivals.get(id);
      if(arrival?.activeAt!==undefined&&arrival.home===homeMotion&&now-arrival.activeAt>=750&&!this.paused){
        this.sanitaryArrivals.delete(id);actor.reconcileTimedArrival(arrival.goal,arrival.arrive);
      }
      // A long visible frame is not a suspended tab. Keep the short sanitary
      // animation progressing even when software rendering exceeds a second.
      const sanitaryActive=!!homeMotion&&Object.hasOwn(BATH_FIXTURES,homeMotion.station)&&!this.sanitaryArrivals.has(id);
      const sanitaryDt=sanitaryActive&&!this.paused&&Number.isFinite(elapsedMs)&&elapsedMs>=0?Math.max(dt,Math.min(elapsedMs/1000,.20)):dt;
      const sanitaryPhase=this.sanitaryPhase.get(id);
      if(sanitaryPhase){const elapsed=Math.max(0,(now-sanitaryPhase.last)/1000);sanitaryPhase.last=now;if(!this.paused)sanitaryPhase.elapsed+=elapsed;if(sanitaryActive&&!this.paused)actor.syncSanitaryElapsed(Math.max(0,sanitaryPhase.elapsed-sanitaryDt));}
      actor.syncHeldMotion(now,this.paused,sanitaryDt);
      if(this.place==='snow-valley'){
        this.animateSnowResident(id,actor,now);
        const ordinary=actor.root.userData.snowOrdinary as string|undefined;
        if(ordinary)this.setResidentLook(id,this.snowLook(id,ordinary));
      }
      if(this.place===SEA_PLACE){
        this.seaActivities.update(id,this.actors,now,this.paused,this.visualSeconds,
          (role,x,y,z,food)=>this.showMeal(role,x,y,z,food));
        const activeSea=this.seaActivities.action(id),ordinary=actor.root.userData.seaOrdinary as {look:string;choices?:readonly string[]}|undefined;
        if(ordinary){const water=this.seaLook(id);this.setResidentLook(id,water??ordinary.look,water?undefined:ordinary.choices);}
        const f=this.seaActivities.frames[id];
        actor.select(id===this.localRole&&(!f||['walk','sun','prone','turn','cream'].includes(f.frame.pose)));

        if(id===this.localRole&&f?.frame.underwater&&activeSea&&(activeSea==='seaDive'||activeSea==='seaDivePair')&&actor.root.userData.autoDive!==activeSea){
          actor.root.userData.autoDive=activeSea;
          this.focusSeaActivity();
        }
      }
      if(this.place==='coffeehouse'&&this.household){const visit=coffeehouseSeated(this.household,id),at=gameMinutes(this.household.clock),order=visit?.orders.find(o=>o.startedAt!==undefined&&o.until!==undefined&&at<o.until);if(visit&&actor.audioMotion().pose!=='sit'){const seat=coffeehouseResidentSeat(visit.table,id);actor.root.position.set(seat.approach.x,0,seat.approach.z);actor.setSpaSeat(seat.x,seat.z,COFFEEHOUSE_SEAT_TOP,seat.yaw);delete actor.root.userData.coffeehouseCourse;}if(actor.root.userData.coffeehouseCourse!==order?.id||order&&actor.audioMotion().activity!=='eat'){actor.finishRestDrink();actor.root.userData.coffeehouseCourse=order?.id;if(order&&visit){const item=coffeehouseItem(order.item)!;if(item.group==='dessert'){const seat=coffeehouseResidentSeat(visit.table,id),plate=coffeehousePlatePoint(visit.table,seat);actor.playPubTableMeal(new THREE.Vector3(plate.x,plate.y+.095,plate.z),coffeehouseDessertMotion(order.item));}else actor.playVenueHotDrink(item.color);}}if(order?.startedAt!==undefined&&coffeehouseItem(order.item)?.group!=='dessert')actor.setVenueDrinkElapsed((Math.max(at,Math.min(at+.99,this.neighborMinute))-order.startedAt)/GAME_MINUTES_PER_REAL_SECOND,COFFEEHOUSE_TABLE_TOP);}else if(actor.root.userData.coffeehouseCourse!==undefined){actor.finishRestDrink();delete actor.root.userData.coffeehouseCourse;}
      if(this.place==='pub'&&this.household){const visit=pubSeated(this.household,id),at=gameMinutes(this.household.clock),order=visit?.orders.find(o=>o.startedAt!==undefined&&o.until!==undefined&&at<o.until);if(visit&&actor.audioMotion().pose!=='sit'){const seat=pubResidentSeat(visit.table,id);actor.root.position.set(seat.approach.x,0,seat.approach.z);actor.setSpaSeat(seat.x,seat.z,PUB_SEAT_TOP,seat.yaw);delete actor.root.userData.pubCourse;}if(actor.root.userData.pubCourse!==order?.id||order&&actor.audioMotion().activity!=='eat'){actor.finishRestDrink();actor.root.userData.pubCourse=order?.id;if(order&&visit){const beer=pubBeer(order.item);if(beer||order.item==='water')actor.playPubDrink(beer?.color??0x9bc7d3,beer?.glass??'highball',beer?(beer.style==='Стаут'||beer.style==='Портер'?0xd4b68e:0xf6e6c6):undefined);else{const seat=pubResidentSeat(visit.table,id),table=PUB_TABLES[visit.table];actor.playPubTableMeal(new THREE.Vector3(seat.x,PUB_TABLE_TOP+.035,table.z+(seat.z<table.z?-1:1)*table.depth*.27),order.item==='burger'?'burgerCombo':['croutons','fries','onionRings','cheeseSticks','wings','snackBoard'].includes(order.item)?'toast':undefined);}}}if(order?.startedAt!==undefined&&(pubBeer(order.item)||order.item==='water'))actor.setVenueDrinkElapsed((Math.max(at,Math.min(at+.99,this.neighborMinute))-order.startedAt)/GAME_MINUTES_PER_REAL_SECOND,PUB_TABLE_TOP);}else if(actor.root.userData.pubCourse!==undefined){actor.finishRestDrink();delete actor.root.userData.pubCourse;}
      // Keep companion walking in sync with the real-time NPC trajectory on slow frames,
      // using the same bounded time catch-up as existing timed routes.
      const relaxSeat=homeMotion?.pair?.seat??homeMotion?.station;
      actor.setHomeRelaxation144(this.place==='home'&&(relaxSeat==='table'||relaxSeat==='gardenBench'||relaxSeat==='pergola'||relaxSeat==='yardTable'||relaxSeat==='sofa'||(!homeMotion&&actor.audioMotion().pose==='sit'&&(['table','gardenBench','pergola','yardTable','sofa'] as const).some(seat=>{const p=homeSeat(seat,id).approach;return Math.hypot(p.x-actor.root.position.x,p.z-actor.root.position.z)<.20;}))));
      actor.update(sanitaryDt,this.steering[id],actor.isCompanionWalking()?Math.max(companionDt,coffeeDt,sanitaryDt):timedRoute?Math.max(coffeeDt,sanitaryDt):dt);
      if(this.place==='home'){
        const plate=this.tableSettings144.plates.get(id),meal=this.meals.get(id);
        if(plate&&meal){const x=HOME_PLACEMENTS.table.x+(id==='vlad'?.40:-.40);plate.visible=!(meal.visible&&Math.abs(meal.position.x-x)<.13&&Math.abs(meal.position.z-HOME_PLACEMENTS.table.z)<.13);}
      }
      if(this.place==='home'&&id==='alina'&&this.homeTasks.get(id)?.beauty){const b=this.household?.guestVisits?.items.find(v=>v.beauty)?.beauty;const f=b&&this.neighbors.beautyWithResident(actor,b,this.neighborMinute);if(!f&&actor.audioMotion().activity==='salonWork')actor.setPose('idle');if(this.cameraQA)this.canvas.dataset.homeBeautyQA=JSON.stringify(f??null);}
      if(this.place==='home'&&this.homeTasks.get(id)?.greeting){const g=this.household?.guestVisits?.items.find(v=>v.greeting?.plan.role===id)?.greeting;if(g){const f=this.neighbors.greetWithResident(actor,g,this.neighborMinute);if(this.cameraQA)this.canvas.dataset.guestGreetingQA=JSON.stringify(f?{kind:g.plan.kind,weight:f.weight,hostGap:f.hostGap,guestGap:f.guestGap,leftHostGap:f.leftHostGap,leftGuestGap:f.leftGuestGap,palmGap:f.hostPalm.distanceTo(f.guestPalm)}:null);}}
      if(this.place===SEA_PLACE)this.seaActivities.pose(id,actor);
      if(this.place==='lake'){actor.poseLakeGather();const active=actor.audioMotion().activity==='lakeGather',f=groveFrame(id,actor.audioMotion().activityTime),grove=this.remote?.stations.get('lake-grove');if(grove){const cache=grove.userData.pickCache??=(Object.fromEntries((['vlad','alina'] as const).map(role=>[role,Array.from({length:8},(_,i)=>grove.getObjectByName('grove-pick-'+role+'-'+i))])));for(let i=0;i<8;i++){const m=cache[id][i];if(m)m.visible=!active||i>=f.found&&!(i===f.index&&f.cut);}}}
      this.recoverPairWalk(id,coffeeDt);
      // The ceramic plate stays while its food gets smaller with each bite.
      // Inventory is only consumed by the server after the timed task finishes.
      const elapsed = actor.eatingElapsed();
      const plate = this.meals.get(id)!;
      if (plate.visible && elapsed !== null) {
        const media=this.homeTasks.get(id);
        const foodSeconds=media?.foodMs===undefined?undefined:media.foodMs/1000;
        const started=this.mediaFoodStarted.get(id);
        const mealElapsed=started===undefined?elapsed:Math.max(0,this.visualSeconds-started);
        const scale = mealServingScale(mealElapsed,foodSeconds??(this.place==='park'?PICNIC_SECONDS:undefined));

        this.stableParts.get(plate,'Indoor serving')!.scale.setScalar(scale);
        this.stableParts.get(plate,'Grilled serving')!.scale.setScalar(scale);
      }
      if (this.bags[id].visible) {
        if(this.place==='home'&&this.household?.world.bags[id]===0&&inHomeGrounds(actor.root.position))
          this.bags[id].visible=false;
        else this.followBag(this.bags[id], actor);
      }
    }
    if (this.place === 'home') {
      this.cookingClock += dt;
      this.grillClock += dt;
      this.kitchenEffects.root.visible=this.kitchenCooking;
      if(this.kitchenCooking)this.kitchenEffects.update(this.cookingClock);
      this.yard.lid.rotation.x = THREE.MathUtils.damp(this.yard.lid.rotation.x, this.grillCooking ? -1.22 : 0, 9, dt);
      this.yard.contents.visible = this.grillCooking;
      this.yard.embers.visible=this.grillCooking;
      this.yard.smoke.visible=this.grillCooking;
      if(this.grillCooking){
        for(let i=0;i<this.yard.smoke.children.length;i++){
          const puff=this.yard.smoke.children[i] as THREE.Mesh;
          const phase=(this.grillClock*.30+i/this.yard.smoke.children.length)%1;
          puff.position.set(Math.sin(this.grillClock*.9+i)*.12,
            .94+phase*.62,Math.cos(i*2+this.grillClock*.43)*.07);
          puff.scale.setScalar(.09+.16*phase);
          (puff.material as THREE.MeshBasicMaterial).opacity=.17*(1-phase);
        }
        for(let i=0;i<this.yard.embers.children.length;i++){
          const glow=this.yard.embers.children[i] as THREE.Mesh;
          glow.scale.y=.035+.014*Math.sin(this.grillClock*4.2+i);
        }
        const motion=this.activeGrillRecipe==='grillChicken'?.04:
          this.activeGrillRecipe==='grillVegetables'?.06:.027;
        this.yard.contents.rotation.z=Math.sin(this.grillClock*2.3)*motion;
      } else this.yard.contents.rotation.z=0;
    }
    if(this.place==='home'&&this.extensions.gateLeaf){
      const gate=HOME_YARD.gate;
      const near=(p:Point)=>Math.hypot(p.x-gate.x,p.z-gate.z)<1.65;
      const courier=this.household?courierVisit(this.household.world,this.neighborMinute):null;
      const open=Object.values(this.actors).some(a=>a.root.visible&&near(a.root.position))||Boolean(courier?.place==='home'&&near(courier))||(this.cleaner.root.visible&&near(this.cleaner.root.position));
      this.extensions.gateLeaf.rotation.y=THREE.MathUtils.damp(this.extensions.gateLeaf.rotation.y,open?1.43:0,9,dt);
    }
    if (this.place === 'home' && this.entryLeaf) {
      const { x, z, width } = HOUSE_ENTRY;
      const nearEntrance = (object: THREE.Object3D) => object.visible &&
        Math.abs(object.position.x - x) < width / 2 + .25 && Math.abs(object.position.z - z) < 1.82;
      const open = nearEntrance(this.actors.vlad.root) || nearEntrance(this.actors.alina.root) ||
        nearEntrance(this.pets.verdell.root) || nearEntrance(this.pets.simba.root) || nearEntrance(this.cleaner.root);
      this.entryLeaf.position.x = THREE.MathUtils.damp(this.entryLeaf.position.x, x - (open ? width + .07 : 0), 14, dt);
    }
    for (const [role, prep] of this.preparations) {
      prep.remaining -= this.homeTasks.get(role)?.station==='workCoffee'?coffeeDt:dt;
      if (prep.remaining <= 0) { this.preparations.delete(role); prep.next(); }
    }
    this.updateMarketProps();this.updateImpulseCue();
    const walker = this.household?.world.dogWalker;
    const dog = this.pets.verdell;
    let pace = 0;
    if((this.place==='park'||this.place==='lake')&&walker&&dog.root.visible){
      const stamp=this.household?.world.parkDog?.toiletUntil??0;
      if(stamp&&stamp!==this.parkDogToiletStamp&&this.household&&stamp>clockMinutes(this.household.clock)){
        this.parkDogToiletStamp=stamp;this.lakeDogMode='';this.playParkDog('dogToilet',walker);
      }
      if(this.parkDogUntil&&this.visualSeconds>=this.parkDogUntil){dog.stop();dog.followRoute([],'wander');this.parkDogUntil=0;this.dogTrail=[];this.lastDogPoint=null;}
    }
    if(this.place==='lake'&&walker&&dog.root.visible&&this.household&&this.parkDogUntil<=this.visualSeconds){
      const state=this.household,roles=['vlad','alina'] as const;
      const sleeper=roles.find(r=>this.actors[r].root.visible&&this.actors[r].audioMotion().pose==='sleep');
      const camp=Object.values(state.world.lake??{}).find(v=>v.pitch&&v.tent&&sleeper&&Math.hypot(this.actors[sleeper].root.position.x-stationById('lake',v.pitch)!.center.x,this.actors[sleeper].root.position.z-stationById('lake',v.pitch)!.center.z)<4);
      const eater=roles.find(r=>this.actors[r].root.visible&&this.actors[r].audioMotion().activity==='eat');
      const mode=camp&&sleeper?'sleep:'+camp.pitch:eater?'beg:'+eater:'';
      if(mode!==this.lakeDogMode&&this.visualSeconds>=this.nextLakeDogRetry){
        const prior=this.lakeDogMode;
        this.nextLakeDogRetry=this.visualSeconds+1;
        if(this.lakeDogMode){dog.stop();this.dogTrail=[];this.lastDogPoint=null;}
        this.lakeDogMode=mode;
        if(camp?.tent&&camp.pitch&&sleeper){const station=stationById('lake',camp.pitch)!,p=lakeSleepAnchor(camp.tent,sleeper);
          const start=nearestClearPoint(dog.root.position,this.currentObstacles(),floorFor('lake'));
          const end=approachFor(station,sleeper);
          const route=start&&findRoute(start,end,this.currentObstacles(),floorFor('lake'));
          if(route){dog.followRoute([...route.map(q=>new THREE.Vector3(q.x,0,q.z)),new THREE.Vector3(station.center.x,0,end.z),new THREE.Vector3(station.center.x,0,station.center.z+p.z+.13)],'sleep',Math.PI/2,undefined,undefined,true,.07);}else this.lakeDogMode='';
        }else if(prior.startsWith('sleep:')){const station=stationById('lake',prior.slice(6));if(station){const end=approachFor(station,walker);dog.followRoute([new THREE.Vector3(station.center.x,0,end.z),new THREE.Vector3(end.x,0,end.z)],'wander');this.parkDogUntil=this.visualSeconds+5;this.lakeDogMode='';}}else if(eater){const actor=this.actors[eater],body=actor.bodyPosition(new THREE.Vector3());
          const goal=nearestClearPoint({x:body.x,z:body.z+.9},this.currentObstacles(),floorFor('lake'));
          const start=nearestClearPoint(dog.root.position,this.currentObstacles(),floorFor('lake'));
          const route=start&&goal&&findRoute(start,goal,this.currentObstacles(),floorFor('lake'));
          if(route&&goal)dog.followRoute(route.map(q=>new THREE.Vector3(q.x,0,q.z)),'beg',Math.atan2(body.x-goal.x,body.z-goal.z));else this.lakeDogMode='';
        }
      }
    }
    if(this.place==='park'&&this.agilityOwner&&this.agilityAction&&this.agilityWaiting&&dog.root.visible){
      const wait=this.agilityWaiting,role=this.agilityOwner;
      if(Math.hypot(dog.root.position.x-wait.entry.x,dog.root.position.z-wait.entry.z)<.045){
        if(this.agilityGatedRole===role&&this.agilityResidentArrived)this.homeArrived.add(role);
        if(Number.isFinite(wait.releaseAt)&&(this.agilityCueOwner===role||this.visualSeconds>=wait.releaseAt)){
          const action=this.agilityAction;this.agilityWaiting=undefined;
          dog.followRoute(agilityPath(action).slice(1).map(p=>new THREE.Vector3(p.x,0,p.z)),'wander');dog.setAgility(action);
        }
      }
    }
    dog.setDistrictWalkMotion(undefined,0,1);
    dog.setDistrictCollar(districtWalk?.attached&&walk&&dog.root.visible?walk.leash:undefined);
    if(districtWalk&&dog.root.visible){
      const p=districtWalk.dog.point;
      const moved=Math.hypot(dog.root.position.x-p.x,dog.root.position.z-p.z);
      dog.root.position.set(p.x,this.paused?dog.root.position.y:0,p.z);
      if(moved<.9){this.dogTravel+=moved;pace=petStepPace(moved,coffeeDt,1.92,.76);}
      const turn=Math.atan2(Math.sin(districtWalk.dog.yaw-dog.root.rotation.y),Math.cos(districtWalk.dog.yaw-dog.root.rotation.y));
      dog.root.rotation.y+=turn*(1-Math.exp(-dt*12));
      dog.setDistrictWalkMotion(districtWalk.phase,districtWalk.time,districtWalk.side,districtWalk.owner.point);
    }
    if (!walk && walker && dog.root.visible && (this.place === 'park'||this.place==='district'||this.place==='lake') && !((this.place==='park'||this.place==='lake')&&this.parkDogUntil>this.visualSeconds) && !(this.place==='lake'&&this.lakeDogMode)) {
      const actor = this.actors[walker].root;
      const { x, z } = actor.position;
      const previous = this.lastDogPoint;
      if (!previous || Math.hypot(x - previous.x, z - previous.z) >= .28) {
        this.lastDogPoint = { x, z };
        this.dogTrail.push(this.lastDogPoint);
        if (this.dogTrail.length > 32) this.dogTrail.shift();
      }
      if (this.dogTrail.length > 2 && this.dogTrail[0] &&
        Math.hypot(dog.root.position.x - this.dogTrail[0].x, dog.root.position.z - this.dogTrail[0].z) < .11) this.dogTrail.shift();
      const endpoint = this.household?.pets.verdell.parkPosition;
      const atEnd = endpoint && Math.hypot(x - this.household!.characters[walker].x,
        z - this.household!.characters[walker].z) < .08;
      const target = atEnd && this.dogTrail.length <= 2 ? endpoint : (this.dogTrail[0] ?? actor.position);
      const dx = target.x - dog.root.position.x, dz = target.z - dog.root.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance > .07) {
        const step = Math.min(1, dt * (this.dogTrail.length > 3 ? 10 : 5));
        const next = {x: dog.root.position.x + dx * step, z: dog.root.position.z + dz * step};
        if (pointIsClear(next, this.currentObstacles(), floorFor(this.place))) {
          const moved=Math.hypot(next.x-dog.root.position.x,next.z-dog.root.position.z);
          const yaw=Math.atan2(dx,dz);
          const turn=Math.atan2(Math.sin(yaw-dog.root.rotation.y),Math.cos(yaw-dog.root.rotation.y));
          dog.root.rotation.y+=turn*(1-Math.exp(-dt*13));
          dog.root.position.set(next.x, 0, next.z);
          this.dogTravel += moved;
          pace=petStepPace(moved,dt,1.8,1);
        }
      }
    }
    if(!this.paused&&walker&&dog.root.visible&&(this.place==='park'||this.place==='lake')&&
      !this.lakeDogMode&&!this.agilityAction&&this.parkDogUntil<=this.visualSeconds&&pace<.04&&this.visualSeconds>=this.nextOutdoorDogCue){
      this.nextOutdoorDogCue=this.visualSeconds+1.5;
      const owner=this.actors[walker],m=dog.audioMotion();
      const cue=outdoorDogCue(this.place,this.visualSeconds,owner.isWalking(),
        Math.hypot(owner.root.position.x-dog.root.position.x,owner.root.position.z-dog.root.position.z),m.walking||!!m.reaction,dog.root.position,this.currentObstacles(),floorFor(this.place));
      if(cue&&dog.seaIdle(cue))this.nextOutdoorDogCue=this.visualSeconds+11;
    }
    const vet=this.household?.world.vetVisit;
    if(vet&&this.place==='work-clinic'&&!this.vetTable&&this.remote?.root.userData.healthActions?.[vet.owner]?.station!=='service'){
      const pet=this.pets[vet.pet],c=this.actors[vet.owner].root.position,p=pet.root.position;
      const target={x:c.x+.55,z:c.z-.22};const distance=Math.hypot(target.x-p.x,target.z-p.z);
      if(distance>.18){const step=Math.min(1,dt*2.5),next={x:p.x+(target.x-p.x)*step,z:p.z+(target.z-p.z)*step};if(pointIsClear(next,this.currentObstacles(),floorFor(this.place))){pet.root.rotation.y=Math.atan2(target.x-p.x,target.z-p.z);pet.root.position.set(next.x,0,next.z);}}
    }
    if(this.place==='snow-valley'&&dog.root.visible){
      const owner=(['vlad','alina'] as const).find(role=>this.snowSessions.get(role)?.started&&this.snowSessions.get(role)?.action==='snowDogWalk');
      const frame=owner&&this.snowSportFrames[owner];
      if(owner&&frame){
        const f=snowDogWalkFrame(owner,frame.elapsed),p=dog.root.position;
        const moved=Math.hypot(f.dogX-p.x,f.dogZ-p.z);
        dog.root.rotation.y=f.yaw;p.set(f.dogX,0,f.dogZ);
        this.dogTravel+=moved;pace=petStepPace(moved,dt,1.8,1);
      }
    }
    const seaDogWalk=this.place===SEA_PLACE&&dog.root.visible&&Object.values(this.seaActivities.frames).find(f=>f.action==='seaDogWalk');
    let seaDogFollowing=false;
    if(seaDogWalk){
      const {x,z,yaw}=seaDogWalk.frame,p=dog.root.position;
      const distance=Math.hypot(x-.58-p.x,z+.42-p.z);
      const target={x:x-.58,z:z+.42};
      if(distance<2.1&&segmentIsClear(p,target,this.currentObstacles(),floorFor(SEA_PLACE))){
        if(this.seaPetModes.verdell!=='follow'){
          this.seaPetModes.verdell='follow';
          dog.stop();
        }
        const step=Math.min(1,dt*4.3/Math.max(.001,distance));
        dog.root.rotation.y=yaw;p.set(p.x+(x-.58-p.x)*step,0,p.z+(z+.42-p.z)*step);
        const moved=distance*step;
        this.dogTravel+=moved;pace=petStepPace(moved,dt,1.8,1);
        seaDogFollowing=true;
      }
    }
    if (this.household) {
      for (const id of PET_IDS) {
        const pet = this.household.pets[id];
        let owner:{x:number;z:number}|undefined,ownerGap=2.8;
        const assigned=pet.routine&&(pet.routine.kind==='beg'||pet.routine.kind==='event'&&(pet.routine.event==='welcome'||pet.routine.event==='blink'||pet.routine.event==='watchCook'||pet.routine.event==='invitePlay'))
          ?pet.routine.target===0?'vlad':'alina':undefined;
        if(this.place==='home'||this.place==='snow-valley')for(const role of ['vlad','alina'] as const){
          if(assigned&&assigned!==role)continue;
          const resident=this.actors[role],point=resident.root.position;
          if(!resident.root.visible||this.sleepingOffline.has(role)||this.household.world.places[role]!==this.place||
            this.household.activeShifts[role]||this.household.characters[role].pose==='sleep')continue;
          const gap=Math.hypot(point.x-this.pets[id].root.position.x,point.z-this.pets[id].root.position.z);
          if(gap<ownerGap){owner=point;ownerGap=gap;}
        }
        if(this.place==='home'&&pet.routine?.guestInterest){const guest=petGuestTarget(this.household,pet.routine.guestInterest,gameMinutes(this.household.clock));owner=guest&&Math.hypot(guest.x-this.pets[id].root.position.x,guest.z-this.pets[id].root.position.z)<3.0?guest:undefined;}
        // Keep seated diners eligible, but do not greet somebody behind a wall.
        const nearby=!!owner&&(!!assigned||!!pet.routine?.guestInterest||segmentIsClear(this.pets[id].root.position,owner,this.place==='snow-valley'?this.currentObstacles():this.petGeometry.obstacles,this.place==='snow-valley'?floorFor('snow-valley'):this.petGeometry.floor));
        this.pets[id].lookAtOwner(nearby?owner:undefined);
        this.pets[id].setAmbient({
          satiety: pet.satiety, energy: pet.energy, happiness: pet.happiness,
          bond: pet.bond, bowl: this.household.petBowls[id], personNearby: nearby,
        });
      }
    }
    const cat = this.pets.simba;
    for(const id of PET_IDS)this.pets[id].setGroomingHeld(this.place==='grooming'&&this.household?.world.groomVisit?.pet===id&&!!this.remote?.root.userData.groomAction||this.place==='work-clinic'&&this.vetTable?.pet===id&&['lifting','exam','lowering'].includes(this.vetTable.phase));
    const petTraffic = this.place === 'home' && (dog.root.visible || cat.root.visible);
    if(districtWalk){
      if(dog.root.visible&&!this.paused)dog.update(dt,this.dogTravel,pace);
      if(cat.root.visible)cat.update(dt,0,0,{...this.petGeometry,blockers:[dog.root.position]});
    }else if (petTraffic) {
      const people = (['vlad', 'alina'] as const).filter(role =>
        this.actors[role].root.visible && !this.sleepingOffline.has(role) &&
        this.household?.characters[role].pose !== 'sleep').map(role => {
        const body = this.actors[role].bodyPosition(this.otherBody);
        return { x: body.x, z: body.z };
      });
      const geometry = this.petGeometry;
      // A doorway is a shared passage, not a resting location. Give a walking
      // resident priority by routing free ground pets to a real clear refuge.
      if(!this.paused&&this.visualSeconds>=this.nextDoorwayYield){
        this.nextDoorwayYield=this.visualSeconds+.45;
        const walkers=(['vlad','alina'] as const).map(r=>this.actors[r]).filter(a=>a.root.visible&&a.isWalking()&&inEntryZone(a.root.position,2.4));
        if(walkers.length)for(const id of PET_IDS){
          const pet=this.pets[id],other=this.pets[id==='simba'?'verdell':'simba'];
          if(!pet.root.visible||!inEntryZone(pet.root.position,1.1)||!pet.canYieldDoorway()||pet.doorwayYielding())continue;
          const blockers=[...people,...(other.root.visible?[other.root.position]:[])];
          const path=doorwayRefuge(pet.root.position,blockers,geometry.obstacles,geometry.floor);
          if(path)pet.yieldDoorway(path);
        }
      }
      // Keep Simba soft avoidance while the dog stays pass-through and its
      // companion is walking, at the groomer or visiting the vet.
      if(!dog.root.visible||!cat.root.visible){
        dog.watchCompanion(cat.root.position,false);cat.watchCompanion(dog.root.position,false);
        if(dog.root.visible)dog.update(dt,this.dogTravel,pace,{...geometry,blockers:[]});
        if(cat.root.visible)cat.update(dt,0,0,{...geometry,blockers:people});
      }else{
      // A rare mutual acknowledgment, only if both are free and have a
      // clear line between them. Never invent social navigation or rewards.
      const petGap=Math.hypot(cat.root.position.x-dog.root.position.x,cat.root.position.z-dog.root.position.z);
      const near=petGap>=.85&&petGap<=1.55;
      const clear=petGap<=2&&segmentIsClear(dog.root.position,cat.root.position,geometry.obstacles,geometry.floor);
      dog.watchCompanion(cat.root.position,clear);cat.watchCompanion(dog.root.position,clear);
      if(near&&clear&&dog.canGreetCompanion()&&cat.canGreetCompanion()){
        dog.greetCompanion(cat.root.position);cat.greetCompanion(dog.root.position);
      }
      // Both pets use the visible coordinates of each other; Simba also avoids
      // nearby residents, rather than waiting for the next server snapshot.
      dog.update(dt, this.dogTravel, pace, {
        ...geometry, blockers: [cat.root.position], otherPet: cat.root.position,
      });
      cat.update(dt, 0, 0, {
        ...geometry, blockers: [dog.root.position, ...people], otherPet: dog.root.position,
      });
      let dogPosition: Point = { x: dog.root.position.x, z: dog.root.position.z };
      let catPosition: Point = { x: cat.root.position.x, z: cat.root.position.z };
      // Pets separate from one another only. We intentionally do NOT move
      // an idle pet when a human comes near: both pets are pass-through and
      // pet-to-pet clearance remains. This prevents shoving animals
      // across the yard, away from bowls, or out of an intended routine.
      [dogPosition, catPosition] = separatePetBodies(
        dogPosition, catPosition, geometry.obstacles, geometry.floor);
      dog.root.position.set(dogPosition.x, 0, dogPosition.z);
      cat.root.position.set(catPosition.x, 0, catPosition.z);
      }
    } else {
      if (dog.root.visible) dog.update(dt, this.dogTravel, pace);
      if (cat.root.visible) cat.update(dt);
    }
    if(districtWalk&&walk&&dog.root.visible){
      const f=districtWalk;
      const actor=this.actors[walk.owner];
      if(!this.paused)dog.groundDistrictPaws();
      const motion=dog.districtWalkEffect();
      const collar=dog.districtCollar(this.districtDogCollar);
      const palm=actor.districtLeashPalm(this.districtDogPalm,collar,f.phase,f.progress);
      const holder=f.phase!=='approach';
      this.districtLeash??=new DistrictLeash();
      const spray=motion&&motion.sprayTime>=0&&motion.sprayTime<.23
        ?{age:motion.sprayTime,yaw:f.dog.yaw,side:motion.strikeSide,point:dog.districtPawContact(this.districtDogSprayPoint,motion.strikeSide)}
        :undefined;
      this.districtLeash.update(this.scene,walk.leash,palm,collar,f.attached,holder,f.dog.yaw,spray);
      if(this.cameraQA)this.canvas.dataset.districtDogQA=JSON.stringify({
        phase:f.phase,time:f.time,route:walk.route,owner:walk.owner,attached:f.attached,elapsed:this.districtDogElapsed(walk),
        person:actor.root.position.toArray(),pet:dog.root.position.toArray(),palm:palm.toArray(),collar:collar.toArray(),
        paws:dog.districtPawHeights(),spray:!!spray
      });
    }else{
      if(this.districtLeash?.root.parent)this.districtLeash.root.removeFromParent();
      if(this.cameraQA)delete this.canvas.dataset.districtDogQA;
    }
    this.updateVetTable(dt);
    if(this.place==='grooming'&&this.household?.world.groomVisit){const id=this.household.world.groomVisit.pet,pet=this.pets[id],a=this.remote?.root.userData.groomAction as {action:GroomAction;started:number;clock:ActiveVisualClock;elapsed:number}|undefined;if(a){a.elapsed=advanceActiveVisualClock(a.clock,now,this.paused);const stage=groomingStage(a.action,a.elapsed),p=groomAnchor(stage);pet.root.position.set(p.x,p.y+(stage==='wash'?.022:.018),p.z);pet.root.rotation.y=Math.PI/2;pet.root.updateWorldMatrix(true,true);if(this.remote)this.remote.root.userData.groomTarget=stage==='paws'?pet.groomingPaw(new THREE.Vector3()):pet.coatContact(new THREE.Vector3(),Math.sin(a.elapsed*2.5));}else if(pet.root.position.y>.1){pet.stop();pet.syncGround(.8,.3);}}
    if(this.place==='snow-valley'&&this.household?.world.snowValley){
      const visit=this.household.world.snowValley;
      const dogOwner=(['vlad','alina'] as const).find(role=>{
        const session=this.snowSessions.get(role);
        return !!session?.arrived&&snowNeedsDog(session.action);
      });
      for(const id of visit.pets??[]){
        const care=visit.petCare?.[id],pet=this.pets[id],anchor=SNOW_PETS[id];
        const owner=id==='verdell'?dogOwner:undefined;
        const session=owner?this.snowSessions.get(owner):undefined;
        const interaction=session?.action;
        if(interaction==='snowDogWalk'&&session?.started)continue;
        // Local idle clock keeps pets exploring even between household snapshots.
        // Longer routes finish before the next leisure destination is chosen.
        const slot=Math.floor(this.neighborMinute/6.5+(id==='simba'?2:0))%(SNOW_PET_IDLE[id].length+1);
        const idleNap=slot===SNOW_PET_IDLE[id].length;
        const mode=interaction??care?.kind??'home:'+slot;
        const goal=this.snowPetGoals[id],motion=pet.audioMotion();
        if(!interaction&&!care&&keepPetLeisure(this.snowPetModes[id],mode,motion.walking,motion.settled,!!motion.reaction,'home:'))continue;
        if(mode===this.snowPetModes[id]||mode+':contact'===this.snowPetModes[id]){
          if(owner&&goal&&mode===this.snowPetModes[id]&&pet.trainingArrivalReady(goal)){
            this.homeArrived.add(owner);
            this.beginSnowSession(owner);
            if(session?.started&&interaction!=='snowDogWalk'){
              this.snowPetModes[id]=mode+':contact';
              pet.react(interaction==='snowPetTreat'?'treat':interaction==='snowDogSnow'?'play':'pet',owner);
            }
          }
          if(owner&&session?.started&&interaction==='snowDogSnow'&&mode+':contact'===this.snowPetModes[id]&&!pet.audioMotion().reaction)
            pet.react('play',owner);
          if(!interaction&&!care&&!idleNap&&goal&&!motion.walking&&motion.settled>.35&&this.snowPetCue[id]!==mode&&Math.hypot(pet.root.position.x-goal.x,pet.root.position.z-goal.z)<.22){
            if(pet.seaIdle(SNOW_PET_GESTURES[id][slot]))this.snowPetCue[id]=mode;
          }
          if(goal&&mode===this.snowPetModes[id]&&!pet.audioMotion().walking&&!pet.audioMotion().reaction&&Math.hypot(pet.root.position.x-goal.x,pet.root.position.z-goal.z)>.22){
            delete this.snowPetModes[id]; // Replan a lost route on the bounded retry clock.
          }else continue;
        }
        if(!interaction&&!care&&this.snowPetModes[id]?.startsWith('home:')&&pet.audioMotion().walking)continue;
        // A failed path is retried at most once per second, never every frame.
        if(this.visualSeconds<(this.snowPetRetry[id]??0))continue;
        this.snowPetRetry[id]=this.visualSeconds+1;
        pet.stop();
        delete this.snowPetGoals[id];
        const blocks=this.currentObstacles(),floor=floorFor('snow-valley');
        const origin=nearestClearPoint(pet.root.position,blocks,floor);
        if(!origin)continue;
        {
          const target=owner?this.snowDogContactPoint(owner):mode==='eat'?anchor.feed:mode==='toilet'?anchor.toilet:mode==='sleep'||!interaction&&!care&&idleNap?anchor.bed:SNOW_PET_IDLE[id][slot];
          const goal=nearestClearPoint(target,blocks,floor);
          const path=goal&&findRoute(origin,goal,blocks,floor);
          if(goal&&path){
            // A resolved start can differ from a pet's spawn inside furniture.
            // Reconcile only the minimal initial clearance correction.
            if(!pointIsClear(pet.root.position,blocks,floor))pet.syncGround(origin.x,origin.z);
            this.snowPetModes[id]=mode;this.snowPetGoals[id]=goal;
            pet.followRoute(path.map(p=>new THREE.Vector3(p.x,0,p.z)),
              owner?'wander':care?.kind??(idleNap?'sleep':'wander'),mode==='eat'?Math.PI:owner?Math.atan2(.60,.37):undefined,undefined,undefined,mode==='sleep'||!interaction&&!care&&idleNap,mode==='sleep'||!interaction&&!care&&idleNap?.195:undefined);
          }
        }
      }
    }
    if(this.place===SEA_PLACE&&this.household?.world.seaVisit){
      const visit=this.household.world.seaVisit, minute=clockMinutes(this.household.clock);
      const slot=Math.floor(minute/18);
      const dogOwner=(['vlad','alina'] as const).find(id=>this.seaActivities.frames[id]?.action==='seaDogWalk');
      for(const id of visit.pets??[]){
        const pet=this.pets[id], anchors=SEA_PETS[id], care=visit.petCare?.[id],stop=seaPetStop(id,minute);
        const walking=id==='verdell'&&dogOwner;
        if(walking&&seaDogFollowing)continue;
        const mode=walking?'walk':care?.kind??'rest:'+slot;
        const look=walking?this.seaActivities.frames[walking]?.frame:undefined;
        const target=look?{x:look.x-.58,z:look.z+.42}:care?.kind==='toilet'?anchors.toilet:care?.kind==='eat'?anchors.feed:care?.kind==='sleep'?anchors.bed:stop;
        const motion=pet.audioMotion(),old=this.seaPetGoals[id];
        const same=this.seaPetModes[id]===mode;
        if(!care&&!walking&&keepPetLeisure(this.seaPetModes[id],mode,motion.walking,motion.settled,!!motion.reaction,'rest:'))continue;
        if(same&&old&&(!walking||Math.hypot(old.x-target.x,old.z-target.z)<1.6)){
          if(motion.walking)continue;
          if(Math.hypot(pet.root.position.x-old.x,pet.root.position.z-old.z)<.55){
            if(!care&&!walking&&stop.gesture&&this.seaPetCue[id]!==mode&&motion.settled>.35&&pet.seaIdle(stop.gesture))this.seaPetCue[id]=mode;
            if(!walking)continue;
          }
        }
        // Retry failed routes at most once per second; never teleport a pet into water.
        if(this.visualSeconds<(this.seaPetRetry[id]??0))continue;
        this.seaPetRetry[id]=this.visualSeconds+1;
        const blocks=this.currentObstacles(),floor=floorFor(SEA_PLACE);
        const a=nearestClearPoint(pet.root.position,blocks,floor),b=nearestClearPoint(target,blocks,floor);
        const route=a&&b&&findRoute(a,b,blocks,floor);
        if(!a||!b||!route)continue;
        if(!pointIsClear(pet.root.position,blocks,floor))pet.syncGround(a.x,a.z);
        const kind=walking?'wander':care?.kind??stop.kind,bed=kind==='sleep'&&(!!care||!!stop.bed);
        pet.stop();this.seaPetModes[id]=mode;this.seaPetGoals[id]=b;
        const groundRest=!care&&!walking&&stop.groundRest;
        pet.followRoute(route.map(p=>new THREE.Vector3(p.x,0,p.z)),groundRest?'event':kind,kind==='eat'?Math.PI:undefined,undefined,undefined,bed,bed?.25:undefined,undefined,slot,undefined,undefined,groundRest?'quietRest':undefined);
      }
    }
    if(this.place==='resort'&&this.household?.world.resort?.pets?.length){
      for(const id of this.household.world.resort.pets){
        const pet=this.pets[id],manual=this.remote?.root.userData.resortPetAction,care=this.household.world.resort.petCare?.[id];
        const kind=manual==='resortPetFeed'?'eat':manual==='resortPetRest'?'sleep':manual==='resortPetToilet'?'toilet':care?.kind;
        const stops=RESORT_PET_LEISURE[id],slot=(Math.floor(clockMinutes(this.household.clock)/22)+(id==='simba'?1:0))%stops.length;
        const stop=stops[slot],mode=kind??'wander:'+slot,motion=pet.audioMotion(),old=this.resortPetGoals[id];
        if(!kind&&keepPetLeisure(this.resortPetModes[id],mode,motion.walking,motion.settled,!!motion.reaction,'wander:'))continue;
        if(this.resortPetModes[id]===mode&&old){
          if(motion.walking||motion.reaction)continue;
          if(Math.hypot(pet.root.position.x-old.x,pet.root.position.z-old.z)<.25){
            if(!kind&&stop.gesture&&motion.settled>.35&&this.resortPetCue[id]!==mode&&pet.seaIdle(stop.gesture))this.resortPetCue[id]=mode;
            continue;
          }
        }
        if(this.visualSeconds<(this.resortPetRetry[id]??0))continue;
        this.resortPetRetry[id]=this.visualSeconds+1;
        const anchors=RESORT_PET_ANCHORS[id],target=kind==='eat'?anchors.feed:kind==='sleep'?anchors.bed:kind==='toilet'?anchors.toilet:stop.point;
        const blocks=this.currentObstacles().filter(b=>!(b.minX< -13&&b.maxX> -13&&b.minZ< -5&&b.maxZ> -5)),floor=floorFor('resort');
        const origin=nearestClearPoint(pet.root.position,blocks,floor),goal=nearestClearPoint(target,blocks,floor),path=origin&&goal&&findRoute(origin,goal,blocks,floor);
        if(!origin||!goal||!path)continue;
        if(!pointIsClear(pet.root.position,blocks,floor))pet.syncGround(origin.x,origin.z);
        pet.stop();this.resortPetModes[id]=mode;this.resortPetGoals[id]=goal;delete this.resortPetCue[id];
        const groundRest=!kind&&stop.groundRest;
        pet.followRoute(path.map(p=>new THREE.Vector3(p.x,0,p.z)),groundRest?'event':kind??'wander',kind==='eat'?Math.PI:undefined,undefined,undefined,kind==='sleep',kind==='sleep'?.275:undefined,undefined,slot,undefined,undefined,groundRest?'quietRest':undefined);
      }
    }

    if(this.cameraQA&&this.agilityAction&&!this.agilityWaiting&&this.agilityQAExit!==this.agilityAction){const end=agilityPath(this.agilityAction).at(-1)!;if(Math.hypot(dog.root.position.x-end.x,dog.root.position.z-end.z)<.10)this.agilityQAExit=this.agilityAction;}
    const manualCat=this.place==='home'?this.household?.pets.simba.routine?.manualToy:undefined;
    for(const role of ['vlad','alina'] as const){const actor=this.actors[role];if(manualCat?.owner===role&&actor.root.visible){const p=this.framePartPosition,kind=cat.manualToyContact(p);if(kind){actor.manualCatToy(kind,p,segmentIsClear(actor.root.position,p,this.petGeometry.obstacles,this.petGeometry.floor));continue;}}actor.manualCatToy();}
    if (this.place === 'home') for (const [id, door] of this.extensions.doors) {
      const open = this.openDoors.get('vlad') === id || this.openDoors.get('alina') === id;
      door.rotation.y = THREE.MathUtils.damp(door.rotation.y, open ? -1.53 : 0, 11, dt);
    }
    if(this.careReframe){const role=this.careReframe,actor=this.actors[role],motion=actor.audioMotion();if(this.inspected!==role||!this.homeTasks.has(role)||!['vanity','bath'].includes(motion.activity??''))this.careReframe=null;else if(motion.activityTime>=1.15){this.careReframe=null;this.showcase(role);}}
    if(this.heldReframe){
      const role=this.heldReframe,actor=this.actors[role];
      if(this.inspected!==role||!actor.hasHeldMotion()||this.manualCameraHeight)this.heldReframe=null;
      else if(actor.heldInspectionReady()){this.heldReframe=null;this.showcase(role);}
    }
    if(!this.paused&&!this.manualPetInspection&&!this.manualCameraHeight&&this.remote&&this.petInspectionArrival&&this.inspected===this.petInspectionArrival.id&&!this.cameraMove){
      const a=this.petInspectionArrival,pet=this.pets[a.id],m=pet.audioMotion();
      if(m.walking)a.walking=true;
      else if(m.settled>=1.15&&(a.walking||a.routine!==m.routine||Math.hypot(pet.root.position.x-a.x,pet.root.position.z-a.z)>.65))this.showcase(a.id);
    }
    if (this.followSubject) {
      this.followSubject.getWorldPosition(this.followDelta);
      this.followDelta.sub(this.followPoint).multiplyScalar(1 - Math.exp(-dt * 10));
      this.followPoint.add(this.followDelta);
      this.controls.target.add(this.followDelta);
      this.camera.position.add(this.followDelta);
      if (this.cameraMove) {
        this.cameraMove.target.add(this.followDelta);
        this.cameraMove.position.add(this.followDelta);
      }
    }
    if(this.seaFocus){
      const f=this.seaActivities.frames[this.seaFocus];
      if(!this.seaActivities.has(this.seaFocus))this.setActivityFocus(false);
      else if(f){
        const {x,y,z,underwater,prop}=f.frame;
        const swimming=['breast','crawl','float','splash'].includes(f.frame.pose);
        const target=this.pairCameraTarget.set(prop?.carried?x:prop?.x??x,underwater?y+.23:Math.max(-.02,y)+(swimming?.24:.70),prop?.carried?z:prop?.z??z);
        const companion=this.seaActivities.frames[this.seaFocus==='vlad'?'alina':'vlad'];
        let span=0;
        if(f.paired&&companion?.paired&&companion.action===f.action){
          span=Math.hypot(companion.frame.x-x,companion.frame.z-z);
          if(span<12&&(!prop||f.frame.yachtPhase==='swim')){
            target.x=(x+companion.frame.x)*.5;target.z=(z+companion.frame.z)*.5;
          }
        }
        const mode=seaAction(f.action).mode;
        const yachtSwim=prop?.kind==='yacht'&&f.frame.yachtPhase==='swim';
        if(yachtSwim&&prop){const partner=f.paired&&companion?.frame.yachtPhase==='swim'?companion.frame:undefined;target.x=((partner?(x+partner.x)*.5:x)+prop.x)*.5;target.z=((partner?(z+partner.z)*.5:z)+prop.z)*.5;target.y=.35;}
        // Look across the vehicle rather than down a fixed world-space axis.
        // In portrait, horizontal FOV is much narrower than vertical FOV.
        if(underwater){
          target.x+=Math.sin(f.frame.yaw)*.65;target.z+=Math.cos(f.frame.yaw)*.65;target.y=y+.15;
          this.followDelta.set(5.5,.85,3.8).applyAxisAngle(THREE.Object3D.DEFAULT_UP,f.frame.yaw);
        }
        else if(mode==='volley'){target.set(SEA_SITES.volley.x,.85,SEA_SITES.volley.z);this.followDelta.set(5.2,8.4,13.4);span=0;}
        else if(mode==='sand'){target.set(SEA_SITES.sand.x,.55,SEA_SITES.sand.z);this.followDelta.set(.20,3.55,-6.65);span=0;}
        else if(mode==='shell'){this.followDelta.set(.8,2.7,-5.2);}
        else if(mode==='jump')this.followDelta.set(-5.4,3.4,-5.7);
        else if(yachtSwim)this.followDelta.set(13.5,7.2,-4.2);
        else if(prop?.kind==='yacht')this.followDelta.set(8.7,6.1,10.1);
        else if(prop?.kind==='ski')this.followDelta.set(5.3,3.1,4.2);
        else if(swimming)this.followDelta.set(3.85,3.35,6.65);
        else this.followDelta.set(4.15,3.85,5.25);
        if(prop&&!prop.carried)this.followDelta.applyAxisAngle(THREE.Object3D.DEFAULT_UP,prop.yaw);
        const widthFactor=Math.max(1,Math.min(1.7,.58/Math.max(.25,this.camera.aspect)));
        const frameScale=widthFactor*Math.max(1,Math.min(1.6,span/3.5))*(underwater&&f.paired?1.36:1);
        this.followDelta.x*=frameScale;this.followDelta.z*=frameScale;
        const eye=this.pairCameraEye.copy(target).add(this.followDelta);
        if(underwater)eye.y=Math.min(-.50,eye.y);
        const fraction=1-Math.exp(-Math.min(coffeeDt,.30)*9);
        this.controls.target.lerp(target,fraction);this.camera.position.lerp(eye,fraction);
        if(underwater)this.camera.position.y=Math.min(-.50,this.camera.position.y);
        this.cameraMove=null;
      }
    }
    if(this.snowFocusRole){
      if(this.place!=='snow-valley'||!this.snowSessions.has(this.snowFocusRole)){
        this.snowFocusRole=null;this.cameraMove=null;this.setActivityFocus(false);
      }else{
        this.updateSnowMovingFrame(this.snowFocusRole);
        const fraction=1-Math.exp(-dt*5.5);
        this.controls.target.lerp(this.pairCameraTarget,fraction);
        this.camera.position.lerp(this.pairCameraEye,fraction);this.cameraMove=null;
      }
    }
    if(this.followingPair){
      // Actors may move several metres between the opt-in tap and reaching
      // their station. Follow their midpoint rather than a frozen click position.
      if((this.place!=='home'&&this.place!=='snow-valley')||this.place==='snow-valley'&&!this.snowSessions.get(this.localRole)||!this.actors.vlad.root.visible||!this.actors.alina.root.visible){
        this.followingPair=false;this.setActivityFocus(false);
      }else{
        this.updatePairFrame();
        const poolHome=this.homeTasks.get(this.localRole),poolModel=poolHome?.furnitureId!==undefined?this.furnishingModels.get(poolHome.furnitureId):undefined;
        if(poolModel&&this.stableParts.get(poolModel,'Oasis water surface')){
          // Frame the entire pool, not the two invisible floor approach roots.
          this.pairCameraTarget.copy(poolModel.position);this.pairCameraTarget.y=.72;
          this.pairCameraEye.set(.24,1.10,1).normalize().applyAxisAngle(THREE.Object3D.DEFAULT_UP,poolModel.rotation.y)
            .multiplyScalar(this.compactPortrait.matches?20:14).add(this.pairCameraTarget);
        }
        if(poolHome?.station==='yardTable'||poolHome?.pair?.seat==='yardTable'){
          this.pairCameraTarget.set(HOME_PLACEMENTS.yardTable.x-.48,.95,HOME_PLACEMENTS.yardTable.z+.18);
          this.pairCameraEye.set(.95,.83,-.85).normalize().multiplyScalar(this.compactPortrait.matches?12.4:10.4).add(this.pairCameraTarget);
        }
        const fraction=1-Math.exp(-dt*5.5);
        if(this.manualCameraHeight){
          this.followDelta.copy(this.manualPairAnchor);
          this.manualPairAnchor.lerp(this.pairCameraTarget,fraction);
          this.followDelta.subVectors(this.manualPairAnchor,this.followDelta);
          this.controls.target.add(this.followDelta);
          this.camera.position.add(this.followDelta);
        }else{
          this.controls.target.lerp(this.pairCameraTarget,fraction);
          this.camera.position.lerp(this.pairCameraEye,fraction);
        }
        this.cameraMove=null;
      }
    }
    if (this.cameraMove) {
      const fraction = 1 - Math.exp(-dt * 5.5);
      this.controls.target.lerp(this.cameraMove.target, fraction);
      this.camera.position.lerp(this.cameraMove.position, fraction);
      if (this.camera.position.distanceTo(this.cameraMove.position) < 0.025 &&
          this.controls.target.distanceTo(this.cameraMove.target) < 0.025) {
        this.cameraMove = null;
        if (this.inspected) this.controls.maxDistance = 12;
      }
    }
    this.updatePanFeel();
    this.controls.update();
    if(this.manualCameraHeight)protectCameraFloor(this.camera.position,this.controls.target);
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('needMotionQA')==='1'){
      this.canvas.dataset.needMotionState=JSON.stringify({vlad:this.actors.vlad.needReactionQA(),alina:this.actors.alina.needReactionQA()});
    }
    if(this.cameraQA&&this.place==='home'&&this.canvas.dataset.yardReview){
      const mode=this.canvas.dataset.yardReview;
      const p=mode==='pair'?this.pets.verdell.root.position.clone().lerp(this.pets.simba.root.position,.5):mode.startsWith('dog')?this.pets.verdell.root.position.clone():this.actors[mode==='alina'?'alina':'vlad'].root.position.clone();
      const animal=mode==='pair'||mode.startsWith('dog'),range=mode==='pair'?1.5:animal?.72:1;
      this.controls.target.set(p.x,animal?.28:.78,p.z);
      if(mode==='dog-side'){const offset=new THREE.Vector3(2.5,1.38,-1.15).applyAxisAngle(new THREE.Vector3(0,1,0),this.pets.verdell.root.rotation.y);this.camera.position.copy(p).add(offset);}else this.camera.position.set(p.x+2.6*range,2.4*range,p.z+3.7*range);this.camera.lookAt(this.controls.target);
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('petMotionQA')==='1'){
      const command=this.canvas.dataset.petMotion;
      if(command){
        delete this.canvas.dataset.petMotion;
        const [id,gesture]=command.split(':');
        if(id==='verdell'||id==='simba')this.pets[id].previewPerformanceQA(gesture);
      }
      this.canvas.dataset.petMotionState=JSON.stringify({verdell:this.pets.verdell.performanceQA(),simba:this.pets.simba.performanceQA()});
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('cozyQA')==='1'){
      if(this.canvas.dataset.cozyGiftView==='1'){const p=this.actors.vlad.root.position.clone().lerp(this.actors.alina.root.position,.5);this.controls.target.set(p.x,1.05,p.z);this.camera.position.set(p.x+1.9,2.4,p.z+3.1);this.camera.lookAt(this.controls.target);}
      const model=this.furnishingModels.get(Number(this.canvas.dataset.cozyView));
      if(model){const def=FURNITURE_BY_ID.get(model.userData.sku);const center=model.localToWorld(new THREE.Vector3(0,(def?.height??1)*.5,0));this.controls.target.copy(center);this.camera.position.copy(center).add(new THREE.Vector3(1.7,1.9,3.2));this.camera.lookAt(center);}
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('hobbyQA')==='1'){
      const id=Number(this.canvas.dataset.hobbyView),model=this.furnishingModels.get(id);
      if(model){const target=model.localToWorld(new THREE.Vector3(0,.95,.25));this.controls.target.copy(target);this.camera.position.copy(model.localToWorld(new THREE.Vector3(2.4,2.6,3.8)));this.camera.lookAt(target);}
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('holidayQA')==='1'){
      const v=this.canvas.dataset.holidayView;
      if(v==='tree'){this.controls.target.set(-4.9,1.15,8.05);this.camera.position.set(.9,5.7,13.3);this.camera.lookAt(this.controls.target);}
            if(v==='veranda'){this.controls.target.set(-3.38,1.9,6.72);this.camera.position.set(1.0,4.0,10.7);this.camera.lookAt(this.controls.target);}
      if(v==='house'){this.controls.target.set(-2.6,1.8,4.8);this.camera.position.set(2.0,4.2,-1.7);this.camera.lookAt(this.controls.target);}
      if(v==='action'){
        const target=this.actors.vlad.root.position.clone().lerp(this.actors.alina.root.position,.5);target.y=1.05;
        this.controls.target.copy(target);this.camera.position.copy(target).add(new THREE.Vector3(2.4,1.8,3.8));this.camera.lookAt(target);
      }
      this.canvas.dataset.holidayAction=JSON.stringify({vlad:this.actors.vlad.holidayPropQA(),alina:this.actors.alina.holidayPropQA()});
      this.canvas.dataset.holidayTree=String(this.festiveTree.visible);
      this.canvas.dataset.holidayTreeKind=this.festiveTree.children.find(g=>g.visible)?.name??'';
      this.canvas.dataset.holidayVeranda=String(this.festiveGarlands.groups.winter.visible);
      this.canvas.dataset.holidayHouse=String(this.festiveGarlands.groups.house.visible);
    }
    if(this.cameraQA&&new URLSearchParams(location.search).get('shopDetailQA')==='1'){
      const v=this.canvas.dataset.shopDetailView;
      const views:Partial<Record<PlaceId,Record<string,{target:[number,number,number];eye:[number,number,number]}>>>={
        'garden-shop':{rear:{target:[0,.8,-.4],eye:[6.5,12.8,14]},samples:{target:[0,.82,-.30],eye:[2.5,3.8,3.2]},fixture:{target:[2.93,1,-2.62],eye:[4.0,3.6,.9]}},
        cafe:{rear:{target:[0,1.3,-4.05],eye:[.2,4.0,5.1]},fixture:{target:[3.5,1.05,-2.5],eye:[5.05,2.9,1.1]}},
        petshop:{leashes:{target:[0,1.66,1.00],eye:[.18,2.69,4.69]},rear:{target:[0,1.25,-2.85],eye:[.2,4.2,4.8]},fixture:{target:[-3.75,1.22,-2.65],eye:[-2.8,2.8,.65]}},
        clothing:{rear:{target:[0,1.15,-3.65],eye:[.5,4.1,5.3]},fixture:{target:[-3.75,.95,-2.55],eye:[-2.75,3.0,1.25]}},
        electronics:{rear:{target:[0,1.15,-3.2],eye:[.1,4.1,5.8]},fixture:{target:[0,1.0,-2.65],eye:[1.05,3.0,.95]}},
        venue:{rear:{target:[-.7,1.0,-3.8],eye:[.2,6.6,9.3]},fixture:{target:[6.9,1.05,-1.8],eye:[9.3,4.4,4.6]}},
        fitness:{rear:{target:[-2,.85,-4.45],eye:[-1,5.7,6.5]},fixture:{target:[5.05,.95,5.65],eye:[3.0,3.5,1.9]}},
        spa:{rear:{target:[-.8,.75,-3.5],eye:[.1,6.8,7.5]},fixture:{target:[7.4,.95,-3.3],eye:[8.9,3.5,1.6]}},
        grooming:{rear:{target:[0,1,-1.7],eye:[2.6,4.0,4.8]},fixture:{target:[0,1.05,-1.7],eye:[-4.1,3.8,2.8]}},
        barber:{rear:{target:[0,1.1,-3.4],eye:[.3,4.2,5.0]},fixture:{target:[-5.3,1.25,0],eye:[.4,3.7,2.8]}},
        clinic:{rear:{target:[0,1.0,-3.4],eye:[.25,4.2,5.2]},fixture:{target:[3.7,.95,-2.9],eye:[5.15,3.5,1.7]}},
        education:{rear:{target:[0,1,-3.4],eye:[.2,4.2,5.3]},fixture:{target:[-4.25,1.05,-4.7],eye:[-2.95,2.7,-.6]}},
        'work-it':{rear:{target:[0,1,-3.4],eye:[.2,4.2,5.3]},fixture:{target:[-3.9,1,-4.7],eye:[-2.6,2.8,-.4]}},
        'work-detail':{rear:{target:[0,1,-3.4],eye:[.2,4.2,5.3]},fixture:{target:[2.9,.65,-1.38],eye:[4.5,3.8,3.9]}},
        'work-marketing':{rear:{target:[0,1,-3.4],eye:[.2,4.2,5.3]},fixture:{target:[3.88,1.0,-4.7],eye:[4.85,2.9,-.3]}},
        'work-clinic':{rear:{target:[0,1,-3.4],eye:[.2,4.2,5.3]},fixture:{target:[-3.9,1,-4.7],eye:[-2.7,2.8,-.4]}},
        industrial:{rear:{target:[0,1.6,-2.6],eye:[.2,7.5,12]},fixture:{target:[-4.65,1.3,-.4],eye:[-2.9,3.9,5.2]}},
        market:{rear:{target:[-5.8,1.4,-1.5],eye:[1.2,3.9,2.1]},fixture:{target:[0,.9,1.85],eye:[1.3,3.1,5.2]},basket:{target:[-7.3,.55,3.40],eye:[-4.7,3.4,6.1]},trolley:{target:[7.3,.70,3.40],eye:[4.7,3.4,6.1]}},
        park:{rear:{target:[2.52,.1,3.75],eye:[4.5,6.1,8.5]},fixture:{target:[-2.68,.1,.37],eye:[-.5,4.8,5.0]}},
        resort:{breakfast:{target:[0,.48,5.03],eye:[1.1,3.8,9.9]},cabana:{target:[-5.2,.8,9.55],eye:[-2.7,5.2,15]},massage:{target:[12,.9,-9],eye:[15,5.6,-3.6]},lounger:{target:[-.3,.5,11.65],eye:[2.2,5.2,15.9]},'pet-toilets':{target:[-13.6,.4,-1.4],eye:[-19,13,3]},'pet-litter':{target:[-10.95,.28,-5.3],eye:[-8.8,3.7,-3.3]},'pet-dog-toilet':{target:[-16.6,.28,2.4],eye:[-16.6,5.0,1.85]},wellness:{target:[14.7,.8,12],eye:[14.7,22,25]},tub:{target:[18,.7,12],eye:[15.1,7.8,17.1]},sauna:{target:[11.5,1.0,12],eye:[10.7,7.0,18.3]},swing:{target:[6.5,1.0,14.5],eye:[5.3,5.2,19.5]},kitchen:{target:[-2.8,.85,-10],eye:[-4.9,5.4,-5.8]},dining:{target:[-6,.8,-4.8],eye:[-3.8,4.9,-8.6]},grill:{target:[-13,.95,.6],eye:[-10.4,5.6,6.2]},pets:{target:[-13,.35,-4.8],eye:[-10.3,4.3,-3.2]},bathroom:{target:[2.5,1,-11.8],eye:[5.5,6.6,-4.5]},bath:{target:[2.55,.65,-8.85],eye:[4.7,4.5,-5.6]},jacuzzi:{target:[-8,.4,6],eye:[-6,7.5,14]},rear:{target:[-7,1,-9],eye:[-4.7,7.1,-.4]},fixture:{target:[12,.25,1],eye:[9.5,23,23]},pool:{target:[1,.3,6],eye:[3.8,17,25]},terrace:{target:[-8,.9,.4],eye:[-5.8,7.8,9.5]}},
        lake:{rear:{target:[-10,.3,-8],eye:[-6.9,5.2,-2.4]},fixture:{target:[3.3,.15,4],eye:[.5,4.3,8.2]}},
      };
      const view=v?views[this.place]?.[v]:undefined;
      if(view){this.controls.target.set(...view.target);this.camera.position.set(...view.eye);this.camera.lookAt(this.controls.target);}
      if(this.place==='resort'&&v==='lounger'){const x=this.localRole==='vlad'?-1.6:1;this.controls.target.set(x,.55,11.65);this.camera.position.set(x+2.8,4.95,15.05);this.camera.lookAt(this.controls.target);}
      if(this.place==='resort'&&v==='craft-contact'){const actor=this.actors[this.localRole];const target=actor.bodyPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.75,0));this.controls.target.copy(target);this.camera.position.copy(target).add(new THREE.Vector3(2.7,2.5,3.8));this.camera.lookAt(target);}
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('home118QA')==='1'){
      const v=this.canvas.dataset.home118View;
      const views:Record<string,{target:[number,number,number];eye:[number,number,number]}>={bed:{target:[-7.5,1.3,-5.7],eye:[-3.8,4.0,-2.8]},lamps:{target:[-6.97,1.05,-6.65],eye:[-6.97,3.35,-1.7]},desk:{target:[7.2,1.9,-6.8],eye:[7.2,2.1,-3.6]},spare:{target:[-9.15,1.65,.25],eye:[-5.6,2.7,.45]},wing:{target:[15.1,1.4,.65],eye:[9.6,6.8,3.7]}};
      const view=v?views[v]:undefined;
      if(view){this.controls.target.set(...view.target);this.camera.position.set(...view.eye);this.camera.lookAt(this.controls.target);}
      if(v?.startsWith('cleaner')&&this.cleaner.root.visible){const p=this.cleaner.root.position;this.controls.target.set(p.x,.85,p.z);const yaw=this.cleaner.root.rotation.y;const offset=new THREE.Vector3(v==='cleaner-side'?2.8:1.75,2.0,v==='cleaner-side'?.2:2.9).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);this.camera.position.copy(p).add(offset);this.camera.lookAt(this.controls.target);}
      if(v==='drink'){const actor=this.actors[this.localRole];const p=actor.bodyPosition(new THREE.Vector3());const target=p.clone().add(new THREE.Vector3(0,.70,0));const offset=new THREE.Vector3(1.7,1.55,2.7).applyAxisAngle(new THREE.Vector3(0,1,0),actor.root.rotation.y);this.controls.target.copy(target);this.camera.position.copy(p).add(offset);this.camera.lookAt(target);}
      if(v==='gallery-left'||v==='gallery-right'){const x=v==='gallery-left'?5.82:8.65;this.controls.target.set(x,2.1,-7.3);this.camera.position.set(x,2.5,-4.5);this.camera.lookAt(this.controls.target);}
      if(v==='lamp-left'||v==='lamp-right'){const x=v==='lamp-left'?-8.84:-5.12;this.controls.target.set(x,.85,-6.7);this.camera.position.set(x+.38,2.1,-4.1);this.camera.lookAt(this.controls.target);}
      if(v==='gallery'){this.controls.target.set(7.23,1.8,-7.3);this.camera.position.set(7.23,2.65,-2.3);this.camera.lookAt(this.controls.target);}
      if(v==='bedwide'){this.controls.target.set(-6.98,1.1,-6.45);this.camera.position.set(-6.98,3.8,-1.7);this.camera.lookAt(this.controls.target);}
      this.canvas.dataset.cleaningQA=JSON.stringify({visible:this.cleaner.root.visible,phase:this.household?.cleaning?.phase,position:this.cleaner.root.position.toArray(),glow:bedsideGlow.emissiveIntensity});
    }
    if(this.cameraQA&&this.place==='home'&&this.canvas.dataset.parkingQA){const mini=this.canvas.dataset.parkingQA==='mini';this.controls.target.set(mini?17.15:15.65,.72,8.63);this.camera.position.set(mini?13.5:15.65,mini?4.8:10.4,mini?3.8:-4.7);this.camera.lookAt(this.controls.target);this.canvas.dataset.parkingVisible=JSON.stringify({family:this.familyCar.visible,mini:this.miniCar.visible});}
    if(this.cameraQA&&this.place==='dev-studio'&&this.canvas.dataset.devStudioView){
      const views:Record<string,{target:[number,number,number];eye:[number,number,number]}>= {overview:{target:[0,.8,-.4],eye:[12,15.5,20.7]},desk:{target:[-2.95,.85,-2.55],eye:[-.05,3.8,2.1]},brand:{target:[0,2.05,-4.75],eye:[.6,3.55,3.5]},meeting:{target:[2.8,.75,-1.85],eye:[6,3.8,2.3]},rack:{target:[4.72,1.05,-4.13],eye:[4.8,3.0,.6]},rest:{target:[-3.85,.60,2.35],eye:[-.3,3.0,6.4]},team:{target:[3.4,.95,2.18],eye:[7.0,4.2,6.7]},frontend:{target:[2.35,1.25,2.58],eye:[.65,2.45,1.25]},qa:{target:[4.45,1.25,2.58],eye:[6.1,2.45,1.25]},qaFront:{target:[4.45,1.57,2.69],eye:[4.45,1.86,2.16]},qaSide:{target:[4.45,1.57,2.69],eye:[5.47,1.62,2.69]},qaTop:{target:[4.45,1.57,2.69],eye:[4.47,2.65,2.38]},qaBack:{target:[4.45,1.57,2.69],eye:[4.45,1.82,3.75]}};
      const view=views[this.canvas.dataset.devStudioView];if(view){this.controls.target.set(...view.target);this.camera.position.set(...view.eye);this.camera.lookAt(this.controls.target);}
    }
    if(this.cameraQA&&this.canvas.dataset.hairPortraitQA){
      const head=this.actors.alina.root.getObjectByName('Head');
      const view=this.canvas.dataset.hairPortraitQA;
      if(head){head.updateWorldMatrix(true,false);const offsets:Record<string,THREE.Vector3>={front:new THREE.Vector3(0,.08,1.05),side:new THREE.Vector3(1.05,.08,0),top:new THREE.Vector3(.02,1.05,.28),back:new THREE.Vector3(0,.28,-.70)};const eye=offsets[view];if(eye){const target=head.localToWorld(new THREE.Vector3(0,.045,0));this.controls.target.copy(target);this.camera.position.copy(head.localToWorld(eye));this.camera.lookAt(target);this.canvas.dataset.hairPortraitReady=view;}}
    }
    if(this.cameraQA&&this.place==='salon'&&this.canvas.dataset.salonStudioView){
      const views:Record<string,{eye:[number,number,number];target:[number,number,number]}>={
        overview:{eye:[12,15.5,20.7],target:[0,.45,-.3]},
        brand:{eye:[.6,3.55,3.5],target:[0,1.8,-4.50]},
        reception:{eye:[-.25,2.9,5.1],target:[-3.8,.66,2.1]},
        equipment:{eye:[5.1,2.95,-.2],target:[4.68,1.35,-4.55]},
        waiting:{eye:[5.0,2.7,4.9],target:[3.65,.55,2.6]},
      };
      const view=views[this.canvas.dataset.salonStudioView];if(view){this.controls.target.set(...view.target);this.camera.position.set(...view.eye);this.camera.lookAt(this.controls.target);}
    }
    if(this.cameraQA&&this.place==='salon'&&this.canvas.dataset.salonPortraitQA){
      const view=this.canvas.dataset.salonPortraitQA;
      if(view==='front'||view==='back'||view==='wash'||view==='contact'){
        const target=view==='wash'?[-3.6,1.04,-3.36]:view==='contact'?[1.8,1.40,-1.94]:[1.8,1.37,-1.66];
        const eye=view==='wash'?[-2.15,1.90,-2.62]:view==='contact'?[3.5,1.98,-2.34]:view==='front'?[2.36,1.52,-.54]:[2.62,1.62,-2.58];
        this.controls.target.set(...target as [number,number,number]);this.camera.position.set(...eye as [number,number,number]);this.camera.lookAt(this.controls.target);
      }
    }
    if(this.cameraQA&&districtWalk&&this.canvas.dataset.districtDogView==='paw'){
      const {dog,side}=districtWalk;
      const yaw=dog.yaw+(Number(this.canvas.dataset.districtDogAngle)||0);
      this.controls.target.set(dog.point.x,.32,dog.point.z);
      this.camera.position.set(dog.point.x+1.85*side*Math.cos(yaw)-.74*Math.sin(yaw),1.23,
        dog.point.z-1.85*side*Math.sin(yaw)-.74*Math.cos(yaw));
      this.camera.lookAt(this.controls.target);
    }
    if(this.cameraQA&&districtWalk&&this.canvas.dataset.districtDogView==='close'){
      const {owner,dog}=districtWalk;
      const angle=owner.yaw+(Number(this.canvas.dataset.districtDogAngle)||0);
      const x=(owner.point.x+dog.point.x)*.5,z=(owner.point.z+dog.point.z)*.5;
      this.controls.target.set(x,.89,z);
      this.camera.position.set(x+2.85*Math.cos(angle)+3.10*Math.sin(angle),3.12,z-2.85*Math.sin(angle)+3.10*Math.cos(angle));
      this.camera.lookAt(this.controls.target);
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('sanitaryQA')==='1'){const slot=this.canvas.dataset.sanitaryFocus as BathFixture;if(Object.hasOwn(BATH_FIXTURES,slot)){const p=BATH_FIXTURES[slot].center;this.controls.target.set(p.x,slot==='shower'?1.0:.67,p.z);const x=slot==='basin'?2.45:slot==='toilet'||slot==='wcBasin'?2.4:-2.7;this.camera.position.set(p.x+x,3.55,p.z+3.0);this.camera.lookAt(this.controls.target);this.canvas.dataset.sanitaryMotion=JSON.stringify(Object.fromEntries((['vlad','alina'] as const).map(r=>[r,this.actors[r].sanitaryQA()])));}}
    if(this.cameraQA&&this.place==='home'&&this.canvas.dataset.catHandView==='wide'){const owner=this.household?.pets.simba.routine?.manualToy?.owner??'vlad',p=this.actors[owner].root.position,point=this.household?.pets.simba.routine?.manualToy?.point??p;const x=(p.x+point.x)/2,z=(p.z+point.z)/2;this.controls.target.set(x,.45,z);this.camera.position.set(x+2.3,3.8,z+4.4);this.camera.lookAt(this.controls.target);}
    if(this.cameraQA&&this.place==='work-clinic'&&this.canvas.dataset.healthView==='close'){const s=stationById('work-clinic','service')!.center;this.controls.target.set(s.x,1.08,s.z);this.camera.position.set(s.x+2.7,2.7,s.z+3.0);this.camera.lookAt(this.controls.target);this.canvas.dataset.healthQA=JSON.stringify({phase:this.vetTable?.phase??'ground',pet:this.household?.world.vetVisit?.pet,position:this.household?.world.vetVisit?this.pets[this.household.world.vetVisit.pet].root.position.toArray():null,actions:this.remote?.root.userData.healthActions??{}});}
    if(this.cameraQA&&this.place==='petshop'&&this.canvas.dataset.petCheckoutView==='close'){const cash=stationById('petshop','pet-cash')!.center;this.controls.target.set(cash.x,.98,cash.z+.30);this.camera.position.set(cash.x+3.0,2.50,cash.z+2.55);this.camera.lookAt(this.controls.target);}
    if(this.cameraQA&&this.place==='park'&&new URLSearchParams(location.search).get('agilityQA')==='1'){const action=this.canvas.dataset.agilityView;if(action==='overview'){this.controls.target.set(4.9,.12,4.0);this.camera.position.set(4.9,13.4,1.3);this.camera.lookAt(this.controls.target);}else if(isDogAgility(action)){const d=DOG_AGILITY[action];this.controls.target.set(d.x,.28,d.z);this.camera.position.set(d.x+1.4,3.8,d.z-2.7);this.camera.lookAt(this.controls.target);}}
    if(this.cameraQA&&new URLSearchParams(location.search).get('worldArtQA')==='1'){
      const view=this.place==='home'?{target:[3,.1,1],eye:[13,22,22]}:this.place==='district'?{target:[21.38,.1,21.05+DISTRICT_OFFSET_Z],eye:[26,8,29+DISTRICT_OFFSET_Z]}:this.place==='park'?{target:[1.6,.1,-.8],eye:[7.7,10.6,12]}:this.place==='electronics'?{target:[2.5,0,-.7],eye:[8.2,12,16]}:['market','cafe','petshop','clothing','education'].includes(this.place)?{target:[0,.1,-.5],eye:[6.5,11,14]}:undefined;
      if(view){this.controls.target.set(...view.target as [number,number,number]);this.camera.position.set(...view.eye as [number,number,number]);this.camera.lookAt(this.controls.target);}
    }

    if(this.cameraQA&&new URLSearchParams(location.search).get('waterFireQA')==='1'){
      const view=this.place==='home'?{target:[-9.95,.5,8.1],eye:[-6.0,5.6,15.2]}:this.place==='spa'?{target:[-3.8,.22,-2.8],eye:[1.2,6.6,4.7]}:this.place==='park'?{target:[8.45,.42,-2.4],eye:[10.8,2.4,1.3]}:this.place==='district'?{target:[21.38,.12,21.05+DISTRICT_OFFSET_Z],eye:[24.3,4.4,25.9+DISTRICT_OFFSET_Z]}:undefined;
      if(view){this.controls.target.set(...view.target as [number,number,number]);this.camera.position.set(...view.eye as [number,number,number]);this.camera.lookAt(this.controls.target);}
    }

    if(this.cameraQA&&this.household&&(this.place==='cafe'||this.place==='park'||this.place==='venue')&&['guest-outing','guest-outing-side'].includes(this.canvas.dataset.wallView??'')&&new URLSearchParams(location.search).get('sideWallsQA')==='1'){const o=guestOuting(this.household),station=o&&o.place===this.place?stationById(o.place,o.station):undefined;if(station){const {x,z}=station.center;this.controls.target.set(x,.85,z+.40);if(station.id==='venue-billiards'&&o?.venueMatch?.groupGuest){this.controls.target.set(x,.80,z);const close=this.canvas.dataset.wallView==='guest-outing-side';if(close){const f=JSON.parse(this.canvas.dataset.venueFrameQA??'null');const primary=guestOuting(this.household!),pool=outingTeamPool(this.household!);const player=f?.player,index=pool&&primary?[primary.role,primary.venueMatch?.groupPartner,'guest:'+primary.contact,'guest:'+primary.venueMatch?.groupGuest].indexOf(player):-1;const a=pool&&index>=0?teamPoolHand(pool,f.seconds,player,groupPoolSlot(index,primary?.role)).body:groupPoolSlot(Math.max(0,index),primary?.role);this.controls.target.set(x+a.x*.48,1.08,z+a.z*.48);this.camera.position.set(x+a.x*1.15-a.z*1.24,2.1,z+a.z*1.15+a.x*1.24);}else this.camera.position.set(x+4.0,4.2,z+4.5);}else if((station.id==='venue-uno'||station.id==='venue-jenga')&&o?.venueMatch?.groupGuest){this.controls.target.set(x,.85,z);this.camera.position.set(x+2.7,3.0,z+2.5);}else if(station.id==='venue-bowling'){this.controls.target.set(x,.85,z+3.1);this.camera.position.set(x+4.1,3.8,z+5.4);}else if(this.canvas.dataset.wallView==='guest-outing-side'){this.controls.target.set(x,.84,z+(station.id==='venue-ufc'?.9:0));this.camera.position.set(x+3.5,2.1,z+.8);}else if(station.id==='park-badminton'){this.controls.target.set(x,.85,z);this.camera.position.set(x-4.9,5.4,z+.9);}else this.camera.position.set(x+(this.place==='cafe'?-2.4:2.4),2.95,z+(this.place==='cafe'?-2.65:2.65));this.camera.lookAt(this.controls.target);}}
    if(this.cameraQA&&new URLSearchParams(location.search).get('sideWallsQA')==='1'&&this.canvas.dataset.wallView==='street132'){
      const data=this.place==='district'?this.district?.root.userData:this.remote?.root.userData;
      const bay=this.place==='district'?data?.districtBays?.pub?.family:data?.privateBays?.family;
      if(bay){const z=bay.z+(this.place==='district'?DISTRICT_OFFSET_Z:0);this.controls.target.set(bay.x,0,z);this.camera.position.set(bay.x+(this.place==='district'?-1.5:7),this.place==='district'?24:13,z+(this.place==='district'?1.5:11));this.camera.lookAt(this.controls.target);}
    }
    if(this.cameraQA&&this.canvas.dataset.wallView==='townscape-overview'&&new URLSearchParams(location.search).get('sideWallsQA')==='1'&&(this.place==='district'||!!this.remote?.root.getObjectByName('Townscape 131 · decorative context'))){const f=floorFor(this.place),x=(f.minX+f.maxX)/2,z=(f.minZ+f.maxZ)/2,w=f.maxX-f.minX,zoom=this.place==='district'?78:Math.max(28,w*1.14);this.controls.target.set(x,0,z+2);this.camera.position.set(x+zoom*.27,zoom*.85,z+zoom*.88);this.camera.lookAt(this.controls.target);}
    if(this.cameraQA&&this.household&&this.canvas.dataset.wallView==='guest-company'&&new URLSearchParams(location.search).get('sideWallsQA')==='1'){const group=guestOutings(this.household).filter(g=>g.place===this.place);if(group.length===2){const [a,b]=group.map(g=>outingSeat(g).position),x=(a.x+b.x)/2,z=(a.z+b.z)/2,d=Math.hypot(a.x-b.x,a.z-b.z),zoom=Math.max(7,d*2.0);this.controls.target.set(x,.85,z);this.camera.position.set(x+zoom*.75,zoom*.76,z+zoom*.88);this.camera.lookAt(this.controls.target);}}
    if(this.cameraQA&&new URLSearchParams(location.search).get('sideWallsQA')==='1'){
      const v=this.canvas.dataset.wallView;
      const view=this.place==='coffeehouse'?(v==='coffeehouse-context'?{target:[-9,0,-2],eye:[16,36,32]}:v==='coffeehouse-overview'?{target:[0,.65,-.25],eye:[1.2,17.4,16.9]}:v==='coffeehouse-counter'?{target:[0,1.25,-3.35],eye:[1.2,4.7,7.8]}:v==='coffeehouse-table'?{target:[-2.42,.85,-.85],eye:[1.1,4.4,4.4]}:v==='coffeehouse-work'?{target:[-4.05,.82,3.24],eye:[-.8,3.3,6.8]}:undefined):this.place==='district'&&v==='coffeehouse-exterior'?{target:[21.1,1.2,26.8+DISTRICT_OFFSET_Z],eye:[13.9,10.6,14.4+DISTRICT_OFFSET_Z]}:this.place==='pub'?(v==='pub-overview'?{target:[0,.65,0],eye:[1.6,18.8,17.0]}:v==='pub-bar'?{target:[0,1.3,-3.9],eye:[1.3,4.9,10.5]}:v==='pub-company'?{target:[-3.12,.85,-.95],eye:[1.05,5.9,5.8]}:undefined):this.place==='district'&&v==='pub-exterior'?{target:[25.5,2.1,-4.65+DISTRICT_OFFSET_Z],eye:[16.5,6.7,-1.7+DISTRICT_OFFSET_Z]}:undefined;
      if(view){this.controls.target.set(...view.target as [number,number,number]);this.camera.position.set(...view.eye as [number,number,number]);this.camera.lookAt(this.controls.target);}
      if(this.household&&(this.place==='coffeehouse'||this.place==='pub')&&(v==='venue-sip-vlad'||v==='venue-sip-alina')){
        const role=v==='venue-sip-vlad'?'vlad':'alina';
        const coffee=this.place==='coffeehouse',visit=coffee?coffeehouseSeated(this.household,role):pubSeated(this.household,role);
        const cv=coffee?coffeehouseSeated(this.household,role):undefined,pv=!coffee?pubSeated(this.household,role):undefined;
        const seat=cv?coffeehouseResidentSeat(cv.table,role):pv?pubResidentSeat(pv.table,role):undefined;
        if(visit&&seat){const {x,z,yaw}=seat,f=floorFor(this.place);const inward=x<0?1:-1;this.controls.target.set(x+Math.sin(yaw)*.24,1.05,z+Math.cos(yaw)*.24);this.camera.position.set(THREE.MathUtils.clamp(x+inward*1.35+Math.sin(yaw)*.95,f.minX+.55,f.maxX-.55),1.85,THREE.MathUtils.clamp(z+Math.cos(yaw)*.95,f.minZ+.55,f.maxZ-.55));this.camera.lookAt(this.controls.target);}
      }
    }
    if(this.cameraQA&&this.household&&this.canvas.dataset.townFocus){
      const ids=this.canvas.dataset.townFocus.split(',');
      const rows=[...townSceneGuests(this.household,this.place,this.neighborMinute).poses].filter(([id])=>ids.includes(id));
      if(rows.length){
        const subjects=rows.map(([,p])=>p);
        const companion=this.place==='district'&&this.canvas.dataset.townCompanionQA==='1';
        if(companion){const actor=this.actors[this.localRole].root.position;subjects.push({...rows[0][1],x:actor.x,z:actor.z});}
        const x=subjects.reduce((n,p)=>n+p.x,0)/subjects.length,z=subjects.reduce((n,p)=>n+p.z,0)/subjects.length;
        const floor=floorFor(this.place),clamp=THREE.MathUtils.clamp;
        const street=this.place==='district',dx=x>(floor.minX+floor.maxX)/2?-1:1;
        const spread=Math.max(0,...subjects.map(p=>Math.hypot(p.x-x,p.z-z)));
        const zoom=1+Math.min(2,spread*.38);
        if(companion){
          // Diagnostic camera only: find a clear street-side angle rather
          // than placing the lens inside a cottage as the subjects move.
          const obstacles=this.currentObstacles();
          let eye:{x:number;z:number}|undefined;
          for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5,Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4]){
            const p={x:clamp(x+Math.cos(angle)*4.3*zoom,floor.minX+.45,floor.maxX-.45),z:clamp(z+Math.sin(angle)*4.3*zoom,floor.minZ+.45,floor.maxZ-.45)};
            if(pointIsClear(p,obstacles,floor)&&subjects.every(s=>segmentIsClear(p,s,obstacles,floor))){eye=p;break;}
          }
          this.controls.target.set(x,.85,z);
          this.camera.position.set(eye?.x??x,eye?3.7*zoom:11*zoom,eye?.z??z+.15);
          this.camera.lookAt(this.controls.target);
          this.canvas.dataset.townCompanionGap=String(Math.hypot(subjects[0].x-subjects.at(-1)!.x,subjects[0].z-subjects.at(-1)!.z));
        }else if(this.place==='park'&&this.canvas.dataset.townSeatSide==='1'){
          this.controls.target.set(x,.62,z);this.camera.position.set(clamp(x+2.9,floor.minX+.45,floor.maxX-.45),1.2,z+2.2);this.camera.lookAt(this.controls.target);
        }else{
        this.controls.target.set(x,.94,z);
        this.camera.position.set(clamp(x+dx*(street?3.5:2.4)*zoom,floor.minX+.45,floor.maxX-.45),
          (street?4.7:3.1)*zoom,clamp(z+(street?5.7:4.15)*zoom,floor.minZ+.45,floor.maxZ-.45));
        this.camera.lookAt(this.controls.target);
        }
      }
    }
    if(this.cameraQA&&this.place==='home'&&new URLSearchParams(location.search).get('sideWallsQA')==='1'){
      const v=this.canvas.dataset.wallView;
      if(v==='alisa-face-front'||v==='alisa-face-left'||v==='alisa-face-right'){const portrait=this.neighbors.guestPortraitQA('alisa',v==='alisa-face-left'?-.67:v==='alisa-face-right'?.67:0);if(portrait){this.controls.target.copy(portrait.target);this.camera.position.copy(portrait.eye);this.camera.lookAt(this.controls.target);}}
      const greeting=this.household?.guestVisits?.items.find(g=>g.greeting)?.greeting?.plan;
      if(greeting&&(v==='guest-greeting-side'||v==='guest-greeting-reverse')){const x=(greeting.host.x+greeting.guest.x)/2,z=(greeting.host.z+greeting.guest.z)/2,yaw=greeting.hostYaw,side=v==='guest-greeting-side'?1:-1;this.controls.target.set(x,1.0,z);this.camera.position.set(x+Math.cos(yaw)*2.65*side+Math.sin(yaw)*.75,2.4,z-Math.sin(yaw)*2.65*side+Math.cos(yaw)*.75);this.camera.lookAt(this.controls.target);}
      const view=v==='home-beauty'?{target:[-7.95,1.02,-2.86],eye:[-6.1,2.65,-.25]}:v==='home-beauty-side'?{target:[-7.95,1.05,-2.86],eye:[-8.65,2.25,-.25]}:v==='home-beauty-face'?{target:[-7.97,1.36,-2.86],eye:[-8.62,1.88,-4.65]}:v==='home-kitchen-side'?{target:[2.15,1.05,-6.8],eye:[4.5,2.4,-3.9]}:v==='home-dog-bath-side'?{target:[7.79,.93,3.54],eye:[6.10,1.76,1.65]}:v==='home-dog-bowl-side'?{target:[-3.85,.56,-6.02],eye:[-2.0,1.40,-5.62]}:v==='home-dog-meet-side'?{target:[-4.60,.66,10.48],eye:[-2.45,1.42,10.43]}:v==='home-dog-bath'?{target:[7.85,.94,3.38],eye:[5.55,2.7,4.55]}:v==='home-dog-bowl'?{target:[-3.85,.5,-5.95],eye:[-1.6,2.1,-3.8]}:v==='home-dog-meet'?{target:[-4.6,.65,10.4],eye:[-2.7,2.4,12.7]}:v==='home-garden-walk'?{target:[19.1,.8,-2.5],eye:[21.1,5.8,1.8]}:v==='home-garden-end'?{target:[2.8,.7,-10.25],eye:[7.4,5.7,-8.7]}:v==='home-pergola-mobile'?{target:[9.2,.78,12.6],eye:[5.2,6.8,15.65]}:v==='home-rear-nook'?{target:[0,.55,-11.65],eye:[3.8,5.6,-7.3]}:v==='home-rear-garden'?{target:[6,.4,-9.6],eye:[14,14,-20]}:v==='home-pergola-top'?{target:[9.2,.8,12.6],eye:[9.2,8,13.25]}:v==='home-pergola-seat'?{target:[9.2,.65,12.6],eye:[5.2,2.1,12.6]}:v==='home-pergola'?{target:[9.2,.8,12.6],eye:[3.7,4.8,13.85]}:v==='home-swing-greenhouse'?{target:[-7,1.05,12.25],eye:[2,10.5,20.2]}:v==='home-garden-swing'?{target:[HOME_GARDEN_SWING.x,.85,HOME_GARDEN_SWING.z],eye:[HOME_GARDEN_SWING.x+3.1,3.8,HOME_GARDEN_SWING.z+4.4]}:v==='home-dining'?{target:[2.39,.65,-2.22],eye:[-.8,4.2,1.4]}:v==='home-veranda-guests'?{target:[-2.68,.92,6.85],eye:[-1.6,2.4,8.65]}:v==='home-veranda'?{target:[-2.68,.7,7.3],eye:[1.0,4.2,12.0]}:v==='garden-inside'?{target:[-10.6,.6,10.77],eye:[-16.2,12.0,18.3]}:v==='garden-exterior'?{target:[-10.6,1.35,10.77],eye:[-18.2,4.2,20.0]}:v==='garden-water'?{target:[-10.0,.8,13.85],eye:[-12.65,3.8,16.3]}:v==='garden-harvest'?{target:[-11.35,.95,8.32],eye:[-8.6,3.5,11.0]}:v==='kitchen-glass'?{target:[-3.12,2.0,-7.58],eye:[-1.6,2.75,-4.0]}:v==='bedroom-glass'?{target:[-6.97,2.0,-7.58],eye:[-5.8,2.75,-3.45]}:v==='wing-glass'?{target:[12.5,2.0,-7.58],eye:[13.1,2.9,-4.2]}:v==='threshold-detail'?{target:[-4.35,.17,-3.6],eye:[-1.95,2.5,-1.7]}:v==='perimeter-wide'?{target:[3.25,.25,1.35],eye:[25,43,47]}:v==='perimeter-rear'?{target:[3.25,.25,-2],eye:[24,36,-42]}:v==='perimeter-east'?{target:[20,1,-1.5],eye:[29,14,16]}:v==='overview-test'?{target:[3,.1,1],eye:[3,25,32]}:v==='yard-close'?{target:[-4.1,.55,7.8],eye:[-2.4,3.8,12.9]}:v==='yard-parking'?{target:[13.6,.5,9.3],eye:[16.9,5.1,15.2]}:v==='yard-lawn'?{target:[-9.4,.15,9.2],eye:[-7.9,2.1,12.6]}:v==='yard-wide'?{target:[4,.15,9],eye:[4,21,30]}:v==='west'?{target:[-5,1,-1],eye:[-21,8,7]}:v==='east'?{target:[11,1,-1],eye:[26,8,7]}:v==='front'?{target:[3,0,-1],eye:[3,21,24]}:v==='bedroom'?{target:[-7,1,-4],eye:[-13,3,-.4]}:v==='study'?{target:[7.2,1.1,-5.5],eye:[4.8,4.7,.0]}:v==='wing'?{target:[12.6,1,-1.7],eye:[19,7,5.4]}:v==='passages'?{target:[-4.35,1,.2],eye:[.2,3.8,5.8]}:v==='kitchen'?{target:[2.04,1.47,-6.8],eye:[2.0,2.7,-2.8]}:v==='bath'?{target:[8.25,1.10,.5],eye:[5.5,2.9,2.8]}:v==='basin'?{target:[5.98,1.30,-.44],eye:[6.05,2.55,2.2]}:v==='wc'?{target:[-8.3,.6,3.6],eye:[-5.8,2.3,4.3]}:v==='living'?{target:[-2.36,.70,1.65],eye:[.6,3.2,-2.8]}:v==='bed-detail'?{target:[-6.97,.80,-5.7],eye:[-4.9,3.0,-2.6]}:undefined;
      if(view){this.controls.target.set(...view.target as [number,number,number]);this.camera.position.set(...view.eye as [number,number,number]);this.camera.lookAt(this.controls.target);}
    }
    if(this.cameraQA&&this.place==='lake'&&new URLSearchParams(location.search).get('lakeQA')==='1'){
      const v=this.canvas.dataset.lakeView;
      const gatherBody=this.actors.vlad.bodyPosition(new THREE.Vector3());
      const view=v==='groveHands'?{target:[gatherBody.x,.72,gatherBody.z-.18],eye:[gatherBody.x-1.65,2.4,gatherBody.z-.98]}:v==='grove'?{target:[-7,.40,-12.1],eye:[-6.2,5.9,-5.7]}:v==='groveClose'?{target:[-8.0,.62,-12.3],eye:[-5.8,2.45,-10.65]}:v==='rental'?{target:[-10,1.2,9],eye:[-8.8,3.1,13.4]}:v==='swim'?{target:[7.8,.10,10],eye:[2.4,5.1,13.3]}:v==='dog'?{target:[-2.7,.45,8.6],eye:[-6.2,5.4,14.4]}:v==='sleep'?{target:[-4,.30,-7.7],eye:[-1.1,9.7,-2.1]}:v==='fishing'?{target:[4.45,.65,-6],eye:[.35,2.4,-2.85]}:v==='catch'?{target:[3.35,1.05,-6],eye:[5.55,1.9,-3.15]}:v==='camp'?{target:[-4,.65,-6],eye:[-1.6,3.8,.7]}:v==='fire'?{target:[-4,.80,-4],eye:[-4.0,3.65,3.65]}:v==='fireClose'?{target:[-5.05,.82,-4],eye:[-3.1,2.1,-.75]}:v==='shore'?{target:[8.4,.10,-3],eye:[1.1,5.3,3.1]}:v==='water'?{target:[13,.04,1.5],eye:[3.8,6.1,9.2]}:undefined;
      if(view){this.controls.target.set(...view.target as [number,number,number]);this.camera.position.set(...view.eye as [number,number,number]);this.camera.lookAt(this.controls.target);}
    }
    if(this.place==='lake'&&this.remote){const occupied=new Set<string>();if(this.rentalRoofHidden)for(const [id,g] of this.remote.stations)if(g.userData.tents)occupied.add(id);for(const r of ['vlad','alina'] as const){const actor=this.actors[r];if(!actor.root.visible||actor.audioMotion().pose!=='sleep')continue;for(const [id,g] of this.remote.stations)if(g.userData.tents&&Math.hypot(actor.root.position.x-g.position.x,actor.root.position.z-g.position.z)<2.5)occupied.add(id);}syncLakeCutaway(this.remote.stations,occupied);}
        if(this.place==='home'){
      this.sideWalls.update(this.camera.position.x,this.controls.target.x);
      this.yard.pergolaRoof.visible=pergolaRoofVisible(this.camera.position,this.controls.target);
      if(this.cameraQA)this.canvas.dataset.pergolaRoof=String(this.yard.pergolaRoof.visible);
      if(this.cameraQA){
        this.canvas.dataset.sideWalls=JSON.stringify(this.sideWalls.walls.map(w=>[w.side,w.upper.visible,w.cutCap.visible]));
        this.canvas.dataset.cottageLampLevel=String((this.cottageLamps?.bedroom.intensity??0)/10);
        this.canvas.dataset.yardLamps=this.yard.night.visible?'on':'off';
      }
      if(this.yard.landscape.sectors.length)this.yard.landscape.animate(this.visualSeconds,this.yardSnow,this.weather.visualKind==='storm'?2.4:this.weather.visualKind==='rain'?1.5:1);
      if(this.yard.landscape.sectors.length)this.yard.landscape.detail(this.camera,this.quality==='low');
    }
    if(this.cameraQA){const ghost=this.furnishingGhost;const b=this.canvas.getBoundingClientRect();const project=(x:number,z:number,y=0)=>{const p=new THREE.Vector3(x,y,z).project(this.camera);return [b.left+(p.x+1)*b.width/2,b.top+(1-p.y)*b.height/2];};this.canvas.dataset.buildQA=JSON.stringify({active:!!ghost,browsing:this.buildBrowsing,items:this.buildBrowsing?(this.household?.furnishing.placed??[]).map(p=>({id:p.id,screen:project(p.x,p.z,(this.furnishingModels.get(p.id)?.position.y??0)+(FURNITURE_BY_ID.get(p.sku)?.height??0)*.85)})):[],pan:this.buildPan,source:this.buildSource,sourceVisible:this.buildSource===undefined?null:this.furnishingModels.get(this.buildSource)?.visible,ghost:ghost?.position.toArray(),rotation:ghost?.rotation.y,polar:this.controls.minPolarAngle,eye:this.camera.position.toArray(),target:this.controls.target.toArray(),grid:!!this.buildGrid,screen:ghost?project(ghost.position.x,ghost.position.z):null,destination:ghost?project(ghost.position.x-.4,ghost.position.z+.5):null});this.canvas.dataset.friendPickQA=JSON.stringify(this.neighbors.contactPickPoints().map(p=>({contact:p.contact,screen:project(p.center.x,p.center.z,p.center.y)})));this.canvas.dataset.coffeehouseTableScreen=JSON.stringify(this.place==='coffeehouse'?project(-2.42,-.85,COFFEEHOUSE_TABLE_TOP):null);this.canvas.dataset.pubTableScreen=JSON.stringify(this.place==='pub'?project(-3.12,-.95,PUB_TABLE_TOP):null);this.canvas.dataset.pubWaiterQA=JSON.stringify(this.remote?.root.userData.pubWaiterQA??null);this.canvas.dataset.pubPartyQA=JSON.stringify(this.place==='pub'?Object.fromEntries((['vlad','alina'] as const).map(id=>[id,{visible:this.actors[id].root.visible,body:this.actors[id].bodyPosition(new THREE.Vector3()).toArray(),pose:this.actors[id].audioMotion().pose,course:this.actors[id].root.userData.pubCourse,drink:this.actors[id].drinkQA(),activity:this.actors[id].audioMotion().activity}])):null);this.canvas.dataset.cafeWaiterQA=JSON.stringify(this.remote?.root.userData.cafeWaiterQA??null);this.canvas.dataset.cafeVisitorQA=JSON.stringify(this.remote?.root.userData.cafeVisitorQA??null);this.canvas.dataset.carRouteQA=JSON.stringify({place:this.place,alina:this.actors.alina.root.position.toArray(),vlad:this.actors.vlad.root.position.toArray(),paused:this.paused});this.canvas.dataset.devStudioTeamQA=JSON.stringify(this.place==='dev-studio'?{expanded:!!this.remote?.root.userData.devStudioExpanded,employees:this.remote?.root.userData.devStudioTeamQA}:null);this.canvas.dataset.devStudioEquipmentQA=JSON.stringify(this.place==='dev-studio'?Object.fromEntries((['desk','rack'] as const).map(f=>[f,this.remote?.stations.get('studio-'+f)?.getObjectByName('studio-upgrade-'+f)?.visible===true])):null);this.canvas.dataset.salonStudioQA=JSON.stringify(this.remote?.root.userData.salonStudioQA??null);this.canvas.dataset.salonEquipmentQA=JSON.stringify(this.remote?.root.userData.salonEquipmentQA??null);this.canvas.dataset.salonModelQA=JSON.stringify(this.remote?.root.userData.salonModelQA??null);this.canvas.dataset.salonStaffQA=JSON.stringify(this.remote?.root.userData.salonStaffQA??null);this.canvas.dataset.cameraPose=JSON.stringify({eye:this.camera.position.toArray(),target:this.controls.target.toArray(),fov:this.camera.fov,aspect:this.camera.aspect,far:this.camera.far,fogFar:this.scene.fog instanceof THREE.Fog?this.scene.fog.far:null,quaternion:this.camera.quaternion.toArray(),follow:this.followingPlayer,pair:this.followingPair,place:this.place,inspected:this.inspected,moving:!!this.cameraMove||!!this.heldReframe,maxDistance:this.controls.maxDistance,overviewEye:this.defaultFrame?.position.toArray(),overviewTarget:this.defaultFrame?.target.toArray()});this.canvas.dataset.yardQA=JSON.stringify({homeSwingAngle:this.yard.gardenSwingPivot.rotation.x,lakeDog:{mode:this.lakeDogMode,agility:this.agilityAction,waiting:!!this.agilityWaiting,entered:this.agilityAction!==undefined&&!this.agilityWaiting,exit:this.agilityQAExit,visible:this.pets.verdell.root.visible,position:this.pets.verdell.root.position.toArray(),gesture:this.pets.verdell.currentIdleGesture()},groomContactError:this.remote?.root.userData.groomContactError,groomAction:this.remote?.root.userData.groomAction?.action,groomStage:this.remote?.root.userData.groomAction?groomingStage(this.remote.root.userData.groomAction.action,this.remote.root.userData.groomAction.elapsed??0):undefined,pets:Object.fromEntries(PET_IDS.map(id=>[id,{visible:this.pets[id].root.visible,position:this.pets[id].root.position.toArray(),care:this.pets[id].resortCareQA(),bed:this.pets[id].bedPlacementQA(),motion:this.pets[id].audioMotion(),performance:this.pets[id].performanceQA()}])),resortMedia:this.remote?.root.userData.resortMedia?.id,actors:Object.fromEntries((['vlad','alina'] as const).map(r=>[r,{look:this.actors[r].root.userData.wornLook,body:this.actors[r].bodyPosition(new THREE.Vector3()).toArray(),yaw:this.actors[r].root.rotation.y,pose:this.actors[r].audioMotion().pose,activity:this.actors[r].audioMotion().activity,grove:this.actors[r].audioMotion().activity==='lakeGather'?groveFrame(r,this.actors[r].audioMotion().activityTime):undefined,spaWater:this.remote?.root.userData.spaWaterUsers?.[r],spaMassage:this.remote?.root.userData.spaMassages?.[r],spaShower:this.remote?.root.userData.spaShowers?.[r],station:this.homeTasks.get(r)?.station,homeSwing:this.actors[r].isParkSwing(),wakeStretch144:this.actors[r].wakeStretchQA144(),hookah:this.actors[r].hookahQA(),cigarette:this.actors[r].cigaretteQA(),coffee:this.actors[r].workCoffeeQA(),handheld:this.actors[r].handheldQA(),bedPhone:this.actors[r].bedPhoneQA144(),catToy:this.actors[r].catToyQA(),kitchen:this.actors[r].kitchenQA(),care:this.actors[r].careQA(),salon:this.actors[r].salonQA(),bathPrivacy:this.actors[r].bathPrivacyQA(),drink:this.actors[r].drinkQA(),residentialSeat:this.actors[r].residentialSeatQA(),campServing:this.actors[r].campServingQA(),gamepadGrip:this.actors[r].gamepadGripError(),venueReaction:this.actors[r].root.userData.venueReaction132??null,poolGrip:this.actors[r].poolGripQA(),tableGrip:this.actors[r].tableGripQA(),resortContact:this.place==='resort'?this.actors[r].resortContactQA():undefined,pairStage:this.pairStages.get(r),root:this.actors[r].root.position.toArray(),destination:this.actors[r].walkingDestination()?.toArray()}])),workCoffeeDesk:!!this.workCoffeeCup?.visible,grass:this.yard.landscape.sectors.reduce((n,m)=>n+(m.visible?m.count:0),0)});}
    if(this.place==='home')this.renovationCeilings?.camera(this.camera.position,this.controls.target,this.renovationPreview);
    if(this.visualSeconds-this.lampStamp>.25||this.place!=='home'){
      this.lampStamp=this.visualSeconds;
      this.ownedLampGlow.intensity=0;this.ownedLampGlow.userData.id=null;
      if(this.place==='home'&&this.household){
        let nearest=Infinity;
        const lampDistance=(x:number,z:number)=>this.lightingExperiment==='economy'?economyLampDistance(x,z):Math.hypot(x-this.controls.target.x,z-this.controls.target.z);
        if(this.renovationPreview?.spot){const p=this.renovationPreview.spot,def=FURNITURE_BY_ID.get(this.renovationPreview.sku)!;nearest=0;this.ownedLampGlow.position.set(p.x,p.y+def.height*.8,p.z);this.ownedLampGlow.intensity=9;this.ownedLampGlow.userData.id='preview';}
        for(const [id,l] of this.renovationCeilings?.active??[]){if(l.level<=.04)continue;const distance=lampDistance(l.x,l.z);if(distance>=nearest)continue;nearest=distance;this.ownedLampGlow.position.set(l.x,2.7,l.z);this.ownedLampGlow.intensity=l.level*9;this.ownedLampGlow.userData.id='ceiling:'+id;}
        for(const p of this.household.furnishing.placed){
          const def=FURNITURE_BY_ID.get(p.sku);
          if(def?.shape!=='lamp'||p.lightMode==='off')continue;
          const level=lampLevel(p.lightMode,this.lampNight);
          if(level<=.04)continue;
          const distance=lampDistance(p.x,p.z);
          if(distance>=nearest)continue;nearest=distance;
          this.ownedLampGlow.position.set(p.x,(this.furnishingModels.get(p.id)?.position.y??0)+def.height*.80,p.z);
          this.ownedLampGlow.intensity=level*9;this.ownedLampGlow.userData.id=p.id;
        }
      }
    }
    if(this.place==='home'&&this.lightingExperiment==='economy')economyHomePoint(this.roomGlow,this.cottageLamps?.bedroom,this.ownedLampGlow,this.lampNight);
    if(this.cameraQA)this.canvas.dataset.ceilingQA=JSON.stringify(Object.fromEntries(this.renovationCeilings?.active??[]));
    if(this.cameraQA)this.canvas.dataset.ownedLamp=JSON.stringify({id:this.ownedLampGlow.userData.id,level:this.ownedLampGlow.intensity/9});
    if (this.place === 'home') {
      if(this.household){
        const item=vacuumItem(this.household),v=item&&vacuumState(this.household,item);
        const model=item&&this.furnishingModels.get(item.id),body=this.stableParts.get(model,'Vacuum moving body');
        if(v&&body&&model){
          const active=v.mode==='cleaning'||v.mode==='returning';
          const sampled=active?sampleWalk({from:v.position,path:v.route},Math.min(4,Math.max(0,this.visualSeconds-this.vacuumStamp))*GAME_MINUTES_PER_REAL_SECOND*VACUUM_MODELS[item.sku as VacuumSku].speed):{from:v.position,path:[]};
          const target=model.worldToLocal(this.framePartPosition.set(sampled.from.x,.01,sampled.from.z));
          target.y=0;body.position.copy(target);
          if(sampled.path.length){const next=sampled.path[0];body.rotation.y=Math.atan2(next.x-sampled.from.x,next.z-sampled.from.z)-model.rotation.y;}
          else if(v.mode==='docked')body.rotation.y=0;
        }
      }
      for(const [id,model] of this.frameFurniture){
        const sku=model.userData.sku;
        if(sku==='hobby-workbench'){
          const keys=['buildCottage','buildCar'];
          const active=[...this.hobbyWorks.values()].find(w=>w.id===id);
          const previous=this.household?.familyLife?.displayWorks?.[String(id)];
          const elapsed=active?this.visualSeconds-active.start:Infinity;
          const shown=active?(elapsed>=.35?active.action:undefined):previous;
          for(const key of keys){const result=this.stableParts.get(model,'Hobby result '+key);if(result){result.visible=key===shown;if(result.visible)for(let stage=0;stage<3;stage++){const part=this.stableParts.get(result,'Hobby stage '+stage);if(part)part.visible=elapsed>=[.35,7,17][stage];}}}
          if(this.cameraQA&&Number(this.canvas.dataset.hobbyView)===id)this.canvas.dataset.hobbyResult=shown??'';
        }
        const water=this.stableParts.get(model,'Oasis water surface');
        if(water instanceof THREE.Mesh&&water.material instanceof THREE.ShaderMaterial)updateWater(water.material,this.visualSeconds,1-THREE.MathUtils.smoothstep(this.sun.intensity,.35,1.9));
        const raftV=this.stableParts.get(model,'Oasis float vlad');
        if(raftV){const swim=[...this.poolMotions.entries()].some(([r,p])=>p.mode==='poolSwim'&&this.homeTasks.get(r)?.furnitureId===id);
          for(const r of ['vlad','alina'] as const){const raft=this.stableParts.get(model,'Oasis float '+r);if(raft){raft.position.y=floatBob(this.visualSeconds,r);raft.visible=!swim;}}}
        const ball=this.stableParts.get(model,'Table tennis live ball');if(!ball)continue;
        const h=[...this.homeTasks.values()].find(h=>h.furnitureId===id&&h.pair?.item==='pingPong');
        const playing=this.tennisStarted!==null&&!!h&&[...this.pairStages.values()].some(p=>p.playing&&p.action==='leisureTogether');
        ball.visible=playing;const resting=this.stableParts.get(model,'Table tennis resting equipment');if(resting)resting.visible=!playing;
        if(playing){const f=tennisBall(this.visualSeconds-this.tennisStarted!,h!.pair!.tennisWinner);ball.position.set(f.x,f.y,f.z);}
      }
      for(const id of PET_IDS){const visual=this.feederVisual[id];if(visual?.started===undefined||!this.household)continue;const station=feedingStation(this.household.furnishing,id);const elapsed=this.visualSeconds-visual.started;if(elapsed>=.8||visual.id!==station.item?.id)delete visual.started;
        this.bowlFood[id].forEach((piece,index)=>{const angle=index/PET_BOWL_CAPACITY*Math.PI*2,t=THREE.MathUtils.clamp((elapsed-index*.10)/.42,0,1),arc=1-t*t;piece.position.set(station.point.x+Math.cos(angle)*.075*t+Math.sin(station.yaw)*.12*(1-t),station.foodY+.14*arc,station.point.z+Math.sin(angle)*.075*t+Math.cos(station.yaw)*.12*(1-t));});}
      if(this.bathWashing||this.guestBathWashing)this.homeEffects.dogBath(this.pets.verdell.bathPhase);
      const bathElapsed=this.actors.alina.bathBombSample(this.framePartPosition);if(bathElapsed!==null)this.homeEffects.updateBathCare(bathElapsed,this.framePartPosition);
      this.homeEffects.update(this.visualSeconds);
      this.computerScreens.update(this.visualSeconds);
    }
    this.weather.frame(this.visualSeconds,this.controls.target,this.renderer.getPixelRatio());
    if(this.place==='district')this.district?.animate(this.visualSeconds,this.camera);
    if(this.place==='spa'&&this.remote){
      const guests:{x:number;z:number;yaw:number;station:string}[]=[];
      for(const id of ['vlad','alina'] as const){
        const station=this.remote.root.userData.spaWaterUsers?.[id],actor=this.actors[id];
        if(!station||!actor.root.visible)continue;
        const body=actor.bodyPosition(this.framePartPosition);
        guests.push({x:body.x,z:body.z,yaw:actor.root.rotation.y,station});
      }
      this.remote.root.userData.spaGuests=guests;
    }
    if(this.place==='resort'&&this.remote){const data=this.remote.root.userData;for(const role of ['vlad','alina'] as const){const breakfast=data.resortBreakfasts?.[role];if(!breakfast)continue;const actor=this.actors[role],phase=Math.floor((this.visualSeconds-breakfast.started)/8)%4;if(phase===breakfast.phase)continue;breakfast.phase=phase;const x=RESORT_WATER.pool.x+(role==='vlad'?-1:1)*RESORT_FLOAT_BREAKFAST.offset;if(phase===1||phase===3)actor.playResortDrink(RESORT_DRINKS[phase===1?'coffee':'juice'].color,phase===1,phase===1?'coffee':'juice');else actor.playActivity('eat',new THREE.Vector3(x+(phase===0?-.16:.16),RESORT_WATER.pool.surface+.115,RESORT_FLOAT_BREAKFAST.trayZ-.02),phase===0?'butterCroissant':'fruitSalad',true);}const massageRoof=this.remote.stations.get('resort-massage')?.getObjectByName('resort-massage-roof'),cabanaRoof=this.remote.stations.get('resort-cabana')?.getObjectByName('resort-cabana-roof');const massageActive=(['vlad','alina'] as const).some(role=>this.actors[role].audioMotion().activity==='spaMassage'),cabanaActive=(['vlad','alina'] as const).some(role=>this.homeTasks.get(role)?.pair?.item==='resortCabana');if(massageRoof)massageRoof.visible=!massageActive;if(cabanaRoof)cabanaRoof.visible=!cabanaActive;data.resortMassages=Object.fromEntries((['vlad','alina'] as const).filter(role=>this.actors[role].root.visible&&this.actors[role].audioMotion().activity==='spaMassage').map(role=>[role,'resort-massage']));data.resortCraftFrames=(['vlad','alina'] as const).flatMap(role=>{const actor=this.actors[role],m=actor.audioMotion();if(!actor.root.visible||!isResortCraft(m.activity))return [];const paired=isResortCraft(this.homeTasks.get(role)?.pair?.item),o=this.actors[role==='vlad'?'alina':'vlad'].audioMotion(),t=paired&&o.activity===m.activity?Math.min(o.activityTime,m.activityTime):m.activityTime;return [{role,paired,...resortCraftTimeline(t,m.activity,role,paired)}];});data.resortWaterUsers=(['vlad','alina'] as const).filter(r=>this.actors[r].root.visible&&this.actors[r].audioMotion().activity==='spaSwim').map(r=>{const actor=this.actors[r],f=resortSwimFrame(actor.audioMotion().activityTime,r,actor.root.position.x>6);return {x:f.x,z:f.z,y:actor.root.position.x>6?.10:.235};});data.resortJacuzzi=Object.keys(data.resortJacuzziRoles??{}).length>0;const pivot=this.remote.stations.get('resort-swing')?.getObjectByName('resort-swing-pivot');if(pivot)pivot.rotation.x=((['vlad','alina'] as const).some(r=>this.actors[r].root.visible&&this.actors[r].isParkSwing())||!!this.household&&(()=>{const o=guestOuting(this.household!);return o?.place==='park'&&o.station==='park-swing'&&o.phase==='meeting'&&this.neighborMinute>=o.arriveAt+1;})())?Math.sin(this.visualSeconds*1.7)*.15:0;}
    const salon=this.remote?.root.userData.salonAction;if(salon?.clock){salon.elapsed=advanceActiveVisualClock(salon.clock,now,this.paused);this.actors[salon.role as CharacterId].syncSalonElapsed(salon.elapsed);}
    if(this.place==='cafe'&&this.remote&&this.household){
      this.remote.root.userData.cafeClaimed=(['vlad','alina'] as const).filter(r=>this.actors[r].audioMotion().activity==='eat');
      const guests:Partial<Record<CafeServiceGuest,string>>={},blocked=new Set<string>();const outing=guestOuting(this.household);const orders:Partial<Record<CafeServiceGuest,import('../shared/locations').CafeOrder>>={...this.household.world.cafe};if(outing?.place==='cafe'){blocked.add(outing.station);const side=outing.role==='alina'?'guest-vlad':'guest-alina';if(outing.phase==='meeting'){guests[side]=outing.station;const order=outing.order;if(order&&this.neighborMinute<order.until)orders[side]={item:order.item,table:outing.station,orderedAt:order.orderedAt,readyAt:order.readyAt,pickedUp:false};}}if(this.household.guestVisits?.secondOuting?.place==='cafe')blocked.add(this.household.guestVisits.secondOuting.station);for(const order of townCafeOrders(this.household,this.neighborMinute)){
        const key=(['guest-vlad','guest-alina'] as const).find(id=>!guests[id]&&!orders[id]);
        if(!key)break;
        guests[key]=order.table;orders[key]=order;blocked.add(order.table);
      }
      this.remote.root.userData.cafeOrders=orders;
      for(const r of ['vlad','alina'] as const){if(this.household.world.places[r]!=='cafe')continue;const seat=cafeSeatAt(this.household,r),order=this.household.world.cafe[r],actor=this.actors[r],goal=actor.walkingDestination();if(seat)guests[r]=seat.id;if(order?.table)blocked.add(order.table);for(const station of STATIONS.cafe){if(station.action.kind!=='dine')continue;const near=(p:{x:number;z:number})=>Math.hypot(p.x-station.center.x,p.z-station.center.z)<1.9;if(near(actor.root.position)||goal&&near(goal)||seat?.id===station.id)blocked.add(station.id);}}
      this.remote.root.userData.cafeGuests=guests;this.remote.root.userData.cafeBlockedTables=[...blocked];
    }
    if(this.place==='fitness'&&this.remote){const data=this.remote.root.userData;data.fitnessCoachTargets=Object.fromEntries(this.fitnessCoachTargets);data.fitnessMinute=this.household?clockMinutes(this.household.clock):720;const blocked=new Set<string>(this.fitnessCoachTargets.values());for(const r of ['vlad','alina'] as const){const a=this.actors[r];if(!a.root.visible)continue;const goal=a.walkingDestination();for(const station of STATIONS.fitness){if(station.action.kind!=='fitness')continue;const near=(p:{x:number;z:number})=>Math.hypot(p.x-station.center.x,p.z-station.center.z)<1.9;if(near(a.root.position)||goal&&near(goal))blocked.add(station.id);}}data.fitnessBlocked=[...blocked];data.fitnessPeople=(['vlad','alina'] as const).filter(r=>this.actors[r].root.visible).map(r=>{const p=this.actors[r].root.position;return {x:p.x,z:p.z};});}
    if(this.place==='market'&&this.remote){const data=this.remote.root.userData;data.marketMinute=this.household?clockMinutes(this.household.clock):720;data.marketPeople=(['vlad','alina'] as const).filter(r=>this.actors[r].root.visible).flatMap(r=>{const a=this.actors[r],p=a.root.position,goal=a.walkingDestination();return [{x:p.x,z:p.z},...(goal?[goal]:[])];});const outing=this.household?guestOuting(this.household):undefined;if(outing?.place==='venue'){const p=outingVisualPose(outing,this.neighborMinute);if(p)data.arenaPeople.push({x:p.x,z:p.z});}}
    if(this.place==='venue'&&this.remote){const data=this.remote.root.userData;data.arenaMinute=this.household?clockMinutes(this.household.clock):720;data.arenaPeople=(['vlad','alina'] as const).filter(r=>this.actors[r].root.visible).flatMap(r=>{const a=this.actors[r],p=a.root.position,goal=a.walkingDestination();return [{x:p.x,z:p.z},...(goal?[goal]:[])];});}
    if(this.place==='work-clinic'&&this.remote){this.remote.root.userData.healthVetVisit=!!this.household?.world.vetVisit;this.remote.root.userData.healthPetReady=this.vetTable?.phase==='exam';}
    if(this.place==='coffeehouse'&&this.remote&&this.household){this.remote.root.userData.coffeehouseHousehold=this.household;this.remote.root.userData.coffeehouseMinute=this.neighborMinute;if(this.cameraQA)this.canvas.dataset.coffeehouseBaristaQA=JSON.stringify(this.remote.root.userData.coffeehouseBaristaQA??null);}
    if(this.place==='pub'&&this.remote&&this.household)this.remote.root.userData.pubHousehold=this.household;
    this.remote?.animate?.(this.visualSeconds);
    if(this.place==='cafe'&&this.remote&&this.household)this.syncCafeServings(this.household);
    if(this.place==='fitness'&&this.remote){
      const roles=['vlad','alina'] as const;
      for(const [id,group] of this.remote.stations){
        const belt=this.stableParts.get(group,'PULSE belt'),crank=this.stableParts.get(group,'PULSE crank'),stack=this.stableParts.get(group,'PULSE stack');
        const station=stationById('fitness',id)!;
        if(station.action.kind!=='fitness'||!belt&&!crank&&!stack&&!group.userData.fitnessGrip&&!group.userData.fitnessCross&&!['elliptical','stepper'].includes(station.action.facility))continue;
        const role=roles.find(r=>{const actor=this.actors[r],pos=approachFor(station,r);return actor.root.visible&&actor.audioMotion().activity?.startsWith('gym')&&Math.hypot(actor.root.position.x-pos.x,actor.root.position.z-pos.z)<.75;});
        const visitor=!role&&this.remote.root.userData.fitnessVisitorQA?.some((v:{station?:string;phase:string})=>v.station===id&&v.phase==='exercise');
        const t=role?this.actors[role].audioMotion().activityTime:visitor?this.visualSeconds:0;
        animateFitnessGrip(group,station.action.facility,t,!!role);
        if(role){const points=fitnessGripPoints(station,t);if(points)this.actors[role].syncFitnessGrip(points);}
        if(belt)belt.position.z=-(t*.52%.18);
        if(crank)crank.rotation.x=t*5;
        if(stack)stack.position.y=role?(.5+.5*Math.sin(t*2.8))*.20:0;
      }
    }
    if(this.place==='home')this.yard.gardenSwingPivot.rotation.x=this.homeSwingAngle144;
    if(this.place==='park'&&this.remote){
      const pivot=this.stableParts.get(this.remote.stations.get('park-swing'),'Leisure swing pivot');
      if(pivot)pivot.rotation.x=(['vlad','alina'] as const).some(r=>this.actors[r].root.visible&&this.actors[r].isParkSwing())?Math.sin(this.visualSeconds*1.7)*.15:0;
      const fire=this.remote.stations.get('park-fire')?.userData.fire;
      if(fire){fire.userData.setLit(!!this.household&&(this.household.world.campLitUntil??0)>clockMinutes(this.household.clock));fire.userData.animate(this.visualSeconds);}
      const shuttle=this.stableParts.get(this.remote.stations.get('park-badminton'),'Park shuttlecock');
      if(shuttle){const o=this.household?guestOuting(this.household):undefined;shuttle.visible=!!o?.badminton||this.badmintonStarted!==null&&[...this.pairStages.values()].some(p=>p.action==='parkBadminton'&&p.playing);if(shuttle.visible){const f=o?.badminton?badmintonShuttle(Math.max(0,(this.neighborMinute-o.badminton.startedAt)/GAME_MINUTES_PER_REAL_SECOND),o.badminton.winner):badmintonShuttle(this.visualSeconds-this.badmintonStarted!,this.homeTasks.get('vlad')?.pair?.badmintonWinner??this.homeTasks.get('alina')?.pair?.badmintonWinner);shuttle.position.set(f.x,f.y,f.z);shuttle.quaternion.setFromUnitVectors(this.frameDown,this.frameShuttleDirection.set(f.dx,f.dy,f.dz).normalize());}}
    }
    // Distant resident silhouettes use the same animated vertices with a
    // precomputed reduced index. Close-up, inspection, fitting and photos
    // always use the authored full detail. No simplification runs on phones.
    const overviewEnabled=this.perfQA?this.canvas.dataset.qaResidentOverview==='on':!!this.viewport?.compact&&!this.graphics.full&&!this.cameraQA&&!(diagnostics.enabled&&this.overviewOff);
    if(this.household&&overviewEnabled&&!this.overviewStarted){
      this.overviewStarted=true;void loadResidentOverview().then(data=>{
        this.residentOverview={vlad:new ResidentOverview(this.actors.vlad.root),alina:new ResidentOverview(this.actors.alina.root)};
        for(const role of ['vlad','alina'] as const)this.residentOverview[role].setIndices(data[role]);
      }).catch(()=>{/* Optional detail asset: retain full models on failure. */});
    }
    if(this.residentOverview)for(const role of ['vlad','alina'] as const){
      const model=this.residentOverview[role],before=model.isFar;
      model.update(this.camera,this.canvas.clientHeight,overviewEnabled&&this.place==='home'&&!this.fittingStage&&!this.inspected&&!this.photoRequest);
      if(diagnostics.enabled&&before!==model.isFar){const r=model.report;diagnostics.event('residentDetail',role==='vlad'?1:2,Number(r.far),r.full,r.current);}
    }
    const batchEnabled=this.perfQA?this.canvas.dataset.qaStaticBatches==='on':!!this.viewport?.compact&&!this.graphics.full&&!this.cameraQA&&!this.staticBatchesOff;
    if(batchEnabled&&this.household&&!this.staticHomeBatches&&this.place==='home')this.staticHomeBatches=new StaticHomeBatches(this.homeScene,this.staticBatchRoots);
    this.staticHomeBatches?.update(batchEnabled&&this.place==='home'&&!this.fittingStage&&!this.inspected&&!this.renovationPreview&&!this.furnishingGhost&&!this.buildBrowsing&&!this.photoRequest&&this.camera.position.distanceTo(this.controls.target)>22);
    if(this.staticHomeBatches&&diagnostics.enabled){const r=this.staticHomeBatches.report;if(r.savedCalls!==this.lastStaticBatchCalls){this.lastStaticBatchCalls=r.savedCalls;diagnostics.event('staticBatch',r.savedCalls,r.active,r.sourceMeshes,r.batches);}}
    const drawStarted=diagnostics.start();
    const qaDrawStarted=this.perfQA?performance.now():0;
    try {
      if(this.fittingStage){
        const canvas=this.canvas.getBoundingClientRect();
        const panel=document.querySelector('.clothes-fitting-panel')?.getBoundingClientRect();
        this.fittingStage.frame(canvas.width,canvas.height,panel?(panel.top-canvas.top)/canvas.height:.64);
        this.renderer.render(this.fittingStage.scene,this.fittingStage.camera);
      }else {
        if(diagnostics.enabled){
          this.gpuFrameProbe??=new GpuFrameProbe(this.renderer.getContext() as WebGL2RenderingContext,(us,phase,quality,pixels)=>diagnostics.event('gpuFrame',us,phase,quality,pixels),supported=>diagnostics.event('gpuProbe',Number(supported)));
          const phase=this.place==='home'&&this.lastDayPhase?['night','morning','day','evening'].indexOf(this.lastDayPhase)+1:0;
          this.gpuFrameProbe.begin(now,true,phase,this.quality==='low'?1:this.quality==='standard'?2:3,this.canvas.width*this.canvas.height);
        }else if(this.gpuFrameProbe){this.gpuFrameProbe.begin(now,false,0,0,0);this.gpuFrameProbe=undefined;}
        if(this.place==='home')this.gardenArt?.cutaway(this.camera.position);
        if(this.cameraQA&&this.canvas.dataset.residentialView){
          this.applyResidentialView(this.canvas.dataset.residentialView);
          delete this.canvas.dataset.residentialView;
        }
        if(this.cameraQA&&isResidentialPlace(this.place))this.canvas.dataset.residentialCamera=JSON.stringify({eye:this.camera.position.toArray(),target:this.controls.target.toArray(),fov:this.camera.fov,aspect:this.camera.aspect,far:this.camera.far,quaternion:this.camera.quaternion.toArray(),moving:!!this.cameraMove});
        this.remote?.residentialArt?.cutaway(this.camera.position,this.controls.target);
        if(this.place===SEA_PLACE&&this.remote?.seaArt){
          const art=this.remote.seaArt;
          if(this.cameraQA&&this.canvas.dataset.seaView){
            const name=this.canvas.dataset.seaView as Parameters<World['seaCamera']>[0];
            delete this.canvas.dataset.seaView;this.canvas.dataset.seaViewPending=name;this.seaCamera(name);
          }else if(this.cameraQA&&this.canvas.dataset.seaViewPending&&!this.cameraMove){
            this.canvas.dataset.seaViewSettled=this.canvas.dataset.seaViewPending;delete this.canvas.dataset.seaViewPending;
          }
          art.cutaway(this.camera.position,this.controls.target,this.rentalRoofHidden);
          art.update(this.visualSeconds,this.camera,this.household??undefined,this.seaActivities.frames,this.quality==='low',this.seaActivities.media());
          const local=this.seaActivities.frames[this.localRole]?.frame;
          const submerged=this.camera.position.y<-.31;
          if(this.scene.fog instanceof THREE.Fog){
            this.scene.fog.near=submerged?1.4:94;
            this.scene.fog.far=submerged?23:185;
            if(submerged)this.scene.fog.color.setHex(0x246374);
            else this.scene.fog.color.copy(this.scene.background as THREE.Color);
          }
          gameAudio.setSea({shore:Math.max(0,1-Math.abs(this.controls.target.z-3.5)/27),underwater:submerged,
            engine:local?.prop?.kind==='ski'?1:local?.prop?.kind==='yacht'?2:0,wake:local?.wake??0,splash:local?.splash??0});

          if(this.cameraQA)this.canvas.dataset.seaQA=JSON.stringify({assets:art.count(),frames:this.seaActivities.frames,underwater:submerged,reef:art.reefStats(),life:art.lifeStats(),pets:PET_IDS.map(id=>({id,x:this.pets[id].root.position.x,z:this.pets[id].root.position.z,mode:this.seaPetModes[id],...this.pets[id].performanceQA()})),drinks:{vlad:this.actors.vlad.drinkQA(),alina:this.actors.alina.drinkQA()},actors:{vlad:this.actors.vlad.bodyPosition(new THREE.Vector3()).toArray(),alina:this.actors.alina.bodyPosition(new THREE.Vector3()).toArray()}});
        }
        if(this.place==='snow-valley'&&this.remote?.snowArt){
          const art=this.remote.snowArt;
          art.cutaway(this.camera.position,this.controls.target,this.rentalRoofHidden);
          art.update(this.visualSeconds,this.household??undefined,this.snowSportFrames,this.lastDayPhase==='night'||this.lastDayPhase==='evening');
          const contacts:Record<string,unknown>={};
          for(const role of ['vlad','alina'] as const){
            const sport=this.snowSportFrames[role],actor=this.actors[role];
            const other=this.actors[role==='vlad'?'alina':'vlad'];
            if(sport?.action==='snowSnowball'){
              const frame=snowBallFrame(role,sport.elapsed,sport.paired);
              const palm=actor.snowPalm(1,this.framePartPosition);
              const target=sport.paired?other.snowShoulder(0,new THREE.Vector3()):new THREE.Vector3(SNOW_LAYOUT.snow.x-snowLane(role)*1.48,.65,SNOW_LAYOUT.snow.z+.31);
              target.y-=.20;
              art.snowThrow(role,frame,palm,target);
            }else art.snowThrow(role);
          }
          for(const role of ['vlad','alina'] as const){
            const actor=this.actors[role],sport=this.snowSportFrames[role],scale=snowSkateScale(role);
            if(sport?.action==='snowSkate'&&snowSkateActive(sport.elapsed)){
              actor.snowIceSupport(SNOW_ICE.surface+(SNOW_SKATE_CONTACT.ankle-SNOW_SKATE_CONTACT.blade)*scale);
              const heights:number[]=[];
              for(const [index,skate] of art.skateModels[role].entries()){
                if(!skate.visible)continue;
                actor.skiAnkle(index,skate.position);skate.position.y-=SNOW_SKATE_CONTACT.ankle*scale;
                skate.rotation.y=actor.root.rotation.y;
                if(this.cameraQA)heights.push(skate.position.y+SNOW_SKATE_CONTACT.blade*scale-SNOW_ICE.surface);
              }
              if(this.cameraQA)contacts[role]={bladeClearance:heights};
            }
            if(sport?.action==='snowTube'&&snowTubeStage(sport.elapsed,sport.tubeRun).seated>.96&&(sport.spill??0)<.05){
              const pitch=snowTubeFrame(role,sport.elapsed,sport.tubeRun).pitch;
              const errors:number[]=[];
              for(const hand of [0,1] as const){
                const grip=this.framePartPosition.set(hand===0?-SNOW_TUBE_CONTACT.gripX:SNOW_TUBE_CONTACT.gripX,SNOW_TUBE_CONTACT.gripY,SNOW_TUBE_CONTACT.gripZ)
                  .applyAxisAngle(new THREE.Vector3(1,0,0),pitch).applyAxisAngle(new THREE.Vector3(0,1,0),sport.yaw).add(sport.position);
                actor.snowLinkHand(hand,grip.clone());
                if(this.cameraQA)errors.push(actor.snowPalm(hand,new THREE.Vector3()).distanceTo(grip));
              }
              if(this.cameraQA)contacts[role]={gripError:errors};
            }
          }
          const v=this.snowSportFrames.vlad,a=this.snowSportFrames.alina;
          if(v?.action==='snowSkate'&&a?.action==='snowSkate'&&v.paired&&a.paired&&snowSkateActive(v.elapsed)&&snowSkateActive(a.elapsed)){
            const vh=snowInnerHand({x:v.position.x,z:v.position.z,yaw:v.yaw},a.position);
            const ah=snowInnerHand({x:a.position.x,z:a.position.z,yaw:a.yaw},v.position);
            const midpoint=this.actors.vlad.snowShoulder(vh,this.framePartPosition).lerp(this.actors.alina.snowShoulder(ah,new THREE.Vector3()),.5);
            midpoint.y-=.37;
            this.actors.vlad.snowLinkHand(vh,midpoint.clone());
            this.actors.alina.snowLinkHand(ah,midpoint.clone());
            if(this.cameraQA)contacts.pair={hands:[vh,ah],gap:this.actors.vlad.snowPalm(vh,new THREE.Vector3()).distanceTo(this.actors.alina.snowPalm(ah,new THREE.Vector3()))};
          }
          if(this.cameraQA&&this.canvas.dataset.snowView){
            const name=this.canvas.dataset.snowView as Parameters<World['snowCamera']>[0];
            delete this.canvas.dataset.snowView;this.snowCamera(name);
          }
          if(this.cameraQA)this.canvas.dataset.snowValleyQA=JSON.stringify({assets:this.remote.root.userData.snowAssets,actions:Object.fromEntries(this.snowSessions),frames:this.snowSportFrames,contacts,
            sleeping:Object.fromEntries((['vlad','alina'] as const).filter(role=>this.actors[role].isSleeping()).map(role=>[role,this.actors[role].sanitaryQA()])),
            camera:{pair:this.followingPair,solo:this.snowFocusRole}});
        }
        try{this.renderer.render(this.scene,this.camera);}finally{this.gpuFrameProbe?.end();}
        if(this.cameraQA&&this.place==='market'){
          const rect=this.canvas.getBoundingClientRect();
          const points=(['market-baskets','market-trolleys'] as const).map(id=>{
            const station=stationById('market',id)!;
            const v=new THREE.Vector3(station.center.x+(id==='market-trolleys'?-.23:0),id==='market-baskets'?.38:.63,station.center.z).project(this.camera);
            return {id,screen:[rect.left+(v.x+1)*rect.width/2,rect.top+(1-v.y)*rect.height/2]};
          });
          this.canvas.dataset.marketCarrierQA=JSON.stringify({carrier:this.marketBasketSelected?'basket':this.marketTrolleyMode?'trolley':null,
            taking:!!this.marketCarrierPickup,basketVisible:!!this.cart?.visible,trolleyVisible:!!this.marketTrolleyModel?.root.visible,partnerBasket:!!this.marketPartnerBasket?.root.visible,partnerTrolley:!!this.marketPartnerTrolley?.root.visible,points,
            basketStock:this.remote?.stations.get('market-baskets')?.getObjectByName('Entrance basket 2')?.visible,
            trolleyStock:this.remote?.stations.get('market-trolleys')?.getObjectByName('Entrance trolley 0')?.visible});
        }
        // Camera-QA only: take the actual rendered frame, not a delayed browser screenshot.
        if(this.cameraQA&&this.place===SEA_PLACE&&this.canvas.dataset.seaCapturePhases){
          const frame=this.seaActivities.frames.vlad?.frame;
          if(frame){
            const phases=JSON.parse(this.canvas.dataset.seaCapturePhases) as {name:string;pose:string;from:number;to:number}[];
            const captured=JSON.parse(this.canvas.dataset.seaCaptured??'{}') as Record<string,unknown>;
            const phase=phases.find(p=>!captured[p.name]&&frame.pose===p.pose&&frame.progress>=p.from&&frame.progress<=p.to);
            if(phase){captured[phase.name]={image:this.canvas.toDataURL('image/jpeg',.92),sea:JSON.parse(this.canvas.dataset.seaQA??'{}'),camera:JSON.parse(this.canvas.dataset.cameraPose??'{}')};this.canvas.dataset.seaCaptured=JSON.stringify(captured);}
          }
        }
        if(this.cameraQA&&this.place==='petshop'&&this.canvas.dataset.petCheckoutView==='close'&&this.impulseCue){
          const t=this.visualSeconds-this.impulseCue.start,phase=impulseReceiptPhase(t);
          const key=phase==='card'?'Card':phase==='receipt'?'Receipt':'Box';
          const sample=phase==='card'?.40:phase==='receipt'?1.48:2.52;
          if(t>=sample&&!this.canvas.dataset['shopFrame'+key]){
            this.canvas.dataset['shopPhase'+key]=this.canvas.dataset.shopReceiptQA;
            this.canvas.dataset['shopFrame'+key]=this.canvas.toDataURL('image/png');
          }
        }
        if(this.cameraQA&&this.place==='work-clinic'&&this.canvas.dataset.healthView==='close'&&this.vetTable?.phase==='exam'&&!this.canvas.dataset.healthExamFrame){this.canvas.dataset.healthExamFrame=this.canvas.toDataURL('image/png');}
        this.finishPhoto();
      }
      diagnostics.duration('draw',drawStarted);
      if(this.graphics.android && !this.graphicsChecked && now - this.graphicsStartedAt > 4000){
        const gl=this.renderer.getContext();
        const actual=gl.getContextAttributes();
        const css=this.canvas.getBoundingClientRect();
        this.canvas.dataset.gpuReport=JSON.stringify({
          browser:this.graphics.firefox?'Firefox':this.graphics.webview?'Android WebView':'Chromium',safe:this.graphics.safe,full:this.graphics.full,
          dpr:window.devicePixelRatio,css:[Math.round(css.width),Math.round(css.height)],
          canvas:[this.canvas.width,this.canvas.height],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          aa:actual?.antialias,ratio:this.renderer.getPixelRatio(),quality:this.quality
        });
      }
      if (this.graphics.android && !this.graphicsChecked && now - this.graphicsStartedAt > 4000) {
        this.graphicsChecked = true;
        const gl = this.renderer.getContext();
        if (gl.isContextLost()) {
          this.graphicsLost = true;
          showGraphicsProblem(this.canvas, 'Android потерял графический контекст.');
        } else if (!this.renderer.info.render.calls ||
            isBlankGraphicsFrame(gl, this.canvas.width, this.canvas.height)) {
          showGraphicsProblem(this.canvas, 'Браузер не выводит кадры 3D-сцены.');
        }
      }
    } catch (error) {
      this.graphicsLost = true;
      diagnostics.event('error');
      console.error('WebGL rendering failed', error);
      showGraphicsProblem(this.canvas, 'Видеодрайвер прервал отрисовку.');
    }
    const qaLightChanged=this.perfQA&&this.qaLightMinute!==this.qaRenderedLightMinute;
    if(this.perfQA&&(qaLightChanged||now-this.lastPerfReport>=500)){
      const qaEnd=performance.now();
      this.lastPerfReport=now;
      const info=this.renderer.info;
      const devices:{id:string;selected:boolean}[]=[];
      this.homeScene.traverse(o=>{if(typeof o.userData.electronicsId==='string'&&o.name==='Device '+o.userData.electronicsId)devices.push({id:o.userData.electronicsId,selected:o.visible});});
      const lights:Record<string,number>={},lit:Record<string,number>={};
      this.scene.traverseVisible(o=>{if(o instanceof THREE.Light){lights[o.type]=(lights[o.type]??0)+1;if(o.intensity>0)lit[o.type]=(lit[o.type]??0)+1;}});
      const submitted:Record<string,{calls:number;triangles:number}>={};
      if(this.place==='home'&&!this.fittingStage){
        const list=this.renderer.renderLists.get(this.scene,0);
        for(const item of [...list.opaque,...list.transparent,...list.transmissive]){
          if(!(item.object instanceof THREE.Mesh)||!item.geometry)continue;
          let kind='other';for(let p:THREE.Object3D|null=item.object;p&&p!==this.scene;p=p.parent){
            if(p===this.actors.vlad.root||p===this.actors.alina.root){kind='residents';break;}
            if(p===this.pets.verdell.root||p===this.pets.simba.root){kind='pets';break;}
            if(p===this.familyCar||p===this.miniCar){kind='cars';break;}
            if(p===this.yard.night||p===this.yard.night.parent){kind='yard';break;}
          }
          const g=item.geometry,group=item.group as unknown as {start:number;count:number}|null,available=g.index?.count??g.getAttribute('position').count;
          const count=Math.max(0,Math.min(available,g.drawRange.start+g.drawRange.count,group?group.start+group.count:available)-Math.max(g.drawRange.start,group?.start??0));
          const passes=item.material.transparent&&item.material.side===THREE.DoubleSide&&!item.material.forceSinglePass?2:1;
          const row=submitted[kind]??={calls:0,triangles:0};row.calls+=passes;row.triangles+=Math.floor(count/3)*passes*(item.object instanceof THREE.InstancedMesh?item.object.count:1);
        }
      }
      const list=this.renderer.renderLists.get(this.scene,0);
      const activeMaterials=new Set([...list.opaque,...list.transparent,...list.transmissive].map(entry=>entry.material)).size;
      const report={activeMaterials,place:this.place,revision:this.household?.revision,lightMinute:this.qaLightMinute,devices,geometries:info.memory.geometries,textures:info.memory.textures,submitted,
        calls:info.render.calls,triangles:info.render.triangles,sceneSwitchMs:this.lastSceneSwitchMs,sceneSwitches:this.sceneSwitches,programs:info.programs?.length??0,models:[...this.furnishingModels].map(([id,m])=>[id,m.uuid]),
        lights,lit,homePoint:this.place==='home'?{position:this.roomGlow.position.toArray(),intensity:this.roomGlow.intensity,distance:this.roomGlow.distance,color:this.roomGlow.color.getHex()}:null,lightingExperiment:this.lightingExperiment,staticBatches:this.staticHomeBatches?.report??null,residentOverview:this.residentOverview?{vlad:this.residentOverview.vlad.report,alina:this.residentOverview.alina.report}:null,programDetails:info.programs?.map(p=>({id:p.id,name:p.name,usedTimes:p.usedTimes})),weather:this.weather.visualKind,quality:this.quality,buffer:[this.canvas.width,this.canvas.height],cpuFrameMs:qaEnd-now,renderAndChecksMs:qaEnd-qaDrawStarted};
      this.canvas.dataset.resourceReport=JSON.stringify(report);
      if(qaLightChanged){this.qaRenderedLightMinute=this.qaLightMinute;this.canvas.dataset.firstLightFrame=JSON.stringify(report);}
    }
    if(diagnostics.enabled){
      if(!this.graphicsLost&&this.place==='home'&&!this.fittingStage&&this.lastDayPhase&&
         (now-this.lastHomeLightReport>=3000||this.lastDayPhase!==this.lastHomeLightPhase||this.quality!==this.lastHomeLightQuality)){
        this.lastHomeLightReport=now;this.lastHomeLightPhase=this.lastDayPhase;this.lastHomeLightQuality=this.quality;
        diagnostics.event('homeLight',['night','morning','day','evening'].indexOf(this.lastDayPhase)+1,this.lampNight*100,this.canvas.width*this.canvas.height,this.quality==='low'?1:this.quality==='standard'?2:3);
      }
      diagnostics.duration('frameWork',now,40);
    }
    if(!this.graphicsLost)this.onRenderedFrame?.(now, this.renderer.info.render.calls, this.renderer.info.render.triangles,this.fittingStage?'fitting':this.place);
  };
}
