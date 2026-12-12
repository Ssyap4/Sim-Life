import type { FloorRect } from '../game/navigation';

export const HOUSE_ENTRY = { x: .48, z: 5.17, width: 2.42 };
export const HOUSE = { minX: -9.50, maxX: 9.50, minZ: -7.58, maxZ: HOUSE_ENTRY.z };
/** Both the original house and east wing share the same exterior rectangle. */
export function isOutdoorHomePoint(p:{x:number;z:number}):boolean {
  return p.x<HOUSE.minX||p.x>HOUSE_WING.maxX||p.z<HOUSE.minZ||p.z>HOUSE.maxZ;
}
export const WEST_WALL = -4.35;
export const EAST_WALL = 4.95;
export const BEDROOM_END = -1.35;
export const WC_START = 2.00;
export const OFFICE_END = -1.10;
// The three future-purpose rooms form a self-contained east wing.
// The original occupied floor plan and its furniture coordinates never move.
export const HOUSE_WING = {
  minX: HOUSE.maxX, maxX: 15.65, minZ: HOUSE.minZ, maxZ: HOUSE.maxZ,
  connector: { z: -2.24, width: 1.90 },
  crossWalls: [-3.60, .88] as const,
  crossDoor: { x: 12.62, width: 1.86 },
};
export const YARD_EXPANSION=5;
export const HOME_FLOOR = { minX: -16, maxX: 22.5, minZ: -14, maxZ: 11.70+YARD_EXPANSION };
// A small, curated perimeter garden. All trunks occupy newly added land.
export const HOME_PERIMETER_TREES = [
  {x:-14.75,z:-6.2,kind:'spruce',size:.97,radius:.52},
  {x:-14.75,z:1.0,kind:'thuja',size:1.0,radius:.46},
  {x:-14.75,z:9.5,kind:'thuja',size:.88,radius:.44},
  {x:21.25,z:-5.5,kind:'spruce',size:1.04,radius:.52},
  {x:21.25,z:2.1,kind:'thuja',size:1.03,radius:.46},
  {x:21.25,z:10.4,kind:'thuja',size:.91,radius:.44},
  {x:-10.8,z:-12.75,kind:'spruce',size:1.08,radius:.56},
  {x:-2.7,z:-12.75,kind:'birch',size:.90,radius:.48},
  {x:5.7,z:-12.75,kind:'spruce',size:1.0,radius:.52},
  {x:14.5,z:-12.75,kind:'birch',size:.91,radius:.48},
  {x:-14.75,z:-10.6,kind:'thuja',size:1.04,radius:.46},
  {x:-14.75,z:5.8,kind:'spruce',size:.81,radius:.48},
  {x:21.25,z:-10.8,kind:'thuja',size:.94,radius:.46},
  {x:21.25,z:6.7,kind:'spruce',size:.84,radius:.48},
  {x:-6.9,z:-12.75,kind:'thuja',size:1.06,radius:.46},
  {x:10.2,z:-12.75,kind:'spruce',size:.90,radius:.48},
] as const;
export const HOME_PERIMETER_FENCE_HEIGHT=1.65;

const WALL_THICKNESS = .19;
const ACTOR_CLEARANCE = .26;
export const HOME_DOORS = {
  bedroom: { x: WEST_WALL, z: -3.60, width: 2.00 },
  spare: { x: WEST_WALL, z: .25, width: 1.95 },
  toilet: { x: WEST_WALL, z: 3.64, width: 1.90 },
  office: { x: EAST_WALL, z: -3.58, width: 2.04 },
  bathroom: { x: EAST_WALL, z: 2.47, width: 2.08 },
} as const;

/** Wall segments stop at the visible jambs. Navigation expands them by body clearance. */
export const HOME_WALLS: readonly FloorRect[] = [
  ...[-1, 1].map(side => {
    const edge = side < 0 ? HOUSE.minX : HOUSE.maxX;
    const jamb = HOUSE_ENTRY.x + side * HOUSE_ENTRY.width / 2;
    return { minX: Math.min(edge, jamb), maxX: Math.max(edge, jamb),
      minZ: HOUSE_ENTRY.z - WALL_THICKNESS / 2, maxZ: HOUSE_ENTRY.z + WALL_THICKNESS / 2 };
  }),
  ...[
    { x: WEST_WALL, doors: [HOME_DOORS.bedroom, HOME_DOORS.spare, HOME_DOORS.toilet] },
    { x: EAST_WALL, doors: [HOME_DOORS.office, HOME_DOORS.bathroom] },
  ].flatMap(({ x, doors }) => {
    const edges = [HOUSE.minZ, ...doors.flatMap(({ z, width }) => [z - width / 2, z + width / 2]), HOUSE.maxZ];
    return edges.flatMap((mark, i) => i % 2 === 0 ? [{
      minX: x - WALL_THICKNESS / 2, maxX: x + WALL_THICKNESS / 2, minZ: mark, maxZ: edges[i + 1],
    }] : []);
  }),
  // New eastern wing: a doorway from the existing office leads to the
  // central landing, with two further internal doors into empty rooms.
  ...[
    [HOUSE.minZ, HOUSE_WING.connector.z - HOUSE_WING.connector.width / 2],
    [HOUSE_WING.connector.z + HOUSE_WING.connector.width / 2, HOUSE.maxZ],
  ].map(([minZ, maxZ]) => ({ minX: HOUSE.maxX - WALL_THICKNESS / 2,
    maxX: HOUSE.maxX + WALL_THICKNESS / 2, minZ, maxZ })),
  ...HOUSE_WING.crossWalls.flatMap(z => [
    { minX: HOUSE_WING.minX, maxX: HOUSE_WING.crossDoor.x - HOUSE_WING.crossDoor.width / 2,
      minZ: z - WALL_THICKNESS / 2, maxZ: z + WALL_THICKNESS / 2 },
    { minX: HOUSE_WING.crossDoor.x + HOUSE_WING.crossDoor.width / 2, maxX: HOUSE_WING.maxX,
      minZ: z - WALL_THICKNESS / 2, maxZ: z + WALL_THICKNESS / 2 },
  ]),
  { minX: HOUSE_WING.maxX - WALL_THICKNESS / 2, maxX: HOUSE_WING.maxX + WALL_THICKNESS / 2,
    minZ: HOUSE.minZ, maxZ: HOUSE.maxZ },
  { minX: HOUSE.maxX, maxX: HOUSE_WING.maxX, minZ: HOUSE.minZ - WALL_THICKNESS / 2,
    maxZ: HOUSE.minZ + WALL_THICKNESS / 2 },
  { minX: HOUSE.maxX, maxX: HOUSE_WING.maxX, minZ: HOUSE.maxZ - WALL_THICKNESS / 2,
    maxZ: HOUSE.maxZ + WALL_THICKNESS / 2 },
  ...[
    { minX: HOUSE.minX, maxX: WEST_WALL, z: BEDROOM_END },
    { minX: HOUSE.minX, maxX: WEST_WALL, z: WC_START },
    { minX: EAST_WALL, maxX: HOUSE.maxX, z: OFFICE_END },
  ].map(({ minX, maxX, z }) => ({ minX, maxX,
    minZ: z - WALL_THICKNESS / 2, maxZ: z + WALL_THICKNESS / 2 })),
];

export const COUNTER = { x: .79, z: -6.86 };
export const HOME_PLACEMENTS = {
  sofa: { x: -2.36, z: 2.02 },
  bed: { x: -6.97, z: -5.86 },
  kitchen: COUNTER,
  kettle: { x: COUNTER.x - 1.68, z: COUNTER.z + .16 },
  coffeeMaker: { x: COUNTER.x + .40, z: COUNTER.z - .12 },
  desk: { x: 7.18, z: -6.72 },
  tv: { x: -2.39, z: -.38 },
  table: { x: 2.39, z: -2.22 },
  vanity: { x: -8.70, z: -2.86 },
  fridge: { x: 3.72, z: COUNTER.z - .26 },
  bedroomLampLeft: { x: -8.84, z: -6.70 },
  bedroomLampRight: { x: -5.12, z: -6.70 },
  bookcase: { x: 8.97, z: -4.49 },
  officeChair: { x: 6.47, z: -2.84 },
  grill: { x: -4.72, z: 6.49 },
  yardTable: { x: -2.68, z: 7.30 },
} as const;

export const BATH_FIXTURES = {
  toilet: { center: { x: -8.30, z: 3.59 }, approach: { x: -7.13, z: 3.59 } },
  shower: { center: { x: 8.36, z: .50 }, approach: { x: 8.08, z: .55 } },
  bathtub: { center: { x: 8.32, z: 3.72 }, approach: { x: 7.21, z: 3.72 } },
  basin: { center: { x: 5.98, z: -.44 }, approach: { x: 5.98, z: .59 } },
  wcBasin: { center: { x: -6.28, z: 2.39 }, approach: { x: -6.28, z: 2.99 } },
} as const;

export const LIBRARY_APPROACH = { x: 8.12, z: -4.48 };
export const HOME_WALK_SPEED = 1.8;

export function homeSeat(id: import('./homeLife').HomeSeat, role: import('./protocol').CharacterId, layout?: HomeLayout) {
  const first = role === 'vlad';
  if(id==='gardenSwing'){
    const x=HOME_GARDEN_SWING.x+(first?-.47:.47);
    return {position:{x,y:first?-.2925:-.2425,z:HOME_GARDEN_SWING.z+.12},yaw:0,approach:{x,z:HOME_GARDEN_SWING.z+1.48}};
  }
  if(id==='gardenBench'){
    const x=HOME_REAR_NOOK.x+(first?-.44:.44);
    return {position:{x,y:first?-.4075:-.3575,z:HOME_REAR_NOOK.z},yaw:0,approach:{x,z:HOME_REAR_NOOK.z+1.18}};
  }
  if(id==='pergola'){
    const seat=HOME_PERGOLA_SEATS[first?2:3];
    return {position:{...seat.position,y:first?-.37:-.32},yaw:seat.yaw,approach:seat.approach};
  }
  const p = furniturePosition(id, layout);
  const seat = {
    sofa: [first ? -.50 : .50, first ? .057 : .106, -.27, Math.PI, first ? -.50 : .50, -1.01],
    officeChair: [.14, first ? -.30 : -.25, 0, Math.PI / 2, 1.02, 0],
    table: [first ? .99 : -.99, first ? -.37 : -.32, 0, first ? -Math.PI / 2 : Math.PI / 2, first ? 1.80 : -1.80, 0],
    yardTable: [first ? -.57 : .57, first ? -.35 : -.30, .72, Math.PI, first ? -.57 : .57, 1.42],
  }[id];
  const [x,y,z,yaw,approachX,approachZ] = seat;
  return { position: {x:p.x+x,y,z:p.z+z}, yaw, approach: {x:p.x+approachX,z:p.z+approachZ} };
}

/** Physical guest anchors; no visit/session is created by these coordinates. */
export function homeGuestSeats(id:'table'|'sofa'|'yardTable',layout?:HomeLayout) {
  const p=furniturePosition(id,layout);
  return [-1,1].map(side=>id==='table'?
    {position:{x:p.x,z:p.z+side*1.14},seatTop:.5575,yaw:side===1?Math.PI:0,
      approach:{x:p.x,z:p.z+side*1.94}}:
    id==='yardTable'?{position:{x:p.x+side*.57,z:p.z-.72},seatTop:.521,yaw:0,
      approach:{x:p.x+side*.57,z:p.z-1.48}}:
    {position:{x:p.x+side*1.24,z:p.z-.36},seatTop:.849,yaw:Math.PI,
      approach:{x:p.x+side*1.38,z:p.z-1.10}});
}

export const DINING_TOP = .86;
// Front reserve lawn, west of both car bays, visible from the default camera.
export const HOME_PERGOLA={x:9.2,z:12.6,width:4.8,depth:3.5} as const;
export const HOME_PERGOLA_ENTRY={x:5.1,z:HOME_PERGOLA.z};
// A small garden pocket at the old pergola, outside the through-walking lane.
export const HOME_REAR_NOOK={x:0,z:-12.25,width:1.9,depth:.64} as const;
export const HOME_REAR_NOOK_FLOWERS=[{x:-1.85,z:-11.95,width:.78,depth:.66},{x:1.85,z:-11.95,width:.78,depth:.66}] as const;
export const HOME_REAR_NOOK_APPROACH={x:0,z:-10.25};
// Candidate front-left lawn placement; independent of the veranda, pergola and car bays.
export const HOME_GARDEN_SWING={x:-3.4,z:13.0,width:2.35,depth:1.38,seatTop:.6075} as const;
// Garden walk uses the free eastern strip, outside car bays and greenhouse.
export const HOME_GARDEN_PATHS:readonly FloorRect[]=[
 {minX:18.35,maxX:19.85,minZ:-11,maxZ:9.03},
 {minX:2.4,maxX:19.85,minZ:-11,maxZ:-9.5},
 {minX:-10.8,maxX:2.4,minZ:-11,maxZ:-9.5},
 {minX:-1.30,maxX:1.30,minZ:-12.76,maxZ:-11},
 {minX:1.42,maxX:HOME_PERGOLA.x-HOME_PERGOLA.width/2,minZ:HOME_PERGOLA.z-.65,maxZ:HOME_PERGOLA.z+.65},
 {minX:HOME_GARDEN_SWING.x-1.42,maxX:HOME_GARDEN_SWING.x+1.42,minZ:HOME_GARDEN_SWING.z-.95,maxZ:HOME_GARDEN_SWING.z+1.12},
 {minX:HOME_GARDEN_SWING.x-.75,maxX:.48,minZ:14.05,maxZ:15.10},
];
export const HOME_REAR_BEDS=[{x:-4.7,z:-8.65,width:2.2,depth:.82},{x:4.7,z:-8.65,width:2.2,depth:.82},{x:9.2,z:-8.65,width:2.2,depth:.82}] as const;
export const HOME_PERGOLA_SEATS=[-1,1].flatMap(side=>[-1,1].map(column=>({
  position:{x:HOME_PERGOLA.x+column*.56,z:HOME_PERGOLA.z+side*1.08},
  seatTop:.53,yaw:side===1?Math.PI:0,
  approach:{x:HOME_PERGOLA.x+column*1.86,z:HOME_PERGOLA.z+side*.46}
})));
export const HOME_VERANDA={x:-3.38,z:7.40,width:4.78,depth:4.30,back:5.27,front:9.53} as const;
export const LOUNGE_HOOKAH_BASE={x:HOME_PLACEMENTS.yardTable.x+1.26,z:HOME_PLACEMENTS.yardTable.z+.04};
export const LOUNGE_HOOKAH={...LOUNGE_HOOKAH_BASE,y:.32};

export function homeFootprint(center: { x: number; z: number },
  minX: number, maxX: number, minZ: number, maxZ: number): FloorRect {
  return { minX: center.x + minX, maxX: center.x + maxX,
    minZ: center.z + minZ, maxZ: center.z + maxZ };
}

const movableBounds = {
  sofa: [-1.84, 1.84, -.53621, .60],
  bed: [-1.34, 1.34, -1.38, 1.35],
  desk: [-1.125, 1.125, -.49, 1.46],
  tv: [-.96, .96, -.275, .284],
  table: [-1.36, 1.36, -1.48, 1.48],
  bookcase: [-.44, .44, -1.02, 1.02],
  officeChair: [-.56, .52, -.64, .64],
  grill: [-.60, .60, -.45, .47],
  yardTable: [-1.04, 1.04, -1.09, 1.09],
} as const;
export type HomeFurnitureId = keyof typeof movableBounds;
export type HomeLayout = Partial<Record<HomeFurnitureId, { x: number; z: number }>>;

/** Shared layout input for furniture roots and walkable footprints. */
export function furniturePosition(id: HomeFurnitureId, layout?: HomeLayout) {
  return layout?.[id] ?? HOME_PLACEMENTS[id];
}

export function furnitureBounds(id: HomeFurnitureId, layout?: HomeLayout) {
  const [minX, maxX, minZ, maxZ] = movableBounds[id];
  return homeFootprint(furniturePosition(id, layout), minX, maxX, minZ, maxZ);
}

const defaultFurnitureBounds = Object.fromEntries(
  (Object.keys(movableBounds) as HomeFurnitureId[]).map(id => [id, furnitureBounds(id)]),
) as Record<HomeFurnitureId, FloorRect>;

export const HOME_FURNITURE = {
  ...defaultFurnitureBounds,
  vanity:homeFootprint(HOME_PLACEMENTS.vanity,-.51,1.14,-.90,.90),
  kitchen: homeFootprint(COUNTER, -2.70, 2.21, -.575, .49),
  kettle: homeFootprint(HOME_PLACEMENTS.kettle, -.31, .31, -.29, .29),
  coffeeMaker: homeFootprint(HOME_PLACEMENTS.coffeeMaker, -.21, .21, -.20, .19),
  toilet: homeFootprint(BATH_FIXTURES.toilet.center, -.66, .62, -.39, .39),
  bathtub: homeFootprint(BATH_FIXTURES.bathtub.center, -.67, .67, -1.08, 1.08),
  basin: homeFootprint(BATH_FIXTURES.basin.center, -.63, .63, -.32, .36),
  wcBasin: homeFootprint(BATH_FIXTURES.wcBasin.center, -.40, .40, -.27, .32),
};

const shower = BATH_FIXTURES.shower.center;
export const HOME_DECOR = [
  homeFootprint(HOME_PLACEMENTS.bedroomLampLeft, -.34, .34, -.38, .38),
  homeFootprint(HOME_PLACEMENTS.bedroomLampRight, -.35, .35, -.38, .38),
  // The shower tray is walkable. Its glazing forms a U with the entrance facing west.
  homeFootprint(shower, -.73, .77, -.91, -.54),
  homeFootprint(shower, -.72, .77, .54, .91),
  homeFootprint(shower, .52, .88, -.91, .91),
];

export const HOME_YARD = {
  gate: { x: HOUSE_ENTRY.x, z: HOME_FLOOR.maxZ+.36, width: 1.46 },
  parking: { x: 14.2, z: 8.63 },
  miniParking: { x: 17.15, z: 8.63 },
  sideOpening: { minZ: 6.85, maxZ: 9.65 },
  planter: { x: -5.73, z: 8.15 },
};

export const HOME_PERGOLA_OBSTACLES=[
  ...[-1,1].flatMap(side=>[-1,1].map(column=>homeFootprint(
    {x:HOME_PERGOLA.x+column*2.18,z:HOME_PERGOLA.z+side*1.50},-.34,.34,-.34,.34))),
  ...[-1,1].map(side=>homeFootprint({x:HOME_PERGOLA.x,z:HOME_PERGOLA.z+side*1.08},-1.30,1.30,-.60,.60)),
  homeFootprint(HOME_PERGOLA,-.72,.72,-.55,.55),
];
export const HOME_STRUCTURE_OBSTACLES = [
  ...HOME_PERGOLA_OBSTACLES,
  homeFootprint(HOME_GARDEN_SWING,-1.43,1.43,-1.10,1.10),
  homeFootprint(HOME_REAR_NOOK,-1.19,1.19,-.56,.56),
  ...HOME_REAR_NOOK_FLOWERS.map(p=>homeFootprint(p,-p.width/2-.26,p.width/2+.26,-p.depth/2-.26,p.depth/2+.26)),
  ...HOME_REAR_BEDS.map(p=>homeFootprint(p,-p.width/2-.26,p.width/2+.26,-p.depth/2-.26,p.depth/2+.26)),
  ...HOME_WALLS.map(wall => ({
    minX: wall.minX - ACTOR_CLEARANCE, maxX: wall.maxX + ACTOR_CLEARANCE,
    minZ: wall.minZ - ACTOR_CLEARANCE, maxZ: wall.maxZ + ACTOR_CLEARANCE,
  })),
  // The old floor boundary used to be the outer wall. Keep the actual walls solid on the expanded plot.
  {minX:HOUSE.minX-.28,maxX:HOUSE.minX+.28,minZ:HOUSE.minZ-.28,maxZ:HOUSE.maxZ+.28},
  {minX:HOUSE.minX-.28,maxX:HOUSE.maxX+.28,minZ:HOUSE.minZ-.28,maxZ:HOUSE.minZ+.28},
  // Keep the central courtyard fence, but open side reserve lawns from the front.
  { minX:-6.22,maxX:-5.68,minZ:HOUSE_ENTRY.z,maxZ:10.10 },
  { minX:5.68,maxX:6.22,minZ:HOUSE_ENTRY.z,maxZ:HOME_YARD.sideOpening.minZ },
  { minX:5.68,maxX:6.22,minZ:HOME_YARD.sideOpening.maxZ,maxZ:10.10 },
  homeFootprint(HOME_YARD.parking, -.99, .99, 2.25, 2.79),
  homeFootprint(HOME_YARD.miniParking,-.82,.82,1.94,2.18),
  homeFootprint(LOUNGE_HOOKAH_BASE,-.24,.24,-.24,.24),
  homeFootprint(HOME_YARD.planter, -.45, .50, -2.11, 2.11),
  ...HOME_PERIMETER_TREES.map(({x,z,radius})=>homeFootprint({x,z},-radius,radius,-radius,radius)),
];

const work = (x: number, y: number, z: number) => ({
  position: { x: COUNTER.x + x, z: COUNTER.z + .83 },
  target: { x: COUNTER.x + x, y, z: COUNTER.z + z },
});
export const KITCHEN_WORK = {
  stove: work(-.87, 1.17, .15),
  wash: work(1.28, 1.09, .14),
  dishes: work(1.28, 1.09, .14),
  tidy: work(.37, 1.04, .29),
  tea: work(-1.68, 1.18, .16),
  coffee: work(.40, 1.20, -.12),
} as const;

export const KITCHEN_ACTIONS = {
  kitchenWash: 'wash', kitchenTidy: 'tidy', kitchenTea: 'tea', kitchenDishes: 'dishes',
} as const;

export const BATH_ACTIONS = {
  toiletUse: 'toilet', wcWash: 'wcBasin', bathShower: 'shower', bathSoak: 'bathtub', bathFoam: 'bathtub', bathWash: 'basin', bathTeeth: 'basin',
} as const;
export const GRILL_WORK = { position: { x: HOME_PLACEMENTS.grill.x, z: HOME_PLACEMENTS.grill.z + .75 },
  target: { x: HOME_PLACEMENTS.grill.x, y: .93, z: HOME_PLACEMENTS.grill.z + .12 } };
export type BathFixture = keyof typeof BATH_FIXTURES;
export type HomeLeisure = 'tv' | 'computer' | 'verdell' | 'simba' | 'chat' | 'stroll';
/** The server selects the furniture; the client must not guess from proximity. */
export type HomeLeisureRoute = import('../game/navigation').WalkRoute & {furnitureId?:number};
export const HOME_STROLL_STOPS = [{x:-2.8,z:9.0},{x:2.65,z:8.0},{x:4.65,z:9.35},{x:6.85,z:8.10},{x:3.15,z:-10.25},{x:-3.15,z:-10.25},{x:19.1,z:-3.5},{x:11,z:-10.25},{x:-9.5,z:-10.25}] as const;
