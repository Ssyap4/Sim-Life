import type { Point } from './locations';
import type { IngredientId } from './food';

export const GARDEN_DAY = 1440;
// The shop's low sample display is not a new purchase station.
// One shared footprint keeps the art and both navigation implementations aligned.
export const GARDEN_SHOP_DISPLAY={x:0,z:-.30,width:1.16,depth:2.08} as const;
export const GREENHOUSE = { x: -10.6, z: 10.77, width: 5.7, depth: 9, bedWidth: 1.41, bedDepth: 1.52 };
export const GARDEN_ENTRY = { x: GREENHOUSE.x, z: 15.92 };
export const GARDEN_TAP = { x: GREENHOUSE.x + 1.07, z: 14.51 };
export const GARDEN_WATER = { x: GREENHOUSE.x + .36, z: 13.95 };
export const GARDEN_BEDS = Array.from({ length: 8 }, (_, index) => {
  const side = index % 2 === 0 ? -1 : 1;
  const z = GREENHOUSE.z - 2.45 + Math.floor(index / 2) * 1.85;
  return { x: GREENHOUSE.x + side * 1.72, z, side, approach: { x: GREENHOUSE.x + side * .56, z } };
});
const bounds = (x: number, z: number, w: number, d: number) => ({
  minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2,
});
export const GARDEN_FOOTPRINT = bounds(GREENHOUSE.x, GREENHOUSE.z, GREENHOUSE.width + .4, GREENHOUSE.depth + .4);
export const GARDEN_OBSTACLES = [
  ...[-1, 1].flatMap(side => [
    bounds(GREENHOUSE.x + side * 2.85, GREENHOUSE.z, .43, 9.35),
    bounds(GREENHOUSE.x + side * 1.87, GREENHOUSE.z + 4.5, 2.37, .44),
  ]),
  bounds(GREENHOUSE.x, GREENHOUSE.z - 4.5, 6.05, .43),
  bounds(GARDEN_TAP.x + .51, GARDEN_TAP.z, 1.1, .77),
  ...GARDEN_BEDS.map(b => bounds(b.x, b.z, GREENHOUSE.bedWidth + .42, GREENHOUSE.bedDepth + .32)),
];

export const CROPS = {
  tomato: { name: 'Помидоры', seed: 'Семена томатов', days: 3, yield: 8, price: 120, color: '#cf5343' },
  cucumber: { name: 'Огурцы', seed: 'Семена огурцов', days: 2, yield: 6, price: 90, color: '#538748' },
  potato: { name: 'Картофель', seed: 'Семенной картофель', days: 4, yield: 12, price: 60, color: '#bb864f' },
  carrot: { name: 'Морковь', seed: 'Семена моркови', days: 3, yield: 8, price: 30, color: '#dc7946' },
  onion: { name: 'Лук', seed: 'Лук-севок', days: 3, yield: 10, price: 35, color: '#bd8f53' },
  garlic: { name: 'Чеснок', seed: 'Посадочный чеснок', days: 3, yield: 8, price: 40, color: '#d8bcad' },
  herbs: { name: 'Укроп и петрушка', seed: 'Семена укропа и петрушки', days: 2, yield: 6, price: 50, color: '#5e914b' },
  rosemary: { name: 'Розмарин', seed: 'Семена розмарина', days: 2, yield: 5, price: 55, color: '#6f8e71' },
  mint: { name: 'Мята', seed: 'Семена мяты', days: 2, yield: 5, price: 50, color: '#3e9678' },
  beet:{"name":"Свёкла","seed":"Семена свёклы","days":3,"yield":8,"price":45,"color":"#9b3851"},
  cabbage:{"name":"Капуста","seed":"Семена капусты","days":4,"yield":8,"price":55,"color":"#91b966"},
  bellPepper:{"name":"Сладкий перец","seed":"Семена сладкого перца","days":3,"yield":8,"price":110,"color":"#dca044"},
  zucchini:{"name":"Кабачки","seed":"Семена кабачков","days":3,"yield":6,"price":75,"color":"#729b51"},
  eggplant:{"name":"Баклажаны","seed":"Семена баклажанов","days":4,"yield":6,"price":95,"color":"#66456f"},
  basil:{"name":"Базилик","seed":"Семена базилика","days":2,"yield":6,"price":50,"color":"#52834b"},
} as const satisfies Partial<Record<IngredientId, { name: string; seed: string; days: number; yield: number; price: number; color: string }>>;
export type CropId = keyof typeof CROPS;
export const CROP_IDS = Object.keys(CROPS) as CropId[];
export const FERTILIZERS = {
  universal: { name: 'Универсальное удобрение', price: 120, bonus: 25 },
  organic: { name: 'Органическое удобрение', price: 160, bonus: 35 },
} as const;
export type FertilizerId = keyof typeof FERTILIZERS;
export const GARDEN_EQUIPMENT = {
  kit: { name: 'Теплица · 8 грядок', price: 14900 },
  can: { name: 'Лейка', price: 450 },
  hose: { name: 'Садовый шланг', price: 1200 },
  drip: { name: 'Капельный автополив', price: 4500 },
} as const;
export type GardenEquipment = keyof typeof GARDEN_EQUIPMENT;
export const GARDEN_PRODUCTS = { ...CROPS, ...FERTILIZERS, ...GARDEN_EQUIPMENT };
export type GardenProduct = keyof typeof GARDEN_PRODUCTS;

export interface Planting { crop: CropId; grown: number; fertilizer?: FertilizerId; remaining?: number }
interface GardenBed { version: number; plant?: Planting }
export interface GardenState {
  installed: boolean;
  equipment: Partial<Record<GardenEquipment, true>>;
  drip: boolean;
  beds: GardenBed[];
  wetUntil: number;
  waterVersion: number;
  shopVersion: number;
  seeds: Partial<Record<CropId, number>>;
  fertilizer: Partial<Record<FertilizerId, number>>;
}
export function initialGarden(): GardenState {
  return { installed: false, equipment: {}, drip: false, beds: GARDEN_BEDS.map(() => ({ version: 0 })),
    wetUntil: 0, waterVersion: 0, shopVersion: 0, seeds: {}, fertilizer: {} };
}
export type GardenBedWork =
  | { action: 'plant'; crop: CropId }
  | { action: 'fertilize'; fertilizer: FertilizerId }
  | { action: 'harvest' } | { action: 'remove' };
export type GardenWork = { type: 'garden_work'; version: number; target?: Point; hose?: boolean } &
  ({ action: 'water' } | ({ bed: number } & GardenBedWork));
export type GardenCommand = GardenWork
  | ({ type: 'garden_batch' } & Exclude<GardenBedWork, { action: 'remove' }>)
  | { type: 'garden_checkout'; lines: {item:GardenProduct;quantity:number}[]; version:number }
  | { type: 'garden_setup'; item: 'kit' | 'drip' };
export const GARDEN_LABELS = {
  water: 'Полить теплицу', plant: 'Посадить', fertilize: 'Удобрить',
  harvest: 'Собрать урожай', remove: 'Убрать посадку',
};
export const GARDEN_RECEIPT = 'Зелёный уголок · покупка оплачена';
export const GARDEN_STAGES = ['Пустая', 'Посажено', 'Ростки', 'Активный рост', 'Созревание', 'Готово к сбору'];
export const growthMinutes = (crop: CropId) => CROPS[crop].days * GARDEN_DAY;
export const gardenWet = (garden: GardenState, now: number) => garden.drip || garden.wetUntil > now;
export const gardenYield = (plant: Planting) => {
  const base = CROPS[plant.crop].yield;
  return base + (plant.fertilizer ? Math.max(1, Math.floor(base * FERTILIZERS[plant.fertilizer].bonus / 100)) : 0);
};
export function gardenStage(plant?: Planting): number {
  if (!plant) return 0;
  if (plant.remaining !== undefined) return 5;
  const progress = plant.grown / growthMinutes(plant.crop);
  return progress < .12 ? 1 : progress < .33 ? 2 : progress < .68 ? 3 : 4;
}
export function advanceGarden(garden: GardenState | undefined, from: number, to: number) {
  if (!garden?.installed || to <= from) return { ripe: 0, dry: false };
  const effective = Math.max(0, (garden.drip ? to : Math.min(to, garden.wetUntil)) - from);
  let ripe = 0;
  for (const { plant } of garden.beds) {
    if (!plant || plant.remaining !== undefined || !effective) continue;
    const goal = growthMinutes(plant.crop);
    plant.grown = Math.min(goal, plant.grown + effective);
    if (plant.grown === goal) {
      plant.remaining = gardenYield(plant);
      ripe++;
    }
  }
  return { ripe, dry: !garden.drip && from < garden.wetUntil && to >= garden.wetUntil &&
    garden.beds.some(({ plant }) => plant && plant.remaining === undefined) };
}
export function gardenStation(work: GardenWork): string {
  return work.action === 'water' ? 'garden-water' : 'garden-bed-' + work.bed;
}
export function gardenWorkPoint(work: GardenWork): Point {
  return work.action === 'water' ? GARDEN_WATER : GARDEN_BEDS[work.bed].approach;
}
export const isCrop = (value: unknown): value is CropId => typeof value === 'string' && Object.hasOwn(CROPS, value);
export const isFertilizer = (value: unknown): value is FertilizerId => typeof value === 'string' && Object.hasOwn(FERTILIZERS, value);
export const isGardenEquipment = (value: unknown): value is GardenEquipment => typeof value === 'string' && Object.hasOwn(GARDEN_EQUIPMENT, value);
export const isGardenProduct = (value: unknown): value is GardenProduct => typeof value === 'string' && Object.hasOwn(GARDEN_PRODUCTS, value);
export const gardenInt = (value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;

export function parseGardenBedWork(input: Record<string, unknown>): GardenBedWork | undefined {
  switch (input.action) {
    case 'plant': if (isCrop(input.crop)) return { action: 'plant', crop: input.crop }; break;
    case 'fertilize': if (isFertilizer(input.fertilizer)) return { action: 'fertilize', fertilizer: input.fertilizer }; break;
    case 'harvest': case 'remove': return { action: input.action };
  }
}
export function parseGardenWork(input: Record<string, unknown>): GardenWork | undefined {
  if (!gardenInt(input.version)) return;
  if (input.action === 'water') return { type: 'garden_work', action: 'water', version: input.version };
  const work = parseGardenBedWork(input);
  if (!work || !gardenInt(input.bed, 0, GARDEN_BEDS.length - 1)) return;
  return { ...work, type: 'garden_work', bed: input.bed, version: input.version };
}

export function validGarden(garden: GardenState): boolean {
  const record=(value:unknown)=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  if (!garden || typeof garden.installed !== 'boolean' || typeof garden.drip !== 'boolean' || !record(garden.equipment) ||
      !record(garden.seeds) || !record(garden.fertilizer) || !gardenInt(garden.wetUntil) || !gardenInt(garden.waterVersion) ||
      !gardenInt(garden.shopVersion) || !Array.isArray(garden.beds) || garden.beds.length !== GARDEN_BEDS.length) return false;
  return Object.entries(garden.equipment).every(([key, value]) => isGardenEquipment(key) && value === true) &&
    (!garden.installed || garden.equipment.kit === true) &&
    (!garden.drip || garden.installed && garden.equipment.drip === true) &&
    Object.entries(garden.seeds).every(([key, value]) => isCrop(key) && gardenInt(value, 0, 99)) &&
    Object.entries(garden.fertilizer).every(([key, value]) => isFertilizer(key) && gardenInt(value, 0, 96)) &&
    garden.beds.every(bed => {
      if (!bed || !gardenInt(bed.version)) return false;
      const plant = bed.plant;
      if (plant === undefined) return true;
      return !!plant && garden.installed && isCrop(plant.crop) && gardenInt(plant.grown, 0, growthMinutes(plant.crop)) &&
        (plant.fertilizer === undefined || isFertilizer(plant.fertilizer)) &&
        (plant.grown === growthMinutes(plant.crop) ? gardenInt(plant.remaining, 1, gardenYield(plant)) : plant.remaining === undefined);
    });
}
