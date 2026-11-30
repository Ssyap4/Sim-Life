import type {CharacterId,GameState} from './protocol';
import {JOBS} from './jobs';
import {CAREERS} from './careers';
import {gameMinutes,type VitalNeed} from './life';
export const WORK_MEAL_PRICE=320;
export type WorkBreakKind='toilet'|'meal'|'rest';
export const WORK_BREAKS={
 toilet:{label:'Туалет и мытьё рук',icon:'🚽',duration:5},
 meal:{label:'Обеденный перерыв',icon:'🍲',duration:30},
 rest:{label:'Короткий отдых',icon:'🪑',duration:15},
} as const;
export type WorkCare={
 minutes:number; meals:number; lastMealAt?:number; lastRestAt?:number;
 active?:{kind:WorkBreakKind;until:number};
 last?:{kind:WorkBreakKind;at:number;price:number};
};
export type WorkBreakEvent={role:CharacterId;kind:WorkBreakKind;price:number;message:string};
export function workContext(state:GameState,role:CharacterId){
 const gig=state.activeShifts[role],career=state.careers.residents[role].shift;
 if(gig){const job=JOBS[gig.job];return {shift:gig,away:!gig.homeDevice||state.world.places[role]!=='home',label:job.name,kind:'gig' as const,minutes:gig.endsAt-gig.startedAt,energy:job.energyCost,hunger:job.hungerCost,hygiene:job.hygieneCost,busy:false};}
 if(career){const spec=CAREERS[career.career];return {shift:career,away:career.mode==='office',label:spec.employer,kind:'career' as const,minutes:spec.hours*60,energy:12,hunger:0,hygiene:0,busy:!!career.task};}
}
export function workBreakStatus(state:GameState,role:CharacterId):string|undefined{
 const work=workContext(state,role);if(!work?.away)return;
 const now=gameMinutes(state.clock),care=work.shift.workCare;
 if(care?.active&&care.active.until>now)return WORK_BREAKS[care.active.kind].icon+' '+WORK_BREAKS[care.active.kind].label+' · ещё '+(care.active.until-now)+' мин';
 if(care?.last)return 'Последний перерыв: '+WORK_BREAKS[care.last.kind].label+(care.last.price?' · '+care.last.price+' ₽':'');
 return 'Перерывы по потребностям входят в смену · обед '+WORK_MEAL_PRICE+' ₽ при необходимости';
}
export function validWorkCare(raw:unknown,startedAt:number,endsAt:number):boolean{
 if(raw===undefined)return true;
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return false;
 const c=raw as WorkCare;
 const int=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
 const kind=(k:unknown):k is WorkBreakKind=>typeof k==='string'&&Object.hasOwn(WORK_BREAKS,k);
 if(!int(c.minutes,0,endsAt-startedAt)||!int(c.meals,0,2))return false;
 for(const t of [c.lastMealAt,c.lastRestAt])if(t!==undefined&&!int(t,startedAt,endsAt))return false;
 if(c.active!==undefined&&(!c.active||!kind(c.active.kind)||!int(c.active.until,startedAt,endsAt)))return false;
 if(c.last!==undefined&&(!c.last||!kind(c.last.kind)||!int(c.last.at,startedAt,endsAt)||c.last.price!==(c.last.kind==='meal'?WORK_MEAL_PRICE:0)))return false;
 return true;
}

export function workNeedHint(state:GameState,role:CharacterId,need:VitalNeed):string{
 const work=workContext(state,role);if(!work?.away)return 'После завершения работы можно заняться собой.';
 const care=work.shift.workCare,now=gameMinutes(state.clock),left=Math.max(0,work.shift.endsAt-now);
 if(care?.active)return 'Сейчас '+WORK_BREAKS[care.active.kind].label.toLowerCase()+' · ещё '+Math.max(0,care.active.until-now)+' мин.';
 switch(need){
  case 'bladder':return left<5?'После смены нужно сходить в туалет.':'На ближайшем перерыве можно сходить в туалет и вымыть руки.';
  case 'hunger':return state.money<WORK_MEAL_PRICE?'На обед не хватает свободных денег. Поесть можно после смены.':(care?.meals??0)>=(work.shift.endsAt-work.shift.startedAt>=600?2:1)||left<30?'На смене больше нет обеденных перерывов. Поесть можно после работы.':'При необходимости обед на работе · '+WORK_MEAL_PRICE+' ₽.';
  case 'energy':return 'Короткий отдых помогает восстановиться. Полноценный сон — после работы.';
  case 'hygiene':return 'На перерыве можно умыться, полноценный душ — дома.';
  case 'comfort':return 'Хочется немного посидеть и отдохнуть.';
  case 'social':return 'Можно немного пообщаться на перерыве; после смены хочется увидеть близких.';
  case 'fun':return 'На перерыве можно переключиться, а любимые развлечения оставить на потом.';
 }
}
