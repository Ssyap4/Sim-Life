import type {CharacterId,GameState} from './protocol';
import type {CloseContactId} from './closeContacts125';
import {guestStation,guestMeetingPoint,guestAwayFromSeat,guestDiceActive,guestDogCalling,guestEating,guestDrinking,guestVisits} from './guestVisits125';
import {HOME_FLOOR,HOUSE,HOUSE_WING} from './home';
import {placeObstacles} from './locations';
import {gameMinutes} from './life';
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
export function planGuestGreeting(s:GameState,role:CharacterId,id:CloseContactId):GuestGreetingPlan|null{
 const kind=guestGreetingKind(role,id),at=gameMinutes(s.clock),v=guestVisits(s).items.find(v=>v.contact===id);
 if(!kind||!v||s.world.places[role]!=='home'||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role]||v.phase!=='visiting'||at<v.arriveAt+1||at+12>=v.endAt||v.overnight||v.media||v.hookah||guestAwayFromSeat(v,at)||guestDogCalling(s,v)||guestDiceActive(v,at)||guestEating(v,at)||guestDrinking(v,at))return null;
 const station=guestStation(v),from=guestMeetingPoint(v.slot,station),hostFrom={x:s.characters[role].x,z:s.characters[role].z};
 const obstacles=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
 // Preserve room boundaries for the guest; the host may walk out of the house.
 const guestObstacles=station==='sofa'?obstacles:[...obstacles,{minX:HOUSE.minX,maxX:HOUSE_WING.maxX,minZ:HOUSE.minZ,maxZ:HOUSE.maxZ}];
 const other=guestVisits(s).items.find(g=>g.contact!==id&&g.phase==='visiting');
 const otherPoint=other?guestMeetingPoint(other.slot,guestStation(other)):undefined;
 if(!pointIsClear(hostFrom,obstacles,HOME_FLOOR)||!pointIsClear(from,guestObstacles,HOME_FLOOR))return null;
 const separation=kind==='handshake'?.79:.59;
 let best:GuestGreetingPlan|null=null,bestCost=Infinity;
 for(const offset of [1.15,1.65,2.1])for(let i=0;i<8;i++){
  const a=i*Math.PI/4,guest={x:from.x+Math.sin(a)*offset,z:from.z+Math.cos(a)*offset};
  if(!pointIsClear(guest,guestObstacles,HOME_FLOOR)||otherPoint&&distance(guest,otherPoint)<1.1)continue;
  const guestRoute=planWalk(from,guest,guestObstacles,HOME_FLOOR);
  if(!guestRoute||distance(guestRoute.from,from)>.03||distance(guestRoute.path.at(-1)??guestRoute.from,guest)>.03)continue;
  for(let j=0;j<8;j++){
   const yaw=j*Math.PI/4,host={x:guest.x+Math.sin(yaw)*separation,z:guest.z+Math.cos(yaw)*separation};
   if(!pointIsClear(host,obstacles,HOME_FLOOR)||!segmentIsClear(guest,host,guestObstacles,HOME_FLOOR)||otherPoint&&distance(host,otherPoint)<1.1)continue;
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
