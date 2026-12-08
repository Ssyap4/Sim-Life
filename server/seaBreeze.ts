import {pubDrivingDenied} from '../src/shared/taxi130';
import {volleyMatch,volleyScore,volleySeed,VOLLEY_SECONDS} from '../src/shared/seaVolley';
import { addLedger } from '../src/shared/economy';
import { approachFor, clockMinutes, doorwayArrival, stationById, type WorldState } from '../src/shared/locations';
import { PET_IDS, type PetId } from '../src/shared/pets';
import { petAway } from '../src/shared/grooming';
import type { CharacterId, GameState } from '../src/shared/protocol';
import { consumeResortPetPortion, RESORT_FEEDER_CAPACITY } from '../src/shared/resort';
import {
  SEA_COTTAGE_PRICE, seaEntryPrice, SEA_PLACE, SEA_SHELLS, isSeaAction, seaAction, seaCottage,
  seaGuest, seaPrice, seaStation, seaTan, type SeaAction,
} from '../src/shared/seaBreeze';
import { practiceXP } from './education';
import { pausePetRoutine } from './pets';

const residents = ['vlad', 'alina'] as const;
const fail = (reason: string) => ({ ok: false as const, reason });
const done = (state: GameState, message: string) => {
  state.revision++;
  return { ok: true as const, state, message };
};
const integer = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const record = (value: unknown) => !!value && typeof value === 'object' && !Array.isArray(value);
const optionalTime = (n: unknown) => n === undefined || integer(n);
const clamp = (n: number) => Math.min(100, Math.max(0, n));

export function validSeaWorld(world: WorldState) {
  const visit = world.seaVisit;
  if (world.seaProfile !== undefined && (!record(world.seaProfile) || !Object.entries(world.seaProfile).every(([role, p]) =>
    residents.some(id => id === role) && record(p) && Number.isFinite(p.tan) && p.tan >= 0 && p.tan <= 100 &&
    integer(p.tanAt) && optionalTime(p.creamUntil) && optionalTime(p.heatUntil) &&
    Array.isArray(p.shells) && p.shells.length <= SEA_SHELLS.length && new Set(p.shells).size === p.shells.length &&
    p.shells.every(shell => integer(shell) && shell < SEA_SHELLS.length) &&
    (p.last === undefined || record(p.last) && Object.entries(p.last).every(([action, at]) => isSeaAction(action) && integer(at)))))) return false;
  if (visit === undefined) return residents.every(id => world.places[id] !== SEA_PLACE);
  if (!record(visit) || !Array.isArray(visit.guests) || !visit.guests.length ||
    visit.guests.some(id => !residents.includes(id)) || new Set(visit.guests).size !== visit.guests.length ||
    !residents.every(id => visit.guests.includes(id) === (world.places[id] === SEA_PLACE)) ||
    !optionalTime(visit.cottageUntil) || !optionalTime(visit.warnedUntil) || !optionalTime(visit.castle)) return false;
  if (visit.pets !== undefined && (!Array.isArray(visit.pets) || new Set(visit.pets).size !== visit.pets.length ||
    visit.pets.some(id => !PET_IDS.includes(id) || world.resort?.pets?.includes(id) ||
      world.snowValley?.pets?.includes(id) || world.groomVisit?.pet === id || world.vetVisit?.pet === id ||
      (id === 'verdell' && world.dogWalker)))) return false;
  if (visit.petSupplies !== undefined && (!record(visit.petSupplies) ||
    !PET_IDS.every(id => integer(visit.petSupplies?.[id]) && visit.petSupplies![id] <= RESORT_FEEDER_CAPACITY))) return false;
  return visit.petCare === undefined || record(visit.petCare) && Object.entries(visit.petCare).every(([id, care]) =>
    visit.pets?.includes(id as PetId) && record(care) && ['eat', 'toilet', 'sleep'].includes(care.kind) && integer(care.until));
}

export function seaTrip(source: GameState, driver: CharacterId, pets: boolean, solo: boolean) {
  const guests = solo ? [driver] : [...residents];
  if (source.world.carDriver || pubDrivingDenied(source,driver) || source.world.seaVisit || guests.some(id =>
    source.world.places[id] !== 'home' || source.activeShifts[id] || source.careers.residents[id].shift ||
    source.world.miniDriver === id || source.world.dogWalker === id)) return fail('Для поездки нужно быть дома и свободными');
  if (pets && (source.world.dogWalker || PET_IDS.some(id => petAway(source, id)))) return fail('Питомцы сейчас заняты');
  const price = seaEntryPrice(solo);
  if (source.money < price) return fail('Недостаточно денег для входа');
  const next = structuredClone(source);
  next.world.seaVisit = { guests };
  next.world.carDriver = driver;
  for (const guest of guests) {
    next.world.places[guest] = SEA_PLACE;
    Object.assign(next.characters[guest], doorwayArrival(SEA_PLACE, 'district', guest), { pose: 'idle' });
  }
  if (pets) {
    next.world.seaVisit.pets = [...PET_IDS];
    next.world.seaVisit.petSupplies = { simba: RESORT_FEEDER_CAPACITY, verdell: RESORT_FEEDER_CAPACITY };
    for (const pet of PET_IDS) pausePetRoutine(next, pet, clockMinutes(next.clock));
  }
  next.money -= price;
  addLedger(next, driver, 'expense', 'services', price, 'Морской бриз · вход');
  return done(next, 'Добро пожаловать на «Морской бриз»');
}

export function leaveSeaBreeze(state: GameState, guest: CharacterId) {
  const visit = state.world.seaVisit;
  if (!visit) return;
  visit.guests = visit.guests.filter(role => role !== guest);
  if (!visit.guests.length) delete state.world.seaVisit;
}

export function seaRent(source: GameState, role: CharacterId, command: Record<string, unknown>, atDesk: boolean) {
  if (!seaGuest(source, role) || !atDesk) return fail('Подойдите к стойке администрации');
  const { days, previousUntil } = command;
  if ((days !== 1 && days !== 2 && days !== 3) || !integer(previousUntil)) return fail('Выберите срок аренды');
  const now = clockMinutes(source.clock), oldUntil = source.world.seaVisit!.cottageUntil ?? 0;
  if (previousUntil !== oldUntil) return fail('Срок уже изменился. Откройте стойку снова');
  const until = Math.max(oldUntil, now) + days * 1440;
  if (until - now > 4320) return fail('Можно забронировать до трёх оставшихся суток');
  const price = days * SEA_COTTAGE_PRICE;
  if (source.money < price) return fail('Недостаточно денег для аренды');
  const next = structuredClone(source);
  next.world.seaVisit!.cottageUntil = until;
  next.money -= price;
  addLedger(next, role, 'expense', 'services', price, 'Морской бриз · летний домик');
  return done(next, oldUntil > now ? 'Аренда домика продлена' : 'Летний домик в вашем распоряжении');
}

export function seaWarning(state: GameState, previous: number) {
  const visit = state.world.seaVisit, until = visit?.cottageUntil;
  const now = clockMinutes(state.clock);
  if (!visit || !until || now < until - 60 || now >= until || previous >= until || visit.warnedUntil === until) return [];
  visit.warnedUntil = until;
  return visit.guests;
}

export function seaDenial(state: GameState, roles: readonly CharacterId[], action: SeaAction, paired: boolean, finishing = false) {
  const activity = seaAction(action);
  if (roles.some(role => !seaGuest(state, role))) return 'Сначала приезжайте на «Морской бриз»';
  if (activity.paired && !paired) return 'Нужно согласие второго гостя';
  if (activity.cottage && !finishing && !seaCottage(state)) return 'Арендуйте домик у администрации';
  if (state.money < seaPrice(action, paired)) return 'Недостаточно денег для этой услуги';
  if (activity.drink === 'wine' && roles.some(role => {
    const used = state.dailyAlcohol?.[role];
    return used?.day === state.clock.day && used.count >= 3;
  })) return 'Достигнут дневной лимит алкоголя';
  if (action === 'seaDogWalk' && !state.world.seaVisit?.pets?.includes('verdell')) return 'Верделл остался дома';
  if (action === 'seaPetCare' && !state.world.seaVisit?.pets?.length) return 'Питомцы остались дома';
}

export function seaSeed(state: GameState, role: CharacterId) {
  const s = state.characters[role], fitness = state.education.characters[role].xp.fitness;
  const condition = Math.min(25, Math.floor(fitness / 40)) + Math.min(15, Math.floor((s.energy + s.mood) / 14));
  return Math.min(99, Math.floor(Math.random() * 100) * .68 + condition) | 0;
}

export function seaResult(action: SeaAction, seed: number) {
  const d = seaAction(action);
  if (d.mode === 'surf') {
    if (seed < 21 + 5 * (d.style ?? 0)) return 'Волна сбила с доски';
    if (seed < 49) return 'Удачный короткий заезд';
    return seed < 70 ? 'Длинный заезд' : 'Длинный заезд с поворотом';
  }
  if (d.mode === 'jump') return seed < 21 ? 'Неловкое приводнение' : seed < 65 ? 'Чистый вход в воду' : 'Отличный прыжок';
}

export function applySeaActivity(state: GameState, roles: readonly CharacterId[], payer: CharacterId, action: SeaAction, seeds: Partial<Record<CharacterId, number>>) {
  const paired = roles.length === 2, price = seaPrice(action, paired), d = seaAction(action);
  if (price) {
    state.money -= price;
    addLedger(state, payer, 'expense', 'services', price, 'Морской бриз · ' + d.name);
  }
  const visit = state.world.seaVisit!, now = clockMinutes(state.clock), profile = state.world.seaProfile ??= {};
  const notes: string[] = [];
  for (const role of roles) {
    const person = state.characters[role], resident = profile[role] ??= { tan: 0, tanAt: now, shells: [] };
    const recent = resident.last?.[action] ?? -1000;
    for (const [field, value] of Object.entries(d.effects ?? {})) {
      const key = field as keyof NonNullable<typeof d.effects>;
      if (value < 0 || price || now - recent >= 45 || ['hunger','energy','bladder','hygiene'].includes(field)) person[key] = clamp(person[key] + value);
    }
    const last = resident.last ??= {};
    last[action] = now;
    if (d.skill && now - recent >= 45) practiceXP(state, role, 'sea:' + action, d.skill, d.name, 8, 12);
    if (d.sun && state.clock.minute >= 500 && state.clock.minute < 1140) {
      const protectedSkin = (resident.creamUntil ?? 0) > now;
      resident.tan = clamp(seaTan(state, role) + d.sun * (protectedSkin ? .65 : 1));
      resident.tanAt = now;
      if (resident.tan > 72 && !protectedSkin && now >= (resident.heatUntil ?? 0)) {
        resident.heatUntil = now + 90;
        person.comfort = clamp(person.comfort - 13);
        notes.push('Стало жарко · отдохните в тени');
      }
    }
    if (d.mode === 'cream') resident.creamUntil = now + 240;
    if (d.drink === 'wine') {
      const existing = state.dailyAlcohol?.[role];
      (state.dailyAlcohol ??= {})[role] = { day: state.clock.day, count: (existing?.day === state.clock.day ? existing.count : 0) + 1 };
    }
    const seed = seeds[role] ?? 50, outcome = seaResult(action, seed);
    if (outcome && !notes.includes(outcome)) notes.push(outcome);
    if (d.mode === 'shell' && now - recent >= 45) {
      const shell = seed % SEA_SHELLS.length;
      if (!resident.shells.includes(shell)) {
        resident.shells.push(shell);
        notes.push('В коллекции · ' + SEA_SHELLS[shell]);
      } else notes.push('Такая ракушка уже есть');
    }
    const facility=action==='seaCoffee'||action==='seaTea'?'terrace':d.facility;
    const endpoint = approachFor(stationById(SEA_PLACE, seaStation(facility))!, role);
    Object.assign(person, endpoint, { pose: 'idle' });
  }
  if(action==='seaVolley'){
    const score=volleyScore(volleyMatch(volleySeed(seeds.vlad??50,seeds.alina??50)),VOLLEY_SECONDS);
    notes.push('Волейбол: Влад '+score.vlad+' : '+score.alina+' Алина · победа '+(score.vlad>score.alina?'Влада':'Алины'));
  }
  if (action === 'seaSkiRace') {
    const v = seeds.vlad ?? 50, a = seeds.alina ?? 50;
    notes.push(v === a ? 'Финиш вровень' : v > a ? 'Влад первым у буйка' : 'Алина первой у буйка');
  }
  if (action === 'seaCastle') visit.castle = (seeds[payer] ?? 0) % 3 + 1;
  if (action === 'seaDogWalk') state.pets.verdell.happiness = clamp(state.pets.verdell.happiness + 13);
  if (action === 'seaPetCare') for (const pet of visit.pets ?? []) {
    if (state.pets[pet].satiety < 85 && consumeResortPetPortion(visit, pet)) state.pets[pet].satiety = clamp(state.pets[pet].satiety + 45);
  }
  return notes.length ? ' · ' + notes.join(' · ') : '';
}

export function seaLocalActivity(source: GameState, role: CharacterId, action: SeaAction, station: string, start: boolean, seed = 50) {
  if (station !== seaStation(seaAction(action).facility)) return fail('Выберите подходящую станцию');
  const denied = seaDenial(source, [role], action, false, !start);
  if (denied) return fail(denied);
  if (start) return { ok: true as const, state: source, message: '' };
  const state = structuredClone(source);
  const note = applySeaActivity(state, [role], role, action, { [role]: seed });
  return done(state, seaAction(action).name + ' · завершено' + note);
}
