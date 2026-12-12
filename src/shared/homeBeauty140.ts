
import type {CharacterId,GameState} from './protocol';
import {recordContactBond,recordContactMemory,type CloseContactId} from './closeContacts125';
import {guestVisits,guestStation,guestMeetingPoint,guestAwayFromSeat,guestDiceActive,guestDogCalling,guestEating,guestDrinking,GUEST_SPEED,type GuestVisit} from './guestVisits125';
import {HOME_FLOOR,HOME_PLACEMENTS} from './home';
import {placeObstacles} from './locations';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {planWalk,pointIsClear,segmentIsClear,type FloorPoint,type WalkRoute} from '../game/navigation';

export const HOME_BEAUTY={
 style:{label:'Лёгкая укладка',seconds:32},
 care:{label:'Экспресс-уход за волосами',seconds:38},
 makeup:{label:'Лёгкий макияж',seconds:28},
} as const;
export type HomeBeautyKind=keyof typeof HOME_BEAUTY;
export type HomeBeautyContact='alisa'|'alinaMom';
export type HomeBeautyCommand={type:'guest_beauty';contact:HomeBeautyContact;care:HomeBeautyKind};
export const isHomeBeautyKind=(v:unknown):v is HomeBeautyKind=>typeof v==='string'&&Object.hasOwn(HOME_BEAUTY,v);
export const isHomeBeautyContact=(v:unknown):v is HomeBeautyContact=>v==='alisa'||v==='alinaMom';
// Real vanity mesh: centre + .67 along local +Z, rotated +pi/2.
export const BEAUTY_SEAT={x:HOME_PLACEMENTS.vanity.x+.67,z:HOME_PLACEMENTS.vanity.z,yaw:-Math.PI/2,seatTop:.525};
export const BEAUTY_GUEST_APPROACH={x:HOME_PLACEMENTS.vanity.x+1.55,z:HOME_PLACEMENTS.vanity.z+.77};
export const BEAUTY_HOST_APPROACH={x:HOME_PLACEMENTS.vanity.x+1.55,z:HOME_PLACEMENTS.vanity.z};
export const beautyStylist=(kind:HomeBeautyKind)=>kind==='makeup'?{x:BEAUTY_SEAT.x+.16,z:BEAUTY_SEAT.z-.58,yaw:Math.atan2(-.16,.58)}:{x:BEAUTY_SEAT.x+.53,z:BEAUTY_SEAT.z,yaw:-Math.PI/2};
export type HomeBeautyPlan={contact:HomeBeautyContact;care:HomeBeautyKind;hostRoute:WalkRoute;guestRoute:WalkRoute};
export type HomeBeautyRun={plan:HomeBeautyPlan;taskId:number;route:WalkRoute;startAt:number;arriveAt:number;returnAt:number;endAt:number;cancelled?:true};
const same=(a:FloorPoint,b:FloorPoint)=>Math.hypot(a.x-b.x,a.z-b.z)<.03;
const routeLength=(r:WalkRoute)=>r.path.reduce((d,p,i)=>d+Math.hypot(p.x-(r.path[i-1]??r.from).x,p.z-(r.path[i-1]??r.from).z),0);
const routeMinutes=(r:WalkRoute)=>Math.max(1,Math.ceil(routeLength(r)*GAME_MINUTES_PER_REAL_SECOND/GUEST_SPEED));
export const beautyDurationMinutes=(p:HomeBeautyPlan)=>2+2*routeMinutes(p.guestRoute)+Math.ceil(HOME_BEAUTY[p.care].seconds*GAME_MINUTES_PER_REAL_SECOND)+2;
export const beautyActive=(v:GuestVisit,at:number)=>v.phase==='visiting'&&!!v.beauty&&at>=v.beauty.startAt&&at<v.beauty.endAt;
export function homeBeautyReady(s:GameState,role:CharacterId,id:CloseContactId){
 const at=gameMinutes(s.clock),v=guestVisits(s).items.find(v=>v.contact===id);
 return role==='alina'&&isHomeBeautyContact(id)&&!!v&&v.host==='alina'&&s.world.places.alina==='home'&&s.characters.alina.pose!=='sleep'&&s.characters.alina.pose!=='work'&&!s.activeShifts.alina&&!s.careers.residents.alina.shift&&v.phase==='visiting'&&at>=v.arriveAt+1&&at+30<v.endAt&&!v.beauty&&!v.beautified&&!v.media&&!v.hookah&&!guestAwayFromSeat(v,at)&&!guestDogCalling(s,v)&&!guestDiceActive(v,at)&&!guestEating(v,at)&&!guestDrinking(v,at)&&!guestVisits(s).items.some(g=>beautyActive(g,at));
}
export function planHomeBeauty(s:GameState,role:CharacterId,id:CloseContactId,care:HomeBeautyKind):HomeBeautyPlan|null{
 if(!isHomeBeautyContact(id)||!isHomeBeautyKind(care)||!homeBeautyReady(s,role,id))return null;
 const v=guestVisits(s).items.find(v=>v.contact===id)!,obs=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
 const walk=(from:FloorPoint,to:FloorPoint)=>{if(!pointIsClear(from,obs,HOME_FLOOR)||!pointIsClear(to,obs,HOME_FLOOR))return null;const r=planWalk(from,to,obs,HOME_FLOOR);return r&&same(r.from,from)&&same(r.path.at(-1)??r.from,to)?r:null;};
 const hostRoute=walk(s.characters.alina,BEAUTY_HOST_APPROACH),guestRoute=walk(guestMeetingPoint(v.slot,guestStation(v)),BEAUTY_GUEST_APPROACH);
 if(!hostRoute||!guestRoute)return null;
 const p={contact:id,care,hostRoute,guestRoute};
 if(gameMinutes(s.clock)+beautyDurationMinutes(p)+2>=v.endAt)return null;
 return p;
}
export function beginHomeBeauty(s:GameState,p:HomeBeautyPlan,taskId:number){
 const at=Math.floor(gameMinutes(s.clock)),v=guestVisits(s).items.find(v=>v.contact===p.contact);
 if(!v||!homeBeautyReady(s,'alina',p.contact)||!same(p.guestRoute.from,guestMeetingPoint(v.slot,guestStation(v)))||at+beautyDurationMinutes(p)+1>=v.endAt)return false;
 const obs=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
 let from=p.guestRoute.from;for(const to of p.guestRoute.path){if(!segmentIsClear(from,to,obs,HOME_FLOOR))return false;from=to;}
 const travel=routeMinutes(p.guestRoute),arriveAt=at+1+travel,returnAt=arriveAt+Math.ceil(HOME_BEAUTY[p.care].seconds*GAME_MINUTES_PER_REAL_SECOND)+2;
 v.beauty={plan:p,taskId,route:p.guestRoute,startAt:at,arriveAt,returnAt,endAt:returnAt+travel+1};return true;
}
export function cancelHomeBeauty(s:GameState,role:CharacterId,taskId:number){
 if(role==='alina')for(const v of guestVisits(s).items)if(v.beauty?.taskId===taskId)v.beauty.cancelled=true;
}
export function finishHomeBeauty(s:GameState,role:CharacterId,taskId:number){
 const v=guestVisits(s).items.find(v=>v.beauty?.taskId===taskId),b=v?.beauty,at=gameMinutes(s.clock);
 if(role!=='alina'||!v||!b||b.cancelled||v.phase!=='visiting'||at<b.endAt||at>=v.endAt||s.world.places.alina!=='home')return false;
 v.beautified=true;delete v.beauty;recordContactBond(s,v.contact,role,'activity');recordContactMemory(s,v.contact,role,'homeBeauty',HOME_BEAUTY[b.plan.care].label);
 const a=s.characters.alina;a.social=Math.min(100,a.social+6);a.mood=Math.min(100,a.mood+4);return true;
}
export function validHomeBeauty(v:GuestVisit,meetingPoint=guestMeetingPoint){
 if(v.beautified!==undefined&&v.beautified!==true)return false;
 const b=v.beauty;if(b===undefined)return true;
 const p=b?.plan,point=(q:FloorPoint)=>!!q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&q.x>=HOME_FLOOR.minX&&q.x<=HOME_FLOOR.maxX&&q.z>=HOME_FLOOR.minZ&&q.z<=HOME_FLOOR.maxZ;
 const route=(r:WalkRoute)=>!!r&&point(r.from)&&Array.isArray(r.path)&&r.path.length<=150&&r.path.every(point);
 return !!p&&isHomeBeautyContact(v.contact)&&p.contact===v.contact&&v.host==='alina'&&!v.beautified&&v.phase==='visiting'&&isHomeBeautyKind(p.care)&&Number.isSafeInteger(b.taskId)&&b.taskId>=0&&[b.startAt,b.arriveAt,b.returnAt,b.endAt].every(Number.isSafeInteger)&&v.arriveAt<b.startAt&&b.startAt<b.arriveAt&&b.arriveAt<b.returnAt&&b.returnAt<b.endAt&&b.endAt<v.endAt&&(b.cancelled===undefined||b.cancelled===true)&&route(b.route)&&route(p.hostRoute)&&route(p.guestRoute)&&same(b.route.from,meetingPoint(v.slot,guestStation(v)))&&same(b.route.path.at(-1)??b.route.from,BEAUTY_GUEST_APPROACH)&&same(p.hostRoute.path.at(-1)??p.hostRoute.from,BEAUTY_HOST_APPROACH)&&JSON.stringify(b.route)===JSON.stringify(p.guestRoute);
}
