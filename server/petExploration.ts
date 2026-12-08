import type {CharacterId,GameState} from '../src/shared/protocol';
import {PET_ROAM,type PetId} from '../src/shared/pets';
import {isOutdoorHomePoint} from '../src/shared/home';
import {planPetRoute,petNavigationGeometry} from '../src/game/PetNavigation';
import {pointIsClear,type FloorPoint,type WalkRoute} from '../src/game/navigation';

export const petRouteDistance=(r:WalkRoute)=>{
 let prev=r.from,total=0;
 for(const p of r.path){total+=Math.hypot(p.x-prev.x,p.z-prev.z);prev=p;}
 return total;
};

/** Optional extra stop(s) along a real walk, never an unvalidated straight line. */
export function extendPetWander(id:PetId,route:WalkRoute,target:number,geometry:ReturnType<typeof petNavigationGeometry>,
 other:FloorPoint,previousTarget:number|undefined,shelter:boolean,random:()=>number=Math.random,extraClear:(r:WalkRoute)=>boolean=()=>true){
 let path=[...route.path],distance=petRouteDistance(route),last=PET_ROAM[target],final=target;
 const visited=new Set([target,previousTarget]);
 const stops:number[]=[];
 const count=id==='verdell'?2:1;
 for(let leg=0;leg<count;leg++){
  const candidates=PET_ROAM.map((p,i)=>({p,i,d:Math.hypot(p.x-last.x,p.z-last.z)}))
   .filter(({p,i,d})=>!visited.has(i)&&d>=1.15&&d<=4.2&&
    isOutdoorHomePoint(p)===isOutdoorHomePoint(last)&&(!shelter||!isOutdoorHomePoint(p))&&
    Math.hypot(p.x-other.x,p.z-other.z)>.85&&pointIsClear(p,geometry.obstacles,geometry.floor))
   .sort((a,b)=>a.d-b.d).slice(0,5);
  if(!candidates.length)break;
  const start=Math.min(candidates.length-1,Math.floor(random()*candidates.length));
  let found=false;
  for(let n=0;n<candidates.length;n++){
   const {p,i}=candidates[(start+n)%candidates.length];
   const r=planPetRoute(last,p,geometry);
   const end=r?.path.at(-1)??r?.from;
   if(!r||!end||Math.hypot(end.x-p.x,end.z-p.z)>.035||Math.hypot(r.from.x-last.x,r.from.z-last.z)>.035)continue;
   const d=petRouteDistance(r);
   if(d<1.1||d>6||distance+d>19||path.length+r.path.length>60||!extraClear({from:route.from,path:[...path,...r.path]}))continue;
   path.push(...r.path);distance+=d;last=p;final=i;visited.add(i);stops.push(i);found=true;break;
  }
  if(!found)break;
 }
 return {route:{from:route.from,path},target:final,goal:last,stops};
}

/** Observe real location transitions only; startup and reconnect at home are not returns. */
export function createPetReturnTracker(initial:GameState['world']['places']){
 let previous={...initial},lastTime=-1;
 const arrivals=new Map<CharacterId,number>();
 return (places:GameState['world']['places'],now:number):ReadonlyMap<CharacterId,number>=>{
  if(now<lastTime){arrivals.clear();previous={...places};}
  for(const role of ['vlad','alina'] as const){
   if(places[role]!=='home')arrivals.delete(role);
   else if(previous[role]!=='home')arrivals.set(role,now);
   else if(arrivals.has(role)&&now-arrivals.get(role)!>75)arrivals.delete(role);
  }
  previous={...places};lastTime=now;return arrivals;
 };
}
