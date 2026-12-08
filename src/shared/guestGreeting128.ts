import type {CharacterId,GameState} from './protocol';
import {recordContactBond,recordContactMemory,type CloseContactId} from './closeContacts125';
import {GUEST_SPEED,guestStation,guestMeetingPoint,guestAwayFromSeat,guestDiceActive,guestDogCalling,guestEating,guestDrinking,guestVisits} from './guestVisits125';
import {HOME_FLOOR,HOUSE,HOUSE_WING,HOME_PERGOLA} from './home';
import {placeObstacles} from './locations';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {planWalk,pointIsClear,segmentIsClear,type FloorPoint,type WalkRoute} from '../game/navigation';

export type GuestGreetingKind='handshake'|'friendHug';
export function guestGreetingKind(role:CharacterId,id:CloseContactId):GuestGreetingKind|undefined{
 if(role==='vlad'&&(['kuzya','yura','vityok','vanya'] as const).some(k=>k===id))return 'handshake';
 if(role==='alina'&&(['alisa','ksyusha','sonya'] as const).some(k=>k===id))return 'friendHug';
 return undefined;
}
export const GUEST_GREETING_SECONDS={handshake:3.2,friendHug:3.8} as const;
export type GuestGreetingPlan={kind:GuestGreetingKind;contact:CloseContactId;role:CharacterId;host:FloorPoint;guest:FloorPoint;hostRoute:WalkRoute;guestRoute:WalkRoute;hostYaw:number;guestYaw:number};
const distance=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z);
const length=(route:WalkRoute)=>route.path.reduce((d,p,i)=>d+distance(p,route.path[i-1]??route.from),0);
export function guestGreetingReady(s:GameState,role:CharacterId,id:CloseContactId){
 const kind=guestGreetingKind(role,id),at=gameMinutes(s.clock),v=guestVisits(s).items.find(v=>v.contact===id);
 return !!kind&&!!v&&s.world.places[role]==='home'&&s.characters[role].pose!=='sleep'&&s.characters[role].pose!=='work'&&!s.activeShifts[role]&&v.phase==='visiting'&&at>=v.arriveAt+1&&at+12<v.endAt&&!v.greeted&&!v.greeting&&!v.overnight&&!v.media&&!v.hookah&&!guestAwayFromSeat(v,at)&&!guestDogCalling(s,v)&&!guestDiceActive(v,at)&&!guestEating(v,at)&&!guestDrinking(v,at);
}
export function planGuestGreeting(s:GameState,role:CharacterId,id:CloseContactId):GuestGreetingPlan|null{
 if(!guestGreetingReady(s,role,id))return null;
 const kind=guestGreetingKind(role,id)!,v=guestVisits(s).items.find(v=>v.contact===id)!;
 const station=guestStation(v),from=guestMeetingPoint(v.slot,station),hostFrom={x:s.characters[role].x,z:s.characters[role].z};
 const obstacles=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
 // Preserve room boundaries for the guest; the host may walk out of the house.
 const guestObstacles=station==='sofa'?obstacles:[...obstacles,{minX:HOUSE.minX,maxX:HOUSE_WING.maxX,minZ:HOUSE.minZ,maxZ:HOUSE.maxZ}];
 const other=guestVisits(s).items.find(g=>g.contact!==id&&g.phase==='visiting');
 const otherPoint=other?guestMeetingPoint(other.slot,guestStation(other)):undefined;
 const partner=role==='vlad'?'alina':'vlad',partnerPoint=s.world.places[partner]==='home'?s.characters[partner]:undefined;
 if(!pointIsClear(hostFrom,obstacles,HOME_FLOOR)||!pointIsClear(from,guestObstacles,HOME_FLOOR))return null;
 const separation=kind==='handshake'?.79:.46;
 const open=(p:FloorPoint)=>station!=='pergola'||Math.abs(p.x-HOME_PERGOLA.x)>HOME_PERGOLA.width/2+.38||Math.abs(p.z-HOME_PERGOLA.z)>HOME_PERGOLA.depth/2+.38;
 let best:GuestGreetingPlan|null=null,bestCost=Infinity;
 for(const offset of [1.15,1.65,2.1,2.7,3.2])for(let i=0;i<8;i++){
  const a=i*Math.PI/4,guest={x:from.x+Math.sin(a)*offset,z:from.z+Math.cos(a)*offset};
  if(!open(guest)||!pointIsClear(guest,guestObstacles,HOME_FLOOR)||otherPoint&&distance(guest,otherPoint)<1.1||partnerPoint&&distance(guest,partnerPoint)<.8)continue;
  const guestRoute=planWalk(from,guest,guestObstacles,HOME_FLOOR);
  if(!guestRoute||distance(guestRoute.from,from)>.03||distance(guestRoute.path.at(-1)??guestRoute.from,guest)>.03)continue;
  for(let j=0;j<8;j++){
   const yaw=j*Math.PI/4,host={x:guest.x+Math.sin(yaw)*separation,z:guest.z+Math.cos(yaw)*separation};
   if(!open(host)||!pointIsClear(host,obstacles,HOME_FLOOR)||!segmentIsClear(guest,host,guestObstacles,HOME_FLOOR)||otherPoint&&distance(host,otherPoint)<1.1||partnerPoint&&distance(host,partnerPoint)<.8)continue;
   const hostRoute=planWalk(hostFrom,host,obstacles,HOME_FLOOR);
   if(!hostRoute||distance(hostRoute.from,hostFrom)>.03||distance(hostRoute.path.at(-1)??hostRoute.from,host)>.03)continue;
   const cost=length(hostRoute)+length(guestRoute)*1.5;
   if(cost<bestCost){bestCost=cost;best={kind,contact:id,role,host,guest,hostRoute,guestRoute,hostYaw:Math.atan2(guest.x-host.x,guest.z-host.z),guestYaw:yaw};}
  }
 }
 return best;
}
// One shared world-space contact timeline. No high-five, romantic effect or heart.
export function guestGreetingFrame(plan:GuestGreetingPlan,elapsed:number){
 const total=GUEST_GREETING_SECONDS[plan.kind],t=Math.max(0,Math.min(total,elapsed));
 const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
 const weight=smooth(t/.65)*smooth((total-t)/.8);
 const dx=plan.guest.x-plan.host.x,dz=plan.guest.z-plan.host.z,mid={x:(plan.guest.x+plan.host.x)/2,z:(plan.guest.z+plan.host.z)/2};
 const pump=plan.kind==='handshake'?.045*Math.sin((t-.65)*Math.PI*2*1.35)*weight:0;
 return {weight,mid,grip:{x:mid.x,y:1.13+pump,z:mid.z},hostYaw:plan.hostYaw,guestYaw:plan.guestYaw,
  hostHug:{x:plan.guest.x+dz*.23,y:1.39,z:plan.guest.z-dx*.23},
  guestHug:{x:plan.host.x-dz*.23,y:1.39,z:plan.host.z+dx*.23}};
}

export type GuestGreetingRun={plan:GuestGreetingPlan;taskId:number;route:WalkRoute;startAt:number;arriveAt:number;returnAt:number;endAt:number;cancelled?:true};
const routeMinutes=(r:WalkRoute)=>Math.max(1,Math.ceil(length(r)*GAME_MINUTES_PER_REAL_SECOND/GUEST_SPEED));
export function greetingDurationMinutes(plan:GuestGreetingPlan){return 2+2*routeMinutes(plan.guestRoute)+Math.ceil(GUEST_GREETING_SECONDS[plan.kind]*GAME_MINUTES_PER_REAL_SECOND);}
export function beginGuestGreeting(s:GameState,plan:GuestGreetingPlan,taskId:number){
 const {role,contact}=plan,v=guestVisits(s).items.find(v=>v.contact===contact),at=Math.floor(gameMinutes(s.clock));
 if(!v||!guestGreetingReady(s,role,contact)||plan.kind!==guestGreetingKind(role,contact)||distance(plan.guestRoute.from,guestMeetingPoint(v.slot,guestStation(v)))>.03||at+greetingDurationMinutes(plan)+1>=v.endAt)return false;
 const obs=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
 let from=plan.guestRoute.from;for(const to of plan.guestRoute.path){if(!segmentIsClear(from,to,obs,HOME_FLOOR))return false;from=to;}
 if(!segmentIsClear(plan.host,plan.guest,obs,HOME_FLOOR))return false;
 const other=s.characters[role==='vlad'?'alina':'vlad'];if(s.world.places[role==='vlad'?'alina':'vlad']==='home'&&(distance(other,plan.host)<.65||distance(other,plan.guest)<.65))return false;
 const travel=routeMinutes(plan.guestRoute),arriveAt=at+1+travel,returnAt=arriveAt+Math.ceil(GUEST_GREETING_SECONDS[plan.kind]*GAME_MINUTES_PER_REAL_SECOND);
 v.greeting={plan,taskId,route:plan.guestRoute,startAt:at,arriveAt,returnAt,endAt:returnAt+travel+1};return true;
}
export function cancelGuestGreeting(s:GameState,role:CharacterId,taskId:number){
 for(const v of guestVisits(s).items)if(v.greeting?.plan.role===role&&v.greeting.taskId===taskId)v.greeting.cancelled=true;
}
export function finishGuestGreeting(s:GameState,role:CharacterId,taskId:number){
 const v=guestVisits(s).items.find(v=>v.greeting?.plan.role===role&&v.greeting.taskId===taskId),g=v?.greeting,at=gameMinutes(s.clock);
 if(!v||!g||g.cancelled||v.phase!=='visiting'||at<g.endAt||at>=v.endAt||s.world.places[role]!=='home')return false;
 v.greeted=true;delete v.greeting;recordContactBond(s,v.contact,role,'meeting');recordContactMemory(s,v.contact,role,g.plan.kind);
 s.characters[role].social=Math.min(100,s.characters[role].social+2);return true;
}
