import type {GameState} from '../src/shared/protocol';
import {PET_IDS,PET_SPEED,type PetId,type PetRoutine} from '../src/shared/pets';
import {HOME_FLOOR,HOUSE_ENTRY} from '../src/shared/home';
import {placeObstacles} from '../src/shared/locations';
import {petAway} from '../src/shared/grooming';
import {weatherAt} from '../src/shared/weather';
import {GAME_MINUTES_PER_REAL_SECOND} from '../src/shared/life';
import {petNavigationGeometry} from '../src/game/PetNavigation';
import {sampleWalk,segmentIsClear,pointIsClear,type FloorPoint,type WalkRoute} from '../src/game/navigation';
import {petRouteDistance} from './petExploration';

const distance=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const at=(r:PetRoutine,id:PetId,now:number)=>sampleWalk(r.route,Math.max(0,now-r.startedAt)*PET_SPEED[id]/GAME_MINUTES_PER_REAL_SECOND);
const isPair=(r:PetRoutine|undefined)=>r?.kind==='event'&&(r.event==='pairPlay'||r.event==='pairPlayReturn');
const safe=(s:GameState,id:PetId,occupied:ReadonlySet<PetId>)=>!occupied.has(id)&&!petAway(s,id)&&!(id==='verdell'&&s.world.dogWalker);
const weatherOK=(s:GameState)=>!['rain','storm','snow'].includes(weatherAt(s.clock).kind);
const needs=(s:GameState,id:PetId)=>{const p=s.pets[id];return p.satiety>=45&&p.energy>=55&&p.bladder>=60;};
const nav=(s:GameState)=>petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
const clear=(r:WalkRoute,g:ReturnType<typeof nav>)=>pointIsClear(r.from,g.obstacles,g.floor)&&r.path.every((p,i)=>segmentIsClear(i?r.path[i-1]:r.from,p,g.obstacles,g.floor));

/** Keep the two authoritative schedules atomic, including after reload or manual interruption. */
export function settlePetPair(s:GameState,now:number,occupied:ReadonlySet<PetId>):boolean{
 const dog=s.pets.verdell,cat=s.pets.simba;
 const a=dog.routine,b=cat.routine;
 if(!isPair(a)&&!isPair(b))return false;
 const paired=isPair(a)&&isPair(b)&&a!.event===b!.event&&a!.startedAt===b!.startedAt&&a!.until===b!.until;
 let valid=paired&&weatherOK(s)&&PET_IDS.every(id=>safe(s,id,occupied)&&needs(s,id));
 const g=valid?nav(s):undefined;
 for(const id of PET_IDS){const p=s.pets[id],r=p.routine;if(!isPair(r))continue;
  const sampled=at(r!,id,now);p.position=sampled.from;
  if(g&&!clear(sampled,g))valid=false;
 }
 if(valid&&a!.until>now)return true;
 const success=valid&&PET_IDS.every(id=>{const p=s.pets[id];return !!p.routine?.goal&&distance(p.position,p.routine.goal)<.08;});
 if(success&&a!.event==='pairPlay'&&startReturnRound(s,now,g!))return true;
 for(const id of PET_IDS){const p=s.pets[id];if(!isPair(p.routine))continue;
  delete p.routine;
  if(success){p.happiness=Math.min(100,p.happiness+6);p.energy=Math.max(0,p.energy-4);}
 }
 return false;
}

function startReturnRound(s:GameState,now:number,g:ReturnType<typeof nav>):boolean{
 const routes=PET_IDS.map(id=>{const r=s.pets[id].routine!.route;const points=[r.from,...r.path].reverse();return {from:points[0],path:points.slice(1)};});
 if(routes.some(r=>!clear(r,g)))return false;
 const residents=(['vlad','alina'] as const).filter(id=>s.world.places[id]==='home').map(id=>s.characters[id]);
 const seconds=Math.max(...routes.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
 for(let t=0;t<=seconds+.15;t+=.15){
  const points=routes.map((r,i)=>sampleWalk(r,t*PET_SPEED[PET_IDS[i]]).from);
  const gap=distance(points[0],points[1]);
  if(gap<.82||gap>3.5||points.some(p=>residents.some(h=>distance(p,h)<.85)))return false;
 }
 for(let i=0;i<2;i++){
  const p=s.pets[PET_IDS[i]],route=routes[i];p.position=route.from;
  p.routine={kind:'event',event:'pairPlayReturn',target:0,startedAt:now,until:now+Math.ceil(seconds*GAME_MINUTES_PER_REAL_SECOND)+10,route,goal:route.path.at(-1)!};
 }
 return true;
}

/** Two short parallel circuits on a clear patch of lawn; never force through furniture. */
export function startPetPair(s:GameState,now:number,occupied:ReadonlySet<PetId>,random=Math.random):boolean{
 if(!weatherOK(s)||!PET_IDS.every(id=>{const p=s.pets[id],r=p.routine;
  return safe(s,id,occupied)&&p.energy>=76&&p.satiety>=62&&p.bladder>=78&&p.happiness>=45&&
   now-(p.lastEventAt??-180)>=180&&(!r||r.kind==='wander')&&
   (!r||r.startedAt===now||at(r,id,now).path.length===0);
 }))return false;
 const origins=PET_IDS.map(id=>{const p=s.pets[id];return p.routine?at(p.routine,id,now).from:p.position;});
 const gap=distance(origins[0],origins[1]);
 if(gap<.95||gap>2.6||origins.some(p=>p.z<HOUSE_ENTRY.z+1))return false;
 if(random()>=.32)return false;
 const g=nav(s);
 const residents=(['vlad','alina'] as const).filter(id=>s.world.places[id]==='home').map(id=>s.characters[id]);
 const initialAngle=random()*Math.PI*2;
 for(let attempt=0;attempt<12;attempt++){
  const angle=initialAngle+attempt*Math.PI/6,sign=attempt%2?1:-1;
  const dx=Math.cos(angle)*1.8,dz=Math.sin(angle)*1.8;
  const tx=-dz*sign,tz=dx*sign;
  const routes=origins.map(from=>({from:{...from},path:[{x:from.x+dx,z:from.z+dz},{x:from.x+dx+tx,z:from.z+dz+tz},{x:from.x+tx,z:from.z+tz}]}));
  if(routes.some(r=>!clear(r,g)||r.path.some(p=>p.z<HOUSE_ENTRY.z+1)))continue;
  const seconds=Math.max(...routes.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
  let good=true;
  for(let t=0;t<=seconds+.15;t+=.15){
   const points=routes.map((r,i)=>sampleWalk(r,t*PET_SPEED[PET_IDS[i]]).from);
   const d=distance(points[0],points[1]);
   if(d<.82||d>3.5||points.some(p=>residents.some(h=>distance(p,h)<.85))){good=false;break;}
  }
  if(!good)continue;
  const until=now+Math.ceil(seconds*GAME_MINUTES_PER_REAL_SECOND)+8+Math.floor(random()*4);
  for(let i=0;i<2;i++){const p=s.pets[PET_IDS[i]],route=routes[i];p.position=route.from;
   p.routine={kind:'event',event:'pairPlay',target:0,startedAt:now,until,route,goal:route.path.at(-1)!};p.lastEventAt=now;
  }
  return true;
 }
 return false;
}
