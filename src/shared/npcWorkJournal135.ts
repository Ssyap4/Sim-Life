import type {GameState} from './protocol';
import {CLOSE_CONTACT_IDS,isCloseContactId,residentialHomeOccupied,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {npcWorkDay,type NpcWorkBlock} from './npcWork135';

// This journal describes fictional NPC shifts, not the players' jobs or finances.
// The server records only intervals which the simulation has actually advanced.
export type NpcShiftRecord={contact:CloseContactId;startAt:number;endAt:number;interrupted:boolean};
export type NpcWorkJournal={version:1;trackedFrom:number;through:number;shifts:NpcShiftRecord[]};
const daysToKeep=8,limit=100;
const safe=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
function interval(day:number,b:NpcWorkBlock){const base=(day-1)*1440;return {startAt:base+b.start-b.travel,endAt:base+b.end+b.travel};}
export function validNpcWorkJournal(value:unknown):value is NpcWorkJournal{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const j=value as NpcWorkJournal;
 if(j.version!==1||!safe(j.trackedFrom)||!safe(j.through)||j.through<j.trackedFrom||!Array.isArray(j.shifts)||j.shifts.length>limit)return false;
 const keys=new Set<string>();
 return j.shifts.every(r=>{
  if(!r||!isCloseContactId(r.contact)||!safe(r.startAt)||!safe(r.endAt)||r.startAt>=r.endAt||r.startAt>=j.through||r.endAt<=j.trackedFrom||typeof r.interrupted!=='boolean')return false;
  const key=r.contact+':'+r.startAt;if(keys.has(key))return false;keys.add(key);
  const day=Math.floor(r.startAt/1440)+1;
  return npcWorkDay(r.contact,day).some(b=>{const t=interval(day,b);return t.startAt===r.startAt&&t.endAt===r.endAt;});
 });
}
function socialOverlap(s:GameState,id:CloseContactId,from:number,to:number){
 if(residentialHomeOccupied(s,id))return true;
 return [...(s.guestVisits?.items??[]),s.guestVisits?.outing,s.guestVisits?.secondOuting,...(s.pub?.guests??[]),...(s.coffeehouse?.guests??[])].some(v=>v?.contact===id&&v.startAt<to&&v.endAt>from);
}
export function advanceNpcWorkJournal(s:GameState,previous:GameState){
 const from=gameMinutes(previous.clock),to=gameMinutes(s.clock);
 if(!safe(from)||!safe(to)||to<=from)return;
 let j=s.npcWorkJournal;
 // Time jumps and restored older saves cannot fabricate a gap of observed shifts.
 if(!j||j.through!==from)j=s.npcWorkJournal={version:1,trackedFrom:from,through:from,shifts:[]};
 const existing=new Map(j.shifts.map(r=>[r.contact+':'+r.startAt,r]));
 for(let day=Math.floor(from/1440)+1;day<=Math.floor((to-1)/1440)+1;day++)for(const id of CLOSE_CONTACT_IDS)for(const block of npcWorkDay(id,day)){
  const {startAt,endAt}=interval(day,block),a=Math.max(from,startAt),b=Math.min(to,endAt);
  if(a>=b)continue;
  const key=id+':'+startAt;
  let r=existing.get(key);if(!r){r={contact:id,startAt,endAt,interrupted:false};existing.set(key,r);j.shifts.push(r);}
  const base=(day-1)*1440;
  // A meeting fitting wholly inside lunch does not interrupt the shift.
  const ranges=block.mode!=='trip'&&block.breakStart!==undefined&&block.breakEnd!==undefined?[[startAt,base+block.breakStart],[base+block.breakEnd,endAt]]:[[startAt,endAt]];
  if(ranges.some(([lo,hi])=>Math.max(a,lo)<Math.min(b,hi)&&socialOverlap(previous,id,Math.max(a,lo),Math.min(b,hi))))r.interrupted=true;
 }
 j.through=to;
 j.shifts=j.shifts.filter(r=>r.endAt>to-daysToKeep*1440).sort((a,b)=>a.startAt-b.startAt||(a.contact<b.contact?-1:a.contact>b.contact?1:0)).slice(-limit);
}
export function npcShiftOutcome(s:GameState,id:CloseContactId,day:number,block:NpcWorkBlock):'completed'|'interrupted'|'unobserved'|'pending'{
 const {startAt,endAt}=interval(day,block),at=gameMinutes(s.clock);
 if(endAt>at)return 'pending';
 const j=s.npcWorkJournal;
 if(!j||endAt>j.through)return 'unobserved';
 const record=j.shifts.find(r=>r.contact===id&&r.startAt===startAt&&r.endAt===endAt);
 if(record?.interrupted)return 'interrupted';
 return !record||startAt<j.trackedFrom?'unobserved':'completed';
}
