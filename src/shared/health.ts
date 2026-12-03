import type {CharacterId,GameState} from './protocol';
import type {PetId} from './pets';
import type {FoodQuality} from './foodQuality';
import {weatherAt} from './weather';

// Simulation tuning only: these are fictional game conditions, not medical advice.
export const CONDITIONS = {
 cold:{name:'Простуда',minutes:2880,energy:1.0,hunger:0,comfort:0.4,mood:0.6},
 flu:{name:'Грипп',minutes:4320,energy:1.5,hunger:0,comfort:0.7,mood:1.0},
 poisoning:{name:'Отравление',minutes:1440,energy:0.5,hunger:1.6,comfort:1.3,mood:0.7},
 gastritis:{name:'Гастрит',minutes:2880,energy:0,hunger:1.2,comfort:0.6,mood:0.4},
 insomnia:{name:'Бессонница',minutes:2880,energy:0.6,hunger:0,comfort:0.3,mood:0.5},
 exhaustion:{name:'Переутомление',minutes:1440,energy:1.2,hunger:0,comfort:0.5,mood:0.6},
} as const;
export type ConditionId=keyof typeof CONDITIONS;
export type HumanRisk='cold'|'hunger'|'sleep'|'work';
type Illness<K extends string>={id:K;remaining:number;diagnosed:boolean;tested?:boolean;treated?:boolean;medicine?:boolean;medicated?:boolean;followup?:boolean};
export type HealthEvent={at:number;action:ClinicAction|VetAction|'medicineTaken'|'recovered';price:number;condition?:ConditionId|PetConditionId};
const HISTORY_LIMIT=20;
type HumanHealth={history?:HealthEvent[];risk:Record<HumanRisk,number>;illness?:Illness<ConditionId>;cooldown:number;booking?:number;careAt?:number;checkupAt?:number};
export const PET_CONDITIONS={
 digestive:{name:'Расстройство пищеварения',minutes:2880},
 stress:{name:'Сильный стресс',minutes:2880}
} as const;
export type PetConditionId=keyof typeof PET_CONDITIONS;
type PetHealth={history?:HealthEvent[];vaccinationAt?:number;hunger:number;attention:number;illness?:Illness<PetConditionId>;cooldown:number;booking?:number;checkupAt?:number};
export type HealthState={people:Record<CharacterId,HumanHealth>;pets:Record<PetId,PetHealth>};
const newHuman=():HumanHealth=>({risk:{cold:0,hunger:0,sleep:0,work:0},cooldown:0});
const newPet=():PetHealth=>({hunger:0,attention:0,cooldown:0});
export const initialHealth=():HealthState=>({people:{vlad:newHuman(),alina:newHuman()},pets:{verdell:newPet(),simba:newPet()}});
export const humanHealth=(s:GameState,r:CharacterId)=>s.health?.people[r]??newHuman();
export const petHealth=(s:GameState,p:PetId)=>s.health?.pets[p]??newPet();
const mutable=(s:GameState)=>s.health??=initialHealth();
function recordHealth(s:GameState,h:HumanHealth|PetHealth,action:HealthEvent['action'],price=0){const condition=h.illness&&(h.illness.diagnosed||action==='recovered')?h.illness.id:undefined;(h.history??=[]).unshift({at:healthNow(s),action,price,...(condition?{condition}:{})});h.history=h.history.slice(0,HISTORY_LIMIT);}
export function healthEventName(e:HealthEvent){return e.action==='medicineTaken'?'Лекарство принято':e.action==='recovered'?'Восстановление завершено':isClinicAction(e.action)?CLINIC_SERVICES[e.action].name:VET_SERVICES[e.action].name;}
const limit=(n:number)=>Math.max(0,Math.min(100,Math.round(n*100)/100));
const exposure=(old:number,active:boolean,minutes:number,threshold:number)=>active?Math.min(threshold,old+minutes):Math.max(0,old-minutes*2);
const startHuman=(h:HumanHealth,id:ConditionId)=>{if(!h.illness&&!h.cooldown){h.illness={id,remaining:CONDITIONS[id].minutes,diagnosed:false};h.risk=newHuman().risk;return true;}return false;};
export function validHealth(value:unknown):value is HealthState {
 if(!value||typeof value!=='object')return false;
 const s=value as HealthState;
 const num=(n:unknown,max=10080)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
 const illness=(v:unknown,ids:object)=>{if(v===undefined)return true;if(!v||typeof v!=='object')return false;const x=v as Illness<string>;return typeof x.id==='string'&&Object.hasOwn(ids,x.id)&&num(x.remaining)&&x.remaining>0&&typeof x.diagnosed==='boolean'&&(['tested','treated','medicine','medicated','followup'] as const).every(k=>x[k]===undefined||typeof x[k]==='boolean');};
 const history=(v:unknown,ids:object,actions:object)=>v===undefined||Array.isArray(v)&&v.length<=HISTORY_LIMIT&&v.every(e=>!!e&&typeof e==='object'&&num(e.at,Number.MAX_SAFE_INTEGER)&&num(e.price,100000)&&typeof e.action==='string'&&(Object.hasOwn(actions,e.action)||['medicineTaken','recovered'].includes(e.action))&&(e.condition===undefined||typeof e.condition==='string'&&Object.hasOwn(ids,e.condition)));
 return !!s.people&&!!s.pets&&(['vlad','alina'] as const).every(r=>{const h=s.people[r];return !!h&&!!h.risk&&(['cold','hunger','sleep','work'] as const).every(k=>num(h.risk[k]))&&num(h.cooldown)&&(h.booking===undefined||num(h.booking,Number.MAX_SAFE_INTEGER))&&(h.careAt===undefined||num(h.careAt,Number.MAX_SAFE_INTEGER))&&(h.checkupAt===undefined||num(h.checkupAt,Number.MAX_SAFE_INTEGER))&&illness(h.illness,CONDITIONS)&&history(h.history,CONDITIONS,CLINIC_SERVICES);})&&
 (['verdell','simba'] as const).every(p=>{const h=s.pets[p];return !!h&&num(h.hunger)&&num(h.attention)&&num(h.cooldown)&&(h.booking===undefined||num(h.booking,Number.MAX_SAFE_INTEGER))&&(h.checkupAt===undefined||num(h.checkupAt,Number.MAX_SAFE_INTEGER))&&illness(h.illness,PET_CONDITIONS)&&history(h.history,PET_CONDITIONS,VET_SERVICES)&&(h.vaccinationAt===undefined||num(h.vaccinationAt,Number.MAX_SAFE_INTEGER));});
}
/** Mutates only the new clock state, never the source or offline residents. */
export function advanceHumanHealth(s:GameState,before:GameState,r:CharacterId,minutes:number){
 const h=mutable(s).people[r],c=s.characters[r],old=before.characters[r];
 if(h.illness){
  const d=CONDITIONS[h.illness.id],elapsed=Math.min(minutes,h.illness.remaining),hours=elapsed/60;
  for(const key of ['energy','hunger','comfort','mood'] as const)c[key]=limit(c[key]-d[key]*hours);
  h.illness.remaining-=elapsed;
  if(!h.illness.remaining){recordHealth(s,h,'recovered');delete h.illness;h.cooldown=1440;}
  return;
 }
 if(h.cooldown){h.cooldown=Math.max(0,h.cooldown-minutes);return;}
 const outdoors=before.world.places[r]==='park'||before.world.places[r]==='district';
 const w=outdoors?weatherAt(before.clock):undefined;
 h.risk.cold=exposure(h.risk.cold,!!w&&(w.temp<=0||w.kind==='rain'&&w.temp<=8)&&old.comfort<35,minutes,180);
 h.risk.hunger=exposure(h.risk.hunger,old.hunger<12,minutes,720);
 h.risk.sleep=exposure(h.risk.sleep,old.energy<12&&old.pose!=='sleep',minutes,1080);
 h.risk.work=exposure(h.risk.work,old.energy<20&&!!(before.activeShifts[r]||before.careers.residents[r].shift),minutes,360);
 if(h.risk.cold>=180)startHuman(h,old.energy<20&&old.hygiene<25?'flu':'cold');
 else if(h.risk.hunger>=720)startHuman(h,'gastritis');
 else if(h.risk.work>=360)startHuman(h,'exhaustion');
 else if(h.risk.sleep>=1080)startHuman(h,'insomnia');
}
export function foodIllness(s:GameState,r:CharacterId,quality:FoodQuality|undefined,random:()=>number=Math.random){
 const chance=quality==='bad'?.08:quality==='average'?.02:0;
 if(chance&&random()<chance)return startHuman(mutable(s).people[r],'poisoning');
 return false;
}
/** A single missed meal or play session never causes a pet illness. */
export function advancePetHealth(s:GameState,minutes:number){
 for(const p of ['verdell','simba'] as const){
  const h=mutable(s).pets[p],pet=s.pets[p];
  if(h.illness){
   const elapsed=Math.min(minutes,h.illness.remaining);
   if(h.illness.id==='digestive')pet.satiety=limit(pet.satiety-elapsed/60*.65);
   else pet.happiness=limit(pet.happiness-elapsed/60*.6);
   h.illness.remaining-=elapsed;
   if(!h.illness.remaining){recordHealth(s,h,'recovered');delete h.illness;h.cooldown=1440;}
   continue;
  }
  if(h.cooldown){h.cooldown=Math.max(0,h.cooldown-minutes);continue;}
  h.hunger=exposure(h.hunger,pet.satiety<15,minutes,1440);
  h.attention=exposure(h.attention,pet.happiness<15&&pet.bond<25,minutes,2880);
  const id=h.hunger>=1440?'digestive':h.attention>=2880?'stress':undefined;
  if(id){h.illness={id,remaining:PET_CONDITIONS[id].minutes,diagnosed:false};h.hunger=0;h.attention=0;}
 }
}

export const HEALTH_CHECKUP_INTERVAL=7*1440;
const healthNow=(s:GameState)=>(s.clock.day-1)*1440+s.clock.minute;
export const checkupReady=(s:GameState,at:number|undefined)=>at===undefined||healthNow(s)-at>=HEALTH_CHECKUP_INTERVAL;
export const CLINIC_SERVICES={
 clinicCheckup:{name:'Профилактический осмотр',price:900,station:'clinic-doctor',seconds:20},
 clinicExam:{name:'Приём терапевта',price:1500,station:'clinic-doctor',seconds:24},
 clinicDiagnosis:{name:'Диагностика по назначению',price:2500,station:'clinic-diagnostics',seconds:28},
 clinicProcedure:{name:'Расширенное обследование и помощь',price:4500,station:'clinic-procedure',seconds:35},
 clinicFollowup:{name:'Повторный приём',price:800,station:'clinic-doctor',seconds:18},
 clinicMedicine:{name:'Купить назначенное лекарство',price:0,station:'clinic-pharmacy',seconds:8},
} as const;
export type ClinicAction=keyof typeof CLINIC_SERVICES;
export type HealthCommand={type:'health_book';at:number}|{type:'clinic_trip'}|{type:'health_cancel'}|{type:'health_medicine'}|{type:'health_care';care:'tea'|'support'}|{type:'vet_book';pet:PetId;at:number}|{type:'vet_cancel'|'vet_medicine';pet:PetId};
export const isClinicAction=(a:unknown):a is ClinicAction=>typeof a==='string'&&Object.hasOwn(CLINIC_SERVICES,a);
export const healthBookingSlots=(now:number)=>Array.from({length:48},(_,i)=>Math.floor(now/60)*60+60+i*60).filter(t=>t%1440>=8*60&&t%1440<=20*60);
export const MEDICINE_PRICE:Record<ConditionId,number>={cold:450,flu:1800,poisoning:650,gastritis:950,insomnia:750,exhaustion:250};
export function healthStatus(s:GameState,r:CharacterId){
 const x=humanHealth(s,r).illness;
 return x?(x.diagnosed?CONDITIONS[x.id].name:'Недомогание · требуется осмотр'):'Здоров';
}
// Descriptions describe game mechanics only, not medical guidance.
const HUMAN_SYMPTOMS:Record<ConditionId,string>={
 cold:'Вялость, дискомфорт и снижение настроения.',
 flu:'Выраженная слабость, снижение энергии и комфорта.',
 poisoning:'Быстрее падает сытость, ощущается дискомфорт.',
 gastritis:'Повышенный расход сытости и снижение комфорта.',
 insomnia:'Сон восстанавливает энергию медленнее.',
 exhaustion:'Ускоренная усталость и снижение настроения.'
};
const PET_SYMPTOMS:Record<PetConditionId,string>={
 digestive:'Сытость снижается быстрее обычного.',
 stress:'Настроение снижается быстрее обычного.'
};
export function humanHealthNote(s:GameState,r:CharacterId){
 const h=humanHealth(s,r),x=h.illness;
 if(!x)return 'Самочувствие в норме. Осмотр необязателен.';
 const note=HUMAN_SYMPTOMS[x.id];
 if(!x.diagnosed)return note+' Можно дождаться естественного восстановления или обратиться к терапевту.';
 if(x.medicine&&!x.medicated)return note+' Назначенное лекарство уже куплено; доступно в телефоне.';
 if(x.medicated||x.treated)return note+' Восстановление уже ускорено. Повторный приём необязателен.';
 if(x.id==='exhaustion'||x.id==='insomnia')return note+' Можно восстановиться самостоятельно; дополнительные услуги по желанию.';
 return note+' В аптеке доступно назначенное игровое лекарство. Дополнительная диагностика и процедуры необязательны.';
}
export function petHealthNote(s:GameState,p:PetId){
 const x=petHealth(s,p).illness;
 if(!x)return 'Самочувствие в норме. Профилактика по желанию.';
 const note=PET_SYMPTOMS[x.id];
 if(!x.diagnosed)return note+' Можно обратиться к ветеринару или дождаться восстановления.';
 if(x.medicine&&!x.medicated)return note+' Купленное лекарство можно дать дома.';
 if(x.medicated||x.treated)return note+' Восстановление уже ускорено.';
 return note+' Лечение или покупка назначенного лекарства доступны по желанию.';
}

export function medicinePrice(s:GameState,r:CharacterId){const x=humanHealth(s,r).illness;return x?MEDICINE_PRICE[x.id]:0;}
export function clinicAvailable(s:GameState,r:CharacterId,a:ClinicAction):boolean{
 const h=humanHealth(s,r),x=h.illness;if(a==='clinicCheckup')return !x&&checkupReady(s,h.checkupAt);if(!x)return false;
 return a==='clinicExam'?!x.diagnosed:a==='clinicDiagnosis'?x.diagnosed&&!x.tested:a==='clinicProcedure'?x.diagnosed&&!x.treated:a==='clinicFollowup'?x.diagnosed&&(!!x.medicated||!!x.treated)&&!x.followup:x.diagnosed&&!x.medicine&&!x.medicated;
}
export function clinicDenial(s:GameState,r:CharacterId,a:ClinicAction):string|undefined{
 if(clinicAvailable(s,r,a))return;
 const h=humanHealth(s,r),x=h.illness;
 if(a==='clinicCheckup')return x?'При недомогании нужен приём терапевта.':'Осмотр уже пройден. Повтор через 7 игровых дней.';
 if(!x)return 'Сейчас нет недомогания.';
 if(a==='clinicExam')return 'Диагноз уже установлен.';
 if(!x.diagnosed)return 'Сначала посетите терапевта.';
 if(a==='clinicFollowup')return x.followup?'Повторный приём уже пройден.':'Доступно после лечения или приёма лекарства.';
 if(a==='clinicMedicine')return x.medicated?'Лекарство уже принято.':'Лекарство уже куплено.';
 return 'Процедура уже выполнена.';
}
export function completeClinicService(s:GameState,r:CharacterId,a:ClinicAction){
 const h=mutable(s).people[r];
 if(a==='clinicCheckup'){recordHealth(s,h,a,CLINIC_SERVICES[a].price);h.checkupAt=healthNow(s);delete h.booking;for(const k of Object.keys(h.risk) as HumanRisk[])h.risk[k]=Math.floor(h.risk[k]/2);return;}
 const x=h.illness!;
 if(a==='clinicExam'){x.diagnosed=true;delete h.booking;}
 else if(a==='clinicDiagnosis'){x.tested=true;x.remaining=Math.max(1,x.remaining-180);}
 else if(a==='clinicProcedure'){x.treated=true;x.remaining=Math.max(1,Math.ceil(x.remaining*.65));}
 else if(a==='clinicFollowup'){x.followup=true;x.remaining=Math.max(1,x.remaining-120);}
 else x.medicine=true;
 recordHealth(s,h,a,a==='clinicMedicine'?medicinePrice(s,r):CLINIC_SERVICES[a].price);
}
export function takeGameMedicine(s:GameState,r:CharacterId){
 const x=mutable(s).people[r].illness;
 if(!x?.medicine||x.medicated)return false;
 x.medicine=false;x.medicated=true;x.remaining=Math.max(1,Math.ceil(x.remaining*.5));recordHealth(s,mutable(s).people[r],'medicineTaken');return true;
}
export function setHealthBooking(s:GameState,r:CharacterId,at?:number){const h=mutable(s).people[r];if(at===undefined)delete h.booking;else h.booking=at;}
export const VET_SERVICES={
 vetVaccination:{name:'Плановая профилактическая вакцинация',station:'service',price:1400,seconds:22},
 vetCheckup:{name:'Профилактический осмотр питомца',station:'service',price:850,seconds:20},
 vetExam:{name:'Осмотр ветеринара',station:'service',price:1200,seconds:24},
 vetTreatment:{name:'Лечение и процедуры',station:'service',price:2300,seconds:30},
 vetMedicine:{name:'Купить назначенное лекарство',station:'records',price:650,seconds:8},
} as const;
export type VetAction=keyof typeof VET_SERVICES;
export const isVetAction=(v:unknown):v is VetAction=>typeof v==='string'&&Object.hasOwn(VET_SERVICES,v);
export const isHealthPet=(p:unknown):p is PetId=>p==='verdell'||p==='simba';
export function vetAvailable(s:GameState,p:PetId,a:VetAction){
 const h=petHealth(s,p),x=h.illness;
 if(a==='vetVaccination')return !x&&h.checkupAt!==undefined&&healthNow(s)-h.checkupAt<7*1440&&(h.vaccinationAt===undefined||healthNow(s)-h.vaccinationAt>=30*1440);
 if(a==='vetCheckup')return !x&&checkupReady(s,h.checkupAt);
 return !!x&&(a==='vetExam'?!x.diagnosed:a==='vetTreatment'?x.diagnosed&&!x.treated:x.diagnosed&&!x.medicine&&!x.medicated);
}
export function vetDenial(s:GameState,p:PetId,a:VetAction):string|undefined{
 if(vetAvailable(s,p,a))return;
 const h=petHealth(s,p),x=h.illness;
 if(a==='vetCheckup')return x?'При недомогании нужен осмотр ветеринара.':'Осмотр уже пройден. Повтор через 7 игровых дней.';
 if(a==='vetVaccination')return x?'Доступно здоровому питомцу.':h.vaccinationAt!==undefined&&healthNow(s)-h.vaccinationAt<30*1440?'Запись уже есть. Повтор через 30 игровых дней.':'Сначала пройдите профилактический осмотр.';
 if(!x)return 'Сейчас нет недомогания.';
 if(a==='vetExam')return 'Диагноз уже установлен.';
 if(!x.diagnosed)return 'Сначала пройдите осмотр ветеринара.';
 if(a==='vetMedicine')return x.medicated?'Лекарство уже дано.':'Лекарство уже куплено.';
 return 'Лечение уже проведено.';
}
export function completeVetService(s:GameState,p:PetId,a:VetAction){
 const h=mutable(s).pets[p];
 if(a==='vetVaccination'){h.vaccinationAt=healthNow(s);recordHealth(s,h,a,VET_SERVICES[a].price);return;}
 if(a==='vetCheckup'){recordHealth(s,h,a,VET_SERVICES[a].price);h.checkupAt=healthNow(s);delete h.booking;h.hunger=Math.floor(h.hunger/2);h.attention=Math.floor(h.attention/2);return;}
 const x=h.illness!;
 if(a==='vetExam'){x.diagnosed=true;delete h.booking;}
 else if(a==='vetTreatment'){x.treated=true;x.remaining=Math.min(x.remaining,Math.max(1,Math.ceil(x.remaining*.6)));}
 else x.medicine=true;
 recordHealth(s,h,a,VET_SERVICES[a].price);
}
export function takeVetMedicine(s:GameState,p:PetId){
 const x=mutable(s).pets[p].illness;
 if(!x?.medicine||x.medicated)return false;
 x.medicine=false;x.medicated=true;x.remaining=Math.max(1,Math.ceil(x.remaining*.5));recordHealth(s,mutable(s).pets[p],'medicineTaken');return true;
}
export function setVetBooking(s:GameState,p:PetId,at?:number){const h=mutable(s).pets[p];if(at===undefined)delete h.booking;else h.booking=at;}
export const sleepHealthMultiplier=(s:GameState,r:CharacterId)=>humanHealth(s,r).illness?.id==='insomnia'?.75:1;
// Fictional infection chance only on completed close contact; no passive random illness.
export function healthContact(s:GameState,random:()=>number=Math.random){
 for(const r of ['vlad','alina'] as const){
  const other=r==='vlad'?'alina':'vlad',x=humanHealth(s,r).illness;
  if((x?.id==='cold'||x?.id==='flu')&&!humanHealth(s,other).illness&&!humanHealth(s,other).cooldown){
   if(random()<(x.id==='flu'?.12:.06))return startHuman(mutable(s).people[other],x.id);
  }
 }
 return false;
}
export function familyCare(s:GameState,from:CharacterId,care:'tea'|'support'){
 const to=from==='vlad'?'alina':'vlad',h=mutable(s).people[to],x=h.illness;
 const now=(s.clock.day-1)*1440+s.clock.minute;
 if(!x||h.careAt!==undefined&&now-h.careAt<240||care==='tea'&&s.pantry.tea<1)return false;
 if(care==='tea')s.pantry.tea--;
 h.careAt=now;x.remaining=Math.max(1,x.remaining-(care==='tea'?90:45));
 const c=s.characters[to];c.comfort=limit(c.comfort+8);c.mood=limit(c.mood+8);c.social=limit(c.social+5);
 return true;
}