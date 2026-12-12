import {ambientChatView} from './shared/ambientChat138';
import {contactLifeStories} from './shared/lifeStoryBook138';
import {groupThreadView,groupThreadParty} from './shared/groupThread138';
import {isResidentialPlace,residentialContact,RESIDENTIAL_EXIT,RESIDENTIAL_LOTS,RESIDENTIAL_STYLES,residentialGate,residentialPlace,residentialVisitorSeats,residentialPlan} from './shared/residentialHomes';
import {residentialOwnerStatus,residentialVisitDenial,residentialSeatAt,residentialCompany,residentialSeatBesidePartner} from './shared/residentialLife134';
import {CLOSE_CONTACT_IDS,contactProfile} from './shared/closeContacts125';
import {GROUP_TOPICS} from './shared/contactGroup128';
import {pubSeated,pubOrderDenial,pubOpen,pubPresentGuests,pubInviteDenial,pubGuestOrderDenial,pubHasOutstanding,isPubSharedItem,pubFriendTopics,pubExtendDenial,pubPairTopic,pairPending,type PubMenuId} from './shared/pubService129';
import {PUB_BEERS,PUB_FOOD,PUB_WATER,PUB_TABLES,isPubTable,pubItem} from './shared/pub129';
import {COFFEEHOUSE_PAIR_TOPICS,coffeehousePairTopic,COFFEEHOUSE_TOPICS} from './shared/coffeehouseTopics136';
import {coffeehousePairPending,coffeehouseSeated,coffeehouseInviteDenial,coffeehouseOrderDenial,coffeehouseOutstanding,coffeehousePresent} from './shared/coffeehouseService136';
import {COFFEEHOUSE_TABLES,isCoffeehouseTable} from './shared/coffeehouseLayout136';
import {coffeehouseOpen,coffeehouseItem,COFFEEHOUSE_BEANS,type CoffeehouseBeanId,type CoffeehouseItemId,COFFEEHOUSE_COFFEE,COFFEEHOUSE_TEA,COFFEEHOUSE_DESSERTS} from './shared/coffeehouse136';
import {HOLIDAY_GOODS,isHolidayGood,holidayOwned,pendingHoliday} from './shared/holidayDecor124';
import {GROVE_GOODS,MUSHROOMS,MUSHROOM_IDS,emptyGrove,grovePurchaseDenial,groveRecipeDenial,type GroveGood} from './shared/lakeGrove';
import {SEA_ACTIONS,SEA_COTTAGE_PRICE,seaEntryPrice,SEA_PAIRS,SEA_PLACE,SEA_SHELLS,SEA_SITES,seaAction,seaCottage,seaGuest,seaPrice,seaStation,seaTan,type SeaAction} from './shared/seaBreeze';
import {isGift,giftCount,pendingGifts,GIFT_LIMIT} from './shared/gifts';
import {feederModel} from './shared/petFeeders';
import {cancelWellnessPurchase,chooseFitnessPurchase,confirmWellnessPurchase,wellnessDate} from './wellnessPurchaseUI';
import type {ImpulseDemoSelection} from './game/ImpulseDemo107';
import {SNOW_PASSES,SNOW_ACTIONS,SNOW_PAIR_ACTIONS,SNOW_LAYOUT,SNOW_MENU,snowAccess,snowActivity,snowMeal,snowNeedsDog,snowNextMeal,snowStation,type SnowAction,type SnowPass,type SnowMenuItem} from './shared/snowValley';
import { gardenPanel } from './gardenUI';
import {placeIcons,prependIcon} from './uiIcons';
import {taxiOnlyReturn,pubDrivingDenied,drivingOwnCar} from './shared/taxi130';
import {WALK_DESTINATIONS,CAR_LOCAL,carDestinations,returnByCar,walkingAvailable,travelBusy,carApproachAvailable,travelGroups,TRAVEL_SHORT_NAMES,type TravelFilter} from './shared/travelMenu';
import {recipeAvailability,holidayRecipeOpen} from './shared/recipeAvailability';
import {isHomeConsumable,isCigarette,cigaretteCraving,homeAlcoholCount} from './shared/homeConsumables';
import {DEV_STUDIO_EXPANSION_PRICE,DEV_STUDIO_EXPANSION_REQUIREMENTS,DEV_STUDIO_HIRE,devStudioExpansionProgress,devStudioExpansionDenial,devStudioHireDenial,devStudioTaskPrice,DEV_STUDIO_TEAM,devStudioHelpDenial,type DevStudioSpecialist,DEV_STUDIO_EQUIPMENT,devStudioSpeed,devStudioEquipmentDenial,devStudioPreparationMinutes,type DevStudioEquipment} from './shared/devStudio';
import {pendingIncident,chosenIncident,contractById,type FlagshipCommand} from './shared/flagship';
import {decisionSkillNeed} from './shared/flagshipSkills';
import {devModule,devTests,devActionDenial,devEffects,type DevAction} from './shared/devWorkspace';
import {GROOM_SERVICES,groomingDenial} from './shared/grooming';
import {renovationLampSpots} from './shared/renovationPlacement';
import {COVERINGS,ROOMS,coveringById,compatible,renovationQuote,installedRenovation,FIXTURE_LABELS,type RoomId,type SurfaceKind,type RenovationPreview} from './shared/renovation';
import {resortPetPortions,RESORT_FEEDER_CAPACITY,RESORT_PASSES,RESORT_PAIR_REST,RESORT_MEALS,RESORT_ACTIONS,RESORT_GRILL,RESORT_DRINKS,RESORT_MEDIA,resortService,resortAlcoholCount,resortSwimDenial,isResortCraft,type ResortGrill,resortAccess,resortMealKey,resortRestBase,isResortMassage,RESORT_MASSAGES,resortFloatingDenial,RESORT_FLOAT_BREAKFAST,type ResortPass,type ResortAction} from './shared/resort';
import {LAKE_PASSES,LAKE_TENTS,LAKE_RODS,LAKE_BAIT,LAKE_REST,LAKE_CARE,LAKE_LEISURE,lakeCanSwim,lakeNeedsFish,lakeCampFor,LAKE_FISH,FISH_ACTIONS,fishLabel,freshFish,type LakeFishAction,LAKE_MEALS,LAKE_MEAL_ACTIONS,type LakeMealAction,lakeAccess,type LakePass,type LakeTent,type LakeRod} from './shared/lake';
import {DOG_AGILITY,AGILITY_ACTIONS,agilityReady,agilityConfidence} from './shared/dogAgility';
import {PET_TOYS,toyProduct,toyOwned} from './shared/petToys';
import { PURCHASABLE_FURNITURE } from './shared/furniture';
import { PET_SHOP_FOOD,petFoodProduct,petFoodBenefit,FOOD_REACTIONS,DOG_LEASHES,dogLeashProduct } from './shared/petShop';
import {SPEAKER_MODELS,type SpeakerSku} from './shared/speakerCatalog';
import {VACUUM_MODELS,isVacuumSku,type VacuumSku} from './shared/vacuumCatalog';
import { ELECTRONICS, electronicsFor, electronicsBenefit, electronicsComparison, installedElectronics, type ElectronicsId } from './shared/electronics';
import { qualityLabel } from './shared/foodQuality';
import { JOBS, type JobId } from './shared/jobs';
import { PREVIEW_LOOKS, defaultWardrobe, outfitPrice, contextualLook, OUTFIT_CONTEXTS, OUTFIT_LABELS, WARDROBE_GROUPS, WARDROBE_GROUP_LABELS, wardrobeGroupForLook, wardrobePiecesForLook, wardrobePieceLabel, wardrobePieceLook, currentWardrobePieces, contextualOutfitChoices, type WardrobeGroup, type WardrobeSlot } from './shared/previewWardrobe';
import { PICNIC_BASKET_PRICE, PICNIC_CAPACITY, picnicPortions, picnicName } from './shared/picnic';
import { CAMP_RECIPES, type CampRecipe, campIngredients } from './shared/park';
import type { LocalActivity } from './shared/locations';
import { CAFE_TALK_TOPICS, LAKE_TALK_TOPICS, lakeTalkStation, PARK_TALK_TOPICS, PICNIC_TALK_TOPICS, contextAvailable } from './shared/socialLife';
import { cafeSeatAt } from './shared/locations';
import {tasteButton,tasteLabel,tastePair,type TasteSubmit} from './foodTasteUI';
import {productTaste,favoriteProduct,favoriteRecipeIngredients} from './shared/tasteShopping';
import {favoriteFood,favoritePriority} from './shared/foodTastes';
import { CAFE_MENU, PLACES, STATIONS, stationById, clockMinutes, cafeCounterItem, CAFE_MAX_COURSES, type CafeMenuGroup, type CafeItem, type PlaceId, type Station, type WorldCommand } from './shared/locations';
import { COURIER_NAME } from './shared/courier';
import { districtStation } from './shared/district';
import {CONSOLES,CONSOLE_GAMES,consoleOwned,consoleGames} from './shared/consoleCatalog';
import { CAREERS, type CareerId } from './shared/careers';
import { MARKET_PRODUCTS, basketPrice, marketProduct, marketCarrierCapacity, MARKET_BASKET_CAPACITY, MARKET_TROLLEY_CAPACITY, type MarketCarrier, type BasketLine } from './shared/market';
import { GROCERIES, RECIPES, ingredientList, type IngredientId, type RecipeId } from './shared/food';
import { GROCERY_DETAILS, storageUsage, FRIDGE_CAPACITY, CUPBOARD_CAPACITY } from './shared/storageSpace';
import {marketStoragePreview} from './shared/marketStorage142';
import { READY_FOOD_SLOTS, readyFoodRemaining, readyFoodName, readyFoodTableUsage, TABLE_READY_CAPACITY,
  type ReadyFoodBatch } from './shared/readyFood';
import { MINUTES_PER_DAY } from './shared/life';
import { formatRub } from './shared/economy';
import type { CharacterId, GameState } from './shared/protocol';
import type { World } from './game/World';

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
import {VENUE_GAMES} from './shared/venue';
import {SPA_PASSES,SPA_ACTIVITIES,SPA_MASSAGE_PRICE,spaDenial} from './shared/spa';
import {salonCashSummary,SALON_EXPENSE_LABELS,type SalonExpenseKind} from './shared/salonFinance';
import {salonNameMatches,salonListPage,salonProgram,salonProgramSpec,salonProgramCreateDenial,salonProgramPriceRange,SALON_SIGNATURE_BASE,SALON_PROGRAM_ACTIVE,normalizeSalonStudioName,salonStudioName,salonExpanded,salonStudioProgress,salonStudioDenial,SALON_STUDIO_PRICE,SALON_STUDIO_REQUIREMENTS,SALON_RENT,SALON_ROOM_PRICE,SALON_ROOM_REQUIREMENTS,SALON_LEADS,salonLeadDenial,salonTrust,type SalonLead,SALON_EQUIPMENT,salonEquipment,salonEquipmentDenial,salonStockCap,salonStockPrice,type SalonEquipment,salonRoomProgress,salonRoomDenial,SALON_MATERIALS,salonMaterial,salonStock,salonFit,salonServiceDenial,isSalonSignature,salonRequiredUnits,salonReturnCase,salonDecisionDenial,type SalonMaterial,SALON_CLIENTS,SALON_SERVICES,salonDenial,salonClientNeed,salonClientRecord,salonPortfolio,salonReturnAdvice,salonReturnSituation,salonBefore,salonCurrentBooking,salonBookings,salonAvailableSlots,salonPlannedStock,salonScheduleLimit,salonBookingActive,salonNextStep,SALON_STEP_LABELS,type SalonCustomer,salonCustomerSpec,salonCustomerEntries,type SalonAction} from './shared/salon';
import {salonCase,salonChoice} from './shared/salonCases';
import {SALON_STAFF,salonStaffOnDuty,salonStaffDenial,type SalonStaffRole} from './shared/salonStaff';
import {SALON_CAMPAIGNS,salonCampaignActive,salonCampaignDenial,salonReputation,salonReturnOffers,type SalonCampaign} from './shared/salonMarketing';
import {salonRequestList,SALON_REQUEST_SOURCES,salonContactLimit,salonUnservedContacts} from './shared/salonInbox';
import {GENERATED_GOALS,generatedSalonClient} from './shared/salonGenerated';
import {BARBER_SERVICES,barberDenial,type BarberAction} from './shared/barber';
import {VET_SERVICES,vetAvailable,vetDenial,clinicDenial,petHealth,PET_CONDITIONS,CLINIC_SERVICES,clinicAvailable,humanHealth,healthStatus,medicinePrice,humanHealthNote,petHealthNote,type ClinicAction} from './shared/health';
import {FITNESS_PASSES,FITNESS_COACH_PASSES,activeFitnessCoach,fitnessCoachStatus,type FitnessCoachId,FITNESS_BAR,fitnessCareAction,fitnessCareRole,type FitnessBarAction,FITNESS_PROGRAMS,type FitnessProgramId,fitnessExercise,fitnessProfile,fitnessPassDenial,fitnessAccess,fitnessSaunaPrice,type FitnessPass} from './shared/fitness';
function button(label: string, click: () => void, disabled = false) {
  const node = element('button', 'action-button', label);
  node.type = 'button';
  node.disabled = disabled;
  node.addEventListener('click', click);
  return node;
}

export function createLocationUI(panel: HTMLElement, map: HTMLElement, getWorld: () => World,
  send: (operation: WorldCommand) => boolean, cook: (recipe: RecipeId) => void, signOut: () => void,
  openEducation: (room: string, exam?: boolean) => void,
  enterWork: (station:string) => boolean, openCareer: () => void, cafeSocial?: (action:string)=>boolean, startWarehouse?: (job:JobId)=>boolean,favorite?:TasteSubmit,openStudio?:()=>void,studioCommand?:(command:FlagshipCommand)=>boolean, photo?:()=>void, nearbyConversation?:()=>boolean,openFriendConversation?:(id:import('./shared/closeContacts125').CloseContactId)=>void) {
  let state: GameState | null = null;
  const gardenUI=gardenPanel();
  let renovationRoom:RoomId='living',renovationKind:SurfaceKind='floor',renovationSku='',renovationPreview:RenovationPreview|undefined,renovationKey='';
  let renovationExpected:string|null=null;
  let role: CharacterId = 'vlad';
  let location: PlaceId = 'home';
  let current: Station | null = null;
  let ingredient: IngredientId | null = null;
  let storagePage:'ready'|'ingredients'|'picnic'='ready';
  let pending: number | null = null;
  let pendingMarketStation:Station|null=null;
  let pendingMarketProduct:string|undefined;let carrier:MarketCarrier|null=null;
  let requestedCarrier:{station:Station;value:MarketCarrier|null}|undefined;
  let marketFilter:'all'|'favorites'|'needed'='all';let marketSearch='';let marketKey='';
  const cafeDrinkAction=(item:CafeItem)=>['drinks','wine'].includes(CAFE_MENU[item].group)?'Выпить напиток':'Съесть блюдо';
  let pubChoice:PubMenuId|undefined;let pubGuestChoice:import('./shared/closeContacts125').CloseContactId|undefined;let pubLeaveConfirm=false;let coffeeChoice:CoffeehouseItemId|undefined,coffeeGuest:import('./shared/closeContacts125').CloseContactId|undefined,coffeeLeave=false;let coffeeBean:CoffeehouseBeanId='brazil';
  let cafeChoice: CafeItem | null = null;
  let cafeDraft:CafeItem[]=[];
  let cafeTopicsOpen=false;
  let cafeMenuGroup:'all'|CafeMenuGroup='all';
  let openSections=new Set<string>();
  let carPage:'destinations'|PlaceId='destinations';
  let carFilter:TravelFilter='all',mapFilter:TravelFilter='all',mapMini=false;
  let carIntent:{role:CharacterId;station:string;destination:PlaceId}|null=null;
  let mapMode:'walk'|'car'='walk',mapKey='';
  let entrance: { station: string; dog: boolean; onward?: PlaceId } | null = null;
  const clothesCart=new Set<string>();
  let clothesPending:string|undefined;
  let fittingLook:string|null=null;
  let fittingAngle=0;
  let fittingIndex=0;
  let fittingSearch='';
  let fittingGroup:WardrobeGroup='all';
  let clothesGroup:WardrobeGroup='all',clothesSearch='';
  let wardrobeTab:'looks'|'upper'|'lower'|'footwear'|'auto'|'saved'='looks';
  let wardrobeGroup:WardrobeGroup='all',wardrobeSearch='',wardrobeSaveName='Мой образ';
  const cart = new Map<string, number>();
  const list = (): BasketLine[] => [...cart].map(([id, quantity]) => ({ id, quantity }));
  const showCart = (product?:string) => getWorld().setCart(list().reduce((count, line) => count + line.quantity, 0),current??undefined,product,list());

  function close() {
    cancelWellnessPurchase();pubChoice=undefined;pubGuestChoice=undefined;pubLeaveConfirm=false;coffeeChoice=undefined;coffeeGuest=undefined;coffeeLeave=false;coffeeBean='brazil';
    salonKey='';devStudioKey='';studioNameDraft=undefined;salonSearch='';salonPage=0;portfolioSearch='';portfolioPage=0;delete panel.dataset.salonDraw;salonCompare=undefined;getWorld()?.previewSalonResult();
      if(current?.action.kind==='renovation-home'){getWorld()?.previewRenovation();panel.classList.remove('renovation-panel','renovation-active');renovationPreview=undefined;renovationKey='';}
    if(current?.action.kind==='fitting'||current?.action.kind==='wardrobe'){getWorld()?.fittingCamera(null);panel.classList.remove('clothes-fitting-panel');document.querySelector('#app')?.classList.remove('fitting-open');}
    fittingLook=null;
    if(location==='electronics'){impulseDemo=undefined;getWorld()?.previewImpulse(undefined);}
    if(current&&(current.id.startsWith('garden-')||location==='home'&&['car','fridge','cupboard','wardrobe','courier','parcel'].includes(current.action.kind)))send({type:'close_storage',station:current.id});
    current = null;
    cafeChoice=null;
    cafeTopicsOpen=false;cafeMenuGroup='all';cafeDraft=[];openSections.clear();
    carPage='destinations';
    panel.hidden = true;
    panel.replaceChildren();
    getWorld()?.closeStorage();
  }
  function closeMap() { map.hidden = true; map.replaceChildren();mapKey=''; }
  function travel(destination: PlaceId, via?: string, dog = false) {
    if (send({ type: 'travel', place: destination, via, dog })) { close(); closeMap(); }
  }
  function go(destination:PlaceId,dog=false):boolean {
    if(!state||travelBusy(state,role)||(!isResidentialPlace(destination)&&!walkingAvailable(state,role,destination))||destination===location)return false;
    if(isResidentialPlace(destination)&&(returnByCar(state,role)||taxiOnlyReturn(state,role)||(!getWorld().canPreviewResidential&&residentialVisitDenial(state,role,residentialContact(destination)!))))return false;
    const target=location==='home'?stationById('home','home-gate'):
      location==='district'?stationById('district',destination==='home'?'district-gate':isResidentialPlace(destination)?residentialGate(residentialContact(destination)!):districtStation(destination)):
      STATIONS[location].find(site=>site.action.kind==='door'&&site.action.destination==='district');
    if(!target || !send({type:'approach',place:location,station:target.id}))return false;
    entrance={station:target.id,dog,onward:location!=='district'&&destination!=='district'?destination:undefined};
    close();closeMap();
    return true;
  }
  function transaction(operation: WorldCommand): void {
    if (pending !== null || !state) return;
    if (send(operation)) { pending = state.world.sequence[role]; pendingMarketStation=operation.type==='store_pay'?current:null;pendingMarketProduct=operation.type==='store_pay'?operation.lines[0]?.id:undefined; draw(); }
  }
  function mapStateKey(){return state?JSON.stringify([location,role,mapMode,mapFilter,mapMini,travelBusy(state,role),state.world.carDriver,state.world.miniDriver,state.world.carParkedAt,state.world.miniParkedAt,taxiOnlyReturn(state,role),pubDrivingDenied(state,role),state.world.dogWalker,state.world.places,isResidentialPlace(location)?(['vlad','alina'] as const).map(r=>residentialSeatAt(state!,r)?.reservationKey):null,!!state.flagship.vlad.studio,state.world.vetVisit?.pet,state.world.groomVisit?.pet,RESIDENTIAL_LOTS.map(l=>[residentialOwnerStatus(state!,l.contact).label,residentialVisitDenial(state!,role,l.contact)])]):'';}
  function travelName(id:PlaceId){return id==='dev-studio'&&state?.flagship.vlad.studio?state.flagship.vlad.studio.name:TRAVEL_SHORT_NAMES[id]??PLACES[id].name;}
  function travelCatalog(available:readonly PlaceId[],filter:TravelFilter,setFilter:(filter:TravelFilter)=>void,make:(id:PlaceId)=>HTMLElement){
    const wrapper=element('div','travel113-catalog'),groups=travelGroups(available);
    const tabs=element('div','travel113-filters');
    const choices=[{id:'all' as const,label:'Все'},...groups];
    for(const choice of choices){const b=button(choice.label,()=>setFilter(choice.id));b.dataset.travelFilter=choice.id;b.setAttribute('aria-pressed',String(filter===choice.id));tabs.append(b);}
    wrapper.append(tabs);queueMicrotask(()=>{const active=tabs.querySelector<HTMLElement>('[aria-pressed=true]');if(active&&tabs.isConnected){if(active.offsetLeft<tabs.scrollLeft)tabs.scrollLeft=active.offsetLeft;else if(active.offsetLeft+active.offsetWidth>tabs.scrollLeft+tabs.clientWidth)tabs.scrollLeft=active.offsetLeft+active.offsetWidth-tabs.clientWidth;}});
    for(const group of groups){if(filter!=='all'&&filter!==group.id)continue;const section=element('section','travel113-section');section.dataset.travelGroup=group.id;section.append(element('strong','travel113-section-title',group.label));const grid=element('div','travel113-grid');for(const id of group.places)grid.append(make(id));section.append(grid);wrapper.append(section);}
    return wrapper;
  }
  function travelTile(id:PlaceId,action:()=>void,disabled=false,note=''){
    const b=button('',action,disabled);b.classList.add('travel113-tile');b.dataset.place=id;
    const name=element('strong','',travelName(id));prependIcon(name,placeIcons[id]);b.append(name);
    if(note)b.append(element('small','',note));
    b.setAttribute('aria-label',PLACES[id].name+(note?' · '+note:''));return b;
  }
  function approachCar(mini:boolean,destination?:PlaceId){
    if(!state||!carApproachAvailable(state,role,mini))return;
    if(destination&&!carDestinations(state,role,mini).includes(destination))return;
    const station=mini?'alina-car':'family-car';
    if(send({type:'approach',place:'home',station})){close();closeMap();carIntent=destination?{role,station,destination}:null;}
  }
  function drawMap(){
    if(!state||map.hidden)return;
    mapKey=mapStateKey();const y=map.scrollTop;
    const expanded=new Map(Array.from(map.querySelectorAll<HTMLDetailsElement>('details[data-map-section]')).map(d=>[d.dataset.mapSection,d.open]));
    map.replaceChildren();
    map.classList.add('travel113-map');
    const heading=element('div','world-map-head');heading.append(element('strong','','Куда отправимся?'),button('Закрыть',closeMap));map.append(heading);
    const here=element('div','map-current','Сейчас: '+PLACES[location].name);prependIcon(here,placeIcons[location]);map.append(here);
    const busy=travelBusy(state,role),carReturn=returnByCar(state,role);
    const tabs=element('div','travel-mode-tabs');
    for(const [id,label] of [['walk','Пешком'],['car','На машине']] as const){const b=button(label,()=>{mapMode=id;mapFilter='all';drawMap();map.scrollTop=0;});prependIcon(b,id==='walk'?'leaf':'car');b.dataset.mapMode=id;b.setAttribute('aria-pressed',String(mapMode===id));b.disabled=carReturn&&id==='walk';tabs.append(b);}map.append(tabs);
    if(busy)map.append(element('small','map-note','Сначала заверши рабочую смену.'));
    if(taxiOnlyReturn(state,role)||drivingOwnCar(state,role)&&pubDrivingDenied(state,role)){
      map.append(element('small','map-note','Возвращение домой: Телефон → Контакты → Такси. Личную машину можно оставить на парковке и забрать позже.'));
    }else if(carReturn&&location!=='home'){
      map.append(element('small','map-note','Ты приехал на машине. Возвращаемся к парковке дома.'),travelTile('home',()=>go('home'),busy,'На машине · через выход'));
    }else if(mapMode==='walk'){
      const drive=carDestinations(state,role);
      map.append(element('small','map-note','Маршруты по району через калитку. Дальние места — во вкладке «На машине».'));
      if(location==='home'&&!state.world.dogWalker&&state.world.vetVisit?.pet!=='verdell'&&state.world.groomVisit?.pet!=='verdell'&&!state.world.resort?.pets?.includes('verdell')&&!state.world.snowValley?.pets?.includes('verdell'))map.append(button('🐾 В парк с Верделлом',()=>go('park',true),busy));
      map.append(travelCatalog(WALK_DESTINATIONS,mapFilter,filter=>{mapFilter=filter;drawMap();map.scrollTop=0;},id=>travelTile(id,()=>go(id),location===id||busy||!walkingAvailable(state!,role,id),location===id?'Вы здесь':drive.includes(id)?'Пешком или на машине':'Только пешком')));
      if(location==='district'){const tools=element('details','home-action-group');tools.dataset.mapSection='camera';tools.open=expanded.get('camera')??false;tools.append(element('summary','','Обзор района и камера'),button('🏘️ Осмотреть соседей',()=>{closeMap();getWorld().focusNeighborhood();}),button('🛍️ Камера к торговой улице',()=>{closeMap();getWorld().focusDistrict('market');}),button('🏠 Камера к нашему дому',()=>{closeMap();getWorld().focusDistrict('home');}),button('◉ Общий вид района',()=>{closeMap();getWorld().overviewDistrict();}));map.append(tools);}
    }else{
      if(location!=='home'){
        map.append(element('small','map-note','Автомобили стоят у дома. Сначала вернись к парковке.'),travelTile('home',()=>go('home'),busy||!walkingAvailable(state,role,'home'),'Пешком к парковке'));
      }else{
        const vehicles=element('div','map-vehicles travel113-vehicles');
        for(const [mini,label] of [[false,'Семейная машина'],[true,'Mini Cooper']] as const){if(mini&&role!=='alina')continue;const free=carApproachAvailable(state,role,mini);const b=button('',()=>{mapMini=mini;mapFilter='all';drawMap();});b.dataset.mapVehicle=mini?'alina-car':'family-car';b.setAttribute('aria-pressed',String(mapMini===mini));const name=element('strong','',label);prependIcon(name,'car');b.append(name,element('small','',free?'На парковке':state!.world.dogWalker===role?'Верни Верделла домой':busy?'Заверши смену':'Недоступна'));vehicles.append(b);}
        map.append(vehicles);
        const free=carApproachAvailable(state,role,mapMini);
        map.append(element('small','map-note',free?'Выбери место. Персонаж подойдёт к машине, затем откроется выбранная поездка.':'Выбранная машина сейчас недоступна.'));
        map.append(travelCatalog(carDestinations(state,role,mapMini),mapFilter,filter=>{mapFilter=filter;drawMap();map.scrollTop=0;},id=>travelTile(id,()=>approachCar(mapMini,id),!free,CAR_LOCAL.includes(id)?'Можно и пешком':id==='grooming'||id==='work-clinic'?'С питомцем':'Только на машине')));
      }
    }
    if(mapMode==='walk'&&!carReturn&&!taxiOnlyReturn(state,role)&&(location==='home'||location==='district'||isResidentialPlace(location))){
      const panel=element('details','home-action-group');
      panel.dataset.mapSection='residential-preview';
      panel.open=expanded.get('residential-preview')??true;
      panel.append(element('summary','','В гости к друзьям и семье'));
      if(isResidentialPlace(location))panel.append(element('small','map-note',residentialOwnerStatus(state,residentialContact(location)!).label));
      if(isResidentialPlace(location)){
        const seats=element('details','home-action-group');seats.append(element('summary','','Посидеть в гостях'));
        const other=role==='vlad'?'alina':'vlad',occupied=residentialSeatAt(state,other)?.reservationKey,mine=residentialSeatAt(state,role)?.reservationKey;
        const company=residentialCompany(state,role),beside=residentialSeatBesidePartner(state,role);
        if(beside){const join=button(role==='vlad'?'Сесть рядом с Алиной':'Сесть рядом с Владом',()=>{if(send({type:'local_activity',action:'rest',station:beside.reservationKey}))closeMap();},busy);join.dataset.residentialJoinPartner='';seats.append(join);}
        seats.append(element('small','map-note',company?.together?'Вы отдыхаете вместе с хозяином':company?'Хозяин рядом · можно общаться':'Выберите комнату. Хозяин присоединится, если свободен.'));
        for(const [room,label] of [['living','Гостиная'],['kitchen','Столовая'],['yard','Терраса']] as const){
          seats.append(element('strong','',label));
          for(const seat of residentialVisitorSeats(location).filter(s=>s.room===room)){
            const name=seat.id.startsWith('sofa-')?'Диван':seat.id.startsWith('armchair-')?'Кресло':room==='kitchen'?'Стул':'Скамья';
            const b=button(name+' · '+seat.id.split('-').at(-1)+(seat.reservationKey===occupied?' · занято':seat.reservationKey===mine?' · ваше место':''),()=>{if(send({type:'local_activity',action:'rest',station:seat.reservationKey}))closeMap();},busy||seat.reservationKey===occupied||seat.reservationKey===mine);
            b.dataset.residentialSeat=seat.reservationKey;seats.append(b);
          }
        }
        panel.append(seats);
        const ownerStatus=residentialOwnerStatus(state,residentialContact(location)!);
        const hostSocket=residentialPlan(location).sockets.find(s=>s.id===ownerStatus.step.socket);
        if(hostSocket&&ownerStatus.presence==='home'){const approach=button('Подойти к хозяину',()=>{if(send({type:'walk',place:location,x:hostSocket.approach.x,z:hostSocket.approach.z}))closeMap();},busy||!!mine);approach.dataset.residentialApproachOwner='';panel.append(approach);}
        const control=button('Выйти на жилую улицу',()=>go('district'),busy);
        control.dataset.residentialStation=RESIDENTIAL_EXIT;panel.append(control);
      }else for(const lot of RESIDENTIAL_LOTS.slice().sort((a,b)=>a.number-b.number)){
        const reason=residentialVisitDenial(state,role,lot.contact),preview=getWorld().canPreviewResidential;
        const control=button(RESIDENTIAL_STYLES[lot.contact].title+' · '+(reason??residentialOwnerStatus(state,lot.contact).label),
          ()=>go(residentialPlace(lot.contact)),busy||state.world.dogWalker===role||!!reason&&!preview);
        control.dataset.residentialStation=residentialGate(lot.contact);panel.append(control);
      }
      heading.after(here,panel);
    }
    const settings=element('details','home-action-group map-account');settings.dataset.mapSection='account';settings.open=expanded.get('account')??false;settings.append(element('summary','','Устройство и выход'),button('Выйти и забыть устройство',signOut));map.append(settings);map.scrollTop=y;
  }
  function openMap() {
    if(!state)return;close();carIntent=null;
    if(!map.hidden){closeMap();return;}
    mapMode=returnByCar(state,role)?'car':'walk';mapFilter='all';mapMini=role==='alina'&&carApproachAvailable(state,role,true);map.hidden=false;drawMap();map.scrollTop=0;map.dispatchEvent(new CustomEvent('soh-guide',{bubbles:true,detail:'map'}));
  }

  function selectCarrier(value:MarketCarrier|null){
    carrier=value;
    getWorld().setMarketBasketSelected(value==='basket');
    getWorld().setMarketTrolley(value==='trolley');
    showCart();
  }
  function requestCarrier(station:Station,value:MarketCarrier|null){
    if(requestedCarrier||pending!==null)return;
    if(send({type:'market_carrier_set',station:station.id,carrier:value})){
      requestedCarrier={station,value};close();
    }
  }
  function previewAddition(id:string){
    const choices=new Map(cart);choices.set(id,(choices.get(id)??0)+1);
    return marketStoragePreview(state!,[...choices].map(([id,quantity])=>({id,quantity})),carrier);
  }
  function change(id: string, delta: number) {
    if(pending!==null||delta>0&&(!state||!previewAddition(id).ok))return;
    const amount = Math.max(0, Math.min(10, (cart.get(id) ?? 0) + delta));
    if (amount) cart.set(id, amount);
    else cart.delete(id);
    showCart(delta>0?id:undefined);
    draw();
  }
  function productRow(id: string) {
    const product = marketProduct(id)!;
    const count = cart.get(id) ?? 0;
    const row = element('div', 'world-product');
    const t=productTaste(product);
    const label = element('span', '', product.emoji + ' ' + product.name + ' · ' + formatRub(product.price)+(state&&t?tasteLabel(state,role,t.kind,t.item):''));
    const control = element('span', 'world-stepper');
    const down = button('−', () => change(id, -1), count === 0 || pending !== null);
    down.setAttribute('aria-label', 'Убрать ' + product.name);
    const holidayFull=!!state&&product.kind==='holiday'&&isHolidayGood(product.stockKey)&&holidayOwned(state,product.stockKey)+pendingHoliday(state,product.stockKey)+(count+1)*product.quantity>HOLIDAY_GOODS[product.stockKey].limit;const giftFull=!!state&&product.kind==='gift'&&isGift(product.stockKey)&&giftCount(state,product.stockKey)+pendingGifts(state,product.stockKey)+count>=GIFT_LIMIT;
        const preview=state?previewAddition(id):null;
    const up = button('+', () => change(id, 1), count >= 10 || pending !== null || giftFull||holidayFull||!preview?.ok);
    up.setAttribute('aria-label', 'Добавить ' + product.name);
    up.dataset.product = id;
    control.append(down, element('strong', '', String(count)), up);
        row.append(label, control);
    if(state&&product.kind==='grocery'){
      const key=product.stockKey as IngredientId;
      const area=GROCERY_DETAILS[key].area;
      row.append(element('small','market-106-note',(area==='fridge'?'Холодильник':'Полки')+' · дома '+state.pantry[key]+' '+product.unit+' · в корзине '+(count*product.quantity)+' '+product.unit));
    }
        if(giftFull||holidayFull)row.append(element('small','market-106-note','Достигнут лимит с учётом заказов и корзины.'));
    else if(carrier&&preview&&!preview.ok&&count<10)row.append(element('small','market-106-note',preview.reason));
    if(state&&t&&favorite){const heart=tasteButton(state,role,t.kind,t.item,favorite);heart.classList.add('world-taste-heart');row.append(heart);}
    return row;
  }

  let impulseDemo:ImpulseDemoSelection|undefined;let impulseKey='';
  let impulsePending:{id:number;label:string;price:number;role:CharacterId}|undefined;let impulseReceipt:string|undefined;
  let electronicsCart:ElectronicsId|undefined;
  let vacuumCart:VacuumSku|undefined;
  let consoleCart:import('./shared/consoleCatalog').ConsoleSku|undefined;
  let speakerCart:SpeakerSku|undefined;
  const petCart=new Map<string,number>();
  let petConfirm:{money:number;total:number}|undefined;
  let petPending:{sequence:number;role:CharacterId;total:number;units:number}|undefined;
  let petReceipt:string|undefined;let petKey='';
  const petCartProduct=(id:string)=>petFoodProduct(id)??toyProduct(id)??dogLeashProduct(id)??PURCHASABLE_FURNITURE.find(p=>p.category==='pets'&&p.id===id);
  const petCartTotal=()=>[...petCart].reduce((sum,[id,n])=>sum+(petCartProduct(id)?.price??0)*n,0);
  const petCartUnits=()=>[...petCart.values()].reduce((sum,n)=>sum+n,0);
  const petCartChange=(id:string,delta:number)=>{if(petPending)return;const n=(petCart.get(id)??0)+delta;if(n<=0)petCart.delete(id);else if(n<=10&&petCartUnits()<60&&(petCart.has(id)||petCart.size<35))petCart.set(id,n);petConfirm=undefined;petReceipt=undefined;draw();};
  let salonKey='',devStudioKey='';
  let studioNameDraft:string|undefined;
  let programDraft={name:'',service:'salonSignatureMoisture' as keyof typeof SALON_SIGNATURE_BASE,price:4100,intensive:false};
  let salonCompare:'before'|'after'|undefined;
  let salonSearch='',salonPage=0,portfolioSearch='',portfolioPage=0;
  function marketStateKey(s:GameState){return JSON.stringify([current?.id,s.world.marketCarriers,s.money,s.pantry,s.meals,s.takeout,s.readyFood,s.gifts,s.familyLife?.decor,s.world.deliveries,s.world.sequence[role],s.world.picnic,getWorld().marketQueueBusy(),s.foodTastes?.[role]?.favorites??[]]);}
  function impulseStateKey(s:GameState){return JSON.stringify([current?.id,s.money,s.world.electronics,s.furnishing.placed,s.furnishing.stored,s.furnishing.orders,s.ledger.at(-1)?.id,role]);}
  function petStateKey(s:GameState){return JSON.stringify([current?.id,s.money,s.petFood,s.pets.verdell.foodPreferences,s.pets.simba.foodPreferences,s.pets.verdell.ownedToys,s.pets.simba.ownedToys,s.world.sequence[role],petReceipt,petPending,role]);}
  let healthMenuKey='';
  function medicalMenuKey(s:GameState){const h=humanHealth(s,role),p=s.world.vetVisit?.pet,v=p?petHealth(s,p):undefined;return JSON.stringify([current?.id,role,s.money,s.world.places[role],s.world.vetVisit,h.booking,h.checkupAt,h.illness?.id,h.illness?.diagnosed,h.illness?.medicine,h.illness?.medicated,h.illness?.treated,h.illness?.tested,h.illness?.followup,v?.booking,v?.checkupAt,v?.vaccinationAt,v?.illness?.id,v?.illness?.diagnosed,v?.illness?.treated,v?.illness?.medicine,v?.illness?.medicated,Math.floor(clockMinutes(s.clock)/60)]);}
  function medicalCard(name:string,price:string,seconds:number,note:string,reason:string|undefined,action:()=>void){
    const card=element('div','health110-service');
    card.append(element('strong','',name),element('small','health110-price',price+' · '+seconds+' сек.'),element('small','',note));
    if(reason)card.append(element('small','health110-reason',reason));else card.append(button('Выбрать услугу',action));
    return card;
  }
  function draw() {
    if (!state || !current || panel.hidden) return;
    const station = current;
    const place = state;
    if(station.action.kind==='shelf'||station.action.kind==='checkout'||station.action.kind==='market-carrier')marketKey=marketStateKey(place);
    if(location==='electronics')impulseKey=impulseStateKey(place);
    if(location==='petshop')petKey=petStateKey(place);
    if(station.action.kind==='clinic'||location==='work-clinic'&&place.world.vetVisit?.owner===role)healthMenuKey=medicalMenuKey(place);
    const oldMedicalFold=panel.dataset.salonDraw===station.id?panel.querySelector<HTMLDetailsElement>('.health110-unavailable')?.open:undefined;
    const header = element('div', 'actions-head');
    const mini=station.id==='alina-car';
    if(station.action.kind==='car'&&(mini?place.world.miniDriver||role!=='alina':place.world.carDriver))carPage='destinations';
    const title = element('strong', '', station.action.kind==='car'&&carPage!=='destinations'?PLACES[carPage].name:gardenUI.title(station));
    const closeButton = element('button', 'close-actions', '×');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Закрыть');
    closeButton.addEventListener('click', close);
    const y = panel.scrollTop;
    const searchFocused=document.activeElement instanceof HTMLInputElement&&document.activeElement.type==='search'&&panel.contains(document.activeElement);
    const searchSelection=searchFocused?(document.activeElement as HTMLInputElement).selectionStart:null;
    if(panel.dataset.salonDraw===station.id)for(const d of panel.querySelectorAll<HTMLDetailsElement>('details[data-location-section]')){const key=station.id+':'+d.dataset.locationSection;if(d.open){openSections.add(key);openSections.delete('closed:'+key);}else{openSections.delete(key);openSections.add('closed:'+key);}}
    const teamOpen=panel.querySelector<HTMLDetailsElement>('details[data-dev-studio-team]')?.open===true;
    const salonReception=station.id==='salon-reception'&&panel.dataset.salonDraw==='salon-reception';
    const openSalon=new Set(salonReception?Array.from(panel.querySelectorAll<HTMLDetailsElement>('details[data-salon-section][open]')).map(d=>d.dataset.salonSection):[]);
    const oldClient=salonReception?panel.querySelector<HTMLSelectElement>('select[aria-label=Клиентка]')?.value:undefined;
    const oldService=salonReception?panel.querySelector<HTMLSelectElement>('select[aria-label=Услуга]')?.value:undefined;
    const oldSlot=salonReception?panel.querySelector<HTMLSelectElement>('select[aria-label="Время записи"]')?.value:undefined;
    panel.dataset.salonDraw=station.id;
    if(station.action.kind==='car'&&carPage!=='destinations'){
      const back=button('← Назад',()=>{carPage='destinations';draw();panel.scrollTop=0;});
      back.classList.add('car-menu-back');back.dataset.carPage='destinations';header.append(back);
    }
    header.append(title, closeButton);
    panel.replaceChildren(header);
    const options = element('div', 'world-station-options');
    if(location==='electronics')options.classList.add('impulse-options');
    const fold=(key:string,label:string,initial=false)=>{const id=station.id+':'+key,d=element('details','home-action-group');d.dataset.locationSection=key;d.open=openSections.has(id)||initial&&!openSections.has('closed:'+id);d.append(element('summary','',label));d.ontoggle=()=>{if(!d.isConnected)return;if(d.open){openSections.add(id);openSections.delete('closed:'+id);}else{openSections.delete(id);openSections.add('closed:'+id);}};options.append(d);return d;};
    const now = clockMinutes(place.clock);
    const kind = station.action.kind;
    const local = (label: string, action: LocalActivity) =>
      button(label, () => {const run=()=>{const ok=send({type:'local_activity',station:station.id,action});if(ok)close();return ok;};const price=action==='fitnessSauna'?fitnessSaunaPrice(place,role):FITNESS_BAR[action as FitnessBarAction]?.price??0;if(location==='fitness'&&price>0)confirmWellnessPurchase(()=>state,s=>s.world.places[role]==='fitness'?{title:label,price:action==='fitnessSauna'?fitnessSaunaPrice(s,role):price,description:'Разовая услуга для текущего персонажа.'}:undefined,run);else run();});
    if(kind==='garden'||kind==='garden-shop'){
      gardenUI.draw(options,station,place,send,id=>send({type:'approach',place:location,station:id}),draw,close);
    }else if(kind==='renovation-home'){
      panel.classList.add('renovation-panel');panel.classList.toggle('renovation-active',!!renovationPreview);
      if(location!=='home'){options.append(element('p','','Для примерки и монтажа нужно вернуться домой.'));panel.append(options);return;}
      const r=place.world.renovation;
      options.classList.add('renovation-options');
      const room=element('select');room.dataset.renovationRoom='';room.setAttribute('aria-label','Комната');
      for(const entry of ROOMS){const o=element('option','',entry.name);o.value=entry.id;room.append(o);}room.value=renovationRoom;
      const reset=()=>{renovationPreview=undefined;renovationSku='';getWorld().previewRenovation();};
      room.onchange=()=>{renovationRoom=room.value as RoomId;reset();draw();};
      const tabs=element('div','renovation-tabs');
      for(const [id,label] of [['wall','Стены'],['floor','Пол'],['ceiling','Люстры'],['portable','Лампы'],['sanitary','Сантехника']] as const){const b=button(label,()=>{renovationKind=id;reset();draw();});b.dataset.renovationKind=id;b.setAttribute('aria-pressed',String(renovationKind===id));tabs.append(b);}
      if(!renovationPreview)options.append(room,tabs);
      if(!renovationPreview&&renovationKind==='ceiling'&&r?.surfaces[renovationRoom]?.ceiling){const modes=element('div','renovation-light-modes');for(const [mode,label] of [['auto','Авто'],['off','Выкл'],['soft','Мягкий'],['warm','Тёплый']] as const){const b=button(label,()=>send({type:'renovation_light',room:renovationRoom,mode}));b.dataset.roomLight=mode;b.setAttribute('aria-pressed',String((r.lights?.[renovationRoom]??'auto')===mode));modes.append(b);}options.append(modes);}
      const products=(r?.samples??[]).map(coveringById).filter(p=>!!p&&p.kind===renovationKind&&compatible(renovationRoom,p));
      if(!products.length){options.append(element('small','','Нет подходящих образцов. Выбери бесплатные образцы в «ДомСтрое». Для мокрых зон нужна влагостойкая отделка.'));panel.append(options);return;}
      const pick=element('select');pick.dataset.renovationSku='';pick.setAttribute('aria-label',renovationKind==='sanitary'?'Сантехника':renovationKind==='portable'||renovationKind==='ceiling'?'Светильник':'Покрытие');const placeholder=element('option','',renovationKind==='sanitary'?'Выбери сантехнику':renovationKind==='portable'||renovationKind==='ceiling'?'Выбери светильник':'Выбери покрытие');placeholder.value='';pick.append(placeholder);
      const groups=new Map<string,HTMLOptGroupElement>();
      for(const p of products){const o=element('option','',p!.name+(installedRenovation(r,renovationRoom,p!)===p!.id?' · установлено':''));o.value=p!.id;if(p!.fixture){const label=FIXTURE_LABELS[p!.fixture];let group=groups.get(label);if(!group){group=element('optgroup');group.label=label;groups.set(label,group);pick.append(group);}group.append(o);}else pick.append(o);}
      pick.value=renovationSku;pick.onchange=()=>{renovationSku=pick.value;renovationPreview=undefined;getWorld().previewRenovation();draw();};if(!renovationPreview)options.append(pick);
      const product=coveringById(renovationSku);
      if(product&&products.includes(product)){
        const q=renovationQuote(renovationRoom,product),installed=installedRenovation(r,renovationRoom,product);
        const quote=element('div','renovation-quote');
        const swatch=element('span','renovation-swatch');swatch.style.backgroundColor='#'+product.color.toString(16).padStart(6,'0');
        quote.append(swatch,element('strong','',product.name),element('small','',(product.fixture?'Оборудование ':product.kind==='ceiling'||product.kind==='portable'?'Светильник ':q.area+' м² · материалы ')+formatRub(q.materials)+(product.kind==='portable'?' · доставка ':' · монтаж ')+formatRub(q.installation)),element('strong','','Итого '+formatRub(q.total)));options.append(quote);
        if(renovationPreview&&installed!==renovationExpected){renovationPreview=undefined;getWorld().previewRenovation();panel.classList.remove('renovation-active');options.prepend(room,tabs,pick);options.append(element('small','','Отделка изменена другим игроком. Примерь заново.'));}
        if(!renovationPreview){const b=button('Примерить в доме · бесплатно',()=>{renovationExpected=installed;const spot=product.kind==='portable'?renovationLampSpots(place,renovationRoom,product.id)[0]:undefined;if(product.kind==='portable'&&!spot){const msg=element('small','','Нет свободного безопасного места для этой лампы. Выбери другую комнату.');options.append(msg);return;}renovationPreview={room:renovationRoom,sku:product.id,...(spot?{spot}:{})};getWorld().previewRenovation(renovationPreview);draw();},installed===product.id);b.dataset.renovationPreview='';options.append(b);}
        else{
          options.append(element('small','',ROOMS.find(r=>r.id===renovationRoom)!.name+(product.fixture?' · '+FIXTURE_LABELS[product.fixture]:'')+' · примерка видна только тебе. Камеру можно вращать.'));
          if(product.kind==='portable'&&renovationPreview.spot){const spots=renovationLampSpots(place,renovationRoom,product.id),current=spots.findIndex(s=>s.x===renovationPreview?.spot?.x&&s.z===renovationPreview?.spot?.z);if(current<0){renovationPreview=undefined;getWorld().previewRenovation();draw();return;}options.append(element('small','',renovationPreview.spot.label+' · после доставки размести лампу через мебель'));if(spots.length>1){const next=button('Следующее свободное место',()=>{renovationPreview={room:renovationRoom,sku:product.id,spot:spots[(current+1)%spots.length]};getWorld().previewRenovation(renovationPreview);draw();});options.append(next);}}
          const b=button((product.kind==='portable'?'Заказать с доставкой · ':'Купить и установить · ')+formatRub(q.total),()=>{if(product.kind==='portable'&&renovationPreview?.spot)transaction({type:'renovation_lamp_order',room:renovationRoom,sku:product.id,x:renovationPreview.spot.x,z:renovationPreview.spot.z,sequence:place.world.sequence[role]});else transaction({type:'renovation_install',room:renovationRoom,sku:product.id,expected:renovationExpected,sequence:place.world.sequence[role]});},pending!==null||place.money<q.total);b.dataset.renovationInstall='';options.append(b);
          const cancel=button('Отменить примерку',()=>{renovationPreview=undefined;getWorld().previewRenovation();draw();});cancel.dataset.renovationCancel='';options.append(cancel);
        }
      }
    }else if(station.action.kind==='renovation-display'){
      const category=station.action.category;
      {
        options.append(element('small','','Выбери бесплатные образцы. Дома в телефоне → Ремонт можно примерить выбранный товар в подходящей комнате до оплаты.'));
        let previousFixture='';
        for(const p of COVERINGS.filter(p=>p.kind===(category==='lighting'?'ceiling':category))){
          if(p.fixture&&p.fixture!==previousFixture){previousFixture=p.fixture;options.append(element('strong','renovation-section-label',FIXTURE_LABELS[p.fixture]));}
          const row=element('div','renovation-product'),swatch=element('span','renovation-swatch');swatch.style.backgroundColor='#'+p.color.toString(16).padStart(6,'0');
          const text=element('div','');text.append(element('strong','',p.name),element('small','',formatRub(p.price)+(p.kind==='ceiling'||p.kind==='portable'||p.fixture?'':'/м²')+(p.fixture?' · '+FIXTURE_LABELS[p.fixture]:p.wet?' · влагостойкое':'')));
          const chosen=place.world.renovation?.samples.includes(p.id)??false;
          const b=button(chosen?'Выбран ✓':'В примерку',()=>send({type:'renovation_sample',sku:p.id}),chosen);b.dataset.renovationSample=p.id;
          row.append(swatch,text,b);options.append(row);
        }
      }
    }else if(kind==='renovation-checkout'){
      options.append(element('strong','','Образцы в семейной примерке: '+(place.world.renovation?.samples.length??0)),element('small','','Материалы и монтаж оплачиваются только дома после предпросмотра. Телефон → Ремонт.'));
      for(const id of place.world.renovation?.samples??[])options.append(element('small','',coveringById(id)?.name??''));
    }else if(kind==='car'){
      options.classList.add('car-destination-options','travel113-car');
      const vehicle=mini?{car:'mini' as const}:{};
      const solo=(destination:Extract<WorldCommand,{type:'car_travel'}>['place'],extra:Partial<Pick<Extract<WorldCommand,{type:'car_travel'}>,'pass'|'dog'|'pet'>>={})=>{if(send({type:'car_travel',place:destination,...vehicle,...extra}))close();};
      const petBusy=(pet:'verdell'|'simba')=>!!place.world.groomVisit||!!place.world.vetVisit||pet==='verdell'&&!!place.world.dogWalker||!!place.world.resort?.pets?.includes(pet)||!!place.world.snowValley?.pets?.includes(pet)||!!place.world.seaVisit?.pets?.includes(pet);
      if(mini&&role!=='alina'){
        options.append(element('small','','Это личный автомобиль Алины'));
      }else if(mini?place.world.miniDriver:place.world.carDriver){
        options.append(element('small','',mini?'Mini Cooper сейчас в поездке':'Машина сейчас в поездке'));
      }else if(travelBusy(place,role)||place.world.dogWalker===role){
        options.append(element('small','car-menu-note',travelBusy(place,role)?'Сначала заверши рабочую смену.':'Сначала верни Верделла домой.'));
      }else if(carPage!=='destinations'&&!carDestinations(place,role,mini).includes(carPage)){
        options.append(element('small','car-menu-note','Это направление недоступно для выбранной машины.'));
      }else if(carPage==='lake'){
        options.classList.add('car-lake-options');
        options.append(element('small','car-menu-note','Выбери длительность и состав поездки. Верделл едет без доплаты.'));
        for(const [id,p] of Object.entries(LAKE_PASSES)){
          const pass=id as LakePass;
          const group=element('section','car-lake-pass');
          group.dataset.lakePass=pass;
          group.append(element('strong','car-menu-heading',p.name));
          const choices=element('div','car-lake-choices');
          for(const [pair,dog] of [[false,false],[true,false],[false,true],[true,true]] as const){
            if(mini&&pair)continue;
            const cost=pair?p.pair:p.single;
            const entry=button('',()=>{
              const command:WorldCommand=pair?{type:'lake_trip',pass,...(dog?{dog:true}:{})}:{type:'car_travel',place:'lake',pass,...vehicle,...(dog?{dog:true}:{})};
              if(send(command))close();
            },place.money<cost||(dog&&!!place.world.dogWalker));
            entry.dataset.lakeParty=pair?'pair':'single';
            entry.dataset.lakeDog=String(dog);
            entry.append(element('strong','',pair?'Вдвоём':'Один'),element('small','',(dog?'🐾 С Верделлом · ':'')+formatRub(cost)));
            choices.append(entry);
          }
          group.append(choices);options.append(group);
        }
      }else if(carPage===SEA_PLACE){
        options.append(element('strong','car-menu-heading','Морской бриз'),
          element('small','car-menu-note','Вход включает пляж, купание, лежаки и прыжки. Домик и прокат оплачиваются отдельно. Питомцы едут бесплатно.'));
        const choices=element('div','car-lake-choices');
        for(const [solo,pets,label] of [[false,false,'Вдвоём'],[false,true,'Вдвоём с питомцами'],[true,false,'Один'],[true,true,'Один с питомцами']] as const){
          const price=seaEntryPrice(solo);
          const entry=button(label+' · '+formatRub(price),()=>confirmWellnessPurchase(()=>state,
            ()=>({title:'Морской бриз · '+label,price,description:solo?'Стоимость входа.':'Стоимость входа за двоих. Списание после согласия обоих.'}),
            ()=>{const ok=send({type:'sea_trip',solo,pets});if(ok)close();return ok;}),
            place.money<price||pets&&(petBusy('simba')||petBusy('verdell')));
          entry.dataset.seaTrip=(solo?'solo':'pair')+(pets?'-pets':'');
          choices.append(entry);
        }
        options.append(choices);
      }else if(carPage==='snow-valley'){
        options.append(element('strong','car-menu-heading','Снежная долина'));
        options.append(element('small','car-menu-note','Шале, три приёма пищи в день, горка, коньки и купель. Одна цена за шале, питомцы без доплаты.'));
        for(const [id,p] of Object.entries(SNOW_PASSES)){
          const group=element('section','car-lake-pass'),choices=element('div','car-lake-choices');
          group.dataset.snowPass=id;
          const until=clockMinutes(place.clock)+p.minutes;
          group.append(element('strong','car-menu-heading',p.name+' · '+formatRub(p.price)),
            element('small','','Выезд · день '+(Math.floor(until/1440)+1)+' · '+String(Math.floor(until%1440/60)).padStart(2,'0')+':'+String(until%60).padStart(2,'0')));
          for(const [solo,pets,label] of [[false,false,'Вдвоём'],[false,true,'Вдвоём с питомцами'],[true,false,'Один'],[true,true,'Один с питомцами']] as const){
            const entry=button(label,()=>{if(send({type:'snow_trip',pass:id as SnowPass,solo,pets}))close();},place.money<p.price||pets&&(petBusy('simba')||petBusy('verdell')));
            entry.dataset.snowParty=(solo?'solo':'pair')+(pets?'-pets':'');
            choices.append(entry);
          }
          group.append(choices);options.append(group);
        }
      }else if(carPage==='resort'){
        options.append(element('small','car-menu-note','Выбери длительность и состав отдыха на Лазурном берегу.'));
        if(!mini)for(const [id,p] of Object.entries(RESORT_PASSES)){
          const group=element('section','car-lake-pass');group.dataset.resortPass=id;group.append(element('strong','car-menu-heading',p.name+' · '+formatRub(p.price)));
          const choices=element('div','car-lake-choices');
          for(const [party,label] of [['solo','Один'],['pair','Вдвоём'],['pets','Вдвоём с питомцами']] as const){const entry=button('',()=>{if(send({type:'resort_trip',pass:id as ResortPass,...(party==='solo'?{solo:true}:party==='pets'?{pets:true}:{})}))close();},place.money<p.price);entry.dataset.resortParty=party;entry.append(element('strong','',label),element('small','',formatRub(p.price)));choices.append(entry);}group.append(choices);options.append(group);
        }
      }else if(carPage!=='destinations'){
        const destination=carPage;
        options.classList.add('travel113-trip-options');
        options.append(element('small','car-menu-note',PLACES[destination].detail));
        if(destination==='venue'){
          options.append(button('Поехать вдвоём',()=>{if(send({type:'venue_trip'}))close();}));
        }else if(destination==='spa'){
          options.append(button('Один гость · '+formatRub(SPA_PASSES.single.price),()=>confirmWellnessPurchase(()=>state,()=>({title:'SPA · один гость',price:SPA_PASSES.single.price,description:'Один визит. Массаж оплачивается отдельно.'}),()=>{const ok=send({type:'car_travel',place:'spa',...vehicle});if(ok)close();return ok;}),place.money<SPA_PASSES.single.price));
          if(!mini)for(const pass of ['pair','package'] as const)options.append(button(SPA_PASSES[pass].name+' · '+formatRub(SPA_PASSES[pass].price),()=>confirmWellnessPurchase(()=>state,()=>({title:SPA_PASSES[pass].name,price:SPA_PASSES[pass].price,description:'Цена за двоих. Списание после согласия обоих.'}),()=>{const ok=send({type:'spa_trip',pass});if(ok)close();return ok;}),place.money<SPA_PASSES[pass].price));
        }else if(destination==='fitness'||destination==='clinic'){
          options.append(button('Поехать одному',()=>solo(destination)));
          if(!mini)options.append(button('Поехать вдвоём',()=>{if(send(destination==='fitness'?{type:'fitness_trip'}:{type:'clinic_trip'}))close();}));
        }else if(destination==='grooming'||destination==='work-clinic'){
          for(const pet of ['verdell','simba'] as const)options.append(button('🐾 С '+(pet==='verdell'?'Верделлом':'Симбой'),()=>solo(destination,{pet}),petBusy(pet)));
        }else options.append(button('Поехать · '+travelName(destination),()=>solo(destination as Extract<WorldCommand,{type:'car_travel'}>['place'])));
      }else{
        options.append(element('small','car-menu-note',mini?'Mini Cooper · выбери направление':'Семейная машина · выбери направление'));
        const details=new Set<PlaceId>([SEA_PLACE,'lake','resort','snow-valley','venue','spa','fitness','clinic','grooming','work-clinic']);
        options.append(travelCatalog(carDestinations(place,role,mini),carFilter,filter=>{carFilter=filter;draw();panel.scrollTop=0;},destination=>{
          const b=travelTile(destination,()=>{
            if(details.has(destination)){carPage=destination;draw();panel.scrollTop=0;}
            else solo(destination as Extract<WorldCommand,{type:'car_travel'}>['place']);
          },false,details.has(destination)?'Выбрать поездку ›':CAR_LOCAL.includes(destination)?'Можно и пешком':'На машине');
          if(details.has(destination))b.dataset.carPage=destination;
          return b;
        }));
        if(mini)options.append(element('small','car-menu-note','Парные поездки, PLAY ARENA, Лазурный берег и Снежная долина — на семейной машине.'));
      }
    } else if(station.action.kind==='career'&&place.world.vetVisit?.owner===role){
      const pet=place.world.vetVisit.pet,h=petHealth(place,pet);
      options.append(element('small','',(pet==='verdell'?'Верделл':'Симба')+' · '+(h.illness?h.illness.diagnosed?PET_CONDITIONS[h.illness.id].name:'Недомогание':'Здоров')));
      options.append(element('small','',petHealthNote(place,pet)));
      options.append(element('small','health110-price','Бюджет: '+formatRub(place.money)+' · оплата после завершения'));
      const entries=(Object.keys(VET_SERVICES) as (keyof typeof VET_SERVICES)[]).filter(a=>VET_SERVICES[a].station===station.id);
      entries.sort((a,b)=>Number(vetAvailable(place,pet,b))-Number(vetAvailable(place,pet,a)));
      const unavailable=element('details','health110-unavailable');unavailable.append(element('summary','','Другие услуги'));
      for(const a of entries){const s=VET_SERVICES[a],reason=vetDenial(place,pet,a),note=a==='vetCheckup'?'Профилактика · раз в 7 игровых дней.':a==='vetVaccination'?'Необязательная запись в ветпаспорте · раз в 30 игровых дней.':a==='vetTreatment'?'Ускоряет восстановление.':a==='vetMedicine'?'Лекарство можно дать дома.':'Устанавливает диагноз.';
        (reason?unavailable:options).append(medicalCard(s.name,formatRub(s.price),s.seconds,note,reason??(place.money<s.price?'Недостаточно средств.':undefined),()=>confirmWellnessPurchase(()=>state,fresh=>fresh.world.places[role]==='work-clinic'&&fresh.world.vetVisit?.owner===role&&fresh.world.vetVisit.pet===pet&&vetAvailable(fresh,pet,a)?{title:s.name,price:s.price,description:(pet==='verdell'?'Верделл':'Симба')+' · оплата только после завершения услуги.',stamp:JSON.stringify([pet,a,petHealth(fresh,pet).illness?.id])}:undefined,()=>{const ok=send({type:'local_activity',action:a,station:station.id});if(ok)close();return ok;})));
      }
      if(unavailable.childElementCount>1){unavailable.open=oldMedicalFold??!entries.some(a=>vetAvailable(place,pet,a));options.append(unavailable);}
      if(station.id!=='service'&&station.id!=='records')options.append(element('small','','Осмотр и лечение — у смотрового стола, лекарства — у стойки записей.'));
    } else if(station.action.kind==='grooming'){
      const visit=place.world.groomVisit;if(visit&&place.pets[visit.pet].groomedUntil!>clockMinutes(place.clock))options.append(element('small','','Ухоженный питомец · эффект до дня '+(Math.floor(place.pets[visit.pet].groomedUntil!/1440)+1)));options.append(element('small','',visit?.pet==='verdell'?'Верделл · уход за шпицем':'Симба · деликатный уход'));if(station.action.facility==='care'){for(const [id,d] of Object.entries(GROOM_SERVICES))if(visit?.pet===d.pet)options.append(button(d.name+' · '+formatRub(d.price)+' · '+d.seconds+' сек.',()=>{if(send({type:'local_activity',station:station.id,action:id as keyof typeof GROOM_SERVICES}))close();},!!groomingDenial(place,role,id as keyof typeof GROOM_SERVICES)));}else options.append(element('small','','Оплата после завершения процедуры.'));
    } else if(station.action.kind==='arena-preview'){
      if(station.action.zone==='darts'){
        const g=VENUE_GAMES.venueDarts,h=(place.dartsHistory??[]).filter(r=>r.source==='arena');
        options.append(element('strong','','Дартс · 5 раундов по 3 броска'),element('small','','Прицел, сила, ручные броски · '+formatRub(g.price)+' за завершённую партию на двоих'));
        if(cafeSocial)options.append(button('Играть вдвоём',()=>{if(cafeSocial('venueDartsManual'))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));
        if(h.length){options.append(element('small','','Победы: Влад '+h.filter(r=>r.vlad>r.alina).length+' : '+h.filter(r=>r.alina>r.vlad).length+' Алина'),element('small','','Рекорды: Влад '+Math.max(...h.map(r=>r.vlad))+' · Алина '+Math.max(...h.map(r=>r.alina))));for(const r of h.slice(0,5))options.append(element('small','','Матч '+r.vlad+' : '+r.alina));}
      }else if(station.action.zone==='gladiator'){const g=VENUE_GAMES.venueGladiator,h=place.gladiatorHistory??[];options.append(element('strong','','GLADIATOR · Мягкая арена'),element('small','','До трёх побед · не более пяти раундов · '+formatRub(g.price)+' за завершённую партию на двоих'));if(cafeSocial)options.append(button('Начать дуэль',()=>{if(cafeSocial('venueGladiatorManual'))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));if(h.length){options.append(element('small','','Победы: Влад '+h.filter(r=>r.vlad>r.alina).length+' : '+h.filter(r=>r.alina>r.vlad).length+' Алина'));for(const r of h.slice(0,5))options.append(element('small','','Матч '+r.vlad+' : '+r.alina));}
      }else if(station.action.zone==='dance'){const g=VENUE_GAMES.venueDance,h=place.danceHistory??[];options.append(element('strong','','DANCE DUEL · 48 шагов'),element('small','','Одновременный ритм · три темпа · '+formatRub(g.price)+' за завершённую партию на двоих'));if(cafeSocial)options.append(button('Начать дуэль',()=>{if(cafeSocial('venueDanceManual'))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));if(h.length){options.append(element('small','','Победы: Влад '+h.filter(r=>r.vlad>r.alina).length+' : '+h.filter(r=>r.alina>r.vlad).length+' Алина'),element('small','','Рекорды: Влад '+Math.max(...h.map(r=>r.vlad))+' · Алина '+Math.max(...h.map(r=>r.alina))));for(const r of h.slice(0,5))options.append(element('small','','Матч '+r.vlad+' : '+r.alina));}
      }else if(station.action.zone==='archery'){const g=VENUE_GAMES.venueArchery,h=place.archeryHistory??[];options.append(element('strong','','ARCHERY · 8 стрел каждому'),element('small','','Натяжение, прицел, дуга полёта · '+formatRub(g.price)+' за завершённую партию на двоих'));if(cafeSocial)options.append(button('Начать дуэль',()=>{if(cafeSocial('venueArcheryManual'))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));if(h.length){options.append(element('small','','Победы: Влад '+h.filter(r=>r.vlad>r.alina).length+' : '+h.filter(r=>r.alina>r.vlad).length+' Алина'),element('small','','Рекорды: Влад '+Math.max(...h.map(r=>r.vlad))+' · Алина '+Math.max(...h.map(r=>r.alina))));for(const r of h.slice(0,5))options.append(element('small','','Матч '+r.vlad+' : '+r.alina));}
      }else if(station.action.zone==='gallery'){const g=VENUE_GAMES.venueGallery,h=place.galleryHistory??[];options.append(element('strong','','TARGET LAB · Световой тир'),element('small','','12 попыток каждому · движущиеся мишени, бонус за серии · '+formatRub(g.price)+' за двоих'));if(cafeSocial)options.append(button('Начать дуэль',()=>{if(cafeSocial('venueGalleryManual'))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));if(h.length){options.append(element('small','','Победы: Влад '+h.filter(r=>r.vlad>r.alina).length+' : '+h.filter(r=>r.alina>r.vlad).length+' Алина'),element('small','','Рекорды: Влад '+Math.max(...h.map(r=>r.vlad))+' · Алина '+Math.max(...h.map(r=>r.alina))));for(const r of h.slice(0,5))options.append(element('small','','Матч '+r.vlad+' : '+r.alina));}
      }else{options.append(element('strong','','Новая зона PLAY ARENA'));options.append(element('small','','Площадка подготовлена. Управляемая игра ещё в разработке; оплата и результаты пока отключены.'));}
    } else if(station.action.kind==='venue'){
      const id=station.action.facility;
      if(id==='reception')options.append(element('small','','Оплата каждой партии только после завершения. Выберите игровую зону.'));
      else {const g=VENUE_GAMES[id];options.append(element('small','',g.name+' · '+g.seconds+' сек. · '+formatRub(g.price)+' за двоих'));if(cafeSocial){options.append(button('Наблюдать · автоигра',()=>{if(cafeSocial(id))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));if(id==='venueBowling'||id==='venueHockey'||id==='venueBilliards'||id==='venueJenga')options.append(button(id==='venueBowling'?'🎳 Играть вручную · 5 фреймов':id==='venueHockey'?'🏒 Играть вручную · до 7 голов':id==='venueBilliards'?'🎱 Играть вручную · 9 шаров':'🧱 Играть вручную · башня',()=>{if(cafeSocial(id+'Manual'))close();},place.money<g.price||place.world.places[role==='vlad'?'alina':'vlad']!=='venue'));}}
      const manualHistory=id==='venueBowling'?place.bowlingHistory:id==='venueHockey'?place.hockeyHistory:id==='venueBilliards'?place.poolHistory:id==='venueJenga'?place.jengaHistory:undefined;
      if(manualHistory?.length){const h=manualHistory;options.append(element('strong','','Ручные партии · Влад '+h.filter(r=>r.vlad>r.alina).length+' : '+h.filter(r=>r.alina>r.vlad).length+' Алина'));for(const r of h.slice(0,5))options.append(element('small','','Влад '+r.vlad+' : '+r.alina+' Алина'));}
    } else if(station.action.kind==='sea-breeze'){
      const {facility}=station.action,visit=place.world.seaVisit,now=clockMinutes(place.clock);
      const guest=seaGuest(place,role), partner=role==='vlad'?'alina':'vlad', rented=seaCottage(place);
      const remaining=Math.max(0,(visit?.cottageUntil??0)-now);
      const profile=place.world.seaProfile?.[role];
      if(facility==='reception'){
        options.append(element('small','car-menu-note',rented?'Домик · осталось '+Math.floor(remaining/60)+' ч '+remaining%60+' мин':'Летний домик · '+formatRub(SEA_COTTAGE_PRICE)+' в сутки на семью'));
        const rental=fold('sea-rental',rented?'Продлить аренду':'Арендовать домик',true);
        for(const days of [1,2,3] as const){
          const price=days*SEA_COTTAGE_PRICE, label=days+' '+(days===1?'сутки':'суток'), previousUntil=visit?.cottageUntil??0;
          const until=Math.max(now,previousUntil)+days*1440;
          const entry=button(label+' · '+formatRub(price),()=>confirmWellnessPurchase(()=>state,
            ()=>({title:'Летний домик · '+label,price,description:'Выезд в '+Math.floor(until%1440/60)+':'+String(until%60).padStart(2,'0')+', игровой день '+Math.ceil(until/1440)+'. Действует на обоих гостей.'}),
            ()=>{const ok=send({type:'sea_rent',days,previousUntil});if(ok)close();return ok;}),
            !guest||place.money<price||remaining+days*1440>4320);
          entry.dataset.seaRent=String(days);rental.append(entry);
        }
        options.append(rental);
        const directory=fold('sea-directory','Указатель курорта',false);
        for(const key of ['beach','sun','bar','surf','ski','cliff','dive','yacht','terrace','sunset','volley','pets'] as const){
          directory.append(button(SEA_SITES[key].name,()=>{if(send({type:'approach',place:SEA_PLACE,station:seaStation(key)}))close();}));
        }
        options.append(directory,button('Общий вид берега',()=>{getWorld().seaCamera('overview');close();}),button('Вернуться домой',()=>go('home')));
      }
      if(facility==='wardrobe'){
        const gear=place.world.wardrobe??defaultWardrobe(),personal=gear[role];
        if(!rented)options.append(element('p','','Гардероб входит в аренду домика.'));
        else{
          const group=fold('sea-wardrobe','Ваши комплекты',true);
          for(const [id,title] of PREVIEW_LOOKS[role])if(personal.owned.includes(id))
            group.append(button(title,()=>send({type:'clothing_wear',look:id}),!personal.auto&&personal.worn===id&&!personal.equipped));
          options.append(group);
        }
      }
      if(facility==='sun'){
        const tan=seaTan(place,role), tag=tan>=70?'насыщенный':tan>=35?'заметный':tan>=8?'лёгкий':'пока нет';
        options.append(element('small','car-menu-note','Загар · '+tag+((profile?.creamUntil??0)>now?' · крем действует':'')+((profile?.heatUntil??0)>now?' · лучше отдохнуть в тени':'')));
      }
      if(facility==='sand'){
        const collection=fold('sea-shells','Ракушки · '+(profile?.shells.length??0)+'/'+SEA_SHELLS.length,false);
        for(const shell of profile?.shells??[])collection.append(element('small','',SEA_SHELLS[shell]));
        options.append(collection);
      }
      if(facility==='sunset'||facility==='dive'||facility==='yacht'){
        if(photo)options.append(button('Сделать фото для семейного альбома',photo));
      }
      if(facility==='beach'||facility==='sunset')options.append(button('Осмотреть берег',()=>{getWorld().seaCamera(facility==='beach'?'coast':facility);close();}));
      const solo=Object.entries(SEA_ACTIONS).filter(([id,d])=>d.facility===facility&&!('paired' in d)&&!id.startsWith('seaTerraceDrink-'));
      if(solo.length){
        const folders=facility==='bar'?
          {drinks:fold('sea-cold','Холодные напитки',true),warm:fold('sea-warm','Кофе и чай',false),food:fold('sea-snacks','Десерты и фрукты',false)}:null;
        const list=folders?.drinks??fold('sea-solo',facility==='sofa'?'Netflix · включено в аренду':'Местные занятия',true);
        for(const [id,d] of solo){
          const action=id as SeaAction, detail=seaAction(action), price=seaPrice(action,false);
          const denied=detail.cottage&&!rented?'арендуйте домик':action==='seaDogWalk'&&!visit?.pets?.includes('verdell')||action==='seaPetCare'&&!visit?.pets?.length?'питомцы дома':undefined;
          const run=()=>{const ok=send({type:'local_activity',station:station.id,action,confirmedPrice:price});if(ok)close();return ok;};
          const b=button(d.name+(['seaTerraceRest','seaCoffee','seaTea'].includes(action)?' · без таймера':' · '+d.seconds+' с')+(price?' · '+formatRub(price):'')+(denied?' · '+denied:''),()=>{
            if(price)confirmWellnessPurchase(()=>state,()=>({title:d.name,price,description:'За одну услугу. Оплата после её завершения.'}),run);
            else run();
          },!guest||!!denied||place.money<price);
          b.dataset.seaAction=id;
          (folders?(d.mode==='eat'?folders.food:detail.drink==='coffee'||detail.drink==='tea'?folders.warm:folders.drinks):list).append(b);
        }
        options.append(list);
        if(folders)options.append(folders.warm,folders.food);
      }
      const pairs=Object.entries(SEA_PAIRS).filter(([,pair])=>seaAction(pair[0]).facility===facility);
      if(cafeSocial&&pairs.length){
        const list=fold('sea-pairs','Вдвоём',!solo.length);
        for(const [id,[action,label]] of pairs){
          const d=seaAction(action),price=seaPrice(action,true),eligible=seaGuest(place,partner);
          const b=button(label+(price?' · '+formatRub(price)+' за двоих':'')+(action==='seaTerraceRest'?' · без таймера':' · '+d.seconds+' с'),()=>{
            const invite=()=>{const ok=cafeSocial(id);if(ok)close();return ok;};
            if(price)confirmWellnessPurchase(()=>state,()=>({title:label,price,description:'Стоимость за двоих. Сначала согласие партнёра, затем оплата по итогам.'}),invite);
            else invite();
          },!guest||!eligible||place.money<price||!!d.cottage&&!rented);
          b.dataset.seaTogether=id;list.append(b);
        }
        options.append(list);
      }
    } else if(station.action.kind==='snow-valley'){
      const stay=place.world.snowValley, facility=station.action.facility, now=clockMinutes(place.clock);
      const access=snowAccess(place,role),partner=role==='vlad'?'alina':'vlad',meal=snowMeal(place),next=snowNextMeal(place);
      const time=stay?Math.max(0,stay.until-now):0,order=stay?.orders[role];
      options.append(element('small','car-menu-note',access?'Шале · остаток '+Math.floor(time/60)+' ч '+time%60+' мин':'Срок аренды истёк'));
      const counter=station.id==='snow-cafe-counter';
      const run=(action:SnowAction)=>{if(send({type:'local_activity',station:counter?'snow-cafe':station.id,action}))close();};
      if(facility==='reception'){
        options.append(element('small','',meal?.served?'Питание уже подано в шале':next?'Следующая подача · '+Math.floor(next.at%1440/60)+':'+String(next.at%60).padStart(2,'0'):'Следующий приём пищи за пределами аренды'));
        const extend=fold('snow-extend','Продлить проживание',false);
        if(stay)for(const [id,tariff] of Object.entries(SNOW_PASSES))extend.append(button(tariff.name+' · '+formatRub(tariff.price),()=>{
          if(send({type:'snow_extend',pass:id as SnowPass,previousUntil:stay.until}))close();
        },!access||place.money<tariff.price||time+tariff.minutes>4320));
        options.append(extend,button('Общий вид курорта',()=>{getWorld().snowCamera('overview');close();}),button('Вернуться домой',()=>go('home')));
        const guide=fold('snow-directory','Куда пойдём?',true);
        for(const key of ['hearth','dining','media','tub','tubing','skate','snow','cafe','lookout','walk'] as const){
          const site=stationById(location,snowStation(key))!;
          guide.append(button(SNOW_LAYOUT[key].name,()=>{if(send({type:'approach',place:location,station:site.id}))close();}));
        }
        options.append(guide);
      }
      if(facility==='dining')options.append(element('small','',meal?.served?meal.remaining.includes(role)?'Ваша порция на столе':'Ваша порция уже получена':meal?'Сотрудник несёт блюда':'Подача 08–11, 13–16 и 19–22'));
      if(facility==='lookout'){
        options.append(button('Обзор долины',()=>{getWorld().snowCamera('lookout');close();}));
        if(photo)options.append(button('Сделать фото для семейного альбома',photo));
      }
      if(counter)options.append(element('p','map-place-detail','Закажите напиток или блюдо у стойки. Когда заказ готов, нажмите «Забрать заказ» — персонаж сам сядет за столик.'));
      if(facility==='cafe'||facility==='hearth'||facility==='tub'){
        if(order)options.append(element('small','',SNOW_MENU[order.item].name+' · '+(order.readyAt<=now?'заказ готов':'готовится · '+(order.readyAt-now)+' мин')+(order.target!==facility?' · заказ уже в другом месте: '+SNOW_LAYOUT[order.target].name:'')));
        else{
          const menu=fold('snow-menu',facility==='cafe'?'Меню кафе':'Горячие напитки',facility==='cafe');
          for(const [id,item] of Object.entries(SNOW_MENU)){
            if(facility!=='cafe'&&'recipe' in item)continue;
            menu.append(button(item.name+' · '+formatRub(item.price),()=>{
              if(send({type:'snow_order',item:id as SnowMenuItem,target:facility}))close();
            },!access||place.money<item.price));
          }
          options.append(menu);
        }
      }
      if(facility==='media')options.append(element('strong','','PS5 · все игры включены в аренду'),element('small','','Одиночные и совместные игры на большом ТВ. Покупать игры для шале не нужно.'));
      if(facility==='tubing')options.append(element('small','','Каждый заезд разный: скорость, заносы, развороты и смешные падения. Вдвоём — гонка на время.'));
      for(const id of Object.keys(SNOW_ACTIONS) as SnowAction[]){
        const d=snowActivity(id);if(d.facility!==facility||counter&&id!=='snowCafeOrder')continue;
        if(id==='snowFireOn'&&stay?.fire||id==='snowFireOff'&&!stay?.fire)continue;
        if(d.meal&&d.meal!==meal?.meal||d.delivery&&order?.target!==d.delivery)continue;
        if(id==='snowSnowball'||d.game&&CONSOLE_GAMES[d.game].mode==='coop')continue;
        const unavailable=d.meal&&(!meal?.served||!meal.remaining.includes(role))?'Порция недоступна':
          d.delivery&&order&&order.readyAt>now?'Готовится':
          (snowNeedsDog(id)&&!stay?.pets?.includes('verdell')||facility==='pets'&&!stay?.pets?.length)?'Питомцы дома':undefined;
        const entry=button((id==='snowCafeOrder'?'Забрать заказ за столиком':d.name)+(unavailable?' · '+unavailable:''),()=>run(id),!access||!!unavailable);
        entry.dataset.snowAction=id;options.append(entry);
      }
      if(cafeSocial)for(const [id,pair] of Object.entries(SNOW_PAIR_ACTIONS)){
        const d=snowActivity(pair.action);if(counter||d.facility!==facility||d.meal&&d.meal!==meal?.meal)continue;
        const other=snowAccess(place,partner),blocked=d.meal&&(!meal?.served||meal.remaining.length!==2);
        const entry=button(pair.title+(!other?' · нужен второй гость':''),()=>{if(cafeSocial(id))close();},!access||!other||!!blocked);
        entry.dataset.snowTogether=id;options.append(entry);
      }
    } else if(station.action.kind==='resort'){
      const visit=place.world.resort,access=resortAccess(place,role),facility=station.action.facility;options.append(element('small','',access?'Аренда действует · питание включено':'Аренда завершена. Выезд через ворота.'));
      if(facility==='pool')options.append(element('small','','Плавающий завтрак · 08:00–11:00 · доплата за подачу; заменяет обычный завтрак.'));if(facility==='massage')options.append(element('small','','Оплата только после завершения процедуры.'));if(facility==='terrace')for(const [id,m] of Object.entries(RESORT_MEALS))options.append(element('small','',m.name+' · '+Math.floor(m.start/60)+':00–'+Math.floor(m.end/60)+':00'+(resortMealKey(place,role,id as keyof typeof RESORT_MEALS)?' · готово к подаче':'')));
      if(facility==='terrace'){const service=resortService(place);if(service&&!service.served)options.append(element('small','','Официант несёт блюда на веранду'));}
      if(facility==='bar'){options.append(element('strong','','Наборы для мангала · 2 порции'));for(const [id,d] of Object.entries(RESORT_GRILL)){if(id==='ribeye')options.append(element('strong','','Премиальная гастрономия · 2 порции'));options.append(button(d.name+' · '+formatRub(d.price)+' · в запасе '+(visit?.raw?.[id as ResortGrill]??0),()=>{if(send({type:'resort_buy_meat',item:id as ResortGrill}))close();},!access||place.money<d.price||(visit?.raw?.[id as ResortGrill]??0)>=3));}options.append(element('strong','','Карта напитков'));}
      if(facility==='media'){options.append(element('strong','','Netflix · включено в аренду'));for(const [id,d] of Object.entries(RESORT_MEDIA)){if(d.game)continue;const line=element('div','');line.append(button(d.name,()=>{if(send({type:'local_activity',station:station.id,action:id as ResortAction}))close();},!access),button('Вдвоём',()=>{if(cafeSocial?.(id))close();},!access));options.append(line);}options.append(element('strong','','Nintendo Switch 2 · все игры куплены'));for(const [id,d] of Object.entries(RESORT_MEDIA)){if(!d.game)continue;const line=element('div','');line.append(element('small','',d.name));if(d.solo)line.append(button('Играть',()=>{if(send({type:'local_activity',station:station.id,action:id as ResortAction}))close();},!access));if(d.paired)line.append(button('Вдвоём',()=>{if(cafeSocial?.(id))close();},!access));options.append(line);}}
      if(facility==='pets'&&visit?.pets?.length){options.append(element('p','map-place-detail','Верделл: '+resortPetPortions(visit,'verdell')+'/'+RESORT_FEEDER_CAPACITY+' порций · Симба: '+resortPetPortions(visit,'simba')+'/'+RESORT_FEEDER_CAPACITY+' · Автоподача, вода, лежанки и туалеты включены.'));}
      const drinksInWater=['tub','jacuzzi','terrace','dining','cabana'].includes(facility);
      const wellnessDrinks=drinksInWater?fold('resort-wellness-drinks','Напитки к месту отдыха',false):undefined;
      for(const [id,d] of Object.entries(RESORT_ACTIONS))if(d.facility===facility&&!d.media&&(facility!=='pets'||visit?.pets?.length)){const drink=d.drink?RESORT_DRINKS[d.drink]:undefined;const swimDenial=id==='resortLake'||id==='resortPool'||isResortCraft(id)?resortSwimDenial(place,role,id!=='resortPool'):undefined;const label=d.name+(resortRestBase(id)===id?' · пока не встану':'')+(swimDenial?' · '+swimDenial:'')+(d.cook?' · наборов '+(visit?.raw?.[d.cook]??0):d.eat?' · порций '+(visit?.cooked?.[d.eat]??0):drink?' · '+formatRub(drink.price):'');(drink&&wellnessDrinks?wellnessDrinks:options).append(button(label,()=>{const run=()=>{const ok=send({type:'local_activity',station:station.id,action:id as ResortAction});if(ok)close();return ok;};const price=id==='resortFloatingBreakfast'?RESORT_FLOAT_BREAKFAST.price:isResortMassage(id)?RESORT_MASSAGES[id].price:drink?.price??0;if(price)confirmWellnessPurchase(()=>state,fresh=>resortAccess(fresh,role)&&(id!=='resortFloatingBreakfast'||!resortFloatingDenial(fresh,role))?{title:d.name,price,description:'Для текущего персонажа. Оплата после завершения.',stamp:JSON.stringify([fresh.world.resort?.from,fresh.world.resort?.until])}:undefined,run);else run();},!access||id==='resortFloatingBreakfast'&&!!resortFloatingDenial(place,role)||isResortMassage(id)&&place.money<RESORT_MASSAGES[id].price||!!swimDenial||!!d.meal&&!resortMealKey(place,role,d.meal)||!!d.cook&&(!(visit?.raw?.[d.cook])||(visit.cooked?.[d.cook]??0)>4)||!!d.eat&&!visit?.cooked?.[d.eat]||!!drink&&(place.money<drink.price||drink.alcohol&&resortAlcoholCount(place,role)>=3)));}
      for(const [id,d] of Object.entries(RESORT_PAIR_REST))if(d.station===station.id)options.append(button(d.name,()=>{const invite=()=>{const ok=!!cafeSocial?.(id);if(ok)close();return ok;};const price=d.action==='resortFloatingBreakfast'?RESORT_FLOAT_BREAKFAST.price*2:isResortMassage(d.action)?RESORT_MASSAGES[d.action].price*2:0;if(price)confirmWellnessPurchase(()=>state,fresh=>resortAccess(fresh,role)&&resortAccess(fresh,role==='vlad'?'alina':'vlad')?{title:d.name,price,description:'Цена за двоих. Согласие второго гостя и оплата после завершения.',stamp:JSON.stringify([fresh.world.resort?.from,fresh.world.resort?.until])}:undefined,invite);else invite();},!access||!resortAccess(place,role==='vlad'?'alina':'vlad')||d.action==='resortFloatingBreakfast'&&(!!resortFloatingDenial(place,role)||!!resortFloatingDenial(place,role==='vlad'?'alina':'vlad')||place.money<RESORT_FLOAT_BREAKFAST.price*2)||isResortMassage(d.action)&&place.money<RESORT_MASSAGES[d.action].price*2||isResortCraft(d.action)&&!!(resortSwimDenial(place,role,true)??resortSwimDenial(place,role==='vlad'?'alina':'vlad',true))));
      if(wellnessDrinks)options.append(wellnessDrinks);
      if(facility==='reception'&&visit)options.append(element('small','','Выезд через '+Math.max(0,Math.ceil((visit.until-now)/60))+' игровых ч.'));
    } else if(station.action.kind==='lake'){
      const visit=place.world.lake?.[role],access=lakeAccess(place,role);
      options.append(element('small','',access?'Билет действует ещё '+Math.ceil((visit!.until-now)/60)+' ч.':'Билет закончился'));
      if(visit?.catch){const fish=visit.catch;options.append(element('strong','','Улов: '+fishLabel(fish)+' · '+['Обычная','Крупная','Редкая'][LAKE_FISH[fish.species].tier]));options.append(button('Забрать улов',()=>{if(send({type:'lake_catch',keep:true}))close();},freshFish(place).length>=12||fish.expires<=now));options.append(button('Отпустить рыбу',()=>{if(send({type:'lake_catch',keep:false}))close();}));if(visit.rod&&station.action.facility==='fish'&&access){const again=Object.keys(FISH_ACTIONS).find(k=>FISH_ACTIONS[k as LakeFishAction]===visit.rod) as LakeFishAction;options.append(button('Забрать и продолжить',()=>{if(send({type:'lake_catch',keep:true,again,station:station.id}))close();},freshFish(place).length>=12||fish.expires<=now),button('Отпустить и продолжить',()=>{if(send({type:'lake_catch',keep:false,again,station:station.id}))close();}));}}
      if(station.action.facility==='rental'){
        const supplies=fold('grove','🍄 Грибы и походный кофе',true);const g=place.world.grove??emptyGrove();
        supplies.append(element('small','','Турка: '+(g.cezve?'куплена':'нет')+' · варок кофе: '+g.coffee+' · наборов: '+g.kits));
        for(const [id,p] of Object.entries(GROVE_GOODS)){const item=id as GroveGood;supplies.append(button(p.name+' · '+formatRub(p.price),()=>{if(send({type:'lake_rent',category:'grove',item}))close();},!access||!!grovePurchaseDenial(place,role,item)));}
        const tents=fold('tents','⛺ Палатки',true);
        for(const [id,p] of Object.entries(LAKE_TENTS))tents.append(button(p.name+' · '+formatRub(p.price),()=>{if(send({type:'lake_rent',category:'tent',item:id as LakeTent}))close();},!access||place.money<p.price||Object.values(place.world.lake??{}).some(v=>!!v.tent)));
        const tackle=fold('tackle','🎣 Снасти и прикормка',true);
        tackle.append(button(visit?.bait?'Прикормка активна · +8 п.п. к редкой рыбе':'Прикормка на весь визит · '+formatRub(LAKE_BAIT.price),()=>{if(send({type:'lake_buy_bait'}))close();},!access||!!visit?.bait||place.money<LAKE_BAIT.price));
        for(const [id,p] of Object.entries(LAKE_RODS))tackle.append(button(p.name+' · '+formatRub(p.price),()=>{if(send({type:'lake_rent',category:'rod',item:id as LakeRod}))close();},!access||place.money<p.price||!!visit?.rod));
      }else if(station.action.facility==='grove'){const g=place.world.grove??emptyGrove();options.append(element('small','','Семейный запас: '+MUSHROOM_IDS.map(k=>MUSHROOMS[k]+' '+g.mushrooms[k]).join(' · ')),button(visit?.basket?'Собирать грибы · 180 сек.':'Сначала арендуйте корзинку в прокате',()=>{if(send({type:'local_activity',station:station.id,action:'lakeGatherMushrooms'}))close();},!access||!visit?.basket));if(cafeSocial)options.append(button('Собирать грибы вместе · 180 сек.',()=>{if(cafeSocial('lakeGatherTogether'))close();},!access||!visit?.basket||!lakeAccess(place,role==='vlad'?'alina':'vlad')||!place.world.lake?.[role==='vlad'?'alina':'vlad']?.basket));
      }else if(station.action.facility==='pitch'){options.append(button('Выбрать площадку',()=>{if(send({type:'lake_pitch',station:station.id}))close();},!access||!visit?.tent||!!visit?.pitch||Object.values(place.world.lake??{}).some(v=>v.pitch===station.id)));const camp=lakeCampFor(place,station.id);if(camp?.tent){options.append(element('strong','',LAKE_TENTS[camp.tent].name));for(const action of ['lakeNap','lakeSleep'] as const)options.append(button(LAKE_REST[action].name+' · '+LAKE_REST[action].seconds+' сек.',()=>{if(send({type:'local_activity',station:station.id,action}))close();},!access||action==='lakeSleep'&&(visit?.pass==='day'||camp.pass==='day')));}}
      else if(station.action.facility==='fire'){
        const camp=Object.values(place.world.lake??{}).find(v=>v.pitch===station.id.replace('lake-fire-','lake-pitch-'));
        if(place.world.dogWalker&&place.world.places[place.world.dogWalker]==='lake'&&camp){options.append(button('🐾 Дать Верделлу лакомство',()=>{if(send({type:'lake_dog_treat',station:station.id,fish:false}))close();},!access),button('🐟 Угостить Верделла рыбкой',()=>{if(send({type:'lake_dog_treat',station:station.id,fish:true}))close();},!access||!camp.meals?.fish));}
        options.append(button('Посидеть у костра · пока не встану',()=>{if(send({type:'local_activity',station:station.id,action:'lakeFireRest'}))close();},!access||!camp?.fire));
        if(cafeSocial){const ready=lakeTalkStation(place,role)?.id===station.id;if(cafeTopicsOpen&&ready){for(const topic of LAKE_TALK_TOPICS.filter(t=>contextAvailable(t,place,role)))options.append(button(topic.title,()=>{if(cafeSocial(topic.id))close();}));options.append(button('Назад к костру',()=>{cafeTopicsOpen=false;draw();}));}else options.append(button('Поговорить у костра ›',()=>{cafeTopicsOpen=true;draw();},!ready));}
        for(const [id,p] of Object.entries(LAKE_MEAL_ACTIONS)){const action=id as LakeMealAction,d=LAKE_MEALS[p.meal],count=camp?.meals?.[p.meal]??0,denial=p.cook?groveRecipeDenial(place.world.grove??emptyGrove(),p.meal):undefined;options.append(button((p.cook?'Приготовить: ':'Съесть: ')+d.name+(p.cook?(denial?' · '+denial:d.price?' · '+formatRub(d.price)+' / 2 порции':' · 2 порции из запаса'):' · '+count+' порц.'+(p.meal==='coffee'?' · 180 сек.':'')),()=>{if(send({type:'local_activity',station:station.id,action}))close();},!access||!camp||(p.cook?!camp.fire||!!denial||count>2||place.money<d.price||(lakeNeedsFish(p.meal)&&freshFish(place).length===0):count<1)));}
        options.append(button(camp?.fire?'Потушить костёр':'Разжечь костёр',()=>{if(send({type:'lake_fire',station:station.id,lit:!camp?.fire}))close();},!access||!camp));
      }else if(['rest','swim','dog'].includes(station.action.facility)){
        for(const [key,d] of Object.entries(LAKE_LEISURE)){if(d.facility!==station.action.facility)continue;const action=key as keyof typeof LAKE_LEISURE;options.append(button(d.name+' · '+d.seconds+' сек.',()=>{if(send({type:'local_activity',station:station.id,action}))close();},!access||action==='lakeSwim'&&(!lakeCanSwim(place)||place.characters[role].energy<20)||d.facility==='dog'&&(!place.world.dogWalker||place.world.places[place.world.dogWalker]!=='lake')));}
        if(station.action.facility==='swim'&&!lakeCanSwim(place))options.append(element('small','','Купание открыто в ясную или облачную погоду от +20°C'));
      }else if(station.action.facility==='toilet'||station.action.facility==='wash'){const action=station.action.facility==='toilet'?'lakeToilet':'lakeWash';options.append(button(LAKE_CARE[action].name+' · бесплатно',()=>{if(send({type:'local_activity',station:station.id,action}))close();},!access));}else if(station.action.facility==='fish'){const rod=visit?.rod;options.append(element('small','',rod?LAKE_RODS[rod].name+' · '+LAKE_RODS[rod].seconds+' сек.':'Сначала арендуй снасть в прокате'));if(rod){const action=Object.keys(FISH_ACTIONS).find(k=>FISH_ACTIONS[k as LakeFishAction]===rod) as LakeFishAction;options.append(button('Забросить снасть',()=>{if(send({type:'local_activity',station:station.id,action}))close();},!access||!!visit.catch));}options.append(element('small','','Улов в термосумке: '+freshFish(place).length+'/12 · рекорд '+((place.world.fishing?.record[role]??0)/1000).toFixed(2)+' кг'));}
    } else if(station.action.kind==='spa'){
 const a=station.action.facility,visit=place.world.spa?.[role];
 if(a==='reception')options.append(element('small','',visit?SPA_PASSES[visit.pass].name+' · оплачено':'Посещение не оплачено'));
 else if((a==='spaLocker'||a==='spaShower')&&!station.id.endsWith('-'+role[0]))options.append(element('small','','Выбери свою раздевалку или душ'));
 else options.append(button((a==='spaLocker'?(visit?.changed===false?'Надеть одежду для SPA':'Надеть свою одежду'):SPA_ACTIVITIES[a].name)+(a==='spaMassage'&&visit?.pass!=='package'?' · '+formatRub(SPA_MASSAGE_PRICE):''),()=>{const run=()=>{const ok=send({type:'local_activity',station:station.id,action:a});if(ok)close();return ok;};if(a==='spaMassage'&&visit?.pass!=='package'&&!visit?.progress?.[a])confirmWellnessPurchase(()=>state,s=>spaDenial(s,role,a)?undefined:{title:'Массаж SPA',price:SPA_MASSAGE_PRICE,description:'Одна процедура для текущего персонажа.'},run);else run();},!!spaDenial(place,role,a)));
    } else if(station.action.kind==='dev-studio'){
      options.append(element('strong','',place.flagship.vlad.studio?.name??'Студия разработки'));
      const equipment=(id:DevStudioEquipment)=>{const q=DEV_STUDIO_EQUIPMENT[id],owned=place.flagship.vlad.studio?.equipment?.[id],reason=devStudioEquipmentDenial(place,role,id);options.append(element('small','',q.detail),button(owned?'Установлено · '+q.name:'Установить: '+q.name+' · '+formatRub(q.price),()=>studioCommand?.({type:'studio_buy',equipment:id}),!!reason||!studioCommand));if(reason&&!owned)options.append(element('small','',reason));};
      if(station.action.facility==='desk'){options.append(element('small','','Рабочая станция · ускорение этапов '+devStudioSpeed(place)+'% · проекты и собственные продукты'),button('Открыть рабочий компьютер',()=>{close();openStudio?.();},role!=='vlad'||!!place.activeShifts[role]));equipment('workstation');}
      else {
        const p=place.flagship.vlad.project,c=contractById(p?.contract),profile=place.education.characters.vlad,blocked=role!=='vlad'||!!place.activeShifts.vlad||!!place.careers.residents.vlad.shift||!studioCommand;
        if(station.action.facility==='meeting'){
          options.append(element('small','','Переговорная · обсуждение условий текущего заказа'));
          if(!p||!c)options.append(element('small','','Нет активного проекта. Выбери заказ на рабочем ПК.'));
          else {options.append(element('strong','',c.client+' · '+c.title));const incident=pendingIncident(p),chosen=chosenIncident(p);
            if(incident){options.append(element('p','',incident.prompt));for(const [choice,d] of incident.choices.entries()){const need=decisionSkillNeed(profile,c.id,choice);options.append(element('small','',d.label+' · '+(d.cost?formatRub(d.cost):'без расходов')+(d.extraMinutes?' · срок +'+d.extraMinutes/60+' ч.':'')+(d.payPercent?' · оплата '+(d.payPercent>0?'+':'')+d.payPercent+'%':'')+(need?' · '+need.label+' '+need.level+'/'+need.need:'')),button('Согласовать: '+d.label,()=>studioCommand?.({type:'flagship_decide',id:p.id,choice}),blocked||place.money<d.cost||!!need&&need.level<need.need));}}
            else options.append(element('small','',chosen?'Согласовано: '+chosen.feedback:'Пока нет новых вопросов от заказчика.'));
          }
          if(p&&c){options.append(element('strong','','Команда проекта'));if(p.studioHelp){const q=DEV_STUDIO_TEAM[p.studioHelp.specialist];options.append(element('small','',q.name+' · '+q.role+' · оплачено · экономия '+q.minutes+' мин. · качество +'+q.quality));}else for(const id of Object.keys(DEV_STUDIO_TEAM) as DevStudioSpecialist[]){const q=DEV_STUDIO_TEAM[id],reason=devStudioHelpDenial(place,role,c,id);options.append(element('small','',q.name+' · '+q.role+' · '+q.detail),element('small','','−'+q.minutes+' мин. · качество +'+q.quality+' · '+formatRub(devStudioTaskPrice(place,id))),button('Поручить: '+q.name,()=>studioCommand?.({type:'studio_delegate',id:p.id,stage:p.scores.length,specialist:id}),blocked||!!reason));if(reason)options.append(element('small','',reason));}}
          const d=place.flagship.vlad.studio;
          if(d){const progress=element('details','salon-case');progress.dataset.devStudioTeam='';progress.open=teamOpen;progress.append(element('summary','','Развитие команды'));const v=devStudioExpansionProgress(place),q=DEV_STUDIO_EXPANSION_REQUIREMENTS,reason=devStudioExpansionDenial(place,role);if(d.expandedAt===undefined){progress.append(element('small','','Крупные проекты '+v.completed+'/'+q.completed+' · организация '+v.organization+'/'+q.organization+' · оборудование '+v.equipment+'/'+q.equipment),button('Оборудовать командную зону · '+formatRub(DEV_STUDIO_EXPANSION_PRICE),()=>studioCommand?.({type:'studio_expand'}),blocked||!!reason));if(reason)progress.append(element('small','',reason));}else{progress.append(element('small','','Командная зона открыта. Оплата партнёров только за поручения.'));for(const id of Object.keys(DEV_STUDIO_TEAM) as DevStudioSpecialist[]){const e=DEV_STUDIO_TEAM[id],h=DEV_STUDIO_HIRE[id],why=devStudioHireDenial(place,role,id);progress.append(element('small','',e.name+' · '+e.role+' · ставка '+formatRub(devStudioTaskPrice(place,id))),button(d.team?.[id]?'В команде · '+e.name:'Пригласить в команду: '+e.name+' · '+formatRub(h.price),()=>studioCommand?.({type:'studio_hire',specialist:id}),blocked||!!why));if(why&&!d.team?.[id])progress.append(element('small','',why));}}options.append(progress);}
          options.append(button('Открыть карьеру',()=>{close();openCareer();}));
        }else{
          options.append(element('small','','Тестовый стенд · проверка текущей рабочей ветки'));
          equipment('qa');const module=c&&p?devModule(c,p.scores.length):undefined,w=p?.workspace,lab=!!place.flagship.vlad.studio?.equipment?.qa;
          if(!c||!p||!module)options.append(element('small','','Нет активной сборки для проверки.'));
          else if(pendingIncident(p))options.append(element('small','','Сначала согласуй запрос заказчика в переговорной.'));
          else if(!w)options.append(element('small','','Сначала выбери реализацию на рабочем ПК.'));
          else{options.append(element('strong','',module.file+' · '+module.title));
            const action=(label:string,action:DevAction)=>button(label,()=>studioCommand?.({type:'flagship_dev',id:p.id,stage:p.scores.length,action}),blocked||!!devActionDenial(c,p,profile,action));
            if(w.tested)for(const t of devTests(c,w,w.retested))options.append(element('small',t.passed?'dev-pass':'dev-fail',(t.passed?'✓ ':'✕ ')+t.name+' · '+String(t.actual)+' / '+String(t.expected)));
            if(!w.tested)options.append(action('Запустить тесты · +'+(lab?5:10)+' мин.','test'));
            if(w.tested&&!w.fixed&&w.implementation===0)options.append(action(module.patch+' · +20 мин.','fix'));
            if(w.fixed&&!w.retested)options.append(action('Повторить проверку · +'+(lab?5:10)+' мин.','retest'));
            options.append(element('small','','Подготовка: '+devStudioPreparationMinutes(place,role,w,devEffects(c,w).minutes)+' игровых мин. добавится к этапу. Результат общий с рабочим ПК.'));
          }
        }
      }
    } else if(station.action.kind==='salon'){
      const p=place.salon,b=salonCurrentBooking(place),schedule=salonBookings(place),day=place.clock.day;
      options.append(element('small','','Рабочее место Алины'));
      if(station.action.facility==='reception'){
        options.append(element('small','','Выручка '+formatRub(p?.revenue??0)+' · расходы '+formatRub(p?.spent??0)));
        if(p?.owned){
          options.append(element('strong','salon-start',salonStudioName(p)+(salonExpanded(p)?' · собственная студия':' · свой кабинет')),element('small','','Без ежедневной аренды'));
          const branding=element('details','salon-case');branding.dataset.salonSection='branding';branding.open=openSalon.has('branding');branding.append(element('summary','','Название и вывеска'));
          const name=element('input','salon-studio-name');name.type='text';name.maxLength=64;name.autocomplete='off';name.setAttribute('aria-label','Название студии');name.dataset.salonStudioName='';name.value=studioNameDraft??salonStudioName(p);name.disabled=role!=='alina'||pending!==null;
          const rename=button('Сохранить название',()=>{const chosen=normalizeSalonStudioName(name.value);if(!chosen||!state)return;studioNameDraft=undefined;transaction({type:'salon_rename',name:chosen,sequence:state.world.sequence[role]});});
          const validateName=()=>{const normalized=normalizeSalonStudioName(name.value);rename.disabled=role!=='alina'||pending!==null||!normalized||normalized===salonStudioName(p);};
          name.addEventListener('input',()=>{studioNameDraft=name.value;validateName();});name.addEventListener('keydown',e=>{if(e.key==='Enter'&&!rename.disabled){e.preventDefault();rename.click();}});validateName();
          branding.append(element('small','','Свое название на вывеске и в ресепшене. Менять можно бесплатно.'),name,rename);options.append(branding);
          const equipment=element('details','salon-case');equipment.dataset.salonSection='equipment';equipment.open=openSalon.has('equipment');equipment.append(element('summary','','Оборудование кабинета'));
          for(const [key,d] of Object.entries(SALON_EQUIPMENT)){
            const id=key as SalonEquipment,installed=salonEquipment(p,id),reason=salonEquipmentDenial(place,role,id);
            equipment.append(element('small','',d.description),button(d.name+' · '+(installed?'установлено':formatRub(d.price)),()=>transaction({type:'salon_buy_equipment',equipment:id,sequence:place.world.sequence[role]}),!!reason||pending!==null));
          }options.append(equipment);
          const expansion=element('details','salon-case');expansion.dataset.salonSection='expansion';expansion.open=openSalon.has('expansion');
          expansion.append(element('summary','',salonExpanded(p)?'Собственная студия · открыта':'Расширить кабинет до студии · '+formatRub(SALON_STUDIO_PRICE)));
          if(salonExpanded(p))expansion.append(element('small','','Расписание на шесть записей, дополнительно по шесть наборов каждого материала. Работа по-прежнему оплачивается только за выполненные услуги.'));
          else {const v=salonStudioProgress(place),q=SALON_STUDIO_REQUIREMENTS,reason=salonStudioDenial(place,role);
           expansion.append(element('small','','Очные работы '+v.visits+'/'+q.visits+' · постоянные клиентки '+v.loyalClients+'/'+q.loyalClients),element('small','','Практика '+v.practical+'/'+q.practical+' · организация '+v.organization+'/'+q.organization+' · оборудование '+v.equipment+'/'+q.equipment),element('small','','Переоснащение помещения, шесть записей вместо четырёх, дополнительные места для запасов. Без новых обязательных платежей.'),button('Расширить студию · '+formatRub(SALON_STUDIO_PRICE),()=>transaction({type:'salon_expand',sequence:place.world.sequence[role]}),!!reason||pending!==null));if(reason)expansion.append(element('small','',reason));
          }options.append(expansion);
          const marketing=element('details','salon-case');marketing.dataset.salonSection='marketing';marketing.open=openSalon.has('marketing');marketing.append(element('summary','','Новые клиентки · рекомендации и продвижение'));
          for(const [key,d] of Object.entries(SALON_LEADS)){
           const id=key as SalonLead,acquired=!!p.leads?.[id],reason=salonLeadDenial(place,role,id);
           marketing.append(element('small','',d.label+' · '+SALON_CLIENTS[id].name+(reason&&!acquired?' · '+reason:'')),button(acquired?'В клиентской базе':('Познакомиться · '+SALON_CLIENTS[id].name+' · '+(d.price?formatRub(d.price):'бесплатно')),()=>transaction({type:'salon_acquire',client:id,sequence:place.world.sequence[role]}),!!reason||pending!==null));
           }
          const rep=salonReputation(place),campaign=salonCampaignActive(place),m=p.marketing;
          marketing.append(element('strong','','Репутация и реклама'),element('small','','Среднее качество '+rep.quality+'% · довольные рекомендатели '+rep.referrals.length+' · постоянные клиентки '+rep.loyal));
          if(campaign)marketing.append(element('small','',SALON_CAMPAIGNS[campaign.kind].name+' · до конца дня '+(campaign.day+SALON_CAMPAIGNS[campaign.kind].days)));
          for(const [key,d] of Object.entries(SALON_CAMPAIGNS)){const id=key as SalonCampaign,reason=salonCampaignDenial(place,role,id);marketing.append(element('small','',d.name+' · до '+d.daily+' доп. заявок в день, '+d.days+' дня'+(reason?' · '+reason:'')),button('Запустить · '+formatRub(d.price),()=>transaction({type:'salon_campaign',campaign:id,sequence:place.world.sequence[role]}),!!reason||pending!==null));}
          if(m)marketing.append(element('small','','За всё время: расходы '+formatRub(m.spent)+' · рекламных заявок '+m.leads+' · контактов '+m.accepted+' · первых визитов '+m.converted),element('small','','Выручка первых рекламных визитов '+formatRub(m.revenue)+' · без вычета материалов'));
          options.append(marketing);
          const requests=salonRequestList(place),inbox=element('details','salon-case');inbox.dataset.salonSection='requests';inbox.open=openSalon.has('requests');
          inbox.append(element('summary','','Новые заявки · '+requests.length),element('small','','Контакты ' +salonUnservedContacts(place)+'/'+salonContactLimit(place)+' · заявки не создают запись автоматически. Сохранённые контакты доступны для записи.'));
          if(!requests.length)inbox.append(element('small','','Новых обращений пока нет.'));
          for(const r of requests){const c=r.profile;inbox.append(element('strong','',c.first+' '+c.last+' · '+c.age+' лет'),element('small','',SALON_REQUEST_SOURCES[r.source]+(r.referrer?' ('+salonCustomerSpec(p,r.referrer).name+')':'')+' · '+GENERATED_GOALS[c.goal].label+' · бюджет '+formatRub(c.budget)),button('Сохранить контакт',()=>transaction({type:'salon_request',client:r.id,accept:true,sequence:place.world.sequence[role]}),pending!==null||salonUnservedContacts(place)>=salonContactLimit(place)),button('Отклонить',()=>transaction({type:'salon_request',client:r.id,accept:false,sequence:place.world.sequence[role]}),pending!==null));}
          options.append(inbox);
          const cash=salonCashSummary(p),finance=element('details','salon-case');finance.dataset.salonSection='finance';finance.open=openSalon.has('finance');finance.append(element('summary','','Финансы студии · '+formatRub(cash.balance)),element('small','','Выручка '+formatRub(cash.revenue)+' · оплачено расходов '+formatRub(cash.spent)));for(const [key,label] of Object.entries(SALON_EXPENSE_LABELS)){const value=cash.expenses[key as SalonExpenseKind];if(value)finance.append(element('small','',label+' · '+formatRub(value)));}finance.append(element('small','','Денежный итог учитывает покупки целых упаковок и вложения, а не только использованные материалы.'));options.append(finance);
          if(salonExpanded(p)){const team=element('details','salon-case');team.dataset.salonSection='team';team.open=openSalon.has('team');team.append(element('summary','','Команда студии'),element('small','','Смены оплачиваются только по твоему решению. Автоматических зарплат и записей нет.'));for(const [key,d] of Object.entries(SALON_STAFF)){const id=key as SalonStaffRole,e=p.team?.employees[id],on=salonStaffOnDuty(p,id,day),card=element('div','salon-staff-card');card.dataset.salonEmployee=id;card.append(element('strong','',d.name+' · '+d.role),element('small','',d.description),element('small','',(on?'Сегодня работает':e?.hired?'В команде · не на смене':'Не нанята')+' · '+formatRub(d.wage)+' / смена'));if(e?.hired){card.append(button(on?'Смена оплачена':'Начать смену · '+formatRub(d.wage),()=>transaction({type:'salon_staff',employee:id,operation:'shift',sequence:place.world.sequence[role]}),!!salonStaffDenial(place,role,id,'shift')||pending!==null));if(id==='administrator')card.append(button(p.team?.autoContacts?'Отключить автообработку':'Разрешить автообработку заявок',()=>transaction({type:'salon_staff_auto',enabled:!p.team?.autoContacts,sequence:place.world.sequence[role]}),pending!==null));card.append(button('Уволить',()=>transaction({type:'salon_staff',employee:id,operation:'dismiss',sequence:place.world.sequence[role]}),pending!==null),element('small','','Смен '+e.shifts+' · '+(id==='administrator'?'сохранено контактов '+e.handled:'помощь на визитах '+e.assisted)));}else card.append(button('Нанять бесплатно',()=>transaction({type:'salon_staff',employee:id,operation:'hire',sequence:place.world.sequence[role]}),pending!==null));team.append(card);}if(p.team)team.append(element('small','','Выплачено за смены: '+formatRub(p.team.payroll)));options.append(team);}
          const returns=salonReturnOffers(place);if(returns.length){const returning=element('details','salon-case');returning.dataset.salonSection='returning';returning.open=openSalon.has('returning');returning.append(element('summary','','Пора на повторный визит · '+returns.length),element('small','','Рекомендации по знакомым клиенткам, запись только по твоему решению.'));for(const r of returns)returning.append(element('strong','',r.name+' · доверие '+r.trust+'%'),element('small','',r.note+' · состояние '+r.score+'%'));options.append(returning);}
          if(salonExpanded(p)){
           const custom=element('details','salon-case');custom.dataset.salonSection='programs';custom.open=openSalon.has('programs');custom.append(element('summary','','Мои программы · '+(p.programs??[]).filter(v=>!v.archived).length+'/'+SALON_PROGRAM_ACTIVE),element('small','','Создай свою услугу на основе освоенного ухода. Цена и состав сохраняются для каждой записи.'));
           const name=element('input','salon-studio-name');name.type='text';name.maxLength=32;name.placeholder='Название программы';name.value=programDraft.name;name.dataset.salonProgramInput='';name.setAttribute('aria-label','Название программы');
           const base=element('select','') as HTMLSelectElement;for(const key of Object.keys(SALON_SIGNATURE_BASE) as (keyof typeof SALON_SIGNATURE_BASE)[]){const o=element('option','',SALON_SERVICES[key].name) as HTMLOptionElement;o.value=key;base.append(o);}base.value=programDraft.service;
           const mode=element('select','') as HTMLSelectElement;for(const [v,t] of [['0','Стандартный состав'],['1','Расширенный состав · +1 набор']]){const o=element('option','',t) as HTMLOptionElement;o.value=v;mode.append(o);}mode.value=programDraft.intensive?'1':'0';
           const price=element('input','salon-studio-name');price.type='number';price.step='100';price.value=String(programDraft.price);price.dataset.salonProgramInput='';price.setAttribute('aria-label','Цена программы');
           const hint=element('small','',''),create=button('Добавить в прайс',()=>{if(salonProgramCreateDenial(place,programDraft.name,programDraft.service,programDraft.price,programDraft.intensive))return;transaction({type:'salon_program_create',...programDraft,sequence:place.world.sequence[role]});programDraft.name='';});
           const refresh=()=>{const range=salonProgramPriceRange(programDraft.service),d=SALON_SERVICES[programDraft.service],units=d.units+(programDraft.intensive?1:0),m=salonMaterial(programDraft.service);price.min=String(range.min);price.max=String(range.max);const reason=salonProgramCreateDenial(place,programDraft.name,programDraft.service,programDraft.price,programDraft.intensive);hint.textContent='Материалы: '+SALON_MATERIALS[m].name+' × '+units+' · себестоимость около '+formatRub(Math.round(units*salonStockPrice(p,m)/3))+' · диапазон '+formatRub(range.min)+'–'+formatRub(range.max)+(reason?' · '+reason:'');create.disabled=!!reason||pending!==null;};
           name.addEventListener('input',()=>{programDraft.name=name.value;refresh();});base.addEventListener('change',()=>{programDraft.service=base.value as keyof typeof SALON_SIGNATURE_BASE;programDraft.price=SALON_SERVICES[programDraft.service].price;price.value=String(programDraft.price);refresh();});mode.addEventListener('change',()=>{programDraft.intensive=mode.value==='1';refresh();});price.addEventListener('input',()=>{programDraft.price=Number(price.value);refresh();});refresh();custom.append(name,base,mode,price,hint,create);
           for(const v of p.programs??[]){custom.append(element('strong','',v.name+(v.archived?' · архив':'')),element('small','',formatRub(v.price)+' · '+(v.intensive?'расширенная':'стандартная')+' · визитов '+v.visits+' · выручка '+formatRub(v.revenue)),button(v.archived?'Вернуть в прайс':'В архив',()=>transaction({type:'salon_program_archive',program:v.id,archived:!v.archived,sequence:place.world.sequence[role]}),pending!==null));}
           options.append(custom);
          }
        }
        else{
          options.append(button(p?.rentDay===day?'Аренда оплачена':'Арендовать на день · '+formatRub(SALON_RENT),()=>transaction({type:'salon_rent'}),role!=='alina'||p?.rentDay===day||place.money<SALON_RENT));
          const progress=salonRoomProgress(place),q=SALON_ROOM_REQUIREMENTS,reason=salonRoomDenial(place,role),card=element('details','salon-case');card.dataset.salonSection='room';card.open=openSalon.has('room');
          card.append(element('summary','','Свой кабинет · '+formatRub(SALON_ROOM_PRICE)),element('small','','Визиты '+Math.min(progress.visits,q.visits)+'/'+q.visits+' · постоянные клиентки '+Math.min(progress.loyalClients,q.loyalClients)+'/'+q.loyalClients),element('small','','Практика '+progress.practical+'/'+q.practical+' · организация '+progress.organization+'/'+q.organization),element('small','','Выкуп оснащённого кабинета в этой студии. Экономия '+formatRub(SALON_RENT)+' за каждый рабочий день; материалы оплачиваются как раньше.'));
          card.append(button('Выкупить кабинет · '+formatRub(SALON_ROOM_PRICE),()=>transaction({type:'salon_buy_room',sequence:place.world.sequence[role]}),!!reason||pending!==null));if(reason)card.append(element('small','',reason));options.append(card);
        }
        for(const [id,d] of Object.entries(SALON_MATERIALS)){const m=id as SalonMaterial,n=salonStock(p,m),cap=salonStockCap(p,m),price=salonStockPrice(p,m);options.append(button(d.name+' · '+n+'/'+cap+' · +3 за '+formatRub(price),()=>transaction({type:'salon_stock',sequence:place.world.sequence[role],material:m}),role!=='alina'||n+3>cap||place.money<price));}
        if(b&&salonBookingActive(place)){options.append(element('strong','',salonCustomerSpec(p,b.client).name+' · '+salonProgramSpec(p,b).name),element('small','','Запись: день '+(Math.floor(b.at/1440)+1)+' · '+String(Math.floor(b.at%1440/60)).padStart(2,'0')+':'+String(b.at%60).padStart(2,'0')),element('small','',b.phase===2?'Уход выполнен · материалы использованы':b.phase===1?'Подготовка завершена · к креслу':'Начать у мойки'),button(b.phase===2?'Отменить (материалы не вернуть)':'Отменить запись',()=>transaction({type:'salon_cancel',client:b.client,at:b.at,sequence:place.world.sequence[role]})));}
        if(p?.owned){
          const calendar=element('details','salon-case');calendar.dataset.salonSection='calendar';calendar.open=openSalon.has('calendar');calendar.append(element('summary','','Расписание · '+schedule.length+'/'+salonScheduleLimit(p)));
          for(const visit of schedule.slice(1)){
            const time='День '+(Math.floor(visit.at/1440)+1)+' · '+String(Math.floor(visit.at%1440/60)).padStart(2,'0')+':'+String(visit.at%60).padStart(2,'0');
            calendar.append(element('small','',time+' · '+salonCustomerSpec(p,visit.client).name+' · '+salonProgramSpec(p,visit).name),button('Отменить · '+salonCustomerSpec(p,visit.client).name,()=>transaction({type:'salon_cancel',client:visit.client,at:visit.at,sequence:place.world.sequence[role]}),pending!==null));
          }
          for(const [key,d] of Object.entries(SALON_MATERIALS)){const m=key as SalonMaterial,n=salonPlannedStock(place,m);if(n){const have=salonStock(p,m),missing=Math.max(0,n-have);calendar.append(element('small','',d.name+': нужно '+n+' · в наличии '+have+(missing?' · не хватает '+missing+' · докупить примерно '+formatRub(Math.ceil(missing/3)*salonStockPrice(p,m)):' · запас достаточен')));}}
          calendar.append(element('small','','Между приёмами — три игровых часа. Доход только за выполненную работу.'));options.append(calendar);
        }
        if(!b||p?.owned&&schedule.length<salonScheduleLimit(p)){const client=element('select','') as HTMLSelectElement,service=element('select','') as HTMLSelectElement,slot=element('select','') as HTMLSelectElement;client.setAttribute('aria-label','Клиентка');service.setAttribute('aria-label','Услуга');slot.setAttribute('aria-label','Время записи');
          const search=element('input','salon-studio-name');search.type='search';search.placeholder='Поиск клиентки';search.value=salonSearch;search.dataset.salonProgramInput='';search.setAttribute('aria-label','Поиск клиентки');
          const entries=salonCustomerEntries(p).map(([id,c])=>({id,c,need:schedule.some(b=>b.client===id)?'Уже записана':salonClientNeed(place,id)})).sort((a,b)=>Number(!!a.need)-Number(!!b.need));
          const count=element('small','','');const changePage=(delta:number)=>{salonPage+=delta;populate();updateServices();updateSlots();updateBook();};
          const prev=button('← Предыдущие',()=>changePage(-1)),next=button('Следующие →',()=>changePage(1));
          function populate(){const current=client.value,filtered=entries.filter(v=>salonNameMatches(v.c.name,salonSearch)),page=salonListPage(filtered,salonPage);salonPage=page.index;client.replaceChildren();for(const {id,c,need} of page.items){const o=element('option','',c.name+' · '+c.goal+' · бюджет '+formatRub(c.budget)+(need?' · '+need:'')) as HTMLOptionElement;o.value=id;o.disabled=!!need;client.append(o);}const selected=[current,oldClient].find(id=>id&&Array.from(client.options).some(o=>o.value===id&&!o.disabled));if(selected)client.value=selected;else client.value=Array.from(client.options).find(o=>!o.disabled)?.value??'';count.textContent='Клиенток '+page.total+' · страница '+(page.index+1)+'/'+page.pages;prev.disabled=page.index===0;next.disabled=page.index+1>=page.pages;}
          if(oldClient){const index=entries.filter(v=>salonNameMatches(v.c.name,salonSearch)).findIndex(v=>v.id===oldClient);if(index>=0)salonPage=salonListPage(entries.filter(v=>salonNameMatches(v.c.name,salonSearch)),Math.floor(index/20)).index;}populate();search.addEventListener('input',()=>{salonSearch=search.value;salonPage=0;populate();updateServices();updateSlots();updateBook();});options.append(search,count,prev,next);
          if(oldClient&&Array.from(client.options).some(o=>o.value===oldClient&&!o.disabled))client.value=oldClient;
          const clientNote=element('small','salon-start','');
          const updateServices=()=>{service.replaceChildren();clientNote.textContent='';if(!client.value)return;const id=client.value as SalonCustomer,record=salonClientRecord(p,id);
          clientNote.textContent=record?'Повторная встреча · визитов: '+record.visits+' · предыдущий уход '+record.last.before+' → '+record.last.after+' · сейчас '+salonBefore(place,id)+' · доверие '+salonTrust(place,id)+'%':'Первое очное посещение';for(const [key,d] of Object.entries(SALON_SERVICES).sort(([a],[b])=>salonFit(id,b as SalonAction,p)-salonFit(id,a as SalonAction,p))){const a=key as SalonAction;if(isSalonSignature(a)&&!salonExpanded(p))continue;const reason=salonServiceDenial(place,id,a);const fit=salonFit(id,a,p);const o=element('option','',d.name+' · '+formatRub(d.price)+(fit===8?' · подходит':fit<0?' · не лучший выбор':' · допустимо')+(reason?' · '+reason:'')+' · '+SALON_MATERIALS[salonMaterial(a)].name) as HTMLOptionElement;o.value=key;o.disabled=!!reason;service.append(o);}for(const v of (p?.programs??[]).filter(v=>!v.archived)){const reason=salonServiceDenial(place,id,v.service,v.id),o=element('option','',v.name+' · '+formatRub(v.price)+(reason?' · '+reason:' · авторская')) as HTMLOptionElement;o.value=v.id;o.disabled=!!reason;service.append(o);}const first=Array.from(service.options).find(o=>!o.disabled);service.value=first?.value??'';};client.addEventListener('change',updateServices);updateServices();if(oldClient===client.value&&oldService&&Array.from(service.options).some(o=>o.value===oldService&&!o.disabled))service.value=oldService;
          const updateSlots=()=>{slot.replaceChildren();if(!client.value)return;for(const t of salonAvailableSlots(place,client.value as SalonCustomer)){const o=element('option','','День '+(Math.floor(t/1440)+1)+' · '+String(Math.floor(t%1440/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')) as HTMLOptionElement;o.value=String(t);slot.append(o);}};client.addEventListener('change',updateSlots);updateSlots();if(oldClient===client.value&&oldSlot&&Array.from(slot.options).some(o=>o.value===oldSlot))slot.value=oldSlot;
          const book=button(b?'Добавить запись':'Записать клиентку',()=>{if(book.disabled)return;transaction({type:'salon_book',client:client.value as SalonCustomer,service:(salonProgram(p,service.value)?.service??service.value) as SalonAction,...(salonProgram(p,service.value)?{program:service.value}:{}),at:Number(slot.value)});book.disabled=true;},role!=='alina'||pending!==null||!client.value||!service.value||!slot.value);const updateBook=()=>{book.disabled=role!=='alina'||pending!==null||!client.value||!service.value||!slot.value;};client.addEventListener('change',updateBook);service.addEventListener('change',updateBook);slot.addEventListener('change',updateBook);options.append(client,clientNote,service,slot,book);
        }
        const works=salonPortfolio(place);
        if(works.length){
          const portfolio=element('details','salon-case');portfolio.dataset.salonSection='portfolio';portfolio.open=openSalon.has('portfolio');
          portfolio.append(element('summary','','Портфолио · '+works.length+' клиенток'),element('small','','Работ выполнено: '+p!.completed+' · постоянных клиенток: '+works.filter(r=>r.trust>=65&&r.visits>=2).length+' · выручка '+formatRub(p!.revenue)),element('small','','Финансовый итог с учётом всех покупок: '+formatRub(p!.revenue-p!.spent)));
          const search=element('input','salon-studio-name');search.type='search';search.placeholder='Поиск в портфолио';search.value=portfolioSearch;search.dataset.salonProgramInput='';search.setAttribute('aria-label','Поиск в портфолио');const result=element('div','salon-portfolio-results'),count=element('small','','');const prev=button('← Предыдущие',()=>{portfolioPage--;renderWorks();}),next=button('Следующие →',()=>{portfolioPage++;renderWorks();});
          function renderWorks(){result.replaceChildren();const page=salonListPage(works.filter(r=>salonNameMatches(salonCustomerSpec(p,r.client).name,portfolioSearch)),portfolioPage);portfolioPage=page.index;count.textContent='Работ в списке: '+page.total+' · страница '+(page.index+1)+'/'+page.pages;prev.disabled=page.index===0;next.disabled=page.index+1>=page.pages;for(const r of page.items){const advice=salonReturnAdvice(place,r.client)!;
           result.append(element('strong','',salonCustomerSpec(p,r.client).name+' · '+r.visits+' виз. · доверие '+r.trust+'%'),element('small','','Лучшая работа: '+salonProgramSpec(p,r.best).name+' · '+r.best.before+' → '+r.best.after+' · качество '+r.best.quality+'%'),element('small','','Последняя работа: '+r.last.before+' → '+r.last.after+' · '+formatRub(r.last.pay)+' · '+advice.note+' · ориентир: день '+(Math.floor(advice.at/1440)+1)));
          }}renderWorks();search.addEventListener('input',()=>{portfolioSearch=search.value;portfolioPage=0;renderWorks();});portfolio.append(search,count,prev,next,result);options.append(portfolio);
        }
        for(const r of [...(p?.history??[])].reverse().slice(0,3))options.append(element('small','',salonCustomerSpec(p,r.client).name+' · результат '+r.before+' → '+r.after+' · '+formatRub(r.pay)));
      }else if(b){const c=salonCustomerSpec(p,b.client),d=salonProgramSpec(p,b),step=salonNextStep(b),wash=station.action.facility==='wash';options.append(element('strong','',c.name+' · '+c.goal),element('small','','Этап '+((b.phase??0)+1)+'/3 · '+(b.phase===2?'Материалы использованы':'Материалы: '+SALON_MATERIALS[salonMaterial(b.service)].name+' · '+salonRequiredUnits(b,p)+' / '+salonStock(p,salonMaterial(b.service)))+' · '+formatRub(d.price)));
        const chosen=salonChoice(b.client,b.decision,b.returnCase,b.service,p);
        if(wash!==(step==='salonWash'))options.append(element('small','',wash?'Подготовка завершена, перейди к креслу':'Начни с подготовки у мойки'));
        else{
          const denial=salonDenial(place,role,step);
          const action=button(step==='salonWash'||step==='salonFinish'?SALON_STEP_LABELS[step]:d.name,()=>{if(send({type:'local_activity',station:station.id,action:step}))close();},!!denial||pending!==null);
          action.classList.add('salon-start');options.append(action);if(denial)options.append(element('small','',denial));
        }
        if(!wash&&b.phase===1){
          const kind=salonReturnCase(p,b),scenario=salonCase(b.client,kind,b.service,p),card=element('div','salon-case');
          const previous=salonClientRecord(p,b.client),situation=salonReturnSituation(place,b.client,b.at);if(kind&&situation)card.append(element('small','','После прошлой встречи: '+situation.days+' игр. дн. · '+situation.habit),element('small','','«'+situation.prompt+'»'));if(kind&&previous)card.append(element('strong','','Повторный визит · '+c.name),element('small','','Прошлая работа: '+salonProgramSpec(p,previous.last).name+' · '+previous.last.before+' → '+previous.last.after+' · качество '+previous.last.quality+'%'));
          if(chosen){
            card.append(element('strong','','Согласовано: '+chosen.title),element('small','',chosen.description));
            if(chosen.discount)card.append(element('small','','Цена со скидкой: '+formatRub(d.price-chosen.discount)));
          }else{
            card.append(element('strong','','Пожелание клиентки'),element('small','',scenario.prompt),element('small','salon-case-hint','Обсуждение необязательно. Можно сразу начать уход.'));
            for(const [index,c] of scenario.choices.entries()){
              const reason=salonDecisionDenial(place,role,index),pick=button('',()=>transaction({type:'salon_decision',client:b.client,at:b.at,choice:index,sequence:place.world.sequence[role]}),!!reason||pending!==null);
              pick.dataset.salonDecision=String(index);pick.append(element('strong','',c.title),element('small','',c.description+(reason?' · '+reason:'')));card.append(pick);
            }
          }
          options.append(card);
        }
      }else {options.append(element('small','','Сначала запиши клиентку на ресепшене'));const last=p?.history.at(-1);if(last&&station.action.facility==='chair'){options.append(element('strong','','Последняя работа · '+salonCustomerSpec(p,last.client).name),element('small','','Внешний вид '+last.before+' → '+last.after+' · качество '+last.quality+'%'));const review=salonChoice(last.client,last.decision,last.returnCase,last.service,p);options.append(element('small','',review&&last.quality>=75?'Клиентка: «'+review.response+'»':last.quality>=80?'Клиентка довольна результатом.':'Клиентка хочет обсудить результат при следующей встрече.'));for(const mode of ['before','after'] as const){const toggle=button(mode==='before'?'Показать до ухода':'Показать после ухода',()=>{salonCompare=mode;getWorld().previewSalonResult({client:last.client,score:last[mode],profile:generatedSalonClient(p?.generated,last.client)});draw();});toggle.setAttribute('aria-pressed',String(salonCompare===mode));options.append(toggle);}if(salonCompare)options.append(button('Закрыть сравнение',()=>{salonCompare=undefined;getWorld().previewSalonResult();draw();}));}}
    } else if(station.action.kind==='barber'){
      if(station.action.facility==='reception')options.append(element('small','','BRO · услуги у кресла. Можно без записи.'));
      else for(const [id,d] of Object.entries(BARBER_SERVICES)){const action=id as BarberAction;options.append(button(d.name+' · '+formatRub(d.price)+' · '+d.hours+' ч.',()=>{if(send({type:'local_activity',station:station.id,action}))close();},!!barberDenial(place,role,action)));}
    } else if(station.action.kind==='clinic'){
      options.append(element('small','',healthStatus(place,role)),element('small','',humanHealthNote(place,role)));
      if(station.action.facility==='reception'){
        const booking=humanHealth(place,role).booking;
        options.append(element('small','',booking!==undefined&&booking>=now?'Запись сохранена. Пройдите к терапевту.':'Приём доступен без записи. Запись — в телефоне.'));
      }
      options.append(element('small','health110-price','Бюджет: '+formatRub(place.money)+' · оплата после завершения'));
      const entries=(Object.keys(CLINIC_SERVICES) as ClinicAction[]).filter(a=>CLINIC_SERVICES[a].station===station.id);
      entries.sort((a,b)=>Number(clinicAvailable(place,role,b))-Number(clinicAvailable(place,role,a)));
      const unavailable=element('details','health110-unavailable');unavailable.append(element('summary','','Другие услуги'));
      for(const a of entries){
        const service=CLINIC_SERVICES[a],price=a==='clinicMedicine'?medicinePrice(place,role):service.price,reason=clinicDenial(place,role,a);
        const note=a==='clinicCheckup'?'Профилактика · раз в 7 игровых дней.':a==='clinicExam'?'Устанавливает диагноз.':a==='clinicMedicine'?'Принять лекарство можно в телефоне.':a==='clinicDiagnosis'?'Сокращает восстановление на 3 игровых часа.':a==='clinicProcedure'?'Ускоряет восстановление.':'Дополнительный приём после лечения.';
        (reason?unavailable:options).append(medicalCard(service.name,a==='clinicMedicine'&&reason?'По назначению':formatRub(price),service.seconds,note,reason??(place.money<price?'Недостаточно средств.':undefined),()=>confirmWellnessPurchase(()=>state,fresh=>fresh.world.places[role]==='clinic'&&clinicAvailable(fresh,role,a)?{title:service.name,price:a==='clinicMedicine'?medicinePrice(fresh,role):service.price,description:'Для текущего персонажа. Оплата после завершения услуги.',stamp:JSON.stringify([role,a,humanHealth(fresh,role).illness?.id])}:undefined,()=>{const ok=send({type:'local_activity',station:station.id,action:a});if(ok)close();return ok;})));
      }
      if(unavailable.childElementCount>1){unavailable.open=oldMedicalFold??!entries.some(a=>clinicAvailable(place,role,a));options.append(unavailable);}
    } else if(station.action.kind==='fitness'){
      if(station.action.facility==='reception'){
        options.append(element('small','',fitnessAccess(place,role)?'Вход оплачен'+(fitnessProfile(place,role).until>now?' до '+wellnessDate(fitnessProfile(place,role).until):''):'Выбери билет или абонемент'));
        const passes=fold('fitness-passes','Обычные абонементы',!fitnessAccess(place,role));
        for(const pass of Object.keys(FITNESS_PASSES) as FitnessPass[]){const p=FITNESS_PASSES[pass];const reason=fitnessPassDenial(place,role,pass);passes.append(button(p.name+' · '+formatRub(p.price),()=>chooseFitnessPurchase(()=>state,role,'pass',pass,c=>send(c)),place.money<p.price||!!reason));if(reason)passes.append(element('small','',reason));}
        const coach=activeFitnessCoach(place,role);
        options.append(element('strong','','Персональный тренер · 10 дней'),element('small','',coach?FITNESS_COACH_PASSES[coach.focus].name+' · '+fitnessCoachStatus(place,role):'Выбери направление. После приезда упражнения запускаются автоматически, без дополнительных списаний.'));
        if(!coach)for(const [id,p] of Object.entries(FITNESS_COACH_PASSES)){const offer=button(p.name.split(' · ')[1]+' · '+formatRub(p.price),()=>chooseFitnessPurchase(()=>state,role,'coach',id as FitnessCoachId,c=>{const ok=send(c);if(ok)close();return ok;}),place.money<p.price);offer.classList.add('fitness-coach-offer');options.append(offer,element('small','',p.description));}
        if(coach)options.append(element('small','','Тренировка с тренером начнётся автоматически. Самостоятельные программы не требуются.'));else options.append(element('strong','','Программы тренировок'));
        if(!coach)for(const id of Object.keys(FITNESS_PROGRAMS) as FitnessProgramId[]){const p=FITNESS_PROGRAMS[id];options.append(button(p.name+' · '+p.stations.length+' упр.',()=>{if(send({type:'fitness_program',program:id}))close();},!fitnessAccess(place,role)));}
      }else if(station.action.facility==='sauna'){
        options.append(element('small','','20 игровых минут · восстановление и комфорт'),local('Посетить сауну · '+(fitnessSaunaPrice(place,role)?formatRub(fitnessSaunaPrice(place,role)):'включено'),'fitnessSauna'));
      }else if(station.action.facility==='bar'){
        for(const [id,item] of Object.entries(FITNESS_BAR))options.append(local(item.name+' · '+formatRub(item.price),id as FitnessBarAction));
      }else if(fitnessCareAction(station.action.facility)){
        const a=fitnessCareAction(station.action.facility)!;
        if(fitnessCareRole(station.action.facility)!==role)options.append(element('small','','Выбери свою санитарную зону'));
        else options.append(local(a==='fitnessShower'?'Принять душ':a==='fitnessToilet'?'Воспользоваться туалетом':'Отдохнуть на скамье',a));
      }else{
        const exercise=fitnessExercise(station.action.facility);
        if(exercise)options.append(element('small','',exercise.minutes+' игровых минут · усталость +'+exercise.fatigue+' · текущая '+Math.round(fitnessProfile(place,role).fatigue)+'%'),local(exercise.name,'fitnessTrain'));
        else options.append(element('small','',station.name));
      }
    } else if(station.action.kind==='warehouse'){
      const id=station.action.job,job=JOBS[id];
      options.append(element('strong','',job.name),element('small','','Смена '+job.hoursMin+'–'+job.hoursMax+' ч. · '+formatRub(job.payMin)+'–'+formatRub(job.payMax)),element('p','',job.description));
      options.append(button('Начать смену',()=>{if(startWarehouse?.(id))close();},!startWarehouse||!!place.activeShifts[role]||place.shiftDays[role]===place.clock.day||place.characters[role].energy<25||place.characters[role].hunger<20));
    } else if(station.action.kind==='pet-food-display'){
      const {pet,form}=station.action;
      options.append(element('small','','Домашний запас: '+place.petFood[pet]+' / 50 насыпаний'));
      for(const p of PET_SHOP_FOOD.filter(p=>p.pet===pet&&p.id.includes('-'+form+'-'))){
        const pref=place.pets[pet].foodPreferences?.[p.id],n=petCart.get(p.id)??0;
        const reserved=[...petCart].reduce((sum,[id,count])=>{const f=petFoodProduct(id);return sum+(f?.pet===pet?f.refills*count:0);},0);
        const card=element('div','impulse-product pet109-product');
        card.append(element('strong','',p.name),element('small','pet109-price',formatRub(p.price)+' / уп.'+(n?' · '+n+' в корзине':'')),element('small','',petFoodBenefit(p)+' · '+(pref===undefined?'Вкус ещё неизвестен':FOOD_REACTIONS[pref])),button(n?'Добавить ещё':'В корзину',()=>petCartChange(p.id,1),!!petPending||place.petFood[pet]+reserved+p.refills>50));
        if(n)card.append(button('− 1 упаковка',()=>petCartChange(p.id,-1),!!petPending));options.append(card);
      }
    } else if(kind==='pet-furniture-display'){
      const leashes=fold('pet-leashes','Поводки',true);
      for(const product of DOG_LEASHES){
        const owned=place.world.dogWalkInventory?.owned.includes(product.id);
        const inCart=petCart.has(product.id);
        const card=element('div','impulse-product');
        card.dataset.dogLeashProduct=product.id;
        card.append(element('strong','',product.name+' · '+formatRub(product.price)),element('small','',product.detail),
          button(owned?'Уже дома':inCart?'Убрать из корзины':'В корзину',()=>petCartChange(product.id,inCart?-1:1),owned||!!petPending));
        leashes.append(card);
      }
      const furniture=fold('pet-furniture','Лежанки, миски и аксессуары',true);
      for(const p of PURCHASABLE_FURNITURE.filter(p=>p.category==='pets')){
        const n=petCart.get(p.id)??0;const card=element('div','impulse-product');
        card.append(element('strong','',p.name+' · '+formatRub(p.price)),element('small','',p.description),button(n?'Добавить ещё · '+n+' в корзине':'В корзину',()=>petCartChange(p.id,1),!!petPending||n>=10));furniture.append(card);
      }
      const toys=fold('pet-toys','Игрушки',true);
      for(const p of PET_TOYS){const owned=toyOwned(place.pets[p.pet],p.id),n=petCart.get(p.id)??0;const card=element('div','impulse-product');card.append(element('strong','',(p.pet==='simba'?'🐈 ':'🐕 ')+p.name+' · '+formatRub(p.price)),element('small','',p.description),button(owned?'Уже дома':n?'Убрать из корзины':'В корзину',()=>petCartChange(p.id,n?-1:1),owned||!!petPending));toys.append(card);}
    } else if(kind==='pet-checkout'){
      if(petReceipt)options.append(element('strong','impulse-receipt',petReceipt),element('small','','Товары дома. Миски и кормушки устанавливаются в меню питомца. Остаток: '+formatRub(place.money)));
      const total=petCartTotal(),units=petCartUnits();
      if(!units)options.append(element('small','','Корзина пуста. Выбери товары на витринах.'));
      if(units){
        options.append(element('strong','','Итого: '+formatRub(total)),element('small','','Семейный бюджет: '+formatRub(place.money)+' → '+formatRub(place.money-total)));
        if(petPending)options.append(element('small','','Подтверждаем оплату…'));
        else if(petConfirm){
          const q=petConfirm,changed=q.money!==place.money||q.total!==total;
          options.append(element('strong','',changed?'Бюджет изменился — проверь сумму':'Подтверди покупку на '+formatRub(q.total)),
            button('Подтвердить оплату',()=>{if(petPending)return;petPending={sequence:place.world.sequence[role],role,total:q.total,units};if(!send({type:'pet_cart_pay',lines:[...petCart].map(([id,quantity])=>({id,quantity})),sequence:petPending.sequence,expectedMoney:q.money,expectedTotal:q.total}))petPending=undefined;draw();},changed||place.money<total),
            button('Отмена',()=>{petConfirm=undefined;draw();}));
        }else options.append(button('Перейти к оплате',()=>{petConfirm={money:place.money,total};draw();panel.scrollTop=0;},place.money<total),button('Очистить корзину',()=>{petCart.clear();petConfirm=undefined;draw();}));
      }
      for(const [id,n] of petCart){
        const p=petCartProduct(id);if(!p)continue;
        const row=element('div','impulse-product pet109-product');
        row.append(element('strong','',p.name),element('small','pet109-price',n+' шт. · '+formatRub(p.price*n)+(feederModel(id)?' · установка дома':'')),button('− 1',()=>petCartChange(id,-1),!!petPending),button('Убрать',()=>petCartChange(id,-n),!!petPending));options.append(row);
      }
    } else if(station.action.kind==='console-display'){
      const sku=station.action.sku,m=CONSOLES[sku],owned=consoleOwned(place,sku);
      options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','',m.description),button(owned?'Уже есть':consoleCart===sku?'В корзине ✓':'Выбрать',()=>{consoleCart=consoleCart===sku?undefined:sku;electronicsCart=undefined;vacuumCart=undefined;speakerCart=undefined;draw();},owned));
      for(const id of consoleGames(sku))options.append(element('small','',CONSOLE_GAMES[id].name+' · '+formatRub(CONSOLE_GAMES[id].price)));
      options.append(button('Демо на экране',()=>{impulseDemo={station:station.id,id:station.id,mode:impulseDemo?.id===station.id&&impulseDemo.mode==='sample'?'test':'sample'};getWorld().previewImpulse(impulseDemo);draw();}));
    } else if(station.action.kind==='speaker-display'){
      for(const sku of Object.keys(SPEAKER_MODELS) as SpeakerSku[]){
        const m=SPEAKER_MODELS[sku];options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','',m.assistant+' · Музыка и домашние команды'),button(speakerCart===sku?'В корзине ✓':'Выбрать',()=>{speakerCart=speakerCart===sku?undefined:sku;consoleCart=undefined;electronicsCart=undefined;vacuumCart=undefined;draw();}));
        options.append(button('Демо индикатора',()=>{impulseDemo={station:station.id,id:sku,mode:impulseDemo?.id===sku&&impulseDemo.mode==='sample'?'test':'sample'};getWorld().previewImpulse(impulseDemo);draw();}));
      }
    } else if(station.action.kind==='vacuum-display'){
      const owned=[...place.furnishing.placed,...place.furnishing.stored,...place.furnishing.orders].some(p=>isVacuumSku(p.sku));
      for(const sku of Object.keys(VACUUM_MODELS) as VacuumSku[]){
        const m=VACUUM_MODELS[sku];options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','',m.spec+' · чистота до '+m.clean+'%'),button(owned?'Уже есть робот':vacuumCart===sku?'В корзине ✓':'Выбрать',()=>{vacuumCart=vacuumCart===sku?undefined:sku;consoleCart=undefined;electronicsCart=undefined;speakerCart=undefined;draw();},owned));
        options.append(button('Демо движения',()=>{impulseDemo={station:station.id,id:sku,mode:impulseDemo?.id===sku&&impulseDemo.mode==='sample'?'test':'sample'};getWorld().previewImpulse(impulseDemo);draw();}));
      }
    } else if(station.action.kind==='electronics-display'){
      const category=station.action.category;const current=installedElectronics(place,role,category);
      options.append(element('small','','Сейчас: '+ELECTRONICS[current].name),element('small','','Выбери модель, затем оплати на кассе. Новая техника заменяет старую без возврата денег.'));
      for(const id of electronicsFor(category)){const m=ELECTRONICS[id],delta=electronicsComparison(current,id),signed=(n:number)=>n>0?'+'+n:String(n);const changes=[delta.speed?'Сокращение времени заказа: '+signed(delta.speed)+' п.п.':null,delta.bonus?(category==='coffee'?'Бодрость: ':'Досуг: ')+signed(delta.bonus):null,delta.comfort?(category==='phone'?'Настроение: ':'Комфорт: ')+signed(delta.comfort):null,delta.study?'Обучение: '+signed(delta.study)+' п.п.':null].filter(Boolean).join(' · ');options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','',m.spec+' · '+electronicsBenefit(m)),element('small','',current===id?'Уже установлено':changes?'Относительно вашей техники: '+changes:'Без изменения бонусов'),button(current===id?'Установлено':electronicsCart===id?'В корзине ✓':'Выбрать',()=>{electronicsCart=electronicsCart===id?undefined:id;consoleCart=undefined;vacuumCart=undefined;speakerCart=undefined;draw();},current===id));
        options.append(button(impulseDemo?.id===id?(impulseDemo.mode==='sample'?'Другой демо-экран':'Первый демо-экран'):'Показать демо',()=>{impulseDemo={station:station.id,id,mode:impulseDemo?.id===id&&impulseDemo.mode==='sample'?'test':'sample'};getWorld().previewImpulse(impulseDemo);draw();}));
      }
    } else if(kind==='electronics-checkout'){
      if(impulseReceipt)options.append(element('strong','impulse-receipt',impulseReceipt));
      if(impulsePending)options.append(element('small','','Подтверждаем оплату…'));
      const pay=(cmd:WorldCommand,label:string,price:number)=>{if(impulsePending)return;impulsePending={id:place.ledger.at(-1)?.id??0,label,price,role};impulseReceipt=undefined;if(!send(cmd))impulsePending=undefined;draw();};
      if(consoleCart){const sku=consoleCart,m=CONSOLES[sku];options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','','После покупки установи на свободную полку ТВ-тумбы или другую подходящую мебель.'),button('Купить · '+formatRub(m.price),()=>pay({type:'console_buy',sku},m.name,m.price),!!impulsePending||place.money<m.price||consoleOwned(place,sku)),button('Отмена',()=>{consoleCart=undefined;draw();},!!impulsePending));
      } else if(speakerCart){
        const sku=speakerCart,m=SPEAKER_MODELS[sku];options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','','После покупки размести колонку из склада мебели.'),button('Купить · '+formatRub(m.price),()=>pay({type:'speaker_buy',sku},m.name,m.price),!!impulsePending||place.money<m.price),button('Отмена',()=>{speakerCart=undefined;draw();},!!impulsePending));
      } else if(vacuumCart){
        const sku=vacuumCart,m=VACUUM_MODELS[sku];options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','','После покупки установи станцию из склада мебели.'),button('Купить · '+formatRub(m.price),()=>pay({type:'vacuum_buy',sku},m.name,m.price),!!impulsePending||place.money<m.price),button('Отмена',()=>{vacuumCart=undefined;draw();},!!impulsePending));
      } else if(!electronicsCart||installedElectronics(place,role,ELECTRONICS[electronicsCart].kind)===electronicsCart)options.append(element('small','',impulseReceipt?'Покупка сохранена. Остаток: '+formatRub(place.money):'Выбери модель на витрине.'));
      else{const id=electronicsCart,m=ELECTRONICS[id];options.append(element('strong','',m.name+' · '+formatRub(m.price)),element('small','',m.spec+' · '+electronicsBenefit(m)),button('Купить и заменить · '+formatRub(m.price),()=>pay({type:'electronics_buy',model:id},m.name,m.price),!!impulsePending||place.money<m.price),button('Отмена',()=>{electronicsCart=undefined;draw();},!!impulsePending));}
    }else if(kind==='wardrobe'||kind==='clothes-rack'||kind==='fitting'||kind==='clothes-checkout'){
      const personal=(place.world.wardrobe??defaultWardrobe())[role];
      const catalog=PREVIEW_LOOKS[role];
      const groupTabs=(active:WardrobeGroup,onPick:(group:WardrobeGroup)=>void)=>{
        const tabs=element('div','wardrobe-112-group-tabs');
        for(const group of WARDROBE_GROUPS){const b=button(WARDROBE_GROUP_LABELS[group],()=>onPick(group));b.setAttribute('aria-pressed',String(active===group));tabs.append(b);}
        return tabs;
      };
      const searchBox=(value:string,placeholder:string,onChange:(value:string)=>void)=>{
        const field=element('input','wardrobe-112-search');field.type='search';field.inputMode='search';field.enterKeyHint='search';field.value=value;field.placeholder=placeholder;field.setAttribute('aria-label',placeholder);
        field.oninput=()=>{
          const nextValue=field.value,cursor=field.selectionStart??nextValue.length,scroll=panel.scrollTop;
          onChange(nextValue);
          const next=panel.querySelector<HTMLInputElement>('.wardrobe-112-search');
          if(next){next.focus({preventScroll:true});next.setSelectionRange(cursor,cursor);panel.scrollTop=scroll;}
        };
        return field;
      };
      const groupMatches=(look:string,group:WardrobeGroup)=>group==='all'||wardrobeGroupForLook(role,look)===group;
      const normalize=(value:string)=>value.trim().toLocaleLowerCase('ru-RU').replaceAll('ё','е');
      const matchesSearch=(label:string,query:string)=>normalize(query).split(/\s+/).every(word=>normalize(label).includes(word));
      const rotateControls=(apply:(angle:number)=>void)=>{
        const row=element('div','fitting-navigation');
        row.append(button('↶',()=>{fittingAngle-=Math.PI/2;apply(fittingAngle);}),element('span','','Осмотр 3D-образа'),button('↷',()=>{fittingAngle+=Math.PI/2;apply(fittingAngle);}));
        return row;
      };
      if(kind==='wardrobe'){
        getWorld().fittingCamera(role,fittingAngle,undefined,contextualOutfitChoices(place,role));
        const currentPieces=currentWardrobePieces(place,role);
        const currentLook=catalog.find(([look])=>{const pieces=wardrobePiecesForLook(role,look);return pieces.upper===currentPieces.upper&&pieces.lower===currentPieces.lower&&pieces.footwear===currentPieces.footwear;})?.[0];
        const samePieces=(pieces:ReturnType<typeof currentWardrobePieces>)=>pieces.upper===currentPieces.upper&&pieces.lower===currentPieces.lower&&pieces.footwear===currentPieces.footwear;
        const savedMatch=personal.saved?.find(saved=>samePieces(saved.pieces));
        const currentName=savedMatch?.name??(!currentLook?'Собранный образ':catalog.find(([id])=>id===currentLook)?.[1]??'Исходный комплект');
        const summary=element('div','wardrobe-112-current');
        const upperLook=wardrobePieceLook(role,'upper',currentPieces.upper)??'signature';
        const lowerLook=wardrobePieceLook(role,'lower',currentPieces.lower)??'signature';
        const shoeLook=wardrobePieceLook(role,'footwear',currentPieces.footwear)??'signature';
        summary.append(element('strong','',currentName),element('small','',
          'Верх: '+wardrobePieceLabel(role,upperLook,'upper')+' · Низ: '+wardrobePieceLabel(role,lowerLook,'lower')+' · Обувь: '+wardrobePieceLabel(role,shoeLook,'footwear')));
        options.append(summary,rotateControls(angle=>getWorld().fittingCamera(role,angle,undefined,contextualOutfitChoices(place,role))));
        const tabs=element('div','wardrobe-112-tabs');
        const tabEntries=[['looks','Комплекты'],['upper','Верх'],['lower','Низ'],['footwear','Обувь'],['auto','Авто'],['saved','Мои образы']] as const;
        for(const [id,label] of tabEntries){const b=button(label,()=>{wardrobeTab=id;wardrobeSearch='';draw();});b.setAttribute('aria-pressed',String(wardrobeTab===id));tabs.append(b);}
        options.append(tabs);
        if(wardrobeTab==='auto'){
          options.append(button(personal.auto?'Автопереодевание включено · выключить':'Включить автопереодевание',()=>send({type:'clothing_auto',enabled:!personal.auto})));
          options.append(element('small','','Назначь образ для каждой ситуации. Ручная смена одежды временно отключает автоматический режим.'));
          for(const context of OUTFIT_CONTEXTS){
            const row=element('label','outfit-context');row.append(element('strong','',OUTFIT_LABELS[context]));
            const select=element('select','wardrobe-112-select');select.setAttribute('aria-label',OUTFIT_LABELS[context]);
            const empty=element('option','','Не менять');empty.value='';select.append(empty);
            for(const [id,label] of catalog.filter(([id])=>personal.owned.includes(id))){const opt=element('option','',label);opt.value=id;select.append(opt);}
            select.value=personal.contexts?.[context]??'';select.onchange=()=>send({type:'clothing_context',context,look:select.value||null});
            row.append(select);options.append(row);
          }
        }else if(wardrobeTab==='saved'){
          const saveRow=element('div','wardrobe-112-save');
          const nameInput=element('input','wardrobe-112-name');nameInput.type='text';nameInput.maxLength=24;nameInput.value=wardrobeSaveName;nameInput.placeholder='Название комплекта';const saveButton=button('Сохранить',()=>send({type:'clothing_save',name:wardrobeSaveName}),!wardrobeSaveName.trim()||(personal.saved?.length??0)>=8);nameInput.oninput=()=>{wardrobeSaveName=nameInput.value;saveButton.disabled=!wardrobeSaveName.trim()||(personal.saved?.length??0)>=8;};
          saveRow.append(nameInput,saveButton);
          options.append(saveRow);
          options.append(element('small','','Можно сохранить до восьми собственных сочетаний. Они останутся в гардеробе после перезапуска.'));
          for(const saved of personal.saved??[]){
            const row=element('div','wardrobe-112-item wardrobe-112-saved-item');
            const copy=element('div','wardrobe-112-copy');copy.append(element('strong','',saved.name),element('small','',
              [wardrobePieceLabel(role,wardrobePieceLook(role,'upper',saved.pieces.upper)??'signature','upper'),wardrobePieceLabel(role,wardrobePieceLook(role,'lower',saved.pieces.lower)??'signature','lower'),wardrobePieceLabel(role,wardrobePieceLook(role,'footwear',saved.pieces.footwear)??'signature','footwear')].join(' · ')));
            row.append(copy,button('Надеть',()=>send({type:'clothing_saved_wear',id:saved.id})),button('Удалить',()=>send({type:'clothing_saved_delete',id:saved.id})));options.append(row);
          }
          if(!(personal.saved?.length))options.append(element('small','','Сохранённых образов пока нет. Сначала собери сочетание из вкладок «Верх», «Низ» и «Обувь».'));
        }else{
          options.append(groupTabs(wardrobeGroup,group=>{wardrobeGroup=group;wardrobeSearch='';draw();}));
          options.append(searchBox(wardrobeSearch,'Найти комплект или вещь',value=>{wardrobeSearch=value;draw();}));
          if(wardrobeTab==='looks'){
            const visible=catalog.filter(([look,label])=>personal.owned.includes(look)&&groupMatches(look,wardrobeGroup)&&matchesSearch(label,wardrobeSearch));
            for(const [look,label] of visible){
              const row=element('div','wardrobe-112-item');
              const copy=element('div','wardrobe-112-copy');copy.append(element('strong','',label),element('small','',WARDROBE_GROUP_LABELS[wardrobeGroupForLook(role,look)]));
              const active=personal.worn===look&&!personal.equipped&&!personal.auto;
              row.append(copy,button(active?'Надето':'Надеть',()=>send({type:'clothing_wear',look}),active));options.append(row);
            }
            if(!visible.length)options.append(element('small','','В этой категории пока нет комплектов.'));
          }else{
            const slot=wardrobeTab as WardrobeSlot;
            const visible=catalog.filter(([look,label])=>personal.owned.includes(look)&&groupMatches(look,wardrobeGroup)&&
              matchesSearch(wardrobePieceLabel(role,look,slot)+' '+label,wardrobeSearch));
            for(const [look,label] of visible){
              const item=wardrobePiecesForLook(role,look)[slot],active=currentPieces[slot]===item;
              const row=element('div','wardrobe-112-item');
              const copy=element('div','wardrobe-112-copy');copy.append(element('strong','',wardrobePieceLabel(role,look,slot)),element('small','',label));
              row.append(copy,button(active&&!personal.auto?'Надето':'Надеть',()=>send({type:'clothing_equip',slot,item}),active&&!personal.auto));options.append(row);
            }
            if(!visible.length)options.append(element('small','','Подходящих вещей нет. Купленные комплекты открывают все три элемента для сочетаний.'));
          }
        }
      }else if(kind==='clothes-rack'){
        if(station.id!=='clothes-'+role)options.append(element('small','','Эта стойка предназначена для другого персонажа.'));
        else{
          options.append(groupTabs(clothesGroup,group=>{clothesGroup=group;clothesSearch='';draw();}));
          options.append(searchBox(clothesSearch,'Найти комплект',value=>{clothesSearch=value;draw();}));
          const visible=catalog.filter(([look,label])=>look!=='signature'&&groupMatches(look,clothesGroup)&&matchesSearch(label,clothesSearch));
          for(const [look,label] of visible){
            const owned=personal.owned.includes(look),inCart=clothesCart.has(look);
            const row=element('div','wardrobe-112-item');
            const copy=element('div','wardrobe-112-copy');copy.append(element('strong','',label),element('small','',WARDROBE_GROUP_LABELS[wardrobeGroupForLook(role,look)]+' · комплект из трёх элементов'));
            row.append(copy,button(owned?'Уже куплено':inCart?'Убрать':'В корзину · '+formatRub(outfitPrice(look)),()=>{if(inCart)clothesCart.delete(look);else clothesCart.add(look);draw();},owned));options.append(row);
          }
          if(!visible.length)options.append(element('small','','Ничего не найдено. Попробуй другую категорию или запрос.'));
          options.append(element('small','','Покупка комплекта открывает верх, низ и обувь. Дома их можно свободно сочетать между собой.'));
          const links=element('div','wardrobe-126-links');
          links.append(button('Примерочная',()=>{if(send({type:'approach',place:'clothing',station:'clothes-fitting'}))close();}));
          if(clothesCart.size)links.append(button('К кассе · '+clothesCart.size,()=>{if(send({type:'approach',place:'clothing',station:'clothes-cash'}))close();}));
          options.prepend(links);
        }
      }else if(kind==='fitting'){
        const looks=catalog.filter(([id,label])=>id!=='signature'&&groupMatches(id,fittingGroup)&&matchesSearch(label,fittingSearch));
        options.append(groupTabs(fittingGroup,group=>{fittingGroup=group;fittingIndex=0;fittingSearch='';fittingLook=null;draw();}));
        options.append(searchBox(fittingSearch,'Поиск в примерочной',value=>{fittingSearch=value;fittingIndex=0;draw();}));
        if(!looks.length){options.append(element('small','','Ничего не найдено. Измени поиск или категорию.'));}
        else{
          const previous=looks.findIndex(([id])=>id===fittingLook);
          fittingIndex=previous>=0?previous:Math.min(fittingIndex,looks.length-1);
          const [look]=looks[fittingIndex];
          if(fittingLook!==look){fittingLook=look;getWorld().fittingCamera(role,fittingAngle,look);}
          const pick=(index:number)=>{fittingIndex=(index+looks.length)%looks.length;fittingLook=looks[fittingIndex][0];getWorld().fittingCamera(role,fittingAngle,fittingLook);draw();};
          const select=element('select','wardrobe-126-look-select');select.setAttribute('aria-label','Выбрать комплект');
          for(const [id,name] of looks){const opt=element('option','',name);opt.value=id;select.append(opt);}
          select.value=look;select.onchange=()=>pick(looks.findIndex(([id])=>id===select.value));
          const owned=personal.owned.includes(look),inCart=clothesCart.has(look);
          const info=element('div','wardrobe-126-preview-info');
          info.append(element('strong','',owned?'В гардеробе':inCart?'В корзине':formatRub(outfitPrice(look))),element('small','',WARDROBE_GROUP_LABELS[wardrobeGroupForLook(role,look)]));
          const nav=element('div','fitting-navigation');
          nav.append(button('‹',()=>pick(fittingIndex-1),looks.length<2),element('strong','',(fittingIndex+1)+' / '+looks.length),button('›',()=>pick(fittingIndex+1),looks.length<2));
          options.append(select,info,nav,rotateControls(angle=>getWorld().fittingCamera(role,angle,fittingLook??undefined)));
          options.append(button(owned?'Уже в гардеробе':inCart?'Убрать из корзины':'Добавить в корзину · '+formatRub(outfitPrice(look)),()=>{if(inCart)clothesCart.delete(look);else clothesCart.add(look);draw();},owned));
          if(clothesCart.size)options.append(button('К кассе · '+clothesCart.size,()=>{if(send({type:'approach',place:'clothing',station:'clothes-cash'}))close();}));
        }
      }else{
        const unpaid=catalog.filter(([id])=>clothesCart.has(id)&&!personal.owned.includes(id));
        if(unpaid.length){const total=unpaid.reduce((sum,[id])=>sum+outfitPrice(id),0);options.append(element('strong','','Корзина · '+formatRub(total)),element('small','','Баланс: '+formatRub(place.money)));}
        if(clothesPending)options.append(element('small','','Ожидаем подтверждение покупки…'));
        for(const [look,label] of unpaid){
          options.append(button('Купить '+label+' · '+formatRub(outfitPrice(look)),()=>{if(clothesPending)return;clothesPending=look;if(!send({type:'clothing_buy',look}))clothesPending=undefined;draw();},!!clothesPending||place.money<outfitPrice(look)));
          options.append(button('Убрать из корзины',()=>{clothesCart.delete(look);draw();},!!clothesPending));
        }
        if(![...clothesCart].some(id=>!personal.owned.includes(id)))options.append(element('small','','Корзина пуста. Выбери комплекты на стойке и добавь их в корзину.'));
        options.append(button('Вернуться к стойке',()=>{if(send({type:'approach',place:'clothing',station:'clothes-'+role}))close();}));
      }
    } else if(kind==='market-carrier'){
      const chosen=station.action.kind==='market-carrier'?station.action.carrier:'basket';
      const max=marketCarrierCapacity(chosen),units=list().reduce((n,l)=>n+l.quantity,0);
      options.append(element('strong','','🧺 Корзина — '+MARKET_BASKET_CAPACITY+' уп. · 🛒 Тележка — '+MARKET_TROLLEY_CAPACITY+' уп.'),
        element('small','','Выбери, с чем пойдёшь за продуктами. Товары уже в корзине сохраняются при смене, если помещаются.'));
      if(units>max)options.append(element('small','market-106-warning','Сначала убери '+(units-max)+' уп., чтобы сменить ёмкость.'));
      options.append(button(carrier===chosen?'Вернуть '+(chosen==='basket'?'корзину':'тележку'):'Взять '+(chosen==='basket'?'корзину':'тележку'),()=>{
        requestCarrier(station,carrier===chosen?null:chosen);
      },pending!==null||units>max||carrier===chosen&&units>0));
      if(carrier)options.append(button('Начать покупки',()=>{if(send({type:'approach',place:'market',station:'dairy'}))close();}));
    } else if (kind === 'shelf' || kind === 'checkout') {
      const lines=list(),total=basketPrice(lines),units=lines.reduce((n,line)=>n+line.quantity,0),remaining=place.money-total,preview=marketStoragePreview(place,lines,carrier);
      options.classList.add('market-106-options');
      const overview=element('div','market-106-overview');
            overview.append(element('strong','world-cart-total',(carrier==='trolley'?'Тележка':carrier==='basket'?'Корзина':'Без корзины')+' · '+units+'/'+(carrier?marketCarrierCapacity(carrier):0)+' уп. · '+formatRub(total)),
        element('small',remaining<0?'market-106-warning':'','После оплаты: '+formatRub(remaining)),
        element('small','market-106-note','Холодильник: '+preview.before.fridge+' → '+preview.after.fridge+'/'+FRIDGE_CAPACITY+' · свободно '+Math.max(0,FRIDGE_CAPACITY-preview.after.fridge)),
        element('small','market-106-note','Полки: '+preview.before.cupboard+' → '+preview.after.cupboard+'/'+CUPBOARD_CAPACITY+' · свободно '+Math.max(0,CUPBOARD_CAPACITY-preview.after.cupboard)));
      if(!preview.ok)overview.append(element('small','market-106-warning',preview.reason));
      options.append(overview);
      const navigate=(id:string)=>{if(send({type:'approach',place:'market',station:id}))close();};
      const links=element('div','market-106-links');
      if(station.action.kind==='shelf'){
        links.append(button('Обычная касса',()=>navigate('checkout'),!lines.length||pending!==null),button('Самообслуживание',()=>navigate('self-checkout'),!lines.length||pending!==null));
      }else links.append(button(station.id==='checkout'?'Самообслуживание':'Обычная касса',()=>navigate(station.id==='checkout'?'self-checkout':'checkout'),pending!==null));
      if(station.id!=='self-checkout'&&getWorld().marketQueueBusy())options.append(element('small','market-106-note','У обычной кассы покупатели · можно выбрать самообслуживание.'));
            options.append(links);
      if(!carrier&&station.action.kind==='checkout'){
        const pick=element('div','market-106-links');
        pick.append(button('Взять корзину',()=>navigate('market-baskets')),button('Взять тележку',()=>navigate('market-trolleys')));
        options.append(pick);
      }
      if(station.action.kind==='shelf'){
        const {categories}=station.action;
        if(station.id==='gifts')options.append(element('small','market-106-note','Купленные подарки можно вручить дома: нажми на партнёра → Подарить подарок. Доставка не нужна.'));
        const products=MARKET_PRODUCTS.filter(p=>station.id==='drinks'?p.category==='drinks'||p.category==='tobacco'||p.stockKey==='tea'||p.stockKey.startsWith('coffee')||p.stockKey.startsWith('beans'):categories.includes(p.category));
        const missing=favoriteRecipeIngredients(place,role);
        const tools=element('div','market-106-links');
                tools.append(button('🧺 '+(carrier==='basket'?'К корзинам':'Взять корзину'),()=>navigate('market-baskets'),pending!==null),button('🛒 '+(carrier==='trolley'?'К тележкам':'Взять тележку'),()=>navigate('market-trolleys'),pending!==null));
        const departments=element('select');departments.setAttribute('aria-label','Перейти в отдел');
        for(const s of STATIONS.market.filter(s=>s.action.kind==='shelf')){const o=element('option','',s.name);o.value=s.id;departments.append(o);}
        departments.value=station.id;departments.disabled=pending!==null;departments.onchange=()=>navigate(departments.value);tools.append(departments);options.append(tools);
        const search=element('input');search.type='search';search.placeholder='Найти в отделе';search.value=marketSearch;search.setAttribute('aria-label','Поиск товара');options.append(search);
        const filters=element('div','market-106-filters');
        for(const [id,label] of [['all','Все'],['favorites','Любимые'],['needed','Для блюд']] as const){const b=button(label,()=>{marketFilter=id;draw();});b.setAttribute('aria-pressed',String(marketFilter===id));filters.append(b);}options.append(filters);
        const results=element('div','market-106-results');
        const renderProducts=()=>{results.replaceChildren();const q=marketSearch.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
          const shown=products.filter(p=>p.name.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q)&&(marketFilter==='all'||(marketFilter==='favorites'?favoriteProduct(place,role,p):missing.has(p.stockKey)))).sort((a,b)=>Number(favoriteProduct(place,role,b))-Number(favoriteProduct(place,role,a))||Number(missing.has(b.stockKey))-Number(missing.has(a.stockKey)));
                    if(station.id==='gifts'){
            for(const [category,title] of [['gifts','🎁 Подарки'],['holidays','🎄 Праздники']]){
              const group=shown.filter(p=>p.category===category);if(!group.length)continue;
              results.append(element('strong','market-106-note',title));for(const p of group)results.append(productRow(p.id));
            }
          }else for(const p of shown)results.append(productRow(p.id));if(!shown.length)results.append(element('small','','Нет подходящих товаров.'));};
        search.oninput=()=>{marketSearch=search.value;renderProducts();};renderProducts();options.append(results);
        if(lines.length){const review=fold('market-basket','В корзине · '+units+' уп.');for(const line of lines)review.append(productRow(line.id));}
      }else{
        if(station.id==='self-checkout')options.append(element('small','market-106-note','Самообслуживание · оплата всей корзины одним касанием.'));
        for(const line of lines)options.append(productRow(line.id));
        if(!lines.length)options.append(element('small','','Корзина пуста. Вернись в торговый зал.'));
        if(!place.world.picnic)options.append(button('🧺 Корзина для пикника · '+formatRub(PICNIC_BASKET_PRICE),()=>send({type:'picnic_buy'}),place.money<PICNIC_BASKET_PRICE));
        const pay=button(pending===null?'Оплатить · '+formatRub(total):'Подтверждаем…',()=>transaction({type:'store_pay',lines,sequence:place.world.sequence[role],carrier:carrier??undefined}),!lines.length||pending!==null||remaining<0||!preview.ok);pay.dataset.worldAction='pay';pay.classList.add('market-106-pay');
        if(remaining<0)options.append(element('small','market-106-warning','Недостаточно денег. Убери часть товаров.'));
        options.prepend(pay);options.append(button('Очистить корзину',()=>{cart.clear();showCart();draw();},!lines.length||pending!==null));
      }
    } else if (kind === 'employment') {
      const career=CAREERS[(station.action as {career:CareerId}).career];
      const contracted=place.careers.residents[role].contract?.career=== (station.action as {career:CareerId}).career;
      options.append(element('small','',career.title),button('К работе',()=>{ close(); openCareer(); }));
      if(contracted) options.append(button('Начать смену здесь',()=>{ if(enterWork(station.id))close(); }));
    } else if (kind === 'fridge' || kind === 'cupboard') {
      const amount = storageUsage(place);
      const capacity = kind === 'fridge' ? amount.fridge + '/'+FRIDGE_CAPACITY : amount.cupboard + '/'+CUPBOARD_CAPACITY;
      options.classList.add('storage-menu');
      const used=kind==='fridge'?amount.fridge:amount.cupboard,max=kind==='fridge'?FRIDGE_CAPACITY:CUPBOARD_CAPACITY;
      const meter=element('div','storage-meter');
      const bar=element('div','storage-meter-track'),fill=element('i');
      fill.style.width=Math.min(100,used/max*100)+'%';bar.append(fill);
      meter.append(element('strong','','Запасы · '+capacity),bar);options.append(meter);
      if(kind==='fridge'){
        if(storagePage==='picnic'&&!place.world.picnic)storagePage='ready';
        const tabs=element('div','storage-tabs');
        const pages:Array<['ready'|'ingredients'|'picnic',string]>=[['ready','Готовая еда'],['ingredients','Продукты']];
        if(place.world.picnic)pages.push(['picnic','Пикник']);
        for(const [id,label] of pages){
          const tab=button(label,()=>{storagePage=id;ingredient=null;draw();panel.scrollTop=0;});
          tab.dataset.storagePage=id;tab.setAttribute('aria-pressed',String(storagePage===id));tabs.append(tab);
        }
        options.append(tabs);
      }
      if (kind === 'fridge') {
        if(storagePage==='ready'){options.append(element('strong','menu-section-label','🍲 Готовая еда'));
        options.append(element('small', '', 'Только продукты, действительно убранные сюда, занимают ' +
          READY_FOOD_SLOTS + ' ячейки за порцию. Холод замедляет порчу, но не делает старую еду новой.'));}
        const groups = (location: 'fridge' | 'table') => {
          const grouped = new Map<string, ReadyFoodBatch>();
          for (const batch of place.readyFood) {
            if (batch.storage !== location || batch.expiresAt <= now) continue;
            const key = batch.kind + ':' + batch.item;
            const current = grouped.get(key);
            if (current) { current.portions += batch.portions; if(batch.expiresAt<current.expiresAt){current.expiresAt=batch.expiresAt;current.quality=batch.quality;} }
            else grouped.set(key, { ...batch });
          }
          return [...grouped.values()].sort((a,b) => a.expiresAt - b.expiresAt);
        };
        const fridgeReady = groups('fridge');
        if(storagePage==='picnic'&&place.world.picnic){
          const mine=picnicPortions(place,role),count=picnicPortions(place,'vlad').length+picnicPortions(place,'alina').length;
          options.append(element('strong','','🧺 Корзина для пикника · '+count+'/'+PICNIC_CAPACITY));
          options.append(element('small','','Твои порции хранятся отдельно. Еда вне холодильника портится быстрее.'));
          for(const food of mine){if(food.kind==='campfire'){options.append(element('small','',picnicName(food)));continue;}const kind=food.kind;options.append(button('Вернуть: '+picnicName(food),()=>send({type:'picnic_unpack',kind,item:food.item})));}
          const kit=place.world.campKit?.[role];
          options.append(element('strong','','Припасы для костра'),button('Уголь + розжиг · '+(kit?.fuel??0),()=>send({type:'camp_pack',item:'fuel'}),place.pantry.charcoal<1||place.pantry.lighterFluid<1||(kit?.fuel??0)>=3));
          for(const [id,meal] of Object.entries(CAMP_RECIPES)){const item=id as CampRecipe;const ingredients=campIngredients(item);options.append(element('small','',ingredients.map(([k,n])=>GROCERIES[k].name.split(' · ')[0]+' '+place.pantry[k]+'/'+n).join(' · ')));options.append(button('Собрать: '+meal.name+' · '+(kit?.recipes[item]??0),()=>send({type:'camp_pack',item}),ingredients.some(([k,n])=>place.pantry[k]<n)||(kit?.recipes[item]??0)>=3));}
          for(const batch of [...fridgeReady].sort((a,b)=>Number(favoriteFood(place,role,b.kind,b.item))-Number(favoriteFood(place,role,a.kind,a.item))))options.append(button('В корзину: '+readyFoodName(batch.kind,batch.item)+tasteLabel(place,role,batch.kind,batch.item),()=>send({type:'picnic_pack',kind:batch.kind,item:batch.item}),count>=PICNIC_CAPACITY));
        }
        if(storagePage==='ready'){
        if (!fridgeReady.length) options.append(element('small', '', 'Готовых блюд в холодильнике пока нет.'));
        for (const batch of fridgeReady) {
          const name = readyFoodName(batch.kind, batch.item)+tasteLabel(place,role,batch.kind,batch.item)+(batch.kind==="meal"?" · Следующая: "+qualityLabel(batch.quality):"");
          const card=element('article','storage-food-card');
          card.append(element('strong', '', (batch.kind === 'meal' ? '🍳 ' : '🍕 ') + name +
            ' · ' + batch.portions + ' порц. · ' + readyFoodRemaining(batch.expiresAt, place.clock)));
          card.append(button('🍽️ Достать на стол', () =>
            send({ type: 'ready_food_serve', kind: batch.kind, item: batch.item }),
            readyFoodTableUsage(place)>=TABLE_READY_CAPACITY));
          if(favorite)card.append(tasteButton(place,role,batch.kind,batch.item,favorite));
          card.append(button('Выбросить 1 порцию', () =>
            send({ type: 'ready_food_discard', kind: batch.kind, item: batch.item, storage: 'fridge' })));
          options.append(card);
        }
        const onTable = groups('table');
        if (onTable.length) {
          options.append(element('strong', '', '🍽️ Готовая еда на столе · ' +
            readyFoodTableUsage(place) + '/' + TABLE_READY_CAPACITY));
          for (const batch of onTable) {
            const card=element('article','storage-food-card');
            card.append(element('strong', '', readyFoodName(batch.kind, batch.item)+(batch.kind==="meal"?" · Следующая: "+qualityLabel(batch.quality):"") + ' · ' +
              batch.portions + ' порц. · ' + readyFoodRemaining(batch.expiresAt, place.clock)));
            card.append(button('🧊 Убрать в холодильник', () =>
              send({ type: 'ready_food_move', kind: batch.kind, item: batch.item }),
              storageUsage(place).fridge + READY_FOOD_SLOTS > FRIDGE_CAPACITY));
            card.append(button('Выбросить 1 порцию', () =>
              send({ type: 'ready_food_discard', kind: batch.kind, item: batch.item, storage: 'table' })));
            options.append(card);
          }
        }
      }
      }
      if(kind==='cupboard'||storagePage==='ingredients'){
      const ingredients = (Object.entries(place.pantry) as [IngredientId, number][])
        .filter(([id, qty]) => qty > 0 && GROCERY_DETAILS[id].area === kind);
      for (const [id, qty] of ingredients) options.append(button(
        GROCERIES[id].emoji + ' ' + GROCERIES[id].name + ' · ' + qty,
        () => { ingredient = id; draw(); }));
      if (!ingredients.length) options.append(element('small', '', 'Здесь пока ничего нет.'));
      if (ingredient) {
        if(isHomeConsumable(ingredient)){
          const item=ingredient,smoke=isCigarette(item),denied=smoke&&role!=='vlad';
          options.append(element('strong','',''+GROCERIES[item].name+' · остаток '+place.pantry[item]+' '+GROCERIES[item].unit));
          if(smoke)options.append(element('small','','Тяга Влада: '+cigaretteCraving(place)+'%'));
          for(const seated of [false,true])options.append(button((smoke?'Покурить':'Выпить')+(seated?' сидя во дворе':' стоя во дворе'),()=>{close();send({type:'home_consumable',item,seated});},denied||place.pantry[item]<1||!smoke&&homeAlcoholCount(place,role)>=3));
        }else{
        const matches=(Object.entries(RECIPES) as [RecipeId,typeof RECIPES[RecipeId]][]).filter(([id])=>holidayRecipeOpen(place,id)&&ingredientList(id).some(([k])=>k===ingredient)).map(([id,recipe])=>({id,recipe,availability:recipeAvailability(place,role,id)}));
        const ready=matches.filter(m=>m.availability.available),locked=matches.filter(m=>!m.availability.available);
        const recipes=fold('ingredient-ready','Можно приготовить · '+ready.length,true);
        const renderRecipe=(target:HTMLElement,m:typeof matches[number])=>{const b=button(m.recipe.name,()=>{close();cook(m.id);},!m.availability.available);if(!m.availability.available)b.append(element('small','',m.availability.reason));target.append(b);};
        for(const m of ready)renderRecipe(recipes,m);
        if(!ready.length)recipes.append(element('small','','Сейчас нет доступных блюд с этим продуктом.'));
        if(locked.length){const unavailable=fold('ingredient-locked','Недоступные рецепты · '+locked.length);for(const m of locked)renderRecipe(unavailable,m);}
        }
      }
      }
    } else if (kind === 'parcel'||kind==='courier') {
      if (!place.world.deliveries.length) options.append(element('small', '', 'У двери нет заказов.'));
      for (const order of place.world.deliveries) {
        const row = element('div', 'world-order');
        row.append(element('strong', '', (order.handedAt!==undefined?'У двери':order.readyAt<=now?COURIER_NAME+' ждёт у двери':'Курьер едет · '+(order.readyAt-now)+' мин.') + ' · ' + formatRub(order.cost)),
          element('small', '', order.lines.map(line => marketProduct(line.id)!.name + ' ×' + line.quantity).join(', ')));
        if(order.handedAt===undefined){
          if(kind==='courier')row.append(button('🤝 Получить у курьера',()=>send({type:'delivery_handoff',id:order.id}),order.readyAt>now));
          else row.append(button('Подойти к курьеру',()=>{close();send({type:'approach',place:'home',station:'courier-handoff'});},order.readyAt>now));
          options.append(row);continue;
        }
        if(kind==='courier'){
          row.append(button('📦 Забрать пакеты у двери',()=>{close();send({type:'approach',place:'home',station:'parcel'});}));
          options.append(row);continue;
        }
        const hasReady = order.lines.some(line => marketProduct(line.id)?.kind === 'takeout');
        if (hasReady) {
          if (now >= order.readyAt + 2 * MINUTES_PER_DAY)
            row.append(element('small', '', '⚠️ Готовая еда испортилась у двери. Остальные продукты можно забрать.'));
          else row.append(element('small', '', 'Выбери, куда положить готовые блюда. Срок годности не обновляется при переносе.'));
          row.append(button('🧊 Забрать и убрать в холодильник', () =>
            send({ type: 'delivery_claim', id: order.id, storage: 'fridge' }), order.readyAt > now));
          row.append(button('🍽️ Забрать и оставить на столе', () =>
            send({ type: 'delivery_claim', id: order.id, storage: 'table' }), order.readyAt > now));
        } else row.append(button('Забрать заказ', () =>
          send({ type: 'delivery_claim', id: order.id }), order.readyAt > now));
        options.append(row);
      }
    } else if (kind === 'coffeehouse') {
      const visit=coffeehouseSeated(place,role),seated=visit?.table===station.id,seq=place.world.sequence[role],at=(place.clock.day-1)*1440+place.clock.minute;
      options.append(element('strong','','Кофейня «Зёрна и уют»'),element('small','','08:00–22:00 · Бариста принесёт заказ к столу.'));
      if(isCoffeehouseTable(station.id)){const table=station.id;options.append(element('small','',COFFEEHOUSE_TABLES[table].name+' · '+COFFEEHOUSE_TABLES[table].capacity+' мест'));if(!seated)options.append(button('Занять место',()=>transaction({type:'coffeehouse_sit',table,sequence:seq}),pending!==null||!coffeehouseOpen(place.clock.minute)));if(table==='coffeehouse-work')options.append(element('small','','Тихое место с розеткой. Работа со своим ноутбуком — в будущем обновлении.'));}
      if(seated&&visit){
        for(const o of visit.orders){const item=coffeehouseItem(o.item)!;const row=element('div','salon-case');row.append(element('strong','',item.name+(o.bean?' · '+COFFEEHOUSE_BEANS[o.bean].name:'')),element('small','',o.until!==undefined?'Осталось '+Math.max(0,o.until-at)+' игр. мин':at<o.prepAt?'В очереди':at<o.readyAt?'Готовится · '+(o.readyAt-at)+' мин':'Подано к столу'));if(o.startedAt===undefined)row.append(button(item.group==='dessert'?'Поесть':'Выпить',()=>transaction({type:'coffeehouse_consume',id:o.id,sequence:seq}),pending!==null||at<o.readyAt||visit.orders.some(x=>x.startedAt!==undefined)));options.append(row);}
        const party=fold('coffeehouse-party','Компания за столом');for(const g of (place.coffeehouse?.guests??[]).filter(g=>g.table===visit.table)){party.append(element('strong','',contactProfile(g.contact).name+' · '+(g.leaving?'Уходит':at<g.arriveAt?'Придёт через '+(g.arriveAt-at)+' мин':'За столом')));if(g.order)party.append(element('small','',coffeehouseItem(g.order.item)!.name+' · '+(at<g.order.readyAt?'Готовится':'Подано')));if(g.host===role&&!g.leaving){if(at>=g.arriveAt&&!g.order)party.append(button('Угостить: '+contactProfile(g.contact).name,()=>{coffeeGuest=g.contact;coffeeChoice=undefined;draw();}));party.append(button('Остаться ещё на 30 мин',()=>transaction({type:'coffeehouse_extend',contact:g.contact,sequence:seq}),pending!==null||at<g.arriveAt),button('Завершить встречу',()=>transaction({type:'coffeehouse_dismiss',contact:g.contact,sequence:seq}),pending!==null||!!g.order));}}
        for(const id of CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle===role)){const reason=coffeehouseInviteDenial(place,role,id);if(!reason)party.append(button('Пригласить: '+contactProfile(id).name,()=>transaction({type:'coffeehouse_invite',contact:id,sequence:seq}),pending!==null));}
        if(openFriendConversation)for(const g of coffeehousePresent(place,visit.table))if(contactLifeStories(place,role,g.contact).some(x=>x.node)){const news=button('Новости · '+contactProfile(g.contact).name,()=>{close();openFriendConversation(g.contact);});news.dataset.venueStory=g.contact;options.append(news);}
        if(coffeehousePresent(place,visit.table).length){const talk=fold('coffeehouse-talk','Поговорить за кофе');for(const topic of [...COFFEEHOUSE_TOPICS,...GROUP_TOPICS])talk.append(button(topic.question,()=>transaction({type:'coffeehouse_talk',topic:topic.id,sequence:seq}),pending!==null));const dialogue=element('div','venue-dialogue');const ambient=ambientChatView(place,role);if(ambient){const card=element('details','venue-dialogue-history');card.dataset.ambientChat='';card.dataset.locationSection='ambient-chat';card.open=openSections.has(station.id+':ambient-chat');card.append(element('summary','','Друзья беседуют · '+ambient.title));for(const line of ambient.lines)card.append(element('small','',contactProfile(line.contact).name+(line.to?' → '+contactProfile(line.to).name:'')+': '+line.text));dialogue.append(card);}const last=place.coffeehouse?.lastTalk;if(last?.table===visit.table){dialogue.append(element('strong','',last.question));for(const r of last.replies)dialogue.append(element('small','',contactProfile(r.contact).name+': '+r.text));}const thread=groupThreadView(place,role,groupThreadParty('coffeehouse|'+visit.table+'|'+(visit.since??0),coffeehousePresent(place,visit.table)));if(thread){dialogue.append(element('strong','',thread.title+' · '+(thread.choices.length?'продолжить':'обсудили')));if(thread.history.length){const past=element('details','venue-dialogue-history');past.append(element('summary','','Предыдущие реплики · '+(thread.history.length-1)));for(const turn of thread.history.slice(0,-1)){past.append(element('strong','',turn.answer));for(const reply of turn.replies)past.append(element('small','',contactProfile(reply.contact).name+(reply.to?' → '+contactProfile(reply.to).name:'')+': '+reply.text));}if(thread.history.length>1)dialogue.append(past);const latest=thread.history.at(-1)!;dialogue.append(element('strong','',latest.answer));for(const reply of latest.replies){const line=element('small','',contactProfile(reply.contact).name+(reply.to?' → '+contactProfile(reply.to).name:'')+': '+reply.text);if(reply.to)line.dataset.npcReaction='';dialogue.append(line);}}thread.choices.forEach((choice,i)=>{const b=button(choice,()=>transaction({type:'coffeehouse_group_continue',id:thread.id,step:thread.step,choice:i,sequence:seq}),pending!==null);b.dataset.groupThreadChoice=String(i);dialogue.append(b);});}if(dialogue.children.length){const summary=talk.querySelector('summary')!;talk.insertBefore(dialogue,summary.nextSibling);}}
        if(nearbyConversation&&coffeehouseSeated(place,role==='vlad'?'alina':'vlad')?.table===visit.table){const b=button('💬 Разговор рядом · не прерывает занятие',()=>{nearbyConversation();});b.dataset.tableNearbyTalk='coffeehouse';options.append(b);}
        if(coffeehouseSeated(place,role==='vlad'?'alina':'vlad')?.table===visit.table){const t=place.coffeehouse?.pairTalk,active=t&&coffeehousePairPending(place,t),topic=t&&coffeehousePairTopic(t.topic);const pair=fold('coffeehouse-pair-talk','Разговор вдвоём',!!active);if(active&&t.from!==role)pair.open=true;if(t&&topic&&t.table===visit.table&&t.at>=(visit.since??0)){pair.append(element('strong','',(t.from==='vlad'?'Влад: ':'Алина: ')+topic.lines[t.line]));if(active){if(t.from===role)pair.append(element('small','','Ждём ответ второго игрока'));else{for(const [i,reply] of topic.replies.entries()){const b=button(reply,()=>transaction({type:'coffeehouse_pair_answer',id:t.id,reply:i,sequence:seq}),pending!==null);b.dataset.coffeehousePairAnswer=String(i);pair.append(b);}pair.append(button('Поговорим позже',()=>transaction({type:'coffeehouse_pair_answer',id:t.id,reply:-1,sequence:seq}),pending!==null));}}else if(t.reply!==undefined)pair.append(element('small','',(t.from==='vlad'?'Алина: ':'Влад: ')+topic.replies[t.reply]));else pair.append(element('small','','Разговор завершён без ответа'));}if(!active)for(const topic of COFFEEHOUSE_PAIR_TOPICS){const b=button(topic.title,()=>transaction({type:'coffeehouse_pair_talk',topic:topic.id,sequence:seq}),pending!==null);b.dataset.coffeehousePairTopic=topic.id;pair.append(b);}}
        if(coffeeLeave)options.append(element('small','','Заказ останется в кофейне без возврата оплаты.'),button('Подтвердить уход',()=>{coffeeLeave=false;transaction({type:'coffeehouse_leave',confirmed:true,sequence:seq});}),button('Остаться',()=>{coffeeLeave=false;draw();}));
        else options.append(button('Встать из-за стола',()=>{if(coffeehouseOutstanding(place,role)){coffeeLeave=true;draw();}else transaction({type:'coffeehouse_leave',sequence:seq});}));
      }
      if(coffeeGuest&&seated)options.append(element('strong','','Заказ для: '+contactProfile(coffeeGuest).name),button('Вернуться к своему меню',()=>{coffeeGuest=undefined;coffeeChoice=undefined;draw();}));
      if(coffeeChoice&&seated){const id=coffeeChoice,item=coffeehouseItem(id)!;if(item.group==='coffee'){const beans=fold('coffeehouse-bean','Выбрать зерно · '+COFFEEHOUSE_BEANS[coffeeBean].name,true);for(const [key,b] of Object.entries(COFFEEHOUSE_BEANS)){beans.append(button((key===coffeeBean?'✓ ':'')+b.name,()=>{coffeeBean=key as CoffeehouseBeanId;draw();}),element('small','',b.description));}}options.append(element('strong','',item.name+' · '+formatRub(item.price)),button('Подтвердить заказ · '+formatRub(item.price),()=>{const contact=coffeeGuest;coffeeChoice=undefined;coffeeGuest=undefined;transaction({type:'coffeehouse_order',item:id,confirmedPrice:item.price,sequence:seq,...(item.group==='coffee'?{bean:coffeeBean}:{}),...(contact?{contact}:{})});},pending!==null||!!coffeehouseOrderDenial(place,role,id,coffeeGuest)),button('Назад к меню',()=>{coffeeChoice=undefined;draw();}));}
      else for(const [title,items] of [['Кофе',COFFEEHOUSE_COFFEE],['Чай',COFFEEHOUSE_TEA],['Десерты',COFFEEHOUSE_DESSERTS]] as const){const section=fold('coffeehouse-menu-'+title,title);for(const [key,item] of Object.entries(items)){const id=key as CoffeehouseItemId;const detail=item.name+' · '+formatRub(item.price)+('energy' in item?' · '+item.ml+' мл · энергия +'+item.energy+'%':' · '+item.grams+' г · сытость +'+item.hunger+'%');section.append(button(detail,()=>{coffeeChoice=id;coffeeBean='brazil';draw();},!seated||pending!==null||!!coffeehouseOrderDenial(place,role,id,coffeeGuest)));if('description' in item)section.append(element('small','',item.description));}}
    } else if (kind === 'pub') {
      const visit=pubSeated(place,role),other=pubSeated(place,role==='vlad'?'alina':'vlad'),seated=visit?.table===station.id;
      const seq=place.world.sequence[role];const atPub=(place.clock.day-1)*1440+place.clock.minute;
      options.append(element('strong','',isPubTable(station.id)?PUB_TABLES[station.id].capacity+' места · '+PUB_TABLES[station.id].name:'Пивная стойка'),element('small','','Паб открыт с 12:00 до 00:00. Заказ подаётся к вашему столику.'));
      if(isPubTable(station.id)&&!seated){const table=station.id;const b=button('Занять место',()=>transaction({type:'pub_sit',table,sequence:seq}),pending!==null||!pubOpen(place));b.dataset.pubSit='';options.append(b);}
      if(seated&&visit){
        options.append(element('small','',other?.table===visit.table?'Влад и Алина за одним столом':'Официант: Добро пожаловать!'));
        for(const o of visit.orders){const item=pubItem(o.item)!;const row=element('div','salon-case');row.append(element('strong','',item.name),element('small','',o.until!==undefined?'За столом · осталось '+Math.max(0,o.until-atPub)+' игр. мин':o.readyAt>atPub?'Готовится · '+(o.readyAt-atPub)+' мин':'Подано к столу'));
          if(o.startedAt===undefined){const b=button('ml' in item?'Выпить':'Поесть',()=>transaction({type:'pub_consume',id:o.id,sequence:seq}),pending!==null||o.readyAt>atPub||visit.orders.some(x=>x.startedAt!==undefined));b.dataset.pubConsume=String(o.id);row.append(b);}options.append(row);}
        for(const o of (place.pub?.shared??[]).filter(o=>o.table===visit.table)){const row=element('div','salon-case');row.append(element('strong','',pubItem(o.item)!.name+' · '+o.remaining+' порц.'),element('small','',o.readyAt>atPub?'Готовится · '+(o.readyAt-atPub)+' мин':'Общая тарелка на столе'));if(o.readyAt<=atPub){const b=button('Взять порцию',()=>transaction({type:'pub_take',id:o.id,sequence:seq}),pending!==null||visit.orders.length>=4||visit.orders.some(o=>o.startedAt!==undefined));b.dataset.pubTake=String(o.id);row.append(b);for(const g of pubPresentGuests(place,visit.table).filter(g=>g.host===role))row.append(button('Угостить: '+contactProfile(g.contact).name,()=>transaction({type:'pub_take',id:o.id,contact:g.contact,sequence:seq}),pending!==null||!!g.order||!!g.snack&&g.snack.until>atPub));}options.append(row);}
        const party=element('details','salon-case');party.dataset.locationSection='pub-party';party.open=openSections.has(station.id+':pub-party');party.append(element('summary','','Компания за столом'));
        for(const g of (place.pub?.guests??[]).filter(g=>g.table===visit.table)){party.append(element('strong','',contactProfile(g.contact).name+' · '+(g.leaving?'Уходит':atPub<g.arriveAt?'Придёт через '+(g.arriveAt-atPub)+' мин':'За столом')));if(g.order)party.append(element('small','',pubItem(g.order.item)!.name+' · '+(g.order.readyAt>atPub?'Готовится':'Заказ подан')));if(g.host===role&&!g.leaving){if(atPub>=g.arriveAt+1){party.append(element('small','','Осталось '+Math.max(0,g.endAt-atPub)+' мин'));const extend=button('Остаться ещё на 30 мин',()=>transaction({type:'pub_extend',contact:g.contact,sequence:seq}),pending!==null||!!pubExtendDenial(place,role,g.contact));extend.dataset.pubExtend=g.contact;party.append(extend);}if(atPub>=g.arriveAt+1&&!g.order&&!g.snack){party.append(button('Заказать для '+contactProfile(g.contact).name,()=>{pubGuestChoice=g.contact;pubChoice=undefined;draw();}));}party.append(button('Завершить встречу',()=>transaction({type:'pub_dismiss',contact:g.contact,sequence:seq}),pending!==null||!!g.order||!!g.snack));}}
        for(const id of CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle===role)){const reason=pubInviteDenial(place,role,id);if(!reason){const b=button('Пригласить: '+contactProfile(id).name,()=>transaction({type:'pub_invite',contact:id,sequence:seq}),pending!==null);b.dataset.pubInvite=id;party.append(b);}}options.append(party);
        const guests=pubPresentGuests(place,visit.table);if(openFriendConversation)for(const g of guests)if(contactLifeStories(place,role,g.contact).some(x=>x.node)){const news=button('Новости · '+contactProfile(g.contact).name,()=>{close();openFriendConversation(g.contact);});news.dataset.venueStory=g.contact;options.append(news);}
        if(guests.length){const talk=element('details','salon-case');talk.dataset.locationSection='pub-talk';talk.open=openSections.has(station.id+':pub-talk');talk.append(element('summary','','Общение за столом'));for(const topic of GROUP_TOPICS){const b=button(topic.question,()=>transaction({type:'pub_talk',topic:topic.id,sequence:seq}),pending!==null);b.dataset.pubTalk=topic.id;talk.append(b);}const dialogue=element('div','venue-dialogue');const ambient=ambientChatView(place,role);if(ambient){const card=element('details','venue-dialogue-history');card.dataset.ambientChat='';card.dataset.locationSection='ambient-chat';card.open=openSections.has(station.id+':ambient-chat');card.append(element('summary','','Друзья беседуют · '+ambient.title));for(const line of ambient.lines)card.append(element('small','',contactProfile(line.contact).name+(line.to?' → '+contactProfile(line.to).name:'')+': '+line.text));dialogue.append(card);}const last=(place.pub?.talks??[]).filter(t=>t.table===visit.table&&t.at>=visit.since).at(-1);if(last){dialogue.append(element('strong','',last.question));for(const r of last.replies)dialogue.append(element('small','',contactProfile(r.contact).name+': '+r.text));}const thread=groupThreadView(place,role,groupThreadParty('pub|'+visit.table+'|'+visit.since,guests));if(thread){dialogue.append(element('strong','',thread.title+' · '+(thread.choices.length?'продолжить':'обсудили')));if(thread.history.length){const past=element('details','venue-dialogue-history');past.append(element('summary','','Предыдущие реплики · '+(thread.history.length-1)));for(const turn of thread.history.slice(0,-1)){past.append(element('strong','',turn.answer));for(const reply of turn.replies)past.append(element('small','',contactProfile(reply.contact).name+(reply.to?' → '+contactProfile(reply.to).name:'')+': '+reply.text));}if(thread.history.length>1)dialogue.append(past);const latest=thread.history.at(-1)!;dialogue.append(element('strong','',latest.answer));for(const reply of latest.replies){const line=element('small','',contactProfile(reply.contact).name+(reply.to?' → '+contactProfile(reply.to).name:'')+': '+reply.text);if(reply.to)line.dataset.npcReaction='';dialogue.append(line);}}thread.choices.forEach((choice,i)=>{const b=button(choice,()=>transaction({type:'pub_group_continue',id:thread.id,step:thread.step,choice:i,sequence:seq}),pending!==null);b.dataset.groupThreadChoice=String(i);dialogue.append(b);});}if(dialogue.children.length){const summary=talk.querySelector('summary')!;talk.insertBefore(dialogue,summary.nextSibling);}options.append(talk);}
        if(guests.length){for(const g of guests){const section=fold('pub-friend-'+g.contact,'Разговор · '+contactProfile(g.contact).name);for(const topic of pubFriendTopics(g.contact)){const b=button(topic.question,()=>transaction({type:'pub_talk',contact:g.contact,topic:topic.id,sequence:seq}),pending!==null);b.dataset.pubFriendTalk=g.contact+':'+topic.id;section.append(b);}}}
        if(nearbyConversation&&other?.table===visit.table){const b=button('💬 Разговор рядом · не прерывает занятие',()=>{nearbyConversation();});b.dataset.tableNearbyTalk='pub';options.append(b);}
        if(other?.table===visit.table){const t=place.pub?.pairTalk,active=t&&pairPending(place,t),topic=t&&pubPairTopic(t.topic);const pair=fold('pub-pair-talk','Разговор вдвоём',!!active);if(active&&t.from!==role)pair.open=true;if(t&&topic&&t.table===visit.table&&t.at>=visit.since){pair.append(element('strong','',(t.from==='vlad'?'Влад: ':'Алина: ')+topic.lines[t.line]));if(active){if(t.from===role)pair.append(element('small','','Ждём ответ второго игрока'));else{for(const [i,reply] of topic.replies.entries()){const b=button(reply,()=>transaction({type:'pub_pair_answer',id:t.id,reply:i,sequence:seq}),pending!==null);b.dataset.pubPairAnswer=String(i);pair.append(b);}pair.append(button('Поговорим позже',()=>transaction({type:'pub_pair_answer',id:t.id,reply:-1,sequence:seq}),pending!==null));}}else if(t.reply!==undefined)pair.append(element('small','',(t.from==='vlad'?'Алина: ':'Влад: ')+topic.replies[t.reply]));else pair.append(element('small','','Разговор завершён без ответа'));}if(!active)for(const topic of CAFE_TALK_TOPICS){const b=button(topic.title,()=>transaction({type:'pub_pair_talk',topic:topic.id,sequence:seq}),pending!==null);b.dataset.pubPairTopic=topic.id;pair.append(b);}}
        if(pubLeaveConfirm){options.append(element('small','','Незаконченные блюда и напитки останутся в пабе, возврата оплаты нет.'),button('Подтвердить уход',()=>{pubLeaveConfirm=false;transaction({type:'pub_leave',sequence:seq,confirmed:true});},pending!==null),button('Остаться',()=>{pubLeaveConfirm=false;draw();}));}
        else options.append(button('Встать из-за стола',()=>{if(pubHasOutstanding(place,role)){pubLeaveConfirm=true;draw();}else transaction({type:'pub_leave',sequence:seq});},pending!==null));
      }
      if(pubGuestChoice&&seated)options.append(element('strong','','Заказ для: '+contactProfile(pubGuestChoice).name),button('Вернуться к своему меню',()=>{pubGuestChoice=undefined;pubChoice=undefined;draw();}));
      if(pubChoice&&seated){const id=pubChoice,item=pubItem(id)!;options.append(element('strong','',item.name+' · '+formatRub(item.price)),button('Подтвердить заказ · '+formatRub(item.price),()=>{const guest=pubGuestChoice;pubChoice=undefined;pubGuestChoice=undefined;transaction(guest?{type:'pub_guest_order',contact:guest,item:id,confirmedPrice:item.price,sequence:seq}:{type:'pub_order',item:id,confirmedPrice:item.price,sequence:seq});},pending!==null||!!(pubGuestChoice?pubGuestOrderDenial(place,role,pubGuestChoice,id):pubOrderDenial(place,role,id))),button('Назад к меню',()=>{pubChoice=undefined;draw();}));}
      else for(const [label,items] of [['Разливное пиво',Object.entries(PUB_BEERS)],['Закуски и горячее',Object.entries(PUB_FOOD)],['Вода',[['water',PUB_WATER]]]] as const){const section=element('details','salon-case');section.dataset.locationSection=label;section.open=openSections.has(station.id+':'+label);section.append(element('summary','',label));
        for(const [key,item] of items){const id=key as PubMenuId;if(pubGuestChoice&&isPubSharedItem(id))continue;const detail=item.name+' · '+formatRub(item.price)+('ml' in item?' · '+item.ml+' мл · '+item.abv.toFixed(1)+'%':' · '+item.grams+' г');const reason=pubGuestChoice?pubGuestOrderDenial(place,role,pubGuestChoice,id):pubOrderDenial(place,role,id);const b=button(detail,()=>{pubChoice=id;draw();},!seated||pending!==null||!!reason);b.dataset.pubItem=id;section.append(b);if('description' in item)section.append(element('small','',item.description));if(seated&&reason)section.append(element('small','',reason));}
        options.append(section);
      }
    } else if (kind === 'terminal' || kind === 'pickup') {
      const order = place.world.cafe[role];
      if (order?.table) options.append(element('small','','Ваш заказ подадут прямо к столику.'));
      else if (order) {
        options.append(element('strong', '', CAFE_MENU[order.item].name + ' · ' + (order.pickedUp ? 'На подносе' : order.readyAt <= now
          ? 'Готово к выдаче' : 'Готовится · ' + (order.readyAt - now) + ' мин.')));
        if (kind === 'pickup' && !order.pickedUp)
          options.append(button('Забрать заказ', () => send({ type: 'cafe_pickup' }), order.readyAt > now));
      } else if (kind === 'pickup') options.append(element('small', '', 'Сначала сделай заказ у терминала.'));
      else if(cafeChoice){
        const meal=CAFE_MENU[cafeChoice];
        options.append(element('strong','',meal.name+' · '+formatRub(meal.price)),
          button('Подтвердить заказ',()=>{const item=cafeChoice!;cafeChoice=null;transaction({type:'cafe_order',item,sequence:place.world.sequence[role]});},pending!==null||place.money<meal.price),
          button('Назад к меню',()=>{cafeChoice=null;draw();}));
      }else{
        options.append(element('small','','Напитки и десерты можно заказать здесь. Горячие блюда подаются за столиками.'));
        for(const [id,meal] of Object.entries(CAFE_MENU).filter(([id])=>cafeCounterItem(id as CafeItem)))options.append(button(meal.name+' · '+formatRub(meal.price),()=>{cafeChoice=id as CafeItem;draw();},pending!==null||place.money<meal.price));
      }
    } else if (station.action.kind === 'education') {
      const room = station.action.room;
      options.append(button(room === 'reception' ? 'Расписание и запись' : 'Занятия в этом зале', () => openEducation(room)));
      if (room === 'reception' || room === 'classroom')
        options.append(button('Квалификационные экзамены', () => openEducation('classroom', true)));
    } else if (kind === 'dine') {
      const order=place.world.cafe[role];
      const seated=cafeSeatAt(place,role)?.id===station.id;
      const partner=role==='vlad'?'alina':'vlad';
      const sameTable=seated&&cafeSeatAt(place,partner)?.id===station.id;
      if(cafeTopicsOpen&&sameTable&&cafeSocial){
        title.textContent='О чём поговорим?';
        options.append(element('small','','Выберите тему разговора. Ваш заказ продолжит готовиться.'));
        for(const topic of CAFE_TALK_TOPICS)options.append(button(topic.title,()=>{if(cafeSocial(topic.id))close();}));
        options.append(button('Назад к столику',()=>{cafeTopicsOpen=false;draw();}));
        panel.append(options);
        panel.scrollTop=y;
        return;
      }
      if(!sameTable)cafeTopicsOpen=false;
      if(sameTable&&cafeSocial){
        options.append(button('Поболтать за столиком ›',()=>{cafeTopicsOpen=true;draw();}));
        const other=place.world.cafe[partner];
        if(order?.table===station.id&&other?.table===station.id&&order.readyAt<=now&&other.readyAt<=now)options.append(button('Поесть вместе',()=>{if(cafeSocial('cafeMeal'))close();}));
      }
      if(seated&&!order&&!cafeChoice&&!cafeDraft.length)options.append(element('small','','Официант: Добро пожаловать! Выбирайте блюда и напитки, я принесу заказ к вашему столику.'));
      if(!seated)options.append(button('Сесть за столик',()=>send({type:'cafe_seat',station:station.id})));
      else if(order?.pickedUp)options.append(local(cafeDrinkAction(order.item),'dine'));
      else if(order?.table===station.id){
        const meal=CAFE_MENU[order.item];
        const remaining=Math.max(0,order.readyAt-now);
        options.append(element('strong','',meal.name));
        if(order.courses?.length)options.append(element('small','','Далее уже оплачено: '+order.courses.map(id=>CAFE_MENU[id].name).join(' → ')));
        if(remaining){
          const progress=element('progress','cafe-order-progress');
          progress.max=Math.max(1,order.readyAt-(order.orderedAt??(order.readyAt-meal.minutes))); progress.value=Math.max(0,progress.max-remaining);
          progress.setAttribute('aria-label','Приготовление заказа');
          options.append(element('small','','Готовится · '+remaining+' игровых мин.'),progress);
        }else options.append(local(cafeDrinkAction(order.item),'dine'));
      }else if(order)options.append(element('small','','Сначала закончи предыдущий заказ за своим столиком.'));
      else if(cafeChoice){
        const meal=CAFE_MENU[cafeChoice];
        options.append(element('strong','',meal.name+' · '+formatRub(meal.price)),
          element('small','','Сытость +'+meal.hunger+' · Энергия +'+meal.energy+' · Настроение +'+meal.mood+' · Комфорт +'+meal.comfort+' · '+meal.minutes+' мин.'),
          button('Добавить в заказ',()=>{if(cafeChoice&&!cafeDraft.includes(cafeChoice)&&cafeDraft.length<CAFE_MAX_COURSES)cafeDraft.push(cafeChoice);cafeChoice=null;draw();},pending!==null||cafeDraft.includes(cafeChoice)||cafeDraft.length>=CAFE_MAX_COURSES||place.money<cafeDraft.reduce((n,id)=>n+CAFE_MENU[id].price,0)+meal.price),
          button('Назад к меню',()=>{cafeChoice=null;draw();}));
        if(!cafeDraft.length)options.append(button('Подтвердить заказ',()=>{const item=cafeChoice!;cafeChoice=null;transaction({type:'cafe_order',item,table:station.id,sequence:place.world.sequence[role]});},pending!==null||place.money<meal.price));
      }else{
        if(cafeDraft.length){
          const summary=element('div','cafe-order-draft');const total=cafeDraft.reduce((n,id)=>n+CAFE_MENU[id].price,0);
          summary.append(element('strong','','Ваш заказ · '+cafeDraft.length+'/'+CAFE_MAX_COURSES),element('small','','Подача по очереди, в выбранном порядке.'));
          for(const [i,id] of cafeDraft.entries())summary.append(button((i+1)+'. '+CAFE_MENU[id].name+' · '+formatRub(CAFE_MENU[id].price)+' · убрать',()=>{cafeDraft=cafeDraft.filter(x=>x!==id);draw();},pending!==null));
          summary.append(button('Подтвердить заказ · '+formatRub(total),()=>{const [item,...courses]=cafeDraft;if(item)transaction({type:'cafe_order',item,courses,table:station.id,sequence:place.world.sequence[role]});},pending!==null||place.money<total));options.append(summary);
        }
        const groups=element('nav','cafe-menu-tabs');for(const [id,label] of [['all','Всё меню'],['starters','Закуски'],['meals','Основное'],['drinks','Кофе и напитки'],['wine','Вино'],['snacks','Выпечка'],['desserts','Десерты']] as const){const b=button(label,()=>{cafeMenuGroup=id;draw();});b.dataset.cafeMenu=id;b.setAttribute('aria-pressed',String(cafeMenuGroup===id));groups.append(b);}options.append(groups);
        for(const [id,meal] of Object.entries(CAFE_MENU).filter(([,meal])=>cafeMenuGroup==='all'||meal.group===cafeMenuGroup).sort(([a],[b])=>favoritePriority(place,role,'cafe',a,b))){
          const choice=button(meal.name+' · '+formatRub(meal.price)+tasteLabel(place,role,'cafe',id),()=>{cafeChoice=id as CafeItem;draw();},pending!==null||cafeDraft.includes(id as CafeItem)||cafeDraft.length>=CAFE_MAX_COURSES||place.money<meal.price);if(place.money<meal.price)choice.append(element('small','','Не хватает '+formatRub(meal.price-place.money)));
          options.append(favorite?tastePair(choice,tasteButton(place,role,'cafe',id,favorite)):choice);
        }
      }
    } else if (kind === 'rest') options.append(local('Сесть на скамью', 'rest'));
    else if(kind==='swing'||kind==='picnic'){
      const partner=role==='vlad'?'alina':'vlad';const together=place.world.places[partner]==='park'&&!!cafeSocial;
      if(kind==='swing')options.append(local('Покачаться на качелях','swing'));
      else{const food=picnicPortions(place,role)[0];options.append(element('small','',food?'Из корзины: '+picnicName(food)+tasteLabel(place,role,food.kind,food.item):'В твоём отделении корзины нет еды'));if(food)options.append(local('🍽️ Поесть на пикнике · 1,5 мин','picnic'));}
      if(together&&cafeSocial){
        if(cafeTopicsOpen){const topics=kind==='picnic'&&[role,partner].every(r=>picnicPortions(place,r as typeof role).length)?PICNIC_TALK_TOPICS:PARK_TALK_TOPICS;for(const topic of topics.filter(t=>contextAvailable(t,place,role)))options.append(button(topic.title,()=>{if(cafeSocial(topic.id))close();}));options.append(button('Назад',()=>{cafeTopicsOpen=false;draw();}));}
        else{options.append(button(kind==='swing'?'Покачаться вдвоём':'Устроить пикник вдвоём',()=>{if(cafeSocial(kind==='swing'?'parkSwing':'picnic'))close();}));options.append(button('Поговорить ›',()=>{cafeTopicsOpen=true;draw();}));}
      }
    }
    else if(kind==='badminton'){
      if(cafeSocial&&place.world.places[role==='vlad'?'alina':'vlad']==='park')options.append(button('🏸 Играть вдвоём',()=>{if(cafeSocial('parkBadminton'))close();}));else options.append(element('small','','Пригласи второго игрока в парк.'));
    }else if(kind==='campfire'){
      const kit=place.world.campKit?.[role];const lit=(place.world.campLitUntil??0)>now;
      options.append(element('small','',lit?'Костёр горит':'Костёр погашен'));
      if(!lit)options.append(button('Разжечь костёр',()=>{if(send({type:'local_activity',station:station.id,action:'campIgnite'}))close();},!kit?.fuel));
      for(const [id,meal] of Object.entries(CAMP_RECIPES))options.append(button(meal.name+' · 2 порции',()=>{if(send({type:'local_activity',station:station.id,action:id as CampRecipe}))close();},!lit||!kit?.recipes[id as CampRecipe]));
      options.append(element('small','','Возьми уголь, розжиг и продукты в корзину дома. Готовые блюда попадут в корзину.'));
    }
    else if (kind === 'exercise') options.append(local('Сделать лёгкую зарядку', 'exercise'));
    else if (kind === 'dog') {
      const walker = place.world.dogWalker;
      options.append(button(walker === role ? 'Отпустить Верделла домой' : 'Взять Верделла на прогулку',
        () => send({ type: 'dog_leash' }), !!walker && walker !== role));
      if (walker&&place.world.places[walker]==='park')options.append(local('Поиграть с Верделлом','dog'),local('Бросить палочку','dogFetch'),local('Играть в догонялки','dogChase'),local('Поваляться на траве','dogRoll'));if(walker&&(place.world.parkDog?.toilets??0)<2)options.append(local('Дать справить нужду','dogToilet'));
      if(walker&&place.world.places[walker]==='park'){const stats=place.world.parkDog?.agility;options.append(element('strong','','🐾 Полоса препятствий'),element('small','',stats?'Самостоятельно: '+stats.independent+' из '+stats.attempts+' · '+(stats.last?DOG_AGILITY[stats.last.action].name+' — '+(stats.last.independent?'сам':'с подсказкой'):''):'Тренируй знакомые команды на четырёх препятствиях.'));for(const action of AGILITY_ACTIONS){const d=DOG_AGILITY[action];options.append(button(d.name+' · «'+d.cue+'»',()=>{if(send({type:'local_activity',station:station.id,action}))close();},!agilityReady(place.pets.verdell)),element('small','','Уверенность: '+agilityConfidence(place.pets.verdell,action)+'%'));}}
    }
    if(location==='petshop'&&['pet-food-display','pet-furniture-display'].includes(kind)){
      const quick=button('К кассе · '+petCartUnits()+' шт. · '+formatRub(petCartTotal()),()=>{if(send({type:'approach',place:'petshop',station:'pet-cash'}))close();},!!petPending);
      quick.classList.add('pet109-quick');options.prepend(quick);
    }
    if(location==='electronics'&&['electronics-display','speaker-display','vacuum-display','console-display'].includes(kind)){
      let card:HTMLDivElement|undefined;for(const child of [...options.children]){if(child.tagName==='STRONG'){card=element('div','impulse-product');options.insertBefore(card,child);}if(card)card.append(child);}
      if(electronicsCart||consoleCart||speakerCart||vacuumCart)options.prepend(button('К кассе',()=>{if(send({type:'approach',place:'electronics',station:'tech-cash'}))close();},!!impulsePending));
    }
    panel.append(options);
    panel.scrollTop = y;
    if(searchFocused){const field=panel.querySelector<HTMLInputElement>('input[type=search]');if(field){field.focus({preventScroll:true});if(field.classList.contains('wardrobe-112-search')&&searchSelection!==null)field.setSelectionRange(searchSelection,searchSelection);}}
  }

  function visit(station: Station) {
      if (station.action.kind === 'waypoint') { entrance=null; return; }
      // A stand is a real world interaction: the arrival itself takes the carrier.
      // Reopening an already held carrier (or an invalid swap) exposes return/help.
      if(location==='market'&&station.action.kind==='market-carrier'&&pending===null&&
         carrier!==station.action.carrier&&list().reduce((n,l)=>n+l.quantity,0)<=marketCarrierCapacity(station.action.carrier)){
        requestCarrier(station,station.action.carrier);
        return;
      }
      if (station.action.kind === 'door') {
        const dog=entrance?.station===station.id&&entrance.dog&&station.action.destination==='district';
        travel(station.action.destination, station.id,dog);
        return;
      }
      if(current?.id!==station.id&&(current?.action.kind==='fitting'||current?.action.kind==='wardrobe')){getWorld().fittingCamera(null);panel.classList.remove('clothes-fitting-panel');document.querySelector('#app')?.classList.remove('fitting-open');}
      if(current?.id!==station.id){marketSearch='';marketFilter='all';}
      if(current?.id!==station.id&&location==='electronics'){impulseDemo=undefined;getWorld().previewImpulse(undefined);}
      current = station;
      gardenUI.changeStation(station);
      cafeChoice=null;
      cafeTopicsOpen=false;cafeMenuGroup='all';cafeDraft=[];openSections.clear();
      carPage='destinations';carFilter='all';
      if(station.action.kind==='car'&&carIntent?.station===station.id&&carIntent.role===role&&state&&carDestinations(state,role,station.id==='alina-car').includes(carIntent.destination))carPage=carIntent.destination;
      carIntent=null;
      ingredient = null;
      storagePage=station.action.kind==='cupboard'?'ingredients':'ready';
      panel.hidden = false;
      panel.dataset.station = station.id;
      if(station.action.kind==='fitting'||station.action.kind==='wardrobe'){
        panel.classList.add('clothes-fitting-panel');
        fittingAngle=0;
        document.querySelector('#app')?.classList.add('fitting-open');
        if(station.action.kind==='fitting'){
          fittingGroup='all';fittingIndex=0;fittingSearch='';
          fittingLook=PREVIEW_LOOKS[role].find(([id])=>id!=='signature')?.[0]??null;
          if(fittingLook)getWorld().fittingCamera(role,0,fittingLook);
        }else{
          wardrobeTab='looks';wardrobeGroup='all';wardrobeSearch='';wardrobeSaveName='Мой образ';
          fittingLook=null;getWorld().fittingCamera(role,0,undefined,state?contextualOutfitChoices(state,role):[]);
        }
      }
      if (station.action.kind === 'fridge' || station.action.kind === 'cupboard') getWorld().openStorage(station.id);
      draw();
      const topic=station.action.kind==='garden'?'garden':station.action.kind==='garden-shop'?'garden-shop':location==='education'?'education-center':undefined;
      if(topic)panel.dispatchEvent(new CustomEvent('soh-guide',{bubbles:true,detail:topic}));
    }
  return {
    openMap, closeMap, close, go,
    openRenovation(){close();closeMap();current={id:'renovation-home',name:'Ремонт · ДомСтрой',center:{x:0,z:0},approach:{x:0,z:0},width:0,depth:0,action:{kind:'renovation-home'}};panel.hidden=false;panel.dataset.station=current.id;draw();},
    cancelRoute() { entrance=null;carIntent=null; },
    visit,
    openFriendOrder(id:import('./shared/closeContacts125').CloseContactId,table:string){
      const station=stationById(location,table);if(!station||location!=='pub'&&location!=='coffeehouse')return;
      visit(station);
      if(location==='pub'){pubGuestChoice=id;pubChoice=undefined;}
      else{coffeeGuest=id;coffeeChoice=undefined;}
      draw();
    },
    refresh(next: GameState, nextRole: CharacterId) {
      if (location !== next.world.places[nextRole] || role !== nextRole) {
        const onward=role===nextRole&&next.world.places[nextRole]==='district'?entrance?.onward:undefined;
        entrance=null;carIntent=null;
        if(location==='garden-shop')gardenUI.reset();
        if(location==='clothing'){clothesCart.clear();clothesPending=undefined;}if(location==='electronics'){consoleCart=undefined;electronicsCart=undefined;vacuumCart=undefined;speakerCart=undefined;impulsePending=undefined;impulseReceipt=undefined;impulseDemo=undefined;}if(location==='petshop'){petCart.clear();petConfirm=undefined;petPending=undefined;petReceipt=undefined;}
        if (location === 'market') { cart.clear(); showCart();pending=null;pendingMarketStation=null;pendingMarketProduct=undefined;requestedCarrier=undefined;selectCarrier(null); }
        location = next.world.places[nextRole];
        role = nextRole;
        close(); closeMap();
        if(onward&&onward!==location)queueMicrotask(()=>go(onward));
      }
      if (pending !== null && next.world.sequence[role] > pending) {
        if (pendingMarketStation) { const paid=pendingMarketStation,product=pendingMarketProduct;pendingMarketStation=null;pendingMarketProduct=undefined;cart.clear();selectCarrier(null);if(location==='market'){getWorld().marketReceipt(paid,product);} }
        if(current?.action.kind==='dine')cafeDraft=[];
        if(current?.action.kind==='renovation-home'){renovationPreview=undefined;getWorld().previewRenovation();}
        pending = null;
      }
      if(location==='market'){
        const confirmed=next.world.marketCarriers?.[role]??null;
        const request=requestedCarrier;
        if(request&&confirmed===request.value){
          requestedCarrier=undefined;selectCarrier(confirmed);
          if(confirmed)getWorld().beginMarketCarrierPickup(request.station);
        }else if(!request&&confirmed!==carrier){
          selectCarrier(confirmed);
        }
      }
      if(impulsePending&&next.ledger.some(e=>e.id>impulsePending!.id&&e.actor===impulsePending!.role&&e.kind==='expense'&&e.category==='electronics'&&e.label===impulsePending!.label&&e.amount===impulsePending!.price)){impulseReceipt='Оплачено · '+impulsePending.label;impulsePending=undefined;getWorld().impulseReceipt();consoleCart=undefined;electronicsCart=undefined;vacuumCart=undefined;speakerCart=undefined;}
      if(petPending&&next.ledger.some(e=>e.actor===petPending!.role&&e.kind==='expense'&&e.category==='pets'&&e.label==='Лапки · '+petPending!.units+' шт. · #'+petPending!.sequence&&e.amount===petPending!.total)){
        petReceipt='Оплачено · '+formatRub(petPending.total);petPending=undefined;petConfirm=undefined;petCart.clear();if(location==='petshop')getWorld().impulseReceipt();
      }
      const newCatch=location==='lake'&&next.world.lake?.[role]?.catch&&!state?.world.lake?.[role]?.catch;
      if(clothesPending&&next.world.wardrobe?.[role].owned.includes(clothesPending)){clothesCart.delete(clothesPending);clothesPending=undefined;}
      const wardrobeUnchanged=!!state&&current&&['wardrobe','clothes-rack','fitting','clothes-checkout'].includes(current.action.kind)&&JSON.stringify([state.world.wardrobe?.[role],state.money,contextualLook(state,role),contextualOutfitChoices(state,role)])===JSON.stringify([next.world.wardrobe?.[role],next.money,contextualLook(next,role),contextualOutfitChoices(next,role)]);
      const incomingPair=next.pub?.pairTalk;const newPair=location==='pub'&&incomingPair&&incomingPair.from!==role&&pairPending(next,incomingPair)&&incomingPair.id!==state?.pub?.pairTalk?.id;
      const coffeePair=next.coffeehouse?.pairTalk,newCoffeePair=location==='coffeehouse'&&coffeePair&&coffeePair.from!==role&&coffeehousePairPending(next,coffeePair)&&coffeePair.id!==state?.coffeehouse?.pairTalk?.id;
      state = next;
      if(newCoffeePair&&!panel.hidden&&current?.id===coffeePair.table){draw();panel.querySelector('[data-location-section=coffeehouse-pair-talk]')?.scrollIntoView({block:'nearest'});return;}
      if(newPair&&!panel.hidden&&current?.id===incomingPair.table){draw();panel.querySelector('[data-location-section=pub-pair-talk]')?.scrollIntoView({block:'nearest'});return;}
      if(!map.hidden&&mapKey!==mapStateKey())drawMap();
      if(newCatch){current=STATIONS.lake.find(s=>s.action.kind==='lake'&&s.action.facility==='fish'&&Math.hypot(s.approach.x-next.characters[role].x,s.approach.z-next.characters[role].z)<1)??STATIONS.lake.find(s=>s.id==='lake-fish-1')!;panel.hidden=false;panel.dataset.station=current.id;}
      if(current?.action.kind==='dev-studio'){const key=JSON.stringify([next.flagship.vlad.project,next.flagship.vlad.studio,next.education.characters.vlad.xp,next.activeShifts.vlad,next.careers.residents.vlad.shift,next.money,current.id,role]);if(key===devStudioKey)return;devStudioKey=key;}
      if(current?.action.kind==='salon'){if(current.id==='salon-reception'&&next.salon?.owned&&pending===null&&document.activeElement instanceof HTMLInputElement&&(document.activeElement.dataset.salonStudioName!==undefined||document.activeElement.dataset.salonProgramInput!==undefined))return;const key=JSON.stringify([next.salon,next.money,next.clock.day,Math.floor(clockMinutes(next.clock)/15),next.flagship.alina.clients,next.education.characters.alina.xp,next.world.sequence[role],current.id]);if(key===salonKey)return;salonKey=key;}
      if(current?.action.kind==='renovation-home'||current?.action.kind==='renovation-display'||current?.action.kind==='renovation-checkout'){const key=JSON.stringify([next.world.renovation,next.money,next.world.sequence[role],current.id,renovationPreview?.spot?[next.furnishing.placed,next.furnishing.soldFixtures]:null]);if(key===renovationKey)return;renovationKey=key;}
      if(wardrobeUnchanged)return;
      if(current?.action.kind==='shelf'||current?.action.kind==='checkout'||current?.action.kind==='market-carrier'){if(marketKey===marketStateKey(next))return;}
      if(location==='electronics'&&current&&impulseKey===impulseStateKey(next))return;
      if(location==='petshop'&&current&&petKey===petStateKey(next))return;
      if(current&&(current.action.kind==='clinic'||location==='work-clinic'&&next.world.vetVisit?.owner===role)&&healthMenuKey===medicalMenuKey(next))return;
      draw();
    },
    gardenPurchased() { gardenUI.purchased(); draw(); },
    reject() { requestedCarrier=undefined;clothesPending=undefined;petPending=undefined;petConfirm=undefined;impulsePending=undefined; gardenUI.reject(); entrance=null; pending = null; pendingMarketStation=null;pendingMarketProduct=undefined; draw(); },
    reset() { requestedCarrier=undefined;clothesPending=undefined;impulsePending=undefined;impulseReceipt=undefined;impulseDemo=undefined; entrance=null; consoleCart=undefined;petCart.clear();petConfirm=undefined;petPending=undefined;petReceipt=undefined; electronicsCart=undefined;vacuumCart=undefined;speakerCart=undefined; clothesCart.clear(); cart.clear(); pending = null; pendingMarketStation=null;pendingMarketProduct=undefined;selectCarrier(null); showCart(); close(); closeMap(); },
  };
}
