import { randomUUID } from 'node:crypto';
import { findRoute, nearestClearPoint, pointIsClear, sampleWalk, segmentIsClear, type FloorRect, type WalkRoute } from '../src/game/navigation';
import { districtPoint, HOME_GATE_APPROACH, HOME_GATE_INSIDE } from '../src/shared/district';
import { DOG_WALK_ROUTES, dogWalkDuration, dogWalkFrame, selectedDogLeash, stopRoute, walkLength, walkYaw,
  type DistrictDogWalk, type DogWalkLeg, type DogWalkPhase, type DogWalkPlace, type DogWalkRoute } from '../src/shared/districtDogWalk';
import { petAway } from '../src/shared/grooming';
import { floorFor, placeObstacles, type Point } from '../src/shared/locations';
import { clockMinutes } from '../src/shared/locations';
import { dogLeashProduct } from '../src/shared/petShop';
import type { CharacterId, GameState } from '../src/shared/protocol';
import { pausePetRoutine } from './pets';

type Coordinates = readonly [number, number];
type Visit = { via: Coordinates[]; stops: Coordinates[] };
const routeVisit: Record<DogWalkRoute, { visits: Visit[]; homeward: Coordinates[] }> = {
  neighbors: {
    visits: [
      { via: [[-11,-15.35],[-29,-15.35],[-42,-15.35]], stops: [[-42.30,-16.87],[-41.66,-17.03]] },
      { via: [[-24,-16.2],[-16,-12.1]], stops: [[-14.8,-11.23],[-13.55,-11.55]] },
      { via: [[-10,-10],[-5.3,-10]], stops: [[-1.42,-7.4],[-1.10,-7.03]] },
    ],
    homeward: [[-.6,-10],[-.6,-15.35]],
  },
  green: {
    visits: [
      { via: [[10,-15.35],[13.35,-10]], stops: [[7.85,-11.45],[8,-11.7]] },
      { via: [[13.35,-10],[13.35,-.3],[13.35,7.3]], stops: [[10.95,10.7],[10,11.35]] },
      { via: [[13.35,7.3],[15.6,15.2],[15.6,24]], stops: [[12.15,24.4],[11.85,24.15]] },
    ],
    homeward: [[15.6,16],[13.35,7.5],[13.35,-10],[4,-15.35]],
  },
  far: {
    visits: [
      { via: [[12,-15.35],[27,-15.35],[36,-15.35]], stops: [[34,-16.2],[32.6,-16.2]] },
      { via: [[25,-15.35],[19.1,-13]], stops: [[21.75,-10.8],[22.3,-11.05]] },
      { via: [[13.35,-10],[13.35,3.8],[11,7.3],[5,7.3]], stops: [[3.5,11.55],[4.3,11.85]] },
    ],
    homeward: [[.5,7.3],[-.5,-.6],[.5,-10],[.5,-15.35]],
  },
};

const point = ([x,z]:Coordinates) => districtPoint({ x,z });
const distance = (a:Point,b:Point) => Math.hypot(a.x-b.x,a.z-b.z);
const lerp = (a:Point,b:Point,t:number) => ({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const offset = (p:Point,yaw:number,side:number,forward:number):Point => ({
  x:p.x+Math.cos(yaw)*side+Math.sin(yaw)*forward,
  z:p.z-Math.sin(yaw)*side+Math.cos(yaw)*forward,
});
const end = (route:WalkRoute) => route.path.at(-1) ?? route.from;
const streetFloor = floorFor('district');
const streetObstacles = placeObstacles('district');
const streetClearance=streetObstacles.map(r=>({
  minX:r.minX-.23,maxX:r.maxX+.23,minZ:r.minZ-.23,maxZ:r.maxZ+.23,
}));
const cachedDistrictRoutes=new Map<string,DogWalkLeg[]|null>();

function routeThrough(from:Point, points:Point[], obstacles:readonly FloorRect[], floor:FloorRect):WalkRoute|undefined {
  const path:Point[] = [];
  let previous = from;
  for (const point of points) {
    const target = nearestClearPoint(point, obstacles, floor);
    if (!target || distance(point,target) > .65) return;
    if (distance(previous,target) < .02) continue;
    const leg = findRoute(previous,target,obstacles,floor);
    if (!leg) return;
    path.push(...leg);
    previous = target;
  }
  return {from, path};
}

function companionPath(owner:WalkRoute, start:Point, obstacles:readonly FloorRect[], floor:FloorRect):WalkRoute {
  const length = walkLength(owner);
  const samples = Math.ceil(length/.34);
  const path:Point[] = [];
  let prior = start;
  for (let i=1;i<=samples;i++) {
    const d = length*i/samples;
    const person = sampleWalk(owner,d).from;
    const back = sampleWalk(owner,Math.max(0,d-.5)).from;
    const ahead = sampleWalk(owner,Math.min(length,d+.50)).from;
    const yaw = walkYaw(back,ahead);
    const stride = .12*Math.sin(d*1.7);
    const options = [offset(person,yaw,.62,.34+stride),offset(person,yaw,.43,.14),
      offset(person,yaw,.35,-.3),offset(person,yaw,-.37,.13),back,person];
    const position = options.find(p => distance(prior,p)<1.02 &&
      segmentIsClear(prior,p,obstacles,floor) && segmentIsClear(person,p,obstacles,floor));
    prior=position??prior;
    path.push(prior);
  }
  return {from:start,path};
}

const pause = (place:DogWalkPlace, phase:DogWalkPhase, ms:number, owner:Point, dog:Point, side?:1|-1, dogYaw?:number):DogWalkLeg => ({
  place,phase,ms,owner:stopRoute(owner),dog:stopRoute(dog),yaw:walkYaw(owner,dog),...(dogYaw===undefined?{}:{dogYaw}),...(side===undefined?{}:{side}),
});
const move = (place:DogWalkPlace, phase:DogWalkPhase, owner:WalkRoute, dog:WalkRoute, speed:number, minimum=150, dogSampled=true):DogWalkLeg => ({
  place,phase,owner,dog,dogSampled,ms:Math.max(minimum,Math.round(1000*walkLength(owner)/speed)),
});

export function districtRouteLegs(route:DogWalkRoute,variation:number):DogWalkLeg[]|undefined {
  const key=route+':'+variation;
  if(!cachedDistrictRoutes.has(key)){
    const legs=buildDistrictRoute(route,variation);
    const safe=legs?.every(leg=>leg.owner.path.length===0||leashRouteIsClear(leg,streetObstacles,streetFloor));
    cachedDistrictRoutes.set(key,safe?legs!:null);
  }
  return cachedDistrictRoutes.get(key)??undefined;
}

function leashRouteIsClear(leg:DogWalkLeg,obstacles:readonly FloorRect[],floor:FloorRect):boolean {
  const walk={legs:[leg]} as DistrictDogWalk;
  for(let elapsed=0;elapsed<=leg.ms;elapsed+=110){
    const frame=dogWalkFrame(walk,elapsed);
    if(distance(frame.owner.point,frame.dog.point)>1.30||
      !segmentIsClear(frame.owner.point,frame.dog.point,obstacles,floor))return false;
  }
  return true;
}

function buildDistrictRoute(route:DogWalkRoute, variation:number):DogWalkLeg[]|undefined {
  const legs:DogWalkLeg[]=[];
  let person = HOME_GATE_APPROACH;
  let dog = {x:person.x+.35,z:person.z+.28};
  const go = (points:Point[], phase:'walk'|'return'='walk') => {
    const owner=routeThrough(person,points,streetClearance,streetFloor);
    if(!owner)return false;
    const companion=companionPath(owner,dog,streetObstacles,streetFloor);
    legs.push(move('district',phase,owner,companion,1.35));
    person=end(owner); dog=end(companion);
    return true;
  };
  const sketch=routeVisit[route];
  for (const [index,visit] of sketch.visits.entries()) {
    const spot=point(visit.stops[(variation+index)%visit.stops.length]);
    const incoming=point(visit.via.at(-1)!);
    const angle=walkYaw(incoming,spot);
    const ownerStop=offset(spot,angle,-.62,-.52);
    if(!go([...visit.via.map(point),ownerStop]))return;
    if (distance(spot,person) > 1.15 || !segmentIsClear(dog,spot,streetObstacles,streetFloor) ||
      !segmentIsClear(person,spot,streetObstacles,streetFloor)) return;
    const side= ((variation+index)%2===0 ? 1 : -1) as 1|-1;
    const notice=pause('district','notice',1450,person,dog,side,angle);
    notice.dog={from:dog,path:[spot]};
    legs.push(notice,
      pause('district','sniff',2400,person,spot,side,angle),
      pause('district','mark',4450,person,spot,side,angle),
      pause('district','scratch',2500,person,spot,side,angle));
    const regroup=lerp(spot,person,.32);
    const resume=pause('district','resume',1050,person,spot,side,angle);
    resume.dog={from:spot,path:[regroup]};
    legs.push(resume);
    dog=regroup;
  }
  if(!go([...sketch.homeward.map(point),HOME_GATE_APPROACH],'return'))return;
  return legs;
}

export function startDistrictDogWalk(source:GameState,role:CharacterId,random=Math.random) {
  const world=source.world;
  const pet=source.pets.verdell;
  const leash=selectedDogLeash(world.dogWalkInventory,role);
  if(!leash)return 'Сначала купи поводок в зоомагазине «Лапки»';
  if(world.dogWalker || world.districtDogWalk || petAway(source,'verdell'))return 'Верделл уже занят';
  if(world.places[role]!=='home'||source.activeShifts[role]||source.careers.residents[role].shift||
    source.characters[role].pose!=='idle')return 'Для прогулки нужно быть дома и свободным';
  if(pet.routine?.training || ['bath','eat','toilet','bedTogether','carry','lesson'].includes(pet.routine?.kind??''))
    return 'Дождись, пока Верделл закончит своё занятие';
  const floor=floorFor('home'),obstacles=placeObstacles('home',source.furnishing,undefined,source.garden?.installed);
  const current=source.characters[role];
  const human=nearestClearPoint(current,obstacles,floor),dog=nearestClearPoint(pet.position,obstacles,floor);
  if(!human||!dog)return 'Освободи проход к Верделлу и калитке';
  const positions=Array.from({length:8},(_,i)=>offset(dog,i*Math.PI/4,0,.70))
    .filter(p=>pointIsClear(p,obstacles,floor)&&segmentIsClear(p,dog,obstacles,floor))
    .sort((a,b)=>distance(human,a)-distance(human,b));
  const meet=positions.map(p=>routeThrough(human,[p],obstacles,floor)).find(Boolean);
  if(!meet)return 'Освободи проход к Верделлу';
  const gate={x:HOME_GATE_INSIDE.x,z:HOME_GATE_INSIDE.z};
  const out=routeThrough(end(meet),[gate],obstacles,floor);
  const home=homeArrival(source,role);
  if(!out||!home)return 'Освободи проход к калитке';
  const before=[
    move('home','approach',meet,stopRoute(dog),1.5,350,false),
    pause('home','clip',2500,end(meet),dog,undefined,walkYaw(dog,end(meet))),
    move('home','exit',out,companionPath(out,dog,obstacles,floor),1.47),
  ];
  const variation=Math.floor(random()*2);
  const plans=DOG_WALK_ROUTES.map(route=>{
    const district=districtRouteLegs(route,variation)??districtRouteLegs(route,1-variation);
    return district?{route,legs:[...before,...district,...home]}:undefined;
  }).filter((p):p is NonNullable<typeof p>=>!!p).filter(p=>{
    const total=p.legs.reduce((acc,l)=>acc+l.ms,0);
    return total>=120000&&total<=180000;
  });
  const distinct=plans.filter(p=>p.route!==world.dogWalkInventory?.lastRoute);
  const choices=distinct.length?distinct:plans;
  const plan=choices[Math.floor(random()*choices.length)];
  if(!plan)return 'Свободный маршрут прогулки пока недоступен';
  const walk:DistrictDogWalk={id:randomUUID(),owner:role,leash,route:plan.route,startedAt:Date.now(),
    elapsed:0,completedStops:0,returning:false,legs:plan.legs};
  source.world.districtDogWalk=walk;
  source.world.dogWalker=role;
  world.dogWalkInventory!.lastRoute=plan.route;
  delete world.parkDog;
  pausePetRoutine(source,'verdell',clockMinutes(source.clock));
  placeDogWalk(source,walk);
  return walk;
}

function homeArrival(source:GameState,role:CharacterId): DogWalkLeg[]|undefined {
  const floor=floorFor('home'),obstacles=placeObstacles('home',source.furnishing,undefined,source.garden?.installed);
  const gate={x:HOME_GATE_INSIDE.x,z:HOME_GATE_INSIDE.z};
  const dog={x:gate.x+.34,z:gate.z-.32};
  const goal={x:gate.x+(role==='vlad'?-.52:.52),z:gate.z-2.35};
  const path=routeThrough(gate,[goal],obstacles,floor);
  if(!path)return;
  const dogPath=companionPath(path,dog,obstacles,floor);
  return [move('home','return',path,dogPath,1.24),
    pause('home','unclip',2600,end(path),end(dogPath),undefined,walkYaw(end(dogPath),end(path)))];
}

export function returnDistrictDogWalk(source:GameState,role:CharacterId,id:string): boolean {
  const walk=source.world.districtDogWalk;
  if(!walk||walk.owner!==role||walk.id!==id)return false;
  const frame=dogWalkFrame(walk);
  if(walk.returning||frame.phase==='return'||frame.phase==='unclip')return true;
  const {place,owner,dog}=frame;
  const home=homeArrival(source,role);
  if(!home)return false;
  const obstacles=placeObstacles(place,source.furnishing,undefined,source.garden?.installed);
  if(place==='district'){
    const district=routeThrough(owner.point,[HOME_GATE_APPROACH],streetClearance,streetFloor)??
      routeThrough(owner.point,[HOME_GATE_APPROACH],obstacles,streetFloor);
    if(!district)return false;
    home.unshift(move('district','return',district,companionPath(district,dog.point,obstacles,streetFloor),1.35));
  }else if(!frame.attached){
    delete source.world.districtDogWalk;
    source.world.dogWalker=null;
    delete source.pets.verdell.parkPosition;
    return true;
  }else{
    home.splice(0,home.length,pause('home','unclip',2500,owner.point,dog.point));
  }
  walk.legs=home;
  walk.elapsed=0;
  walk.returning=true;
  return true;
}

// A standing observer can occupy a long sidewalk indefinitely. Preserve the
// current absolute time and endpoints when there is room for a local detour.
export function detourDistrictDogWalk(walk:DistrictDogWalk,blocker:Point):boolean {
  const frame=dogWalkFrame(walk);
  const old=walk.legs[frame.index];
  if(frame.place!=='district'||old.owner.path.length===0||walk.legs.length>=34)return false;
  const radius=.49;
  const obstacle={minX:blocker.x-radius,maxX:blocker.x+radius,minZ:blocker.z-radius,maxZ:blocker.z+radius};
  const obstacles=[...streetObstacles,obstacle];
  const wide=[...streetClearance,obstacle];
  const length=walkLength(old.owner);
  const position=length*frame.progress;
  const joinAt=sampleWalk(old.owner,Math.min(length,position+3.4));
  const bypass=routeThrough(frame.owner.point,[joinAt.from],wide,streetFloor);
  if(!bypass||distance(end(bypass),joinAt.from)>.02)return false;
  const owner={from:bypass.from,path:[...bypass.path,...joinAt.path]};
  const dog=companionPath(owner,frame.dog.point,obstacles,streetFloor);
  const dogGoal=end(old.dog!);
  if(distance(end(dog),dogGoal)>.04){
    const previous=dog.path.length>1?dog.path.at(-2)!:dog.from;
    if(distance(previous,dogGoal)>.8||!segmentIsClear(previous,dogGoal,obstacles,streetFloor))return false;
    dog.path[dog.path.length-1]=dogGoal;
  }
  const route=move('district',old.phase,owner,dog,1.35);
  if(!leashRouteIsClear(route,obstacles,streetFloor))return false;
  if(frame.time<1)walk.legs.splice(frame.index,1,route);
  else{
    const prefix={...old,ms:frame.time};
    walk.legs.splice(frame.index,1,prefix,route);
  }
  return true;
}

export function placeDogWalk(state:GameState,walk:DistrictDogWalk): void {
  const frame=dogWalkFrame(walk);
  if(state.world.places[walk.owner]!==frame.place && frame.place==='home'){
    state.world.bags[walk.owner]=0;
    state.world.tableBags=0;
  }
  state.world.places[walk.owner]=frame.place;
  Object.assign(state.characters[walk.owner],frame.owner.point,{pose:'idle'});
  if(frame.place==='home'){
    delete state.pets.verdell.parkPosition;
    state.pets.verdell.position=frame.dog.point;
  }else state.pets.verdell.parkPosition=frame.dog.point;
}

export function advanceDistrictDogWalk(state:GameState,activeMs:number) {
  const walk=state.world.districtDogWalk;
  if(!walk||activeMs<=0)return false;
  const from=dogWalkFrame(walk);
  const before=walk.elapsed;
  walk.elapsed=Math.min(dogWalkDuration(walk),before+activeMs);
  const after=dogWalkFrame(walk);
  if(!walk.returning){
    for(let i=from.index;i<after.index;i++)if(walk.legs[i].phase==='mark'){
      const pet=state.pets.verdell;
      if(walk.completedStops===0)pet.bladder=100;
      walk.completedStops++;
    }
  }
  placeDogWalk(state,walk);
  if(walk.elapsed>=dogWalkDuration(walk)){
    const pet=state.pets.verdell;
    const reward=walk.returning?walk.completedStops/3:1;
    pet.happiness=Math.min(100,pet.happiness+9*reward);
    pet.bond=Math.min(100,pet.bond+4*reward);
    pet.energy=Math.max(0,pet.energy-5*reward);
    pet.cleanliness=Math.max(0,(pet.cleanliness??100)-5*reward);
    delete pet.parkPosition;
    delete state.world.districtDogWalk;
    state.world.dogWalker=null;
    return true;
  }
  return before===0||from.index!==after.index;
}

export function selectDistrictDogLeash(state:GameState,role:CharacterId,id:unknown): boolean {
  const leash=dogLeashProduct(id);
  const inv=state.world.dogWalkInventory;
  if(!leash||!inv?.owned.includes(leash.id)||state.world.districtDogWalk?.owner===role)return false;
  inv.selected[role]=leash.id;
  return true;
}
