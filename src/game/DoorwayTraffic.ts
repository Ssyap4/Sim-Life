import {HOUSE_ENTRY} from '../shared/home';
import {findRoute,pointIsClear,segmentIsClear,type FloorPoint,type FloorRect} from './navigation';

export function inEntryZone(p:FloorPoint,depth:number):boolean{
 return Math.abs(p.x-HOUSE_ENTRY.x)<=HOUSE_ENTRY.width/2+.35&&Math.abs(p.z-HOUSE_ENTRY.z)<=depth;
}
/** Find a real floor route out of the doorway. Direct exits are cheap; A*
 * is bounded to a few candidates, so a mobile frame cannot search the entire
 * house dozens of times. Never plan through a person or the other pet. */
export function doorwayRefuge(from:FloorPoint,blockers:readonly FloorPoint[],obstacles:readonly FloorRect[],floor:FloorRect):FloorPoint[]|null{
 if(!pointIsClear(from,obstacles,floor))return null;
 const side=from.z>=HOUSE_ENTRY.z?1:-1;
 const candidates:{goal:FloorPoint;cost:number}[]=[];
 for(const sign of [side,-side])for(const z of [1.65,2.25,3.0])for(const x of [-2.2,2.2,-1.7,1.7,-3,3,0]){
   const goal={x:HOUSE_ENTRY.x+x,z:HOUSE_ENTRY.z+sign*z};
   if(inEntryZone(goal,1.4)||!pointIsClear(goal,obstacles,floor)||blockers.some(b=>Math.hypot(goal.x-b.x,goal.z-b.z)<1.05))continue;
   candidates.push({goal,cost:Math.hypot(goal.x-from.x,goal.z-from.z)+(sign===side?0:1.2)+(x===0?2.5:0)});
 }
 candidates.sort((a,b)=>a.cost-b.cost);
 const safe=(path:FloorPoint[])=>{
  let previous=from;
  for(const p of path){
   if(!segmentIsClear(previous,p,obstacles,floor))return false;
   const dx=p.x-previous.x,dz=p.z-previous.z,len=dx*dx+dz*dz;
   for(const b of blockers){
    const x=previous.x-b.x,z=previous.z-b.z,dot=x*dx+z*dz;
    const t=len?Math.max(0,Math.min(1,-dot/len)):0;
    if(x*x+z*z<.82*.82?dot<0:(x+dx*t)**2+(z+dz*t)**2<.82*.82)return false;
   }
   previous=p;
  }
  return true;
 };
 for(const {goal} of candidates)if(safe([goal]))return [goal];
 for(const {goal} of candidates.slice(0,4)){
  const path=findRoute(from,goal,obstacles,floor);
  if(path?.length&&Math.hypot(path.at(-1)!.x-goal.x,path.at(-1)!.z-goal.z)<.03&&safe(path))return path;
 }
 return null;
}
