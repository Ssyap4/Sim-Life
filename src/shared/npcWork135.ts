import type {CloseContactId} from './closeContacts125';

// All dates are simulated days, not the accelerated presentation calendar.
// Pure clock-derived baseline: identical on reconnect, reload and both clients.
export type NpcJob='drone'|'sberEngineer'|'sberManager'|'sberSupport'|'renovation'|'kitchenHelper'|'detailing'|'resale'|'cafeAdmin'|'barista'|'beautyGig'|'kb'|'bristol'|'winlab'|'cleaning'|'petSitting'|'jobSearch';
export const NPC_JOBS:Record<NpcJob,string>={
 drone:'Ведущий специалист · разработка, тестирование и обучение управлению дронами',sberEngineer:'Инженер Сбербанка',sberManager:'Менеджер Сбербанка',sberSupport:'Оператор поддержки Сбербанка',
 renovation:'Ремонт квартир и домов',kitchenHelper:'Помощник повара',detailing:'Администратор детейлинг-центра',resale:'Перепродажа вещей',
 cafeAdmin:'Администратор кафе',barista:'Бариста',beautyGig:'Подработка в салоне красоты',kb:'Красное и Белое',bristol:'Бристоль',winlab:'ВинЛаб',cleaning:'Клининг',petSitting:'Зооняня',jobSearch:'Поиск работы',
};
export type NpcWorkMode='onsite'|'remote'|'trip'|'search';
export type NpcWorkBlock={job:NpcJob;mode:NpcWorkMode;start:number;end:number;breakStart?:number;breakEnd?:number;travel:number};
const shift=(job:NpcJob,mode:NpcWorkMode,start:number,end:number,travel=30):NpcWorkBlock=>{
 const middle=Math.floor((start+end)/2);
 return {job,mode,start,end,travel,...(end-start>=360?{breakStart:middle-15,breakEnd:middle+15}:{})};
};
const remote=(job:NpcJob,start:number,end:number)=>shift(job,'remote',start,end,0);
const search=(start:number,end:number)=>shift('jobSearch','search',start,end,0);
const weekDay=(day:number)=>(day-1)%7;
const weekday=(day:number)=>weekDay(day)<5;
// Travel is a separate phase; trip days reserve the whole day, including overnight.
export function npcWorkDay(id:CloseContactId,day:number):readonly NpcWorkBlock[]{
 if(!Number.isSafeInteger(day)||day<1)return [];
 const w=weekDay(day),cycle=(day-1)%21;
 switch(id){
 case 'kuzya':
  if((day-1)%42>=15&&(day-1)%42<=17)return [shift('drone','trip',0,1440,0)];
  return weekday(day)?[remote('drone',510,1050)]:[];
 case 'yura':{
  if(!weekday(day))return [];
  // A single appointment at a time; planned career transitions, not three jobs.
  const job:NpcJob=day<=42?'sberEngineer':day<=84?'sberManager':'sberSupport';
  return [job==='sberEngineer'?shift(job,'onsite',480,990,40):job==='sberManager'?shift(job,'onsite',540,1080,35):shift(job,'onsite',w%2===0?540:720,w%2===0?1020:1200,35)];
 }
 case 'vityok':
  return cycle===2||cycle===3||cycle===12?[shift('renovation','onsite',600,960,25)]:cycle===8||cycle===18?[shift('kitchenHelper','onsite',720,1200,25)]:[0,1,5,7,10,14,16,19].includes(cycle)?[search(660,750)]:[];
 case 'vanya':
  return w===1||w===4?[remote('resale',660,780)]:[shift('detailing','onsite',540,1080,35),remote('resale',1170,1230)];
 case 'alisa':
  return w===0||w===3?[shift('cafeAdmin','onsite',660,1200,30)]:w===1||w===5?[shift('barista','onsite',420,900,25)]:w===4?[shift('beautyGig','onsite',600,960,25)]:[];
 case 'sonya':{
  if(w===2||w===6)return [];
  const jobs=['kb','bristol','winlab'] as const,job=jobs[Math.floor((day-1)/7)%jobs.length];
  return [shift(job,'onsite',w%2===0?480:780,w%2===0?1020:1320,25)];
 }
 case 'ksyusha':
  return [1,6,9,16].includes(cycle)?[shift('cleaning','onsite',540,780,35)]:[3,4,11,18].includes(cycle)?[shift('petSitting','onsite',900,1080,20)]:[0,8,14,20].includes(cycle)?[search(600,690)]:[];
 case 'alinaMom':return [];
 }
}
export type NpcWorkPhase='commuteOut'|'working'|'break'|'commuteHome'|'trip'|'search';
export function npcWorkAt(id:CloseContactId,at:number):{block:NpcWorkBlock;phase:NpcWorkPhase;until:number}|undefined{
 if(!Number.isFinite(at)||at<0)return;
 const day=Math.floor(at/1440)+1,base=(day-1)*1440,m=at-base;
 for(const block of npcWorkDay(id,day)){
  if(m<block.start-block.travel||m>=block.end+block.travel)continue;
  const phase:NpcWorkPhase=block.mode==='trip'?'trip':m<block.start?'commuteOut':m>=block.end?'commuteHome':block.mode==='search'?'search':block.breakStart!==undefined&&block.breakEnd!==undefined&&m>=block.breakStart&&m<block.breakEnd?'break':'working';
  const until=phase==='commuteOut'?block.start:phase==='commuteHome'?block.end+block.travel:phase==='break'?block.breakEnd!:phase==='working'&&block.breakStart!==undefined&&m<block.breakStart?block.breakStart:block.end;
  return {block,phase,until:base+until};
 }
}
// Half-open intervals; adjacent appointments are allowed, overlapping ones are not.
export function npcWorkOverlaps(id:CloseContactId,start:number,end:number):boolean{
 if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start)return false;
 for(let day=Math.floor(start/1440)+1;day<=Math.floor((end-1e-7)/1440)+1;day++){
  const base=(day-1)*1440;
  if(npcWorkDay(id,day).some(b=>start<base+b.end+b.travel&&end>base+b.start-b.travel))return true;
 }
 return false;
}

// Work is background flavour, never a routine hard lock on social gameplay.
// The existing authoritative guest/outing session must own the NPC once accepted.
// Return a suggestion, not a second reservation or a mutation of household state.
export type NpcSocialWorkOffer={kind:'free'|'interrupt'|'finishSoon'|'away'|'alreadyTogether';readyAt:number};
export function npcSocialWorkOffer(id:CloseContactId,at:number,alreadyTogether=false):NpcSocialWorkOffer{
 if(alreadyTogether)return {kind:'alreadyTogether',readyAt:at};
 const work=npcWorkAt(id,at);
 if(!work)return {kind:'free',readyAt:at};
 if(work.phase==='trip'){
  let readyAt=(Math.floor(at/1440)+1)*1440;
  while(npcWorkAt(id,readyAt)?.phase==='trip')readyAt+=1440;
  return {kind:'away',readyAt};
 }
 if(work.block.mode==='remote'||work.block.mode==='search')return {kind:'interrupt',readyAt:at};
 // Ordinary local jobs can make room for a meeting without forcing a full-shift wait.
 // This is availability to start a social journey, not instantaneous arrival.
 const remaining=work.block.end+work.block.travel-(at%1440);
 return {kind:'finishSoon',readyAt:at+Math.min(15,Math.max(0,remaining))};
}
