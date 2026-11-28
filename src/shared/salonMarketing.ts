import type {GameState,CharacterId} from './protocol';
import type {GeneratedSalonClient} from './salonGenerated';
import {salonBookings,salonClientNeed,salonCustomerIds,salonClientRecord,salonTrust,salonReturnAdvice,salonBefore,salonCustomerSpec,type SalonCustomer,type SalonState} from './salon';
import {gameMinutes} from './life';
export const SALON_CAMPAIGNS={
 local:{name:'Объявление в районе',price:1500,days:3,daily:1},
 social:{name:'Продвижение портфолио',price:3200,days:3,daily:2}
} as const;
export type SalonCampaign=keyof typeof SALON_CAMPAIGNS;
export type SalonMarketing={campaign?:{kind:SalonCampaign;day:number};spent:number;leads:number;accepted:number;converted:number;revenue:number;contacts:GeneratedSalonClient['id'][]};
export const initialSalonMarketing=():SalonMarketing=>({spent:0,leads:0,accepted:0,converted:0,revenue:0,contacts:[]});
export const isSalonCampaign=(v:unknown):v is SalonCampaign=>typeof v==='string'&&Object.hasOwn(SALON_CAMPAIGNS,v);
const int=(n:unknown,min:number,max:number)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
export function validSalonMarketing(p:SalonState){
 const m=p.marketing;if(m===undefined)return true;
 return !!m&&!!p.owned&&int(m.spent,0,p.spent)&&int(m.leads,0,1e9)&&int(m.accepted,0,m.leads)&&int(m.converted,0,Math.min(m.accepted,p.completed))&&int(m.revenue,0,p.revenue)&&Array.isArray(m.contacts)&&m.contacts.length===m.accepted&&new Set(m.contacts).size===m.contacts.length&&m.contacts.every(id=>p.inbox?.accepted.includes(id))&&(m.campaign===undefined||!!m.campaign&&isSalonCampaign(m.campaign.kind)&&int(m.campaign.day,p.owned.day,1e9));
}
export function salonCampaignActive(s:GameState){
 const c=s.salon?.marketing?.campaign;
 return c&&s.clock.day<=c.day+SALON_CAMPAIGNS[c.kind].days?c:undefined;
}
export function salonCampaignDaily(s:GameState){
 const c=salonCampaignActive(s);return c&&s.clock.day>c.day?SALON_CAMPAIGNS[c.kind].daily:0;
}
export function salonReputation(s:GameState){
 const p=s.salon,records=salonCustomerIds(p).flatMap(id=>{const r=salonClientRecord(p,id);return r?[{id,r,trust:salonTrust(s,id)}]:[];});
 const quality=records.length?Math.round(records.reduce((a,x)=>a+x.r.last.quality,0)/records.length):0;
 const referrals=records.filter(x=>x.r.last.quality>=85&&x.trust>=75).map(x=>x.id);
 return {quality,clients:records.length,loyal:records.filter(x=>x.trust>=65&&x.r.visits>=2).length,referrals,portfolio:records.filter(x=>x.r.last.quality>=80).length};
}
export function salonCampaignDenial(s:GameState,role:CharacterId,kind:unknown){
 const p=s.salon;if(role!=='alina'||s.world.places[role]!=='salon'||!p?.owned||p.completed<6)return 'Нужен собственный кабинет и шесть выполненных работ';
 if(!isSalonCampaign(kind))return 'Неизвестная кампания';
 if(salonCampaignActive(s))return 'Предыдущая кампания ещё действует';
 if(kind==='social'&&salonReputation(s).portfolio<3)return 'Нужно три качественные работы в портфолио';
 if(s.money<SALON_CAMPAIGNS[kind].price)return 'Не хватает средств';
 if((p.inbox?.pending.filter(r=>s.clock.day-r.day<5).length??0)>=(p.owned.studioDay===undefined?6:10))return 'Сначала разбери новые заявки';
}
export function salonReturnOffers(s:GameState){
 if(!s.salon?.owned)return [];
 const booked=new Set(salonBookings(s).map(b=>b.client)),now=gameMinutes(s.clock);
 return salonCustomerIds(s.salon).flatMap(id=>{
  const r=salonClientRecord(s.salon,id),advice=salonReturnAdvice(s,id),trust=salonTrust(s,id);
  if(!r||!advice||booked.has(id)||salonClientNeed(s,id)||trust<60||now<advice.at)return [];
  return [{id,name:salonCustomerSpec(s.salon,id).name,trust,score:salonBefore(s,id),at:advice.at,note:advice.note}];
 }).sort((a,b)=>b.trust-a.trust||a.at-b.at).slice(0,5);
}
export function creditSalonMarketing(p:SalonState,id:SalonCustomer,pay:number){
 const m=p.marketing;if(m&&m.contacts.some(v=>v===id)&&!p.clients?.[id]){m.converted++;m.revenue+=pay;}
}
