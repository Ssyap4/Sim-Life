import {coffeehouseItem,type CoffeehouseItemId} from './coffeehouse136';
import {COFFEEHOUSE_TABLES,COFFEEHOUSE_FLOOR,COFFEEHOUSE_OBSTACLES,type CoffeehouseTableId} from './coffeehouseLayout136';
import {findRoute,segmentIsClear,sampleWalk,type FloorPoint,type WalkRoute} from '../game/navigation';
import {GAME_MINUTES_PER_REAL_SECOND} from './life';
export const COFFEEHOUSE_BARISTA_BASE={x:0,z:-4.02};
export const COFFEEHOUSE_BARISTA_SPEED=1.6;
type Phase='walk'|'grind'|'extract'|'finish'|'tea'|'pastry'|'serve'|'return';
type Step={phase:Phase;start:number;end:number;route:WalkRoute;reach?:readonly [number,number,number];carrying:boolean;yaw?:number};
export type StaffPlan={steps:Step[];ready:number;duration:number};
export function coffeehouseStaffRoute(from:FloorPoint,to:FloorPoint):WalkRoute|null{
 const behind=(p:FloorPoint)=>p.z<-3.94;
 if(behind(from)===behind(to)){const path=findRoute(from,to,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR);return path?{from,path}:null;}
 const front=behind(from)?to:from,back=behind(from)?from:to;
 const routes=[-4.48,4.48].flatMap(x=>{
  const a={x,z:-4.02},b={x,z:-2.70};
  if(!segmentIsClear(back,a,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR)||!segmentIsClear(a,b,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR))return [];
  const path=findRoute(b,front,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR);
  if(!path)return [];
  const points=[back,a,b,...path],length=points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.z-points[i].z),0);
  return [{points,length}];
 }).sort((a,b)=>a.length-b.length);
 if(!routes.length)return null;
 const points=behind(from)?routes[0].points:routes[0].points.slice().reverse();
 return {from:points[0],path:points.slice(1)};
}
export const staffRouteLength=(r:WalkRoute)=>r.path.reduce((n,p,i)=>{const a=r.path[i-1]??r.from;return n+Math.hypot(p.x-a.x,p.z-a.z);},0);
const cache=new Map<string,StaffPlan|null>();
export function coffeehouseStaffPlan(id:CoffeehouseItemId,table:CoffeehouseTableId):StaffPlan|null{
 const key=id+':'+table;if(cache.has(key))return cache.get(key)!;
 const item=coffeehouseItem(id)!,t=COFFEEHOUSE_TABLES[table],steps:Step[]=[];
 let position:FloorPoint={...COFFEEHOUSE_BARISTA_BASE},time=0,failed=false;
 const walk=(to:FloorPoint,carrying=false,phase:Phase='walk')=>{
  const route=coffeehouseStaffRoute(position,to);if(!route){failed=true;return;}
  const length=staffRouteLength(route),end=time+Math.max(1,Math.ceil(length*GAME_MINUTES_PER_REAL_SECOND/COFFEEHOUSE_BARISTA_SPEED));
  steps.push({phase,start:time,end,route,carrying});time=end;position=to;
 };
 const work=(phase:Phase,x:number,minutes:number,reach:readonly [number,number,number])=>{
  walk({x,z:-4.02});steps.push({phase,start:time,end:time+minutes,route:{from:position,path:[]},reach,carrying:false,yaw:0});time+=minutes;
 };
 if(item.group==='dessert')work('pastry',2.28,item.prep,[2.28,1.48,-3.45]);
 else if(item.group==='tea')work('tea',-.28,item.prep,[-.28,1.25,-3.49]);
 else{
  work('grind',-2.62,1,[-2.62,1.29,-3.45]);
  work('extract',-1.72,Math.max(1,item.prep-2),[-1.72,1.50,-3.61]);
  work('finish',-1.18,1,[-1.21,1.29,-3.58]);
 }
 const target={x:t.x+(t.x<0?1:-1)*(t.width/2+.63),z:t.z};
 walk(target,true);steps.push({phase:'serve',start:time,end:time+1,route:{from:target,path:[]},carrying:true,yaw:Math.atan2(t.x-target.x,t.z-target.z)});time++;
 const ready=time;walk(COFFEEHOUSE_BARISTA_BASE,false,'return');
 const result=failed?null:{steps,ready,duration:time};cache.set(key,result);return result;
}
export function coffeehouseStaffFrame(plan:StaffPlan,elapsed:number){
 const step=plan.steps.find(s=>elapsed>=s.start&&elapsed<s.end);
 if(!step)return {position:COFFEEHOUSE_BARISTA_BASE,yaw:0,phase:'idle',moving:false,carrying:false,reach:undefined};
 const length=staffRouteLength(step.route),fraction=Math.max(0,Math.min(1,(elapsed-step.start)/(step.end-step.start))),walk=sampleWalk(step.route,length*fraction),next=walk.path[0];
 return {position:walk.from,yaw:step.yaw??(next?Math.atan2(next.x-walk.from.x,next.z-walk.from.z):0),phase:step.phase,moving:!!next&&length>0,carrying:step.carrying,reach:step.reach};
}
