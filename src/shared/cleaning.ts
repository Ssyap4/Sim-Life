import type {GameState,CharacterId} from './protocol';
import {DUST_ROOMS,initialDust,isDustRoom,roomAt,type DustRoomId} from './homeDust';
import {HOME_FLOOR} from './home';
import {HOME_GATE_INSIDE} from './district';
import {placeObstacles} from './locations';
import {planWalk,pointIsClear,segmentIsClear,sampleWalk,type FloorPoint} from '../game/navigation';
import {addLedger} from './economy';
export const CLEANING_PRICE=3200;
export const CLEANING_SPEED=2.4;
export const CLEANING_ROOM_MINUTES=5;
const arrivalMinutes=8;
const rooms=DUST_ROOMS.map(r=>r.id);
export type CleaningCommand={type:'cleaning_order'};
export type CleaningVisit={owner:CharacterId;phase:'waiting'|'walking'|'cleaning'|'leaving'|'finished';position:FloorPoint;route:FloorPoint[];index:number;remaining:number;yaw:number;reach?:number;pass?:0|1;done:DustRoomId[];skipped:DustRoomId[]};
const obstacleList=(s:GameState)=>placeObstacles('home',s.furnishing,undefined,s.garden?.installed);
const point=(p:FloorPoint)=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=HOME_FLOOR.minX&&p.x<=HOME_FLOOR.maxX&&p.z>=HOME_FLOOR.minZ&&p.z<=HOME_FLOOR.maxZ;
export function validCleaning(v:unknown):v is CleaningVisit{
 if(!v||typeof v!=='object')return false;
 const a=v as CleaningVisit;
 return (a.owner==='vlad'||a.owner==='alina')&&['waiting','walking','cleaning','leaving','finished'].includes(a.phase)&&point(a.position)&&Array.isArray(a.route)&&a.route.length<=500&&a.route.every(point)&&Number.isSafeInteger(a.index)&&a.index>=0&&a.index<=rooms.length&&Number.isSafeInteger(a.remaining)&&a.remaining>=0&&a.remaining<=arrivalMinutes&&Number.isFinite(a.yaw)&&(a.reach===undefined||Number.isFinite(a.reach)&&a.reach>=.36&&a.reach<=.85)&&(a.pass===undefined||a.pass===0||a.pass===1)&&Array.isArray(a.done)&&Array.isArray(a.skipped)&&a.done.length+a.skipped.length===a.index&&new Set([...a.done,...a.skipped]).size===a.index&&[...a.done,...a.skipped].every(isDustRoom)&&rooms.slice(0,a.index).every(r=>a.done.includes(r)||a.skipped.includes(r))&&(a.index===rooms.length||a.phase!=='finished'&&a.phase!=='leaving')&&(a.phase!=='walking'&&a.phase!=='cleaning'||a.index<rooms.length);
}
function exactRoute(from:FloorPoint,to:FloorPoint,obs:ReturnType<typeof obstacleList>){
 if(!pointIsClear(from,obs,HOME_FLOOR)||!pointIsClear(to,obs,HOME_FLOOR))return null;
 const r=planWalk(from,to,obs,HOME_FLOOR),end=r?.path.at(-1)??r?.from;
 return r&&end&&Math.hypot(end.x-to.x,end.z-to.z)<.05?r.path:null;
}
// Check the entire working envelope, not just the standing point.
export function cleaningFacing(s:GameState,p:FloorPoint,id:DustRoomId){
 const r=DUST_ROOMS.find(r=>r.id===id)!,obs=obstacleList(s);
 const inside=(q:FloorPoint)=>q.x>=r.minX+.1&&q.x<=r.maxX-.1&&q.z>=r.minZ+.1&&q.z<=r.maxZ-.1;
 for(const reach of [.85,.70,.55,.42,.36])for(let i=0;i<16;i++){
  const yaw=i*Math.PI/8,forward={x:Math.sin(yaw),z:Math.cos(yaw)},right={x:Math.cos(yaw),z:-Math.sin(yaw)};
  const at=(f:number,l:number)=>({x:p.x+forward.x*f+right.x*l,z:p.z+forward.z*f+right.z*l});
  const ends=[at(reach,-.23),at(reach,.23),at(.24,-.23),at(.24,.23),at(.1,-.38)];
  if(ends.every(q=>inside(q)&&segmentIsClear(p,q,obs,HOME_FLOOR)))return {yaw,reach};
 }
 return null;
}
function routeRoom(s:GameState,from:FloorPoint,id:DustRoomId,second=false){
 const r=DUST_ROOMS.find(r=>r.id===id)!,obs=obstacleList(s);
 const choices:FloorPoint[]=[];
 for(let x=r.minX+.70;x<r.maxX-.42;x+=.9)for(let z=r.minZ+.70;z<r.maxZ-.42;z+=.9){const p={x,z};if(pointIsClear(p,obs,HOME_FLOOR)&&(!second||Math.hypot(p.x-from.x,p.z-from.z)>1.05)&&cleaningFacing(s,p,id))choices.push(p);}
 // Avoid standing on the first threshold: favor free floor deeper in the room.
 const cx=(r.minX+r.maxX)/2,cz=(r.minZ+r.maxZ)/2;
 choices.sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz));
 for(const p of choices){const path=exactRoute(from,p,obs);if(path)return path;}
 return null;
}
export function cleaningDenial(s:GameState,role:CharacterId){
 if(s.cleaning&&s.cleaning.phase!=='finished')return 'Клининг уже заказан';
 if(s.world.places[role]!=='home')return 'Вызови клининг из дома';
 if(s.money<CLEANING_PRICE)return 'Недостаточно денег';
}
export function orderCleaning(s:GameState,role:CharacterId){
 const error=cleaningDenial(s,role);if(error)return error;
 // Preflight routes without touching funds; a blocked room must not be sold.
 let from={...HOME_GATE_INSIDE};
 for(const room of rooms){const path=routeRoom(s,from,room);if(!path)return 'Нет прохода: '+DUST_ROOMS.find(r=>r.id===room)!.label;from=path.at(-1)??from;}
 if(!exactRoute(from,HOME_GATE_INSIDE,obstacleList(s)))return 'Освободи путь к выходу';
 s.money-=CLEANING_PRICE;addLedger(s,role,'expense','services',CLEANING_PRICE,'Клининг дома');
 s.cleaning={owner:role,phase:'waiting',position:{...HOME_GATE_INSIDE},route:[],index:0,remaining:arrivalMinutes,yaw:Math.PI,done:[],skipped:[]};
}
function finish(s:GameState,a:CleaningVisit){
 a.phase='finished';a.route=[];a.remaining=0;
 const refund=a.skipped.length*CLEANING_PRICE/rooms.length;
 if(refund){s.money+=refund;addLedger(s,a.owner,'income','services',refund,'Возврат за недоступные комнаты');}
}
function beginCleaning(s:GameState,a:CleaningVisit){
 const facing=cleaningFacing(s,a.position,rooms[a.index]);
 if(!facing){a.skipped.push(rooms[a.index++]);nextRoom(s,a);return;}
 Object.assign(a,facing);a.phase='cleaning';a.remaining=CLEANING_ROOM_MINUTES;
}
function nextRoom(s:GameState,a:CleaningVisit){
 a.pass=0;
 while(a.index<rooms.length){
  const route=routeRoom(s,a.position,rooms[a.index]);
  if(route){a.route=route;a.phase='walking';a.remaining=0;if(!route.length)beginCleaning(s,a);return;}
  a.skipped.push(rooms[a.index++]);
 }
 const exit=exactRoute(a.position,HOME_GATE_INSIDE,obstacleList(s));if(exit?.length){a.route=exit;a.phase='leaving';}else finish(s,a);
}
export function advanceCleaning(s:GameState,minutes:number){
 const a=s.cleaning;if(!a||a.phase==='finished')return;
 for(let i=0;i<minutes&&(a.phase as string)!=='finished';i++){
  if(a.phase==='waiting'){if(--a.remaining<=0)nextRoom(s,a);continue;}
  if(a.phase==='cleaning'){
   if(roomAt(a.position)?.id!==rooms[a.index]||!pointIsClear(a.position,obstacleList(s),HOME_FLOOR)){a.skipped.push(rooms[a.index++]);nextRoom(s,a);continue;}
   if(--a.remaining<=0){
    if(!a.pass){const second=routeRoom(s,a.position,rooms[a.index],true);if(second?.length){a.pass=1;a.route=second;a.phase='walking';continue;}}
    (s.homeDust??=initialDust())[rooms[a.index]]=0;a.done.push(rooms[a.index++]);nextRoom(s,a);
   }
   continue;
  }
  const obs=obstacleList(s);
  // Re-plan if a family member moves furniture during the visit.
  const path=a.route;let cursor=a.position;
  if(path.some(p=>{const blocked=!segmentIsClear(cursor,p,obs,HOME_FLOOR);cursor=p;return blocked;})){
   if(a.phase==='leaving'){const route=exactRoute(a.position,HOME_GATE_INSIDE,obs);if(!route){finish(s,a);continue;}a.route=route;}
   else{nextRoom(s,a);continue;}
  }
  const next=a.route[0];if(next)a.yaw=Math.atan2(next.x-a.position.x,next.z-a.position.z);
  const moved=sampleWalk({from:a.position,path:a.route},CLEANING_SPEED);a.position=moved.from;a.route=moved.path;
  if(!a.route.length){if(a.phase==='leaving')finish(s,a);else beginCleaning(s,a);}
 }
}
export const cleaningRoom=(a:CleaningVisit)=>DUST_ROOMS[a.index];
