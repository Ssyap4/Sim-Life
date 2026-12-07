import {addLedger} from './economy';
import {CAFE_MENU,isCafeItem,type CafeItem} from './locations';
import type {CharacterId,GameState} from './protocol';
import {contactProfile,isCloseContactId,type CloseContactId} from './closeContacts125';
import {approachFor,cafeSeatAt,floorFor,placeObstacles,stationById,type Point} from './locations';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {planWalk,pointIsClear,segmentIsClear,sampleWalk,type WalkRoute} from '../game/navigation';
export type OutingPlace='cafe'|'park';
export type OutingOrder={item:CafeItem;orderedAt:number;readyAt:number;until:number};
export type GuestOuting={order?:OutingOrder;transferFrom?:string;contact:CloseContactId;role:CharacterId;place:OutingPlace;station:string;phase:'expected'|'walking'|'meeting'|'leaving';route:WalkRoute;startAt:number;arriveAt:number;endAt:number;metAt?:number;rise?:true};
export type GuestOutingCommand={type:'local_activity';action:'rest'|'swing';station:string}|{type:'guest_outing_move';contact:CloseContactId;station:'park-swing'|'park-bench'|'park-pond-seat'}|{type:'guest_outing_order';contact:CloseContactId;item:CafeItem;confirmedPrice:number}|{type:'guest_outing_invite';contact:CloseContactId;place:OutingPlace}|{type:'guest_outing_end';contact:CloseContactId};
const opposite=(r:CharacterId):CharacterId=>r==='vlad'?'alina':'vlad';
const same=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)<.03;
const length=(r:WalkRoute)=>r.path.reduce((sum,p,i)=>{const a=i?r.path[i-1]:r.from;return sum+Math.hypot(p.x-a.x,p.z-a.z);},0);
const duration=(r:WalkRoute)=>Math.max(1,Math.ceil(length(r)*GAME_MINUTES_PER_REAL_SECOND/1.6));
export const outingEntry={x:-2.75,z:4.15};
export const guestOuting=(s:GameState)=>s.guestVisits?.outing;
export function outingLikes(id:CloseContactId,place:OutingPlace){const a=contactProfile(id).activities;return place==='cafe'?a.includes('cafe')||a.includes('coffee'):a.includes('nature')||a.includes('talk');}
export function outingSeat(o:GuestOuting,station=o.station){const st=stationById(o.place,station)!;const approach=approachFor(st,opposite(o.role)),swing=st.id==='park-swing';return {approach,position:{x:swing?st.center.x+(o.role==='alina'?-.47:.47):approach.x,z:st.center.z+(swing?-.035:o.place==='cafe'?.51:.12)},seatTop:swing?.6075:o.place==='cafe'?.5575:.56,yaw:o.place==='cafe'?Math.PI:0};}
function route(place:OutingPlace,from:Point,to:Point){const obs=placeObstacles(place),floor=floorFor(place);if(!pointIsClear(from,obs,floor)||!pointIsClear(to,obs,floor))return null;const r=planWalk(from,to,obs,floor);return r&&same(r.from,from)&&same(r.path.at(-1)??r.from,to)?r:null;}
export function outingHostSeated(s:GameState,role:CharacterId,id:unknown){
 const o=guestOuting(s),at=gameMinutes(s.clock);if(!o||o.contact!==id||o.role!==role||o.phase!=='meeting'||at<o.arriveAt+1||at>=o.endAt||s.world.places[role]!==o.place||s.characters[role].pose!=='sit')return false;
 const st=stationById(o.place,o.station)!;return o.place==='cafe'?cafeSeatAt(s,role)?.id===o.station:Math.hypot(s.characters[role].x-approachFor(st,role).x,s.characters[role].z-approachFor(st,role).z)<.28;
}
export function outingJoinReady(s:GameState,role:CharacterId,station:string,action:string){const o=guestOuting(s),at=gameMinutes(s.clock);return !!o&&o.role===role&&o.place==='park'&&s.world.places[role]==='park'&&o.station===station&&o.phase==='meeting'&&at>=o.arriveAt&&at<o.endAt&&(station==='park-swing'?action==='swing':action==='rest');}
export function outingMoveReady(s:GameState,role:CharacterId,station:string){const o=guestOuting(s),at=gameMinutes(s.clock);if(!o||o.place!=='park'||!['park-swing','park-bench','park-pond-seat'].includes(station)||station===o.station||!outingHostSeated(s,role,o.contact)||o.endAt-at<15)return false;const p=outingSeat(o,station).approach,other=opposite(role);return s.world.places[other]!=='park'||Math.hypot(s.characters[other].x-p.x,s.characters[other].z-p.z)>=.65;}
export function outingOrderReady(s:GameState,role:CharacterId,item:CafeItem){const o=guestOuting(s),at=gameMinutes(s.clock),d=CAFE_MENU[item];return !!o&&o.place==='cafe'&&outingHostSeated(s,role,o.contact)&&(!o.order||at>=o.order.until)&&d.group!=='wine'&&at+d.minutes+12<o.endAt&&s.money>=d.price;}
export function outingOrderEating(o:GuestOuting,at:number){return o.phase==='meeting'&&!!o.order&&at>=o.order.readyAt&&at<o.order.until;}
export function outingSeatReserved(s:GameState,role:CharacterId,place:string,station:unknown){const o=guestOuting(s);return !!o&&o.role!==role&&o.place===place&&(o.station===station||o.phase==='walking'&&o.transferFrom===station);}
export function outingCanInvite(s:GameState,id:CloseContactId,place:OutingPlace){return !guestOuting(s)&&!s.guestVisits?.items.some(v=>v.contact===id)&&outingLikes(id,place)&&s.clock.minute>=540&&s.clock.minute<1200;}
export function outingVisualPose(o:GuestOuting,at:number){
 if(at<o.startAt||o.phase==='expected'||o.phase==='leaving'&&at>=o.arriveAt)return null;
 const seat=outingSeat(o,o.phase==='walking'&&o.rise&&o.transferFrom?o.transferFrom:o.station),walk=sampleWalk(o.route,Math.max(0,at-o.startAt-(o.rise?1:0))*1.6/GAME_MINUTES_PER_REAL_SECOND),p=walk.from,next=walk.path[0];
 const blend=o.phase==='meeting'?Math.max(0,Math.min(1,at-o.arriveAt)):o.rise?Math.max(0,1-(at-o.startAt)):0,t=blend*blend*(3-2*blend);
 return {x:p.x+(seat.position.x-p.x)*t,z:p.z+(seat.position.z-p.z)*t,yaw:t>0?seat.yaw:next?Math.atan2(next.x-p.x,next.z-p.z):seat.yaw,moving:!!next&&t===0,seated:t,seatTop:seat.seatTop,sleeping:0};
}
function depart(o:GuestOuting,at:number){if(o.phase==='expected')return false;if(o.phase==='leaving')return true;const rise=o.phase==='meeting';const point=rise?outingSeat(o).approach:sampleWalk(o.route,Math.max(0,at-o.startAt-(o.rise?1:0))*1.6/GAME_MINUTES_PER_REAL_SECOND).from;const r=route(o.place,point,outingEntry);if(!r)return false;o.route=r;o.phase='leaving';o.startAt=at;o.arriveAt=at+duration(r)+(rise?1:0);o.endAt=o.arriveAt;o.rise=rise?true:undefined;delete o.metAt;delete o.order;delete o.transferFrom;return true;}
export function advanceGuestOuting(s:GameState,online:readonly CharacterId[]){const o=guestOuting(s);if(!o)return;const at=gameMinutes(s.clock);if(o.phase==='expected'&&at>=o.startAt)o.phase='walking';if(o.phase==='walking'&&at>=o.arriveAt){o.phase='meeting';delete o.rise;}if(o.phase==='leaving'&&at>=o.arriveAt){delete s.guestVisits!.outing;return;}if(o.phase==='meeting'&&outingHostSeated(s,o.role,o.contact)&&online.includes(o.role)&&o.metAt===undefined)o.metAt=at;if(o.phase!=='leaving'&&(at>=o.endAt||o.metAt!==undefined&&s.world.places[o.role]!==o.place)&&!depart(o,at))delete s.guestVisits!.outing;}
export function applyGuestOuting(source:GameState,role:CharacterId,c:Record<string,unknown>){
 if(!isCloseContactId(c.contact))return {ok:false as const,reason:'Неизвестный контакт'};
 const s=structuredClone(source),at=gameMinutes(s.clock),id=c.contact;
 s.guestVisits??={version:1,items:[]};
 if(c.type==='guest_outing_move'){const o=s.guestVisits.outing;if(!o||o.contact!==id||typeof c.station!=='string'||!outingMoveReady(s,role,c.station))return {ok:false as const,reason:'Сначала сядьте рядом. Проверьте свободное место и время'};const r=route('park',outingSeat(o).approach,outingSeat(o,c.station).approach);if(!r||at+duration(r)+5>=o.endAt)return {ok:false as const,reason:'Нет свободного маршрута или времени'};o.transferFrom=o.station;o.station=c.station;o.route=r;o.phase='walking';o.startAt=at;o.arriveAt=at+duration(r)+1;o.rise=true;delete o.metAt;}
 else if(c.type==='guest_outing_order'){const o=s.guestVisits.outing;if(!o||o.contact!==id||!isCafeItem(c.item)||c.confirmedPrice!==CAFE_MENU[c.item].price||!outingOrderReady(s,role,c.item))return {ok:false as const,reason:'Заказ недоступен. Проверьте место, время и бюджет'};const d=CAFE_MENU[c.item];s.money-=d.price;addLedger(s,role,'expense','takeout',d.price,'Кафе · '+contactProfile(id).name+' · '+d.name);o.order={item:c.item,orderedAt:at,readyAt:at+d.minutes,until:at+d.minutes+12};}
 else if(c.type==='guest_outing_end'){const o=s.guestVisits.outing;if(!o||o.contact!==id||o.role!==role)return {ok:false as const,reason:'Это не ваша встреча'};if(!depart(o,at))delete s.guestVisits.outing;}
 else if(c.type==='guest_outing_invite'&&(c.place==='cafe'||c.place==='park')&&outingCanInvite(s,id,c.place)){
  const place=c.place,other=opposite(role),choices=place==='cafe'?['cafe-left','cafe-right','cafe-center','cafe-window','cafe-date']:['park-bench','park-pond-seat'];
  const current=place==='cafe'?cafeSeatAt(s,role)?.id:undefined;
  const station=[...(current?[current]:[]),...choices].find(st=>{const p=approachFor(stationById(place,st)!,other);return !(s.world.places[other]===place&&(Math.hypot(s.characters[other].x-p.x,s.characters[other].z-p.z)<.65||place==='cafe'&&s.world.cafe[other]?.table===st));});
  if(!station)return {ok:false as const,reason:'Нет свободного места для встречи'};
  const o:GuestOuting={contact:id,role,place,station,phase:'expected',route:{from:outingEntry,path:[]},startAt:at+8,arriveAt:0,endAt:0};const r=route(place,outingEntry,outingSeat(o).approach);if(!r)return {ok:false as const,reason:'Нет свободного маршрута'};
  o.route=r;o.arriveAt=o.startAt+duration(r);o.endAt=o.arriveAt+90;s.guestVisits.outing=o;
 }else return {ok:false as const,reason:'Сейчас встреча недоступна'};
 s.revision++;return {ok:true as const,state:s};
}
export function validGuestOuting(value:unknown):value is GuestOuting{
 if(!value||typeof value!=='object')return false;const o=value as GuestOuting;
 if(!isCloseContactId(o.contact)||!['vlad','alina'].includes(o.role)||!(o.place==='cafe'||o.place==='park')||!outingLikes(o.contact,o.place)||!['expected','walking','meeting','leaving'].includes(o.phase)||!Number.isSafeInteger(o.startAt)||o.startAt<0||!Number.isSafeInteger(o.arriveAt)||!Number.isSafeInteger(o.endAt)||o.arriveAt<=o.startAt||o.endAt<o.arriveAt)return false;
 const st=stationById(o.place,o.station);if(!st||!(o.place==='cafe'?st.action.kind==='dine':st.action.kind==='rest'||st.id==='park-swing'))return false;
 if(o.metAt!==undefined&&(!Number.isSafeInteger(o.metAt)||o.metAt<o.arriveAt||o.metAt>=o.endAt)||o.rise!==undefined&&(o.rise!==true||!(o.phase==='leaving'||o.phase==='walking'&&o.transferFrom)))return false;
 if(o.transferFrom!==undefined&&(o.place!=='park'||!['park-swing','park-bench','park-pond-seat'].includes(o.transferFrom)||o.transferFrom===o.station||!['walking','meeting'].includes(o.phase)))return false;
 if(o.order!==undefined){const d=o.order;if(!d||o.place!=='cafe'||o.phase!=='meeting'||!isCafeItem(d.item)||CAFE_MENU[d.item].group==='wine'||!Number.isSafeInteger(d.orderedAt)||d.orderedAt<o.arriveAt||d.readyAt!==d.orderedAt+CAFE_MENU[d.item].minutes||d.until!==d.readyAt+12||d.until>=o.endAt)return false;}
 const obs=placeObstacles(o.place),floor=floorFor(o.place),p=(v:unknown):v is Point=>!!v&&typeof v==='object'&&Number.isFinite((v as Point).x)&&Number.isFinite((v as Point).z)&&pointIsClear(v as Point,obs,floor);
 if(!o.route||!p(o.route.from)||!Array.isArray(o.route.path)||!o.route.path.length||o.route.path.length>150||!o.route.path.every(p))return false;
 let from=o.route.from;for(const to of o.route.path){if(!segmentIsClear(from,to,obs,floor))return false;from=to;}
 return o.phase==='leaving'?same(from,outingEntry)&&o.endAt===o.arriveAt:same(o.route.from,o.transferFrom?outingSeat(o,o.transferFrom).approach:outingEntry)&&same(from,outingSeat(o).approach)&&(o.transferFrom?o.endAt<=o.arriveAt+90:o.endAt===o.arriveAt+90);
}
