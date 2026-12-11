import {PARK_BENCH_TOP} from './park';
import {planWalk, sampleWalk, type WalkRoute} from '../game/navigation';
// The companion must match the resident's pace, not sprint ahead at normal player speed.
import {CLOSE_CONTACT_IDS, contactProfile, isCloseContactId, residentialHomeOccupied, type CloseContactId} from './closeContacts125';
import {COFFEEHOUSE_HOURS, coffeehouseItem, type CoffeehouseItemId} from './coffeehouse136';
import {COFFEEHOUSE_TABLE_IDS, COFFEEHOUSE_SEAT_TOP, coffeehouseSeats, type CoffeehouseTableId} from './coffeehouseLayout136';
import {coffeehouseStaffPlan} from './coffeehouseStaff136';
import {districtArrival, districtPoint, districtSite, sitePoint} from './district';
import {GAME_MINUTES_PER_REAL_SECOND, gameMinutes} from './life';
import {approachFor, CAFE_MENU, floorFor, placeObstacles, PLACES, spawn, stationById, type CafeItem, type PlaceId} from './locations';
import {npcWorkAt, npcWorkOverlaps} from './npcWork135';
import type {CharacterId, GameState} from './protocol';
import {PUB_BEERS, PUB_FOOD, PUB_HOURS, PUB_TABLE_IDS, PUB_SEAT_TOP, pubSeats, type PubBeerId, type PubFoodId, type PubTableId} from './pub129';
import {residentialLot, residentialPlace} from './residentialHomes';
import type {GuestVisit} from './guestVisits125';

export const TOWN_DESTINATIONS=['market','park','coffeehouse','cafe','pub','electronics','clothing','petshop','buildshop','district'] as const;
export type TownDestination=typeof TOWN_DESTINATIONS[number];
type Seat={table:string;index:number};
type TownVisit={destination:TownDestination;start:number;end:number;seat?:Seat;party?:number;with?:CloseContactId;drink?:CoffeehouseItemId;dessert?:CoffeehouseItemId;cafeMeal?:CafeItem;pubDrink?:PubBeerId;pubMeal?:PubFoodId};
type TownMemory={destination:TownDestination;at:number;with?:CloseContactId};
export type TownLife={minute:number;visits:Partial<Record<CloseContactId,TownVisit>>;history:Partial<Record<CloseContactId,TownMemory[]>>};
type Pose={x:number;z:number;yaw:number;moving:boolean;seated:number;seatTop:number;sleeping:number;basket?:boolean;meal?:CafeItem|PubFoodId;pastry?:CoffeehouseItemId;pubDrink?:PubBeerId};
type TownState=Pick<GameState,'clock'|'world'|'pubPlan'|'guestVisits'|'coffeehouse'|'pub'|'characters'|'townLife'>;
const speed=1.48;
const roles=['vlad','alina'] as const;
const prefs:Record<CloseContactId,readonly TownDestination[]>={
 kuzya:['park','electronics','coffeehouse','district','pub','park'],
 yura:['market','market','park','coffeehouse','pub','district'],
 vityok:['buildshop','district','park','pub','market','cafe'],
 vanya:['electronics','clothing','cafe','district','coffeehouse','park'],
 alisa:['coffeehouse','coffeehouse','clothing','cafe','park','district'],
 alinaMom:['market','market','park','coffeehouse','park','district'],
 ksyusha:['clothing','petshop','cafe','park','coffeehouse','district'],
 sonya:['coffeehouse','park','cafe','market','pub','district'],
};
const groups:readonly (readonly CloseContactId[])[]=[['alisa','ksyusha','sonya'],['alisa','sonya'],['alisa','ksyusha'],['kuzya','yura'],['kuzya','vanya'],['vanya','vityok']];
const hours:Record<TownDestination,{open:number;close:number}>={
 market:{open:480,close:1320},park:{open:450,close:1290},coffeehouse:COFFEEHOUSE_HOURS,
 cafe:{open:540,close:1260},pub:PUB_HOURS,electronics:{open:540,close:1260},
 clothing:{open:540,close:1260},petshop:{open:540,close:1260},buildshop:{open:540,close:1260},district:{open:420,close:1320},
};
const hash=(n:number)=>{n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0;};
const destination=(x:unknown):x is TownDestination=>TOWN_DESTINATIONS.some(place=>place===x);
const distance=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
const length=(r:WalkRoute)=>r.path.reduce((sum,p,i)=>sum+distance(r.path[i-1]??r.from,p),0);
const duration=(r:WalkRoute)=>Math.max(1,Math.ceil(length(r)*GAME_MINUTES_PER_REAL_SECOND/speed));
const reverse=(r:WalkRoute):WalkRoute=>{const points=[r.from,...r.path].reverse();return {from:points[0],path:points.slice(1)};};
const stay=(x:number,z:number,yaw=0):Pose=>({x,z,yaw,moving:false,seated:0,seatTop:0,sleeping:0});
function walk(r:WalkRoute,elapsed:number,span:number):Pose{
 const {from,path}=sampleWalk(r,Math.min(length(r),Math.max(0,elapsed)*length(r)/span));
 const next=path[0],last=r.path.at(-2)??r.from;
 return {...stay(from.x,from.z,next?Math.atan2(next.x-from.x,next.z-from.z):Math.atan2(from.x-last.x,from.z-last.z)),moving:!!next};
}

export function townCommitment(s:TownState,id:CloseContactId,at:number){
 if(residentialHomeOccupied(s,id))return 'host';
 const guest=[...(s.guestVisits?.items??[]),s.guestVisits?.outing,s.guestVisits?.secondOuting,
  ...(s.coffeehouse?.guests??[]),...(s.pub?.guests??[])].find(g=>g?.contact===id&&g.endAt>at);
 if(guest)return 'guest';
 const plan=s.pubPlan;
 if(plan?.contacts.includes(id)&&plan.expiresAt>at&&plan.startAt-30<=at)return 'planned';
}

function tableSeats(place:TownDestination,table:string){
 if(place==='coffeehouse'&&COFFEEHOUSE_TABLE_IDS.some(id=>id===table))return coffeehouseSeats(table as CoffeehouseTableId);
 if(place==='pub'&&PUB_TABLE_IDS.some(id=>id===table))return pubSeats(table as PubTableId);
 if(place==='park'||place==='cafe'){
  const allowed=place==='park'?['park-bench','park-pond-seat']:['cafe-left','cafe-right','cafe-center','cafe-window','cafe-date'];
  const station=allowed.includes(table)?stationById(place,table):undefined;
  if(station){
   const approach=approachFor(station,'alina');
   if(place==='park')return [-.42,.42].map((dx,index)=>({index,approach:{x:station.center.x+dx,z:approach.z},x:station.center.x+dx,z:station.center.z+.12,yaw:0}));
   return [{index:0,approach,x:approach.x,z:station.center.z+.51,yaw:Math.PI}];
  }
 }
 return [];
}
const tableIds=(place:TownDestination):readonly string[]=>place==='coffeehouse'?COFFEEHOUSE_TABLE_IDS:
 place==='pub'?PUB_TABLE_IDS:place==='park'?['park-bench','park-pond-seat']:place==='cafe'?['cafe-left','cafe-right','cafe-center','cafe-window','cafe-date']:[];
function hostSeats(place:TownDestination,count:number){
 if(place==='coffeehouse')return [0,Math.floor(count/2)];
 if(place==='pub')return count===6?[3,5]:[0,1];
 return [];
}
export function townReservedSeats(s:TownState,place:string,table:string,at=gameMinutes(s.clock)){
 return CLOSE_CONTACT_IDS.flatMap(id=>{
  const v=s.townLife?.visits[id];
  return v?.destination===place&&v.seat?.table===table&&at<v.end&&!townCommitment(s,id,at)?[v.seat.index]:[];
 });
}
function seatBlocked(s:TownState,place:TownDestination,table:string,index:number){
 if(place==='coffeehouse')return s.coffeehouse?.guests.some(g=>g.table===table&&g.seat===index);
 if(place==='pub')return s.pub?.guests?.some(g=>g.table===table&&g.seat===index);
 if(place==='park'||place==='cafe'){
  return [s.guestVisits?.outing,s.guestVisits?.secondOuting].some(g=>g?.place===place&&g.station===table)||
   roles.some(r=>s.world.places[r]===place&&s.characters[r].pose==='sit'&&
    distance(s.characters[r],approachFor(stationById(place,table)!,r))<.4);
 }
 return false;
}
function seatsFor(s:TownState,place:TownDestination,count:number,seed:number,at:number){
 const tables=tableIds(place);
 for(let i=0;i<tables.length;i++){
  const table=tables[(i+seed)%tables.length],seats=tableSeats(place,table),reserved=townReservedSeats(s,place,table,at);
  const free=seats.filter(seat=>!hostSeats(place,seats.length).includes(seat.index)&&!reserved.includes(seat.index)&&!seatBlocked(s,place,table,seat.index));
  if(free.length>=count)return free.slice(0,count).map(seat=>({table,index:seat.index}));
 }
 return [];
}

function route(place:PlaceId,from:{x:number;z:number},to:{x:number;z:number}){
 return planWalk(from,to,placeObstacles(place),floorFor(place));
}
function combine(place:PlaceId,points:readonly {x:number;z:number}[]):WalkRoute|null{
 const path:WalkRoute['path']=[];
 for(let i=1;i<points.length;i++){
  const piece=route(place,points[i-1],points[i]);
  if(!piece)return null;
  path.push(...piece.path);
 }
 return {from:points[0],path};
}
type Layout={out:WalkRoute;entry?:WalkRoute;errand?:WalkRoute;checkout?:WalkRoute;back?:WalkRoute;
 street:number;inside:number;errandMinutes:number;checkoutMinutes:number;exit:number;full:number;pause:number};
const layouts=new Map<string,Layout|null>();
function layout(id:CloseContactId,place:TownDestination,seat?:Seat):Layout|null{
 const key=[id,place,seat?.table,seat?.index].join('/');
 if(layouts.has(key))return layouts.get(key)!;
 const result=buildLayout(id,place,seat);
 if(layouts.size>=256)layouts.delete(layouts.keys().next().value!);
 layouts.set(key,result);
 return result;
}
function buildLayout(id:CloseContactId,place:TownDestination,seat?:Seat):Layout|null{
 const lot=residentialLot(id),front=districtPoint({x:lot.x,z:lot.front+.82});
 const gate=districtArrival(residentialPlace(id),'vlad');
 const site=districtSite(place),entrance=site?districtPoint(sitePoint(site,0,site.d/2+.92)):
  districtPoint({x:-10.3+(CLOSE_CONTACT_IDS.indexOf(id)%4)*1.25,z:7.3});
 const direct=combine('district',[front,gate,entrance])??route('district',gate,entrance);
 const lane=entrance.x<0?-19.45:15.6;
 const sidewalk=combine('district',[front,gate,districtPoint({x:gate.x,z:-15.35}),
  districtPoint({x:lane,z:-15.35}),{x:lane,z:entrance.z},entrance]);
 const out=sidewalk&&(!direct||length(sidewalk)<=length(direct)*1.24)?sidewalk:direct;
 if(!out)return null;
 const street=duration(out);
 if(place==='district')return {out,street,inside:0,errandMinutes:0,checkoutMinutes:0,exit:0,full:2*street,pause:0};
 const role=contactProfile(id).circle;
 const approach=(station:string)=>{const spot=stationById(place,station);return spot?approachFor(spot,role):undefined;};
 const seated=seat&&tableSeats(place,seat.table).find(p=>p.index===seat.index);
 const begin=approach(place==='clothing'?'clothes-exit':place+'-exit')??spawn(place,role);
 const first=place==='coffeehouse'?approach('coffeehouse-counter'):place==='market'?approach(id==='alinaMom'?'produce':'bakery'):
  place==='park'?approach('park-path'):place==='cafe'?approach('terminal'):undefined;
 const goal=seated?.approach??(place==='market'?approach('pantry'):place==='electronics'?approach('tech-cash'):
  place==='clothing'?approach('clothes-alina'):place==='petshop'?approach('pet-cash'):place==='buildshop'?approach('build-cash'):undefined)??begin;
 const entry=route(place,begin,first??goal);
 const errand=first?route(place,first,goal):undefined;
 const cashier=place==='market'?approach('checkout'):undefined;
 const checkout=cashier?route(place,goal,cashier):undefined;
 const back=route(place,cashier??goal,begin);
 if(!entry||first&&!errand||cashier&&!checkout||!back)return null;
 const inside=duration(entry),errandMinutes=errand?duration(errand):0,checkoutMinutes=checkout?duration(checkout):0,exit=duration(back);
 const pause=first?(place==='coffeehouse'?8:6):0;
 return {out,entry,errand:errand??undefined,checkout:checkout??undefined,back,street,inside,errandMinutes,checkoutMinutes,exit,
  full:2*street+inside+errandMinutes+checkoutMinutes+exit+pause,pause};
}
const pathFor=(id:CloseContactId,v:TownVisit)=>layout(id,v.destination,v.seat);
const seatedAt=(r:Layout,v:TownVisit)=>v.start+r.street+r.inside+r.pause+r.errandMinutes;
const leavingAt=(r:Layout,v:TownVisit)=>v.end-r.street-r.exit-r.checkoutMinutes-(r.checkout?4:0);
export function townPose(s:TownState,id:CloseContactId,at=gameMinutes(s.clock)){
 const v=s.townLife?.visits[id];
 if(!v||at<v.start||at>=v.end||townCommitment(s,id,at)||npcWorkAt(id,at)||v.seat&&seatBlocked(s,v.destination,v.seat.table,v.seat.index))return;
 const r=pathFor(id,v);if(!r)return;
 const elapsed=at-v.start,returnAt=v.end-r.street,settleAt=seatedAt(r,v),leave=leavingAt(r,v);
 if(elapsed<r.street)return {place:'district' as const,pose:walk(r.out,elapsed,r.street)};
 if(at>=returnAt)return {place:'district' as const,pose:walk(reverse(r.out),at-returnAt,r.street)};
 let pose:Pose;
 const inside=elapsed-r.street;
 if(!r.entry)pose=stay((r.out.path.at(-1)??r.out.from).x,(r.out.path.at(-1)??r.out.from).z);
 else if(inside<r.inside)pose=walk(r.entry,inside,r.inside);
 else if(inside<r.inside+r.pause)pose=walk(r.entry,r.inside,r.inside);
 else if(r.errand&&at<settleAt)pose=walk(r.errand,inside-r.inside-r.pause,r.errandMinutes);
 else if(at>=returnAt-r.exit&&r.back)pose=walk(r.back,at-(returnAt-r.exit),r.exit);
 else if(at>=leave&&r.checkout)pose=walk(r.checkout,at-leave,r.checkoutMinutes);
 else {
  const seat=v.seat&&tableSeats(v.destination,v.seat.table).find(p=>p.index===v.seat!.index);
  const end=r.errand??r.entry;
  if(seat){
   const blend=Math.max(0,Math.min(1,at-settleAt,leave-at));
   pose={...stay(seat.approach.x+(seat.x-seat.approach.x)*blend,seat.approach.z+(seat.z-seat.approach.z)*blend,seat.yaw),
    seated:blend,seatTop:v.destination==='coffeehouse'?COFFEEHOUSE_SEAT_TOP:v.destination==='pub'?PUB_SEAT_TOP:v.destination==='park'?PARK_BENCH_TOP:.56};
  }else if(end)pose=walk(end,duration(end),duration(end));
  else pose=stay(0,0);
 }
 if(v.destination==='market'&&inside>=r.inside)pose.basket=true;
 return {place:v.destination,pose};
}

function slotId(id:CloseContactId,day:number,index:number){return hash(day*89+(1+CLOSE_CONTACT_IDS.indexOf(id))*401+index*8581);}
const windows=[470,655,880,1070];
function opportunity(id:CloseContactId,minute:number){
 const day=Math.floor(minute/1440)+1,base=(day-1)*1440;
 return windows.findIndex((start,i)=>minute===base+start+slotId(id,day,i)%125);
}

function allocate(s:TownState,ids:readonly CloseContactId[],place:TownDestination,at:number,seed:number,party?:number){
 const town=s.townLife!;
 const minute=at%1440,{open,close}=hours[place];
 if(minute<open||minute>=close||ids.some(id=>town.visits[id]||townCommitment(s,id,at)))return false;
 // Keep regular background crowds small. Player-owned seats remain usable.
 if(Object.values(town.visits).filter(v=>v.destination===place).length+ids.length>(place==='market'?1:4))return false;
 const seats=seatsFor(s,place,ids.length,seed,at);
 if(tableIds(place).length&&seats.length!==ids.length)return false;
 const changes:TownVisit[]=[];
 for(const [index,id] of ids.entries()){
  const seat=seats[index],r=layout(id,place,seat);
  if(!r)return false;
  const start=at+index*2;
  const end=start+r.full+(place==='market'?24:place==='district'?10:29)+seed%17;
  if(end-r.street>at-minute+close||end>(Math.floor(at/1440)*1440+(id==='alinaMom'?1220:id==='yura'?1290:1370))||
   npcWorkOverlaps(id,at,end)||s.pubPlan?.contacts.includes(id)&&s.pubPlan.expiresAt>at&&end>s.pubPlan.startAt-30)return false;
  changes.push({destination:place,start,end,...(seat?{seat}:{}),...(party!==undefined?{party,with:ids.find(other=>other!==id)}:{}),
   ...(place==='cafe'?{cafeMeal:id==='alisa'?'cafeBruschetta':id==='ksyusha'?'caesar':'cafeRisotto'}:{}) as Partial<TownVisit>,
   ...(place==='pub'?{pubDrink:id==='yura'?'zero':id==='kuzya'?'helles':'paleAle',...(seed%2===0?{pubMeal:'fries'}:{})}:{}) as Partial<TownVisit>,
   ...(place==='coffeehouse'?{drink:(id==='sonya'?'jasmine':id==='alinaMom'?'assam':id==='alisa'?'lavenderRaf':id==='vityok'?'condensedMilk':id==='kuzya'?'flatWhite':'cappuccino') as CoffeehouseItemId,
    ...(seed%3===0?{dessert:'croissant' as const}:{})}:{})});
 }
 if(party!==undefined&&changes.length>1){
  const firstTogether=Math.max(...changes.map((v,i)=>seatedAt(pathFor(ids[i],v)!,v)));
  const lastTogether=Math.min(...changes.map((v,i)=>leavingAt(pathFor(ids[i],v)!,v)));
  if(lastTogether-firstTogether<12)return false;
 }
 ids.forEach((id,i)=>{town.visits[id]=changes[i];});
 return true;
}

/** Logical world ticks. No RNG state, new economy, or animation-driven rewards. */
export function advanceTown(s:TownState,at=Math.floor(gameMinutes(s.clock))){
 const t=s.townLife??={minute:Math.max(-1,at-125),visits:{},history:{}};
 if(at<t.minute){t.minute=at-1;t.visits={};t.history={};}
 const start=Math.max(t.minute+1,at-1440);
 for(let minute=start;minute<=at;minute++){
  const cancelling=new Set<number>();
  for(const id of CLOSE_CONTACT_IDS){
   const v=t.visits[id];if(!v)continue;
   // A future reservation shortens leisure only while there is time to finish
   // the normal route, rise from the seat and reach home before its priority window.
   const plan=s.pubPlan,cutoff=plan?.contacts.includes(id)&&plan.expiresAt>minute?plan.startAt-30:undefined;
   if(cutoff!==undefined&&minute<cutoff&&cutoff<v.end){
    const r=pathFor(id,v);
    if(r&&leavingAt(r,{...v,end:cutoff})>=Math.max(minute+2,seatedAt(r,v)+2))v.end=cutoff;
   }
   if(minute>=v.end){
    t.history[id]=[...(t.history[id]??[]),{destination:v.destination,at:v.end,...(v.with?{with:v.with}:{})}].slice(-5);
    delete t.visits[id];
   }else if(townCommitment(s,id,minute)||npcWorkAt(id,minute)||v.seat&&seatBlocked(s,v.destination,v.seat.table,v.seat.index)){
    if(v.party!==undefined)cancelling.add(v.party);
    delete t.visits[id];
   }
  }
  for(const id of CLOSE_CONTACT_IDS){const party=t.visits[id]?.party;if(party!==undefined&&cancelling.has(party)){delete t.visits[id]!.party;delete t.visits[id]!.with;}}
  const day=Math.floor(minute/1440)+1,m=minute%1440;
  if(m===1015+hash(day*30)%110){
   const seed=hash(day*205),members=groups[seed%groups.length];
   if(seed%4!==0)for(const place of (members.includes('alisa')?(seed%2===0?['park','coffeehouse']:['coffeehouse','park']):['pub','coffeehouse','district']) as TownDestination[]){
    if(allocate(s,members,place,minute,seed,minute))break;
   }
  }
  for(const id of CLOSE_CONTACT_IDS){
   const index=opportunity(id,minute);if(index<0||t.visits[id]||npcWorkAt(id,minute))continue;
   const seed=slotId(id,day,index),recent=t.history[id]??[],last=recent.at(-1);
   if(seed%7<(id==='yura'?4:2)||last&&minute-last.at<85||recent.filter(p=>Math.floor(p.at/1440)===day-1).length>=2)continue;
   const choices=prefs[id].filter(p=>p!==last?.destination);
   for(let i=0;i<choices.length;i++)if(allocate(s,[id],choices[(seed+i)%choices.length],minute,seed))break;
  }
 }
 t.minute=at;
}

export function townLabel(s:TownState,id:CloseContactId,at=gameMinutes(s.clock)){
 const active=townPose(s,id,at);
 if(!active)return;
 const visit=s.townLife!.visits[id]!;
 if(active.place==='district')return visit.destination==='district'?'Гуляет по району':
  at>=visit.end-pathFor(id,visit)!.street?'Идёт домой':'В пути по делам';
 return visit.destination==='market'||['electronics','clothing','petshop','buildshop'].includes(visit.destination)?'За покупками':'Отдыхает вне дома';
}
/** The visible work commute is also a real encounter, not a second resident. */
export function townEncounter(s:TownState,id:CloseContactId,at=gameMinutes(s.clock)){
 const active=townPose(s,id,at);
 if(active)return active;
 const commute=townCommute(s,id,at);
 return commute?{place:'district' as const,pose:commute}:undefined;
}
/** Meeting identity stays tied to the already active visit, never spawns another guest. */
export function townLiveMeeting(s:TownState,id:CloseContactId,role:CharacterId,at=gameMinutes(s.clock)){
 const v=s.townLife?.visits[id],active=townPose(s,id,at);
 if(!v?.seat||!active||active.pose.seated<.95||contactProfile(id).circle!==role||
  active.place!=='coffeehouse'&&active.place!=='pub')return;
 const r=pathFor(id,v);if(!r)return;
 const until=leavingAt(r,v)-1;
 if(until<=at)return;
 const table=v.seat.table,place=active.place,seats=tableSeats(place,table);
 const index=place==='coffeehouse'?(role==='vlad'?Math.floor(seats.length/2):0):seats.length===6?(role==='vlad'?3:5):(role==='vlad'?1:0);
 if(!seats.some(seat=>seat.index===index)||townReservedSeats(s,place,table,at).includes(index)||seatBlocked(s,place,table,index))return;
 return {place,table,start:v.start,until};
}
/** Shared walks use short verified legs on the normal server movement pipeline.
 * Continuations retain the exact original visit and never follow a contact into a new scene. */
export const TOWN_WALK_LIMIT=30;
export const TOWN_WALK_SPEED=1.46;
export type TownWalkSession={contact:CloseContactId;visitStart:number;place:PlaceId;until:number};
export function townWalkReady(s:TownState,id:CloseContactId,role:CharacterId,at=gameMinutes(s.clock)){
 const v=s.townLife?.visits[id],p=townPose(s,id,at),c=s.characters[role],place=s.world.places[role];
 return !!v&&!!p&&p.pose.moving&&p.place===place&&(place==='district'||place==='park')&&
  (v.destination==='district'||v.destination==='park')&&c.pose==='idle'&&distance(p.pose,c)<=2.2;
}
export function townWalkRoute(s:TownState,id:CloseContactId,role:CharacterId,at=gameMinutes(s.clock),until=Infinity):WalkRoute|undefined{
 if(!townWalkReady(s,id,role,at))return;
 const c=s.characters[role],place=s.world.places[role],from={x:c.x,z:c.z},other=role==='vlad'?'alina':'vlad';
 for(const span of [4,3,2])for(const side of [1,-1]){
  const points=[from];let possible=true;
  for(let t=.5;t<=span;t+=.5){
   const next=townPose(s,id,at+t);
   if(!next||next.place!==place||!next.pose.moving){possible=false;break;}
   points.push({x:next.pose.x+Math.cos(next.pose.yaw)*.82*side,z:next.pose.z-Math.sin(next.pose.yaw)*.82*side});
  }
  if(!possible)continue;
  const candidate=combine(place,points);
  if(!candidate||distance(candidate.path.at(-1)??from,points.at(-1)!)>.08)continue;
  const meters=length(candidate),minutes=meters/TOWN_WALK_SPEED*GAME_MINUTES_PER_REAL_SECOND;
  if(minutes<1.6||minutes>5||at+minutes>until)continue;
  for(let t=.25;t<=minutes+.001;t+=.25){
   const next=townPose(s,id,at+t),player=sampleWalk(candidate,t/GAME_MINUTES_PER_REAL_SECOND*TOWN_WALK_SPEED).from;
   if(!next||next.place!==place||!next.pose.moving||distance(next.pose,player)>2.3||distance(next.pose,player)<.45||
    s.world.places[other]===place&&distance(s.characters[other],player)<.65){possible=false;break;}
  }
  const last=townPose(s,id,at+minutes),endpoint=candidate.path.at(-1)??from;
  if(possible&&last?.place===place&&last.pose.moving&&distance(last.pose,endpoint)>=.45&&distance(last.pose,endpoint)<=1.8)return candidate;
 }
}
export function townWalkSession(s:TownState,id:CloseContactId,role:CharacterId,at=gameMinutes(s.clock)):TownWalkSession|undefined{
 const visit=s.townLife?.visits[id];
 if(!visit||!townWalkReady(s,id,role,at))return;
 return {contact:id,visitStart:visit.start,place:s.world.places[role],until:Math.min(visit.end,at+TOWN_WALK_LIMIT)};
}
export function townWalkNext(s:TownState,session:TownWalkSession,role:CharacterId,at=gameMinutes(s.clock)){
 if(s.world.places[role]!==session.place||s.townLife?.visits[session.contact]?.start!==session.visitStart||at>=session.until)return;
 return townWalkRoute(s,session.contact,role,at,session.until);
}
export type TownTalk='hello'|'plans'|'day'|'goodbye';
export function townJoinTable(s:TownState,id:CloseContactId,role:CharacterId){
 const active=townPose(s,id),table=s.townLife?.visits[id]?.seat?.table;
 if(!active||!table||active.pose.seated<.95||s.world.places[role]!==active.place||
  active.place!=='pub'&&active.place!=='coffeehouse')return;
 return table;
}
export function townGreeting(s:TownState,id:CloseContactId,role:CharacterId,topic:TownTalk='hello'){
 const active=townEncounter(s,id);if(!active||active.place!==s.world.places[role]||distance(active.pose,s.characters[role])>2.2)return;
 if(topic==='goodbye')return id==='alinaMom'?'Берегите себя, передавай привет дома!':id==='vityok'?'Давай, брат, ещё пересечёмся!':'До встречи! Хорошего дня.';
 const work=npcWorkAt(id,gameMinutes(s.clock));
 if(work?.phase==='commuteOut')return topic==='hello'?'Привет! Извини, спешу на работу. Поболтаем позже!':'Сейчас иду на работу, вечером расскажу, как прошёл день.';
 if(work?.phase==='commuteHome')return topic==='hello'?'Привет! Только с работы. Как удачно встретились!':'Рабочий день закончился, сейчас возвращаюсь домой.';
 const visit=s.townLife?.visits[id],memory=s.townLife?.history[id]?.at(-1);
 if(!visit)return;
 if(topic==='hello'){
  const greetings:Record<CloseContactId,readonly string[]>={
   kuzya:['О, брат! Как разработка?','Здорово! Как у тебя с проектом?'],
   yura:['Привет! Как семья?','О, привет! Давно спокойно не виделись.'],
   vityok:['О, привет! Давненько не пересекались.','Здорово! Вот это встреча.'],
   vanya:['Привет! Как у тебя дела?','Здорово! Случайно пересеклись, приятно.'],
   alisa:['Привет! Вот это удачно встретились!','Ой, привет! Как настроение?'],
   alinaMom:['Здравствуй! Как у вас дома?','Привет! Как там наш Верделл?'],
   ksyusha:['Привет! Какие новости?','Ой, привет! Рада тебя видеть.'],
   sonya:['Привет! Как ты сегодня?','Привет! Как приятно встретиться.'],
  };
  return greetings[id][hash(visit.start+CLOSE_CONTACT_IDS.indexOf(id))%2];
 }
 if(topic==='day'&&memory){
  const previous=memory.destination==='district'?'прогулка по району':PLACES[memory.destination].name;
  return 'Недавние дела — '+previous+(memory.with?' · виделись с друзьями.':'.');
 }
 const friend=memory?.with;
 if(active.place==='district'&&visit.destination!=='district'){
  if(gameMinutes(s.clock)>=visit.end-pathFor(id,visit)!.street)return 'Привет! Дела на сегодня закончены, теперь домой.';
  return 'Привет! Сейчас иду по делам. Мой маршрут сегодня — '+PLACES[visit.destination].name+'.';
 }
 if(active.place==='pub'||active.place==='cafe')return active.pose.seated>.9?'Привет! Садись к нам, если есть свободный стул.':'Привет! Только пришли, сейчас устроимся.';
 if(active.place==='coffeehouse')return active.pose.seated>.9?'Привет! Можно посидеть рядом, если за столом есть место.':'Привет! Жду заказ у бариста.';
 if(active.place==='market')return 'Привет! Я за продуктами. Дальше — к кассе.';
 if(active.place==='park')return active.pose.seated>.9?'Отдыхаю на скамейке, приятно немного посидеть на воздухе.':'Немного гуляю по парку, никуда не спешу.';
 if(friend&&visit.destination==='district')return 'Привет! Недавно виделись с друзьями. Сегодня выбрался немного пройтись.';
 return 'Привет! Хорошо, что встретились.';
}

const commuteCache=new Map<string,WalkRoute|null>();
function townCommute(s:TownState,id:CloseContactId,at:number){
 if(!s.townLife||townCommitment(s,id,at))return;
 const work=npcWorkAt(id,at);
 if(!work||work.phase!=='commuteOut'&&work.phase!=='commuteHome')return;
 const place=work.block.job==='detailing'?'work-detail':work.block.job==='barista'?'coffeehouse':
  work.block.job==='cafeAdmin'||work.block.job==='kitchenHelper'?'cafe':'industrial';
 const key=id+'/'+place;
 if(!commuteCache.has(key)){
  const lot=residentialLot(id),gate=districtArrival(residentialPlace(id),'vlad'),front=districtPoint({x:lot.x,z:lot.front+.82});
  const end=districtArrival(place,'alina');
  commuteCache.set(key,combine('district',[front,gate,end])??route('district',gate,end));
 }
 const path=commuteCache.get(key);if(!path)return;
 const elapsed=work.block.travel-(work.until-at);
 return walk(work.phase==='commuteOut'?path:reverse(path),elapsed,work.block.travel);
}
function townOrder(id:CloseContactId,v:TownVisit,r:Layout){
 if(v.destination!=='coffeehouse'||!v.seat||!v.drink)return [];
 const table=v.seat.table as CoffeehouseTableId,at=seatedAt(r,v),leave=leavingAt(r,v);
 return [v.drink,v.dessert].flatMap((item,index)=>{
  if(!item)return [];
  const plan=coffeehouseStaffPlan(item,table);if(!plan)return [];
  const prepAt=v.start+r.street+r.inside+v.seat!.index*3+index*15;
  const readyAt=prepAt+plan.ready,startedAt=Math.max(at+2,readyAt)+(index===0?1:2),until=Math.min(leave,startedAt+(index===0?14:10));
  if(until<=startedAt)return [];
  return [{role:contactProfile(id).circle,table,seat:v.seat!.index,order:{
   id:-1-(v.start*16+CLOSE_CONTACT_IDS.indexOf(id)*2+index),item,prepAt,readyAt,startedAt,until
  }}];
 });
}
export function townCoffeehouseOrders(s:TownState){
 const at=gameMinutes(s.clock);
 return CLOSE_CONTACT_IDS.flatMap(id=>{
  if(townPose(s,id,at)?.place!=='coffeehouse')return [];
  const v=s.townLife!.visits[id]!;
  return townOrder(id,v,pathFor(id,v)!);
 });
}
export function townCafeOrders(s:TownState,at:number){
 return CLOSE_CONTACT_IDS.flatMap(id=>{
  if(townPose(s,id,at)?.place!=='cafe')return [];
  const v=s.townLife!.visits[id]!,table=v.seat?.table;
  if(!table||!v.cafeMeal)return [];
  const r=pathFor(id,v)!,orderedAt=seatedAt(r,v);
  if(at<orderedAt||at>=leavingAt(r,v))return [];
  return [{item:v.cafeMeal,table,orderedAt,readyAt:orderedAt+6,pickedUp:false}];
 });
}
export function townSceneGuests(s:TownState,place:PlaceId,at:number){
 const visits:GuestVisit[]=[],poses=new Map<CloseContactId,Pose>();
 for(const id of CLOSE_CONTACT_IDS){
  const active=townPose(s,id,at);
  if(!active&&place==='district'){
   const commute=townCommute(s,id,at);if(!commute)continue;
   poses.set(id,commute);
   visits.push({contact:id,host:contactProfile(id).circle,slot:0,phase:'walking',route:{from:commute,path:[]},
    startAt:at,arriveAt:at+1,endAt:at+1});
   continue;
  }
  if(active?.place!==place)continue;
  const v=s.townLife!.visits[id]!,r=pathFor(id,v)!;
  const settled=seatedAt(r,v),until=leavingAt(r,v);
  const drinks=place==='coffeehouse'?townOrder(id,v,r):[];
  const drinking=place==='pub'&&!!v.pubDrink||drinks.some(j=>j.order.item===v.drink&&at>=j.order.startedAt&&at<j.order.until);
  const pastry=drinks.find(j=>j.order.item===v.dessert&&at>=j.order.startedAt&&at<j.order.until)?.order.item;
  const meal=place==='cafe'&&at>=settled+6?v.cafeMeal:place==='pub'&&at>=settled+10&&at<settled+18?v.pubMeal:undefined;
  const eating=!!(meal||pastry);
  poses.set(id,{...active.pose,meal,pastry,pubDrink:place==='pub'?v.pubDrink:undefined});
  visits.push({contact:id,host:contactProfile(id).circle,slot:0,phase:active.pose.moving?'walking':'visiting',
   route:{from:active.pose,path:[]},startAt:v.start,arriveAt:settled,endAt:v.end,
   ...(active.pose.seated>.95&&at<until?(eating?{meal:{kind:'meal' as const,item:'berryCheesecake' as const,until}}:
    drinking?{drink:{item:'blackTeaCup' as const,until,count:1,...(v.pubDrink&&PUB_BEERS[v.pubDrink].abv>0?{alcohol:true as const}:{})}}:{}):{})});
 }
 return {visits,poses};
}

const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function validTownLife(value:unknown):value is TownLife{
 if(!record(value)||!integer(value.minute)||!record(value.visits)||!record(value.history))return false;
 return Object.entries(value.visits).every(([id,v])=>isCloseContactId(id)&&record(v)&&destination(v.destination)&&
  integer(v.start)&&integer(v.end)&&v.end>v.start&&v.end-v.start<250&&(v.party===undefined||integer(v.party))&&(v.with===undefined||isCloseContactId(v.with))&&
  (v.seat===undefined||record(v.seat)&&typeof v.seat.table==='string'&&tableSeats(v.destination,v.seat.table).some(s=>s.index===(v.seat as Seat).index))&&
  (v.drink===undefined||!!coffeehouseItem(v.drink)&&coffeehouseItem(v.drink)?.group!=='dessert')&&
  (v.dessert===undefined||coffeehouseItem(v.dessert)?.group==='dessert')&&
  (v.cafeMeal===undefined||typeof v.cafeMeal==='string'&&Object.hasOwn(CAFE_MENU,v.cafeMeal))&&
  (v.pubDrink===undefined||typeof v.pubDrink==='string'&&Object.hasOwn(PUB_BEERS,v.pubDrink))&&
  (v.pubMeal===undefined||typeof v.pubMeal==='string'&&Object.hasOwn(PUB_FOOD,v.pubMeal)))&&
  Object.entries(value.history).every(([id,items])=>isCloseContactId(id)&&Array.isArray(items)&&items.length<=5&&
   items.every(m=>record(m)&&destination(m.destination)&&integer(m.at)&&(m.with===undefined||isCloseContactId(m.with))));
}
