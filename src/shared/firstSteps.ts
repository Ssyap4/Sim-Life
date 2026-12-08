import {PLACES} from './locations';
import {PURCHASABLE_FURNITURE} from './furniture';
import {PET_TOYS} from './petToys';
import {SKILL_IDS,SKILLS,skillRank} from './education';
import {OCCASIONS,occasionsAhead} from './familyLife';
import {contractById} from './flagship';
import {formatRub} from './economy';
import type {GameState,CharacterId} from './protocol';
import type {NoticeInput} from './notices';
export type GuideTopic='career'|'skills'|'academy'|'garden'|'garden-shop'|'map'|'pets'|'education-center';
const NAMES={vlad:'Влад',alina:'Алина'} as const;
export function guideNotice(topic:GuideTopic,s:GameState,role:CharacterId):NoticeInput{
 const content:Record<GuideTopic,NoticeInput>={
  career:{title:role==='vlad'?'Старт в разработке':'Старт в реконструкции волос',message:role==='vlad'?'ПК → Карьера: возьми первый заказ, выполняй этапы. Для сложных проектов развивай технологии и логику.':'Ноутбук → Карьера: выбери первый заказ, пройди консультацию и этапы. Развивай практические навыки и общение.'},
  skills:{title:'Как растут навыки',message:'Открой нужный навык: книги, видео, практика и курсы дают XP. В требованиях заказа видно, что ещё нужно изучить.',target:'education'},
  academy:{title:'Учёба без гринда',message:'Бесплатная практика и книги дают XP. Онлайн-курсы с вопросами — через ПК или ноутбук; сертификаты — в учебном центре.'},
  'garden-shop':{title:'Первые покупки для теплицы',message:s.garden?.installed?'Купи семена и удобрения. Лейка, шланг или капельный полив помогут ухаживать за грядками.':'Купи комплект теплицы, семена и лейку либо шланг. После оплаты установи комплект на площадке во дворе.'},
  garden:{title:'Теплица: первый шаг',message:s.garden?.installed?'Выбери грядку, посади семена и полей. Сухая почва останавливает рост; созревшее собирай на кухню.':'Комплект теплицы продаётся в «Зелёном уголке». Купи его и нажми «Установить теплицу» на площадке.',target:s.garden?.installed?undefined:'map'},
  map:{title:'Как добраться',message:'Пешком — район, на машине — дальние места. Для поездки выбери направление, подойди к машине и подтверди вариант.'},
  pets:{title:'Кормление питомцев',message:'Купленные миски устанавливаются в меню питомца. Автокормушку нужно заполнить сухим кормом; она выдаёт его сама.'},
  'education-center':{title:'Учебный центр',message:'Выбери курс, запишись на занятия и приходи по расписанию. Сертификат подтверждает квалификацию для сложных заказов.'}
 };
 return {...content[topic],kind:'info',important:true,key:'guide:'+topic};
}
/** A small local, per-resident record; no changes to saves or server economy. */
export class GuideSeen{
 private memory=new Set<string>();
 constructor(private storage?:Pick<Storage,'getItem'|'setItem'>){}
 once(s:GameState,r:CharacterId,id:string){
  const key='soh-guide-v1:'+ (s.householdGeneration??'legacy')+':'+r+':'+id;
  if(this.memory.has(key))return false;
  try{if(this.storage?.getItem(key)==='1'){this.memory.add(key);return false;}this.storage?.setItem(key,'1');}catch{}
  this.memory.add(key);return true;
 }
}
export function todayNotices(s:GameState):NoticeInput[]{
 return occasionsAhead(s,0).map(o=>({title:'Сегодня праздник',message:OCCASIONS[o.id].title+(o.celebrated?' · уже отметили':' · можно отпраздновать вдвоём'),kind:'success',target:'holidays',important:true,key:'holiday:'+o.day+':'+o.id}));
}
/** Only authoritative changes after the initial snapshot, never old achievements. */
export function progressNotices(before:GameState,after:GameState):NoticeInput[]{
 const result:NoticeInput[]=[];
 if(before.cleaning&&before.cleaning.phase!=='finished'&&after.cleaning?.phase==='finished'){
  const a=after.cleaning;
  result.push({title:'Клининг завершён',message:a.skipped.length?'Убрано комнат: '+a.done.length+' · возвращены деньги за недоступные комнаты':'Весь дом убран: все 10 помещений. Специалист ушёл.',kind:'success',important:true});
 }
 for(const role of ['vlad','alina'] as const){
  const old=before.education.characters[role],next=after.education.characters[role],name=NAMES[role];
  for(const skill of SKILL_IDS){
   const a=skillRank(old.xp[skill]).level,b=skillRank(next.xp[skill]).level;
   if(b>a)result.push({title:name+' · новый уровень',message:SKILLS[skill][1]+': '+a+' → '+b,kind:'success',important:true,target:'skills',key:'skill:'+role+':'+skill+':'+b});
  }
  for(const e of next.events.filter(e=>e.milestone&&!e.skill&&!old.events.some(o=>o.at===e.at&&o.title===e.title&&o.milestone))){
   result.push({title:name+' · достижение',message:e.title,kind:'success',important:true,target:'education',key:'achievement:'+role+':'+e.at+':'+e.title});
  }
  const oldProjects=before.flagship[role],projects=after.flagship[role];
  for(const h of projects.history.filter(h=>!h.cancelled&&!oldProjects.history.some(o=>o.id===h.id))){
   result.push({title:name+' · заказ завершён',message:(contractById(h.contract)?.title??'Проект')+' · '+formatRub(h.pay),kind:'success',important:true,target:'career',key:'project:'+role+':'+h.id});
  }
  const career=after.careers.residents[role],previous=before.careers.residents[role];
  for(const [id,p] of Object.entries(career.progress)){
   const old=previous.progress[id as keyof typeof previous.progress];
   if(!p)continue;
   if(p.rank>(old?.rank??0))result.push({title:name+' · повышение',message:'Новый карьерный ранг: '+(p.rank+1),kind:'success',important:true,target:'career',key:'rank:'+role+':'+id+':'+p.rank});
   for(const h of p.history.filter(h=>h.pay!==undefined&&!old?.history.some(o=>o.id===h.id))){
    result.push({title:name+' · работа завершена',message:h.title+' · '+formatRub(h.pay??0),kind:'success',important:true,target:'career',key:'career-pay:'+role+':'+h.id});
   }
  }
 }
 return result;
}

/** Purchases are real committed debits, never a click or an unconfirmed basket. */
export function familyPurchaseNotices(before:GameState,after:GameState):NoticeInput[]{
 const previous=before.ledger.at(-1)?.id??0;
 const namedPetGoods=new Set([...PURCHASABLE_FURNITURE.filter(p=>p.category==='pets'),...PET_TOYS].map(p=>p.name));
 return after.ledger.filter(e=>e.id>previous&&e.kind==='expense'&&e.amount>0&&(
  ['electronics','furniture','clothing'].includes(e.category)||
  e.category==='pets'&&namedPetGoods.has(e.label)
 )).map(e=>({title:e.actor==='family'?'Семейная покупка':NAMES[e.actor]+(e.actor==='vlad'?' купил':' купила'),
  message:e.label+' · '+formatRub(e.amount),kind:'success',important:true,target:'finance',key:'purchase:'+e.id}));
}
/** Actual vehicle rides are recorded by the server before broadcasting a snapshot.
 * Ignore walking, failed attempts, repeated snapshots and journeys together. */
export function partnerRideNotice(before:GameState,after:GameState,viewer:CharacterId):NoticeInput|undefined{
 const role=viewer==='vlad'?'alina':'vlad',ride=after.world.carRides?.[role];
 if(!ride||before.world.places[role]!==ride.from||after.world.places[role]!==ride.to||ride.from===ride.to)return;
 const old=before.world.carRides?.[role];
 if(old?.startedAt===ride.startedAt&&old.from===ride.from&&old.to===ride.to)return;
 const own=after.world.carRides?.[viewer];
 if(own&&own.startedAt===ride.startedAt&&own.to===ride.to&&before.world.places[viewer]===own.from&&after.world.places[viewer]===own.to)return;
 const name=NAMES[role],vehicle=ride.vehicle==='taxi'?'такси':ride.vehicle==='mini'?'Mini Cooper':'семейная машина';
 const destination=ride.to==='dev-studio'?after.flagship.vlad.studio?.name??PLACES[ride.to].name:PLACES[ride.to].name;
 return {title:name+(ride.to==='home'?' едет домой':ride.vehicle==='taxi'?(role==='vlad'?' уехал на такси':' уехала на такси'):role==='vlad'?' уехал на машине':' уехала на машине'),
 message:(ride.to==='home'?PLACES[ride.from].name+' → Дом':destination)+' · '+vehicle,
 kind:'info',important:true,key:'ride:'+role+':'+ride.startedAt+':'+ride.to};
}
