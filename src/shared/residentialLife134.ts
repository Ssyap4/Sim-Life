import type {GameState} from './protocol';
import {contactProfile,residentialHomeOccupied,type CloseContactId} from './closeContacts125';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {residentialPlan,residentialPlace,residentialSpawn,residentialVisitorSeats,type ResidentialPlan} from './residentialHomes';
import {findRoute,sampleWalk,segmentIsClear,type WalkRoute} from '../game/navigation';

type RoutineKind='sleep'|'work'|'away'|'meal'|'studio'|'rest'|'yard';
type Step={minute:number;kind:RoutineKind;socket?:string};
const step=(hour:number,kind:RoutineKind,socket?:string):Step=>({minute:Math.round(hour*60),kind,socket});
const sleep=(h:number)=>step(h,'sleep');
const work=(h:number)=>step(h,'work');
const away=(h:number)=>step(h,'away');
const meal=(h:number)=>step(h,'meal','dining-1');
const studio=(h:number)=>step(h,'studio','studio-seat');
const rest=(h:number)=>step(h,'rest','sofa-1');
const yard=(h:number)=>step(h,'yard','terrace-1');
const standing=(h:number)=>step(h,'studio','studio-work');
// Fictional game schedules, not statements about the real people.
// Seven simulated days form a repeatable work/rest cycle.
export const RESIDENTIAL_ROUTINES:Record<CloseContactId,readonly Step[]>={
 kuzya:[sleep(0),meal(7),work(8.5),meal(18),studio(18.5),yard(20),rest(21),sleep(23.5)],
 yura:[sleep(0),meal(6.75),work(8),meal(17.5),standing(18.25),yard(19.25),rest(20.5),sleep(22.5)],
 vityok:[sleep(0),meal(10.5),rest(11),away(13),yard(16),meal(19),studio(20),rest(22),sleep(23.75)],
 vanya:[sleep(0),meal(7.5),work(9),studio(18),meal(19),yard(20),rest(21.5),sleep(23.5)],
 alisa:[sleep(0),meal(8),studio(9),away(11),meal(15),rest(16),yard(18),studio(20),rest(21.5),sleep(23.5)],
 alinaMom:[sleep(0),meal(7),yard(8),away(10),meal(13),studio(14),yard(16),meal(18),rest(19),sleep(22)],
 ksyusha:[sleep(0),studio(8),meal(9),away(11),studio(16),meal(18),yard(19),rest(20),sleep(23)],
 sonya:[sleep(0),meal(8.5),studio(10),away(12),meal(15),yard(17),studio(18),rest(20),sleep(23)],
};
const labels:Record<RoutineKind,string>={sleep:'Спит',work:'На работе',away:'По своим делам',meal:'Дома · за столом',studio:'Дома · личные дела',rest:'Дома · отдыхает',yard:'Дома · во дворе'};
type Presence='asleep'|'away'|'busy'|'home';
type RoutineStatus={presence:Presence;label:string;step:Step;previous:Step;elapsed:number};
type State=Pick<GameState,'clock'|'guestVisits'|'pub'|'world'>;
const stepsFor=(id:CloseContactId,day:number)=>RESIDENTIAL_ROUTINES[id].map(s=>s.kind==='work'&&(day%7===0||day%7===6)?{...s,kind:'studio' as const,socket:id==='yura'?'studio-work':'studio-seat'}:s);
export function residentialRoutine(id:CloseContactId,at:number):RoutineStatus{
 const day=Math.floor(Math.max(0,at)/1440)+1,minute=Math.max(0,at)%1440,steps=stepsFor(id,day);
 let i=steps.length-1;while(i>0&&steps[i].minute>minute)i--;
 const current=steps[i],previous=i?steps[i-1]:stepsFor(id,Math.max(1,day-1)).at(-1)!;
 return {presence:current.kind==='sleep'?'asleep':current.kind==='work'||current.kind==='away'?'away':'home',label:labels[current.kind],step:current,previous,elapsed:minute-current.minute};
}
export function residentialOwnerStatus(state:State,id:CloseContactId,at=gameMinutes(state.clock)):RoutineStatus{
 const routine=residentialRoutine(id,at);
 // Existing guest sessions take precedence, so the owner isn't duplicated.
 const visits=state.guestVisits;
 if([...(visits?.items??[]),visits?.outing,visits?.secondOuting,...(state.pub?.guests??[])].some(v=>v?.contact===id&&at<v.endAt))
  return {...routine,presence:'busy',label:'На встрече'};
 if(residentialHomeOccupied(state,id)&&routine.presence!=='home'){
  // Keep the host present until the last visitor leaves; resume the clock
  // schedule afterwards. Existing visits use no new persistent save fields.
  return {...routine,presence:'home',label:'Дома · принимает гостей',step:rest(0),previous:routine.previous,elapsed:routine.elapsed+20};
 }
 return routine;
}
export function residentialVisitDenial(state:GameState,role:'vlad'|'alina',id:CloseContactId){
 if(state.world.dogWalker===role)return 'Сначала верни Верделла домой';
 const visits=state.guestVisits;
 if([...(visits?.items??[]),visits?.outing,visits?.secondOuting,...(state.pub?.guests??[])].some(v=>v?.contact===id))return 'Хозяин сейчас на другой встрече';
 const status=residentialOwnerStatus(state,id);
 return status.presence==='home'?undefined:status.label+' · зайди позже';
}
export function residentialTalkReady(state:GameState,role:'vlad'|'alina',id:CloseContactId){
 const place=residentialPlace(id),actor=state.characters[role];
 if(state.world.places[role]!==place||actor.pose==='sleep'||actor.pose==='work'||state.activeShifts[role]||state.careers.residents[role].shift)return false;
 const status=residentialOwnerStatus(state,id),pose=residentialOwnerPose(state,id);
 if(!pose||pose.moving)return false;
 const plan=residentialPlan(place),socket=plan.sockets.find(s=>s.id===status.step.socket);
 if(!socket||socket.action.includes('sit')&&pose.seated<.99)return false;
 // A seated resident is stored at the collision-safe approach; use their actual seat for dialogue distance.
 if(actor.pose==='sit'){
  const seat=residentialVisitorSeats(place).find(s=>Math.hypot(actor.x-s.approach.x,actor.z-s.approach.z)<.15);
  if(seat)return seat.room===socket.room&&Math.hypot(seat.position.x-pose.x,seat.position.z-pose.z)<=2.1;
 }
 return Math.hypot(actor.x-pose.x,actor.z-pose.z)<=1.65&&segmentIsClear(actor,socket.approach,plan.obstacles,plan.floor);
}
export function residentialOwnerLabel(state:State,id:CloseContactId){return contactProfile(id).name+' · '+residentialOwnerStatus(state,id).label;}
type Socket=ResidentialPlan['sockets'][number];
export type ResidentialOwnerPose={x:number;z:number;yaw:number;moving:boolean;seated:number;seatTop:number;sleeping:number};
const cache=new Map<string,{route:WalkRoute;length:number}>();
function routeFor(id:CloseContactId,from:Socket|undefined,to:Socket){
 const key=id+'/'+(from?.id??'gate')+'/'+to.id;
 const cached=cache.get(key);if(cached)return cached;
 const place=residentialPlace(id),plan=residentialPlan(place),start=from?.approach??residentialSpawn(place,'vlad');
 const reverse=(origin:typeof start,target:typeof start)=>{
  const points=findRoute(target,origin,plan.obstacles,plan.floor);
  return points?[target,...points.slice(0,-1)].reverse():null;
 };
 const direct=(origin:typeof start,target:typeof start)=>findRoute(origin,target,plan.obstacles,plan.floor)??reverse(origin,target);
 let path=direct(start,to.approach);
 if(!path){
  // The discrete planner can be sensitive to which narrow approach seeds A*.
  // Route via a verified free anchor instead of crossing furniture.
  for(const anchor of [plan.rooms.hall.point,residentialSpawn(place,'vlad')]){
   const first=direct(start,anchor),second=direct(anchor,to.approach);
   if(first&&second){path=[...first,...second];break;}
  }
 }
 if(!path)return;
 const length=path.reduce((sum,p,i)=>sum+Math.hypot(p.x-(path[i-1]??start).x,p.z-(path[i-1]??start).z),0);
 const value={route:{from:start,path},length};cache.set(key,value);return value;
}
const isSeat=(s:Socket)=>s.action.includes('sit');
const blend=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
function seatPose(s:Socket,t:number):ResidentialOwnerPose{
 return {x:s.approach.x+(s.position.x-s.approach.x)*t,z:s.approach.z+(s.position.z-s.approach.z)*t,yaw:s.yaw,moving:false,seated:t,seatTop:s.position.y,sleeping:0};
}
export function residentialOwnerPose(state:State,id:CloseContactId,at=gameMinutes(state.clock)):ResidentialOwnerPose|null{
 const status=residentialOwnerStatus(state,id,at);
 if(status.presence!=='home')return null;
 const plan=residentialPlan(residentialPlace(id)),to=plan.sockets.find(s=>s.id===status.step.socket);
 if(!to)return null;
 const from=plan.sockets.find(s=>s.id===status.previous.socket);
 const rise=from&&isSeat(from)&&from.id!==to.id?1:0;
 if(from&&rise&&status.elapsed<1)return seatPose(from,blend(1-status.elapsed));
 if(from?.id===to.id)return seatPose(to,isSeat(to)?1:0);
 const route=routeFor(id,from,to);
 if(!route)return null;
 const elapsed=Math.max(0,status.elapsed-rise);
 const distance=elapsed*1.35/GAME_MINUTES_PER_REAL_SECOND;
 if(distance<route.length){
  const walk=sampleWalk(route.route,distance),p=walk.from,next=walk.path[0];
  return {x:p.x,z:p.z,yaw:next?Math.atan2(next.x-p.x,next.z-p.z):to.yaw,moving:!!next,seated:0,seatTop:0,sleeping:0};
 }
 const sit=isSeat(to)?blend(elapsed-route.length*GAME_MINUTES_PER_REAL_SECOND/1.35):0;
 return seatPose(to,sit);
}
