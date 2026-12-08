import type {CharacterId,GameState} from './protocol';
import {contactProfile,isCloseContactId,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {applyPub,pubSeated} from './pubService129';
import {PUB_TABLES} from './pub129';

export const PUB_PLAN_LIMIT=4;
export const PUB_PLAN_DELAYS=[30,60,120] as const;
export type PubPlan={host:CharacterId;contacts:CloseContactId[];startAt:number;expiresAt:number};
export type SocialPlanCommand=
 | {type:'social_pub_plan';contacts:CloseContactId[];delay:number}
 | {type:'social_pub_cancel'|'social_pub_start';startAt:number};
export const PUB_PLAN_GRACE=30;
const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const fail=(reason:string)=>({ok:false as const,reason});
const now=(s:GameState)=>Math.floor(gameMinutes(s.clock));
export function pubPlanContact(role:CharacterId,id:unknown):id is CloseContactId{
 return isCloseContactId(id)&&contactProfile(id).circle===role&&contactProfile(id).kind==='friend';
}
export function validPubPlan(v:unknown):v is PubPlan{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const p=v as PubPlan;
 return Object.keys(p).every(k=>['host','contacts','startAt','expiresAt'].includes(k))
 &&(p.host==='vlad'||p.host==='alina')&&Array.isArray(p.contacts)&&p.contacts.length>=1&&p.contacts.length<=PUB_PLAN_LIMIT
 &&new Set(p.contacts).size===p.contacts.length&&p.contacts.every(id=>pubPlanContact(p.host,id))
 &&integer(p.startAt)&&p.startAt%1440>=720&&p.startAt%1440<=1335&&p.expiresAt===p.startAt+PUB_PLAN_GRACE;
}
export function pubPlanBusy(s:GameState,id:CloseContactId){
 return !!(s.guestVisits?.items.some(g=>g.contact===id)||s.guestVisits?.outing?.contact===id||s.pub?.guests?.some(g=>g.contact===id));
}
export function advanceSocialPlan(s:GameState,online:readonly CharacterId[]){
 const p=s.pubPlan,at=now(s);if(!p||at<p.startAt||at>=p.expiresAt||!online.includes(p.host))return;
 const seat=pubSeated(s,p.host);if(!seat||PUB_TABLES[seat.table].capacity!==6||p.contacts.some(id=>pubPlanBusy(s,id)))return;
 const result=applySocialPlan(s,p.host,{type:'social_pub_start',startAt:p.startAt});
 if(result.ok){Object.assign(s,result.state);delete s.pubPlan;}
}
export function applySocialPlan(source:GameState,role:CharacterId,c:Record<string,unknown>){
 const at=now(source),plan=source.pubPlan;
 if(c.type==='social_pub_plan'){
  if(plan&&at<plan.expiresAt)return fail('Сначала завершите или отмените запланированную встречу');
  if(source.characters[role].pose==='work'||source.characters[role].pose==='sleep'||source.activeShifts[role]||source.careers.residents[role].shift)return fail('Сначала освободитесь от дел');
  if(typeof c.delay!=='number'||!PUB_PLAN_DELAYS.some(d=>d===c.delay)||!Array.isArray(c.contacts))return fail('Выберите компанию и время');
  const startAt=at+c.delay,p={host:role,contacts:c.contacts,startAt,expiresAt:startAt+PUB_PLAN_GRACE};
  if(!validPubPlan(p)||Math.floor(startAt/1440)!==Math.floor(at/1440))return fail('Выберите до четырёх друзей и время работы паба');
  if(p.contacts.some(id=>pubPlanBusy(source,id)))return fail('Кто-то из друзей уже на встрече');
  const s=structuredClone(source);s.pubPlan=p;s.revision++;return {ok:true as const,state:s};
 }
 if(!plan||plan.host!==role||plan.startAt!==c.startAt)return fail('Встреча уже недоступна');
 if(c.type==='social_pub_cancel'){const s=structuredClone(source);delete s.pubPlan;s.revision++;return {ok:true as const,state:s};}
 if(c.type!=='social_pub_start'||at<plan.startAt||at>=plan.expiresAt)return fail('Время встречи ещё не наступило или уже прошло');
 const seated=pubSeated(source,role);
 if(!seated||PUB_TABLES[seated.table].capacity!==6)return fail('Займите большой столик в пабе');
 // Atomic: a failed invitation never leaves a partially created company.
 let s=source;
 for(const id of plan.contacts){
  const r=applyPub(s,role,{type:'pub_invite',contact:id,sequence:s.world.sequence[role]});
  if(!r.ok)return r;s=r.state;
 }
 delete s.pubPlan;s.revision++;return {ok:true as const,state:s};
}
