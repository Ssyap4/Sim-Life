import { DOG_WALK_PHASES, dogWalkDuration, dogWalkSegment } from './shared/districtDogWalk';
import {activeEncounterPrompt,encounterContent} from './shared/encounterInitiative138';
import {residentialVisitorSeat,residentialContact} from './shared/residentialHomes';
import {RESIDENTIAL_DRINKS,RESIDENTIAL_TV,residentialPrograms,residentialSeatAt,residentialTv,residentialMealMenu,residentialMealDenial,residentialBarbecueOptions,canStartResidentialBarbecue,residentialGathering,residentialHostChoices,residentialTalkReady,residentialOwnerStatus,residentialOwnerPose,activeResidentialPreparation,type ResidentialTvProgram} from './shared/residentialLife134';
import {residentialMealRecipe} from './shared/npcDomestic135';
import {socialNotices} from './shared/socialNotices130';
import {invitationText} from './shared/contactInvitations128';
import {seaCanControl,seaControlGate,type SeaControl,type SeaManeuver} from './shared/seaControls';
import {isSeaAction,SEA_PLACE,SEA_TERRACE_DRINKS,seaAction,seaKitchenRest,seaTerraceRestAction,SEA_KITCHEN_SEATED_SECONDS,seaWeather,type SeaAction} from './shared/seaBreeze';
import {GuideSeen,guideNotice,todayNotices,progressNotices,familyPurchaseNotices,partnerRideNotice,type GuideTopic} from './shared/firstSteps';
import {spaDryLook} from './shared/spa';
import {isSnowAction,snowActivity,snowWeather,SNOW_MENU,type SnowMenuItem,snowCues,type SnowAction} from './shared/snowValley';
import { GARDEN_RECEIPT } from './shared/garden';
import {iconMarkup,needIcons,prependIcon} from './uiIcons';
import {isGrillRecipe} from './shared/food';
import {cigaretteCraving,CIGARETTES,HOME_ALCOHOL,isCigarette,homeAlcoholCount,type HomeConsumable} from './shared/homeConsumables';
import {GROCERIES} from './shared/food';
import './renovation.css';
import './garden.css';
import {diagnostics} from './core/diagnostics';
import {version as appVersion} from '../package.json';
import {isDogAgility,DOG_AGILITY} from './shared/dogAgility';
import {catManualToys,type CatPlayCommand} from './shared/petToys';
import {activeHomeWork,otherResident,manualWorkDrinkChoices} from './shared/workCoffee';
import {RECIPES,isHomeDrink,type RecipeId,type DrinkSeat} from './shared/food';
import {recipeAvailability} from './shared/recipeAvailability';
import {createNotifications} from './notificationsUI';
import type {NoticeInput} from './shared/notices';
import {isResortWaterAction,RESORT_DRINKS,RESORT_ACTIONS,resortRestBase,isResortAction,resortRestOrder,resortMealKey,type ResortDrink} from './shared/resort';
import {residentLook,lakeCampRest,LAKE_MEALS,lakeCampFor,type LakeMeal,type RestRefreshment} from './shared/lake';
import {CARE,careScore,careEffects,careRole,homeCare,bathCare,type CareId} from './shared/vanity';
import {HOME_BEAUTY,homeBeautyReady,isHomeBeautyContact,type HomeBeautyKind} from './shared/homeBeauty140';
import {isNotebookDesk} from './shared/furniture';
import { activeReward, rewardTime } from './shared/happiness';
import { CAT_BLOCKED, CAT_DESCENDING, catOccupiedPerch } from './shared/catOccupancy';
import {outfitChoices,contextualOutfitChoices} from './shared/previewWardrobe';
import {readStartupConfig} from './core/startup';
import { isFreeLeisureRest,LEISURE,leisureAction } from './shared/leisure';
import { createSocialOffer, showSocialMenu, showNearbyTalkMenu, showObjectSocialMenu, type ObjectSocialChoice } from './socialUI';
import { familyMoments } from './shared/familyMoments';
import { residentEmotion } from './shared/emotions';
import { AUTONOMY_LABELS, AUTONOMY_MODES, thoughtFor, type AutonomyMode } from './shared/autonomy';
import {  SOCIAL_BY_ID, activityItems,socialRestriction, otherPerson, type SocialGroup, type SocialIntent } from './shared/socialLife';
import { taskAccessError } from './shared/serviceAccess';
import { isSleepBed,bedCapacity } from './shared/bedSleep';
import { FURNITURE_ACTIONS, furnitureActionList, availableFurnitureActions, sofaFacesTv, isDesktopHost, readyDrinkSeatDenial,diningLocation, type FurnitureUseAction } from './shared/furnitureUse';
import { FURNITURE_BY_ID } from './shared/furniture';
import {pubSeated,pubPresentGuests,pubFriendTopics,pubExtendDenial} from './shared/pubService129';
import {coffeehouseSeated,coffeehousePresent} from './shared/coffeehouseService136';
import { PLACES, stationById, cafeSeatAt, type PlaceId } from './shared/locations';
import { formatRub } from './shared/economy';
import {deliveryWasAccepted} from './core/deliveryAck';
import { dishCount } from './shared/dirtyDishes';
import { TABLE_READY_CAPACITY,readyFoodTableUsage } from './shared/readyFood';
import { PAYMENT_REMINDER_PREFIX, SERVICES, upcomingPayments, type ServiceId } from './shared/services';
import {createTableUI} from './manualTableUI';
import {createPoolUI} from './manualPoolUI';
import {createHockeyUI} from './manualHockeyUI';
import {createBowlingUI} from './manualBowlingUI';
import { homeLifeMenu, movieInvite } from './homeLifeUI';
import { BOOKS, GENRES } from './shared/homeLife';
import { createPhone } from './phoneUI';
import { createThoughtUI } from './thoughtUI';
import { createComputerUI } from './computerUI';
import { createFurnishingUI } from './furnishingUI';
import './furnishing.css';
import { needChips, needFeedback } from './needsFeedback';
import type { NeedEffects } from './shared/homeLife';
import { skillRank, type StudyMaterial } from './shared/education';
import { createSkillsPanel } from './skillsHUD';
import './skillsHUD.css';
import { MATERIAL_BY_ID, studyQuestion, studyQuestions } from './shared/educationCatalog';
import type { EducationView } from './educationUI';
import { createCareerHUD } from './careerUI';
import { CAREERS } from './shared/careers';
import { WORK_EVENT_BY_ID } from './shared/careerCatalog';
import { HOME_LAPTOP } from './shared/locations';
import { createLocationUI } from './locationUI';
import { trustedDevice } from './core/trusted';
import './style.css';
import './mobile-polish.css';
import './queue-ui.css';
import './minimal-hud.css';
import './visual-polish-020.css';
import './mobile-controls-020.css';
import './mobile-ux-020.css';
import './district-minimal-021.css';
import './travel-113.css';
import './simourhome-059.css';
import { installMobileInput } from './mobileInput';
import { installMobileBack } from './mobileBack';
import { subtleHaptic, installTouchFeedback } from './mobileHaptics';
import './touch-feedback.css';
import { gameAudio } from './game/GameAudio';
import { bindCameraHeightButtons } from './cameraHeightUI';
import './camera-height.css';
import './glass-hud.css';
import './weekends.css';
import './family-life.css';
import './mobile-refinement-062.css';
import './phone-launcher.css';
import './contact-phone.css';
import {readyLifeStoryNews,newLifeStoryNews} from './shared/lifeStoryBook138';
import {unreadContacts,incomingContent} from './shared/contactInbox125';
import {contactProfile,type CloseContactId} from './shared/closeContacts125';
import {createContactPhone} from './contactPhoneUI';
import {COFFEEHOUSE_TOPICS} from './shared/coffeehouseTopics136';
import './mobile-ui-readability.css';
import './premium-entry-icons.css';
import './needs-117.css';
import type { World } from './game/World';
import { LiveConnection } from './core/network';
import { GameClockDisplay } from './core/gameClock';
import { showFoodChoices, type FoodCommand } from './foodMenu';
import { showCoffeeChoices } from './coffeeUI';
import { createMarketUI, showTakeoutChoices } from './marketUI';
import type { BasketLine } from './shared/market';
import { makeJobBoard } from './jobsUI';
import { HOME_OBJECT_DETAILS, storageUsage, FRIDGE_CAPACITY, CUPBOARD_CAPACITY } from './shared/storageSpace';
import {feedingStation,feederModel,feederReserve,dryRefills,storedFeeders} from './shared/petFeeders';
import { renderPetChoices } from './petMenu';
import { PETS, PET_IDS, PET_BOWL_CAPACITY, PET_FOOD_REFILLS_PER_PACK, petHungerLevel, type PetId } from './shared/pets';
import {weatherAt,WEATHER_INFO,weatherTemperature} from './shared/weather';
import {activeCarRide,rideProgress,type CarRide} from './shared/carRide';
import { clockAt, dayPhase, displayDate, gameMinutes, timeLabel, LOW_BLADDER, NEED_INFO, VITAL_NEEDS } from './shared/life';
import type { TimeStatus } from './shared/timeControl';
import {
  ACTIONS, itemNames, names,
  type ActionId, type CharacterId, type GameState, type ItemId, type QueuedTask,
} from './shared/protocol';

let state: GameState | null = null;
let selectedDesktopFurnitureId:number|null=null;
const installedDesktopId=():number|undefined=>{
  if(!state?.furnishing.soldFixtures?.includes('desk'))return undefined;
  const available=state.furnishing.placed.filter(item=>FURNITURE_BY_ID.get(item.sku)?.shape==='desk'&&!isNotebookDesk(item.sku));
  return available.find(item=>item.id===selectedDesktopFurnitureId)?.id??available[0]?.id;
};
let active: CharacterId | null = null;
let online: CharacterId[] = [];
const waitingTasks = new Map<CharacterId,QueuedTask[]>();
let timeStatus: TimeStatus = { multiplier: 1, shiftVotes: [], sleepers: {}, paused: false, pauseRequestedBy: null };
let taskPauseStart: number | null = null;
let taskPauseTotal = 0;
const taskNow = () => (taskPauseStart ?? performance.now()) - taskPauseTotal;
let selectedRole: CharacterId = 'vlad';
let localPreviewNoCodes=false;
let publicAdmissionRole:CharacterId|null=null;


const shownPayments = new Map<ServiceId, number>();
const displayClock = new GameClockDisplay();
let previousClockMinute = -1;
let previousClockSpeed: TimeStatus['multiplier'] | 0 = 1;
interface TaskView {
  taskId: number;
  arrivalGroup?:number;
  arrivalSent?:boolean;
  label: string;
  since: number | null;
  effects?: NeedEffects;
  durationMs: number;
  automatic?: boolean;
  material?: StudyMaterial;
  studyProgress?: { elapsed: number; total: number };
  question?: string;
  paired?: SocialIntent;
  spaStation?:string;
  salonStation?:string;
  lakeSwim?:boolean;
  resortWater?:boolean;
  fitnessSauna?:boolean;
  snowAction?:SnowAction;
  seaAction?:SeaAction;
  seaLeader?:CharacterId;seaControls?:SeaControl[];seaPendingUntil?:number;
  snowHits?:Set<number>;
  snowDrink?:SnowMenuItem;
  isCooking?:boolean;
  namedMedia?:boolean;
  agility?:import('./shared/dogAgility').DogAgilityAction;
  agilityFeedback?:Partial<Record<CharacterId,number>>;
  freeRest?:boolean;
  residentialRest?:boolean;
  resortDrinkMenu?:boolean;
  resortTable?:'resortRest'|'resortDining'|'resortCabana';
  lakeFireRest?:boolean;
  lakeFireStation?:string;
  drinkUntil?:number;
  drinkRequestUntil?:number;
  drinkChoice?:RestRefreshment;
  soloLounge?:boolean;
  pool?:boolean;
  answer?: { correct: boolean; message: string };
}
const tasks = new Map<CharacterId, TaskView>();
let world: World;

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing app element');
app.innerHTML = `
  <canvas id="game-canvas" aria-label="Дом SimOurHome: интерактивная 3D-сцена"></canvas>
  <div class="vignette"></div>
  <header class="top-ui">
    <div class="brand-row">
      <div class="brand">
        <div class="brand-icon" aria-hidden="true">⌂</div>
        <div><span class="brand-kicker">СИМУЛЯТОР ЖИЗНИ</span><h1>SimOurHome</h1></div>
      </div>
      <div class="version">ДОМ · РАЙОН</div>
    </div>
    <div class="money-panel" role="group" aria-label="Семейный бюджет"><span>Семейный бюджет</span><strong id="money">— ₽</strong></div>
    <div class="life-strip">
      <span id="life-clock"><span data-game-time><span class="clock-full">☀️ 1 марта · 08:00</span><span class="clock-compact">01.03 · 08:00</span></span><small data-game-season>Весна · год 1</small></span>
      <button id="needs-toggle" type="button" aria-label="Потребности" aria-expanded="false" aria-controls="needs-panel"><span class="need-glyph" aria-hidden="true"><i></i><i></i><i></i></span><span class="hud-label"> Потребности</span></button>
      <button id="map-btn" type="button" disabled>${iconMarkup("map")}<span class="hud-label"> Карта</span></button>
      <button id="pets-btn" class="pets-hud-btn" type="button" disabled aria-label="Питомцы Верделл и Симба" title="Питомцы">${iconMarkup("paw")}<small class="pet-alert" hidden></small></button>
    </div>
    <div class="characters" id="characters">
      <button class="person" data-id="vlad" type="button" aria-pressed="false">
        <span class="avatar avatar-vlad">В</span>
        <span class="person-info"><strong>Влад <small id="online-vlad">○</small></strong><span>Разработка</span><span class="meters"><i class="hunger" id="vlad-hunger"></i><i class="energy" id="vlad-energy"></i></span></span>
      </button>
      <button class="person" data-id="alina" type="button" aria-pressed="false">
        <span class="avatar avatar-alina">А</span>
        <span class="person-info"><strong>Алина <small id="online-alina">○</small></strong><span>Реконструкция волос</span><span class="meters"><i class="hunger" id="alina-hunger"></i><i class="energy" id="alina-energy"></i></span></span>
      </button>
    </div>
    <div class="status-line" id="status" role="status">Подключение к общему дому…</div>
    <div class="showcase-ui">
      <button id="showcase-return" class="showcase-toggle" type="button" hidden>← Весь дом</button>
      <button id="showcase-toggle" class="showcase-toggle" type="button" aria-controls="showcase-choices" aria-expanded="false" aria-label="Рассмотреть героев"><svg class="ui-outline-icon" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.4"/><path d="m15.1 15.1 4.6 4.6"/></svg><span class="hud-label" id="showcase-label"> Рассмотреть героев</span></button>
      <div id="showcase-choices" class="showcase-choices" hidden>
        <button type="button" data-showcase="vlad">👨 Влад</button>
        <button type="button" data-showcase="alina">👩 Алина</button>
        <button type="button" data-showcase="verdell">🐕 Верделл</button>
        <button type="button" data-showcase="simba">🐈 Симба</button>
        <button type="button" data-showcase="home">🏡 Весь дом</button>
      </div>
    </div>
  </header>
  <div class="camera-dock"><button id="venue-table-btn" class="camera-reset" type="button" aria-label="Открыть свой столик" title="Открыть свой столик" hidden>☕</button><button id="camera-reset" class="camera-reset" type="button" aria-label="Сбросить камеру к общему виду" title="Вернуть общий вид">⌂</button><button id="camera-follow" class="camera-reset camera-follow" type="button" aria-label="Следовать за персонажем" aria-pressed="false" title="Следовать за персонажем">◎</button><button id="rental-roof" class="camera-reset camera-follow" type="button" aria-label="Скрыть крышу вручную" aria-pressed="false" title="Скрыть крышу вручную" hidden><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-7 9 7M6 13v6h12v-6M3 21 21 3"/></svg></button></div>
  <div class="camera-dock camera-height-dock" role="group" aria-label="Высота камеры"><button id="camera-height-up" class="camera-reset" type="button" aria-label="Поднять камеру" title="Поднять камеру"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button><button id="camera-height-down" class="camera-reset" type="button" aria-label="Опустить камеру" title="Опустить камеру"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg></button></div>
  <section id="pause-sheet" class="pause-sheet" aria-live="polite" hidden><div class="pause-card"><span class="pause-emblem">⏸</span><strong id="pause-title">Пауза</strong><p id="pause-description"></p><div id="pause-actions"></div></div></section>
  <section id="skills-overlay" class="skills-overlay" aria-label="Навыки персонажа" hidden></section>
  <section id="needs-panel" class="needs-panel" aria-label="Потребности семьи" hidden>
    <div class="needs-header"><strong>Состояние и потребности</strong><button id="needs-close" type="button" aria-label="Закрыть потребности">×</button></div>
    <nav id="needs-residents" aria-label="Чьи потребности">
      <button type="button" data-needs-role="vlad" aria-pressed="true">Влад</button>
      <button type="button" data-needs-role="alina" aria-pressed="false">Алина</button>
    </nav>
    <div id="needs-content"></div>
  </section>
  <aside id="thought-dock" class="thought-dock" aria-label="Мысли и желания персонажей" hidden></aside>
  <div id="map-panel" class="world-map" role="dialog" aria-label="Карта района" hidden></div>
  <div id="world-transition" aria-hidden="true"></div>
  <section id="car-ride" aria-label="Поездка на автомобиле" hidden><div class="ride-top"><small>SimOurHome · В ДОРОГЕ</small><strong id="ride-destination"></strong></div><div class="ride-bottom"><span id="ride-route"></span><div class="ride-track" role="progressbar" aria-label="Поездка"><i id="ride-progress"></i></div><small>Загружаем локацию…</small></div></section>
  <div id="message" class="notice-stack" aria-live="polite"></div>
  <section id="notice-history" hidden aria-label="Журнал событий"><div class="notice-history-panel"><header class="notice-history-head"><strong>События дома</strong><button type="button" data-notice-close aria-label="Закрыть журнал">×</button></header><div class="notice-history-list"></div></div></section>
  <section id="social-invite" class="social-invite" hidden aria-label="Совместное приглашение" aria-live="polite"></section>
  <section id="cat-play-controls" class="cat-play-controls" hidden aria-label="Игра с Симбой"></section>
  <section id="manual-table" class="manual-bowling manual-table" hidden></section>
  <section id="manual-pool" class="manual-bowling manual-pool" hidden aria-live="off"></section>
  <section id="manual-hockey" class="manual-bowling manual-hockey" hidden aria-live="off"></section>
  <section id="manual-bowling" class="manual-bowling" hidden aria-live="polite"></section>
  <section id="movie-invite" class="movie-invite" hidden aria-live="polite"></section>
  <section id="phone-overlay" class="phone-overlay" hidden></section>
  <section id="computer-overlay" class="computer-overlay" hidden></section>
  <section id="furnishing-overlay" class="furnish-overlay" hidden></section>
  <section id="furnishing-placement" class="furnish-placement" hidden></section>
  <section id="market-overlay" class="market-overlay" hidden aria-label="Магазин и семейная экономика"></section>
  <section id="jobs-overlay" class="jobs-overlay" hidden aria-label="Биржа подработок"></section>
  <footer class="bottom-ui">
    <div id="actions" class="actions" hidden></div>
    <div id="location-panel" class="actions location-panel" hidden></div>
    <div id="need-gain" class="need-gain" aria-live="polite"></div>
    <div id="task-panel" class="task-panel" hidden aria-live="polite"></div>
    <div id="time-panel" class="task-panel time-panel" hidden aria-live="polite"></div>
    <section id="career-hud" class="career-hud" aria-label="Рабочая смена" hidden></section>
    <div class="bottom-bar">
      <div id="stock-line" class="stock-line">🍳 Общие запасы и еда загружаются…</div>
      <div class="home-buttons">
        <button id="phone-btn" class="market-btn" type="button" disabled>${iconMarkup("phone")} Телефон</button>
        <button id="skills-btn" class="market-btn" type="button" disabled>${iconMarkup("chart")} Навыки <small>🍲 0 ур.</small></button>
        <button id="notice-bell" type="button" class="hud-icon-button" aria-label="Уведомления" aria-expanded="false" aria-controls="notice-history">${iconMarkup("bell")}<small hidden>0</small></button>
        <button id="pause-btn" type="button" aria-label="Поставить игру на паузу" disabled>${iconMarkup("pause","pause-symbol")}${iconMarkup("play","play-symbol")}</button>
      </div>
      <div class="tip">
        <span class="tip-icon">✦</span>
        <span>Тап по предмету · Щипок для масштаба</span>
      </div>
      <div class="footer-row"><span>Наш семейный дом</span><span id="online-note">Ожидание сервера</span></div>
    </div>
  </footer>
  <section id="auth" class="auth-screen home-title-screen" aria-labelledby="auth-title">
    <div class="title-scenery" aria-hidden="true"><span class="title-scenery-label">ВАША ОБЩАЯ ИСТОРИЯ</span><span class="title-scenery-caption">Каждый день — маленькая новая глава.</span></div>
    <form id="auth-form" class="auth-card title-menu">
      <header class="title-brand">
        <img class="title-logo" src="/entry-logo.svg" alt="" aria-hidden="true">
        <div class="title-edition">СЕМЕЙНЫЙ СИМУЛЯТОР ЖИЗНИ</div>
        <h2 id="auth-title"><span>Sim</span>OurHome</h2>
        <p class="title-tagline">Наш дом. Наша жизнь.</p>
      </header>
      <div class="title-rule"><span>ВЕРНУТЬСЯ В СВОЙ МИР</span></div>
      <div class="title-family">Влад, Алина, Верделл и Симба</div>
      <div class="role-choices" role="group" aria-label="Выбор персонажа">
        <button data-role="vlad" class="role-option selected" type="button" aria-pressed="true"><span class="title-resident-mark" aria-hidden="true">В</span><span class="title-resident-text"><b>Влад</b><span>Разработчик</span></span><i class="title-check" aria-hidden="true"></i></button>
        <button data-role="alina" class="role-option" type="button" aria-pressed="false"><span class="title-resident-mark" aria-hidden="true">А</span><span class="title-resident-text"><b>Алина</b><span>Реконструкция волос</span></span><i class="title-check" aria-hidden="true"></i></button>
      </div>
      <label for="access-code">Личный код персонажа</label>
      <input id="access-code" name="access-code" type="password" minlength="12" maxlength="48" placeholder="Код персонажа" autocomplete="off" required />
      <label class="remember-device"><input type="checkbox" id="remember-device"> Запомнить вход на этом устройстве</label>
      <button class="enter-button" type="submit" disabled>Продолжить за Влада</button>
      <p class="auth-status" id="auth-status" role="status" aria-live="polite">Готовим ваш мир…</p>
      <details class="title-settings"><summary>Настройки музыки</summary><label class="title-volume"><span>Громкость</span><input id="title-volume" type="range" min="0" max="100" step="5" aria-label="Громкость музыки"><output id="title-volume-value"></output></label></details>
      <footer class="title-footer"><span>Один дом · две жизни</span><span data-app-version>${appVersion}</span></footer>
    </form>
  </section>
  <div class="rotate-notice">Для SimOurHome поверни телефон вертикально ↻</div>
`;

installMobileInput(app);
installTouchFeedback(app);
gameAudio.install(app);
const titleVolume=document.querySelector<HTMLInputElement>('#title-volume')!;
const titleVolumeValue=document.querySelector<HTMLOutputElement>('#title-volume-value')!;
const syncTitleVolume=()=>{titleVolume.value=String(Math.round(gameAudio.volume*100));titleVolumeValue.value=titleVolume.value+'%';};
syncTitleVolume();gameAudio.subscribe(syncTitleVolume);
titleVolume.addEventListener('input',()=>gameAudio.setVolume(Number(titleVolume.value)/100));

const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas')!;
const actionsEl = document.querySelector<HTMLDivElement>('#actions')!;
const taskPanelEl = document.querySelector<HTMLDivElement>('#task-panel')!;
const timePanelEl = document.querySelector<HTMLDivElement>('#time-panel')!;
const statusEl = document.querySelector<HTMLDivElement>('#status')!;
const messageEl = document.querySelector<HTMLDivElement>('#message')!;
const notifications=createNotifications(messageEl,document.querySelector<HTMLElement>('#notice-history')!,document.querySelector<HTMLButtonElement>('#notice-bell')!,(target,contact)=>{
  actionsEl.hidden=true;locationUI.close();computer.close();phone.close();skillsPanel.close();furnishing.close();toggleNeeds(false);
  if(target==='needs')toggleNeeds(true);else if(target==='pets')openPetActions();else if(target==='skills')skillsPanel.open();else if(target==='map')locationUI.openMap();else if(target==='contacts'&&contact)phone.openContact(contact);else phone.open(target);
  syncNoticeQuiet();
});
const noticeQuietOverlays = ['#phone-overlay', '#computer-overlay', '#needs-panel', '#skills-overlay', '#map-panel', '#location-panel', '#actions']
  .map(selector => document.querySelector<HTMLElement>(selector)!);
const syncNoticeQuiet = () => notifications.setQuiet(
  app.classList.contains('inspecting') || app.classList.contains('activity-focused') ||
  noticeQuietOverlays.some(overlay => !overlay.hidden));
const noticeLayoutObserver=new MutationObserver(syncNoticeQuiet);
noticeLayoutObserver.observe(app,{attributes:true,attributeFilter:['class']});
for(const overlay of noticeQuietOverlays)noticeLayoutObserver.observe(overlay,{attributes:true,attributeFilter:['hidden']});
syncNoticeQuiet();
const authEl = document.querySelector<HTMLElement>('#auth')!;
const authStatusEl = document.querySelector<HTMLElement>('#auth-status')!;
const accessInput = document.querySelector<HTMLInputElement>('#access-code')!;
const phoneBtn = document.querySelector<HTMLButtonElement>('#phone-btn')!;
const skillsBtn = document.querySelector<HTMLButtonElement>('#skills-btn')!;
const mapBtn = document.querySelector<HTMLButtonElement>('#map-btn')!;
const mapPanel = document.querySelector<HTMLElement>('#map-panel')!;
const locationPanel = document.querySelector<HTMLElement>('#location-panel')!;
const transition = document.querySelector<HTMLElement>('#world-transition')!;
const rememberDevice = document.querySelector<HTMLInputElement>('#remember-device')!;
const petsBtn = document.querySelector<HTMLButtonElement>('#pets-btn')!;
const jobsOverlay=document.querySelector<HTMLElement>('#jobs-overlay')!;
const clockEl = document.querySelector<HTMLElement>('#life-clock')!;
const clockTime = clockEl.querySelector<HTMLElement>('[data-game-time]')!;
const clockFull = clockTime.querySelector<HTMLElement>('.clock-full')!;
const clockCompact = clockTime.querySelector<HTMLElement>('.clock-compact')!;
const clockSeason = clockEl.querySelector<HTMLElement>('[data-game-season]')!;
const needsPanelEl = document.querySelector<HTMLElement>('#needs-panel')!;
const needsContentEl = document.querySelector<HTMLElement>('#needs-content')!;
const needsResidentsEl = document.querySelector<HTMLElement>('#needs-residents')!;
let needsRole:CharacterId='vlad';
const thoughtExpanded:Record<CharacterId,boolean>={vlad:false,alina:false};
let autonomyDetailsOpen=false;
needsResidentsEl.addEventListener('click',event=>{
  const role=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-needs-role]')?.dataset.needsRole;
  if(role!=='vlad'&&role!=='alina')return;
  needsRole=role;needsContentEl.scrollTop=0;renderNeeds(true);
});
const needsToggleEl = document.querySelector<HTMLButtonElement>('#needs-toggle')!;
const marketOverlay = document.querySelector<HTMLElement>('#market-overlay')!;
function toggleNeeds(open: boolean): void {
  if(open){thoughts.close();needsRole=active??selectedRole;needsContentEl.scrollTop=0;}
  needsPanelEl.hidden = !open;
  needsToggleEl.setAttribute('aria-expanded', String(open));
  if (open) renderNeeds(true);
}
needsToggleEl.addEventListener('click', () => toggleNeeds(Boolean(needsPanelEl.hidden)));
document.querySelector<HTMLButtonElement>('#needs-close')!.addEventListener('click', () => toggleNeeds(false));
const showcaseToggle = document.querySelector<HTMLButtonElement>('#showcase-toggle')!;
const showcaseChoices = document.querySelector<HTMLDivElement>('#showcase-choices')!;
const showcaseReturn = document.querySelector<HTMLButtonElement>('#showcase-return')!;
const topHud = document.querySelector<HTMLElement>('.top-ui')!;
const bottomHud = document.querySelector<HTMLElement>('.bottom-ui')!;
const bottomBar = document.querySelector<HTMLElement>('.bottom-bar')!;

function focusModel(id: CharacterId | PetId | null): void {
  document.querySelector('#app')?.classList.toggle('inspecting', Boolean(id));
  showcaseReturn.hidden = id === null;
  showcaseChoices.hidden = true;
  showcaseToggle.setAttribute('aria-expanded', 'false');
  showcaseChoices.querySelectorAll<HTMLButtonElement>('button').forEach((item) => {
    item.classList.toggle('selected', item.dataset.showcase === (id ?? 'home'));
  });
  const label = document.querySelector<HTMLElement>('#showcase-label')!;
  label.textContent = id === null ? ' Рассмотреть героев'
    : ' ' + (id === 'vlad' || id === 'alina' ? names[id] : PETS[id].name);
  world.showcase(id);
}

showcaseToggle.addEventListener('click', () => {
  showcaseChoices.hidden = !showcaseChoices.hidden;
  showcaseToggle.setAttribute('aria-expanded', String(!showcaseChoices.hidden));
});
showcaseReturn.addEventListener('click', () => focusModel(null));
document.querySelector<HTMLButtonElement>('#camera-reset')!.addEventListener('click',()=>{
  if(!world)return;
  if(!showcaseReturn.hidden)focusModel(null);
  world.resetCamera();
});
document.querySelector<HTMLButtonElement>('#camera-follow')!.addEventListener('click',()=>world?.toggleFollowPlayer());
document.querySelector<HTMLButtonElement>('#rental-roof')!.addEventListener('click',()=>world?.toggleRentalRoof());
bindCameraHeightButtons((direction,seconds)=>world?.adjustCameraHeight(direction,seconds));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !showcaseReturn.hidden) focusModel(null);
  if (event.key === 'Escape') {
    actionsEl.hidden = true;
    toggleNeeds(false);
    phone.close();
    computer.close();
    furnishing.close();
    locationUI.closeMap();
    if (world) locationUI.close();
  }
});
showcaseChoices.addEventListener('click', (event) => {
  const id = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-showcase]')?.dataset.showcase;
  if (id === 'home') focusModel(null);
  else if (id === 'vlad' || id === 'alina' || id === 'verdell' || id === 'simba') focusModel(id);
});

import {unreadMessages} from './shared/familyMessages';
import {unreadWorkMessages,workMailbox,workContent} from './shared/workMessages';
import {humanHealth,petHealth,healthStatus} from './shared/health';
const lastTaskNotice=new Map<CharacterId,{message:string;at:number}>();
function taskEcho(role:CharacterId,message:string){const last=lastTaskNotice.get(role);return !!last&&last.message===message&&performance.now()-last.at<2000;}
function notify(message:string,options:Omit<NoticeInput,'message'>={}):void{
  if(active)notifications.push({message,...options});
}
const guideSeen=new GuideSeen((()=>{try{return localStorage;}catch{return undefined;}})());
function firstGuide(topic:GuideTopic){
 if(!state||!active||!guideSeen.once(state,active,'topic:'+topic))return;
 notifications.push(guideNotice(topic,state,active));
}
function showToday(s:GameState){
 if(!active)return;
 for(const n of todayNotices(s))if(guideSeen.once(s,active,n.key!))notifications.push(n);
}
app.addEventListener('soh-guide',event=>firstGuide((event as CustomEvent<GuideTopic>).detail));
const criticalNeeds=new Set<string>();
function checkCriticalNeeds(household:GameState){
 if(!active)return;
 const character=household.characters[active];
 const needs=[['hunger','Сильный голод'],['energy','Сильная усталость'],['bladder','Срочно нужен туалет'],['hygiene','Очень низкая гигиена']] as const;
 for(const [key,label] of needs){
  const value=character[key];
  if(value>=35)criticalNeeds.delete(key);
  if(value<=15&&!criticalNeeds.has(key)){
   criticalNeeds.add(key);notify(label+' · '+Math.round(value)+'%',{title:'Критическая потребность',kind:'urgent',target:'needs',key:'need:'+key});
  }
 }
 for(const pet of PET_IDS){
  const key='pet:'+pet,value=household.pets[pet].satiety;
  if(value>=40)criticalNeeds.delete(key);
  if(value<=15&&!criticalNeeds.has(key)){
   criticalNeeds.add(key);notify(PETS[pet].name+' сильно проголодался'+(household.petBowls[pet]===0?' · миска пуста.':''),{title:'Питомцу нужна помощь',kind:'urgent',target:'pets',key});
  }
 }
}
function showUpcomingPayments(household: GameState): void {
  const fresh = upcomingPayments(household.billing, gameMinutes(household.clock))
    .filter(payment => payment.amount !== null && shownPayments.get(payment.id) !== payment.due);
  const first = fresh[0];
  if (!first) return;
  for (const { id, due } of fresh) shownPayments.set(id, due);
  for(const payment of fresh)if(payment.amount!==null)notify(SERVICES[payment.id].name+' · '+formatRub(payment.amount)+' · в течение игрового дня',{title:'Скоро платёж',kind:'warning',target:'finance',key:'due:'+payment.id+':'+payment.due});
}
const queueExpanded=new Map<CharacterId,boolean>();
const taskProgressNodes=new Map<CharacterId,{fill:HTMLElement;status:HTMLElement;cue:HTMLButtonElement|null;finish:HTMLButtonElement|null;drink:HTMLButtonElement|null}>();
const taskText=(node:HTMLElement,value:string)=>{if(node.textContent!==value)node.textContent=value;};
const taskWidth=(node:HTMLElement,value:string)=>{if(node.style.width!==value)node.style.width=value;};
function drawTaskPanel(): void {
  // Native details toggles are asynchronous; capture the actual DOM before rebuilding.
  for(const section of taskPanelEl.querySelectorAll<HTMLDetailsElement>('details[data-queue-role]')){
    const role=section.dataset.queueRole;
    if(role==='vlad'||role==='alina')queueExpanded.set(role,section.open);
  }
  taskPanelEl.replaceChildren();
  taskProgressNodes.clear();
  const walk=state?.world.districtDogWalk;
  taskPanelEl.hidden = !walk && tasks.size === 0 && ![...waitingTasks.values()].some(rows=>rows.length);
  if(walk){
    const box=document.createElement('div');
    box.className='running-task';
    box.dataset.districtDogTask='';
    box.dataset.peer=String(walk.owner!==active);
    const label=document.createElement('strong');
    label.textContent=names[walk.owner]+' · Прогулка с Верделлом';
    const top=document.createElement('div');
    top.className='running-task-top';
    const time=document.createElement('span');
    time.className='task-seconds';
    time.dataset.districtDogTime='';
    top.append(label,time);
    const phase=document.createElement('small');
    phase.dataset.districtDogPhase='';
    box.append(top,phase);
    const track=document.createElement('div');
    track.className='running-task-track';
    const fill=document.createElement('i');
    fill.dataset.districtDogProgress='';
    track.append(fill);
    box.append(track);
    if(walk.owner===active&&!walk.returning){
      const finish=document.createElement('button');
      finish.type='button';
      finish.className='queue-clear';
      finish.dataset.districtDogReturn='';
      finish.textContent='Вернуться домой раньше';
      finish.onclick=()=>{if(net.world({type:'district_dog_return',id:walk.id}))finish.disabled=true;};
      box.append(finish);
    }
    taskPanelEl.append(box);
  }
  for (const [role, task] of [...tasks].sort(([a],[b])=>Number(b===active)-Number(a===active))) {
    const box = document.createElement('div');
    box.className = 'running-task';
    box.dataset.role = role;
    box.dataset.peer=String(role!==active);
    if(task.residentialRest)box.dataset.residential='true';
    const top = document.createElement('div');
    top.className = 'running-task-top';
    const title = document.createElement('strong');
    title.textContent = names[role] + ' · ' + task.label+(task.automatic?' · авто':'');
    const secs = document.createElement('span');
    secs.className = 'task-seconds';
    top.append(title, secs);
    const track = document.createElement('div');
    track.className = 'running-task-track';
    const fill = document.createElement('i');
    track.appendChild(fill);
    box.append(top, track);
    if(task.freeRest)track.setAttribute('aria-label','Начисление бонусов отдыха');
    if (role===active&&task.effects) {const chips=needChips(task.effects,false);if(task.freeRest)chips.setAttribute('aria-label','Максимальный бонус за отдых');box.append(chips);}
    const question = task.question ? studyQuestion(task.question) : undefined;
    if ((question || task.answer) && role === active && task.since !== null) {
      const form = document.createElement('div');
      form.className = 'study-question';
      const title = document.createElement('strong');
      title.textContent = question ? question.prompt : 'Задание';
      if(task.material){const description=document.createElement('small');description.textContent='Тема: '+task.material.title+' · '+task.material.description;form.append(description);}
      if(task.material&&state&&active){const profile=state.education.characters[active],questions=studyQuestions(task.material,profile.enrollments[task.material.id]?.attended??profile.studied[task.material.id]?.completions??0);const idx=task.question?questions.indexOf(task.question):-1;const counter=document.createElement('small');counter.textContent=idx>=0?'Вопрос '+(idx+1)+' из '+questions.length:'Все вопросы пройдены · завершите занятие';form.append(counter);}
      form.append(title);
      if(task.answer){const status=document.createElement('small');status.setAttribute('role','status');status.textContent=task.answer.message;form.append(status);}
      for (const [choice, label] of (question?.choices ?? []).entries()) {
        const option = document.createElement('button');
        option.type = 'button';
        option.className = 'education-button';
        option.textContent = label;
        option.dataset.answer = String(choice);
        option.addEventListener('click', () => net.education({ type: 'education_answer', taskId: task.taskId, choice }));
        form.append(option);
      }
      box.append(form);
    }
    if(task.agility&&active&&state?.world.places[active]==='park'){const cue=document.createElement('button');cue.type='button';cue.className='task-focus agility-cue';cue.dataset.agilityCue='';cue.textContent=role===active?'🐾 '+DOG_AGILITY[task.agility].cue:'🐾 Поддержать Верделла';cue.onclick=()=>{if(net.agilityCue(task.taskId))cue.disabled=true;};box.append(cue);}
    if (role === active) {
      if(task.seaAction&&task.since!==null&&['seaDive','seaDivePair','seaYacht','seaYachtSunset','seaSunset'].includes(task.seaAction)){
        const photo=document.createElement('button');photo.type='button';photo.className='task-focus';photo.dataset.seaPhoto='';
        photo.textContent='Фото';photo.onclick=startPhotoMode;box.append(photo);
      }
      if(task.seaAction==='seaVolley'&&task.since!==null){const score=document.createElement('strong');score.dataset.seaVolleyScore='';score.style.gridColumn='1 / -1';score.style.textAlign='center';score.textContent='Влад 0 : 0 Алина';box.append(score);}
      if(task.seaAction&&seaCanControl(task.seaAction,role,task.seaLeader??role)&&task.since!==null){
        const panel=document.createElement('div');panel.dataset.seaControls='';panel.style.gridColumn='1 / -1';
        const note=document.createElement('small');note.dataset.seaControlNote='';note.textContent='Автопилот · манёвры по желанию';panel.append(note);
        const row=document.createElement('div');row.style.display='flex';row.style.gap='5px';
        const moves:SeaManeuver[]=task.seaAction.startsWith('seaSurf')?['left','right']:['left','boost','right'];
        for(const move of moves){const button=document.createElement('button');button.type='button';button.className='task-focus';button.style.flex='1';button.dataset.seaMove=move;button.textContent=move==='left'?'← Влево':move==='right'?'Вправо →':'Ускорить';button.disabled=true;
          button.onclick=()=>{if(net.world({type:'sea_control',taskId:task.taskId,move})){task.seaPendingUntil=taskNow()+600;for(const b of row.querySelectorAll('button'))b.disabled=true;}};row.append(button);}
        panel.append(row);box.append(panel);
      }
      if(task.snowAction&&snowCues(task.snowAction).length){
        const cue=document.createElement('button');cue.type='button';cue.className='task-focus';cue.dataset.snowCue='';
        cue.disabled=true;cue.textContent='Манёвр · авто';
        cue.onclick=()=>{
          const gate=Number(cue.dataset.gate);
          if(net.world({type:'snow_input',taskId:task.taskId,gate})){
            (task.snowHits??=new Set()).add(gate);cue.disabled=true;
          }
        };
        box.append(cue);
      }
      if((task.snowAction||task.seaAction||task.residentialRest)&&task.since!==null||task.soloLounge&&task.since!==null&&world?.place==='home'||(task.paired||task.arrivalGroup!==undefined&&task.arrivalGroup>0)&&(world?.place==='home'||world?.place==='venue')||task.spaStation&&world?.place==='spa'||task.salonStation&&world?.place==='salon'){
        const focus=document.createElement('button');
        focus.type='button';focus.className='task-focus';focus.dataset.focusShared='';
        focus.textContent=task.residentialRest?'🎥 К компании':'🎥 К действию';
        focus.setAttribute('aria-label',task.salonStation?'Приблизить камеру к работе в студии':'Приблизить камеру к совместному занятию');
        focus.addEventListener('click',()=>{
          if(task.residentialRest){world?.focusResidentialCompany();return;}
          if(task.snowAction){world?.focusSnowActivity();return;}
          if(task.seaAction){world?.focusSeaActivity();return;}
          if(task.soloLounge){world?.focusSoloLounge();return;}
          if(task.salonStation){world?.focusSalonActivity(task.salonStation);return;}
          if(task.spaStation){world?.focusSpaActivity(task.spaStation);return;}
          if(!world?.focusSharedActivity())notify('Сначала подойдите к совместному занятию');
        });
        box.append(focus);
      }
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.className = 'task-cancel';
      cancel.textContent = task.namedMedia&&task.since!==null?'Ⅱ Отложить просмотр':'✕ Прервать';
      cancel.addEventListener('click', () => {
        if (net.cancelTask(task.taskId)) cancel.disabled = true;
      });
      if(!task.freeRest||task.since===null)box.append(cancel);
      if(task.freeRest){
        const finish=document.createElement('button');finish.type='button';finish.className='social-button';finish.dataset.socialFinish='';finish.textContent=task.pool||task.snowAction==='snowHotTub'?'Выйти из воды':'Встать';
        finish.addEventListener('click',()=>net.social({type:'social_finish',taskId:task.taskId}));box.append(finish);
      }
      if(task.freeRest&&task.snowAction==='snowHotTub'&&task.since!==null){
        const row=document.createElement('div');row.className='rest-drink-row';
        const select=document.createElement('select');select.setAttribute('aria-label','Горячий напиток к купели');
        for(const [id,d] of Object.entries(SNOW_MENU)){
          if('recipe' in d)continue;
          const option=document.createElement('option');option.value=id;option.textContent=d.name+' · '+formatRub(d.price);select.append(option);
        }
        select.value=task.snowDrink??'chocolate';
        select.onchange=()=>{task.snowDrink=select.value as SnowMenuItem;};
        const order=document.createElement('button');order.type='button';order.className='social-button';order.dataset.snowDrink='';
        order.textContent='Заказать';
        order.onclick=()=>{
          const awaiting=state?.world.snowValley?.orders[role];
          if(awaiting)net.world({type:'snow_rest_sip',taskId:task.taskId});
          else net.world({type:'snow_rest_order',taskId:task.taskId,item:select.value as SnowMenuItem});
        };
        row.append(select,order);box.append(row);
      }
      if(task.residentialRest&&task.since!==null&&state){
        const contact=residentialContact(state.world.places[role]);
        if(contact){const bbqOptions=residentialBarbecueOptions(state,role);if(bbqOptions.length){const row=document.createElement('div');row.className='rest-drink-row residential-bbq-row';const select=document.createElement('select');select.dataset.residentialBbqChoice='';select.setAttribute('aria-label','Блюдо на гриле');for(const recipe of bbqOptions){const opt=document.createElement('option');opt.value=recipe;opt.textContent=RECIPES[recipe].name;select.append(opt);}const button=document.createElement('button');button.type='button';button.className='social-button';button.dataset.residentialBbqStart='';button.textContent='Попросить приготовить';button.onclick=()=>net.social({type:'residential_bbq',taskId:task.taskId,recipe:select.value as RecipeId});row.append(select,button);box.append(row);}const talk=document.createElement('button');talk.type='button';talk.className='social-button';talk.dataset.residentialTalk='';talk.textContent='Поговорить';talk.setAttribute('aria-label','Поговорить с хозяином');talk.onclick=()=>openFriendActions(contact);box.append(talk);
          if(residentialSeatAt(state,role)?.action.includes('television')){const row=document.createElement('div');row.className='rest-drink-row residential-tv-row';const select=document.createElement('select');select.dataset.residentialTvChoice='';select.setAttribute('aria-label','Передача в гостях');for(const id of residentialPrograms(contact)){const option=document.createElement('option');option.value=id;option.textContent=RESIDENTIAL_TV[id];select.append(option);}const start=document.createElement('button');start.className='social-button';start.dataset.residentialTvStart='';start.textContent='Смотреть';start.onclick=()=>net.social({type:'residential_tv',taskId:task.taskId,program:select.value as ResidentialTvProgram});const stop=document.createElement('button');stop.className='social-button';stop.dataset.residentialTvStop='';stop.textContent='Выключить';stop.onclick=()=>net.social({type:'residential_tv',taskId:task.taskId,program:'off'});row.append(select,start,stop);box.append(row);}
        }
      }
      if(task.freeRest&&task.resortDrinkMenu&&task.since!==null){
        const row=document.createElement('div');row.className='rest-drink-row';
        const select=document.createElement('select');select.setAttribute('aria-label',task.residentialRest?'Угощение в гостях':task.lakeFireRest?'Еда и напитки у костра':'Напиток к месту отдыха');select.dataset.restDrinkChoice='';
        for(const [id,d] of Object.entries(task.residentialRest?{...RESIDENTIAL_DRINKS,...Object.fromEntries((state?residentialMealMenu(state,role):[]).map(m=>[m.item,{name:m.name,price:0}]))}:task.lakeFireRest?Object.fromEntries(Object.entries(LAKE_MEALS).map(([id,d])=>[id,{name:d.name+' · '+(state&&task.lakeFireStation?lakeCampFor(state,task.lakeFireStation)?.meals?.[id as LakeMeal]??0:0)+' порц.',price:0}])):seaTerraceRestAction(task.seaAction)?SEA_TERRACE_DRINKS:task.resortTable?{...RESORT_DRINKS,...Object.fromEntries(Object.entries(RESORT_ACTIONS).filter(([id,d])=>resortRestBase(id)===task.resortTable&&(d.meal||d.eat)).map(([id,d])=>[id,{name:d.name,price:0}]))}:RESORT_DRINKS)){const option=document.createElement('option');option.value=id;option.textContent=d.name+(task.residentialRest?' · угощение':task.lakeFireRest?'':' · '+formatRub(d.price));if(task.resortTable&&isResortAction(id)){const d=RESORT_ACTIONS[id];option.disabled=!state||!!d.meal&&!resortMealKey(state,role,d.meal)||!!d.eat&&!state.world.resort?.cooked?.[d.eat];}if(task.lakeFireRest)option.disabled=!(state&&task.lakeFireStation&&lakeCampFor(state,task.lakeFireStation)?.meals?.[id as LakeMeal]);select.append(option);}select.value=task.drinkChoice??(task.lakeFireRest?'coffee':'water');select.onchange=()=>{task.drinkChoice=select.value as RestRefreshment;};
        const order=document.createElement('button');order.type='button';order.className='social-button';order.dataset.restDrinkOrder='';order.textContent=task.residentialRest?'Угоститься':task.lakeFireRest?'Взять порцию':'Заказать';
        order.onclick=()=>{if(!select.value||select.selectedOptions[0]?.disabled)return;if(net.social({type:'resort_rest_drink',taskId:task.taskId,drink:select.value as RestRefreshment})){task.drinkRequestUntil=taskNow()+3000;order.disabled=true;updateTaskProgress();}};
        const finish=box.querySelector<HTMLButtonElement>('[data-social-finish]');
        row.append(select,order);if(finish)row.append(finish);box.append(row);
      }
      if(task.paired&&['eat','takeout','cafeMeal'].includes(task.paired.action)){
        const finish=document.createElement('button');
        finish.type='button';finish.className='social-button';finish.dataset.socialFinish='';
        finish.textContent='Закончить свою порцию';
        finish.addEventListener('click',()=>net.social({type:'social_finish',taskId:task.taskId}));
        box.append(finish);
      }
    }
    taskPanelEl.append(box);
    taskProgressNodes.set(role,{fill,status:secs,cue:box.querySelector<HTMLButtonElement>('[data-agility-cue]'),finish:box.querySelector<HTMLButtonElement>('[data-social-finish]'),drink:box.querySelector<HTMLButtonElement>('[data-rest-drink-order]')});
  }
  for(const [role, list] of [...waitingTasks].sort(([a],[b])=>Number(b===active)-Number(a===active))){
    if(!list.length)continue;
    const section=document.createElement('details');
    section.className='queued-task-list';section.dataset.queueRole=role;section.open=queueExpanded.get(role)??false;
    const caption=document.createElement('summary');
    const count=document.createElement('strong');count.textContent=names[role]+' · очередь '+list.length+'/3';
    const preview=document.createElement('span');preview.className='queue-preview';preview.textContent='Следующее: '+list[0].label;
    caption.append(count,preview);section.append(caption);
    for(const [index,task] of list.entries()){
      const row=document.createElement('div');
      row.className='queued-task-row';
      const label=document.createElement('span');
      label.textContent=(index+1+(tasks.has(role)||Boolean(timeStatus.sleepers[role])?1:0))+'. '+task.label;
      row.append(label);
      if(role===active){
        const remove=document.createElement('button');
        remove.type='button';remove.textContent='×';
        remove.setAttribute('aria-label','Убрать из очереди: '+task.label);
        remove.addEventListener('click',()=>{if(net.cancelQueuedTask(task.id))remove.disabled=true;});
        row.append(remove);
      }
      section.append(row);
    }
    if(role===active){
      const clear=document.createElement('button');
      clear.type='button';clear.className='queue-clear';
      clear.textContent='Убрать все ожидающие';
      clear.addEventListener('click',()=>{if(net.clearTaskQueue())clear.disabled=true;});
      section.append(clear);
    }
    taskPanelEl.append(section);
  }
  updateTaskProgress();
}

function updateTaskProgress(): void {
  const walk=state?.world.districtDogWalk;
  if(walk){
    const panel=taskPanelEl.querySelector<HTMLElement>('[data-district-dog-task]');
    if(panel){
      const elapsed=world?.districtDogElapsed(walk)??walk.elapsed;
      const duration=dogWalkDuration(walk), seconds=Math.ceil(Math.max(0,duration-elapsed)/1000);
      const {leg}=dogWalkSegment(walk,elapsed);
      taskText(panel.querySelector<HTMLElement>('[data-district-dog-phase]')!,world?.districtDogWaiting(walk)?'Ждут, пока освободится проход':DOG_WALK_PHASES[leg.phase]);
      taskText(panel.querySelector<HTMLElement>('[data-district-dog-time]')!,Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'));
      taskWidth(panel.querySelector<HTMLElement>('[data-district-dog-progress]')!,100*elapsed/duration+'%');
      const finish=panel.querySelector<HTMLButtonElement>('[data-district-dog-return]');
      if(finish&&(leg.phase==='return'||leg.phase==='unclip'))finish.hidden=true;
    }
  }
  for (const [role, task] of tasks) {
    const nodes=taskProgressNodes.get(role);
    if(!nodes)continue;
    const elapsed = task.since === null ? 0 : Math.min(taskNow() - task.since, task.durationMs);
    const cue=nodes.cue;if(cue&&active&&task.agility){const value=task.agilityFeedback?.[active],fraction=elapsed/task.durationMs;cue.disabled=value!==undefined||fraction<.08||fraction>=.9;cue.textContent=value!==undefined?(role===active?'✓ Команда · '+value+'/10':'✓ Поддержка принята'):role===active?(fraction>=.26&&fraction<=.50?'🐾 СЕЙЧАС · ':'🐾 ')+DOG_AGILITY[task.agility].cue:'🐾 Поддержать Верделла';cue.classList.toggle('cue-ready',value===undefined&&fraction>=.26&&fraction<=.50);}
    const finish=nodes.finish;
    if(task.residentialRest&&state){const contact=residentialContact(state.world.places[role]),tv=contact&&residentialTv(state,contact),row=nodes.drink?.closest('.running-task');const start=row?.querySelector<HTMLButtonElement>('[data-residential-tv-start]'),stop=row?.querySelector<HTMLButtonElement>('[data-residential-tv-stop]');const choice=row?.querySelector<HTMLSelectElement>('[data-residential-tv-choice]'),focus=row?.querySelector<HTMLButtonElement>('[data-focus-shared]');if(start){start.disabled=!!tv;start.style.display=tv?'none':'';}if(stop){stop.disabled=!tv;stop.style.display=tv?'':'none';}if(choice){choice.disabled=!!tv;if(tv)choice.value=tv.program;}if(focus)taskText(focus,tv?'🎥 К экрану':'🎥 К компании');const bbq=contact?residentialGathering(state,contact)?.barbecue:undefined,bbqBtn=row?.querySelector<HTMLButtonElement>('[data-residential-bbq-start]'),bbqChoice=row?.querySelector<HTMLSelectElement>('[data-residential-bbq-choice]');if(bbqBtn&&bbqChoice){if(bbq){bbqChoice.value=bbq.recipe;bbqChoice.disabled=true;bbqBtn.disabled=true;taskText(bbqBtn,gameMinutes(state.clock)<bbq.returnAt?'Готовит на гриле…':'Готово · к угощению');}else{bbqChoice.disabled=false;bbqBtn.disabled=(task.drinkUntil??0)>taskNow()||!canStartResidentialBarbecue(state,role,bbqChoice.value);taskText(bbqBtn,'Попросить приготовить');}}}
    if(nodes.drink){const contact=task.residentialRest&&state?residentialContact(state.world.places[role]):undefined,prep=state&&contact?activeResidentialPreparation(state,contact):undefined;if(prep?.role===role&&!prep.cancelled){task.drinkRequestUntil=taskNow()+1500;task.drinkChoice=prep.item as RestRefreshment;}const remaining=Math.max(0,(task.drinkUntil??0)-taskNow()),requesting=(task.drinkRequestUntil??0)>taskNow(),pending=remaining>0||!!prep||requesting;const select=nodes.drink.parentElement?.querySelector('select');if(task.residentialRest&&select&&state){const menu=residentialMealMenu(state,role),keys=menu.map(m=>m.item);for(const opt of Array.from(select.options))if(residentialMealRecipe(opt.value)&&!keys.includes(opt.value as typeof keys[number])&&!pending)opt.remove();for(const m of menu){let opt=Array.from(select.options).find(o=>o.value===m.item);if(!opt){opt=document.createElement('option');opt.value=m.item;select.append(opt);}opt.disabled=!!residentialMealDenial(state,role,m.item);taskText(opt,m.name+' · угощение');}if(task.drinkChoice&&Array.from(select.options).some(o=>o.value===task.drinkChoice)&&pending)select.value=task.drinkChoice;select.disabled=pending;}if(task.lakeFireRest&&select&&state&&task.lakeFireStation){const stock=lakeCampFor(state,task.lakeFireStation)?.meals;for(const opt of Array.from(select.options)){const meal=opt.value as LakeMeal,count=stock?.[meal]??0;opt.disabled=!count;taskText(opt,LAKE_MEALS[meal].name+' · '+count+' порц.');}if(!pending&&select.selectedOptions[0]?.disabled){const available=Array.from(select.options).find(o=>!o.disabled);if(available)select.value=available.value;}}if(task.resortTable&&select&&state){for(const opt of Array.from(select.options)){const action=resortRestOrder(task.resortTable,opt.value);if(!action){opt.disabled=true;continue;}const d=RESORT_ACTIONS[action];opt.disabled=!!d.meal&&!resortMealKey(state,role,d.meal)||!!d.eat&&!state.world.resort?.cooked?.[d.eat]||!!d.drink&&state.money<RESORT_DRINKS[d.drink].price;if(d.eat)taskText(opt,d.name+' · '+(state.world.resort?.cooked?.[d.eat]??0)+' порц.');else if(d.meal)taskText(opt,d.name+' · '+(opt.disabled?'нет':'включено'));}}nodes.drink.disabled=pending||!!((task.residentialRest||task.lakeFireRest||task.resortTable)&&select?.selectedOptions[0]?.disabled);taskText(nodes.drink,prep?(state&&gameMinutes(state.clock)<prep.atCounter?'Идёт на кухню…':state&&gameMinutes(state.clock)<prep.returnAt?'Готовит…':'Несёт угощение…'):remaining>0?(task.residentialRest||task.lakeFireRest||task.resortTable?Math.ceil(remaining/1000)+' с.':'Пьёт…'):requesting?'Ожидаем…':(task.residentialRest?'Угоститься':task.lakeFireRest?'Взять порцию':'Заказать'));}
    if(finish)finish.disabled=task.freeRest?task.since===null||seaKitchenRest(task.seaAction)&&elapsed<task.durationMs*SEA_KITCHEN_SEATED_SECONDS/seaAction(task.seaAction!).seconds:elapsed/task.durationMs<.72;
    if(task.snowAction==='snowHotTub'&&role===active){
      const button=taskPanelEl.querySelector<HTMLButtonElement>('[data-snow-drink]'),drink=state?.world.snowValley?.orders[role];
      if(button){
        const ready=!!drink&&!!state&&drink.readyAt<=gameMinutes(state.clock);
        button.textContent=drink?(ready?'Выпить':'Готовится…'):'Заказать';
        button.disabled=!!drink&&!ready;
      }
    }
    if(task.seaAction==='seaVolley'&&role===active){const score=world?.seaVolleyScore(role),el=taskPanelEl.querySelector<HTMLElement>('[data-sea-volley-score]');if(score&&el)taskText(el,'Влад '+score.vlad+' : '+score.alina+' Алина');}
    if(task.seaAction&&role===active){
      const panel=taskPanelEl.querySelector<HTMLElement>('[data-sea-controls]');
      if(panel){const gate=seaControlGate(task.seaAction,elapsed/task.durationMs),used=task.seaControls?.some(c=>c.gate===gate);
        for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-sea-move]'))b.disabled=gate<0||!!used||taskNow()<(task.seaPendingUntil??0);
        const note=panel.querySelector<HTMLElement>('[data-sea-control-note]');if(note)taskText(note,gate<0?'Автопилот · манёвры по желанию':used?'Манёвр принят':'Можно выполнить манёвр');
      }
    }
    if(task.snowAction&&role===active){
      const button=taskPanelEl.querySelector<HTMLButtonElement>('[data-snow-cue]');
      if(button){
        const elapsed=task.since===null?-100:(taskNow()-task.since)*snowActivity(task.snowAction).seconds/task.durationMs;
        const gate=snowCues(task.snowAction).findIndex(at=>Math.abs(elapsed-at)<1.9);
        button.dataset.gate=String(gate);
        button.disabled=gate<0||task.snowHits?.has(gate)===true;
        button.textContent=button.disabled?'Манёвр · авто':task.snowAction==='snowTube'?'Перенести вес':task.snowAction==='snowSkate'?'Сделать поворот':'Бросить снежок';
      }
    }
    if(task.since===null&&task.arrivalGroup!==undefined){
      const arrived=world?.hasHomeArrival(role)===true;
      const peer=role==='vlad'?'alina':'vlad';
      const waiting=arrived&&(task.arrivalGroup<0||world?.hasHomeArrival(peer)===true);
      taskWidth(nodes.fill,'0%');
      const status=nodes.status;
      const label=world?.snowWaitingForDog(role)?"Ждём Верделла":waiting?"Синхронизация":arrived?"На месте":"В пути";
      if(status.textContent!==label)status.textContent=label;
      continue;
    }
    if(task.freeRest){
      taskWidth(nodes.fill,(Math.max(0,elapsed)/task.durationMs*100)+'%');
      taskText(nodes.status,task.since===null?'В пути':elapsed>=task.durationMs?'Бонус начислен':'Бонус · '+Math.ceil((task.durationMs-elapsed)/1000)+' с');
      continue;
    }
    taskWidth(nodes.fill,(task.material ? (task.studyProgress ? task.studyProgress.elapsed / task.studyProgress.total * 100 : 0)
        : Math.min(100, elapsed / task.durationMs * 100)) + '%');
    taskText(nodes.status,
      task.since === null ? 'Подходит' : task.studyProgress
        ? Math.ceil(task.studyProgress.total - task.studyProgress.elapsed) + ' игр. мин'
        : Math.max(0, Math.ceil((task.durationMs - elapsed) / 1000)) + ' с');
  }
}
window.setInterval(() => {
  if(document.hidden)return;
  if (tasks.size||state?.world.districtDogWalk) updateTaskProgress();
  if(active&&world&&net.isReady()&&!document.hidden&&taskPauseStart===null){
    const lesson=world.dogTrainingArrival(active);
    if(lesson)net.confirmDogTrainingArrival(lesson.startedAt,lesson.command,lesson.point);
    const own=tasks.get(active),other=active==='vlad'?'alina':'vlad',partner=tasks.get(other);
    if(own?.arrivalGroup!==undefined&&own.since===null&&!own.arrivalSent&&world.hasHomeArrival(active)&&(own.arrivalGroup<0||partner?.arrivalGroup===own.arrivalGroup&&world.hasHomeArrival(other))){
      own.arrivalSent=net.confirmPairArrival(own.taskId,own.arrivalGroup);
    }
  }
  renderClock();
}, 150);

let careDetailsOpen=false;
function renderNeeds(force=false): void {
  if (!state || needsPanelEl.hidden) return;
  const focused=document.activeElement;
  if(!force&&focused instanceof HTMLSelectElement&&needsContentEl.contains(focused)&&!focused.disabled)return;
  const scroll=needsContentEl.scrollTop;
  for(const button of needsResidentsEl.querySelectorAll<HTMLButtonElement>('[data-needs-role]')){
    const role=button.dataset.needsRole as CharacterId;
    button.setAttribute('aria-pressed',String(role===needsRole));
    button.textContent=names[role]+(role===active?' · Вы':'');
  }
  needsContentEl.replaceChildren();
  for (const role of [needsRole]) {
    const char = state.characters[role];
    const group = document.createElement('div');
    group.className = 'needs-group';
    const heading = document.createElement('strong');
    const emotion=residentEmotion(state,role);
    heading.textContent=names[role]+' · '+emotion.emoji+' '+emotion.label+' · '+Math.round(char.mood)+'%';
    heading.title=emotion.reason;
    group.append(heading);
    if(role==='alina'){const row=document.createElement('div');row.className='need-row';const label=document.createElement('span');label.textContent='✨ Ухоженность';const track=document.createElement('div');track.className='need-track';const fill=document.createElement('i');fill.style.width=careScore(state)+'%';fill.style.background='#d58ab5';track.append(fill);const value=document.createElement('span');value.className='need-value';value.textContent=careScore(state)+'%';row.append(label,track,value);group.append(row);const effects=careEffects(state);if(effects.length){const detail=document.createElement('details');detail.className='care-effects';detail.open=careDetailsOpen;detail.ontoggle=()=>{if(detail.isConnected)careDetailsOpen=detail.open;};const summary=document.createElement('summary');summary.textContent='Эффекты · '+effects.length;detail.append(summary);for(const e of effects){const note=document.createElement('small');note.textContent=CARE[e.id].label+' · '+rewardTime(e.until-gameMinutes(state.clock));detail.append(note);}group.append(detail);}}
    const thought=thoughtFor(state,role);
    const thoughtNode=document.createElement('button');
    thoughtNode.type='button';thoughtNode.className='autonomy-thought needs-thought-button';
    thoughtNode.setAttribute('aria-expanded',String(thoughtExpanded[role]));
    const copy=document.createElement('span');copy.textContent=thought.emoji+' '+thought.text;
    const arrow=document.createElement('span');arrow.className='needs-thought-arrow';arrow.textContent=thoughtExpanded[role]?'▴':'▾';arrow.setAttribute('aria-hidden','true');
    thoughtNode.append(copy,arrow);
    thoughtNode.onclick=()=>{thoughtExpanded[role]=!thoughtExpanded[role];thoughtNode.setAttribute('aria-expanded',String(thoughtExpanded[role]));arrow.textContent=thoughtExpanded[role]?'▴':'▾';};
    group.append(thoughtNode);
    const settings=document.createElement('div');
    settings.className='autonomy-mode-row';
    const name=document.createElement('span');
    name.textContent='🧠 Самостоятельность';
    const chosen=document.createElement('select');
    chosen.setAttribute('aria-label','Самостоятельность: '+names[role]);
    chosen.dataset.autonomy=role;
    chosen.disabled=role!==active;
    for(const mode of AUTONOMY_MODES){
      const option=document.createElement('option');
      option.value=mode;option.textContent=AUTONOMY_LABELS[mode];
      chosen.append(option);
    }
    chosen.value=state.autonomy[role];
    chosen.addEventListener('change',()=>{
      if(net.setAutonomyMode(chosen.value as AutonomyMode)) chosen.disabled=true;
    });
    settings.append(name,chosen);
    group.append(settings);
    if(role===active){
      const details=document.createElement('details');details.className='needs-autonomy-details';details.open=autonomyDetailsOpen;
      details.ontoggle=()=>{if(details.isConnected)autonomyDetailsOpen=details.open;};
      const summary=document.createElement('summary');summary.textContent='О режимах самостоятельности';
      const note=document.createElement('small');note.className='autonomy-note';
      note.textContent='«Выключена» — спокойный ритм: редкие прогулки и помощь только при очень сильной необходимости. Покупки и работу персонаж не начинает сам.';
      details.append(summary,note);group.append(details);
    }
    for (const need of VITAL_NEEDS) {
      const info = NEED_INFO[need];
      const value = Math.round(char[need]);
      const row = document.createElement('div');
      row.className = 'need-row';
      row.title = info.hint;
      const label = document.createElement('span');
      const until=activeReward(state,role,need);
      label.textContent = info.label+(until?' 🔒':'');prependIcon(label,needIcons[need]);
      if(until)row.title='Награда действует ещё '+rewardTime(until-gameMinutes(state.clock));
      const track = document.createElement('div');
      track.className = 'need-track';
      const fill = document.createElement('i');
      fill.style.width = value + '%';
      if(until)fill.classList.add('need-protected');
      else if (value < 30) fill.classList.add('need-low');
      else if (value < 55) fill.classList.add('need-mid');
      track.append(fill);
      const percent = document.createElement('span');
      percent.className = 'need-value';
      percent.textContent = value + '%';
      row.append(label, track, percent);
      group.append(row);
    }
    if(role==='vlad'){
      const value=cigaretteCraving(state),row=document.createElement('div'),label=document.createElement('span'),track=document.createElement('div'),fill=document.createElement('i'),percent=document.createElement('span');
      row.className='need-row';row.title='Личная привычка. Тяга постепенно проходит, если не курить.';
      label.textContent='🚬 Тяга';track.className='need-track';fill.style.width=value+'%';
      if(value>=70)fill.classList.add('need-low');else if(value>=35)fill.classList.add('need-mid');
      track.append(fill);percent.className='need-value';percent.textContent=value+'%';row.append(label,track,percent);group.append(row);
    }
    const urgent = char.bladder < LOW_BLADDER ? 'bladder' : VITAL_NEEDS.find(need => char[need] < 35);
    if (urgent) {
      const hint = document.createElement('small');
      hint.className = 'need-hint';
      hint.textContent = '✦ ' + NEED_INFO[urgent].hint;
      group.append(hint);
    }
    needsContentEl.append(group);
  }
  needsContentEl.scrollTop=scroll;
}

function renderTimePanel(): void {
  timePanelEl.replaceChildren();
  if (!active || !state) { timePanelEl.hidden = true; return; }
  const mode = timeStatus.sleepers[active];
  timePanelEl.hidden = !mode;
  if (!mode) return;
  const status = document.createElement('strong');
  status.textContent = (mode === 'full' ? '🌙 Сон до 100%' : '😴 Отдых до 50%') +
    ' · энергия ' + Math.round(state.characters[active].energy) + '%' +
    ' · сейчас ×' + timeStatus.multiplier;
  const speeds = document.createElement('div');
  speeds.className = 'sleep-speed-guide';
  speeds.setAttribute('aria-label', 'Возможные ускорения сна');
  for (const [multiplier, label] of [[2, '×2 · до 100%'], [3, '×3 · до 50%']] as const) {
    const chip = document.createElement('span');
    chip.className = 'sleep-speed-chip';
    chip.textContent = label;
    chip.classList.toggle('sleep-speed-current', timeStatus.multiplier === multiplier);
    speeds.append(chip);
  }
  const note = document.createElement('small');
  note.textContent = online.some(role => !timeStatus.sleepers[role])
    ? '⏳ Ускорение начнётся, когда все игроки в сети будут спать. Пока ×1.'
    : 'Скорость выбирается автоматически по режимам сна. Разные режимы = ×2.';
  const track = document.createElement('progress');
  track.className = 'sleep-progress';
  track.max = mode === 'full' ? 100 : 50;
  track.value = state.characters[active].energy;
  track.setAttribute('aria-label','Восстановление энергии');
  const wake = document.createElement('button');
  wake.type = 'button';
  wake.className = 'action-button';
  wake.textContent = 'Проснуться сейчас';
  wake.addEventListener('click', () => net.stopSleep());
  timePanelEl.append(status,track,speeds,note,wake);
}

function renderPause(): void {
  const toggle = document.querySelector<HTMLButtonElement>('#pause-btn')!;
  const sheet = document.querySelector<HTMLElement>('#pause-sheet')!;
  const title = document.querySelector<HTMLElement>('#pause-title')!;
  const desc = document.querySelector<HTMLElement>('#pause-description')!;
  const actions = document.querySelector<HTMLElement>('#pause-actions')!;
  toggle.disabled = !active;
  // Keep the static pause/play SVG children; only change the state attribute.
  toggle.dataset.paused = String(timeStatus.paused);
  toggle.setAttribute('aria-label', timeStatus.paused ? 'Продолжить игру' : 'Поставить игру на паузу');
  toggle.title = timeStatus.paused ? 'Продолжить игру' : 'Пауза';
  const request = timeStatus.pauseRequestedBy;
  sheet.hidden = !timeStatus.paused && !request;
  actions.replaceChildren();
  if (sheet.hidden) return;
  const action = (label: string, callback: () => void, secondary = false) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (secondary) button.className = 'pause-secondary';
    button.addEventListener('click', callback);
    actions.append(button);
  };
  if (timeStatus.paused) {
    title.textContent = 'Игра на паузе';
    desc.textContent = 'Часы, действия и жизнь соседей остановлены для обоих игроков.';
    action('▶ Продолжить', () => net.togglePause());
  } else if (request === active) {
    title.textContent = 'Ждём подтверждения';
    desc.textContent = 'Второй игрок должен согласиться. До этого игра продолжает идти.';
    action('Отменить запрос', () => net.togglePause(), true);
  } else {
    title.textContent = names[request!]+ ' предлагает паузу';
    desc.textContent = 'Остановить время и все игровые действия?';
    action('⏸ Поставить на паузу', () => net.replyPause(true));
    action('Нет, продолжить', () => net.replyPause(false), true);
  }
}

function renderClock(): void {
  if (!state) return;
  const minute = Math.floor(displayClock.read(performance.now()));
  const speed = timeStatus.paused ? 0 : timeStatus.multiplier;
  if (minute === previousClockMinute && speed === previousClockSpeed) return;
  previousClockMinute = minute;
  previousClockSpeed = speed;
  const clock = clockAt(minute);
  const hudLight = dayPhase(clock) === "night" ? "night" : "day";
  const hud = document.getElementById("app")!;
  if (hud.dataset.hudLight !== hudLight) hud.dataset.hudLight = hudLight;
  const date = displayDate(clock);
  const winter=active&&state?.world.places[active]==='snow-valley';
  const seaside=active&&state.world.places[active]===SEA_PLACE;
  const weather=winter?snowWeather(clock):seaside?seaWeather(clock.minute):weatherAt(clock);
  const icon = weather.kind!=='clear'?WEATHER_INFO[weather.kind].icon:{ night: '🌙', morning: '☀️', day: '☀️', evening: '🌇' }[dayPhase(clock)];
  const hours = timeLabel(clock);
  const fullDate = date.day + ' ' + date.monthName + ' · ' + hours;
  const compactDate = String(date.day).padStart(2, '0') + '.' + String(date.month).padStart(2, '0') + ' · ' + hours;
  const season = weatherTemperature(weather.temp)+' · '+(winter?'Зима в долине':seaside?'Побережье':date.season) + ' · год ' + date.year +
    (speed > 1 ? ' · ×' + speed.toLocaleString('ru-RU') : '');
  clockTime.title = fullDate+' · '+WEATHER_INFO[weather.kind].name+' · '+weatherTemperature(weather.temp)+' · ветер '+weather.wind+' м/с';
  const fullText=icon+' '+fullDate,compactText=icon+' '+compactDate;
  if(clockFull.textContent!==fullText)clockFull.textContent=fullText;
  if(clockCompact.textContent!==compactText)clockCompact.textContent=compactText;
  if (clockSeason.textContent !== season) clockSeason.textContent = season;
  phone.refreshClock(clock);
}

function syncResidentLook(role:CharacterId):void{
  if(!state||!world)return;
  const water=state.world.places[role]==='fitness'&&tasks.get(role)?.fitnessSauna||state.world.places[role]==='spa'&&state.world.spa?.[role]?.changed!==false||state.world.places[role]==='home'&&tasks.get(role)?.pool||state.world.places[role]==='lake'&&tasks.get(role)?.lakeSwim||state.world.places[role]==='resort'&&tasks.get(role)?.resortWater;
  const dry=spaDryLook(state,role,tasks.get(role)?.spaStation);
  const worn=dry??residentLook(state,role,!!water);
  if(world.place===SEA_PLACE){
    const choices=contextualOutfitChoices(state,role);
    world.actors[role].root.userData.seaOrdinary={look:worn,choices};
    const swim=world.seaLook(role);
    world.setResidentLook(role,swim??worn,swim?undefined:choices);
  }else if(world.place==='snow-valley'){
    const ordinary=residentLook(state,role,false);
    world.actors[role].root.userData.snowOrdinary=ordinary;
    world.setResidentLook(role,world.snowLook(role,ordinary));
  }else{
    const choices=!dry&&!water&&state.world.places[role]!=='lake'?contextualOutfitChoices(state,role):undefined;
    world.setResidentLook(role,worn,choices);
  }
}
let transitionTarget:PlaceId|undefined;
let transitionFade:Animation|undefined;
function beginSceneTransition(place:PlaceId){
  transitionFade?.cancel();transitionTarget=place;
  transition.style.opacity='1';
  transition.dataset.pendingPlace=place;
}
function resetSceneTransition(){
  transitionFade?.cancel();transitionTarget=undefined;delete transition.dataset.pendingPlace;transition.style.opacity='0';
}
function finishSceneTransition(scope:string,drawCalls:number){
  if(transitionTarget!==scope||drawCalls<=0)return;
  transitionTarget=undefined;delete transition.dataset.pendingPlace;
  transition.style.opacity='0';
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    transitionFade=transition.animate([{opacity:1},{opacity:0}],{duration:225});
}
let shownRide:CarRide|undefined;
let rideTimer:number|undefined;
function refreshCarRide():void{
  const ride=state&&active?activeCarRide(state,active):undefined;
  if(ride?.startedAt===shownRide?.startedAt&&ride?.to===shownRide?.to)return;
  shownRide=ride;
  if(rideTimer!==undefined){window.clearInterval(rideTimer);rideTimer=undefined;}
  const screen=document.querySelector<HTMLElement>('#car-ride')!;
  screen.hidden=!ride;
  screen.classList.toggle('sea-journey',ride?.to===SEA_PLACE);
  app!.classList.toggle('car-riding',!!ride);
  notifications.setSuspended(!!ride);
  for(const child of Array.from(app!.children))if(child instanceof HTMLElement&&child!==screen&&child.id!=='game-canvas')child.inert=!!ride;
  world?.setCarRide(ride);
  if(!ride){if(state&&active&&world)beginSceneTransition(state.world.places[active]);return;}
  document.querySelector<HTMLElement>('#ride-destination')!.textContent=(ride.vehicle==='taxi'?'Такси · ':'')+(ride.to==='home'?'Возвращаемся домой':'Едем: '+PLACES[ride.to].name);
  document.querySelector<HTMLElement>('#ride-route')!.textContent=PLACES[ride.from].name+' → '+PLACES[ride.to].name;
  const progress=document.querySelector<HTMLElement>('#ride-progress')!;
  const track=screen.querySelector('.ride-track');
  const tick=()=>{
    const p=rideProgress(ride);
    progress.style.transform='scaleX('+p+')';
    track?.setAttribute('aria-valuenow',String(Math.round(p*100)));
    if(p>=1)refreshCarRide();
  };
  rideTimer=window.setInterval(tick,80);tick();
}
function render(reset = false): void {
  if (!state) return;
  refreshCarRide();
  if (active && world) {
    const place = state.world.places[active];
    if (world.place !== place) {
      photoSession++;photoPanel.hidden=true;
      actionsEl.hidden = true;
      phone.close();
      skillsPanel.close();
      computer.close();
      furnishing.close();
      focusModel(null);
      beginSceneTransition(place);
      statusEl.textContent = PLACES[place].name;
    }
    const syncStarted=diagnostics.start();
    try{world.syncHousehold(state, active, reset, online,displayClock.readForSnapshot(gameMinutes(state.clock),performance.now()));}finally{diagnostics.duration('sync',syncStarted);}
    for(const role of ['vlad','alina'] as const)syncResidentLook(role);
    locationUI.refresh(state, active);
    const tableButton=document.querySelector<HTMLButtonElement>('#venue-table-btn')!;
    const atTable=place==='coffeehouse'?coffeehouseSeated(state,active):place==='pub'?pubSeated(state,active):undefined;
    tableButton.hidden=!atTable;
    tableButton.textContent=place==='pub'?'🍺':'☕';
    mapBtn.setAttribute('aria-label', 'Карта района. Сейчас: ' + PLACES[place].name);
    petsBtn.disabled = place !== 'home';
    const criticalPets = PET_IDS.filter(id => petHungerLevel(state!.pets[id].satiety) === 'critical');
    const hungryPets = PET_IDS.filter(id => petHungerLevel(state!.pets[id].satiety) === 'warning');
    const illPets=PET_IDS.filter(id=>!!petHealth(state!,id).illness);
    const concern = new Set([...criticalPets,...hungryPets,...illPets]).size;
    const alert = petsBtn.querySelector<HTMLElement>('.pet-alert')!;
    if(alert.textContent!==String(concern))alert.textContent=String(concern);
    alert.hidden = concern === 0;
    petsBtn.classList.toggle('pets-urgent', criticalPets.length > 0||illPets.length>0);
    petsBtn.title = illPets.length?'Недомогание: '+illPets.map(id=>PETS[id].name).join(', '):criticalPets.length ? 'Сильно голодны: ' + criticalPets.map(id => PETS[id].name).join(', ')
      : hungryPets.length ? 'Проголодались: ' + hungryPets.map(id => PETS[id].name).join(', ')
      : 'Уход за Верделлом и Симбой';
    petsBtn.setAttribute('aria-label', petsBtn.title);
    document.querySelector<HTMLElement>('#app')!.dataset.place = place;
    if (deliverySequence !== null && state.world.sequence[active] > deliverySequence) {
      const origin=deliveryOrigin,accepted=deliveryWasAccepted(state,active,deliverySequence);
      deliverySequence = null;deliveryOrigin=null;deliveryRole=null;
      if(accepted){if(origin==='computer')computer.acknowledgeOrder();else marketUI.acknowledge();}
      else if(origin==='computer')computer.rejectOrder();else marketUI.reject();
    }
  }
  renderClock();
  checkCriticalNeeds(state);showUpcomingPayments(state);thoughts.refresh();
  const lowBladder = !!active && state.characters[active].bladder < LOW_BLADDER;
  needsToggleEl.classList.toggle('needs-alert', lowBladder);
  needsToggleEl.setAttribute('aria-label', lowBladder ? 'Потребности. ' + NEED_INFO.bladder.hint : 'Потребности');
  const sick=!!active&&!!humanHealth(state,active).illness;
  needsToggleEl.classList.toggle('health-alert',sick);
  needsToggleEl.title = sick&&active?healthStatus(state,active):lowBladder ? NEED_INFO.bladder.hint : '';
  if(sick)needsToggleEl.setAttribute('aria-label','Потребности · недомогание');
  // syncHousehold already applies the authoritative scene clock above.
  phone.refresh();
  refreshFriendMenu();
  skillsPanel.refresh();
  computer.refresh();
  furnishing.refresh();
  furnishing.acknowledge(state);
  careerHUD.render(state,active);
  renderNeeds();
  renderTimePanel();
  if (active) skillsBtn.querySelector('small')!.textContent = '🍲 '+skillRank(state.education.characters[active].xp.cooking).level+' ур.';
  document.querySelector<HTMLElement>('#money')!.textContent =
    formatRub(state.money);
  document.querySelector<HTMLElement>('#online-note')!.textContent =
    online.length + ' из 2 игроков онлайн';
  const used=storageUsage(state);
  document.querySelector<HTMLElement>('#stock-line')!.textContent =
    '🧊 Холодильник: '+used.fridge+'/'+FRIDGE_CAPACITY+
    ' · 🗄️ Полки: '+used.cupboard+'/'+CUPBOARD_CAPACITY+
    ' · 🍽️ '+(Object.values(state.meals).reduce((a,b)=>a+b,0)+
      Object.values(state.takeout).reduce((a,b)=>a+b,0))+' порц.';
  for (const id of ['vlad', 'alina'] as const) {
    const stats = state.characters[id];
    const hunger = document.querySelector<HTMLElement>('#' + id + '-hunger')!;
    const energy = document.querySelector<HTMLElement>('#' + id + '-energy')!;
    hunger.style.background = 'linear-gradient(to right,#d4a977 ' + stats.hunger + '%,#e8e1d5 ' + stats.hunger + '%)';
    energy.style.background = 'linear-gradient(to right,#8eaa98 ' + stats.energy + '%,#e8e1d5 ' + stats.energy + '%)';
    const button = document.querySelector<HTMLButtonElement>('[data-id="' + id + '"]')!;
    button.classList.toggle('active', id === active);
    button.setAttribute('aria-pressed', String(id === active));
    button.title = (state.activeShifts[id]?'На подработке · ':'')+'Голод ' + Math.round(stats.hunger) + '%, энергия ' + Math.round(stats.energy) + '%, навык ' + Math.round(stats.skill) + '%';
    const indicator = document.querySelector<HTMLElement>('#online-' + id)!;
    indicator.textContent = online.includes(id) ? '●' : '○';
    indicator.style.color = online.includes(id) ? '#65a876' : '#b9b9b9';
  }
}

function showStatus(text: string): void {
  statusEl.textContent = text;
  authStatusEl.textContent = text;
}
let deliverySequence: number | null = null;
let deliveryOrigin:'market'|'computer'|null=null;
let deliveryRole:CharacterId|null=null;
function rejectDelivery(){
  if(deliveryOrigin==='computer')computer.rejectOrder();
  else if(deliveryOrigin==='market')marketUI.reject();
  deliverySequence=null;deliveryOrigin=null;deliveryRole=null;
}
const orderDelivery = (lines: BasketLine[],origin:'market'|'computer'='market') => {
  if (!state || !active || deliverySequence !== null) return false;
  const sequence = state.world.sequence[active];
  if (!net.world({ type: 'delivery_order', lines, sequence })) return false;
  deliverySequence = sequence;deliveryOrigin=origin;deliveryRole=active;
  return true;
};
const marketUI = createMarketUI(marketOverlay,orderDelivery,()=>phone.open('mobile'),undefined,{role:()=>active,submit:(kind,item,on)=>net.favoriteFood(kind,item,on)},command=>net.mealPlan(command));
const locationUI = createLocationUI(locationPanel, mapPanel, () => world, command => net.world(command),
  recipe => { net.food('cook', recipe); }, signOut,
  (room, exam) => openEducation(exam ? 'exam' : 'center', room),
  station => net.career({type:'career_start',via:station}), () => phone.open('career'), action=>net.social({type:'social_propose',action:action.endsWith('Manual')?action.slice(0,-6):action,...(action.endsWith('Manual')?{manual:true}:{})}),job=>net.startJob(job),(kind,item,on)=>net.favoriteFood(kind,item,on),()=>openComputer('desktop'),command=>net.career(command),()=>startPhotoMode(),()=>{if(!active)return false;return openNearbyTalk(otherPerson(active));},id=>phone.openGuest(id));

document.querySelector<HTMLButtonElement>('#venue-table-btn')!.addEventListener('click',()=>{
  if(!state||!active||!world)return;
  const place=state.world.places[active];
  const seat=place==='coffeehouse'?coffeehouseSeated(state,active):place==='pub'?pubSeated(state,active):undefined;
  if(!seat||world.place!==place)return;
  const station=stationById(place,seat.table);if(!station)return;
  actionsEl.hidden=true;locationUI.cancelRoute();locationUI.closeMap();locationUI.visit(station);
});

function signOut(): void {
  document.querySelector<HTMLButtonElement>('#venue-table-btn')!.hidden=true;
  resetSceneTransition();
  gameAudio.setPlaying(false);
  net.forgetDevice();
  if(publicAdmissionRole){
    void fetch('/admission/logout',{method:'POST',credentials:'same-origin',cache:'no-store'})
      .then(response=>{if(!response.ok)throw Error('logout');location.replace('/');})
      .catch(()=>{authStatusEl.textContent='Не удалось завершить выход. Попробуй снова.';});
  }
  rejectDelivery();
  active = null;
  refreshCarRide();
  state = null;
  tasks.clear();
  waitingTasks.clear();
  drawTaskPanel();
  accessInput.value = '';
  rememberDevice.checked = false;
  authEl.hidden = false;
  thoughts.reset();
  phoneBtn.disabled = skillsBtn.disabled = petsBtn.disabled = mapBtn.disabled = true;
  skillsPanel.close();
  actionsEl.hidden = true;
  phone.close();
  computer.close();
  furnishing.close();
  careerHUD.render(null,null);
  shownPayments.clear();queueExpanded.clear();criticalNeeds.clear();lastTaskNotice.clear();notifications.reset();


  invites.close();
  socialInvite.clear();
  feedback.clear();
  locationUI.reset();
  showStatus(localPreviewNoCodes?'Выбери персонажа — тестовый вход без кода':'Выбери персонажа и введи личный код');
}
const jobsUI=makeJobBoard(jobsOverlay,id=>net.startJob(id),()=>net.leaveJobEarly(),
  enabled=>net.setShiftSpeed(enabled),()=>timeStatus,()=>online);
const thoughts=createThoughtUI(document.querySelector<HTMLElement>('#thought-dock')!,
  ()=>state&&active?{state,role:active}:null,
  ()=>{toggleNeeds(false);locationUI.closeMap();},
  ()=>phone.openAutonomyHistory(),
  (role,command)=>{
    if(!active||!state||active!==role)return false;
    if(command.type==='local_activity'){const place=state.world.places[role];return place!=='home'&&!!stationById(place,command.station)&&net.world({type:'approach',place,station:command.station});}
    if(state.world.places[role]!=='home')return false;
    if(command.type==='together')return net.social({type:'social_propose',action:command.action});
    if(command.type==='vanity_care'||command.type==='read_book')return net.entertainment(command);
    if(command.type==='fridge'){
      const station=stationById('home','fridge');
      if(!station)return false;
      locationUI.close();return net.world({type:'approach',place:'home',station:station.id});
    }
    if(command.type==='study')return net.education(command);
    if(command.type==='sleep_start')return net.startSleep(command.mode);
    if(command.type==='act')return net.perform(command.actionId);
    if(command.type==='furniture_use')return net.furnitureUse(command);
    if(command.type==='cook'||command.type==='eat')return net.food(command.type,command.recipe,undefined,command.drinkSeat);
    if(command.type==='brew_coffee')return net.brewCoffee(command.blend,command.drink,command.seat,command.furnitureId);
    if(command.type==='eat_takeout')return net.eatTakeout(command.item);
    if(command.type==='pet_action')return net.petAction(command.pet,command.action);
    return false;
  },(type,id)=>net.happiness(type,id),notice=>notifications.push(notice));
let gameSettingsStatus:{resetAvailable:boolean;reset?:import('./shared/gameSettings').ResetVote}={resetAvailable:false};
const phone = createPhone(document.querySelector<HTMLElement>('#phone-overlay')!,marketOverlay,jobsOverlay,
  () => state && active ? {state,role:active,online,time:timeStatus,clock:clockAt(displayClock.read(performance.now()))} : null,
  household => marketUI.open(household),(household,role) => jobsUI.open(household,role),
  () => {marketUI.close();jobsUI.close();},command=>net.service(command),command=>net.budget(command),command=>net.education(command),
  () => locationUI.go('education'),command=>net.career(command),enabled=>net.setShiftSpeed(enabled),{
    suggest(group,id,item){ if(!active)return;phone.close();openSocialActions(otherPerson(active),group,id,item); },
    moment(id){
      if(!active||!state)return;
      const story=familyMoments(state,active).find(candidate=>candidate.id===id);
      if(!story)return;
      if(net.social({type:'social_propose',action:story.action,item:story.item,moment:story.id}))
        phone.close();
    },
    offer(){phone.close();socialInvite.unfold();},
    pending:()=>socialInvite.pending,
    current(){
      const task=active&&tasks.get(active);
      if(task&&task.paired)return task.label+(task.since===null?' · готовимся':'');
    },
  },()=>furnishing.open(),mode=>net.setAutonomyMode(mode),thoughts,()=>{
    if(!state||!active)return false;
    if(state.furnishing.soldFixtures?.includes('sofa')){const sofa=state.furnishing.placed.find(p=>furnitureActionList(p).includes('sofaScroll'));if(!sofa){notify('Поставь диван для отдыха');return false;}return net.furnitureUse({type:'furniture_use',furnitureId:sofa.id,action:'sofaScroll'});}
    return net.perform('sofaScroll');
  },room=>net.cleanRoom(room),command=>net.world(command),command=>net.world(command),command=>net.world(command),command=>net.world(command),command=>net.world(command),command=>net.world(command),command=>net.world(command),command=>net.weekend(command),()=>{actionsEl.hidden=true;locationUI.openMap();},()=>net.world({type:'venue_trip'}),command=>net.familyLife(command),(kind,item,on)=>net.favoriteFood(kind,item,on),command=>net.familyMessage(command),command=>net.album(command),()=>startPhotoMode(),()=>entertainmentMenu.catalog(),()=>{actionsEl.hidden=true;furnishing.close();locationUI.openRenovation();},()=>gameSettingsStatus,command=>net.gameSettings(command),destination=>{if(!state||!active)return false;if(destination==='home')return locationUI.go('home');if(state.world.places[active]!=='home')return false;const station=active==='alina'&&!state.world.miniDriver?'alina-car':'family-car';return net.world({type:'approach',place:'home',station});},station=>net.perform(station==='sofa'?'sofaRest':station==='yardTable'?'yardLounge':station==='table'?'tableRest':'pergolaRest'),station=>!!state&&!!active&&net.world({type:'approach',place:state.world.places[active],station}));
const photoPanel=document.createElement('div');photoPanel.className='photo-mode';photoPanel.hidden=true;
const photoHint=document.createElement('span');photoHint.textContent='Выбери ракурс камеры';
const photoShoot=document.createElement('button');photoShoot.type='button';photoShoot.textContent='📷 Снять';
const photoCancel=document.createElement('button');photoCancel.type='button';photoCancel.textContent='Отмена';
photoPanel.append(photoHint,photoShoot,photoCancel);document.querySelector('#app')!.append(photoPanel);
let photoSession=0;
function startPhotoMode(){if(!active||!world||shownRide)return;phone.close();actionsEl.hidden=true;computer.close();locationUI.close();locationUI.closeMap();toggleNeeds(false);photoSession++;photoPanel.hidden=false;photoShoot.disabled=false;}
photoCancel.onclick=()=>{photoSession++;photoPanel.hidden=true;phone.open('album');};
photoShoot.onclick=async()=>{if(!active||!world||photoShoot.disabled)return;const session=photoSession,r=active,place=state?.world.places[r];photoShoot.disabled=true;const jpeg=await world.capturePhoto();if(session!==photoSession)return;photoShoot.disabled=false;if(active!==r||state?.world.places[r]!==place||!jpeg){notify('Не удалось снять кадр. Попробуй ещё раз.');return;}photoPanel.hidden=true;phone.photoDraft(jpeg);};
const skillsPanel = createSkillsPanel(document.querySelector<HTMLElement>('#skills-overlay')!,
  () => state && active ? {state, role:active} : null,skill=>active&&skill===(active==='alina'?'practical':'technology')?openEducation('practice'):openEducation('overview',undefined,skill));
skillsBtn.addEventListener('click',()=>{
  photoSession++;photoPanel.hidden=true;
  toggleNeeds(false); actionsEl.hidden=true; phone.close(); computer.close(); skillsPanel.open();firstGuide('skills');
});
const careerHUD = createCareerHUD(document.querySelector<HTMLElement>('#career-hud')!,command=>net.career(command),()=>phone.open('career'),{answer:(nonce,choice)=>net.answerHomeJob(nonce,choice),leave:()=>net.leaveJobEarly()});
const computer = createComputerUI(document.querySelector<HTMLElement>('#computer-overlay')!, {
  read: () => active && state ? { state, role:active, time:timeStatus } : null,
  act: (actionId,device) => {
    if (!state || !active) return false;
    if(device==='desktop'&&state.furnishing.soldFixtures?.includes('desk')){
      const id=installedDesktopId();
      if(id===undefined){notify('Сначала поставь новый письменный стол');return false;}
      const item=state.furnishing.placed.find(row=>row.id===id);
      if(!item||!furnitureActionList(item).includes(actionId as FurnitureUseAction))return false;
      return net.furnitureUse({type:'furniture_use',furnitureId:id,action:actionId as FurnitureUseAction});
    }
    const denial = taskAccessError(state,{type:'act',actionId,computer:device});
    if (denial) { notify(denial); return false; }
    return net.perform(actionId,device);
  },
  playGame: (game,device) => {
    if(device==='desktop'&&state?.furnishing.soldFixtures?.includes('desk')&&installedDesktopId()===undefined){
      notify('Сначала поставь новый письменный стол');return false;
    }
    return net.playGame(game,device,device==='desktop'?installedDesktopId():undefined);
  },
  favorite: (game,enabled) => net.favoriteGame(game,enabled),
  watchVideo: (clip,device) => {
    if(device==='desktop'&&state?.furnishing.soldFixtures?.includes('desk')&&installedDesktopId()===undefined){
      notify('Сначала поставь новый письменный стол');return false;
    }
    return net.playComputerVideo(clip,device,device==='desktop'?installedDesktopId():undefined);
  },
  preview: (device,scene) => world.previewComputer(device,scene),
  career: command => net.career(command),
  homeJob: (id,device)=>net.startJob(id,device),
  leaveJob: ()=>net.leaveJobEarly(),
  answerHomeJob:(nonce,choice)=>net.answerHomeJob(nonce,choice),
  education: command => net.education(command),
  vote: enabled => net.setShiftSpeed(enabled),
  travel: () => locationUI.go('education'),
  service: command => net.service(command),
  budget: command => net.budget(command),
  checkout: lines => orderDelivery(lines,'computer'),
  mealPlan:command=>net.mealPlan(command),
  foodFavorite:(kind,item,on)=>net.favoriteFood(kind,item,on),
  furnishing:()=>furnishing.open(),
});
function openEducation(view: EducationView, room?: string,skill?:import('./shared/education').SkillId) {
  actionsEl.hidden = true;
  locationUI.close();
  phone.openEducation(view, room,skill);
}
const entertainmentMenu = homeLifeMenu(actionsEl,showActionMenu,command=>net.entertainment(command),(genre,food,selection)=>food||genre==='youtube'||selection?net.inviteMovie(genre,food,selection):net.social({type:'social_propose',action:'film',item:genre}),
  () => state, () => active, where => phone.open(where), openEducation,id=>net.social({type:'social_propose',action:'consoleTogether',item:id}),()=>phone.open('consoles'),(kind,item,on)=>net.favoriteFood(kind,item,on),command=>net.mediaMark(command));
let nearbyConversationUntil=0;
const socialInvite=createSocialOffer(document.querySelector<HTMLElement>('#social-invite')!,command=>net.social(command),taskNow);
const invites = movieInvite(document.querySelector<HTMLElement>('#movie-invite')!,
  (id,accept)=>net.answerMovie(id,accept),id=>net.withdrawMovie(id));
const feedback = needFeedback(document.querySelector<HTMLElement>('#need-gain')!);
const bowlingUI=createBowlingUI(document.querySelector<HTMLElement>('#manual-bowling')!,()=>active,command=>net.bowlingRoll(command),()=>net.social({type:'social_propose',action:'venueBowling',manual:true}),()=>{if(active){const task=tasks.get(active);if(task)net.cancelTask(task.taskId);}});
const hockeyUI=createHockeyUI(document.querySelector<HTMLElement>('#manual-hockey')!,()=>active,command=>net.hockeyMove(command),()=>net.social({type:'social_propose',action:'venueHockey',manual:true}),()=>{if(active){const task=tasks.get(active);if(task)net.cancelTask(task.taskId);}});
const poolUI=createPoolUI(document.querySelector<HTMLElement>('#manual-pool')!,()=>active,command=>net.poolShot(command),()=>net.social({type:'social_propose',action:'venueBilliards',manual:true}),()=>{if(active){const task=tasks.get(active);if(task)net.cancelTask(task.taskId);}});
const tableUI=createTableUI(document.querySelector<HTMLElement>('#manual-table')!,()=>active,command=>net.tableAction(command),m=>net.social(m.game==='gladiator'?{type:'social_propose',action:'venueGladiator',manual:true}:m.game==='dance'?{type:'social_propose',action:'venueDance',manual:true}:m.game==='archery'?{type:'social_propose',action:'venueArchery',manual:true}:m.game==='gallery'?{type:'social_propose',action:'venueGallery',manual:true}:m.game==='darts'?{type:'social_propose',action:m.item==='arena-darts'?'venueDarts':'leisureTogether',item:m.item==='arena-darts'?undefined:m.item,manual:true}:{type:'social_propose',action:'venueJenga',manual:true}),()=>{if(active){const task=tasks.get(active);if(task)net.cancelTask(task.taskId);}});
const connectionNotice=document.createElement('section');
connectionNotice.className='connection-notice';
connectionNotice.hidden=true;
connectionNotice.setAttribute('aria-label',"Восстановление связи");
const connectionText=document.createElement('div');
connectionText.setAttribute('role','status');
const connectionTitle=document.createElement('strong');
const connectionDetail=document.createElement('small');
connectionDetail.textContent="Действия временно недоступны. Прогресс хранится на сервере.";
connectionText.append(connectionTitle,connectionDetail);
const connectionRetry=document.createElement('button');
connectionRetry.type='button';
connectionRetry.textContent="Повторить";
connectionRetry.addEventListener('click',()=>net.retryNow());
connectionNotice.append(connectionText,connectionRetry);
document.body.append(connectionNotice);

const net = new LiveConnection({
  onConnectionPhase(phase){
    if(phase==='offline'||phase==='connecting')diagnostics.event(phase);
    const show=!!active&&phase!=='ready'&&phase!=='stopped';
    connectionNotice.hidden=!show;
    app!.inert=show;
    if(show){
      connectionTitle.textContent=phase==='offline'?"Нет интернета":phase==='connecting'?"Подключаемся к дому…":"Восстанавливаем связь…";
      connectionRetry.disabled=phase==='connecting'||phase==='offline';
    }
  },
  onReady(role, household, players, residentialPreview) {
    world?.setResidentialPreview(residentialPreview===true);
    diagnostics.event('ready');
    if(state&&household.householdGeneration&&state.householdGeneration!==household.householdGeneration){location.reload();return;}
    gameSettingsStatus={resetAvailable:false};
    photoSession++;photoPanel.hidden=true;
    const reconnecting=active===role;
    selectedDesktopFurnitureId=null;
    active = role;
    gameAudio.setPlaying(true);
    gameAudio.setPaused(false);
    state = household;
    // Resolve a delivery whose acknowledgement was interrupted using the
    // authoritative sequence. Unaccepted orders keep their unsent basket.
    if(deliverySequence!==null&&(deliveryRole!==role||household.world.sequence[role]<=deliverySequence))rejectDelivery();
    thoughts.onReady(role);
    displayClock.reset(gameMinutes(household.clock), performance.now());
    online = players;
    timeStatus = { multiplier: 1, shiftVotes: [], sleepers: {}, paused: false, pauseRequestedBy: null };
    taskPauseStart = null;
    taskPauseTotal = 0;
    renderPause();
    tasks.clear();
    waitingTasks.clear();
    drawTaskPanel();
    toggleNeeds(false);
    phone.close();
    skillsPanel.close();
    authEl.hidden = true;
    mapBtn.disabled = false;
    skillsBtn.disabled = false;
    phoneBtn.disabled = false;
    petsBtn.disabled = false;
    actionsEl.hidden = true;
    world.setActive(role);
    render(true);showToday(household);
    if(reconnecting){notifications.resolve('disconnect');notify('Связь восстановлена',{title:'Снова вместе',kind:'success',key:'reconnect'});}
    const unread=unreadMessages(household,role);if(unread.length)notify('Непрочитанных: '+unread.length,{title:'Семейная переписка',target:'messages',key:'family-message'});
    const contactUnread=unreadContacts(household,role),storyNews=readyLifeStoryNews(household,role);if(contactUnread.length||storyNews.length){const contact=contactUnread.length+storyNews.length===1?(contactUnread.length?{id:contactUnread[0].contact,channel:contactUnread[0].channel}:{id:storyNews[0].contact,channel:'sms' as const,storyId:storyNews[0].id}):undefined;notify('Сообщения и звонки: '+contactUnread.length+' · Новости друзей: '+storyNews.length,{title:'Близкие',target:'contacts',key:'contact-inbox',kind:'info',contact});}
    const encounter=activeEncounterPrompt(household,role);if(encounter)notify(encounterContent(encounter).text,{title:contactProfile(encounter.contact).name+' · хочет поговорить',target:'contacts',kind:'info',key:'encounter:'+encounter.id,contact:{id:encounter.contact,channel:'visit'}});
    for(const channel of ['sms','mail'] as const){const unread=unreadWorkMessages(household,role,channel);if(unread.length)notify('Непрочитанных: '+unread.length,{title:channel==='sms'?'Рабочие СМС':'Рабочая почта',target:channel==='sms'?'workSms':'workMail',key:'work-message:'+channel});}
  },
  onAlbumImage(id,jpeg){phone.albumImage(id,jpeg);},
  onAlbumError(reason,id){phone.albumError(reason,id);notify(reason,{title:'Фотоальбом',kind:'warning'});},
  onGameSettings(packet){
    const old=gameSettingsStatus.reset;
    gameSettingsStatus={resetAvailable:packet.resetAvailable,reset:packet.reset};
    if(packet.reset&&active&&packet.reset.from!==active&&old?.id!==packet.reset.id){
      phone.open('gameSettings');notify('Партнёр предлагает начать игру заново.');
    }else phone.refresh();
  },
  onSnapshot(household) {
    if (!state || household.revision >= state.revision) {
      const achievements=state&&active?progressNotices(state,household):[];
      const purchases=state&&active?familyPurchaseNotices(state,household):[];
      const meetings=state&&active?socialNotices(state,household,active):[];
      const partnerRide=state&&active?partnerRideNotice(state,household,active):undefined;
      const changedDay=state?.clock.day!==household.clock.day;
      const beforeWalk=state?.world.districtDogWalk, nextWalk=household.world.districtDogWalk;
      const walkChanged=beforeWalk?.id!==nextWalk?.id || beforeWalk?.returning!==nextWalk?.returning;
      const healthMessages:string[]=[];
      if(state&&active){const before=humanHealth(state,active).illness,after=humanHealth(household,active).illness;if(!before&&after)healthMessages.push('Недомогание · открой «Добрый доктор»');else if(before&&!after)healthMessages.push('Ты выздоровел(а)!');for(const id of PET_IDS){const old=petHealth(state,id).illness,next=petHealth(household,id).illness;if(!old&&next)healthMessages.push(PETS[id].name+' плохо себя чувствует');else if(old&&!next)healthMessages.push(PETS[id].name+' выздоровел');}}
      const incoming=active?unreadMessages(household,active).filter(x=>x.id>=(state?.familyMessages?.nextId??1)):[];
      const contactIncoming=active?unreadContacts(household,active).filter(e=>e.id>=(state?.contactInbox?.nextId??1)):[];
      const encounter=active?activeEncounterPrompt(household,active):undefined,priorEncounter=state&&active?activeEncounterPrompt(state,active):undefined;
      if(priorEncounter&&priorEncounter.id!==encounter?.id)notifications.resolve('encounter:'+priorEncounter.id);
      const storyIncoming=active?newLifeStoryNews(state??undefined,household,active):[];
      if(state&&active){const current=new Set(readyLifeStoryNews(household,active).map(n=>n.key));for(const n of readyLifeStoryNews(state,active))if(!current.has(n.key))notifications.resolve(n.key);const unreadIds=new Set(unreadContacts(household,active).map(e=>e.id));for(const e of unreadContacts(state,active))if(!unreadIds.has(e.id))notifications.resolve('contact-incoming:'+e.id);}
      const workIncoming=active?unreadWorkMessages(household,active).filter(m=>m.id>=(state?workMailbox(state,active!).nextId:1)):[];
      if(state&&active&&(incoming.length||contactIncoming.some(e=>e.channel==='sms')||storyIncoming.length||workIncoming.some(m=>m.channel==='sms')))gameAudio.playMessageSound();
      state = household;
      if(active&&household.world.places[active]!=='home')closeCatPlay();
      render();
      if(walkChanged)drawTaskPanel();
      if(incoming.length&&!phone.messagingOpen()){const last=incoming.at(-1)!;notify(last.text.slice(0,100),{title:'Сообщение · '+names[last.from],target:'messages',key:'family-message:'+last.id});}
      for(const e of contactIncoming)notify(e.invitation?.status==='offered'?invitationText(e.contact,e.invitation):incomingContent(e).text,{title:contactProfile(e.contact).name+(e.channel==='call'?' · звонок':' · СМС'),target:'contacts',key:'contact-incoming:'+e.id,kind:'info',contact:{id:e.contact,channel:e.channel}});
      if(encounter&&encounter.id!==priorEncounter?.id)notify(encounterContent(encounter).text,{title:contactProfile(encounter.contact).name+' · хочет поговорить',target:'contacts',kind:'info',key:'encounter:'+encounter.id,contact:{id:encounter.contact,channel:'visit'}});
      for(const n of storyIncoming)notify(n.text,{title:contactProfile(n.contact).name+' · новости',target:'contacts',key:n.key,kind:'info',contact:{id:n.contact,channel:'sms',storyId:n.id}});
      for(const m of workIncoming)if(!phone.workMessagingOpen())notify(workContent(m)[0],{title:m.name,target:m.channel==='sms'?'workSms':'workMail',key:'work-message:'+m.channel+':'+m.id});
      for(const notice of [...achievements,...purchases,...meetings])notifications.push(notice);
      if(partnerRide)notifications.push(partnerRide);
      if(changedDay)showToday(household);
      for(const message of healthMessages)notify(message);
      marketUI.refresh(household);
      jobsUI.refresh(household);
    }
  },
  onOnline(players) {
    online = players;
    renderPause();
    render();
    if (state) jobsUI.refresh(state);
  },
  onTimeStatus(status) {
    const before = timeStatus.sleepers;
    timeStatus = status;
    if (status.paused && taskPauseStart === null) taskPauseStart = performance.now();
    if (!status.paused && taskPauseStart !== null) {
      taskPauseTotal += performance.now() - taskPauseStart;
      taskPauseStart = null;
    }
    world?.setPaused(Boolean(status.paused));
    renderPause();
    if (active && world) {
      for (const role of ['vlad', 'alina'] as const) {
        if (Boolean(before[role]) !== Boolean(status.sleepers[role]))
          world.showSleep(role, Boolean(status.sleepers[role]));
      }
    }
    render();
    drawTaskPanel();
    if (state) jobsUI.refresh(state);
  },
  onClock(sample) {
    displayClock.sync(sample, performance.now());
    renderClock();
    furnishing.tick();
    world.updateFurnitureDeliveryTime(displayClock.read(performance.now()));
    world.setTimeOfDay(displayClock.read(performance.now()));
  },
  onDisconnect() {
    diagnostics.event('disconnect');
    gameSettingsStatus={resetAvailable:false};phone.refresh();
    resetSceneTransition();
    closeCatPlay();
    bowlingUI.close();hockeyUI.close();poolUI.close();tableUI.close();
    photoSession++;photoPanel.hidden=true;phone.messageRejected();phone.albumError('Соединение прервано. Проверь сохранение после входа.');
    gameAudio.setPlaying(false);
    displayClock.pause(performance.now());
    socialInvite.clear();
    waitingTasks.clear();
    for(const [role,task] of tasks)if(task.paired){world.cancelTimedAction(role);tasks.delete(role);}
    drawTaskPanel();
    renderPause();
  },
  onDistrictDogClock(id,elapsed,running){world.syncDistrictDogClock(id,elapsed,running);},
  onWorldPath(role, place, path, station,careerArrival,walkSpeed,walkMinute) {
    if (!active || world.place !== place) return;
    if(careerArrival){
      const target=path.at(-1);
      const walking=target&&world.runVerifiedPath(role,target,()=>{
        if(role===active&&world.place===place)net.career({type:'career_arrive',...careerArrival});
      });
      if(!walking&&role===active)notify('Не удалось подойти к рабочему месту. Попробуй ещё раз.');
      return;
    }
    const target = stationById(place, station);
    world.runLocationPath(role, path, station, () => {
      if (role === active && target && world.place === place) locationUI.visit(target);
    },walkSpeed,walkMinute);
  },
  onWorldEvent(role, message) {
    if (role===active&&message===GARDEN_RECEIPT)locationUI.gardenPurchased();
    if (role === active && !taskEcho(role,message)) notify(message);
  },
  onBillingEvent(messages) {
    const updates = messages.filter(message => !message.includes(PAYMENT_REMINDER_PREFIX));
    if (!updates.length) return;
    phone.billingMessages(updates);
    for(const message of updates)if(message.startsWith('🎉 Сегодня:')){if(state)showToday(state);}else notify(message,message.includes('Телефон → События')?{important:true}:{});
  },
  onReadyFoodSpoiled(message) {
    notify(message,{title:'Еда испортилась',kind:'warning'});
  },
  onDeliveryArrived() {
    notify('Заказ прибыл. Заберите пакеты у входа в дом.',{title:'Доставка прибыла',kind:'success'});
  },
  onAction(_role, _actionId, message) {
    statusEl.textContent = message;
    if(_role===active&&!taskEcho(_role,message))notify(message);
  },
  onFoodEvent(_role, _action, message) {
    statusEl.textContent = message;
    if(_role===active&&!taskEcho(_role,message))notify(message);
  },
  onStoreEvent(role,message) {
    if(role===active)subtleHaptic('confirm');
    statusEl.textContent=message;
    if(role===active)notify(message,{title:'Покупки и доставка',kind:'success'});
  },
  onJobEvent(_role,_outcome,message) {
    statusEl.textContent=message;
    notify(message,{title:names[_role]+' · '+(_outcome==='started'?'Рабочая смена':'Результат работы'),kind:_outcome==='started'?'info':'success',important:_outcome!=='started',target:'career'});
  },
  onPetEvent(_role, _pet, _action, message) {
    if(_action==='treat'||_action==='fishTreat')world.showPetTreat(_pet);
    statusEl.textContent = message;
    if(_role===active&&!taskEcho(_role,message))notify(message);
  },
  onHomeLeisure(roles, activity, routes) {
    world.setHomeLeisure(roles, activity, routes);
  },
  onStorageEvent(role, station) {
    if (world.place !== 'home') return;
    if (station) world.openStorage(station, role);
    else world.closeStorage(role);
  },
  onTaskStarted(role, taskId, label, durationMs, command, automatic, home, effects, arrivalGroup) {
    const snowId=command.type==='local_activity'?command.action:home?.pair?.item;
    const residentialRest=command.type==='local_activity'&&command.action==='rest'&&!!residentialVisitorSeat(command.station);
    tasks.set(role, { taskId, label, durationMs, automatic, effects, arrivalGroup,snowAction:isSnowAction(snowId)?snowId:undefined,seaAction:isSeaAction(snowId)?snowId:undefined,seaLeader:home?.pair?.from??role, since: home||arrivalGroup!==undefined ? null : taskNow(),
      resortTable:resortRestBase(snowId)==='resortRest'?'resortRest':resortRestBase(snowId)==='resortDining'?'resortDining':resortRestBase(snowId)==='resortCabana'?'resortCabana':undefined,
      lakeFireRest: lakeCampRest(snowId),lakeFireStation:command.type==='local_activity'&&lakeCampRest(snowId)?command.station:undefined,
      residentialRest,resortDrinkMenu: residentialRest||lakeCampRest(snowId)||seaTerraceRestAction(snowId)||['resortTub','resortJacuzzi','resortRest','resortDining','resortCabana'].includes(resortRestBase(snowId)??''),
      fitnessSauna:command.type==='local_activity'&&command.action==='fitnessSauna',agility:command.type==='local_activity'&&isDogAgility(command.action)?command.action:undefined,lakeSwim:command.type==='local_activity'&&command.action==='lakeSwim',resortWater:command.type==='local_activity'&&isResortWaterAction(command.action)||command.type==='together'&&isResortWaterAction(home?.pair?.item),soloLounge:command.type==='act'&&['yardLounge','yardHookahSolo'].includes(command.actionId),pool:['poolFloat','poolSwim'].includes(command.type==='furniture_use'?command.action:home?.pair?.item??''),freeRest:!automatic&&(residentialRest||isFreeLeisureRest(command.type==='local_activity'?command.action:command.type==='act'?command.actionId:command.type==='furniture_use'?command.action:command.type==='together'&&['yardRest','yardHookah','pergolaTogether','gardenBenchTogether144','gardenSwingTogether144'].includes(command.action)?command.action:home?.pair?.item)),paired: command.type==='together'?command:undefined, salonStation:command.type==='local_activity'&&command.action.startsWith('salon')?command.station:undefined,spaStation:command.type==='local_activity'&&command.action.startsWith('spa')?command.station:undefined, isCooking:command.type==='cook',namedMedia:command.type==='movie'&&!!command.selection, question: home?.question, material: command.type === 'study' ? MATERIAL_BY_ID.get(command.material) : undefined });
    if(role===active&&command.type==='together'){actionsEl.hidden=true;phone.close();}
    if (role === active && (command.type === 'study'||command.type==='local_activity'&&command.groupBowling)) phone.close();
    drawTaskPanel();
    syncResidentLook(role);
    const animated = world.startTimedAction(role, command, home,arrivalGroup,durationMs/1000,label.startsWith('Тренер · '));
    statusEl.textContent = names[role] + ': ' + label;
    if(!animated&&role===active&&arrivalGroup!==undefined)net.cancelTask(taskId);
    if (!animated && role === active) notify('Действие началось на сервере, путь анимации пока недоступен');
  },
  onTaskQueue(role, queued){
    waitingTasks.set(role,queued);
    drawTaskPanel();
  },
  onSeaControl(role,taskId,controls){const task=tasks.get(role);if(task?.taskId!==taskId)return;task.seaControls=controls;task.seaPendingUntil=0;world.seaControl(role,controls);updateTaskProgress();},
  onTaskActive(role,taskId,elapsedMs) {
    const task=tasks.get(role);
    if(task?.taskId!==taskId) return;
    task.since=taskNow()-elapsedMs;
    if(seaKitchenRest(task.seaAction))task.drinkUntil=task.since+task.durationMs;
    world.activateHomeTask(role,elapsedMs);
    if(role===active&&task.paired)phone.refreshRelationship();
    if (task.material||task.freeRest||task.namedMedia||task.snowAction||task.seaAction) drawTaskPanel(); else updateTaskProgress();
  },
  onStudyProgress(role, taskId, elapsed, total) {
    const task = tasks.get(role);
    if (task?.taskId !== taskId) return;
    task.studyProgress = { elapsed, total };
    updateTaskProgress();
  },
  onEducationFeedback(taskId, correct, message, question) {
    const task = active && tasks.get(active);
    if (!task || task.taskId !== taskId) return;
    task.answer = { correct, message };
    task.question = question;
    drawTaskPanel();
  },
  onTownReply(message){notify(message);},
  onEducationNotice(message) { if (!computer.educationMessage(message) && !phone.educationMessage(message)) notify(message); },
  onRestDrink(role,taskId,drink,remainingMs){const task=tasks.get(role);if(task?.taskId!==taskId||!task.resortDrinkMenu)return;task.drinkRequestUntil=undefined;task.drinkChoice=drink;task.drinkUntil=taskNow()+remainingMs;const d=seaTerraceRestAction(task.seaAction)?SEA_TERRACE_DRINKS[drink as ResortDrink]:RESORT_DRINKS[drink as ResortDrink];if(task.lakeFireRest&&world.place==='lake'){if(Object.hasOwn(LAKE_MEALS,drink))world.playCampRefreshment(role,drink as LakeMeal,remainingMs>0);}else if(task.resortTable==='resortCabana'&&world.place==='resort'){world.playCabanaRefreshment(role,drink,remainingMs>0);}else if(task.resortTable&&world.place==='resort'&&isResortAction(drink)){world.playResortTableRefreshment(role,drink,remainingMs>0);}else if(task.residentialRest&&world.place.startsWith('residence-')&&residentialMealRecipe(drink)){const recipe=residentialMealRecipe(drink)!;if(remainingMs>0)world.actors[role].playCampMeal(recipe,recipe);else world.actors[role].finishRestDrink();}else if(d&&task.residentialRest&&world.place.startsWith('residence-')){if(remainingMs>0)world.actors[role].playResidentialDrink(d.color,drink as ResortDrink);else world.actors[role].finishRestDrink();}else if(d&&(world.place==='resort'||world.place===SEA_PLACE)){if(remainingMs>0)world.actors[role].playRestDrink(d.color,drink==='coffee'||drink==='tea',drink as ResortDrink);else world.actors[role].finishRestDrink();}updateTaskProgress();},
  onNeedGain(role,label,effects) { feedback.show(role,label,effects); },
  onTvFoodDone(role,taskId){if(tasks.get(role)?.taskId===taskId)world.finishSofaFood(role);},
  onAgilityFeedback(taskId,role,quality){const task=[...tasks.values()].find(t=>t.taskId===taskId);if(task){(task.agilityFeedback??={})[role]=quality??0;if(quality!==undefined)world.releaseAgility(role);updateTaskProgress();}},
  onTableState(match){world.syncArenaTarget(match);world.syncArenaDance(match);world.syncArenaGladiator(match);for(const id of ['manual-bowling','manual-hockey','manual-pool'])if(!document.querySelector<HTMLElement>('#'+id)!.hidden){bowlingUI.close();hockeyUI.close();poolUI.close();break;}tableUI.show(match);},
  onPoolState(match){if(!document.querySelector<HTMLElement>('#manual-table')!.hidden)tableUI.close();if(!document.querySelector<HTMLElement>('#manual-hockey')!.hidden)hockeyUI.close();if(!document.querySelector<HTMLElement>('#manual-bowling')!.hidden)bowlingUI.close();poolUI.show(match);},
  onHockeyState(match){if(!document.querySelector<HTMLElement>('#manual-table')!.hidden)tableUI.close();if(!document.querySelector<HTMLElement>('#manual-pool')!.hidden)poolUI.close();if(!document.querySelector<HTMLElement>('#manual-bowling')!.hidden)bowlingUI.close();hockeyUI.show(match);},
  onBowlingState(match){if(!document.querySelector<HTMLElement>('#manual-table')!.hidden)tableUI.close();if(!document.querySelector<HTMLElement>('#manual-pool')!.hidden)poolUI.close();if(!document.querySelector<HTMLElement>('#manual-hockey')!.hidden)hockeyUI.close();bowlingUI.show(match);},
  onMovieOffer(inviteId,from,genre,food,selection) { invites.show(inviteId,names[from],genre,from===active,food,selection); },
  onMovieOfferClosed(inviteId,message) { invites.close(inviteId);notify(message); },
  onTaskEnded(role, taskId, outcome, message, effects) {
    const previous = tasks.get(role);
    if(role===active&&previous?.taskId===taskId&&previous.paired?.manual){if(previous.paired.action==='venueJenga'||previous.paired.action==='venueDarts'||previous.paired.action==='venueGallery'||previous.paired.action==='venueArchery'||previous.paired.action==='venueDance'||previous.paired.action==='venueGladiator'||previous.paired.action==='leisureTogether')tableUI.complete(outcome==='completed');else if(previous.paired.action==='venueBilliards')poolUI.complete(outcome==='completed');else if(previous.paired.action==='venueHockey')hockeyUI.complete(outcome==='completed');else bowlingUI.complete(outcome==='completed');}
    if(previous?.taskId===taskId)lastTaskNotice.set(role,{message,at:performance.now()});
    if (previous?.taskId === taskId) {
      if (outcome === 'completed') {
        world.finishTimedAction(role);
        feedback.show(role,previous.label,effects);
        statusEl.textContent=message;
        if(role===active&&message.includes('✨ Желание исполнено'))notify(message.slice(message.indexOf('✨ Желание исполнено')),{title:'Желание исполнено',kind:'success'});
        else if(!previous.automatic&&previous.material)notify(previous.material.title,{title:names[role]+' · обучение завершено',kind:'success',important:true,target:'education',key:'study-done:'+taskId});
        else if(role===active&&!previous.automatic)notify(message,{title:'Действие завершено',kind:'success'});
      }
      tasks.delete(role);
      syncResidentLook(role);
      drawTaskPanel();
      if(role===active&&previous.paired)phone.refreshRelationship();
    }
    if (outcome !== 'completed') {
      if (previous?.taskId === taskId) world.cancelTimedAction(role);
      if (previous?.automatic||role!==active) return;
      statusEl.textContent = message;
      notify(message);
    }
  },
  onConversation(from,remainingMs,title){
    nearbyConversationUntil=remainingMs>0?taskNow()+remainingMs:0;
    world.nearbyConversation(from,remainingMs);
    if(remainingMs>0)notify('💬 '+title,{title:'Разговор'});
  },
  onSocialOffer(offer){
    if(!active)return;
    // Keep an unrelated open menu/checkout/phone page intact. A pending
    // invitation stays available through its compact card and the relationship app.
    const otherPanel=(!actionsEl.hidden&&!actionsEl.querySelector('.nearby-talk-menu'))||!!document.querySelector(':is(#phone-overlay,#computer-overlay,#market-overlay,#jobs-overlay,#furnishing-overlay,#furnishing-placement,#map-panel,#pause-sheet,#skills-overlay,#needs-panel,#location-panel,#notice-history,#manual-table,#manual-pool,#manual-hockey,#manual-bowling,#car-ride):not([hidden])');
    if(!actionsEl.hidden&&actionsEl.querySelector('.nearby-talk-menu'))actionsEl.hidden=true;
    socialInvite.set(offer,active,otherPanel);
    phone.refreshOffer();
    phone.refreshRelationship();
  },
  onSocialClosed(id,message,reply){
    socialInvite.clear(id);
    phone.refreshOffer();
    if(reply&&message==='Разговор во время отдыха')world.parkConversation();
    if(message!=='Продолжение разговора')notify(reply?'«'+reply+'»':message);
    phone.refreshRelationship();
  },
  onSocialStart(kind, message) {
    actionsEl.hidden = true;
    const animated = world.playSocial(kind);
    statusEl.textContent = message;
    notify(animated ? message : message + ' · анимация временно недоступна');
  },
  onError(reason,failedDeliverySequence) {
    if(deliverySequence!==null&&failedDeliverySequence===deliverySequence)rejectDelivery();
    bowlingUI.retry();poolUI.retry();tableUI.retry();
    if(phone.messagingOpen())phone.messageRejected();
    if(reason===CAT_BLOCKED||reason===CAT_DESCENDING){
      notify(reason,{title:'Симба мешает',kind:'warning'});
      phone.close();computer.close();
      showActionMenu('🐈 Симба');
      const note=document.createElement('p');note.className='food-empty';note.textContent=reason;actionsEl.append(note);
      const site=state&&catOccupiedPerch(state);
      if(site&&reason===CAT_BLOCKED){
        const button=document.createElement('button');button.type='button';button.className='action-button';button.textContent='🐾 Убрать Симбу';
        button.addEventListener('click',()=>{if(net.yieldSimba(site.key)){actionsEl.hidden=true;notify('Симба освобождает место…');}});actionsEl.append(button);
      }
      return;
    }
    furnishing.reject(reason);
    if(computer.visible) computer.billingMessages([reason]);
    else if (document.querySelector('#phone-overlay:not([hidden])') && !phone.educationMessage(reason))
      phone.billingMessages([reason]);
    locationUI.reject();
    if (!authEl.hidden || reason.includes('Неверный код') || reason.includes('уже занят на другом устройстве') || reason.includes('Доверие устройства истекло')) {
      resetSceneTransition();
      authEl.hidden = false;
      active = null;
      refreshCarRide();
      gameAudio.setPlaying(false);
      mapBtn.disabled = true;
      phoneBtn.disabled = true;
      petsBtn.disabled = true;
        actionsEl.hidden = true;
      authStatusEl.textContent = reason;
    } else {
      notify(reason,{title:'Не удалось выполнить действие',kind:'warning'});
      if (state) {marketUI.refresh(state); jobsUI.refresh(state);} // failed action: re-enable controls
    }
  },
  onStatus(text) {
    if (text.includes('Связь потеряна') && active) {
      notify(text,{title:'Соединение потеряно',kind:'urgent',key:'disconnect'});
      for (const role of tasks.keys()) world.cancelTimedAction(role);
      tasks.clear();
      drawTaskPanel();
      invites.close();
      socialInvite.clear();
      phone.refreshRelationship();
      feedback.clear();
      // A mutation may have succeeded before its acknowledgement was lost.
      // Discard the local placement draft; the next ready snapshot is authoritative.
      furnishing.close();
      computer.close();
      marketUI.close();
      actionsEl.hidden=true;
      locationUI.reject();
      locationUI.close();
      locationUI.closeMap();
    }
    if (!authEl.hidden) authStatusEl.textContent = text;
    statusEl.textContent = text;
  },
});
const furnishing=createFurnishingUI(
  document.querySelector<HTMLElement>('#furnishing-overlay')!,
  document.querySelector<HTMLElement>('#furnishing-placement')!,{
    read:()=>state,
    minute:()=>displayClock.read(performance.now()),
    send:command=>net.furnishing(command),
    start:(item,rotation)=>{
      actionsEl.hidden=true;
      world.beginFurnishingPlacement(item.sku,item.finish,rotation,'x'in item?item:undefined);
    },
    rotate:rotation=>world.turnFurnishingPlacement(rotation),
    cameraMode:pan=>world.setBuildPan(pan),cameraView:top=>world.setBuildView(top),zoom:d=>world.zoomBuild(d),browse:on=>world.browseBuild(on),focusRoom:id=>world.focusBuildRoom(id),focusItem:()=>world.focusBuildItem(),
    movePreview:(x,z,rotation)=>world.moveFurnishingPreview(x,z,rotation),
    preview:valid=>world.setFurnishingValidity(valid),
    cancel:()=>world.endFurnishingPlacement(),
    message:notify,
    useBed:id=>openPurchasedBedActions(id),
    useFurniture:id=>openPurchasedFurnitureActions(id),
  });

function showActionMenu(title: string): void {
  closeCatPlay();locationUI.closeMap();
  const header = document.createElement('div');
  header.className = 'actions-head';
  const heading = document.createElement('strong');
  heading.textContent = title;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close-actions';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Закрыть меню');
  close.addEventListener('click', () => { actionsEl.hidden = true; });
  header.append(heading, close);
  actionsEl.replaceChildren(header);
  actionsEl.hidden = false;
  actionsEl.scrollTop = 0;
}


type FriendMenu={id:CloseContactId;role:CharacterId;place:PlaceId;root:HTMLElement;residence?:HTMLElement;ui?:ReturnType<typeof createContactPhone>;key:string};
let friendMenu:FriendMenu|undefined;
// A canvas touch may generate a compatibility click after the action sheet has appeared.
// A genuinely new pointer-down (or keyboard activation) is always allowed.
let friendCanvasClickGuardUntil=0;
document.addEventListener('pointerdown',()=>{friendCanvasClickGuardUntil=0;},{capture:true});
document.addEventListener('click',event=>{
 if(friendCanvasClickGuardUntil>performance.now()&&event.detail>0&&event.target!==document.querySelector('#game-canvas')){
  friendCanvasClickGuardUntil=0;event.preventDefault();event.stopImmediatePropagation();
 }
},{capture:true});
function openFriendActions(id:CloseContactId){
 if(!state||!active||!world)return;
 phone.close();locationUI.close();locationUI.closeMap();locationUI.cancelRoute();showActionMenu(contactProfile(id).name+' · лично');
 const root=document.createElement('section');root.className='friend-world-menu';root.dataset.friendWorld=id;actionsEl.append(root);
 const m:FriendMenu={id,role:active,place:state.world.places[active],root,key:''};friendMenu=m;
 const venueGuest=m.place==='pub'?state.pub?.guests?.some(g=>g.contact===id):m.place==='coffeehouse'?state.coffeehouse?.guests.some(g=>g.contact===id):false;
 if(!venueGuest){
  let content=root;if(residentialContact(m.place)===id){m.residence=document.createElement('section');m.residence.className='friend-residence-menu';root.append(m.residence);content=document.createElement('section');root.append(content);}
  m.ui=createContactPhone(content,c=>{const ok=net.familyMessage(c);if(ok&&['guest_beauty','guest_greet','town_walk','town_chat','guest_kitchen','cook','act','console_play'].includes(c.type))actionsEl.hidden=true;return ok;},station=>{if(net.perform(station==='sofa'?'sofaRest':station==='yardTable'?'yardLounge':station==='table'?'tableRest':'pergolaRest'))actionsEl.hidden=true;},station=>{if(state&&active&&net.world({type:'approach',place:state.world.places[active],station}))actionsEl.hidden=true;},true);
  m.ui.render(state,active);m.ui.select(id,'visit');refreshFriendMenu();
 }else refreshFriendMenu();
}

function refreshResidenceMenu(m:FriendMenu,s:GameState){
 const root=m.residence;if(!root)return;
 const r=m.role,id=m.id,task=tasks.get(r),seat=residentialSeatAt(s,r),other=r==='vlad'?'alina':'vlad';
 const at=gameMinutes(s.clock),status=residentialOwnerStatus(s,id),pose=residentialOwnerPose(s,id),prep=activeResidentialPreparation(s,id,at);
 const ready=residentialTalkReady(s,r,id),drinking=!!task&&((task.drinkUntil??0)>taskNow()||(task.drinkRequestUntil??0)>taskNow());
 const tv=residentialTv(s,id);
 const key=JSON.stringify([status.label,status.step.socket,pose?.moving,pose&&pose.seated>=.99,ready,s.characters[r].x,s.characters[r].z,s.characters[r].pose,seat?.reservationKey,residentialSeatAt(s,other)?.reservationKey,task?.taskId,task?.since,drinking,s.world.residentialGatherings?.[id],prep?.item,tv?.program,Math.floor(at/5),s.closeContacts?.bonds[id][r].memories]);
 if(m.key===key)return;m.key=key;
 const open=new Set([...root.querySelectorAll<HTMLDetailsElement>('details[open]')].map(d=>d.dataset.section));root.replaceChildren();
 const text=(tag:'p'|'strong'|'small',label:string)=>{const n=document.createElement(tag);n.textContent=label;return n;};
 const btn=(target:HTMLElement,label:string,fn:()=>void,key:string)=>{const b=document.createElement('button');b.type='button';b.className='action-button';b.dataset.residenceAction=key;b.textContent=label;b.onclick=fn;target.append(b);return b;};
 const fold=(key:string,label:string)=>{const d=document.createElement('details');d.className='contact-reply-card';d.dataset.section=key;d.open=open.has(key);const summary=document.createElement('summary');summary.textContent=label;d.append(summary);root.append(d);return d;};
 root.append(text('strong','В гостях · '+contactProfile(id).name));
 if(!pose||status.presence!=='home'){root.append(text('small','Хозяина сейчас нет дома.'));return;}
 if(task&&(!task.residentialRest||task.since===null)){root.append(text('small','Сначала закончи текущее действие.'));return;}
 if(task?.residentialRest&&seat){
  if(prep)root.append(text('small',status.label+' · подожди на своём месте'));
  else if(ready){root.append(text('small','Вы рядом · можно общаться'));
   if(!drinking){
    const drinks=fold('drinks','☕ Угоститься напитком');
    for(const [drink,d] of Object.entries(RESIDENTIAL_DRINKS))btn(drinks,d.name+' · бесплатно',()=>{if(net.social({type:'resort_rest_drink',taskId:task.taskId,drink:drink as RestRefreshment})){task.drinkChoice=drink as RestRefreshment;task.drinkRequestUntil=taskNow()+3000;actionsEl.hidden=true;drawTaskPanel();}},'drink:'+drink);
    const meals=residentialMealMenu(s,r).filter(d=>!residentialMealDenial(s,r,d.item));
    if(meals.length){const food=fold('meals','🍽 Попросить приготовить еду');for(const d of meals)btn(food,d.name+' · бесплатно',()=>{if(net.social({type:'resort_rest_drink',taskId:task.taskId,drink:d.item})){task.drinkChoice=d.item;task.drinkRequestUntil=taskNow()+3000;actionsEl.hidden=true;drawTaskPanel();}},'meal:'+d.recipe);}
    const bbq=residentialBarbecueOptions(s,r).filter(recipe=>canStartResidentialBarbecue(s,r,recipe));
    if(bbq.length){const grill=fold('bbq','Попросить приготовить на гриле');for(const recipe of bbq)btn(grill,RECIPES[recipe].name,()=>{net.social({type:'residential_bbq',taskId:task.taskId,recipe});},'bbq:'+recipe);}
   }else root.append(text('small','Угощение продолжается.'));
   if(seat.action.includes('television')){
    if(tv)btn(root,'Выключить телевизор',()=>{net.social({type:'residential_tv',taskId:task.taskId,program:'off'});},'tv:off');
    else{const programs=fold('tv','📺 Посмотреть телевизор вместе');for(const program of residentialPrograms(id))btn(programs,RESIDENTIAL_TV[program],()=>{net.social({type:'residential_tv',taskId:task.taskId,program});},'tv:'+program);}
   }
  }else root.append(text('small','Хозяин подходит к вам. Когда сядет рядом, можно будет поговорить.'));
  btn(root,'Встать · выбрать другое место',()=>{if(net.social({type:'social_finish',taskId:task.taskId})){m.key='';}},'stand');
  return;
 }
 const choices=residentialHostChoices(s,r,id);
 if(!choices.ready)root.append(text('small',pose.moving?'Хозяин идёт по дому.':'Подойди или сядь рядом, чтобы поговорить.'));
 if(choices.approach){const point=choices.approach;btn(root,'Подойти и поговорить',()=>{if(net.world({type:'walk',place:m.place,x:point.x,z:point.z}))actionsEl.hidden=true;},'approach');}
 const labels={living:'Посидеть вместе в гостиной',kitchen:'Сесть вместе за стол',yard:'Отдохнуть вместе на террасе'} as const;
 for(const next of choices.seats){const room=next.room as keyof typeof labels;btn(root,labels[room],()=>{if(net.world({type:'local_activity',action:'rest',station:next.reservationKey}))actionsEl.hidden=true;},'seat:'+room);}
}

function refreshFriendMenu(){
 const m=friendMenu;if(!m)return;
 if(actionsEl.hidden||!m.root.isConnected||!state||active!==m.role||state.world.places[m.role]!==m.place){friendMenu=undefined;return;}
 const s=state,r=m.role,id=m.id;
 if(m.ui){const scroll=actionsEl.scrollTop;refreshResidenceMenu(m,s);m.ui.render(s,r);actionsEl.scrollTop=scroll;return;}
 const pub=m.place==='pub',guest=pub?s.pub?.guests?.find(g=>g.contact===id):s.coffeehouse?.guests.find(g=>g.contact===id);
 const seat=pub?pubSeated(s,r):coffeehouseSeated(s,r);
 const at=gameMinutes(s.clock),present=!!guest&&!!seat&&guest.table===seat.table&&(pub?pubPresentGuests(s,seat.table as import('./shared/pub129').PubTableId):coffeehousePresent(s,seat.table as import('./shared/coffeehouseLayout136').CoffeehouseTableId)).some(g=>g.contact===id);
 const last=pub?(s.pub?.talks??[]).filter(t=>t.table===seat?.table&&t.replies.some(reply=>reply.contact===id)).at(-1):s.coffeehouse?.lastTalk?.table===seat?.table&&s.coffeehouse?.lastTalk?.replies.some(reply=>reply.contact===id)?s.coffeehouse.lastTalk:undefined;
 const nextKey=JSON.stringify([guest,seat?.table,present,last,s.world.sequence[r],Math.floor(at/2),s.money,s.contactMailbox?.lifeStories]);
 if(m.key===nextKey)return;m.key=nextKey;
 const root=m.root,scroll=actionsEl.scrollTop,open=new Set([...root.querySelectorAll<HTMLDetailsElement>('details[open]')].map(d=>d.dataset.section));root.replaceChildren();
 const text=(tag:'p'|'strong'|'small',label:string)=>{const n=document.createElement(tag);n.textContent=label;return n;};
 const btn=(target:HTMLElement,label:string,fn:()=>void,disabled=false)=>{const b=document.createElement('button');b.type='button';b.className='action-button';b.textContent=label;b.disabled=disabled;b.onclick=fn;target.append(b);return b;};
 const fold=(key:string,label:string)=>{const d=document.createElement('details');d.className='contact-reply-card';d.dataset.section=key;d.open=open.has(key);const summary=document.createElement('summary');summary.textContent=label;d.append(summary);root.append(d);return d;};
 if(!guest||guest.leaving){root.append(text('p','Друг уже уходит.'));return;}
 if(!present){root.append(text('p',at<guest.arriveAt?'Друг ещё идёт к столику.':'Сядь за столик рядом с другом.'));const station=stationById(m.place,guest.table);if(station)btn(root,'К столику',()=>{actionsEl.hidden=true;locationUI.visit(station);});return;}
 root.append(text('small','За одним столом · '+contactProfile(id).name));
 const sendTopic=(topic:string)=>net.world({type:pub?'pub_talk':'coffeehouse_talk',topic,contact:id,sequence:s.world.sequence[r]});
 const personal=fold('personal','💬 Поговорить с '+contactProfile(id).name);
 for(const topic of pubFriendTopics(id)){const b=btn(personal,topic.question,()=>{sendTopic(topic.id);});b.dataset.friendTopic=topic.id;}
 if(!pub){const coffee=fold('coffee','☕ Разговор за кофе');for(const topic of COFFEEHOUSE_TOPICS){const b=btn(coffee,topic.question,()=>{sendTopic(topic.id);});b.dataset.friendTopic=topic.id;}}
 if(last){const reply=document.createElement('section');reply.className='contact-reply-card';reply.dataset.friendReply='';reply.append(text('strong',last.question));for(const line of last.replies.filter(x=>x.contact===id))reply.append(text('p',contactProfile(id).name+': '+line.text));root.append(reply);}
 if(guest.host===r){
  if(!pub||!pubExtendDenial(s,r,id)){const extend=btn(root,'Остаться ещё на 30 мин',()=>{net.world({type:pub?'pub_extend':'coffeehouse_extend',contact:id,sequence:s.world.sequence[r]});});extend.dataset.friendExtend='';}
  const hasOrder=!!guest.order||'snack' in guest&&!!guest.snack;
  if(!hasOrder)btn(root,'Угостить друга',()=>{actionsEl.hidden=true;locationUI.openFriendOrder(id,guest.table);}).dataset.friendTreat='';
  if(!hasOrder)btn(root,'Завершить встречу',()=>{if(net.world({type:pub?'pub_dismiss':'coffeehouse_dismiss',contact:id,sequence:s.world.sequence[r]}))actionsEl.hidden=true;}).dataset.friendDismiss='';
 }
 btn(root,'Общение всей компанией и меню столика',()=>{const station=stationById(m.place,guest.table);if(station){actionsEl.hidden=true;locationUI.visit(station);}});
 if(readyLifeStoryNews(s,r).some(n=>n.contact===id))btn(root,'Новости друга · обсудить лично',()=>{m.ui=createContactPhone(root,c=>net.familyMessage(c),()=>{},undefined,true);m.ui.render(s,r);m.ui.select(id,'visit');});
 actionsEl.scrollTop=scroll;
}

function appendWorkDrinkShortcut(target:CharacterId):void{
  if(!state||!active||!online.includes(target)||state.world.places[active]!=='home')return;
  const shift=activeHomeWork(state,target);
  if(!shift||shift.homeDevice!=='desktop'||shift.coffeeServed||state.furnishing.soldFixtures?.includes('desk'))return;
  const button=document.createElement('button');button.type='button';button.className='action-button';
  button.dataset.workDrinkShortcut='';button.textContent='☕ Принести напиток';
  button.onclick=()=>{
    if(!state||!active)return;
    const giver=active;
    showActionMenu('☕ Напиток для партнёра');
    const choices=manualWorkDrinkChoices(state,giver);
    const note=document.createElement('p');note.className='food-empty';
    note.textContent=choices.length?'Выбери готовый напиток со стола или приготовь кофе. Работа партнёра не прервётся.':'Нет доступных напитков. Приготовь напиток и оставь на обеденном столе либо купи кофе. Для кофе также учитываются энергия и дневной лимит партнёра.';
    actionsEl.append(note);
    for(const c of choices){
      const b=document.createElement('button');b.type='button';b.className='action-button';b.dataset.workDrinkOption=c.type==='serve_work_drink'?c.recipe:c.blend;
      b.textContent=c.type==='serve_work_drink'?'Принести '+RECIPES[c.recipe].name:'Приготовить и принести '+(c.drink?c.drink+' · ':'')+GROCERIES[c.blend].name;
      b.onclick=()=>{if(net.serveWorkDrink(c))actionsEl.hidden=true;};actionsEl.append(b);
    }
    const back=document.createElement('button');back.type='button';back.className='action-button';back.textContent='← Назад к персонажу';back.onclick=()=>openSocialActions(target);actionsEl.append(back);
  };
  actionsEl.append(button);
}
function canOpenNearbyTalk(target:CharacterId){return !!state&&!!active&&online.includes(target)&&state.world.places[active]===state.world.places[target]&&![active,target].some(r=>state!.characters[r].pose==='sleep'||state!.activeShifts[r]||state!.careers.residents[r].shift);}
function openNearbyTalk(target:CharacterId,returnTo?:()=>void):boolean{
    if(socialInvite.pending){locationUI.close();actionsEl.hidden=true;socialInvite.unfold();return true;}
    if(nearbyConversationUntil>taskNow()){notify('Вы уже разговариваете. Новую тему можно выбрать после завершения.');return false;}
    if(!state||!active||!canOpenNearbyTalk(target)){notify('Партнёр должен быть в сети, рядом и свободен от работы и сна');return false;}
    locationUI.close();
    const me=active;showActionMenu('💬 Разговор с партнёром');
    const header=actionsEl.querySelector<HTMLElement>('.actions-head')!;
    const back=document.createElement('button');back.type='button';back.className='close-actions nearby-back';back.textContent='‹';
    back.setAttribute('aria-label',returnTo?'Назад к предмету':'Назад к совместным действиям');
    back.onclick=returnTo??(()=>openSocialActions(target));header.prepend(back);
    showNearbyTalkMenu(actionsEl,state,me,command=>net.social(command));return true;
}
function appendQuickTalk(target:CharacterId,returnTo?:()=>void){
  if(!canOpenNearbyTalk(target))return;
  const b=document.createElement('button');b.type='button';b.className='action-button';b.dataset.quickTalk='';b.textContent='💬 Разговор рядом · не прерывает занятие';b.onclick=()=>{openNearbyTalk(target,returnTo);};actionsEl.append(b);
}
function openSocialActions(target:CharacterId,group:SocialGroup='talk',action?:string,item?:string):void{
  if(!active||!state||!net.isReady()){notify('Сначала войди в дом');return;}
  if(target===active)return;
  locationUI.close();
  showActionMenu('♡ Вместе с '+names[target]);
  const status=document.createElement('p');status.className='social-partner-status';status.textContent=!online.includes(target)?'Партнёр не в сети':state.world.places[active]!==state.world.places[target]?'Вы в разных локациях':state.characters[target].pose==='sleep'?'Партнёр спит':state.activeShifts[target]||state.careers.residents[target].shift?'Партнёр работает':tasks.has(target)?'Партнёр занят':'Партнёр в сети · в одной локации';actionsEl.append(status);
  appendWorkDrinkShortcut(target);
  appendQuickTalk(target);
  const current=tasks.get(active),partner=tasks.get(target);
  if(world.place==='park'&&current?.paired&&partner?.paired&&current.since!==null&&partner.since!==null&&['picnic','parkSwing'].includes(SOCIAL_BY_ID.get(current.paired.action)?.object??'')&&current.paired.action===partner.paired.action){
    const note=document.createElement('p');note.textContent='Разговаривайте, не прерывая отдых.';actionsEl.append(note);
    // The general nearby conversation below also supports active park sessions.
  }
  const busy=tasks.has(active)||tasks.has(target)?'Кто-то сейчас занят другим действием':undefined;
  if(online.includes(target)&&!tasks.has(active)&&tasks.get(target)?.isCooking){
    const join=document.createElement('button');
    join.type='button';join.className='action-button';join.dataset.socialJoin='';
    join.textContent='Предложить помощь с готовкой';
    join.addEventListener('click',()=>{if(net.social({type:'social_propose',action:'joinCook'}))actionsEl.hidden=true;});
    actionsEl.append(join);
  }
  const heading=document.createElement('p');heading.className='social-list-info';heading.textContent='Совместные занятия · после согласия партнёра';actionsEl.append(heading);
  showSocialMenu(actionsEl,state,active,online.includes(target),busy,command=>net.social(command),group,action,item);
}

let catDragMode=false,catPlayTimer:number|undefined;
let catPlaySender:((choice:{direction:import('./shared/petToys').CatDirection}|{point:{x:number;z:number}})=>void)|undefined;
function closeCatPlay(){catDragMode=false;window.clearTimeout(catPlayTimer);catPlayTimer=undefined;catPlaySender=undefined;const box=document.querySelector<HTMLElement>('#cat-play-controls');if(box)box.hidden=true;}
function openCatPlay(){
 if(!state||!active||!net.isReady()||state.world.places[active]!=='home')return notify('Играть с Симбой можно дома');
 const toys=catManualToys(state.pets.simba);if(!toys.length)return notify('Купи интерактивную игрушку в зоомагазине');
 const root=document.querySelector<HTMLElement>('#cat-play-controls')!;root.replaceChildren();let selected=toys[0].id;
 const head=document.createElement('div');head.className='cat-play-head';const title=document.createElement('strong');title.textContent='🐈 Игра с Симбой';const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Закрыть управление игрушкой');close.onclick=closeCatPlay;head.append(title,close);
 const select=document.createElement('select');select.setAttribute('aria-label','Игрушка Симбы');for(const t of toys){const opt=document.createElement('option');opt.value=t.id;opt.textContent=t.name;select.append(opt);}select.onchange=()=>{selected=select.value;lastPoint=undefined;window.clearTimeout(catPlayTimer);catPlayTimer=undefined;};
 const help=document.createElement('small');help.textContent='Коснись пола рядом с хозяином или выбери стрелку.';
 const drag=document.createElement('button');drag.type='button';drag.className='cat-drag-mode';drag.textContent='Перетаскивание: выкл.';drag.setAttribute('aria-pressed','false');drag.onclick=()=>{catDragMode=!catDragMode;if(!catDragMode){window.clearTimeout(catPlayTimer);catPlayTimer=undefined;}drag.setAttribute('aria-pressed',String(catDragMode));drag.textContent=catDragMode?'Перетаскивание: вкл.':'Перетаскивание: выкл.';help.textContent=catDragMode?'Веди пальцем по полу. Для камеры выключи перетаскивание.':'Коснись пола рядом с хозяином или выбери стрелку.';};
 const pad=document.createElement('div');pad.className='cat-play-pad';let last=-Infinity,lastPoint:{x:number;z:number}|undefined;catPlaySender=choice=>{const now=performance.now();if('point' in choice&&lastPoint&&Math.hypot(choice.point.x-lastPoint.x,choice.point.z-lastPoint.z)<.06)return;if(now-last<1600){if(catDragMode&&'point' in choice){window.clearTimeout(catPlayTimer);const send=catPlaySender;catPlayTimer=window.setTimeout(()=>{if(catPlaySender===send&&catDragMode)send?.(choice);},Math.max(20,1620-(now-last)));}return;}window.clearTimeout(catPlayTimer);catPlayTimer=undefined;const command:CatPlayCommand={type:'cat_play',toy:selected,...choice};if(net.catPlay(command)){last=now;lastPoint='point' in choice?choice.point:undefined;help.textContent='Игрушка перемещается…';for(const child of pad.querySelectorAll('button'))child.disabled=true;setTimeout(()=>{if(!root.hidden){for(const child of pad.querySelectorAll('button'))child.disabled=false;help.textContent='Перемести игрушку снова или дай Симбе поймать её.';}},1600);}};for(const [d,label] of [['west','←'],['north','↑'],['south','↓'],['east','→']] as const){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.catDirection=d;b.setAttribute('aria-label','Игрушка '+label);b.onclick=()=>catPlaySender?.({direction:d});pad.append(b);}
 root.append(head,select,drag,help,pad);actionsEl.hidden=true;root.hidden=false;
}
function openPetActions(pet: PetId | null = null): void {
  locationUI.close();
  if (active && world.place === 'park' && pet === 'verdell') {
    net.world({ type: 'approach', place: 'park', station: 'park-dog' });
    return;
  }
  if (!active || !net.isReady() || !state) {
    notify('Сначала войди в общий дом');
    return;
  }
  showActionMenu(pet ? PETS[pet].emoji + ' ' + PETS[pet].name : '🐾 Наши питомцы');
  renderPetChoices(actionsEl, state, pet,
    (id) => openPetActions(id),
    (id, action) => {
      const sent = net.petAction(id, action);
      if (sent) {
        actionsEl.hidden = true;
        statusEl.textContent = 'Ухаживаем за питомцем…';
      }
      return sent;
    },openCatPlay,active,id=>{actionsEl.hidden=true;furnishing.reposition(id);},()=>{actionsEl.hidden=true;const winter=world.place==='snow-valley',sea=world.place===SEA_PLACE;const station=stationById(sea?SEA_PLACE:winter?'snow-valley':'resort',sea?'sea-pets':winter?'snow-pets':'resort-pets');if(station)locationUI.visit(station);},command=>{
    const sent=net.world(command);
    if(sent&&command.type==='district_dog_start'){actionsEl.hidden=true;world.setFollowPlayer(true);}
    return sent;
  });
  if(pet){appendFeedingInstall(actionsEl,pet);firstGuide('pets');}
}

function appendFeedingInstall(container:HTMLElement,pet:PetId){
  if(!state||!active||state.world.places[active]!=='home')return;
  const current=feedingStation(state.furnishing,pet);
  const items=storedFeeders(state.furnishing,pet);
  if(!items.length)return;
  const group=document.createElement('section');group.className='feeder-install-list';
  const note=document.createElement('p');note.className='pet-note';
  note.textContent='Куплено · установи бесплатно. Корм и прежняя модель сохраняются.';
  group.append(note);
  for(const item of items){
    const button=document.createElement('button');button.type='button';button.className='food-action pet-action feeder-install';
    const name=document.createElement('strong');name.textContent='Установить: '+(feederModel(item.sku)?.name??item.sku).split(' · ')[0];
    const hint=document.createElement('small');hint.textContent='Вместо '+(current.model?.name??'штатной миски').split(' · ')[0];
    button.append(name,hint);
    button.onclick=()=>{if(net.furnishing({type:'furniture_feed_install',id:item.id,expected:current.item?.id}))actionsEl.hidden=true;};
    group.append(button);
  }
  const tabs=container.querySelector('.pet-tabs');if(tabs)tabs.after(group);else container.append(group);
}
function openPetBowlActions(pet: PetId): void {
  locationUI.close();
  if (!active || !state || !net.isReady()) return notify('Сначала войди в общий дом');
  const spec = PETS[pet];
  const servings = state.petBowls[pet];
  const fillings = state.petFood[pet];
  const station=feedingStation(state.furnishing,pet),reserve=feederReserve(state.pets[pet]).length,capacity=station.model?.capacity??0;
  showActionMenu('🥣 '+(station.model?.name??'Миска')+' · '+spec.name);
  const note = document.createElement('p');
  note.className = 'pet-note';
  note.textContent = 'В миске: ' + servings + '/' + PET_BOWL_CAPACITY + ' порции · в запасе: ' + fillings +
    ' насыпаний · пачка за ' + spec.foodPrice + ' ₽ даёт ' + PET_FOOD_REFILLS_PER_PACK +
    ' насыпаний по ' + PET_BOWL_CAPACITY + ' порции.';
  actionsEl.append(note);
  if(capacity||reserve){const status=document.createElement('p');status.className='pet-note';status.textContent='Сухой корм в бункере: '+reserve+'/'+(capacity||'снята с установки')+' насыпаний · '+(capacity?'выдаётся автоматически':'доступен при ручном кормлении');actionsEl.append(status);}
  if(capacity){const load=document.createElement('button');load.className='food-action pet-action';load.textContent='Заполнить кормушку · '+Math.max(0,capacity-reserve)+' мест';load.disabled=reserve>=capacity||dryRefills(state,pet)<=0;load.onclick=()=>{if(net.petAction(pet,'loadFeeder'))actionsEl.hidden=true;};actionsEl.append(load);}
  const refill = document.createElement('button');
  refill.type='button';
  refill.className='food-action pet-action';
  refill.disabled=servings>0 || fillings+reserve<1;
  const name=document.createElement('strong');
  name.textContent='🥣 Насыпать корм · +' + PET_BOWL_CAPACITY + ' порции';
  const hint=document.createElement('small');
  hint.textContent=servings>0 ? 'В миске ещё есть корм — дождись, когда питомец доест.'
    : fillings+reserve<1 ? 'Корм закончился — купи пачку в магазине или в меню питомца.'
    : '−1 насыпание из семейных запасов. Питомец сам подойдёт при сытости 40% и ниже.';
  refill.append(name,hint);
  refill.addEventListener('click',()=>{
    if(net.petAction(pet,'feed')) {actionsEl.hidden=true;statusEl.textContent='Насыпаем корм в миску…';}
  });
  actionsEl.append(refill);
  appendFeedingInstall(actionsEl,pet);
  if(!station.item){
    const guide=document.createElement('p');guide.className='pet-note';
    guide.textContent='Купи миску или кормушку в зоомагазине. Дома в меню питомца нажми «Установить»: штатная миска заменится, корм сохранится. Продать или переставить новую миску можно нажатием на неё.';
    actionsEl.append(guide);
  }
}

function addBedSleepActions(furnitureId?:number):void{
  if(!state||!active)return;
  const sleeping=timeStatus.sleepers[active];
  if(sleeping){
    const wake=document.createElement('button');
    wake.type='button';wake.className='action-button';wake.textContent='☀️ Проснуться';
    wake.addEventListener('click',()=>{if(net.stopSleep())actionsEl.hidden=true;});
    actionsEl.append(wake);
    return;
  }
  for(const [mode,target,label] of [
    ['full',100,'🌙 Спать до 100% · ×2'],
    ['half',50,'💤 Отдых до 50% · ×3'],
  ] as const){
    const button=document.createElement('button');
    button.type='button';button.className='action-button';button.textContent=label;
    button.disabled=state.characters[active].energy>=target;
    button.addEventListener('click',()=>{
      if(net.startSleep(mode,furnitureId))actionsEl.hidden=true;
    });
    actionsEl.append(button);
  }
  const guide=document.createElement('p');
  guide.className='sleep-speed-condition';
  guide.textContent=online.length>1
    ? '⏩ Ускорение ×2 или ×3 включится, когда оба игрока в сети будут спать. Если режимы отличаются — ×2.'
    : '⏩ Ускорение ×2 / ×3 включается автоматически при начале сна.';
  actionsEl.append(guide);
}
const SOFA_TOGETHER:readonly ObjectSocialChoice[]=[
 {action:'sofaTalk',section:'Общение'},{action:'musicTogether',section:'Общение'},{action:'sofaMassage',section:'Нежность'},{action:'sofaLean',section:'Нежность'},{action:'sofaHands',section:'Нежность'},{action:'sofaHug',section:'Нежность'},{action:'cuddle',section:'Нежность'},{action:'sofaKiss',section:'Нежность'},
 {action:'tv',section:'Экран'},{action:'film',section:'Экран'},{action:'youtube',section:'Экран'},{action:'consoleTogether',section:'Экран'},{action:'lesson',section:'Экран'}
];
const TABLE_TOGETHER:readonly ObjectSocialChoice[]=[{action:'tableMeal144'},{action:'tableDrink144'},{action:'eat'},{action:'takeout'},{action:'teaTogether'},{action:'coffeeTogether'},{action:'read'},{action:'eveningTea'},{action:'eveningPlan'}];
const BED_TOGETHER:readonly ObjectSocialChoice[]=[{action:'bedRest'},{action:'breakfastBed'}];
function appendObjectSocial(title:string,choices:readonly ObjectSocialChoice[],back:()=>void,furnitureId?:number){
 if(!state||!active||!choices.length)return;
 const b=document.createElement('button');b.type='button';b.className='action-button';b.dataset.objectSocial='';b.textContent='♡ '+title;
 b.onclick=()=>{
  if(!state||!active)return;
  showActionMenu('♡ '+title);
  const note=document.createElement('p');note.className='social-list-info';note.textContent='Выберите занятие. Оно начнётся после согласия партнёра.';actionsEl.append(note);
  const goBack=document.createElement('button');goBack.className='action-button';goBack.textContent='← Назад к предмету';goBack.onclick=back;actionsEl.append(goBack);
  showObjectSocialMenu(actionsEl,state,active,online.includes(otherPerson(active)),tasks.has(active)||tasks.has(otherPerson(active)),choices,command=>net.social(command),furnitureId);
 };
 actionsEl.append(b);
}
function openPurchasedBedActions(id:number):void{
  if(!state||!active||!net.isReady())return;
  const item=state.furnishing.placed.find(row=>row.id===id);
  if(!item||!isSleepBed(item))return;
  const info=FURNITURE_BY_ID.get(item.sku)!;
  furnishing.close();
  showActionMenu('🛏️ '+info.name);
  const note=document.createElement('p');
  note.className='food-empty';
  note.textContent=info.width>=1.55&&info.shape==='bed'
    ?'Двуспальная: Влад и Алина могут отдыхать одновременно.'
    :'Одно спальное место: второй персонаж должен выбрать другую кровать.';
  actionsEl.append(note);
  if(bedCapacity(item)===2)appendObjectSocial('Вместе в кровати',BED_TOGETHER,()=>openPurchasedBedActions(id),id);
  addBedSleepActions(id);
  const edit=document.createElement('button');
  edit.type='button';edit.className='action-button';
  edit.textContent='🛠️ Переместить или продать кровать';
  edit.addEventListener('click',()=>{actionsEl.hidden=true;furnishing.selectPlaced(id);});
  actionsEl.append(edit);
}
function openPurchasedFurnitureActions(id:number,section:'main'|'food'|'drinks'='main'):void{
  if(!state||!active||!net.isReady())return;
  const item=state.furnishing.placed.find(row=>row.id===id);
  if(!item)return;
  const feeder=feederModel(item.sku);if(feeder&&feedingStation(state.furnishing,feeder.pet).item?.id===id){furnishing.close();openPetBowlActions(feeder.pet);const manage=document.createElement('button');manage.className='action-button';manage.textContent='Переставить или продать';manage.onclick=()=>{actionsEl.hidden=true;furnishing.selectPlaced(id);};actionsEl.append(manage);return;}
  if(isSleepBed(item)){openPurchasedBedActions(id);return;}
  const info=FURNITURE_BY_ID.get(item.sku);
  if(!info)return;
  if(info.shape==='lamp'){
    furnishing.close();showActionMenu(info.emoji+' '+info.name);
    const modes=[['auto','Автоматически вечером'],['off','Выключить'],['soft','Приглушённый свет'],['warm','Тёплый свет']] as const;
    for(const [mode,label] of modes){const b=document.createElement('button');b.type='button';b.className='action-button';b.textContent=((item.lightMode??'auto')===mode?'✓ ':'')+label;b.dataset.lightMode=mode;b.onclick=()=>{if(net.furnishing({type:'furniture_light',id,mode}))actionsEl.hidden=true;};actionsEl.append(b);}
    const edit=document.createElement('button');edit.type='button';edit.className='action-button';edit.textContent='Переместить или продать';edit.onclick=()=>{actionsEl.hidden=true;furnishing.selectPlaced(id);};actionsEl.append(edit);return;
  }
  const supported=availableFurnitureActions(state,active,item);
  const notebookHost=isNotebookDesk(item.sku)&&state.furnishing.placed.find(p=>isNotebookDesk(p.sku))?.id===id;
  if(!supported.length&&!notebookHost){furnishing.selectPlaced(id);return;}
  furnishing.close();
  showActionMenu(info.emoji+' '+info.name);
  const detail=document.createElement('p');
  detail.className='food-empty';
  detail.textContent='Действия доступны на этом предмете в его текущем расположении.';
  actionsEl.append(detail);
  const back=()=>openPurchasedFurnitureActions(id);
  if(section!=='main')actionLink('← Назад к предмету',back);
  if(section==='drinks'){appendFreshDrinks('table',id);appendReadyDrinks('table',id,true);return;}
  if(section==='main'){
  if(['sofa','corner','armchair','chair','bench','ottoman','stool','table','leisure'].includes(info.shape))appendQuickTalk(otherPerson(active),back);
  if(['sofa','corner'].includes(info.shape)&&info.width>=1.8)appendObjectSocial('Вместе на диване',sofaFacesTv(item)?SOFA_TOGETHER:SOFA_TOGETHER.filter(c=>c.section!=='Экран'),back,id);
  if(info.shape==='table'&&info.height>=.63)appendObjectSocial('Вместе за столом',TABLE_TOGETHER,back,id);
  const leisure=leisureAction(item.sku);
  if(leisure&&LEISURE[leisure].paired){const choices:ObjectSocialChoice[]=[{action:'leisureTogether',item:String(id),label:LEISURE[leisure].label+' вдвоём'}];if(item.sku==='oasis-pool')choices.push({action:'poolSwimTogether',item:String(id)});if(item.sku==='leisure-darts')choices.push({action:'leisureTogether',item:String(id),manual:true,label:'Ручная партия · 15 бросков'});appendObjectSocial('Заняться вдвоём',choices,back);}
  const send=(action:FurnitureUseAction,extra?:{book?:import('./shared/homeLife').BookId;genre?:import('./shared/homeLife').Genre})=>{
    const ok=net.furnitureUse({type:'furniture_use',furnitureId:id,action,...extra});
    if(ok)actionsEl.hidden=true;
  };
  const chooseMovie=()=>{
    showActionMenu('🎬 Выбери жанр фильма');
    actionLink('← Назад к предмету',back);
    for(const [genre,label] of Object.entries(GENRES) as [import('./shared/homeLife').Genre,string][]){
      const b=document.createElement('button');
      b.type='button';b.className='action-button';b.textContent=label;
      b.addEventListener('click',()=>send('movie',{genre}));
      actionsEl.append(b);
    }
  };
  const chooseBook=()=>{
    showActionMenu('📚 Выбери книгу');
    actionLink('← Назад к предмету',back);
    for(const [book,details]of Object.entries(BOOKS) as [import('./shared/homeLife').BookId,readonly [string,string,string,number,string]][]){
      const b=document.createElement('button');
      b.type='button';b.className='action-button';b.textContent=details[0];
      b.addEventListener('click',()=>send('read_book',{book}));
      actionsEl.append(b);
    }
  };
  const tableSeat=info.shape==='table'&&info.height>=.63?diningLocation(state,active,id):undefined;
  for(const action of (isNotebookDesk(item.sku)?[]:supported)){
    const b=document.createElement('button');
    b.type='button';b.className='action-button';b.textContent=action==='sofaRest'||action==='tableRest'?FURNITURE_ACTIONS[action]+' · до команды «Встать»':FURNITURE_ACTIONS[action];
    const denial=taskAccessError(state,{type:'furniture_use',furnitureId:id,action})??(['tableRest','tableTalk','tablePlan'].includes(action)&&!tableSeat?.seated?(tableSeat?'Поставь рядом стул лицом к столу':'Освободи подход к столу'):undefined);
    if(denial){b.disabled=true;b.classList.add('action-menu-link');const why=document.createElement('small');why.textContent=denial;b.append(why);}
    b.addEventListener('click',()=>action==='movie'?chooseMovie():action==='read_book'?chooseBook():send(action));
    actionsEl.append(b);
  }
  if(item.sku==='leisure-darts'&&supported.includes('dartsGame')){const b=document.createElement('button');b.type='button';b.className='action-button';b.textContent='🎯 Играть вручную вдвоём · 15 бросков';b.disabled=!online.includes(otherPerson(active));b.onclick=()=>{if(net.social({type:'social_propose',action:'leisureTogether',item:String(id),manual:true}))actionsEl.hidden=true;};actionsEl.append(b);const history=(state.dartsHistory??[]).filter(r=>r.source!=='arena');if(history.length){const p=document.createElement('p');p.className='food-empty';p.textContent='Победы · Влад '+history.filter(r=>r.vlad>r.alina).length+' : '+history.filter(r=>r.alina>r.vlad).length+' Алина';actionsEl.append(p);}}
  if(['sofa','corner','armchair','chair','bench','ottoman','stool'].includes(info.shape)){const seat=info.shape==='sofa'||info.shape==='corner'?'sofa':'officeChair';appendFreshDrinks(seat,id);appendReadyDrinks(seat,id);}
  if(info.shape==='table'&&info.height>=.63){
    actionLink('☕ Чай и кофе',()=>openPurchasedFurnitureActions(id,'drinks'),'Приготовить и выпить здесь · 45 сек.');
    actionLink('🍽️ Готовая еда',()=>openPurchasedFurnitureActions(id,'food'),'Домашние блюда и доставка');
  }
  }
  if(section==='food'&&info.shape==='table'&&info.height>=.63){
    showFoodChoices(actionsEl,'table',state,(type:FoodCommand,recipe)=>{
      const ok=type==='store'
        ? net.world({type:'ready_food_move',kind:'meal',item:recipe})
        : net.food(type,recipe,type==='eat'?id:undefined);
      if(ok)actionsEl.hidden=true;
      return ok;
    }, active!, (kind,item,on)=>net.favoriteFood(kind,item,on));
    showTakeoutChoices(actionsEl,state,product=>{
      const ok=net.eatTakeout(product,id);
      if(ok)actionsEl.hidden=true;
      return ok;
    },product=>{
      const ok=net.world({type:'ready_food_move',kind:'takeout',item:product});
      if(ok)actionsEl.hidden=true;
      return ok;
    },active!, (kind,item,on)=>net.favoriteFood(kind,item,on));
    return;
  }
  if(info.shape==='desk'&&(notebookHost||isDesktopHost(state,item))){
    const pc=document.createElement('button');
    pc.type='button';pc.className='action-button';pc.textContent=isNotebookDesk(item.sku)?'💻 Открыть ноутбук':'💻 Открыть стационарный компьютер';
    pc.addEventListener('click',()=>{
      if(isNotebookDesk(item.sku)){const host=state?.furnishing.placed.find(p=>isNotebookDesk(p.sku));if(host?.id!==id){notify('Ноутбук установлен на другом столе');return;}openComputer('laptop');return;}
      if(!state?.furnishing.soldFixtures?.includes('desk')){notify('Сначала продай старый рабочий стол, чтобы перенести ПК');return;}
      const host=state.furnishing.placed.find(p=>FURNITURE_BY_ID.get(p.sku)?.shape==='desk'&&!isNotebookDesk(p.sku));
      if(host?.id!==id){notify('ПК установлен на другом столе');return;}
      openComputer('desktop',id);
    });
    actionsEl.append(pc);
  }
  const edit=document.createElement('button');
  edit.type='button';edit.className='action-button';edit.textContent='🛠️ Переместить, убрать или продать';
  edit.addEventListener('click',()=>{actionsEl.hidden=true;furnishing.selectPlaced(id);});
  actionsEl.append(edit);
}
/** Every physical computer starts a new desktop view, not the prior overlay. */
function openDrinkInvitation(id:string,seat:'table'|'yardTable'){
  if(!state||!active)return;const a=SOCIAL_BY_ID.get(id);if(!a)return;
  showActionMenu(a.title);
  const reason=!online.includes(otherPerson(active))?'Партнёр пока не в сети':tasks.has(active)||tasks.has(otherPerson(active))?'Сначала завершите текущие действия':socialRestriction(a,state,active);
  const hint=document.createElement('p');hint.className='food-empty';hint.textContent=reason??'Партнёр получит приглашение. После согласия вы выпьете напитки вместе.';actionsEl.append(hint);
  const choices=activityItems(a,state,active);
  if(!reason){
    const select=choices.length?document.createElement('select'):undefined;
    if(select){select.className='food-action';select.setAttribute('aria-label','Выбор кофе');for(const c of choices){const option=document.createElement('option');option.value=c.id;option.textContent=c.label;select.append(option);}actionsEl.append(select);}
    const b=document.createElement('button');b.className='action-button';b.textContent='Пригласить';b.dataset.socialPropose=id;b.onclick=()=>{if(net.social({type:'social_propose',action:id,item:select?.value}))actionsEl.hidden=true;};actionsEl.append(b);
  }
  const back=document.createElement('button');back.className='action-button';back.textContent='← Назад к столу';back.onclick=()=>openActions(seat);actionsEl.append(back);
}
function appendFreshDrinks(seat:DrinkSeat,furnitureId?:number){
  if(!state||!active)return;
  const denial=readyDrinkSeatDenial(state,active,seat,furnitureId);
  const back=()=>furnitureId!==undefined?openPurchasedFurnitureActions(furnitureId):openActions(seat);
  const coffee=actionLink('☕ Приготовить кофе и выпить здесь',()=>{
    if(!state||!active)return;
    showActionMenu('☕ Выбери кофе');
    actionLink('← Назад',back);
    const note=document.createElement('p');note.className='food-empty';note.textContent='Приготовление на кухне, затем 45 секунд отдыха с чашкой.';actionsEl.append(note);
    showCoffeeChoices(actionsEl,state,active,(blend,drink)=>{const sent=net.brewCoffee(blend,drink,seat,furnitureId);if(sent)actionsEl.hidden=true;return sent;});
  },denial??'Сидя · 45 сек.',!!denial);
  coffee.dataset.coffeeHere=seat;
  const tea=actionLink('🍵 Заварить чай и выпить здесь',()=>{if(net.food('cook','blackTeaCup',furnitureId,seat))actionsEl.hidden=true;},denial??'Сидя · 45 сек.',!!denial||!recipeAvailability(state,active,'blackTeaCup').available);
  tea.dataset.teaHere=seat;
}
function appendTableDrinkMenu(seat:'table'|'yardTable'){
  const open=document.createElement('button');open.className='action-button';open.type='button';open.dataset.tableDrinks=seat;open.textContent='☕ Чай и кофе';
  open.onclick=()=>{
    if(!state||!active)return;
    showActionMenu(seat==='table'?'☕ Напитки за столом':'☕ Напитки во дворе');
    const note=document.createElement('p');note.className='food-empty';note.textContent='Готовые напитки берём с обеденного стола. Свежий чай или кофе персонаж приготовит, принесёт сюда и выпьет сидя.';actionsEl.append(note);
    appendReadyDrinks(seat);
    appendFreshDrinks(seat);
    const tea=document.createElement('button');tea.className='action-button';tea.textContent='🍵 Заварить чай и оставить на столе';tea.disabled=!recipeAvailability(state,active,'blackTeaCup').available;tea.onclick=()=>{if(net.food('cook','blackTeaCup'))actionsEl.hidden=true;};actionsEl.append(tea);
    if(online.includes(otherPerson(active))){
      for(const [id,title] of [[seat==='table'?'teaTogether':'yardTea','🍵 Чай вдвоём'],[seat==='table'?'coffeeTogether':'yardCoffee','☕ Кофе вдвоём']] as const){
        const b=document.createElement('button');b.className='action-button';b.textContent=title;b.onclick=()=>openDrinkInvitation(id,seat);actionsEl.append(b);
      }
    }
    const back=document.createElement('button');back.className='action-button';back.textContent='← Назад к столу';back.onclick=()=>openActions(seat);actionsEl.append(back);
  };actionsEl.append(open);
}
function appendReadyDrinks(seat:DrinkSeat,furnitureId?:number,showEmpty=false){if(!state||!active)return;
    const drinks=new Map<RecipeId,number>();for(const batch of state.readyFood){if(batch.kind==='meal'&&batch.storage==='table'&&batch.portions>0&&batch.expiresAt>gameMinutes(state.clock)&&isHomeDrink(batch.item)){const id=batch.item as RecipeId;drinks.set(id,(drinks.get(id)??0)+batch.portions);}}
    if(drinks.size){const heading=document.createElement('p');heading.className='food-empty';heading.textContent='Готовые напитки · взять со стола';actionsEl.append(heading);const denial=readyDrinkSeatDenial(state,active,seat,furnitureId);for(const [id,count] of drinks){actionLink(RECIPES[id].emoji+' '+RECIPES[id].name+' · '+count+' порц.',()=>{if(net.food('eat',id,furnitureId,seat))actionsEl.hidden=true;},denial,!!denial);}}else if(showEmpty){const note=document.createElement('p');note.className='food-empty';note.textContent='На столе нет свежих напитков. Приготовь чай или кофе на кухне.';actionsEl.append(note);}
  }

function openComputer(device:import('./shared/computer').ComputerDevice,furnitureId?:number):void {
  if(!active||!state||!net.isReady())return;
  actionsEl.hidden=true;phone.close();skillsPanel.close();furnishing.close();
  locationUI.close();locationUI.closeMap();toggleNeeds(false);
  if(device==='desktop'){
    selectedDesktopFurnitureId=furnitureId??null;
    if(furnitureId!==undefined)world.focusDesktopFurniture(furnitureId);
  }
  computer.open(device,world.place==='dev-studio');
}
function openDirtyDishes():void{
  if(!state||!active||!net.isReady())return;
  const count=dishCount(state.dirtyDishes);
  showActionMenu('Грязная посуда');
  const note=document.createElement('p');note.className='food-empty';note.textContent='Грязных тарелок: '+count+'. Персонаж соберёт посуду и помоет её у раковины.';actionsEl.append(note);
  const wash=document.createElement('button');wash.className='action-button';wash.textContent='🫧 Собрать и помыть · '+count+' шт.';wash.disabled=!count;wash.onclick=()=>{if(net.perform('kitchenDishes'))actionsEl.hidden=true;};actionsEl.append(wash);
}
function actionLink(label:string,click:()=>void,detail?:string,disabled=false){const b=document.createElement('button');b.type='button';b.className='action-button action-menu-link';b.disabled=disabled;if(detail){const strong=document.createElement('strong');strong.textContent=label;const small=document.createElement('small');small.textContent=detail;b.append(strong,small);}else b.textContent=label;b.onclick=click;actionsEl.append(b);return b;}
function appendAlinaCare(title:string,ids:CareId[],allowWeaker=false){
  if(!state)return;
  const group=document.createElement('details');group.className='home-action-group';const heading=document.createElement('summary');heading.textContent=title+' · '+ids.length;group.append(heading);actionsEl.append(group);
  const effects=careEffects(state);
  for(const id of ids){
    const d=CARE[id],old=effects.find(e=>CARE[e.id].group===d.group);
    const delta=Math.max(0,Math.min(100-careScore(state),d.points-(old?CARE[old.id].points:0)));
    const weaker=!!old&&CARE[old.id].points>d.points;
    const b=document.createElement('button');b.type='button';b.className='action-button';b.dataset.care=id;
    b.textContent=d.label+' · '+d.seconds+' сек. · '+(delta?'+'+delta+'%':weaker?'Эффект уже сильнее':old?'Обновить эффект':'Без прибавки')+' · '+d.hours+' ч.';
    b.disabled=weaker&&!allowWeaker;
    b.onclick=()=>{if(net.entertainment({type:'vanity_care',care:id}))actionsEl.hidden=true;};group.append(b);
  }
}
function openActions(item: ItemId,section:'main'|'cook'|'drinks'|'chores'|'food'='main'): void {
  locationUI.close();
  if (!active || !net.isReady()) {
    notify('Сначала войди в дом');
    return;
  }
  if (item === 'desk') { openComputer('desktop'); return; }
  if(item==='delivery' && state) {
    actionsEl.hidden=true;
    phone.open('delivery');
    return;
  }
  if(item==='vanity'){
    showActionMenu('✨ Туалетный столик');
    if(!state||active!=='alina'){const p=document.createElement('p');p.textContent='Личный столик Алины';actionsEl.append(p);return;}
    const note=document.createElement('p');note.textContent='Ухоженность '+careScore(state)+'% · процедуры действуют по игровым часам';actionsEl.append(note);
    for(const v of state.guestVisits?.items??[])if(isHomeBeautyContact(v.contact)&&v.host==='alina'&&v.phase==='visiting'){const id=v.contact;const h=document.createElement('p');h.textContent='Домашний марафет · '+contactProfile(id).name;actionsEl.append(h);for(const care of Object.keys(HOME_BEAUTY) as HomeBeautyKind[]){const b=document.createElement('button');b.className='action-button';b.dataset.guestBeauty=care;b.textContent=HOME_BEAUTY[care].label+' · бесплатно';b.disabled=!homeBeautyReady(state,active,id);b.onclick=()=>{if(net.familyMessage({type:'guest_beauty',contact:id,care}))actionsEl.hidden=true;};actionsEl.append(b);}}
    appendAlinaCare('Уход за лицом',['skin','hydrate','serum','faceMask','lipCare']);
    appendAlinaCare('Волосы',['brush','hairDry','style','fancy','hairStraight','hairCurl'],true);
    appendAlinaCare('Макияж',['light','evening']);
    appendAlinaCare('Руки и аромат',['handCream','perfume']);return;
  }
  if (item==='bookcase') { entertainmentMenu.library(); return; }
  showActionMenu((item === 'delivery' ? itemNames.delivery : itemNames[item]) +
    (item === 'kitchen' && state ? ' · 🥚 ' + state.pantry.eggs + ' · 🍞 ' + state.pantry.bread : ''));
  if(section!=='main')actionLink('← Назад к предмету',()=>openActions(item));
  if(item==='kitchen'&&state&&active&&section==='main'){
    const count=dishCount(state.dirtyDishes);
    actionLink('🍳 Приготовить еду',()=>openActions(item,'cook'),'Рецепты, продукты и кулинарный навык');
    actionLink('☕ Чай и кофе',()=>openActions(item,'drinks'),'Горячие напитки из запасов');
    actionLink('🧽 Посуда и порядок',()=>openActions(item,'chores'),count?'Грязная посуда: '+count+' шт.':'Грязной посуды нет');
    appendWorkDrinkShortcut(otherResident(active));
    appendObjectSocial('Готовить и убирать вдвоём',[{action:'cook'},{action:'dishes'},{action:'serve'},{action:'breakfastCare'}],()=>openActions(item));
    return;
  }
  if(active&&(item==='table'||item==='kettle'))appendWorkDrinkShortcut(otherResident(active));
  if(state&&active&&(item==='table'||item==='yardTable')&&section==='main')appendTableDrinkMenu(item);
  // On phone screens the cooking list must be the FIRST content after the
  // heading. General hints, washing dishes and collaboration follow below.
  if(state&&active&&(item==='kitchen'&&section==='cook'||item==='grill')){
    showFoodChoices(actionsEl,item,state,(type:FoodCommand,id)=>{
      if(type==='store')return false;
      const sent=net.food(type,id);
      if(sent){actionsEl.hidden=true;statusEl.textContent='Обрабатываем действие…';}
      return sent;
    },active,(kind,item,on)=>net.favoriteFood(kind,item,on));
    if(item==='kitchen')return;
  }
  if(item==='kitchen'&&section==='drinks'&&state&&active){
    actionLink('🍵 Заварить чай и оставить на столе',()=>{if(net.food('cook','blackTeaCup'))actionsEl.hidden=true;},recipeAvailability(state,active,'blackTeaCup').available?'Готовый напиток появится на столе':(recipeAvailability(state,active,'blackTeaCup') as {reason?:string}).reason,!recipeAvailability(state,active,'blackTeaCup').available);
    showCoffeeChoices(actionsEl,state,active,(blend,drink)=>{const sent=net.brewCoffee(blend,drink);if(sent)actionsEl.hidden=true;return sent;},(kind,item,on)=>net.favoriteFood(kind,item,on));return;
  }
  if(item==='basin'&&state&&active==='vlad'){const note=document.createElement('p');note.textContent='Ухоженность '+careScore(state,'vlad')+'% · необязательные процедуры';actionsEl.append(note);for(const id of (Object.keys(CARE) as CareId[]).filter(id=>careRole(id)==='vlad'&&homeCare(id))){const d=CARE[id],b=document.createElement('button');b.className='action-button';const old=careEffects(state,'vlad').find(e=>CARE[e.id].group===d.group);b.textContent=d.label+' · '+(old?'Обновить':'+'+d.points+'%')+' · '+d.hours+' ч.';b.onclick=()=>{if(net.entertainment({type:'vanity_care',care:id}))actionsEl.hidden=true;};actionsEl.append(b);}}
  if(item==='bathtub'&&state&&active==='alina'){
    const note=document.createElement('p');note.textContent='Обычная ванна · 55 сек. / пенная · 75 сек.';actionsEl.append(note);
    for(const id of ['bathSoak','bathFoam'] as const){const b=document.createElement('button');b.className='action-button';b.type='button';b.textContent=ACTIONS[id].label;b.onclick=()=>{if(net.perform(id))actionsEl.hidden=true;};actionsEl.append(b);}
    appendAlinaCare('SPA и уход за телом · ухоженность '+careScore(state)+'%',(Object.keys(CARE) as CareId[]).filter(id=>bathCare(id)&&CARE[id].group==='body'),true);
    appendAlinaCare('Мытьё и восстановление волос',['bathHairWash','bathHairMask','bathHairRitual'],true);return;
  }
  const about=document.createElement('p');
  about.className='food-empty';
  about.textContent=HOME_OBJECT_DETAILS[item];
  actionsEl.appendChild(about);
  if (item === 'kettle') {
    const tea = document.createElement('button');
    tea.type = 'button';
    tea.className = 'action-button';
    tea.textContent = '🍵 Заварить чёрный чай — поставить на стол';
    tea.disabled=!!state&&!!active&&!recipeAvailability(state,active,'blackTeaCup').available;
    tea.addEventListener('click', () => {
      if (net.food('cook','blackTeaCup')) {
        actionsEl.hidden = true;
        statusEl.textContent = '🍵 Завариваем чай…';
      }
    });
    actionsEl.append(tea);
    if(state&&active){for(const id of ['greenTeaCup','fruitTeaCup','lemonHoneyTea','hotChocolate','marshmallowCocoa'] as const){const b=document.createElement('button');const available=recipeAvailability(state,active,id);b.className='action-button';b.textContent=RECIPES[id].name+' · '+(available.available?'Приготовить':available.reason);b.disabled=!available.available;b.onclick=()=>{if(net.food('cook',id))actionsEl.hidden=true;};actionsEl.append(b);}}
    return;
  }
  if (state && (item === 'table' || item === 'yardTable' || item === 'kitchen')) {
    const quantity = item === 'table' ? state.dirtyDishes.table
      : item === 'yardTable' ? state.dirtyDishes.yardTable : dishCount(state.dirtyDishes);
    const note = document.createElement('p');
    note.className = 'food-empty';
    note.textContent = quantity > 0
      ? '🍽️ Грязная посуда: ' + quantity + ' шт. · можно помыть у кухонной раковины'
      : '✨ Грязной посуды нет';
    actionsEl.appendChild(note);
  }

  if(state&&active&&section==='main'){
    const back=()=>openActions(item);
    if(['sofa','table','yardTable','officeChair','pergola','gardenBench','gardenSwing'].includes(item))appendQuickTalk(otherPerson(active),back);
    if(item==='sofa')appendObjectSocial('Вместе на диване',SOFA_TOGETHER,back);
    if(item==='tv')appendObjectSocial('Смотреть и играть вдвоём',SOFA_TOGETHER.filter(c=>['tv','film','youtube','consoleTogether','lesson'].includes(c.action)),back);
    if(item==='table')appendObjectSocial('Вместе за столом',TABLE_TOGETHER.filter(c=>!['teaTogether','coffeeTogether'].includes(c.action)),back);
    if(item==='gardenSwing')appendObjectSocial('Качели вдвоём',[{action:'gardenSwingTogether144'},{action:'gardenWalk'}],back);
    if(item==='gardenBench')appendObjectSocial('Отдых на лавочке',[{action:'gardenBenchTogether144'},{action:'gardenWalk'}],back);
    if(item==='pergola'){appendObjectSocial('Отдых в саду вдвоём',[{action:'pergolaTogether'},{action:'pergolaTea144'},{action:'pergolaCoffee144'},{action:'pergolaDrink144'},{action:'pergolaMeal144'},{action:'pergolaTakeout144'},{action:'gardenWalk'}],back);for(const v of state.guestVisits?.items??[])if(v.phase==='visiting'&&v.station!=='yardTable')actionLink('Поговорить · '+contactProfile(v.contact).name,()=>{actionsEl.hidden=true;phone.openGuest(v.contact);},'Личный разговор в перголе');}
    if(item==='yardTable'){appendObjectSocial('Отдых во дворе вдвоём',[{action:'yardRest'},{action:'yardHookah'}],back);for(const v of state.guestVisits?.items??[])if(v.phase==='visiting'&&v.station==='yardTable')actionLink('Поговорить · '+contactProfile(v.contact).name,()=>{actionsEl.hidden=true;phone.openGuest(v.contact);},'Личный разговор на веранде');}
    if(item==='bed')appendObjectSocial('Вместе в кровати',BED_TOGETHER,back);
    if(item==='grill')appendObjectSocial('Готовить на гриле вдвоём',[{action:'grill'}],back);
  }

  if(state&&(item==='table'||item==='yardTable')&&section==='main'){
    const now=gameMinutes(state.clock),portions=state.readyFood.filter(b=>b.storage==='table'&&b.expiresAt>now&&(item==='yardTable'?b.kind==='meal'&&isGrillRecipe(b.item as RecipeId):b.kind==='takeout'||b.kind==='meal'&&!isGrillRecipe(b.item as RecipeId))).reduce((n,b)=>n+b.portions,0);
    actionLink('🍽️ Готовая еда',()=>openActions(item,'food'),portions?'На столе '+portions+' порц.':'На столе нет свежих блюд');
  }
  if (state && (item === 'delivery' || (item === 'table' || item === 'yardTable')&&section==='food')) {
    showFoodChoices(actionsEl, item, state, (type: FoodCommand, id) => {
      const sent = type==='store'
        ? net.world({type:'ready_food_move',kind:'meal',item:id})
        : net.food(type, id);
      if (sent) {
        actionsEl.hidden = true;
        statusEl.textContent = 'Обрабатываем действие…';
      }
      return sent;
    }, active,(kind,item,on)=>net.favoriteFood(kind,item,on));
  }

  if (item === 'coffeeMaker' && state && active) {
    const destinations=document.createElement('select');destinations.className='food-action';destinations.setAttribute('aria-label','Где выпить кофе');
    const choices:{label:string;seat?:DrinkSeat;id?:number}[]=[{label:'У кофемашины · быстро'}];
    for(const [seat,label] of [['table','За столом'],['sofa','На диване'],['yardTable','На веранде'],['officeChair','В кресле']] as const){
      if(!readyDrinkSeatDenial(state,active,seat))choices.push({label,seat});
    }
    for(const f of state.furnishing.placed){const spec=FURNITURE_BY_ID.get(f.sku);if(!spec)continue;
      const seat:DrinkSeat|undefined=spec.shape==='table'?'table':['sofa','corner'].includes(spec.shape)?'sofa':['armchair','chair','bench','ottoman','stool'].includes(spec.shape)?'officeChair':undefined;
      if(seat&&!readyDrinkSeatDenial(state,active,seat,f.id))choices.push({label:spec.name,seat,id:f.id});
    }
    for(const [i,c] of choices.entries()){const o=document.createElement('option');o.value=String(i);o.textContent=c.label+(c.seat?' · 45 сек.':'');destinations.append(o);}
    const label=document.createElement('p');label.className='food-empty';label.textContent='Где выпить кофе?';actionsEl.append(label,destinations);
    showCoffeeChoices(actionsEl, state, active, (blend,drink) => {
      const destination=choices[Number(destinations.value)];
      const sent = net.brewCoffee(blend,drink,destination.seat,destination.id);
      if (sent) { actionsEl.hidden = true; statusEl.textContent = '☕ Готовим кофе…'; }
      return sent;
    },(kind,item,on)=>net.favoriteFood(kind,item,on));
  }

  if (item === 'table' && state&&section==='food') {
    showTakeoutChoices(actionsEl,state,(id)=>{
      const sent=net.eatTakeout(id);
      if(sent) actionsEl.hidden=true;
      return sent;
    },(id)=>{
      const sent=net.world({type:'ready_food_move',kind:'takeout',item:id});
      if(sent)actionsEl.hidden=true;
      return sent;
    },active??undefined,(kind,item,on)=>net.favoriteFood(kind,item,on));

  }
  if(section==='food')return;
  if (item === 'bed' && state && active) addBedSleepActions();
  if(state&&active&&(item==='yardTable'||item==='table'||item==='sofa')){
    const seat=item;
    const stocked=[...Object.keys(HOME_ALCOHOL),...(active==='vlad'&&seat==='yardTable'?CIGARETTES:[])] as HomeConsumable[];
    for(const id of stocked.filter(id=>state!.pantry[id]>0)){
      const smoke=isCigarette(id);
      for(const seated of seat==='yardTable'?[true,false]:[true]){
        const b=document.createElement('button');b.className='action-button';
        b.textContent=(smoke?'Покурить: ':'Выпить: ')+GROCERIES[id].name.split(' · ')[0]+' · '+(seated?'сидя':'стоя')+' · '+state.pantry[id]+' '+GROCERIES[id].unit;
        b.disabled=!smoke&&homeAlcoholCount(state,active)>=3;
        b.onclick=()=>{if(net.world({type:'home_consumable',item:id,seated,seat}))actionsEl.hidden=true;};actionsEl.append(b);
      }
    }
  }
  if(state&&active&&['sofa','officeChair'].includes(item)){appendFreshDrinks(item as DrinkSeat);appendReadyDrinks(item as DrinkSeat);}
  if(item==='sofa'){const sit=document.createElement('button');sit.className='action-button';sit.textContent='🛋️ Отдохнуть до команды «Встать»';sit.onclick=()=>{if(net.perform('sofaRest'))actionsEl.hidden=true;};actionsEl.append(sit);}
  if(item==='tv'||item==='sofa'){const media=document.createElement('button');media.type='button';media.className='action-button';media.textContent='📺 Телевизор, кино и игры';media.onclick=()=>{showActionMenu('📺 Телевизор');const back=document.createElement('button');back.className='action-button';back.textContent='← Назад';back.onclick=()=>openActions(item);actionsEl.append(back);entertainmentMenu.television();};actionsEl.append(media);}
  if (item === 'table') {
    const study = document.createElement('button');
    study.type = 'button';
    study.className = 'action-button';
    study.textContent = '🎓 Учебная практика';
    study.addEventListener('click', () => openEducation('practice'));
    actionsEl.append(study);
  }
  if (item==='sofa'||item==='officeChair') {
    const books=document.createElement('button');
    books.type='button'; books.className='action-button'; books.textContent='📚 Выбрать книгу';
    books.addEventListener('click', () => entertainmentMenu.library(item === 'officeChair' ? 'officeChair' : undefined));
    actionsEl.append(books);
  }
  for (const [actionId, definition] of Object.entries(ACTIONS)) {
    if (definition.item !== item) continue;
    if (['bedSleep','bedNap','sofaRest','sofaMovie','sofaRead','watchTv','tvMusic','kitchenTea'].includes(actionId)) continue;
    if ('role' in definition && definition.role !== active) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'action-button';
    const now=state?gameMinutes(state.clock):0;
    const freshTable=state?.readyFood.filter(b=>b.storage==='table'&&b.expiresAt>now)
      .reduce((total,b)=>total+b.portions,0)??0;
    const freshFridge=state?.readyFood.filter(b=>b.storage==='fridge'&&b.expiresAt>now)
      .reduce((total,b)=>total+b.portions,0)??0;
    button.textContent = actionId === 'kitchenDishes' && state
      ? definition.label + ' · ' + dishCount(state.dirtyDishes) + ' шт.' :
      actionId==='kitchenLeftovers' ? definition.label+' · '+freshTable+' на столе' :
      actionId==='kitchenServe' ? definition.label+' · '+freshFridge+' в холодильнике' : actionId==='tableRest'?'☕ Посидеть за столом · до команды «Встать»':definition.label;
    if (actionId === 'kitchenDishes') button.disabled = !state || dishCount(state.dirtyDishes) === 0;
    if(actionId==='windowOpen'||actionId==='windowClose')button.disabled=!state||Boolean(state.kitchenWindowOpen)===(actionId==='windowOpen');
    if(actionId==='curtainsOpen'||actionId==='curtainsClose')button.disabled=!state||Boolean(state.kitchenCurtainsClosed)===(actionId==='curtainsClose');
    if (actionId === 'kitchenLeftovers') button.disabled = !state||!freshTable||
      storageUsage(state).fridge>=FRIDGE_CAPACITY;
    if (actionId === 'kitchenServe') button.disabled = !state||!freshFridge||
      readyFoodTableUsage(state)>=TABLE_READY_CAPACITY;
    button.addEventListener('click', () => {
      actionsEl.hidden = true;
      const denial = state && taskAccessError(state, {type:'act', actionId:actionId as ActionId});
      if (denial) {
        phone.open(actionId === 'sofaCall' || actionId === 'sofaScroll' || actionId === 'bedPhone144' || actionId === 'tableTalk' ? 'mobile' : 'internet');
        phone.billingMessages([denial]);
        notify(denial);
        return;
      }
      if (net.perform(actionId as ActionId)) statusEl.textContent = 'Отправляем действие на сервер…';
    });
    actionsEl.appendChild(button);
  }
}

async function initializeWorld(app: HTMLDivElement): Promise<void> {
  try {
    const params = new URLSearchParams(window.location.search);
    diagnostics.configure(batch=>net.diagnosticBatch(batch));
    if(params.get('diagnostics')==='1')diagnostics.setEnabled(true);
    window.addEventListener('error',()=>diagnostics.event('error'));
    window.addEventListener('unhandledrejection',()=>diagnostics.event('rejection'));
    document.addEventListener('visibilitychange',()=>diagnostics.visibilityChanged());
    showStatus('Загружаем 3D-мир…');
    // Overlap the bounded server handshake with all 3D asset loading.
    const previewConfig = readStartupConfig();
    const worldModule = import('./game/World');
    const fpsProbe = params.get('perf') === '1'
      ? await import('./game/PerformanceProbe').then(({ createPerformanceProbe }) => createPerformanceProbe(app))
      : null;
    const modelsStartedMs = performance.now();
    const useBlender = params.get('characters') !== 'procedural';
    const simbaModel=import('./game/SimbaRig').then(({loadSimbaRig})=>loadSimbaRig()).catch(error=>{
      console.warn('Не удалось загрузить модель Симбы',error);
      return undefined;
    });
    showStatus('Загружаем персонажей и питомцев…');
    const residents = useBlender ? import('./game/BlenderCharacter')
      .then(async ({ loadResidents }) => {
        const look=new URLSearchParams(location.search).get('outfit')??'signature';

        return loadResidents(look==='tee'?['alina-tee-upper']:outfitChoices(look),params.get('characters')==='legacy');
      })
      .catch((err: unknown) => {
        console.warn('Не удалось загрузить Blender-модели. Используем встроенные.', err);
        return {};
      }) : Promise.resolve({});
    const [{World}, characters, simbaRig] = await Promise.all([worldModule, residents, simbaModel]);
    showStatus('Обустраиваем ваш дом…');
    const modelsReadyMs = performance.now();
    diagnostics.event('bootAssets',modelsReadyMs-modelsStartedMs,Object.keys(characters).length);
    world = new World(canvas, (id) => {
      if (id === 'vlad' || id === 'alina') openSocialActions(id);
      else if (id === 'verdell' || id === 'simba') openPetActions(id);
      else if (id === 'bowl:verdell' || id === 'bowl:simba') openPetBowlActions(id.slice(5) as PetId);
      else if(id==='dirtyDishes')openDirtyDishes();
      else openActions(id);
    }, (inspection) => {
      const viewport = canvas.getBoundingClientRect();
      const top = topHud.getBoundingClientRect();
      const bottom = (inspection ? bottomHud : bottomBar).getBoundingClientRect();
      const center = viewport.left + viewport.width / 2;
      return {
        top: top.right > center ? (top.bottom - viewport.top) / viewport.height : .08,
        bottom: bottom.left < center ? (bottom.top - viewport.top) / viewport.height : .92,
      };
    }, characters, (now,calls,triangles,scope)=>{
      fpsProbe?.onFrame(now,calls,triangles,scope);
      diagnostics.frame(now,calls,triangles,scope);
      finishSceneTransition(scope,calls);
    }, {
      townContact(id){friendCanvasClickGuardUntil=performance.now()+800;openFriendActions(id);},
      onActivityFocus(focused) { app.classList.toggle('activity-focused', focused); },
      station(id) {
        if (!active) return;
        locationUI.cancelRoute();
        actionsEl.hidden = true;
        locationUI.close(); locationUI.closeMap();
        if (world.place === 'home' && id === HOME_LAPTOP) {
          openComputer('laptop');
          return;
        }
        if (stationById(world.place,id)?.action.kind==='career'&&state?.world.vetVisit?.owner!==active) {
          const shift=state?.careers.residents[active].shift;
          const task=shift?.task;
          if (shift&&task?.phase==='new') {
            const event=WORK_EVENT_BY_ID.get(task.event)!;
            const expected=shift.mode==='remote'?HOME_LAPTOP:event.station;
            if(id===expected) net.career({type:'career_approach',nonce:task.nonce});
            else notify('Текущее поручение · '+CAREERS[shift.career].stations[event.station]);
          } else if (!shift) phone.open('career');
          return;
        }
        const coffeeSeat=state&&world.place==='coffeehouse'?coffeehouseSeated(state,active):undefined;
        if(coffeeSeat?.table===id){const station=stationById('coffeehouse',id);if(station){locationUI.visit(station);return;}}
        const pubSeat=state&&world.place==='pub'?pubSeated(state,active):undefined;
        if(pubSeat?.table===id){const station=stationById('pub',id);if(station){locationUI.visit(station);return;}}
        const seated=state&&cafeSeatAt(state,active);
        if(seated?.id===id){locationUI.visit(seated);return;}
        net.world({ type: 'approach', place: world.place, station: id });
      },
      dismissTap() {
        if(!actionsEl.hidden){actionsEl.hidden=true;return true;}
        if(!locationPanel.hidden){locationUI.close();return true;}
        if(!showcaseChoices.hidden){showcaseChoices.hidden=true;return true;}
        return false;
      },
      pondTap() { notify('Пруд можно обойти по берегу'); },
      toyDragActive(){return catDragMode&&!!catPlaySender&&!document.querySelector<HTMLElement>('#cat-play-controls')!.hidden;},
      toyTap(x,z){if(!catPlaySender||document.querySelector<HTMLElement>('#cat-play-controls')!.hidden)return false;catPlaySender({point:{x,z}});return true;},
      ground(x, z) {
        if (!active) return;
        locationUI.cancelRoute();
        if (net.world({ type: 'walk', place: world.place, x, z })) {
          actionsEl.hidden = true;
          locationUI.close();
          locationUI.closeMap();
        }
      },
    }, simbaRig);
    world.setFurnishingPick((x,z,precise)=>furnishing.setTarget(x,z,precise),id=>{
      if(furnishing.isBrowsing()){furnishing.pickForBuild(id);return;}
      const model=state?.furnishing.placed.find(item=>item.id===id);
      if(model&&isSleepBed(model))openPurchasedBedActions(id);
      else if(model&&model.sku.startsWith('speaker-'))phone.openSpeaker(id);
      else if(model&&model.sku.startsWith('vacuum-'))phone.open('home');
      else if(model&&(FURNITURE_BY_ID.get(model.sku)?.shape==='lamp'||furnitureActionList(model).length))openPurchasedFurnitureActions(id);
      else furnishing.selectPlaced(id);
    });
    if(new URLSearchParams(location.search).get('cameraQA')==='1')canvas.addEventListener('qa-build-open',()=>{if(world.place==='home')furnishing.open('placed');});
    diagnostics.event('bootWorld',performance.now()-modelsReadyMs);
    fpsProbe?.ready(performance.now(), modelsReadyMs - modelsStartedMs,
      useBlender ? `${Object.keys(characters).length}/2 GLB` : 'процедурные');
    const layoutObserver = new ResizeObserver(() => {
      const topEdge=topHud.getBoundingClientRect().bottom;
      const bottomEdge=bottomHud.getBoundingClientRect().top;
      app.style.setProperty('--hud-top', topEdge + 'px');
      app.style.setProperty('--needs-bottom', Math.max(0,Math.ceil(app.getBoundingClientRect().bottom-bottomBar.getBoundingClientRect().top))+'px');
      app.style.setProperty('--camera-height-bottom', Math.max(111,Math.ceil(app.getBoundingClientRect().bottom-bottomEdge+10))+'px');
      app.classList.toggle('camera-height-no-room',bottomEdge-topEdge<112);
      world.refreshViewport();
    });
    for (const area of [canvas, topHud, bottomHud, bottomBar]) layoutObserver.observe(area);
    document.querySelectorAll<HTMLButtonElement>('.person').forEach((button) => {
      button.addEventListener('click', () => {
        if (active && button.dataset.id !== active) {
          openSocialActions(button.dataset.id === 'alina' ? 'alina' : 'vlad');
        } else if (active && state) {
          const s = state.characters[active];
          notify('Навык: ' + Math.round(s.skill) + '% · настроение: ' + Math.round(s.mood) + '%');
        }
      });
    });
    mapBtn.addEventListener('click', () => { photoSession++;photoPanel.hidden=true;actionsEl.hidden = true; phone.close(); locationUI.openMap(); });
    phoneBtn.addEventListener('click', () => {
      photoSession++;photoPanel.hidden=true;
      actionsEl.hidden = true;
      computer.close();
      toggleNeeds(false);
      locationUI.close();
      locationUI.closeMap();
      phone.open();
    });
    petsBtn.addEventListener('click', () => openPetActions());
    document.querySelectorAll<HTMLButtonElement>('[data-role]').forEach((button) => {
      button.addEventListener('click', () => {
        selectedRole = button.dataset.role === 'alina' ? 'alina' : 'vlad';
        document.querySelectorAll('.role-option').forEach((item) =>
          {item.classList.toggle('selected', item === button);item.setAttribute('aria-pressed',String(item===button));},
        );
        document.querySelector<HTMLButtonElement>('.enter-button')!.textContent=selectedRole==='vlad'?'Продолжить за Влада':'Продолжить за Алину';
      });
    });
    window.addEventListener('pagehide', event => { if(event.persisted) net.suspend(); else net.stop(); });
    window.addEventListener('pageshow', event => { if(event.persisted) net.wake(); });
    window.addEventListener('online', () => net.wake());
    window.addEventListener('offline', () => net.offline());
    document.addEventListener('visibilitychange', () => { if(!document.hidden) net.wake(); });

    showStatus('Подключаемся к дому…');
    try{
      const config=await previewConfig;
      if(config!==null){
        localPreviewNoCodes=config.preview;
        publicAdmissionRole=config.admittedRole;
        if(localPreviewNoCodes){
          accessInput.required=false;
          document.querySelector<HTMLLabelElement>('label[for="access-code"]')!.hidden=true;
          accessInput.hidden=true;
          document.querySelector<HTMLElement>('.remember-device')!.hidden=true;

          authStatusEl.textContent='Выбери героя, чтобы вернуться домой';
        }else authStatusEl.textContent='Выбери персонажа и введи личный код';
      }
    }catch{authStatusEl.textContent='Выбери персонажа и введи личный код';}
    document.querySelector<HTMLButtonElement>('.enter-button')!.disabled=false;
    if(publicAdmissionRole){
      accessInput.required=false;accessInput.hidden=true;
      document.querySelector<HTMLLabelElement>('label[for="access-code"]')!.hidden=true;
      document.querySelector<HTMLElement>('.remember-device')!.hidden=true;
      document.querySelectorAll<HTMLButtonElement>('.role-option').forEach(button=>{
        const chosen=button.dataset.role===publicAdmissionRole;
        button.disabled=!chosen;button.classList.toggle('selected',chosen);button.setAttribute('aria-pressed',String(chosen));
      });
      selectedRole=publicAdmissionRole;
      document.querySelector<HTMLButtonElement>('.enter-button')!.textContent='Вернуться домой';
      net.login(publicAdmissionRole,'PUBLIC-COOKIE-SESSION',false);
    }else{
      const remembered = localPreviewNoCodes?null:trustedDevice();
      if (remembered) net.resume(remembered.role, remembered.token);
    }
  } catch (error) {
    console.error(error);
    showStatus('Не удалось открыть игру. Попробуй обновить страницу или использовать другой браузер.');
  }
}

document.querySelector<HTMLFormElement>('#auth-form')!.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!world) return;
  if(publicAdmissionRole){net.login(publicAdmissionRole,'PUBLIC-COOKIE-SESSION',false);return;}
  const code = localPreviewNoCodes?'TEST-LOCAL-NO-CODES':accessInput.value.trim();
  if (!localPreviewNoCodes && code.length < 12) { authStatusEl.textContent = 'Введи полный код персонажа'; return; }
  net.login(selectedRole, code, rememberDevice.checked);
});
/** Android Back / iOS browser Back dismisses gameplay UI before leaving.
 * UI order is deliberately explicit: nested phone screen -> phone home -> world.
 */
installMobileBack({
  root:app,
  isOpen:()=>authEl.hidden && (
    notifications.visible ||
    !document.querySelector<HTMLElement>('#pause-sheet')!.hidden ||
    !document.querySelector<HTMLElement>('#phone-overlay')!.hidden ||
    !document.querySelector<HTMLElement>('#computer-overlay')!.hidden ||
    !document.querySelector<HTMLElement>('#skills-overlay')!.hidden ||
    !document.querySelector<HTMLElement>('#furnishing-overlay')!.hidden ||
    !document.querySelector<HTMLElement>('#furnishing-placement')!.hidden ||
    !marketOverlay.hidden || !jobsOverlay.hidden || !mapPanel.hidden ||
    !locationPanel.hidden || !needsPanelEl.hidden || !actionsEl.hidden ||
    !showcaseChoices.hidden || !showcaseReturn.hidden
  ),
  closeTop:()=>{
    if(notifications.visible){notifications.close();return;}
    const visible=(selector:string)=>!document.querySelector<HTMLElement>(selector)!.hidden;
    if(visible('#pause-sheet')){notify('Пауза общая · для продолжения нажми ▶');return;}
    if(visible('#furnishing-placement')||visible('#furnishing-overlay')){furnishing.close();return;}
    if(visible('#phone-overlay')){phone.back();return;}
    if(visible('#computer-overlay')){computer.close();return;}
    if(visible('#skills-overlay')){skillsPanel.close();return;}
    if(visible('#market-overlay')){marketUI.close();return;}
    if(visible('#jobs-overlay')){jobsUI.close();return;}
    if(visible('#map-panel')){locationUI.closeMap();return;}
    if(visible('#location-panel')){locationUI.close();return;}
    if(visible('#needs-panel')){toggleNeeds(false);return;}
    if(!actionsEl.hidden){actionsEl.hidden=true;return;}
    if(!showcaseChoices.hidden){showcaseChoices.hidden=true;return;}
    if(!showcaseReturn.hidden){focusModel(null);return;}
  }
});

void initializeWorld(app);

document.querySelector<HTMLButtonElement>('#pause-btn')!.addEventListener('click', () => net.togglePause());
