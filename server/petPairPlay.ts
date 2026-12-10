import {guestVisualPose} from '../src/shared/guestVisits125';
import type {GameState} from '../src/shared/protocol';
import {PET_IDS,PET_SPEED,type PetId,type PetRoutine} from '../src/shared/pets';
import {HOME_FLOOR,HOUSE_ENTRY,isOutdoorHomePoint} from '../src/shared/home';
import {placeObstacles} from '../src/shared/locations';
import {petAway} from '../src/shared/grooming';
import {weatherAt} from '../src/shared/weather';
import {GAME_MINUTES_PER_REAL_SECOND} from '../src/shared/life';
import {petNavigationGeometry,planPetRoute} from '../src/game/PetNavigation';
import {sampleWalk,segmentIsClear,pointIsClear,type FloorPoint,type WalkRoute} from '../src/game/navigation';
import {petRouteDistance} from './petExploration';

const distance=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const at=(r:PetRoutine,id:PetId,now:number)=>sampleWalk(r.route,Math.max(0,now-r.startedAt)*PET_SPEED[id]/GAME_MINUTES_PER_REAL_SECOND);
const isPair=(r:PetRoutine|undefined)=>r?.kind==='event'&&(r.event==='pairMeet'||r.event==='pairPlay'||r.event==='pairPlayReturn'||r.event==='pairTease'||r.event==='pairChase'||r.event==='pairRest');
const safe=(s:GameState,id:PetId,occupied:ReadonlySet<PetId>)=>!occupied.has(id)&&!petAway(s,id)&&!(id==='verdell'&&s.world.dogWalker);
const weatherOK=(s:GameState)=>!['rain','storm','snow'].includes(weatherAt(s.clock).kind);
const needs=(s:GameState,id:PetId)=>{const p=s.pets[id];return p.satiety>=45&&p.energy>=55&&p.bladder>=60;};
const nav=(s:GameState)=>petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
const clear=(r:WalkRoute,g:ReturnType<typeof nav>)=>pointIsClear(r.from,g.obstacles,g.floor)&&r.path.every((p,i)=>segmentIsClear(i?r.path[i-1]:r.from,p,g.obstacles,g.floor));

/** Keep leisure paths clear of actual guest movement, including a guest's
 * future position on their already scheduled route. Never turn guests into
 * permanent furniture obstacles (which would trap pets near them). */
function guestClear(s:GameState,point:FloorPoint,minute:number){
 return !(s.guestVisits?.items??[]).some(v=>{const p=guestVisualPose(v,minute);return !!p&&distance(p,point)<.90;});
}
export function guestRouteClear(s:GameState,r:WalkRoute,id:PetId,now:number,seconds=petRouteDistance(r)/PET_SPEED[id]){
 if(!s.guestVisits?.items.length)return true;
 if(seconds>90)return false;
 for(let t=0;t<=seconds+.15;t+=.15)if(!guestClear(s,sampleWalk(r,t*PET_SPEED[id]).from,now+t*GAME_MINUTES_PER_REAL_SECOND))return false;
 return true;
}
export function pairCircuitOffsets(angle:number,sign:number,variant:number){
 const shapes=[[[1.8,0],[1.8,1.8],[0,1.8]],[[1.55,0],[2.25,.85],[1.1,1.6]],[[1.35,.35],[2.0,-.55],[2.65,.35]],[[1.4,0],[.65,1.35],[-.65,.95]]];
 return shapes[variant%shapes.length].map(([x,z])=>({x:x*Math.cos(angle)-z*sign*Math.sin(angle),z:x*Math.sin(angle)+z*sign*Math.cos(angle)}));
}

/** Keep the two authoritative schedules atomic, including after reload or manual interruption. */
export function settlePetPair(s:GameState,now:number,occupied:ReadonlySet<PetId>):boolean{
 const dog=s.pets.verdell,cat=s.pets.simba;
 const a=dog.routine,b=cat.routine;
 if(!isPair(a)&&!isPair(b))return false;
 const paired=isPair(a)&&isPair(b)&&a!.event===b!.event&&a!.startedAt===b!.startedAt&&a!.until===b!.until&&a!.target===b!.target&&(a!.target===0||a!.target===1);
 const resting=a?.event==='pairRest';let valid=paired&&((resting&&!PET_IDS.some(id=>isOutdoorHomePoint(s.pets[id].position)))||weatherOK(s))&&PET_IDS.every(id=>safe(s,id,occupied)&&needs(s,id));
 const g=valid?nav(s):undefined;
 for(const id of PET_IDS){const p=s.pets[id],r=p.routine;if(!isPair(r))continue;
  const sampled=at(r!,id,now);p.position=sampled.from;
  if(g&&(!clear(sampled,g)||!guestRouteClear(s,sampled,id,now,Math.max(0,(r!.until-now)/GAME_MINUTES_PER_REAL_SECOND))))valid=false;
 }
 if(valid&&a!.until>now)return true;
 const success=valid&&PET_IDS.every(id=>{const p=s.pets[id];return !!p.routine?.goal&&distance(p.position,p.routine.goal)<.08;});
 if(success&&a!.event==='pairMeet'){
  for(const id of PET_IDS)delete s.pets[id].routine;
  return startCircuit(s,now,PET_IDS.map(id=>s.pets[id].position),()=>((Math.floor(now)%97)/97));
 }
  if(success&&a!.event==='pairTease'){
  const origins=PET_IDS.map(id=>s.pets[id].position);
  const routes=chaseRoutes(s,origins,now,a!.target,g!);
  for(const id of PET_IDS)delete s.pets[id].routine;
  if(!routes)return false;
  scheduleChase(s,now,routes,a!.target);return true;
 }
 if(success&&(a!.event==='pairPlay'||a!.event==='pairChase')&&startReturnRound(s,now,g!))return true;
 for(const id of PET_IDS){const p=s.pets[id];if(!isPair(p.routine))continue;
  delete p.routine;
  if(success){p.happiness=Math.min(100,p.happiness+(resting?3:6));p.energy=Math.max(0,Math.min(100,p.energy+(resting?5:-4)));}
 }
 return false;
}

function startReturnRound(s:GameState,now:number,g:ReturnType<typeof nav>):boolean{
 const routes=PET_IDS.map(id=>{const r=s.pets[id].routine!.route;const points=[r.from,...r.path].reverse();return {from:points[0],path:points.slice(1)};});
 if(routes.some((r,i)=>!clear(r,g)||!guestRouteClear(s,r,PET_IDS[i],now)))return false;
 const residents=(['vlad','alina'] as const).filter(id=>s.world.places[id]==='home').map(id=>s.characters[id]);
 const seconds=Math.max(...routes.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
 for(let t=0;t<=seconds+.15;t+=.15){
  const points=routes.map((r,i)=>sampleWalk(r,t*PET_SPEED[PET_IDS[i]]).from);
  const gap=distance(points[0],points[1]);
  if(gap<(s.pets.verdell.routine?.event==='pairChase'?1.22:.82)||gap>3.5||points.some(p=>residents.some(h=>distance(p,h)<.85)))return false;
 }
 for(let i=0;i<2;i++){
  const p=s.pets[PET_IDS[i]],route=routes[i];p.position=route.from;
  p.routine={kind:'event',event:'pairPlayReturn',target:0,startedAt:now,until:now+Math.ceil(seconds*GAME_MINUTES_PER_REAL_SECOND)+10,route,goal:route.path.at(-1)!};
 }
 return true;
}

/** Two short parallel circuits on a clear patch of lawn; never force through furniture. */
export function startPetPair(s:GameState,now:number,occupied:ReadonlySet<PetId>,random=Math.random,gather=false):boolean{
 if(!weatherOK(s)||!PET_IDS.every(id=>{const p=s.pets[id],r=p.routine;
  return safe(s,id,occupied)&&p.energy>=68&&p.satiety>=53&&p.bladder>=70&&
   now-(p.lastEventAt??-180)>=90&&(!r||r.kind==='wander')&&
   (gather||!r||r.startedAt===now||at(r,id,now).path.length===0);
 }))return false;
 const origins=PET_IDS.map(id=>{const p=s.pets[id];return p.routine?at(p.routine,id,now).from:p.position;});
 const gap=distance(origins[0],origins[1]);
 if(random()>=(gather?.52:.32))return false;
 if(gap>=.95&&gap<=2.6&&origins.every(p=>p.z>HOUSE_ENTRY.z+1)&&startCircuit(s,now,origins,random))return true;
 if(!gather)return false;
 // Meet at two separate, reachable places before starting the game.
 // Try a bounded set near the veranda and lawn, respecting installed objects.
 const g=nav(s);
 const people=(['vlad','alina'] as const).filter(r=>s.world.places[r]==='home').map(r=>s.characters[r]);
 const spots=[{x:-3.8,z:8.7},{x:-2.7,z:9.6},{x:-1.8,z:8.1},{x:.5,z:9.5},{x:2.7,z:8.1},{x:3.8,z:9.5},{x:4.7,z:7.8}];
 const pairs=spots.flatMap(a=>spots.filter(b=>distance(a,b)>=1.1&&distance(a,b)<=2.5).map(b=>[a,b]))
  .filter(pair=>pair.every(p=>pointIsClear(p,g.obstacles,g.floor)&&people.every(h=>distance(p,h)>=1)))
  .sort((a,b)=>a.reduce((n,p,i)=>n+distance(p,origins[i]),0)-b.reduce((n,p,i)=>n+distance(p,origins[i]),0));
 for(const goals of pairs.slice(0,8)){
  const routes=origins.map((p,i)=>planPetRoute(p,goals[i],g));
  if(routes.some((r,i)=>!r||r.path.length>60||petRouteDistance(r)>20||distance(r.path.at(-1)??r.from,goals[i])>.035||!clear(r,g)))continue;
  const paths=routes as WalkRoute[];
  if(paths.some((r,i)=>!guestRouteClear(s,r,PET_IDS[i],now)))continue;
  const seconds=Math.max(...paths.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
  for(let i=0;i<2;i++){
   const p=s.pets[PET_IDS[i]],route=paths[i];p.position=route.from;
   p.routine={kind:'event',event:'pairMeet',target:0,startedAt:Math.floor(now),until:Math.ceil(now+seconds*GAME_MINUTES_PER_REAL_SECOND+5),route,goal:goals[i]};p.lastEventAt=Math.floor(now);
  }
  return true;
 }
 return false;
}
/** A separate shared leisure action. Both pets must already be settled in
 * adjacent clear spots; no new routes, forced teleport or reward on cancel. */
export function startPetRestTogether(s:GameState,now:number,occupied:ReadonlySet<PetId>,random=Math.random):boolean{
 if(!PET_IDS.every(id=>{const p=s.pets[id],r=p.routine;
  return safe(s,id,occupied)&&p.energy>=64&&p.energy<=78&&p.satiety>=55&&p.bladder>=74&&
   now-(p.lastEventAt??-180)>=120&&r?.kind==='wander'&&at(r,id,now).path.length===0;
 }))return false;
 const origins=PET_IDS.map(id=>at(s.pets[id].routine!,id,now).from);
 const gap=distance(origins[0],origins[1]),outdoor=isOutdoorHomePoint(origins[0]);
 if(gap<1.15||gap>2.65||isOutdoorHomePoint(origins[1])!==outdoor||outdoor&&!weatherOK(s))return false;
 if(random()>=.30)return false;
 const g=nav(s);
 const people=(['vlad','alina'] as const).filter(id=>s.world.places[id]==='home').map(id=>s.characters[id]);
 if(!segmentIsClear(origins[0],origins[1],g.obstacles,g.floor)||origins.some(p=>
  !pointIsClear(p,g.obstacles,g.floor)||people.some(h=>distance(p,h)<1.1)||!guestClear(s,p,now)))return false;
 const until=now+28;
 for(let i=0;i<2;i++){
  const p=s.pets[PET_IDS[i]],point={...origins[i]};
  p.position=point;p.lastEventAt=now;
  p.routine={kind:'event',event:'pairRest',target:0,startedAt:now,until,goal:point,route:{from:point,path:[]}};
 }
 return true;
}

/** A leader runs ahead while the follower traverses its earlier footprints.
 * Sample both timed routes, rather than merely checking the endpoints. */
function chaseRoutes(s:GameState,origins:FloorPoint[],now:number,leader:number,g=nav(s)):WalkRoute[]|undefined{
 const a=origins[leader],b=origins[1-leader],gap=distance(a,b);
 if(gap<1.10||gap>2.25)return;
 const ux=(a.x-b.x)/gap,uz=(a.z-b.z)/gap;
 const people=(['vlad','alina'] as const).filter(id=>s.world.places[id]==='home').map(id=>s.characters[id]);
 for(const bend of [1,-1,.55,-.55]){
  const p={x:a.x+ux*1.35,z:a.z+uz*1.35};
  const q={x:p.x+ux*.8-uz*bend*1.15,z:p.z+uz*.8+ux*bend*1.15};
  const end={x:q.x+ux*1.30,z:q.z+uz*1.30};
  const routes:WalkRoute[]=[];
  routes[leader]={from:a,path:[p,q,end]};
  routes[1-leader]={from:b,path:[a,p,q]};
  if(routes.some(r=>!clear(r,g)||[r.from,...r.path].some(p=>p.z<HOUSE_ENTRY.z+1)))continue;
  const seconds=Math.max(...routes.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
  let good=true;
  for(let t=0;t<=seconds+.15;t+=.10){
   const points=routes.map((r,i)=>sampleWalk(r,t*PET_SPEED[PET_IDS[i]]).from);
   const d=distance(points[0],points[1]);
   if(d<1.22||d>3.5||points.some(p=>people.some(h=>distance(p,h)<.85)||!guestClear(s,p,now+t*GAME_MINUTES_PER_REAL_SECOND))){good=false;break;}
  }
  if(good)return routes;
 }
}
function scheduleChase(s:GameState,now:number,routes:WalkRoute[],leader:number){
 const seconds=Math.max(...routes.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
 const until=now+Math.ceil(seconds*GAME_MINUTES_PER_REAL_SECOND)+8;
 for(const [i,id] of PET_IDS.entries()){
  const p=s.pets[id],route=routes[i];p.position=route.from;
  p.routine={kind:'event',event:'pairChase',target:leader,startedAt:now,until,route,goal:route.path.at(-1)!};
 }
}
/** Rare additional game. Stationary invitation before a genuine chase.
 * No contact, combat, teleports, inventory or reward for the invitation. */
export function startPetTease(s:GameState,now:number,occupied:ReadonlySet<PetId>,random=Math.random):boolean{
 if(!weatherOK(s)||!PET_IDS.every(id=>{const p=s.pets[id],r=p.routine;return safe(s,id,occupied)&&p.energy>=79&&p.satiety>=55&&p.bladder>=74&&p.happiness>=50&&now-(p.lastEventAt??-180)>=100&&(!r||r.kind==='wander'&&at(r,id,now).path.length===0);}))return false;
 const origins=PET_IDS.map(id=>s.pets[id].routine?at(s.pets[id].routine!,id,now).from:s.pets[id].position);
 const gap=distance(origins[0],origins[1]);
 if(gap<1.10||gap>2.25||origins.some(p=>p.z<HOUSE_ENTRY.z+1))return false;
 const chance=random();if(chance<.18||chance>=.34)return false;
 const g=nav(s),until=now+6;
 const preferred=chance<.26?0:1;
 const leader=[preferred,1-preferred].find(i=>!!chaseRoutes(s,origins,until,i,g));
 if(leader===undefined||!segmentIsClear(origins[0],origins[1],g.obstacles,g.floor)||origins.some((p,i)=>!guestRouteClear(s,{from:p,path:[]},PET_IDS[i],now,6/GAME_MINUTES_PER_REAL_SECOND)))return false;
 for(const [i,id] of PET_IDS.entries()){
  const p=s.pets[id],point={...origins[i]};p.position=point;p.lastEventAt=now;
  p.routine={kind:'event',event:'pairTease',target:leader,startedAt:now,until,route:{from:point,path:[]},goal:point};
 }
 return true;
}

function startCircuit(s:GameState,now:number,origins:FloorPoint[],random:()=>number):boolean{
 const g=nav(s);
 const residents=(['vlad','alina'] as const).filter(id=>s.world.places[id]==='home').map(id=>s.characters[id]);
 const initialAngle=random()*Math.PI*2,variant=Math.min(3,Math.floor(random()*4));
 for(let attempt=0;attempt<12;attempt++){
  const angle=initialAngle+attempt*Math.PI/6,sign=attempt%2?1:-1;
  const offsets=pairCircuitOffsets(angle,sign,variant);
  const routes=origins.map(from=>({from:{...from},path:offsets.map(p=>({x:from.x+p.x,z:from.z+p.z}))}));
  if(routes.some(r=>!clear(r,g)||r.path.some(p=>p.z<HOUSE_ENTRY.z+1)))continue;
  const seconds=Math.max(...routes.map((r,i)=>petRouteDistance(r)/PET_SPEED[PET_IDS[i]]));
  let good=true;
  for(let t=0;t<=seconds+.15;t+=.15){
   const points=routes.map((r,i)=>sampleWalk(r,t*PET_SPEED[PET_IDS[i]]).from);
   const d=distance(points[0],points[1]);
   if(d<.82||d>3.5||points.some(p=>residents.some(h=>distance(p,h)<.85)||!guestClear(s,p,now+t*GAME_MINUTES_PER_REAL_SECOND))){good=false;break;}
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
