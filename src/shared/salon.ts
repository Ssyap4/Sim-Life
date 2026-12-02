import type {CharacterId,GameState} from './protocol';
import {validGeneratedSalonDirectory,generatedSalonClient,GENERATED_GOALS,type GeneratedSalonDirectory,type GeneratedSalonClient} from './salonGenerated';
import {skillRank} from './education';
import {generatedSalonReturn,generatedSalonReturnDays} from './salonReturns';
import {validSalonInbox,type SalonInbox} from './salonInbox';
import {validSalonExpenses,type SalonExpenses} from './salonFinance';
import {validSalonTeam,salonStaffOnDuty,type SalonTeam,type SalonStaffRole} from './salonStaff';
import {validSalonMarketing,type SalonMarketing,type SalonCampaign} from './salonMarketing';
import {gameMinutes} from './life';
import {hairCase} from './hairConsultation';
import {salonChoice,isSalonChoice,isSalonReturnCase,type SalonReturnCase} from './salonCases';
export const SALON_RENT=900;
export const SALON_ROOM_PRICE=36000;
export const SALON_ROOM_REQUIREMENTS={visits:6,loyalClients:3,trust:65,practical:4,organization:2} as const;
export const SALON_PACK=750;
export const SALON_STUDIO_PRICE=48000;
export const SALON_STUDIO_REQUIREMENTS={visits:12,loyalClients:4,trust:75,practical:5,organization:3,equipment:2} as const;
export const SALON_EQUIPMENT={
 ergonomic:{name:'Эргономичный комплект кресла',price:9500,description:'Расход энергии за визит 4 вместо 7.'},
 diagnostic:{name:'Диагностический свет',price:7400,description:'До +4 к качеству и +3 к результату ухода.'},
 storage:{name:'Профессиональный шкаф и поставки',price:6800,description:'На 3 набора больше каждого материала; скидка 10% на закупки.'},
} as const;
export type SalonEquipment=keyof typeof SALON_EQUIPMENT;
export const isSalonEquipment=(x:unknown):x is SalonEquipment=>typeof x==='string'&&Object.hasOwn(SALON_EQUIPMENT,x);
export const SALON_MATERIALS={
 basic:{name:'Базовый уход',price:SALON_PACK,cap:12},
 moisture:{name:'Увлажняющий уход',price:1050,cap:6},
 color:{name:'Уход за цветом',price:1350,cap:6},
 repair:{name:'Реконструкция',price:1650,cap:6},
} as const;
export type SalonMaterial=keyof typeof SALON_MATERIALS;
export const isSalonMaterial=(x:unknown):x is SalonMaterial=>typeof x==='string'&&Object.hasOwn(SALON_MATERIALS,x);
export const SALON_CLIENTS={
 'care-first':{name:'Екатерина',goal:'Объём и аккуратность',service:'salonLight',budget:3200,color:0x9b7856,length:.37,before:43},
 'care-budget':{name:'Дарья',goal:'Простой доступный уход',service:'salonLight',budget:2800,color:0x51352d,length:.49,before:47},
 'care-curly':{name:'Виктория',goal:'Сохранить естественные волны',service:'salonWave',budget:4400,color:0x45342a,length:.54,before:38},
 'care-color':{name:'Ольга',goal:'Ухоженный вид окрашенной длины',service:'salonCare',budget:5200,color:0xc9a26a,length:.62,before:35},
 'care-repeat':{name:'Елена',goal:'Мягкость и простой поддерживающий уход',service:'salonMoisture',budget:4200,color:0xbba16d,length:.29,before:49},
 'care-return':{name:'Анна',goal:'Постепенное улучшение внешнего вида густых волос',service:'salonRepair',budget:6800,color:0x694431,length:.67,before:32},
 'care-bridal':{name:'София',goal:'Естественный аккуратный образ к событию',service:'salonMoisture',budget:5400,color:0x4d3025,length:.63,before:62},
 'studio-nina':{name:'Нина',goal:'Увлажнение светлых волос без потери объёма',service:'salonMoisture',budget:4100,color:0xbb9a6b,length:.46,before:40},
 'studio-liza':{name:'Елизавета',goal:'Поддержать естественную форму длинных волос',service:'salonWave',budget:4600,color:0x49332b,length:.60,before:39},
 'studio-irina':{name:'Ирина',goal:'Ухоженный вид после частых окрашиваний',service:'salonColor',budget:5500,color:0x9b624c,length:.51,before:37},
 'ref-friend':{name:'Юлия',goal:'Сохранить медный оттенок и блеск',service:'salonColor',budget:5100,color:0xb65e39,length:.38,before:45},
} as const;
export type SalonClient=keyof typeof SALON_CLIENTS;
export type SalonCustomer=SalonClient|GeneratedSalonClient['id'];
export const SALON_LEADS={
 'studio-nina':{source:'care-first',label:'Рекомендация Екатерины',price:0},
 'studio-liza':{source:'care-curly',label:'Рекомендация Виктории',price:0},
 'studio-irina':{source:null,label:'Объявление с портфолио студии',price:1200},
} as const;
export type SalonLead=keyof typeof SALON_LEADS;
export const isSalonLead=(x:unknown):x is SalonLead=>typeof x==='string'&&Object.hasOwn(SALON_LEADS,x);
export const SALON_SERVICES={
 salonLight:{name:'Лёгкий косметический уход',price:2700,units:1,level:1,seconds:27},
 salonWave:{name:'Уход с сохранением текстуры',price:3900,units:2,level:2,seconds:42},
 salonCare:{name:'Комплексный косметический уход',price:4600,units:3,level:3,seconds:57},
 salonMoisture:{name:'Увлажняющая программа',price:3500,units:2,level:2,seconds:36},
 salonColor:{name:'Косметический уход за окрашенными волосами',price:4900,units:2,level:3,seconds:46},
 salonRepair:{name:'Холодная реконструкция · косметическая программа',price:6200,units:3,level:4,seconds:57},
 salonSignatureWave:{name:'Авторская программа · форма и объём',price:4400,units:3,level:5,seconds:62},
 salonSignatureMoisture:{name:'Авторская программа · мягкость и лёгкость',price:4100,units:3,level:5,seconds:56},
 salonSignatureColor:{name:'Авторская программа · блеск и сохранение цвета',price:5100,units:2,level:5,seconds:66},
 salonSignatureRepair:{name:'Авторская программа · индивидуальная реконструкция',price:6800,units:3,level:5,seconds:77},
} as const;
export type SalonAction=keyof typeof SALON_SERVICES;
export const SALON_SIGNATURE_BASE={salonSignatureWave:'salonWave',salonSignatureMoisture:'salonMoisture',salonSignatureColor:'salonColor',salonSignatureRepair:'salonRepair'} as const;
export const isSalonSignature=(a:SalonAction):a is keyof typeof SALON_SIGNATURE_BASE=>Object.hasOwn(SALON_SIGNATURE_BASE,a);
export type SalonProgram={id:string;name:string;service:keyof typeof SALON_SIGNATURE_BASE;price:number;intensive:boolean;archived:boolean;visits:number;revenue:number};
export const SALON_PROGRAM_LIMIT=128;
export const SALON_PROGRAM_ACTIVE=12;
export const salonProgram=(p:SalonState|undefined,id:unknown)=>typeof id==='string'?p?.programs?.find(v=>v.id===id):undefined;
export function salonProgramPriceRange(a:keyof typeof SALON_SIGNATURE_BASE){const price=SALON_SERVICES[a].price;return {min:price,max:Math.floor(price*1.3/100)*100};}
export function salonProgramName(value:unknown){return normalizeSalonStudioName(value);}
export function salonProgramSpec(p:SalonState|undefined,b:{service:SalonAction;program?:string}){
 const base=SALON_SERVICES[b.service],custom=salonProgram(p,b.program);
 return custom&&custom.service===b.service?{...base,name:custom.name,price:custom.price,units:base.units+(custom.intensive?1:0)}:base;
}
export function salonProgramCreateDenial(s:GameState,name:unknown,service:unknown,price:unknown,intensive:unknown){
 const p=s.salon;if(!salonExpanded(p))return 'Нужна расширенная студия';
 if(!isSalonAction(service)||!isSalonSignature(service)||typeof intensive!=='boolean')return 'Выбери основу программы';
 const qualification=salonQualification(s,service);if(qualification)return qualification;
 if(intensive&&skillRank(s.education.characters.alina.xp.attention).level<5)return 'Для расширенного ухода нужна внимательность 5 ур.';
 const n=salonProgramName(name);if(!n)return 'Название: 2–32 символа';
 const list=p?.programs??[];
 if(list.some(v=>v.name.toLocaleLowerCase('ru')===n.toLocaleLowerCase('ru')))return 'Программа с таким названием уже есть';
 if(list.length>=SALON_PROGRAM_LIMIT||list.filter(v=>!v.archived).length>=SALON_PROGRAM_ACTIVE)return 'Лимит программ: убери неактуальную в архив';
 const range=salonProgramPriceRange(service);
 if(typeof price!=='number'||!Number.isSafeInteger(price)||price%100||price<range.min||price>range.max)return 'Цена от '+range.min+' до '+range.max+' ₽, шаг 100 ₽';
}
function validSalonPrograms(p:SalonState){
 if(p.programs===undefined)return true;
 if(!salonExpanded(p)||!Array.isArray(p.programs)||p.programs.length>SALON_PROGRAM_LIMIT)return false;
 const names=new Set<string>();let active=0,visits=0,revenue=0;
 for(const [i,v] of p.programs.entries()){
  if(!v||v.id!=='salon-program-'+(i+1)||!isSalonAction(v.service)||!isSalonSignature(v.service)||typeof v.name!=='string'||salonProgramName(v.name)!==v.name||typeof v.archived!=='boolean'||typeof v.intensive!=='boolean')return false;
  const name=v.name.toLocaleLowerCase('ru'),range=salonProgramPriceRange(v.service);
  if(names.has(name)||!int(v.price,range.min,range.max)||v.price%100||!int(v.visits,0,p.completed)||!int(v.revenue,0,p.revenue)||v.revenue>v.visits*v.price)return false;
  names.add(name);if(!v.archived)active++;visits+=v.visits;revenue+=v.revenue;
 }
 return active<=SALON_PROGRAM_ACTIVE&&visits<=p.completed&&revenue<=p.revenue;
}
function validSalonProgramRef(p:SalonState,b:{service:SalonAction;program?:string}){return b.program===undefined||salonProgram(p,b.program)?.service===b.service;}
export const salonBaseService=(a:SalonAction):SalonAction=>isSalonSignature(a)?SALON_SIGNATURE_BASE[a]:a;
export const salonMaterial=(a:SalonAction):SalonMaterial=>{const base=salonBaseService(a);return base==='salonMoisture'?'moisture':base==='salonColor'?'color':base==='salonRepair'?'repair':'basic';};
export function salonQualification(s:GameState,a:SalonAction){
 const p=s.education.characters.alina;
 if(isSalonSignature(a)){if(!salonExpanded(s.salon))return 'Доступно в расширенной студии';const level=a==='salonSignatureColor'||a==='salonSignatureRepair'?4:3;if(skillRank(p.xp.attention).level<level)return 'Требуется внимательность '+level+' ур.';}
 if(skillRank(p.xp.practical).level<SALON_SERVICES[a].level)return 'Недостаточно практического навыка';
 if(a==='salonColor'&&skillRank(p.xp.attention).level<2)return 'Требуется внимательность 2 ур.';
 if(a==='salonRepair'&&skillRank(p.xp.attention).level<3)return 'Требуется внимательность 3 ур.';
}
export function salonFit(id:SalonCustomer,a:SalonAction,p?:SalonState){
 a=salonBaseService(a);
 if(salonCustomerSpec(p,id).service===a)return 8;
 if(id==='care-color'&&a==='salonColor')return 8;
 if((id==='care-repeat'||id==='care-bridal')&&a==='salonLight')return 2;
 if(id==='care-return'&&a==='salonWave')return 2;
 if(id==='ref-friend'&&a==='salonLight')return 2;
 return -18;
}
export function salonServiceDenial(s:GameState,id:SalonCustomer,a:SalonAction,program?:string,booking=false){
 const custom=salonProgram(s.salon,program);if(program!==undefined&&(!custom||custom.service!==a||(!booking&&custom.archived)))return "Программа недоступна";
 if(custom?.intensive&&skillRank(s.education.characters.alina.xp.attention).level<5)return "Требуется внимательность 5 ур.";
 if(salonProgramSpec(s.salon,{service:a,program}).price>salonCustomerSpec(s.salon,id).budget)return 'Услуга выходит за бюджет клиентки';
 if(isSalonSignature(a)&&salonFit(id,a,s.salon)!==8)return 'Авторская программа не соответствует пожеланиям клиентки';
 return salonQualification(s,a);
}
export const isSalonAction=(x:unknown):x is SalonAction=>typeof x==='string'&&Object.hasOwn(SALON_SERVICES,x);
export const isSalonClient=(x:unknown):x is SalonClient=>typeof x==='string'&&Object.hasOwn(SALON_CLIENTS,x);
export const isGeneratedSalonId=(x:unknown):x is GeneratedSalonClient['id']=>typeof x==='string'&&/^salon-gen-[1-9][0-9]{0,9}$/.test(x);
export function isSalonCustomer(p:SalonState|undefined,x:unknown):x is SalonCustomer{
 return isSalonClient(x)||isGeneratedSalonId(x)&&!!p?.inbox?.accepted.includes(x)&&!!generatedSalonClient(p.generated,x);
}
export function salonCustomerIds(p:SalonState|undefined):SalonCustomer[]{return [...Object.keys(SALON_CLIENTS) as SalonClient[],...(p?.inbox?.accepted??[])];}
export function salonCustomerSpec(p:SalonState|undefined,id:SalonCustomer):{name:string;goal:string;service:SalonAction;budget:number;before:number}{
 if(isSalonClient(id))return SALON_CLIENTS[id];
 const profile=generatedSalonClient(p?.generated,id);
 if(!profile)throw Error('Missing salon profile '+id);
 const g=GENERATED_GOALS[profile.goal];return {name:profile.first+' '+profile.last,goal:g.label,service:g.service,budget:profile.budget,before:profile.before};
}
export function salonCustomerEntries(p:SalonState|undefined){return salonCustomerIds(p).map(id=>[id,salonCustomerSpec(p,id)] as const);}
export const SALON_LIST_PAGE=20;
export function salonNameMatches(name:string,query:string){const norm=(v:string)=>v.trim().toLocaleLowerCase('ru').replaceAll('ё','е');const n=norm(name);return norm(query).split(/\s+/).every(word=>n.includes(word));}
export function salonListPage<T>(items:readonly T[],page:number){const pages=Math.max(1,Math.ceil(items.length/SALON_LIST_PAGE)),index=Math.max(0,Math.min(pages-1,Math.floor(page)||0));return {index,pages,total:items.length,items:items.slice(index*SALON_LIST_PAGE,(index+1)*SALON_LIST_PAGE)};}
export type SalonVisit={client:SalonCustomer;at:number;service:SalonAction;program?:string;phase?:1|2;startedDay?:number;arrivalBefore?:number;decision?:number;returnCase?:SalonReturnCase};
export type SalonStep=SalonAction|'salonWash'|'salonFinish';
export const SALON_STEP_LABELS={salonWash:'Подготовка у мойки',salonFinish:'Укладка и оценка результата'} as const;
export const isSalonStep=(x:unknown):x is SalonStep=>isSalonAction(x)||x==='salonWash'||x==='salonFinish';
export const salonStepStation=(a:SalonStep)=>a==='salonWash'?'salon-wash':'salon-chair';
export const salonStepSeconds=(a:SalonStep)=>a==='salonWash'?14:a==='salonFinish'?14:SALON_SERVICES[a].seconds;
export const salonNextStep=(b:SalonVisit):SalonStep=>b.phase===2?'salonFinish':b.phase===1?b.service:'salonWash';
export type SalonResult={client:SalonCustomer;service:SalonAction;program?:string;at:number;before:number;after:number;quality:number;pay:number;decision?:number;returnCase?:SalonReturnCase};
export type SalonClientRecord={visits:number;revenue:number;last:SalonResult;best?:SalonResult;trust?:number};
export type SalonState={expenses?:SalonExpenses;team?:SalonTeam;marketing?:SalonMarketing;programs?:SalonProgram[];generated?:GeneratedSalonDirectory;inbox?:SalonInbox;leads?:Partial<Record<SalonLead,number>>;owned?:{day:number;name?:string;studioDay?:number;equipment?:Partial<Record<SalonEquipment,true>>};clients?:Partial<Record<SalonCustomer,SalonClientRecord>>;rentDay:number;stock:number;materials?:Partial<Record<Exclude<SalonMaterial,'basic'>,number>>;booking?:SalonVisit;queue?:SalonVisit[];history:SalonResult[];completed:number;revenue:number;spent:number};
export const SALON_RENTED_NAME='Мягкий свет';
export const SALON_DEFAULT_STUDIO_NAME='Студия Алины';
export function normalizeSalonStudioName(value:unknown):string|undefined{
 if(typeof value!=='string'||value.length>128||/[\p{C}\r\n]/u.test(value))return;
 const name=value.normalize('NFC').trim().replace(/ +/g,' ');
 if([...name].length<2||[...name].length>32||! /^(?:[\p{L}\p{N}])[\p{L}\p{M}\p{N} .&’'«»\-]*$/u.test(name))return;
 return name;
}
export const salonStudioName=(p:SalonState|undefined)=>p?.owned?p.owned.name??SALON_DEFAULT_STUDIO_NAME:SALON_RENTED_NAME;
export const initialSalon=():SalonState=>({rentDay:0,stock:0,history:[],completed:0,revenue:0,spent:0});
export const salonStock=(p:SalonState|undefined,m:SalonMaterial)=>m==='basic'?p?.stock??0:p?.materials?.[m]??0;
export type SalonCommand={type:'salon_staff';employee:SalonStaffRole;operation:'hire'|'shift'|'dismiss';sequence:number}|{type:'salon_staff_auto';enabled:boolean;sequence:number}|{type:'salon_campaign';campaign:SalonCampaign;sequence:number}|{type:'salon_program_create';name:string;service:SalonAction;price:number;intensive:boolean;sequence:number}|{type:'salon_program_archive';program:string;archived:boolean;sequence:number}|{type:'salon_request';client:string;accept:boolean;sequence:number}|{type:'salon_expand';sequence:number}|{type:'salon_rename';name:string;sequence:number}|{type:'salon_acquire';client:SalonLead;sequence:number}|{type:'salon_buy_equipment';equipment:SalonEquipment;sequence:number}|{type:'salon_buy_room';sequence:number}|{type:'salon_rent'}|{type:'salon_stock';sequence:number;material?:SalonMaterial}|{type:'salon_book';client:SalonCustomer;service:SalonAction;program?:string;at:number}|{type:'salon_cancel';client?:SalonCustomer;at?:number;sequence?:number}|{type:'salon_decision';client:SalonCustomer;at:number;choice:number;sequence:number};
const int=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const validSalonResult=(s:SalonState,r:SalonResult)=>!!r&&isSalonCustomer(s,r.client)&&isSalonAction(r.service)&&int(r.at,0,1e12)&&int(r.before,0,100)&&int(r.after,r.before,100)&&int(r.quality,0,100)&&validSalonProgramRef(s,r)&&int(r.pay,0,salonProgramSpec(s,r).price)&&(r.decision===undefined||isSalonChoice(r.decision))&&(r.returnCase===undefined||isSalonChoice(r.decision)&&isSalonReturnCase(r.returnCase));
function validSalonRecords(s:SalonState){
 if(s.clients===undefined)return true;
 if(!s.clients||typeof s.clients!=='object'||Array.isArray(s.clients))return false;
 let visits=0,revenue=0;
 for(const [id,r] of Object.entries(s.clients)){
  if(!isSalonCustomer(s,id)||!r||!int(r.visits,1,s.completed)||!int(r.revenue,0,s.revenue)||!validSalonResult(s,r.last)||r.last.client!==id||r.revenue<r.last.pay||(r.best!==undefined&&(!validSalonResult(s,r.best)||r.best.client!==id||r.best.quality<r.last.quality||r.best.at>r.last.at||r.best.pay>r.revenue))||(r.trust!==undefined&&!int(r.trust,0,100))||((isSalonLead(id)&&(!s.leads?.[id]||r.trust===undefined))||(isGeneratedSalonId(id)&&r.trust===undefined)))return false;
  visits+=r.visits;revenue+=r.revenue;
 }
 return visits<=s.completed&&revenue<=s.revenue;
}
export function salonBestResult(a:SalonResult,b:SalonResult){
 return b.quality>a.quality||b.quality===a.quality&&b.after-b.before>a.after-a.before?b:a;
}
export function salonClientRecord(p:SalonState|undefined,id:SalonCustomer):SalonClientRecord|undefined{
 const saved=p?.clients?.[id];if(saved)return saved;
 const history=p?.history.filter(r=>r.client===id)??[],last=history.at(-1);
 return last?{last,best:history.reduce(salonBestResult),visits:history.length,revenue:history.reduce((sum,r)=>sum+r.pay,0)}:undefined;
}
export function salonPortfolio(s:GameState){
 return salonCustomerIds(s.salon).flatMap(id=>{
  const r=salonClientRecord(s.salon,id);return r?[{client:id,visits:r.visits,revenue:r.revenue,last:r.last,best:r.best??r.last,trust:salonTrust(s,id)}]:[];
 }).sort((a,b)=>b.best.quality-a.best.quality||b.best.after-b.best.before-(a.best.after-a.best.before)||b.last.at-a.last.at);
}
export function salonReturnAdvice(s:GameState,id:SalonCustomer){
 const r=salonClientRecord(s.salon,id);if(!r)return;
 const profile=generatedSalonClient(s.salon?.generated,id);
 const days=profile?generatedSalonReturnDays(profile,r):r.last.quality<75?3:r.last.after<65?3:r.last.after<85?4:6;
 return {at:r.last.at+days*1440,service:salonCustomerSpec(s.salon,id).service,note:r.last.quality<75?'Обсудить предыдущий результат':r.last.after<65?'Продолжить согласованный уход':r.last.after<85?'Поддержать достигнутый результат':'Проверить состояние и сохранить результат'};
}
export const SALON_SCHEDULE_LIMIT=4;
export const SALON_SCHEDULE_GAP=180;
export const salonExpanded=(p:SalonState|undefined)=>p?.owned?.studioDay!==undefined;
export const salonScheduleLimit=(p:SalonState|undefined)=>salonExpanded(p)?6:p?.owned?SALON_SCHEDULE_LIMIT:1;
function validSalonQueue(s:SalonState){
 if(s.queue===undefined)return true;
 if(!s.owned||!s.booking||!Array.isArray(s.queue)||s.queue.length>=salonScheduleLimit(s))return false;
 const seen=new Set([s.booking.client]);let at=s.booking.at;
 for(const b of s.queue){
  if(!b||!isSalonCustomer(s,b.client)||!isSalonAction(b.service)||!validSalonProgramRef(s,b)||!int(b.at,0,1e12)||b.at%1440<540||b.at%1440>1080||b.phase!==undefined||b.startedDay!==undefined||b.arrivalBefore!==undefined||b.decision!==undefined||b.returnCase!==undefined||seen.has(b.client)||b.at-at<SALON_SCHEDULE_GAP)return false;
  seen.add(b.client);at=b.at;
 }
 return true;
}
export function validSalon(s:SalonState){
 return !!s&&validSalonExpenses(s)&&validSalonTeam(s)&&validSalonPrograms(s)&&validSalonMarketing(s)&&(s.generated===undefined||validGeneratedSalonDirectory(s.generated))&&(s.inbox===undefined||!!s.owned&&validSalonInbox(s.inbox,s.generated,s))&&(s.leads===undefined||!!s.owned&&!!s.leads&&typeof s.leads==='object'&&!Array.isArray(s.leads)&&Object.entries(s.leads).every(([id,day])=>isSalonLead(id)&&int(day,1,1e9)))&&(s.owned===undefined||!!s.owned&&int(s.owned.day,1,1e9)&&(s.owned.studioDay===undefined||int(s.owned.studioDay,s.owned.day,1e9))&&(s.owned.name===undefined||typeof s.owned.name==='string'&&normalizeSalonStudioName(s.owned.name)===s.owned.name)&&(s.owned.equipment===undefined||!!s.owned.equipment&&typeof s.owned.equipment==='object'&&!Array.isArray(s.owned.equipment)&&Object.entries(s.owned.equipment).every(([id,v])=>isSalonEquipment(id)&&v===true)))&&int(s.rentDay,0,1e9)&&int(s.stock,0,salonStockCap(s,'basic'))&&(s.materials===undefined||!!s.materials&&typeof s.materials==='object'&&!Array.isArray(s.materials)&&Object.entries(s.materials).every(([m,n])=>isSalonMaterial(m)&&m!=='basic'&&int(n,0,salonStockCap(s,m))))&&int(s.completed,0,1e9)&&int(s.revenue,0,1e14)&&int(s.spent,0,1e14)&&Array.isArray(s.history)&&s.history.length<=20&&s.history.length<=s.completed&&s.history.every(r=>validSalonResult(s,r))&&validSalonRecords(s)&&validSalonQueue(s)&&(!s.booking||isSalonCustomer(s,s.booking.client)&&isSalonAction(s.booking.service)&&validSalonProgramRef(s,s.booking)&&int(s.booking.at,0,1e12)&&(s.booking.arrivalBefore===undefined||isGeneratedSalonId(s.booking.client)&&!!s.booking.phase&&int(s.booking.arrivalBefore,15,100))&&(s.booking.decision===undefined||!!s.booking.phase&&isSalonChoice(s.booking.decision))&&(s.booking.returnCase===undefined||isSalonChoice(s.booking.decision)&&isSalonReturnCase(s.booking.returnCase))&& (s.booking.phase===undefined?s.booking.startedDay===undefined:[1,2].includes(s.booking.phase)&&int(s.booking.startedDay,1,1e9)&&s.booking.startedDay===Math.floor(s.booking.at/1440)+1));
}
export const salonEquipment=(p:SalonState|undefined,id:SalonEquipment)=>p?.owned?.equipment?.[id]===true;
export const salonStockCap=(p:SalonState|undefined,m:SalonMaterial)=>SALON_MATERIALS[m].cap+(salonEquipment(p,'storage')?3:0)+(salonExpanded(p)?6:0);
export const salonStockPrice=(p:SalonState|undefined,m:SalonMaterial)=>Math.round(SALON_MATERIALS[m].price*(salonEquipment(p,'storage')?.9:1));
export const salonEnergyCost=(p:SalonState|undefined,day?:number)=>Math.max(2,(salonEquipment(p,'ergonomic')?4:7)-(day!==undefined&&salonStaffOnDuty(p,'assistant',day)?2:0));
export function salonEquipmentDenial(s:GameState,role:CharacterId,id:SalonEquipment){
 if(role!=='alina'||s.world.places[role]!=='salon'||!s.salon?.owned)return 'Нужен собственный кабинет Алины';
 if(salonEquipment(s.salon,id))return 'Уже установлено';
 if(salonBookingActive(s))return 'Сначала закончи текущую запись';
 if(s.money<SALON_EQUIPMENT[id].price)return 'Не хватает средств';
}
export function salonTrust(s:GameState,id:SalonCustomer){
 return isSalonLead(id)||isGeneratedSalonId(id)?salonClientRecord(s.salon,id)?.trust??55:s.flagship.alina.clients?.[id]?.trust??0;
}
export function salonLeadDenial(s:GameState,role:CharacterId,id:SalonLead){
 if(role!=='alina'||s.world.places[role]!=='salon'||!s.salon?.owned)return 'Нужен собственный кабинет Алины';
 if(s.salon.leads?.[id])return 'Клиентка уже в базе';
 const offer=SALON_LEADS[id];
 if(offer.source){const r=salonClientRecord(s.salon,offer.source);
  if(!r||r.last.quality<85||salonTrust(s,offer.source)<80)return 'Нужна очная работа от 85% и доверие 80%';
 }else if(s.salon.completed<8)return 'Нужно портфолио из восьми очных работ';
 if(s.money<offer.price)return 'Не хватает средств';
}
export function salonRoomProgress(s:GameState){
 const q=SALON_ROOM_REQUIREMENTS,p=s.education.characters.alina;
 return {visits:s.salon?.completed??0,loyalClients:salonCustomerIds(s.salon).filter(id=>!!salonClientRecord(s.salon,id)&&salonTrust(s,id)>=q.trust).length,practical:skillRank(p.xp.practical).level,organization:skillRank(p.xp.organization).level};
}
export function salonRoomDenial(s:GameState,role:CharacterId){
 if(role!=='alina'||s.world.places[role]!=='salon')return 'Кабинет доступен Алине в студии';
 if(s.salon?.owned)return 'Кабинет уже в собственности';
 if(salonBookingActive(s))return 'Сначала закончи текущую запись';
 const p=salonRoomProgress(s),q=SALON_ROOM_REQUIREMENTS;
 if(p.visits<q.visits||p.loyalClients<q.loyalClients||p.practical<q.practical||p.organization<q.organization)return 'Не выполнены условия выкупа';
 if(s.money<SALON_ROOM_PRICE)return 'Не хватает средств';
}
export function salonStudioProgress(s:GameState){
 const q=SALON_STUDIO_REQUIREMENTS,p=s.education.characters.alina;
 return {visits:s.salon?.completed??0,loyalClients:salonCustomerIds(s.salon).filter(id=>!!salonClientRecord(s.salon,id)&&salonTrust(s,id)>=q.trust).length,practical:skillRank(p.xp.practical).level,organization:skillRank(p.xp.organization).level,equipment:(Object.keys(SALON_EQUIPMENT) as SalonEquipment[]).filter(id=>salonEquipment(s.salon,id)).length};
}
export function salonStudioDenial(s:GameState,role:CharacterId){
 if(role!=='alina'||s.world.places[role]!=='salon'||!s.salon?.owned)return 'Нужен собственный кабинет Алины';
 if(salonExpanded(s.salon))return 'Студия уже расширена';
 if(salonBookingActive(s))return 'Сначала закончи или освободи расписание';
 const p=salonStudioProgress(s),q=SALON_STUDIO_REQUIREMENTS;
 if(p.visits<q.visits||p.loyalClients<q.loyalClients||p.practical<q.practical||p.organization<q.organization||p.equipment<q.equipment)return 'Не выполнены условия расширения';
 if(s.money<SALON_STUDIO_PRICE)return 'Не хватает средств';
}
// Derived from the same authoritative gates used by reception and booking.
export function salonCareerProgress(s:GameState){
 const p=s.salon,profile=s.education.characters.alina,room=salonRoomProgress(s),studio=salonStudioProgress(s);
 const contacts=salonCustomerIds(s.salon).filter(id=>isGeneratedSalonId(id)?true:isSalonLead(id)?!!p?.leads?.[id]:!!s.flagship.alina.clients?.[id]?.completed);
 const ready=contacts.filter(id=>!salonClientNeed(s,id)&&!salonServiceDenial(s,id,salonCustomerSpec(s.salon,id).service));
 const stage=salonExpanded(p)?'studio':p?.owned?'room':p?.completed?'practice':'consultation';
 const target=stage==='studio'?undefined:stage==='room'?SALON_STUDIO_REQUIREMENTS:stage==='practice'?SALON_ROOM_REQUIREMENTS:undefined;
 const price=stage==='room'?SALON_STUDIO_PRICE:stage==='practice'?SALON_ROOM_PRICE:0;
 const needs: {skill:'practical'|'organization'|'attention';level:number;need:number}[]=[];
 const add=(skill:'practical'|'organization'|'attention',need:number)=>{const level=skillRank(profile.xp[skill]).level;if(level<need)needs.push({skill,level,need});};
 if(target){add('practical',target.practical);add('organization',target.organization);}
 else if(stage==='consultation')add('practical',1);
 else {add('practical',5);add('attention',4);}
 return {stage,contacts,ready,room,studio,price,needs,signatureCount:(Object.keys(SALON_SIGNATURE_BASE) as SalonAction[]).filter(a=>!salonQualification(s,a)).length};
}
export const salonHasAccess=(s:GameState)=>!!s.salon&&(!!s.salon.owned||s.salon.rentDay===s.clock.day);
export function salonSlots(now:number){const soon=Math.floor(now/15)*15+15;return [...new Set([soon,...Array.from({length:48},(_,i)=>Math.floor(now/60)*60+60+i*60)])].filter(t=>t%1440>=9*60&&t%1440<=18*60);}
export function salonClientNeed(s:GameState,id:SalonCustomer){
 if(isGeneratedSalonId(id)){if(!isSalonCustomer(s.salon,id))return "Сначала сохрани контакт";}
 else if(isSalonLead(id)){if(!s.salon?.leads?.[id])return 'Сначала познакомься через рекомендации или продвижение';}
 else if(!s.flagship.alina.clients?.[id]?.completed)return 'Сначала закончи удалённую консультацию';
 const p=s.salon,now=gameMinutes(s.clock);
 const last=salonClientRecord(p,id)?.last;
 if(last&&now-last.at<3*1440)return 'Следующая встреча через три игровых дня';
}
export function salonReturnCase(p:SalonState|undefined,b:SalonVisit):SalonReturnCase|undefined{
 if(b.decision!==undefined)return b.returnCase;
 const last=salonClientRecord(p,b.client)?.last;if(!last)return;
 const profile=generatedSalonClient(p?.generated,b.client);
 const before=profile?b.arrivalBefore??generatedSalonReturn(profile,salonClientRecord(p,b.client)!,b.at).before:last.after;
 return last.quality<75?'recovery':before<85?'progress':'maintain';
}
export function salonRequiredUnits(b:SalonVisit,p?:SalonState){return salonProgramSpec(p,b).units+(salonChoice(b.client,b.decision,b.returnCase,b.service,p)?.extra??0);}
export function salonDecisionDenial(s:GameState,role:CharacterId,index:unknown){
 const b=salonCurrentBooking(s);
 if(!b||b.phase!==1||b.startedDay!==s.clock.day)return 'Решение доступно после подготовки и до ухода';
 if(b.decision!==undefined)return 'Решение уже согласовано';
 if(!isSalonChoice(index))return 'Выбери вариант';
 const reason=salonDenial(s,role,b.service);if(reason)return reason;
 const choice=salonChoice(b.client,index,salonReturnCase(s.salon,b),b.service,s.salon)!;
 if(choice.skill&&skillRank(s.education.characters.alina.xp[choice.skill.id]).level<choice.skill.level)return 'Недостаточно навыка: '+(choice.skill.id==='attention'?'внимательность':'общение')+' '+choice.skill.level+' ур.';
 if(salonStock(s.salon,salonMaterial(b.service))<salonProgramSpec(s.salon,b).units+choice.extra)return 'Нужен дополнительный набор материалов';
 return;
}
export function salonDenial(s:GameState,role:CharacterId,a:SalonStep){
 if(role!=='alina'||s.world.places[role]!=='salon')return 'Рабочее место доступно Алине в студии';
 const p=s.salon,b=salonCurrentBooking(s),now=gameMinutes(s.clock);
 if(!p||!salonHasAccess(s))return 'Оплати аренду на сегодня';
 if(!b||(!b.phase&&(now<b.at-30||now>b.at+90))||b.phase&&b.startedDay!==s.clock.day)return 'Нужна запись на подходящее время';
 if(salonNextStep(b)!==a)return 'Сначала выполни предыдущий этап';
 if(b.phase!==2&&salonStock(p,salonMaterial(b.service))<salonRequiredUnits(b,p))return 'Недостаточно материалов: '+SALON_MATERIALS[salonMaterial(b.service)].name;
 const qualification=salonServiceDenial(s,b.client,b.service,b.program,true);if(qualification)return qualification;
 if(!b.phase&&(s.characters.alina.energy<25||s.characters.alina.hunger<20))return 'Сначала восстанови силы';
}
export function salonBookings(s:GameState):SalonVisit[]{
 const p=s.salon;if(!p)return [];
 return [p.booking,...(p.queue??[])].filter((b):b is SalonVisit=>!!b&&(b.phase?b.startedDay===s.clock.day:gameMinutes(s.clock)<=b.at+90)).sort((a,b)=>a.at-b.at);
}
export const salonCurrentBooking=(s:GameState)=>salonBookings(s)[0];
export const salonBookingActive=(s:GameState)=>!!salonCurrentBooking(s);
/** Stable identity of the visit and the work already agreed for this step. */
export function salonStepIdentity(s:GameState):string|undefined{
 const b=salonCurrentBooking(s);return b?JSON.stringify([b.client,b.at,b.service,b.program,b.phase,b.startedDay,b.decision,b.returnCase]):undefined;
}
// Only owned rooms support several bookings. The active slot stays the
// existing booking field so no parallel client/task pipeline is needed.
export function syncSalonBookings(s:GameState){
 const p=s.salon;if(!p?.owned)return;
 const [first,...rest]=salonBookings(s);
 if(first)p.booking=first;else delete p.booking;
 if(rest.length)p.queue=rest;else delete p.queue;
}
export function salonScheduleDenial(s:GameState,id:SalonCustomer,at:number){
 const list=salonBookings(s);
 if(!s.salon?.owned&&list.length)return 'Уже есть запись';
 if(list.length>=salonScheduleLimit(s.salon))return 'Расписание заполнено · '+salonScheduleLimit(s.salon)+' записей';
 if(list.some(b=>b.client===id))return 'Клиентка уже записана';
 if(list.length&&at<list[0].at)return 'Выбери время после ближайшего приёма';
 if(list.some(b=>Math.abs(b.at-at)<SALON_SCHEDULE_GAP))return 'Оставь три игровых часа между записями';
 return salonClientNeed(s,id);
}
export const salonAvailableSlots=(s:GameState,id:SalonCustomer)=>salonSlots(gameMinutes(s.clock)).filter(at=>!salonScheduleDenial(s,id,at));
export function salonPlannedStock(s:GameState,m:SalonMaterial){
 return salonBookings(s).filter(b=>b.phase!==2&&salonMaterial(b.service)===m).reduce((sum,b)=>sum+salonRequiredUnits(b,s.salon),0);
}
export function salonBefore(s:GameState,id:SalonCustomer){
 const record=salonClientRecord(s.salon,id),profile=generatedSalonClient(s.salon?.generated,id);
 if(profile){const b=salonCurrentBooking(s);if(b?.client===id&&b.arrivalBefore!==undefined)return b.arrivalBefore;return record?generatedSalonReturn(profile,record,gameMinutes(s.clock)).before:profile.before;}
 const last=record?.last;return last?Math.max(salonCustomerSpec(s.salon,id).before,last.after-12):salonCustomerSpec(s.salon,id).before;
}
export function salonReturnSituation(s:GameState,id:SalonCustomer,at=gameMinutes(s.clock)){const p=generatedSalonClient(s.salon?.generated,id),r=salonClientRecord(s.salon,id);return p&&r?generatedSalonReturn(p,r,at):undefined;}
export function salonOutcome(s:GameState,id:SalonCustomer,a:SalonAction){
 const active=salonCurrentBooking(s),custom=active?.client===id&&active.service===a?salonProgram(s.salon,active.program):undefined;
 const c=salonCustomerSpec(s.salon,id),d=salonProgramSpec(s.salon,{service:a,program:custom?.id}),p=s.education.characters.alina;
 const prior=isSalonClient(id)?s.flagship.alina.clients?.[id]:undefined,match=salonFit(id,a,s.salon);
 const plan=prior?.hair,fit=plan&&isSalonClient(id)?hairCase(id)?.plans[plan.lastPlan].fit??0:0;
 const booking=salonCurrentBooking(s),choice=booking?.client===id&&booking.service===a?salonChoice(id,booking.decision,booking.returnCase,booking.service,s.salon):undefined;
 const quality=Math.max(0,Math.min(100,68+Math.min(15,skillRank(p.xp.practical).level*3)+Math.min(8,skillRank(p.xp.communication).level*2)+match+fit+(choice?.quality??0)+(custom?.intensive?3:0)+(salonEquipment(s.salon,'diagnostic')?4:0)));
 const base=salonBaseService(a),signature=isSalonSignature(a)&&match===8?.10:0;
 const before=salonBefore(s,id),after=Math.min(100,before+Math.max(3,Math.round((quality-40)*((base==='salonRepair'?.72:base==='salonMoisture'?.48:base==='salonColor'?.61:.58)+signature))+(salonEquipment(s.salon,'diagnostic')?3:0)));
 const pay=Math.max(0,Math.min(c.budget,Math.round(d.price*(quality>=75?1:.8)))-(choice?.discount??0));
 return {before,after,quality,pay};
}
