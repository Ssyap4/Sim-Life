import type {GameState,CharacterId} from './protocol';
import {salonCampaignDaily,salonReputation} from './salonMarketing';
import {isSalonCustomer,salonClientRecord,type SalonCustomer,type SalonState} from './salon';
import {allocateGeneratedSalonClient,initialGeneratedSalonDirectory,generatedSalonClient,type GeneratedSalonDirectory,type GeneratedSalonClient} from './salonGenerated';
export const SALON_REQUEST_LIFETIME=5;
export const SALON_REQUEST_SOURCES={walkIn:'Самостоятельное обращение',portfolio:'Портфолио студии',referral:'Рекомендация клиентки',ad:'Рекламная кампания'} as const;
type Source=keyof typeof SALON_REQUEST_SOURCES;
export type SalonRequest={id:GeneratedSalonClient['id'];day:number;source:Source;referrer?:SalonCustomer};
export type SalonInbox={lastDay:number;pending:SalonRequest[];accepted:GeneratedSalonClient['id'][]};
const int=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
export function validSalonInbox(inbox:SalonInbox|undefined,directory:GeneratedSalonDirectory|undefined,state?:SalonState){
 if(inbox===undefined)return true;
 if(!inbox||!directory||!int(inbox.lastDay,1,1e9)||!Array.isArray(inbox.pending)||inbox.pending.length>10||!Array.isArray(inbox.accepted))return false;
 const profiles=new Map(directory.profiles.map(p=>[p.id,p])),seen=new Set<string>();
 for(const r of inbox.pending){
  if(!r||!Object.hasOwn(SALON_REQUEST_SOURCES,r.source)||!int(r.day,1,inbox.lastDay)||r.day<=inbox.lastDay-SALON_REQUEST_LIFETIME||profiles.get(r.id)?.createdDay!==r.day||seen.has(r.id)||(r.referrer!==undefined&&(r.source!=='referral'||!state||!isSalonCustomer(state,r.referrer)||!salonClientRecord(state,r.referrer)))||(r.source==='ad'&&!state?.marketing))return false;
  seen.add(r.id);
 }
 for(const id of inbox.accepted){if(!profiles.has(id)||seen.has(id))return false;seen.add(id);}
 return true;
}
export function salonRequestLimit(s:GameState){return s.salon?.owned?.studioDay!==undefined?10:6;}
export function salonContactLimit(s:GameState){return s.salon?.owned?.studioDay!==undefined?24:12;}
export function salonUnservedContacts(s:GameState){return (s.salon?.inbox?.accepted??[]).filter(id=>!s.salon?.clients?.[id]).length;}
export function salonRequestRate(s:GameState){
 const p=s.salon;if(!p?.owned||p.completed<6)return 0;
 const records=Object.values(p.clients??{}).filter(r=>!!r);
 const good=records.filter(r=>r.last.quality>=85).length;
 const excellent=records.filter(r=>r.last.quality>=90).length;
 return p.owned.studioDay!==undefined&&excellent>=5?3:good>=3?2:1;
}
export function salonRequestList(s:GameState){
 const p=s.salon;
 return (p?.inbox?.pending??[]).filter(r=>s.clock.day-r.day<SALON_REQUEST_LIFETIME).flatMap(r=>{const profile=generatedSalonClient(p?.generated,r.id);return profile?[{...r,profile}]:[];});
}
// Called on the authoritative live clock, once per current game day.
// No offline accumulation, no reservations, no financial effects.
export function advanceSalonInbox(s:GameState){
 const p=s.salon,day=s.clock.day;
 if(!p?.owned||p.inbox&&p.inbox.lastDay>=day)return;
 const rate=salonRequestRate(s);if(!rate)return;
 const inbox=p.inbox??={lastDay:day,pending:[],accepted:[]};
 inbox.lastDay=day;
 inbox.pending=inbox.pending.filter(r=>day-r.day<SALON_REQUEST_LIFETIME);
 let d=p.generated??initialGeneratedSalonDirectory((Math.imul(p.owned.day,0x9e3779b1)^0x72a11a)>>>0);
 const reputation=salonReputation(s),extra=salonCampaignDaily(s);
 for(let i=0;i<rate+extra&&inbox.pending.length<salonRequestLimit(s);i++){
  const result=allocateGeneratedSalonClient(d,day);if(!result)break;
  const referrer=reputation.referrals.length?reputation.referrals[(day+i)%reputation.referrals.length]:undefined;
  const source:Source=i>=rate?'ad':referrer&&(day+i)%3===0?'referral':reputation.portfolio&&(day+i)%2===0?'portfolio':'walkIn';
  d=result.directory;inbox.pending.push({id:result.profile.id,day,source,...(source==='referral'?{referrer}:{})});if(source==='ad'&&p.marketing)p.marketing.leads++;
 }
 // Retain recent signatures for diversity, plus all accepted/pending identities.
 const keep=new Set([...inbox.accepted,...inbox.pending.map(r=>r.id),...d.profiles.slice(-128).map(r=>r.id)]);
 p.generated={...d,profiles:d.profiles.filter(r=>keep.has(r.id))};
}
export function salonRequestDecision(s:GameState,role:CharacterId,id:unknown,accept:boolean){
 const p=s.salon,inbox=p?.inbox;
 if(role!=='alina'||!p?.owned||!inbox)return 'Нужен собственный кабинет Алины';
 const index=inbox.pending.findIndex(r=>r.id===id&&s.clock.day-r.day<SALON_REQUEST_LIFETIME);
 if(index<0)return 'Заявка уже недоступна';
 if(accept&&salonUnservedContacts(s)>=salonContactLimit(s))return 'Список новых контактов заполнен';
 const [r]=inbox.pending.splice(index,1);
 if(accept){inbox.accepted.push(r.id);if(r.source==='ad'&&p.marketing){p.marketing.accepted++;p.marketing.contacts.push(r.id);}}
}
