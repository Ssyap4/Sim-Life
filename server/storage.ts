import {validTownLife} from '../src/shared/townLife137';
import {isResidentialPlace} from '../src/shared/residentialHomes';
import {validWorkCare} from '../src/shared/workContext';
import {isGroomAction,GROOM_SERVICES} from '../src/shared/grooming';
import {isHomeDrink} from '../src/shared/food';
import {validTableHistory} from '../src/shared/manualTableGames';
import {validPoolHistory} from '../src/shared/manualPool';
import {validHockeyHistory} from '../src/shared/manualHockey';
import {validBowlingHistory} from '../src/shared/manualBowling';
import {validLibrary,emptyLibrary} from '../src/shared/mediaLibrary';
import {validAlbum} from '../src/shared/familyAlbum';
import {validFamilyMessages,emptyMessages} from '../src/shared/familyMessages';
import {validWorkMessages,emptyWorkMessages} from '../src/shared/workMessages';
import {validFoodTastes} from '../src/shared/foodTastes';
import {validCollections} from '../src/shared/personalCollections';
import {validDailyHistory} from '../src/shared/dailyRoutine';
import {validFamilyLife,initialFamilyLife} from '../src/shared/familyLife';
import {validCloseContacts,initialCloseContacts} from '../src/shared/closeContacts125';
import {validContactMailbox,initialContactMailbox} from '../src/shared/contactPhone125';
import {validCoffeehouse} from '../src/shared/coffeehouseService136';
import {validPub} from '../src/shared/pubService129';
import {validPubPlan} from '../src/shared/socialPlans130';
import {validContactInbox,initialContactInbox} from '../src/shared/contactInbox125';
import {validNpcWorkJournal} from '../src/shared/npcWorkJournal135';
import {validGuestVisits,initialGuestVisits,migrateLegacyPergolaVisits} from '../src/shared/guestVisits125';
import {validMealPlan,initialMealPlan} from '../src/shared/mealPlanning';
import {validWeekendState,initialWeekends} from "../src/shared/weekends";
import {validSalon} from '../src/shared/salon';
import {validBarberBooking} from '../src/shared/barber';
import {validGifts} from '../src/shared/gifts';
import {validVanity} from '../src/shared/vanity';
import {isCloseContactId as validGuestInterestContact} from '../src/shared/closeContacts125';
import {validFurniturePreferences,validEvent} from '../src/shared/petPreferences';
import {validFeeder,feedingStation} from '../src/shared/petFeeders';
import {validTraining,validTrainingAttempt} from '../src/shared/dogTraining';
import { homeToysFor,homeToyApproach } from '../src/shared/pets';
import {validToyExtras,toyOwned} from '../src/shared/petToys';
import { DISTRICT_FLOOR, HOME_WORLD_FLOOR, DISTRICT_SITES, districtArrival, inHomeGrounds, restoreDistrictPosition } from '../src/shared/district';
import { initialRelationship } from '../src/shared/socialLife';
import { INITIAL_AUTONOMY, validAutonomy } from '../src/shared/autonomy';
import { validRelationship } from './society';
import { initialServices } from '../src/shared/services';
import { validBilling } from './services';
import { validWorld } from './locations';
import { floorFor, clockMinutes, initialWorld, placeObstacles, spawn, type PlaceId } from '../src/shared/locations';
import { HOME_FLOOR } from '../src/shared/home';
import { nearestClearPoint, pointIsClear, segmentIsClear } from '../src/game/navigation';
import { petNavigationGeometry } from '../src/game/PetNavigation';
import { randomBytes } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { initialState, points, type CharacterId, type CharacterState, type GameState } from '../src/shared/protocol';
import { EMPTY_MEALS, EMPTY_PANTRY, EMPTY_TAKEOUT } from '../src/shared/food';
import { newCoffeeDaily, COFFEE_CUPS_PER_DAY } from '../src/shared/coffee';
import { isReadyFoodBatch, reconcileReadyFood } from '../src/shared/readyFood';
import { EMPTY_DIRTY_DISHES, validDirtyDishes } from '../src/shared/dirtyDishes';
import { LEDGER_LIMIT } from '../src/shared/economy';
import { validFamilyBudget, restoreFamilyBudget } from '../src/shared/familyBudget';
import { validHomeQuests } from "../src/shared/homeJobQuests";
import { JOBS, isJobId, isHomeJob, HOME_JOBS, validShiftPay } from '../src/shared/jobs';
import { validPetFoodExtras } from "../src/shared/petShop";
import { INITIAL_PETS, INITIAL_PET_FOOD, INITIAL_PET_BOWLS, PET_IDS, PET_ROAM, PET_ROUTINES,
  PET_BOWL_CAPACITY, PET_FOOD_MAX_REFILLS, petDestination, type PetId, type PetState } from '../src/shared/pets';
import { INITIAL_CLOCK, INITIAL_DAILY_NEEDS } from '../src/shared/life';
import { currentCatPerch } from '../src/shared/CatPerches';
import {currentPetEquipment,petBeds,isPetBed,isPetScratcher} from '../src/shared/petFurniture';
import { BOOKS } from '../src/shared/homeLife';
import { migrateEducation, validEducation } from './education';
import {hairEffects} from '../src/shared/hairConsultation';
import {devEffects} from '../src/shared/devWorkspace';
import {devStudioPreparationMinutes,devStudioHelpEffects} from '../src/shared/devStudio';
import {initialFlagship,validFlagship,validStageMark,contractById} from '../src/shared/flagship';
import { recoverCareers, validCareers } from './careers';
import { initialCareers } from '../src/shared/careers';
import { initialComputerLibrary, validComputerLibrary } from '../src/shared/computerGames';
import { emptyFurnishing, isValidFurnishing, type FurnishingState } from '../src/shared/furniture';

export interface ServerFiles {
  dataDir: string;
  access: Record<CharacterId, string>;
  load(): GameState;
  save(state: GameState): void;
}

import { initialHappiness, validHappiness, protectNeeds } from '../src/shared/happiness';

import {validEmotionalHistory} from '../src/shared/emotions';
import {validHealth} from '../src/shared/health';
import {initialDust,validDust} from '../src/shared/homeDust';
import {validCleaning} from '../src/shared/cleaning';
import {migrateSpeakerMounts} from '../src/shared/speakerPlacement';
import {validSpeakers} from '../src/shared/speaker';
import {validVacuum} from '../src/shared/vacuum';
import {validConsoleLibrary} from '../src/shared/consoleCatalog';
// Retired content is stripped only on loading a persisted household, never on live commands.
export function retirePainting(value:unknown):void {
  if(!value||typeof value!=='object'||Array.isArray(value))return;
  const s=value as Record<string,any>;
  const furniture=s.furnishing;
  if(furniture&&typeof furniture==='object'){
    for(const key of ['orders','stored','placed']){
      if(Array.isArray(furniture[key]))furniture[key]=furniture[key].filter((item:any)=>item?.sku!=='hobby-easel');
    }
  }
  const life=s.familyLife;
  if(life&&typeof life==='object'){
    for(const role of ['vlad','alina']){
      const hobbies=life.hobbies?.[role];
      if(hobbies&&typeof hobbies==='object')delete hobbies.painting;
    }
    if(life.displayWorks&&typeof life.displayWorks==='object'){
      for(const [id,work] of Object.entries(life.displayWorks))
        if(work==='paintLandscape'||work==='paintStillLife')delete life.displayWorks[id];
    }
    if(life.event?.id==='creativeDay')delete life.event;
    if(Array.isArray(life.eventHistory))life.eventHistory=life.eventHistory.filter((e:any)=>e?.id!=='creativeDay');
  }
}

import { initialGarden, validGarden } from '../src/shared/garden';

const isValidState = (value: unknown, allowLegacyLayout=false): value is GameState => {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<GameState>;
  if (state.version !== 2 || !Number.isSafeInteger(state.revision) ||
      !Number.isSafeInteger(state.money) || state.money! < 0 ||
      !state.pantry || !state.characters) return false;
  if(state.garden!==undefined&&!validGarden(state.garden))return false;
  if(state.lastCigaretteAt!==undefined&&(!Number.isSafeInteger(state.lastCigaretteAt)||state.lastCigaretteAt<0))return false;
  if(state.dailyAlcohol!==undefined&&(!state.dailyAlcohol||typeof state.dailyAlcohol!=='object'||Array.isArray(state.dailyAlcohol)||!Object.entries(state.dailyAlcohol).every(([role,e])=>['vlad','alina'].includes(role)&&!!e&&Number.isSafeInteger(e.day)&&e.day>=1&&Number.isSafeInteger(e.count)&&e.count>=0&&e.count<=3)))return false;
  if(state.needsFrozen!==undefined&&typeof state.needsFrozen!=='boolean')return false;
  if(state.householdGeneration!==undefined&&(typeof state.householdGeneration!=='string'||!/^[a-f0-9]{32}$/.test(state.householdGeneration)))return false;
  if(state.mealPlan!==undefined&&!validMealPlan(state.mealPlan))return false;
  if(state.weekends!==undefined&&!validWeekendState(state.weekends))return false;
  if(state.familyLife!==undefined&&!validFamilyLife(state.familyLife))return false;
  if(state.closeContacts!==undefined&&!validCloseContacts(state.closeContacts))return false;
  if(state.contactMailbox!==undefined&&!validContactMailbox(state.contactMailbox))return false;
  if(state.contactInbox!==undefined&&!validContactInbox(state.contactInbox))return false;
  if(state.townLife!==undefined&&!validTownLife(state.townLife))return false;
  if(state.npcWorkJournal!==undefined&&!validNpcWorkJournal(state.npcWorkJournal))return false;
  if(state.guestVisits!==undefined&&!validGuestVisits(state.guestVisits)&&!(allowLegacyLayout&&validGuestVisits(state.guestVisits,true)))return false;
  if(state.coffeehouse!==undefined&&!validCoffeehouse(state.coffeehouse))return false;
  if(state.pub!==undefined&&!validPub(state.pub))return false;
  if(state.pubPlan!==undefined&&!validPubPlan(state.pubPlan))return false;
  if(state.speakers!==undefined&&!validSpeakers(state.speakers))return false;
  if(state.vacuum!==undefined&&!validVacuum(state.vacuum))return false;
  if(state.vanity!==undefined&&!validVanity(state.vanity))return false;
  if(state.salon!==undefined&&!validSalon(state.salon))return false;
  if(state.barberBooking!==undefined&&!validBarberBooking(state.barberBooking))return false;
  if(state.gifts!==undefined&&!validGifts(state.gifts))return false;
  if(state.vladCare!==undefined&&!validVanity(state.vladCare,'vlad'))return false;
  if(state.health!==undefined&&!validHealth(state.health))return false;
  if(state.consoleLibrary!==undefined&&!validConsoleLibrary(state.consoleLibrary))return false;
  if(state.homeDust!==undefined&&!validDust(state.homeDust))return false;
  if(state.cleaning!==undefined&&!validCleaning(state.cleaning))return false;
  if(state.kitchenWindowOpen!==undefined&&typeof state.kitchenWindowOpen!=='boolean')return false;
  if(state.kitchenCurtainsClosed!==undefined&&typeof state.kitchenCurtainsClosed!=='boolean')return false;
  if (state.emotionalEvents !== undefined && !validEmotionalHistory(state.emotionalEvents)) return false;
  if (state.happiness !== undefined && !validHappiness(state.happiness)) return false;
  if (state.billing !== undefined && !validBilling(state.billing)) return false;
  if (state.savings !== undefined && !validFamilyBudget(state.savings)) return false;
  if (state.relationship !== undefined && !validRelationship(state.relationship)) return false;
  if(state.gladiatorHistory!==undefined&&!validTableHistory(state.gladiatorHistory,'gladiator'))return false;
  if(state.danceHistory!==undefined&&!validTableHistory(state.danceHistory,'dance'))return false;
  if(state.archeryHistory!==undefined&&!validTableHistory(state.archeryHistory,'archery'))return false;
  if(state.galleryHistory!==undefined&&!validTableHistory(state.galleryHistory,'gallery'))return false;
  if(state.dartsHistory!==undefined&&!validTableHistory(state.dartsHistory,'darts')||state.jengaHistory!==undefined&&!validTableHistory(state.jengaHistory,'jenga'))return false;
  if(state.poolHistory!==undefined&&!validPoolHistory(state.poolHistory))return false;
  if(state.hockeyHistory!==undefined&&!validHockeyHistory(state.hockeyHistory))return false;
  if(state.bowlingHistory!==undefined&&!validBowlingHistory(state.bowlingHistory))return false;
  if (state.mediaLibrary !== undefined && !validLibrary(state.mediaLibrary)) return false;
  if (state.familyAlbum !== undefined && !validAlbum(state.familyAlbum)) return false;
  if (state.familyMessages !== undefined && !validFamilyMessages(state.familyMessages)) return false;
  if (state.workMessages !== undefined && !validWorkMessages(state.workMessages)) return false;
  if (state.foodTastes !== undefined && !validFoodTastes(state.foodTastes)) return false;
  if (state.personalCollections !== undefined && !validCollections(state.personalCollections)) return false;
  if (state.dailyHistory !== undefined && !validDailyHistory(state.dailyHistory)) return false;
  if (state.autonomy !== undefined && !validAutonomy(state.autonomy)) return false;
  if (state.education !== undefined && !validEducation(state.education)) return false;
  if(state.flagship!==undefined&&!validFlagship(state.flagship))return false;
  if (state.careers !== undefined && !validCareers(state.careers)) return false;
  if (state.computerLibrary !== undefined && !validComputerLibrary(state.computerLibrary)) return false;
  if (state.furnishing !== undefined && !isValidFurnishing(state.furnishing)) return false;
  if (state.world !== undefined && !validWorld(state.world)) return false;
  const readBooks = state.readBooks;
  if (readBooks !== undefined && (!readBooks || !(['vlad', 'alina'] as const).every(role => {
    const books = readBooks[role];
    return Array.isArray(books) && books.length <= Object.keys(BOOKS).length &&
      new Set(books).size === books.length && books.every(id => typeof id === 'string' && Object.hasOwn(BOOKS, id));
  }))) return false;
  // A clock was added to existing version-2 households; never reset old saves.
  if (state.clock !== undefined && (!Number.isSafeInteger(state.clock.day) || state.clock.day < 1 ||
      !Number.isSafeInteger(state.clock.minute) || state.clock.minute < 0 ||
      state.clock.minute >= 1440)) return false;
  if (state.coffeeDaily !== undefined && (!state.coffeeDaily ||
    !(['vlad', 'alina'] as const).every(role => {
      const record = state.coffeeDaily?.[role];
      return record && Number.isSafeInteger(record.day) && record.day >= 0 &&
        Number.isSafeInteger(record.cups) && record.cups >= 0 && record.cups <= COFFEE_CUPS_PER_DAY;
    }))) return false;
  if (state.readyFood !== undefined && (!Array.isArray(state.readyFood) || state.readyFood.length > 180 ||
    !state.readyFood.every(isReadyFoodBatch))) return false;
  // Legacy version-2 saves have no dish counter; a missing value migrates to zero.
  if (state.dirtyDishes !== undefined && !validDirtyDishes(state.dirtyDishes)) return false;
  const pantry = state.pantry as Record<string, unknown>;
  const meals = state.meals as Record<string, unknown> | undefined;
  if (!Number.isSafeInteger(pantry.eggs) || Number(pantry.eggs) < 0 ||
      !Number.isSafeInteger(pantry.bread) || Number(pantry.bread) < 0) return false;
  // Older version-2 saves only had eggs and bread; missing catalogue keys are
  // handled by load() without ever discarding their money, skills or progress.
  if (!Object.keys(EMPTY_PANTRY).every((key) => pantry[key] === undefined ||
    Number.isSafeInteger(pantry[key]) && Number(pantry[key]) >= 0 && Number(pantry[key]) <= 99)) return false;
  if (meals !== undefined && (!meals || !Object.keys(EMPTY_MEALS).every((key) =>
    meals[key] === undefined || Number.isSafeInteger(meals[key]) &&
      Number(meals[key]) >= 0 && Number(meals[key]) <= 30))) return false;
  const takeout = state.takeout as Record<string, unknown> | undefined;
  if (takeout !== undefined && (!takeout || !Object.keys(EMPTY_TAKEOUT).every(key =>
    takeout[key] === undefined || Number.isSafeInteger(takeout[key]) &&
      Number(takeout[key]) >= 0 && Number(takeout[key]) <= 40))) return false;
  const shifts = state.shiftDays as Record<string, number> | undefined;
  if (shifts !== undefined && (!shifts ||
      !(['vlad','alina'] as const).every(role =>
        Number.isSafeInteger(shifts[role]) && shifts[role] >= 0))) return false;
  if (state.ledger !== undefined && (!Array.isArray(state.ledger) ||
      state.ledger.length > LEDGER_LIMIT ||
      !state.ledger.every(row => row && Number.isSafeInteger(row.id) && row.id > 0 &&
        Number.isSafeInteger(row.day) && row.day >= 1 &&
        Number.isSafeInteger(row.minute) && row.minute >= 0 && row.minute < 1440 &&
        Number.isSafeInteger(row.amount) && row.amount >= 0 &&
        (row.actor === 'vlad' || row.actor === 'alina' || row.actor === 'family') &&
        (row.kind === 'income' || row.kind === 'expense') &&
        ['groceries','takeout','pets','work','services','education','furniture','clothing','electronics','gifts','loans','test'].includes(row.category) &&
        typeof row.label === 'string' && row.label.length <= 140))) return false;
  const activeShifts=state.activeShifts as Record<string, unknown> | undefined;
  if (activeShifts !== undefined && (!activeShifts || Array.isArray(activeShifts) ||
    Object.keys(activeShifts).some(role => role !== 'vlad' && role !== 'alina') ||
    !Object.entries(activeShifts).every(([role,raw]) => {
      if (!raw || typeof raw !== 'object') return false;
      const shift=raw as Record<string, unknown>;
      if (!isJobId(shift.job)||!validWorkCare(shift.workCare,Number(shift.startedAt),Number(shift.endsAt))) return false;
      if(isHomeJob(shift.job)){
        if(HOME_JOBS[shift.job].owner!==role||!["desktop","laptop"].includes(String(shift.homeDevice))||role==="vlad"&&shift.homeDevice!=="desktop")return false;
        if(shift.homeSpeed!==undefined&&(typeof shift.homeSpeed!=="number"||!(shift.homeDevice==="desktop"?[0,10,18,25]:[0,8,15,22]).includes(shift.homeSpeed)))return false;
      }else if(shift.homeDevice!==undefined||shift.homeSpeed!==undefined)return false;
      if(shift.coffeeServed!==undefined&&(!isHomeJob(shift.job)||typeof shift.coffeeServed!=='boolean'))return false;
      if(shift.servedDrink!==undefined&&(!isHomeJob(shift.job)||shift.homeDevice!=='desktop'||shift.coffeeServed!==true||!isHomeDrink(shift.servedDrink)))return false;
      if(shift.flagship!==undefined&&(!isHomeJob(shift.job)||!validFlagship(state.flagship)||!validStageMark(state.flagship,role as 'vlad'|'alina',shift.job,shift.flagship)))return false;
      if(shift.flagshipSpeed!==undefined&&(!shift.flagship||typeof shift.flagshipSpeed!=='number'||![0,2,4,6,8,10].includes(shift.flagshipSpeed)))return false;
      if(shift.flagshipQuality!==undefined&&(!shift.flagship||!Number.isInteger(shift.flagshipQuality)||Number(shift.flagshipQuality)<0||Number(shift.flagshipQuality)>10))return false;

      const project=shift.flagship?(state.flagship as import('../src/shared/flagship').FlagshipState)[role as 'vlad'|'alina'].project:undefined;
      if(!validHomeQuests(shift,project?{contract:project.contract,stage:project.scores.length}:undefined))return false;
      const devMinutes=project?devStudioPreparationMinutes(state as unknown as import('../src/shared/protocol').GameState,role as 'vlad'|'alina',project.workspace,devEffects(contractById(project.contract)!,project.workspace).minutes)+hairEffects(contractById(project.contract)!,project).minutes-devStudioHelpEffects(project).minutes:0;
      const hours=shift.hours;
      return Number.isSafeInteger(hours) &&
        Number(hours) >= (isHomeJob(shift.job)?2:JOBS[shift.job].hoursMin) &&
        Number(hours) <= (shift.job==='ozon'||shift.job==='wildberries'?16:JOBS[shift.job].hoursMax) &&
        Number.isSafeInteger(shift.startedAt) && Number(shift.startedAt) >= 0 &&
        Number.isSafeInteger(shift.endsAt) &&
        Number(shift.endsAt) === Number(shift.startedAt) + Math.round(Number(hours)*60*(100-Number(shift.homeSpeed??0)-Number(shift.flagshipSpeed??0))/100)+devMinutes &&
        (shift.targetPay === undefined ||
          validShiftPay(shift.job,shift.targetPay));
    }))) return false;
  // Pet fields were introduced after version 2 shipped; old saves may omit them.
  const petData = state.pets as Record<string, PetState> | undefined;
  const petFood = state.petFood as Record<string, number> | undefined;
  const petBowls = state.petBowls as Record<string, number> | undefined;
  const point = (p: { x: number; z: number } | undefined, place: PlaceId = 'home', legacyHome=false) => {
    const { minX, maxX, minZ, maxZ } = String(place)==='street' ? DISTRICT_FLOOR : legacyHome&&place==='home'?HOME_WORLD_FLOOR:floorFor(place);
    return p && Number.isFinite(p.x) && Number.isFinite(p.z) &&
      p.x >= minX - .38 && p.x <= maxX + .38 && p.z >= minZ - .38 && p.z <= (place === 'home' ? maxZ : Math.max(maxZ, 5));
  };
  if (petData !== undefined && (!petData || !PET_IDS.every((id) => {
    const pet = petData[id];
    const validMeter = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;
    const routine = pet?.routine;
    return pet && (pet.groomedUntil===undefined&&pet.groomedService===undefined||Number.isSafeInteger(pet.groomedUntil)&&pet.groomedUntil!>=0&&isGroomAction(pet.groomedService)&&GROOM_SERVICES[pet.groomedService].pet===id) && validFurniturePreferences(pet,id) && (pet.lastEventAt===undefined||Number.isSafeInteger(pet.lastEventAt)&&pet.lastEventAt>=0) && validFeeder(pet,id) && (id==='verdell'?(pet.cleanliness===undefined||validMeter(pet.cleanliness)):pet.cleanliness===undefined) && validTraining(pet,id) && validToyExtras(pet,id) && validPetFoodExtras(pet,id,petFood?.[id]??0,petBowls?.[id]??0) && [pet.satiety, pet.happiness, pet.bond].every(validMeter) &&
      (pet.energy === undefined || validMeter(pet.energy)) && (pet.bladder === undefined || validMeter(pet.bladder)) &&
      (pet.position === undefined || point(pet.position)) && (pet.parkPosition === undefined || point(pet.parkPosition, 'park')||point(pet.parkPosition,'district')||point(pet.parkPosition,'lake')) &&
      (pet.treats===undefined||Number.isSafeInteger(pet.treats.day)&&pet.treats.day>=1&&Number.isSafeInteger(pet.treats.used)&&pet.treats.used>=0&&pet.treats.used<=3) &&
      (pet.favoriteBedId===undefined||Number.isSafeInteger(pet.favoriteBedId)&&pet.favoriteBedId>0) &&
      (routine === undefined || routine && PET_ROUTINES.includes(routine.kind) &&
        Number.isSafeInteger(routine.startedAt) && routine.startedAt >= 0 && Number.isSafeInteger(routine.until) &&
        routine.until > routine.startedAt && Number.isSafeInteger(routine.target) && routine.target >= 0 && routine.target < PET_ROAM.length &&
        routine.route && point(routine.route.from) && Array.isArray(routine.route.path) && routine.route.path.length <= 60 &&
        routine.route.path.every(p => point(p)) &&
        ((routine.kind!=='come'&&routine.kind!=='fetch'&&routine.kind!=='scratch') ||
          routine.target===0 && point(routine.goal) &&
          (routine.kind!=='fetch'||point(routine.fetchPoint) &&
            Number.isFinite(routine.fetchPickupDistance) &&
            Number(routine.fetchPickupDistance)>=0 && Number(routine.fetchPickupDistance)<=40)) &&
        (routine.equipment===undefined||routine.equipment&&
          Number.isSafeInteger(routine.equipment.id)&&routine.equipment.id>0&&
          Number.isFinite(routine.equipment.x)&&Number.isFinite(routine.equipment.z)&&
          [0,1,2,3].includes(routine.equipment.rotation)&&
          (routine.kind==='scratch'&&id==='simba'&&isPetScratcher(routine.equipment.sku)||
          routine.kind==='sleep'&&isPetBed(routine.equipment.sku,id)||routine.kind==='bedTogether'&&id==='verdell'&&routine.equipment.sku==='pet-bed-stairs')&&
          routine.target===0&&point(routine.goal)) &&
        (routine.training===undefined?routine.kind!=='train':id==='verdell'&&validTrainingAttempt(routine.training)&&routine.target===0&&point(routine.goal)&&(routine.kind==='train'||routine.kind==='fetch'&&routine.training.command==='fetch'&&routine.training.success)) &&
        (routine.kind==='event'?validEvent(routine.event,id)&&routine.target<2&&point(routine.goal):routine.event===undefined) &&
        (routine.kind==='bedTogether'?id==='verdell'&&!!routine.dogBed&&(routine.dogBed.assisted===true?!routine.equipment:!!routine.equipment&&routine.dogBed.assisted===undefined)&&(routine.dogBed.awaitingPlacement===undefined||routine.dogBed.assisted===true&&typeof routine.dogBed.awaitingPlacement==='boolean')&&typeof routine.dogBed.joined==='boolean'&&(routine.dogBed.bed==='starter'||Number.isSafeInteger(routine.dogBed.bed)&&routine.dogBed.bed>0)&&point(routine.goal):routine.dogBed===undefined) &&
        (routine.event==='guestGreet'||routine.event==='guestWatch'?!!routine.guestInterest&&validGuestInterestContact(routine.guestInterest.contact)&&Number.isSafeInteger(routine.guestInterest.arrival)&&routine.guestInterest.arrival>=0:routine.guestInterest===undefined) &&
        (routine.guestCaller===undefined||(routine.kind==='come'&&validGuestInterestContact(routine.guestCaller)||id==='verdell'&&routine.kind==='bath'&&routine.guestCaller==='alinaMom')) &&
        (routine.kind!=='bath'||id==='verdell'&&routine.target===0&&point(routine.goal)) &&
        (routine.kind!=='beg'||routine.target<2&&point(routine.goal)) &&
        (routine.kind!=='scratch'||routine.equipment!==undefined) &&
        (routine.guestToy===undefined||routine.kind==="toy"&&!routine.manualToy&&!!routine.guestToy&&validGuestInterestContact(routine.guestToy.contact)&&Number.isSafeInteger(routine.guestToy.arrival)&&routine.guestToy.arrival>=0) &&
        (routine.manualToy===undefined||routine.kind==='toy'&&id==='simba'&&!!routine.manualToy&&['vlad','alina'].includes(routine.manualToy.owner)&&point(routine.manualToy.point)) &&
        (routine.kind!=='toy'||(()=>{const toy=homeToysFor(id)[routine.target];if(!toy||'id' in toy&&!toyOwned(pet,toy.id)||!point(routine.goal))return false;const manual='manual' in toy&&!!toy.manual;if(manual!==!!routine.manualToy)return false;const g=routine.manualToy?{x:routine.manualToy.point.x,z:routine.manualToy.point.z-.39}:homeToyApproach(id,routine.target);return Math.hypot(routine.goal!.x-g.x,routine.goal!.z-g.z)<.03;})()) &&
        (routine.kind!=='perch' || id==='simba' && routine.target===0 &&
          routine.perch && typeof routine.perch.key==='string' &&
          point(routine.perch.approach) && point(routine.perch.surface) &&
          Number.isFinite(routine.perch.surface.y) && routine.perch.surface.y>=.20 &&
          routine.perch.surface.y<=1.5 && Number.isFinite(routine.perch.yaw)));

  }))) return false;
  if (petFood !== undefined && (!petFood || !PET_IDS.every((id) =>
    Number.isSafeInteger(petFood[id]) && petFood[id] >= 0 && petFood[id] <= PET_FOOD_MAX_REFILLS))) return false;
  if (petBowls !== undefined && (!petBowls || !PET_IDS.every(id =>
    Number.isSafeInteger(petBowls[id]) && petBowls[id] >= 0 && petBowls[id] <= PET_BOWL_CAPACITY))) return false;
  return (['vlad', 'alina'] as const).every((role) => {
    const p = state.characters?.[role];
    if (!p) return false;
    return (['hunger', 'energy', 'mood', 'skill'] as const).every((key) =>
      typeof p[key] === 'number' && Number.isFinite(p[key]) && p[key] >= 0 && p[key] <= 100,
    ) && (['hygiene', 'social', 'fun', 'comfort', 'bladder'] as const).every((key) =>
      p[key] === undefined || typeof p[key] === 'number' && Number.isFinite(p[key]) &&
        p[key] >= 0 && p[key] <= 100,
    ) && point(p, state.world?.places[role] ?? 'home',state.world?.districtLayout!==4) &&
      ['idle', 'sit', 'sleep', 'work'].includes(p.pose) && (p.sleepAutomatic===undefined||p.sleepAutomatic===true);
  });
};

const homeObstacles = placeObstacles('home');
const safePetHome = petNavigationGeometry(homeObstacles, HOME_FLOOR);

const previousSeats = [
  { item: 'bed', pose: 'sleep', x: -4.30, z: -1.40 },
  { item: 'desk', pose: 'work', x: 4.58, z: 3.26 },
  { item: 'sofa', pose: 'sit', x: -3.48, z: .66 },
  { item: 'table', pose: 'sit', x: 3.02, z: -.26 },
] as const;

const legacyHomeGrounds=(p:{x:number;z:number})=>p.x>=-9.18&&p.x<=15.34&&p.z>=-7.28&&p.z<=12.06;
function restoreResident(saved: CharacterState, role: CharacterId, place: PlaceId,
  furnishing: FurnishingState, districtLayout: 1 | 2 | 3 | 4 | undefined, gardenInstalled = false): CharacterState {
  const resident = { ...INITIAL_DAILY_NEEDS, ...saved };
  if (String(place)==='street' && (districtLayout===undefined || districtLayout===1)) {
    Object.assign(resident,restoreDistrictPosition(resident,role,districtLayout),{pose:'idle'});
    return resident;
  }
  if(place==='home'&&(districtLayout===2||districtLayout===3)&&!legacyHomeGrounds(resident)){
    const target=districtLayout===2?DISTRICT_SITES.map(site=>districtArrival(site.place,role))
      .sort((a,b)=>Math.hypot(a.x-resident.x,a.z-resident.z)-Math.hypot(b.x-resident.x,b.z-resident.z))[0]:resident;
    const point=nearestClearPoint(target,placeObstacles('district'),floorFor('district'))??spawn('district',role);
    return {...resident,...point,pose:'idle'};
  }
  if (place === 'market'||place==='district'||isResidentialPlace(place)) {
    // Preserve saved positions except where a newly added solid occupies them.
    const point = nearestClearPoint(resident, placeObstacles(place), floorFor(place)) ?? spawn(place, role);
    return { ...resident, x: point.x, z: point.z };
  }
  if (place !== 'home') return resident;
  const movedSeat = previousSeats.find(seat =>
    resident.pose === seat.pose && Math.hypot(resident.x - seat.x, resident.z - seat.z) < .12);
  const nearEntrance = districtLayout===2 && !inHomeGrounds(resident)
    ? DISTRICT_SITES.map(site=>districtArrival(site.place,role))
      .sort((a,b)=>Math.hypot(a.x-resident.x,a.z-resident.z)-Math.hypot(b.x-resident.x,b.z-resident.z))[0]
    : spawn('home',role);
  const point = movedSeat ? points[movedSeat.item]
    : nearestClearPoint(resident, placeObstacles('home', furnishing, undefined, gardenInstalled),
      (districtLayout===undefined || districtLayout===1) && inHomeGrounds(resident) ? HOME_FLOOR : floorFor('home')) ?? nearEntrance;
  return { ...resident, x: point.x, z: point.z };
}

function restorePet(id: PetId, saved: PetState | undefined,
  safeHome = safePetHome, furnishing?: import('../src/shared/furniture').FurnishingState): PetState {
  const pet = { ...INITIAL_PETS[id], ...saved };
  // Old positions or animation routes may now graze an enlarged pet collider,
  // or refer to a bowl/bench/roaming stop removed from the current layout.
  // Repair only the spatial data; never reset affection, hunger or food stock.
  pet.position = nearestClearPoint(pet.position, safeHome.obstacles, safeHome.floor)
    ?? INITIAL_PETS[id].position;
  if(pet.favoriteBedId!==undefined&& (!furnishing||
    !petBeds(furnishing,id).some(item=>item.id===pet.favoriteBedId)))
    delete pet.favoriteBedId;
  if(pet.furnitureYield&&(!furnishing||!currentCatPerch(furnishing,pet.furnitureYield.perch)||
    !Number.isFinite(pet.furnitureYield.clearAt)||!Number.isFinite(pet.furnitureYield.cooldownUntil)))delete pet.furnitureYield;
  if(pet.routine?.kind==='bath'&&pet.routine.guestCaller!=='alinaMom'||pet.routine?.kind==='bedTogether')delete pet.routine;
  const route = pet.routine?.route;
  if (route && pet.routine) {
    const invalidPerch=pet.routine.kind==='perch' &&
      (id!=='simba'||!pet.routine.perch||!furnishing||!currentCatPerch(furnishing,pet.routine.perch));
    const invalidEquipment=pet.routine.equipment &&
      (!furnishing||!currentPetEquipment(furnishing,pet.routine.equipment));
    const expected = pet.routine.kind==='eat'&&furnishing?feedingStation(furnishing,id).goal:petDestination(id, pet.routine);
    const last = route.path.at(-1) ?? route.from;
    if (invalidPerch || invalidEquipment || Math.hypot(last.x - expected.x, last.z - expected.z) > .08 ||
      !pointIsClear(route.from, safeHome.obstacles, safeHome.floor) ||
      !route.path.every((point, index) =>
        segmentIsClear(route.path[index - 1] ?? route.from, point, safeHome.obstacles, safeHome.floor))) {
      delete pet.routine;
    }
  }
  return pet;
}

// A confirmed reset is a small, replayable transaction. The journal contains
// only the new household, never credentials. Keep a generation fence after
// completion so neither a stale writer nor an old backup can undo the reset.
const resetJournal='household.reset-pending.json';
const generationFence='household.generation';
function atomicHouseholdFile(path:string,bytes:string|Buffer):void{
 const temporary=path+'.'+randomBytes(8).toString('hex')+'.tmp';
 try{
  writeFileSync(temporary,bytes,{flag:'wx',flush:true});
  renameSync(temporary,path);
 }finally{if(existsSync(temporary))unlinkSync(temporary);}
}
function currentGeneration(dataDir:string):string|undefined{
 const path=join(dataDir,generationFence);
 if(!existsSync(path))return undefined;
 const generation=readFileSync(path,'utf8').trim();
 if(!/^[a-f0-9]{32}$/.test(generation))throw Error('Invalid household generation fence');
 return generation;
}
function assertGeneration(dataDir:string,state:GameState):void{
 const expected=currentGeneration(dataDir);
 if(expected!==undefined&&state.householdGeneration!==expected)
  throw Error('Household generation mismatch; refusing old progress');
}
function finishPendingReset(dataDir:string):void{
 const pending=join(dataDir,resetJournal);
 if(!existsSync(pending))return;
 const bytes=readFileSync(pending);
 const fresh:unknown=JSON.parse(bytes.toString('utf8'));
 if(!isValidState(fresh)||!fresh.householdGeneration)throw Error('Invalid pending household reset');
 // This is executed before loading or saving game state, with no live server
 // during the initial reset. Replaying a partial commit is idempotent.
 atomicHouseholdFile(join(dataDir,'household.backup.json'),bytes);
 atomicHouseholdFile(join(dataDir,'household.json'),bytes);
 atomicHouseholdFile(join(dataDir,generationFence),fresh.householdGeneration+'\n');
 unlinkSync(pending);
}

// Hourly/daily checkpoints are separate from the previous-write backup.
// UTC slots make retention independent of Windows timezone and DST.
const checkpointPattern=/^(hour|day)-(\d{4}-\d{2}-\d{2}(?:T\d{2})?)-(legacy|[a-f0-9]{32})\.json$/;
const checkpointDir=(dataDir:string)=>join(dataDir,'household-checkpoints');
const checkpointGeneration=(state:GameState)=>state.householdGeneration??'legacy';
export function checkpointHousehold(dataDir:string,state:GameState,now=new Date()):void{
 if(!isValidState(state))throw Error('Invalid household checkpoint');
 assertGeneration(dataDir,state);
 if(existsSync(join(dataDir,resetJournal)))throw Error('Pending household reset');
 const root=checkpointDir(dataDir),utc=now.toISOString(),generation=checkpointGeneration(state);
 mkdirSync(root,{recursive:true});
 const bytes=JSON.stringify(state,null,2)+'\n';
 for(const [kind,slot,limit] of [['hour',utc.slice(0,13),48],['day',utc.slice(0,10),30]] as const){
  const filename=kind+'-'+slot+'-'+generation+'.json',target=join(root,filename);
  if(!existsSync(target))atomicHouseholdFile(target,bytes);
  const names=readdirSync(root).filter(name=>checkpointPattern.test(name)&&name.startsWith(kind+'-'));
  // Keep the new checkpoint even if Windows clock has moved backwards.
  const others=names.filter(name=>name!==filename).sort().reverse();
  for(const name of others.slice(limit-1))unlinkSync(join(root,name));
 }
}

// A missing primary is not an implicit reset. Existing recovery evidence
// must survive a failed startup or an interrupted write.
function hasHouseholdEvidence(dataDir:string):boolean{
 const root=checkpointDir(dataDir);
 return currentGeneration(dataDir)!==undefined||
  ['household.backup.json','household.tmp','household.backup.tmp'].some(name=>existsSync(join(dataDir,name)))||
  (existsSync(root)&&readdirSync(root).some(name=>checkpointPattern.test(name)));
}
/**
 * Explicit OFFLINE recovery only. A missing primary may be restored from
 * a validated current-generation backup/checkpoint, never automatically.
 * A valid primary is never rolled back. Preserve corrupt bytes (or an
 * audit marker for a missing primary) and leave the backup untouched.
 */
export function recoverHouseholdBackup(dataDir: string,source: 'backup'|'checkpoint'='backup'): {revision:number;quarantine:string} {
  if(existsSync(join(dataDir,resetJournal)))throw Error('Pending household reset; restart server to complete it');
  const primary=join(dataDir,'household.json');
  const backup=join(dataDir,'household.backup.json');
  const original=existsSync(primary)?readFileSync(primary):undefined;
  if(!original&&!hasHouseholdEvidence(dataDir))throw Error('No household recovery evidence');
  let current:unknown;
  try{if(original)current=JSON.parse(original.toString('utf8'));}catch{/* corrupt JSON */}
  retirePainting(current);
  if(isValidState(current,true))throw new Error('Primary household is valid; refusing rollback');
  let bytes:Buffer;
  if(source==='checkpoint'){
    const root=checkpointDir(dataDir),generation=currentGeneration(dataDir)??'legacy';
    const candidates=existsSync(root)?readdirSync(root).filter(name=>checkpointPattern.test(name)&&name.endsWith('-'+generation+'.json')).map<{bytes:Buffer;revision:number}|undefined>(name=>{
      try{const bytes=readFileSync(join(root,name)),state:unknown=JSON.parse(bytes.toString('utf8'));retirePainting(state);return isValidState(state,true)&&checkpointGeneration(state)===generation?{bytes,revision:state.revision}:undefined;}catch{return undefined;}
    }).filter((entry):entry is {bytes:Buffer;revision:number}=>entry!==undefined).sort((a,b)=>b.revision-a.revision):[];
    if(!candidates.length)throw Error('No valid checkpoint for current household generation');
    bytes=candidates[0].bytes;
  }else bytes=readFileSync(backup);
  let restored:unknown;
  try{restored=JSON.parse(bytes.toString('utf8'));}catch{throw new Error('Invalid household backup JSON');}
  retirePainting(restored);
  if(!isValidState(restored,true))throw new Error('Invalid household backup state');
  assertGeneration(dataDir,restored);
  const suffix=randomBytes(8).toString('hex');
  const quarantine=join(dataDir,original?'household.corrupt-'+suffix+'.json':'household.missing-'+suffix+'.txt');
  const temporary=join(dataDir,'household.recovery-'+suffix+'.tmp');
  writeFileSync(quarantine,original??'Primary household was missing before explicit offline recovery.\n',{flag:'wx',flush:true});
  try{
    writeFileSync(temporary,bytes,{flag:'wx',flush:true});
    // Check once more before replacement; caller must have stopped the server.
    if(original?(!existsSync(primary)||!readFileSync(primary).equals(original)):existsSync(primary))throw new Error('Primary changed during recovery');
    renameSync(temporary,primary);
  }finally{if(existsSync(temporary))unlinkSync(temporary);}
  return {revision:restored.revision,quarantine};
}


/** Explicit reset after the old server has fully stopped. Credentials and
 * trusted devices remain untouched; all old progress is archived locally. */
export function resetHouseholdOffline(dataDir:string):string{
 const files=openServerFiles(dataDir),previous=files.load();
 const suffix=randomBytes(16).toString('hex');
 const archive=join(dataDir,'reset-backups',new Date().toISOString().replace(/[:.]/g,'-')+'-'+suffix);
 mkdirSync(archive,{recursive:true});
 const primary=join(dataDir,'household.json'),backup=join(dataDir,'household.backup.json');
 if(existsSync(primary))copyFileSync(primary,join(archive,'household.json'));
 else writeFileSync(join(archive,'household.json'),JSON.stringify(previous,null,2));
 if(existsSync(backup))copyFileSync(backup,join(archive,'household.backup.json'));
 const photos=join(dataDir,'family-photos');
 if(existsSync(photos))cpSync(photos,join(archive,'family-photos'),{recursive:true,errorOnExist:true});
 const fresh=initialState();
 fresh.householdGeneration=suffix;
 if(!isValidState(fresh))throw Error('Fresh household failed validation');
 const bytes=JSON.stringify(fresh,null,2)+'\n';
 // Archive must exist before recording the intent. If interrupted after
 // this point, the next startup completes the same confirmed reset.
 atomicHouseholdFile(join(dataDir,resetJournal),bytes);
 finishPendingReset(dataDir);
 return archive;
}

export function openServerFiles(dataDir: string): ServerFiles {
  mkdirSync(dataDir, { recursive: true });
  const accessPath = join(dataDir, 'access.json');
  let access: Record<CharacterId, string>;
  if (existsSync(accessPath)) {
    const saved: unknown = JSON.parse(readFileSync(accessPath, 'utf8'));
    if (!saved || typeof saved !== 'object') throw new Error('Invalid access.json');
    const record = saved as Record<string, unknown>;
    if (typeof record.vlad !== 'string' || record.vlad.length < 12 ||
        typeof record.alina !== 'string' || record.alina.length < 12) {
      throw new Error('Invalid access.json credentials');
    }
    access = { vlad: record.vlad, alina: record.alina };
  } else {
    access = {
      vlad: randomBytes(10).toString('hex').toUpperCase(),
      alina: randomBytes(10).toString('hex').toUpperCase(),
    };
    writeFileSync(accessPath, JSON.stringify(access, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  }
  const statePath = join(dataDir, 'household.json');
  // Normal writes only check metadata; inspect existing bytes again when an
  // external edit/replacement is detected, before rotating the good backup.
  const primaryStamp=()=>{const s=statSync(statePath);return [s.ino,s.size,s.mtimeMs,s.ctimeMs].join(':');};
  let trustedPrimaryStamp:string|undefined;
  let lastCheckpoint='',checkpointRetryAt=0;
  const maybeCheckpoint=(state:GameState)=>{
    const now=new Date(),key=now.toISOString().slice(0,13)+'-'+checkpointGeneration(state);
    if(key===lastCheckpoint||now.getTime()<checkpointRetryAt)return;
    try{checkpointHousehold(dataDir,state,now);lastCheckpoint=key;checkpointRetryAt=0;}
    catch(error){checkpointRetryAt=now.getTime()+60000;console.error('Household checkpoint failed:',error);}
  };

  return {
    dataDir, access,
    load(): GameState {
      finishPendingReset(dataDir);
      if (!existsSync(statePath)) {
        if(hasHouseholdEvidence(dataDir))throw Error('Current household missing; refusing silent replacement. Explicit offline recovery required');
        return initialState();
      }
      const data: unknown = JSON.parse(readFileSync(statePath, 'utf8'));
      retirePainting(data);
      if (!isValidState(data,true)) throw new Error('Saved household is invalid. Refusing to discard player progress.');
      assertGeneration(dataDir,data);
      trustedPrimaryStamp=primaryStamp();
      // Adopt already completed resets from older versions on their first load.
      if(data.householdGeneration&&!currentGeneration(dataDir))
        atomicHouseholdFile(join(dataDir,generationFence),data.householdGeneration+'\n');
      const savedFurnishing = {...(data.furnishing ?? emptyFurnishing()),
        soldFixtures:data.furnishing?.soldFixtures ?? []};
      const migratedSpeakers=migrateSpeakerMounts(savedFurnishing);
      const restoredPetGeometry = petNavigationGeometry(
        placeObstacles('home', savedFurnishing, undefined, data.garden?.installed), HOME_FLOOR);
      const districtLayout = data.world?.districtLayout;
      const migratedDistrict = districtLayout!==4;
      const bagAtHouse = (role:CharacterId) => data.world?.places[role]==='home' &&
        ((districtLayout===undefined || districtLayout===1) || (districtLayout===4?inHomeGrounds(data.characters[role]):legacyHomeGrounds(data.characters[role])));
      const household: GameState = {
        ...data,
        garden: data.garden ?? initialGarden(),
        homeDust: data.homeDust ?? initialDust(),
        happiness: data.happiness ?? {vlad:initialHappiness(),alina:initialHappiness()},
        billing: data.billing ?? initialServices(clockMinutes(data.clock ?? INITIAL_CLOCK)),
        world: data.world ? {
          ...data.world, districtLayout: 4,
          deliveries:data.world.deliveries.map(d=>districtLayout!==4&&d.readyAt<=clockMinutes(data.clock??INITIAL_CLOCK)?{...d,handedAt:d.readyAt}:d),
          places: {
            vlad: String(data.world.places.vlad)==='street'||(districtLayout===2||districtLayout===3)&&data.world.places.vlad==='home'&&!legacyHomeGrounds(data.characters.vlad)?'district':data.world.places.vlad,
            alina: String(data.world.places.alina)==='street'||(districtLayout===2||districtLayout===3)&&data.world.places.alina==='home'&&!legacyHomeGrounds(data.characters.alina)?'district':data.world.places.alina,
          },
          // Old staged bags had already been credited to pantry / ready food.
          // Remove them without ever granting the same purchase twice.
          tableBags: 0,
          bags: {
            vlad: bagAtHouse('vlad') ? 0 : data.world.bags.vlad,
            alina: bagAtHouse('alina') ? 0 : data.world.bags.alina,
          },
        } : initialWorld(),
        clock: { ...INITIAL_CLOCK, ...data.clock },
        characters: {
          vlad: restoreResident(data.characters.vlad, 'vlad', data.world?.places.vlad ?? 'home',savedFurnishing,districtLayout,data.garden?.installed),
          alina: restoreResident(data.characters.alina, 'alina', data.world?.places.alina ?? 'home',savedFurnishing,districtLayout,data.garden?.installed),
        },
        pantry: { ...EMPTY_PANTRY, ...data.pantry },
        meals: { ...EMPTY_MEALS, ...data.meals },
        takeout: { ...EMPTY_TAKEOUT, ...data.takeout },
        readyFood: data.readyFood ?? [],
        dirtyDishes: data.dirtyDishes ?? { ...EMPTY_DIRTY_DISHES },
        ledger: [...(data.ledger ?? [])],
        mealPlan: data.mealPlan??initialMealPlan(),
        weekends: data.weekends??initialWeekends(),
        familyLife:data.familyLife??initialFamilyLife(),
        closeContacts:data.closeContacts??initialCloseContacts(),
        contactMailbox:data.contactMailbox??initialContactMailbox(),
        contactInbox:data.contactInbox??initialContactInbox(),
        ...(data.townLife!==undefined?{townLife:data.townLife}:{}),
        ...(data.npcWorkJournal!==undefined?{npcWorkJournal:data.npcWorkJournal}:{}),
        guestVisits:data.guestVisits??initialGuestVisits(),
        savings: restoreFamilyBudget(data.savings, { ...INITIAL_CLOCK,...data.clock }, data.ledger ?? []),
        shiftDays: Object.assign({ vlad: 0, alina: 0 }, data.shiftDays),
        activeShifts: { ...data.activeShifts },
        readBooks: data.readBooks ?? { vlad: [], alina: [] },
        education: data.education ?? migrateEducation({ readBooks: data.readBooks ?? { vlad: [], alina: [] } }),
        careers: data.careers ?? initialCareers(),
        flagship: data.flagship ?? initialFlagship(),
        computerLibrary: data.computerLibrary ?? initialComputerLibrary(),
        furnishing: savedFurnishing,
        relationship: data.relationship ?? initialRelationship(),
        autonomy: data.autonomy ?? { ...INITIAL_AUTONOMY },
        personalCollections: data.personalCollections ?? {},
        dartsHistory:data.dartsHistory??[],jengaHistory:data.jengaHistory??[],...(data.galleryHistory!==undefined?{galleryHistory:data.galleryHistory}:{}),...(data.archeryHistory!==undefined?{archeryHistory:data.archeryHistory}:{}),...(data.danceHistory!==undefined?{danceHistory:data.danceHistory}:{}),...(data.gladiatorHistory!==undefined?{gladiatorHistory:data.gladiatorHistory}:{}) ,
        poolHistory:data.poolHistory??[],
        hockeyHistory:data.hockeyHistory??[],
        bowlingHistory:data.bowlingHistory??[],
        mediaLibrary: data.mediaLibrary ?? emptyLibrary(),
        familyAlbum: data.familyAlbum ?? [],
        familyMessages: data.familyMessages ?? emptyMessages(),
        workMessages: data.workMessages ?? emptyWorkMessages(),
        foodTastes: data.foodTastes ?? {},
        dailyHistory: data.dailyHistory ?? {},
        coffeeDaily: data.coffeeDaily ?? newCoffeeDaily(),
        pets: {
          verdell: restorePet('verdell', data.pets?.verdell, restoredPetGeometry, data.furnishing),
          simba: restorePet('simba', data.pets?.simba, restoredPetGeometry, data.furnishing),
        },
        petFood: { ...INITIAL_PET_FOOD, ...data.petFood },
        petBowls: { ...INITIAL_PET_BOWLS, ...data.petBowls },
      };
      // The first load of a legacy save permanently records expiration dates.
      // Merely reopening the file must never reset the countdown.
      if(migratedSpeakers&&household.speakers)for(const id of Object.keys(household.speakers))if(!savedFurnishing.placed.some(p=>p.id===Number(id)))delete household.speakers[Number(id)];
      const migratedPergola=migrateLegacyPergolaVisits(household);
      if(migratedPergola){
        const backup=join(dataDir,'household.pre-pergola-144.json');
        if(!existsSync(backup))copyFileSync(statePath,backup);
      }
      const migratedFood = reconcileReadyFood(household);
      const recoveredCareer = recoverCareers(household);
      const migratedBags = !!data.world && ((data.world.tableBags ?? 0) > 0 ||
        (bagAtHouse('vlad') && data.world.bags.vlad > 0) ||
        (bagAtHouse('alina') && data.world.bags.alina > 0));
      if(migratedBags){
        const backup=join(dataDir,'household.pre-auto-groceries.json');
        if(!existsSync(backup))copyFileSync(statePath,backup);
      }
      if(migratedDistrict){
        const backup=join(dataDir,districtLayout===3?'household.pre-separated-district.json':districtLayout===2?'household.pre-street-redesign.json':'household.pre-unified-district.json');
        if(!existsSync(backup))copyFileSync(statePath,backup);
      }
      if(data.furnishing?.soldFixtures===undefined){
        const backup=join(dataDir,'household.pre-static-sale.json');
        if(!existsSync(backup))copyFileSync(statePath,backup);
      }
      if (data.furnishing === undefined) {
        const backup = join(dataDir, 'household.pre-furnishing.json');
        if (!existsSync(backup)) copyFileSync(statePath, backup);
      }
      if (data.billing === undefined) {
        // Keep the original household even after later rotating backups.
        const backup = join(dataDir, 'household.pre-billing.json');
        if (!existsSync(backup)) copyFileSync(statePath, backup);
      }
      // Legacy supplies become refill units without losing already-owned food.
      // Empty bowls are introduced once, and the migration never repeats.
      if (data.billing === undefined || data.relationship === undefined || data.readyFood === undefined || data.petBowls === undefined ||
          data.furnishing === undefined || data.furnishing.soldFixtures===undefined ||
          data.dirtyDishes === undefined || data.computerLibrary === undefined ||
          migratedSpeakers || migratedFood || recoveredCareer || migratedBags || migratedDistrict || migratedPergola)
        this.save(household);
      maybeCheckpoint(household);
      return household;
    },
    save(state: GameState): void {
      if(existsSync(join(dataDir,resetJournal)))throw Error('Pending household reset; refusing stale save');
      assertGeneration(dataDir,state);
      if(!existsSync(statePath)&&hasHouseholdEvidence(dataDir))throw Error('Current household missing; refusing silent replacement. Explicit offline recovery required');
      if(existsSync(statePath)&&primaryStamp()!==trustedPrimaryStamp){
        let previous:unknown;
        try{previous=JSON.parse(readFileSync(statePath,'utf8'));}catch{/* invalid disk state */}
        retirePainting(previous);
        if(!isValidState(previous,true))throw Error('Current household damaged; refusing to overwrite the recovery backup');
        assertGeneration(dataDir,previous);
        trustedPrimaryStamp=primaryStamp();
      }
      protectNeeds(state);
      if (!isValidState(state)) throw new Error('Refusing to save invalid household');
      const temporary = join(dataDir, 'household.tmp');
      writeFileSync(temporary, JSON.stringify(state, null, 2) + '\n',{flush:true});
      // The first save of a new household must invalidate any backup from
      // before a deliberate reset. Both files then belong to the same family.
      const backupTemp=join(dataDir,'household.backup.tmp');
      copyFileSync(existsSync(statePath)?statePath:temporary,backupTemp);
      renameSync(backupTemp,join(dataDir,'household.backup.json'));
      renameSync(temporary, statePath);
      trustedPrimaryStamp=primaryStamp();
      maybeCheckpoint(state);
    },
  };
}
