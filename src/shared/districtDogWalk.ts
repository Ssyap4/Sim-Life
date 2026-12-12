import { sampleWalk, type WalkRoute } from '../game/navigation';
import type { CharacterId } from './protocol';
import type { Point } from './locations';
import { dogLeashProduct, type DogLeashId } from './petShop';

export const DOG_WALK_ROUTES = ['neighbors', 'green', 'far'] as const;
export type DogWalkRoute = typeof DOG_WALK_ROUTES[number];
export type DogWalkPlace = 'home' | 'district';
export const DOG_WALK_PHASES = {
  approach: 'Подходит к Верделлу', clip: 'Пристёгивает поводок', exit: 'Идут к калитке',
  walk: 'Гуляют по району', notice: 'Верделл заметил интересное место',
  sniff: 'Верделл обнюхивает траву', mark: 'Верделл метит территорию',
  scratch: 'Верделл загребает землю', resume: 'Верделл возвращается к хозяину',
  return: 'Возвращаются домой', unclip: 'Снимает поводок',
} as const;
export type DogWalkPhase = keyof typeof DOG_WALK_PHASES;

export interface DogWalkLeg {
  place: DogWalkPlace;
  phase: DogWalkPhase;
  ms: number;
  owner: WalkRoute;
  dog?: WalkRoute;
  dogSampled?: boolean;
  yaw?: number;
  dogYaw?: number;
  side?: 1 | -1;
}

export interface DistrictDogWalk {
  id: string;
  owner: CharacterId;
  leash: DogLeashId;
  route: DogWalkRoute;
  startedAt: number;
  elapsed: number;
  completedStops: number;
  returning: boolean;
  legs: DogWalkLeg[];
}

export interface DogWalkInventory {
  owned: DogLeashId[];
  selected: Partial<Record<CharacterId, DogLeashId>>;
  lastRoute?: DogWalkRoute;
}

export type DogWalkCommand =
  | { type: 'district_dog_select'; leash: DogLeashId }
  | { type: 'district_dog_start' }
  | { type: 'district_dog_return'; id: string };

const routeDistances=new WeakMap<WalkRoute,number>();
export function walkLength(route:WalkRoute):number {
  const priorLength=routeDistances.get(route);
  if(priorLength!==undefined)return priorLength;
  const length=route.path.reduce((total,point,index)=>{
    const prior=route.path[index-1]??route.from;
    return total+Math.hypot(point.x-prior.x,point.z-prior.z);
  },0);
  routeDistances.set(route,length);
  return length;
}

export const dogWalkDuration = (walk: DistrictDogWalk) => walk.legs.reduce((total, leg) => total + leg.ms, 0);
export const selectedDogLeash = (inventory: DogWalkInventory | undefined, role: CharacterId) =>
  inventory?.selected[role] ?? inventory?.owned[0];

export function dogWalkSegment(walk: DistrictDogWalk, elapsed = walk.elapsed) {
  let index = 0;
  let time = Math.max(0, elapsed);
  while (index < walk.legs.length - 1 && time >= walk.legs[index].ms) {
    time -= walk.legs[index].ms;
    index++;
  }
  const leg = walk.legs[index];
  return { leg, index, time: Math.min(leg.ms, time) };
}

export const stopRoute = (point: Point): WalkRoute => ({ from: point, path: [] });
export const walkYaw = (from: Point, to: Point) => Math.atan2(to.x - from.x, to.z - from.z);

function routeSample(route: WalkRoute, progress: number, fallback: number) {
  const length = walkLength(route);
  const distance = length * progress;
  const point = sampleWalk(route, distance).from;
  const before = sampleWalk(route, Math.max(0, distance - .24)).from;
  const after = sampleWalk(route, Math.min(length, distance + .24)).from;
  const yaw = length > .01 ? walkYaw(before, after) : fallback;
  return { point, yaw };
}

function sampledCompanion(route: WalkRoute, progress: number, fallback: number) {
  const d = route.path.length * progress;
  const at = (index: number) => index < 0 ? route.from : route.path[Math.min(index,route.path.length-1)] ?? route.from;
  const i = Math.floor(d);
  const a = at(i-1), b = at(i), t = d-i;
  const before = at(i-2), after = at(i+1);
  return {point:{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},
    yaw:Math.hypot(after.x-before.x,after.z-before.z)>.02?walkYaw(before,after):fallback};
}

export function dogWalkFrame(walk: DistrictDogWalk, elapsed = walk.elapsed) {
  const { leg, index, time } = dogWalkSegment(walk, elapsed);
  const progress = time / leg.ms;
  const owner = routeSample(leg.owner, progress, leg.yaw ?? 0);
  const dogProgress=leg.phase==='notice'||leg.phase==='resume'?progress*progress*(3-2*progress):progress;
  const dog = leg.dog ? leg.dogSampled
    ? sampledCompanion(leg.dog, progress, leg.dogYaw ?? owner.yaw)
    : routeSample(leg.dog, dogProgress, leg.dogYaw ?? owner.yaw) : owner;
  return { owner, dog, phase: leg.phase, place: leg.place, index, time, progress,
    side: leg.side ?? 1, attached: leg.phase !== 'approach' && (leg.phase !== 'clip' || progress > .59) &&
      (leg.phase !== 'unclip' || progress < .59) };
}

export function validDogWalkInventory(value: unknown): value is DogWalkInventory {
  const inv = value as DogWalkInventory | undefined;
  return !!inv && Array.isArray(inv.owned) && inv.owned.length <= 3 &&
    new Set(inv.owned).size === inv.owned.length && inv.owned.every(dogLeashProduct) &&
    !!inv.selected && typeof inv.selected === 'object' && !Array.isArray(inv.selected) &&
    Object.entries(inv.selected).every(([role, id]) => (role === 'vlad' || role === 'alina') && inv.owned.includes(id)) &&
    (inv.lastRoute === undefined || DOG_WALK_ROUTES.includes(inv.lastRoute));
}

const validPoint = (p: Point) => !!p && Number.isFinite(p.x) && Math.abs(p.x) < 150 &&
  Number.isFinite(p.z) && Math.abs(p.z) < 150;
const validPath = (path: WalkRoute) => !!path && validPoint(path.from) && Array.isArray(path.path) &&
  path.path.length <= 240 && path.path.every(validPoint);

export function validDistrictDogWalk(value: unknown): value is DistrictDogWalk {
  const walk = value as DistrictDogWalk | undefined;
  return !!walk && typeof walk.id === 'string' && walk.id.length <= 48 &&
    (walk.owner === 'vlad' || walk.owner === 'alina') && !!dogLeashProduct(walk.leash) &&
    DOG_WALK_ROUTES.includes(walk.route) && Number.isSafeInteger(walk.startedAt) && walk.startedAt >= 0 &&
    typeof walk.returning === 'boolean' && Number.isInteger(walk.completedStops) &&
    walk.completedStops >= 0 && walk.completedStops <= 3 && Array.isArray(walk.legs) &&
    walk.legs.length > 0 && walk.legs.length <= 35 && walk.legs.every(leg => !!leg &&
      (leg.place === 'home' || leg.place === 'district') && Object.hasOwn(DOG_WALK_PHASES, leg.phase) &&
      Number.isFinite(leg.ms) && leg.ms >= 1 && leg.ms <= 150000 && validPath(leg.owner) && !!leg.dog && validPath(leg.dog) &&
      (leg.dogSampled === undefined || typeof leg.dogSampled === 'boolean') &&
      (leg.side === undefined || leg.side === 1 || leg.side === -1) &&
      (leg.yaw === undefined || Number.isFinite(leg.yaw)) && (leg.dogYaw === undefined || Number.isFinite(leg.dogYaw))) &&
    Number.isFinite(walk.elapsed) && walk.elapsed >= 0 && walk.elapsed <= dogWalkDuration(walk);
}
