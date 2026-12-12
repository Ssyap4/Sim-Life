import type {CharacterId,GameState} from './protocol';
import {npcSocialWorkOffer} from './npcWork135';
import {contactProfile,residentialHomeOccupied,isCloseContactId,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {applyCoffeehouse,coffeehouseSeated} from './coffeehouseService136';
import {COFFEEHOUSE_TABLES} from './coffeehouseLayout136';
import {applyPub,pubSeated} from './pubService129';
import {PUB_TABLES} from './pub129';
import {activeCarRide} from './carRide';
import {applyGuestOuting,addSecondOuting,outingLikes,outingCanInvite,type OutingPlace} from './guestOutings125';
export type SocialPlanPlace='pub'|'coffeehouse'|OutingPlace;
export const SOCIAL_PLAN_PLACES=['pub','coffeehouse','cafe','park','venue'] as const;
export const SOCIAL_PLAN_NAMES:Record<SocialPlanPlace,string>={pub:'Хмель и солод',coffeehouse:'Кофейня «Зёрна и уют»',cafe:'Кафе «Тёплый угол»',park:'Парк',venue:'PLAY ARENA'};
export const isSocialPlanPlace=(v:unknown):v is SocialPlanPlace=>SOCIAL_PLAN_PLACES.some(p=>p===v);
export const planPlace=(p:PubPlan):SocialPlanPlace=>p.place??'pub';
export const socialPlanLimit=(place:SocialPlanPlace)=>place==='pub'||place==='coffeehouse'?4:2;
export function socialPlanTime(place:SocialPlanPlace,startAt:number){const m=startAt%1440;return place==='pub'?m>=720&&m<=1305:place==='coffeehouse'?m>=480&&m<=1190:m>=540&&m<=1169;}
export function socialPlanContact(role:CharacterId,id:unknown,place:SocialPlanPlace):id is CloseContactId{return place==='coffeehouse'?isCloseContactId(id)&&contactProfile(id).circle===role:pubPlanContact(role,id)&&(place==='pub'||outingLikes(id,place));}

export const PUB_PLAN_LIMIT=4;
export const PUB_PLAN_DELAYS=[30,60,120] as const;
export type PubPlan={place?:SocialPlanPlace;host:CharacterId;contacts:CloseContactId[];startAt:number;expiresAt:number};
export type SocialPlanCommand=
 | {type:'social_pub_plan';contacts:CloseContactId[];delay:number;place?:SocialPlanPlace}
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
 return Object.keys(p).every(k=>['host','contacts','startAt','expiresAt','place'].includes(k))
 &&(p.host==='vlad'||p.host==='alina')&&Array.isArray(p.contacts)&&p.contacts.length>=1&&(p.place===undefined||isSocialPlanPlace(p.place))&&p.contacts.length<=socialPlanLimit(planPlace(p))
 &&new Set(p.contacts).size===p.contacts.length&&p.contacts.every(id=>socialPlanContact(p.host,id,planPlace(p)))
 &&integer(p.startAt)&&(planPlace(p)==='pub'?p.startAt%1440>=720&&p.startAt%1440<=1335:socialPlanTime(planPlace(p),p.startAt))&&p.expiresAt===p.startAt+PUB_PLAN_GRACE;
}
export function pubPlanBusy(s:GameState,id:CloseContactId){
 return npcSocialWorkOffer(id,gameMinutes(s.clock)).kind==='away'||residentialHomeOccupied(s,id)||!!(s.guestVisits?.items.some(g=>g.contact===id)||s.guestVisits?.outing?.contact===id||s.guestVisits?.secondOuting?.contact===id||s.pub?.guests?.some(g=>g.contact===id)||s.coffeehouse?.guests.some(g=>g.contact===id));
}
export function advanceSocialPlan(s:GameState,online:readonly CharacterId[]){
 const p=s.pubPlan,at=now(s);if(!p)return;if(at>=p.expiresAt){delete s.pubPlan;return;}if(at<p.startAt||!online.includes(p.host))return;
 if(!socialPlanReady(s,p.host,p)||p.contacts.some(id=>pubPlanBusy(s,id)))return;
 const result=applySocialPlan(s,p.host,{type:'social_pub_start',startAt:p.startAt});
 if(result.ok){Object.assign(s,result.state);delete s.pubPlan;}
}
export function socialPlanReady(s:GameState,role:CharacterId,p:PubPlan){
 if(activeCarRide(s,role)||s.world.places[role]!==planPlace(p)||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift)return false;
 const place=planPlace(p);if(place==='coffeehouse'){const seat=coffeehouseSeated(s,role);return !!seat&&COFFEEHOUSE_TABLES[seat.table].capacity>=p.contacts.length+2;}if(place!=='pub')return outingCanInvite(s,p.contacts[0],place);
 const seat=pubSeated(s,role);return !!seat&&PUB_TABLES[seat.table].capacity===6;
}
export function socialPlanDenial(s:GameState,role:CharacterId,contacts:CloseContactId[],delay:number,place:SocialPlanPlace){
 const at=now(s),startAt=at+delay;
 if(s.pubPlan&&at<s.pubPlan.expiresAt)return 'Сначала завершите или отмените запланированную встречу';
 if(s.characters[role].pose==='work'||s.characters[role].pose==='sleep'||s.activeShifts[role]||s.careers.residents[role].shift)return 'Сначала освободитесь от дел';
 if(!PUB_PLAN_DELAYS.some(d=>d===delay)||!isSocialPlanPlace(place)||!validPubPlan({host:role,contacts,startAt,expiresAt:startAt+PUB_PLAN_GRACE,place}))return 'Проверьте состав компании и время работы заведения';
 if(!socialPlanTime(place,startAt)||Math.floor(startAt/1440)!==Math.floor(at/1440))return 'В это время заведение не принимает встречи';
 if(contacts.some(id=>pubPlanBusy(s,id)))return 'Друг занят, в командировке или уже на встрече';
}
export function applySocialPlan(source:GameState,role:CharacterId,c:Record<string,unknown>){
 const at=now(source),plan=source.pubPlan;
 if(c.type==='social_pub_plan'){
  if(plan&&at<plan.expiresAt)return fail('Сначала завершите или отмените запланированную встречу');
  if(source.characters[role].pose==='work'||source.characters[role].pose==='sleep'||source.activeShifts[role]||source.careers.residents[role].shift)return fail('Сначала освободитесь от дел');
  if(typeof c.delay!=='number'||!PUB_PLAN_DELAYS.some(d=>d===c.delay)||!Array.isArray(c.contacts))return fail('Выберите компанию и время');
  if(c.place!==undefined&&!isSocialPlanPlace(c.place))return fail('Неизвестное место встречи');
  const place=(c.place??'pub') as SocialPlanPlace,startAt=at+c.delay,p={host:role,contacts:c.contacts,startAt,expiresAt:startAt+PUB_PLAN_GRACE,...(place==='pub'?{}:{place})};
  if(!validPubPlan(p)||!socialPlanTime(place,startAt)||Math.floor(startAt/1440)!==Math.floor(at/1440))return fail('Проверьте состав компании и время работы заведения');
  const denial=socialPlanDenial(source,role,p.contacts,c.delay,place);if(denial)return fail(denial);
  const s=structuredClone(source);s.pubPlan=p;s.revision++;return {ok:true as const,state:s};
 }
 if(!plan||plan.host!==role||plan.startAt!==c.startAt)return fail('Встреча уже недоступна');
 if(c.type==='social_pub_cancel'){const s=structuredClone(source);delete s.pubPlan;s.revision++;return {ok:true as const,state:s};}
 if(c.type!=='social_pub_start'||at<plan.startAt||at>=plan.expiresAt)return fail('Время встречи ещё не наступило или уже прошло');
 const place=planPlace(plan);
 if(!socialPlanReady(source,role,plan))return fail(place==='pub'?'Займите большой столик в пабе':'Прибудьте к месту встречи, когда оно доступно');
 if(plan.contacts.some(id=>pubPlanBusy(source,id)))return fail('Друг уже на встрече');
 if(place==='coffeehouse'){let s=source;for(const id of plan.contacts){const r=applyCoffeehouse(s,role,{type:'coffeehouse_invite',contact:id,sequence:s.world.sequence[role]});if(!r.ok)return r;s=r.state;}delete s.pubPlan;s.revision++;return {ok:true as const,state:s};}
 if(place!=='pub'){const r=applyGuestOuting(source,role,{type:'guest_outing_invite',contact:plan.contacts[0],place});if(!r.ok)return r;if(plan.contacts.length===2&&!addSecondOuting(r.state,role,plan.contacts[1]))return fail('Нет свободного места для второго друга');delete r.state.pubPlan;return r;}
 // Atomic: a failed invitation never leaves a partially created company.
 let s=source;
 for(const id of plan.contacts){
  const r=applyPub(s,role,{type:'pub_invite',contact:id,sequence:s.world.sequence[role]});
  if(!r.ok)return r;s=r.state;
 }
 delete s.pubPlan;s.revision++;return {ok:true as const,state:s};
}
