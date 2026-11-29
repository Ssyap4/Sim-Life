import {pointIsClear,type FloorPoint,type FloorRect} from './navigation';

export const PAIR_STALL_SECONDS=6;
export type WalkStall={target:FloorPoint|null;best:number;seconds:number};
export function newWalkStall():WalkStall{return {target:null,best:Infinity,seconds:0};}
/** Track actual progress toward each waypoint, not shuffling distance. */
export function walkStalled(s:WalkStall,position:FloorPoint,target:FloorPoint,dt:number):boolean{
 const gap=Math.hypot(position.x-target.x,position.z-target.z);
 if(s.target!==target){s.target=target;s.best=gap;s.seconds=0;return false;}
 if(gap<s.best-.08){s.best=gap;s.seconds=0;return false;}
 s.seconds+=Math.max(0,Math.min(dt,1));
 return s.seconds>=PAIR_STALL_SECONDS;
}
export function recoveryDestinationClear(goal:FloorPoint,obstacles:readonly FloorRect[],floor:FloorRect,bodies:readonly {position:FloorPoint;clearance:number}[]):boolean{
 return pointIsClear(goal,obstacles,floor)&&bodies.every(b=>Math.hypot(goal.x-b.position.x,goal.z-b.position.z)>=b.clearance);
}
