import { findRoute, segmentIsClear, type WalkRoute } from '../src/game/navigation';
import { addLedger } from '../src/shared/economy';
import { furnishingObstacles } from '../src/shared/furniture';
import {
  CROPS, FERTILIZERS, GARDEN_DAY, GARDEN_ENTRY, GARDEN_EQUIPMENT, GARDEN_FOOTPRINT,
  GARDEN_LABELS, GARDEN_RECEIPT, GARDEN_WATER, gardenInt, gardenStation, gardenWet,
  initialGarden, isCrop, isGardenEquipment, isGardenProduct,
  type GardenBedWork, type GardenWork,
} from '../src/shared/garden';
import { gameMinutes } from '../src/shared/life';
import { floorFor, placeObstacles, spawn, stationById } from '../src/shared/locations';
import type { CharacterId, GameState } from '../src/shared/protocol';
import { storageCanFit } from '../src/shared/storageSpace';

type GardenResult = { ok: true; state: GameState; message: string } | { ok: false; reason: string };
const fail = (reason: string): GardenResult => ({ ok: false, reason });
const done = (state: GameState, message: string): GardenResult => {
  state.revision++;
  return { ok: true, state, message };
};
const at = (state: GameState, role: CharacterId, point: { x: number; z: number }) =>
  Math.hypot(state.characters[role].x - point.x, state.characters[role].z - point.z) <= .63;
const inFootprint = (point: { x: number; z: number }) =>
  point.x > GARDEN_FOOTPRINT.minX && point.x < GARDEN_FOOTPRINT.maxX &&
  point.z > GARDEN_FOOTPRINT.minZ && point.z < GARDEN_FOOTPRINT.maxZ;

export function gardenRouteCrossesSite(route:WalkRoute):boolean {
  const floor=floorFor('home');
  return route.path.some((point,index)=>!segmentIsClear(index?route.path[index-1]:route.from,point,[GARDEN_FOOTPRINT],floor));
}
export function gardenSetup(source: GameState, role: CharacterId, item: unknown): GardenResult {
  if (source.world.places[role] !== 'home' || (item !== 'kit' && item !== 'drip')) return fail('Установка доступна дома');
  const state = structuredClone(source);
  const garden = state.garden ??= initialGarden();
  if (!garden.equipment[item]) return fail('Сначала купи оборудование в «Зелёном уголке»');
  if (item === 'drip') {
    if (!garden.installed || !at(state, role, GARDEN_WATER)) return fail('Подойди к узлу полива в теплице');
    if (garden.drip) return fail('Автополив уже установлен');
    garden.drip = true;
    garden.waterVersion++;
    return done(state, 'Капельный автополив установлен');
  }
  if (garden.installed) return fail('Теплица уже установлена');
  if (!at(state, role, GARDEN_ENTRY)) return fail('Подойди к площадке для теплицы');
  if ((['vlad', 'alina'] as const).some(id => state.world.places[id] === 'home' && inFootprint(state.characters[id])) ||
      Object.values(state.pets).some(p => inFootprint(p.position) ||
        p.routine?.route && gardenRouteCrossesSite(p.routine.route) || p.routine?.goal && inFootprint(p.routine.goal)))
    return fail('Освободи площадку перед установкой теплицы');
  if (furnishingObstacles(state.furnishing).some(b => b.minX < GARDEN_FOOTPRINT.maxX && b.maxX > GARDEN_FOOTPRINT.minX &&
    b.minZ < GARDEN_FOOTPRINT.maxZ && b.maxZ > GARDEN_FOOTPRINT.minZ))
    return fail('Убери мебель с площадки для теплицы');
  const floor=floorFor('home'),obstacles=placeObstacles('home',state.furnishing,undefined,true);
  if(!findRoute(spawn('home',role),GARDEN_ENTRY,obstacles,floor))
    return fail('Оставь свободную дорожку от дома к теплице');
  garden.installed = true;
  return done(state, 'Теплица с восемью грядками установлена');
}

export function gardenBatch(source: GameState, work: GardenBedWork): GardenWork[] {
  const garden = source.garden;
  if (!garden?.installed || work.action === 'remove') return [];
  let stock = work.action === 'plant' ? garden.seeds[work.crop] ?? 0 :
    work.action === 'fertilize' ? garden.fertilizer[work.fertilizer] ?? 0 : Infinity;
  return garden.beds.flatMap(({ plant, version }, bed) => {
    const eligible = work.action === 'plant' ? !plant : work.action === 'harvest' ?
      plant?.remaining !== undefined : plant && !plant.fertilizer && plant.remaining === undefined;
    if (!eligible || stock <= 0) return [];
    stock--;
    return [{ ...work, type: 'garden_work', bed, version }];
  });
}

export function finishGardenWork(source: GameState, role: CharacterId, work: GardenWork): GardenResult {
  if (source.world.places[role] !== 'home' || !source.garden?.installed) return fail('Теплица ещё не установлена');
  const state = structuredClone(source);
  const garden = state.garden!;
  const label = GARDEN_LABELS[work.action];
  if (work.action === 'water') {
    if (garden.drip) return fail('Автополив уже поддерживает влажность');
    if (garden.waterVersion !== work.version) return fail('Состояние полива изменилось');
    if (!garden.equipment.can && !garden.equipment.hose) return fail('Нужна лейка или садовый шланг');
    if (!garden.beds.some(({ plant }) => plant && plant.remaining === undefined)) return fail('Сейчас нечего поливать');
    const now = gameMinutes(state.clock);
    if (gardenWet(garden, now) && garden.wetUntil - now > GARDEN_DAY - 30) return fail('Теплица уже полита');
    garden.wetUntil = now + GARDEN_DAY;
    garden.waterVersion++;
    return done(state, 'Грядки политы на 24 игровых часа');
  }
  const bed = garden.beds[work.bed];
  if (!bed || bed.version !== work.version) return fail('Состояние грядки изменилось');
  if (work.action === 'plant') {
    if (bed.plant) return fail('Грядка уже занята');
    const seeds = garden.seeds[work.crop] ?? 0;
    if (seeds < 1) return fail('Закончился посадочный материал');
    garden.seeds[work.crop] = seeds - 1;
    bed.plant = { crop: work.crop, grown: 0 };
  } else if (!bed.plant) return fail('Грядка пуста');
  else if (work.action === 'fertilize') {
    if (bed.plant.fertilizer || bed.plant.remaining !== undefined) return fail('Эту посадку уже нельзя удобрить');
    const stock = garden.fertilizer[work.fertilizer] ?? 0;
    if (stock < 1) return fail('Удобрение закончилось');
    garden.fertilizer[work.fertilizer] = stock - 1;
    bed.plant.fertilizer = work.fertilizer;
  } else if (work.action === 'harvest') {
    const { crop, remaining } = bed.plant;
    if (!remaining) return fail('Урожай ещё не созрел');
    const before = state.pantry[crop];
    let collected = remaining;
    for (; collected > 0; collected--) {
      state.pantry[crop] = before + collected;
      if (storageCanFit(source, state).ok) break;
    }
    if (!collected) return fail('Нет места для урожая. Освободи место в кухонном хранении');
    if (collected === remaining) delete bed.plant;
    else bed.plant.remaining = remaining - collected;
    bed.version++;
    return done(state, CROPS[crop].name + ' · собрано ' + collected +
      (collected < remaining ? ' · осталось на грядке ' + (remaining - collected) : ' · на кухне'));
  } else delete bed.plant;
  bed.version++;
  return done(state, label + ' · грядка ' + (work.bed + 1));
}

export function gardenTaskTime(work: GardenWork) {
  return work.action === 'water' ? 10000 : work.action === 'harvest' ? 7800 : work.action === 'fertilize' ? 6500 : 7100;
}
export function gardenTaskResource(work: GardenWork) { return gardenStation(work); }

export function gardenCheckout(source: GameState, role: CharacterId, input: Record<string, unknown>): GardenResult {
  const checkout = stationById('garden-shop', 'garden-checkout')!.approach;
  const resident = source.characters[role];
  if (source.world.places[role] !== 'garden-shop' || Math.hypot(resident.x-checkout.x,resident.z-checkout.z) > .94)
    return fail('Подойди к кассе садового магазина');
  const { lines, version } = input;
  if (!Array.isArray(lines) || !lines.length || lines.length > 15 ||
      lines.some(line => !line || !isGardenProduct(line.item) || !gardenInt(line.quantity,1,8)) ||
      new Set(lines.map(line=>line.item)).size !== lines.length) return fail('Проверь корзину садового магазина');
  const state = structuredClone(source);
  const garden = state.garden ??= initialGarden();
  if (version !== garden.shopVersion) return fail('Покупки изменились. Проверь корзину ещё раз');
  for(const {item,quantity} of lines as {item:import('../src/shared/garden').GardenProduct;quantity:number}[]){
    let price:number;
    let label:string;
    if (isGardenEquipment(item)) {
      if (quantity !== 1 || garden.equipment[item]) return fail('Оборудование уже куплено или выбрано неверное количество');
      ({ price, name: label } = GARDEN_EQUIPMENT[item]);
      garden.equipment[item] = true;
    } else if (isCrop(item)) {
      const total = (garden.seeds[item] ?? 0) + quantity;
      if (total > 99) return fail('Достигнут предел запаса посадочного материала');
      garden.seeds[item] = total;
      ({ price, seed: label } = CROPS[item]);
    } else {
      const total = (garden.fertilizer[item] ?? 0) + quantity * 8;
      if (total > 96) return fail('Достигнут предел запаса удобрений');
      garden.fertilizer[item] = total;
      ({ price, name: label } = FERTILIZERS[item]);
    }
    const cost=price*quantity;
    if(state.money<cost)return fail('Недостаточно денег в семейном бюджете');
    state.money-=cost;
    addLedger(state,role,'expense','furniture',cost,'Зелёный уголок · '+label);
  }
  garden.shopVersion++;
  return done(state,GARDEN_RECEIPT);
}
