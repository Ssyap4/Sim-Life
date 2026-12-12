import {gameMinutes} from './life';
import {addLedger} from './economy';
import type {CharacterId,GameState} from './protocol';
import {treatsRemaining} from './pets';

// Authored household contacts only. IDs are permanent, independent of model assets.
// The existing background neighbours and salon clients are not part of this directory.
export const CLOSE_CONTACT_IDS=['kuzya','yura','vityok','vanya','alisa','alinaMom','ksyusha','sonya'] as const;
export type CloseContactId=typeof CLOSE_CONTACT_IDS[number];
export type ContactActivity='talk'|'support'|'coffee'|'drinks'|'hookah'|'coop'|'competition'|'film'|'cafe'|'entertainment'|'nature'|'club'|'dogCare'|'cookTogether';
export type ContactProfile={
 name:string;circle:CharacterId;kind:'friend'|'family';personality:string;work?:string;
 topics:readonly string[];activities:readonly ContactActivity[];initiative:'medium'|'high'|'veryHigh';
 look:{hair?:string;clothes:string;details?:string};overnight?:true;loanRequests?:true;dogCare?:true;
};
export const CLOSE_CONTACTS={
 kuzya:{name:'Кузя',circle:'vlad',kind:'friend',personality:'Умный, любит глубокие разговоры, технологии и весёлую компанию',work:'Ведущий специалист по разработке, тестированию и обучению управлению дронами',topics:['Игровая индустрия','Игры на ПК и приставках','Технологии','Дроны','Разработка игр','Глубокие разговоры'],activities:['talk','coop','drinks','hookah','nature'],initiative:'medium',look:{hair:'Средняя длина с небольшой чёлкой',clothes:'Худи, джинсы или повседневные штаны, кеды',details:'Лицо обычной полноты, не худощавое'}},
 yura:{name:'Юра',circle:'vlad',kind:'friend',personality:'Семьянин, с чувством юмора; жена и маленький ребёнок',work:'Сбербанк — обслуживание и ремонт банкоматов',topics:['Семья и ребёнок','Рабочие истории','Последние новости','Рэп','Хип-хоп','Соревновательные игры'],activities:['talk','competition'],initiative:'medium',look:{hair:'Очень короткая стрижка под 0.3',clothes:'Футболка, спортивные штаны, кеды',details:'Высокий, худое лицо'}},
 vityok:{name:'Витёк',circle:'vlad',kind:'friend',personality:'Беззаботный, компанейский, любит угар и разговоры за жизнь; может пожаловаться на отношения',work:'Безработный',topics:['Весёлые истории','Посиделки','Жизнь и отношения','Житейские приключения','Кооперативные игры','Деньги в долг'],activities:['talk','drinks','hookah','coop'],initiative:'veryHigh',look:{clothes:'Олимпийка и спортивные штаны с тремя полосками',details:'Тощий, худое лицо'},overnight:true,loanRequests:true},
 vanya:{name:'Ваня',circle:'vlad',kind:'friend',personality:'Общительный, любит трендовый юмор, выезды компанией и обсуждение идей собственного бизнеса',topics:['Мемы и тренды','Красивые девушки','Работа','Заработок и развитие дохода','Собственный бизнес и прибыльные дела','Последние события'],activities:['talk','drinks','hookah','nature','club','cafe','entertainment'],initiative:'high',look:{hair:'Короткий фейд как у Влада, чёрные волосы',clothes:'Олимпийка, джинсы, кеды',details:'Высокий, одного роста с Юрой'}},
 alisa:{name:'Алиса',circle:'alina',kind:'friend',personality:'Лучшая подруга, хохотушка, умеет выслушать и поддержать',topics:['Отношения','Быт','Сплетни','Личные переживания','Фильмы и сериалы'],activities:['talk','support','coffee','drinks','hookah','film','coop','cafe','entertainment'],initiative:'veryHigh',look:{clothes:'Свободный свитшот, светлые джинсы, кроссовки'}},
 alinaMom:{name:'Мама Алины',circle:'alina',kind:'family',personality:'Заботливая, поддерживает, не вмешивается в отношения пары; Верделл тоже её собака',topics:['Самочувствие','Как прошёл день','Работа','Верделл','Аппетит и здоровье Верделла','Сериалы','Адский шеф','Битва шефов','Битва экстрасенсов','Выживалити','Актуальные российские телешоу','Совместная готовка с Алиной'],activities:['talk','support','coffee','drinks','film','dogCare','cookTogether'],initiative:'veryHigh',look:{hair:'Каре утверждённой модели',clothes:'Коралловая повседневная одежда, тёмные брюки',details:'Утверждённая внешность с кадра перголы, без очков; не перегенерировать'},dogCare:true},
 ksyusha:{name:'Ксюша',circle:'alina',kind:'friend',personality:'Активная, любит обсуждать отношения, успехи и развлечения',topics:['Парни и отношения','Сплетни','Тренды','Работа','Успехи и доход','Фильмы и сериалы'],activities:['talk','coop','film','cafe','entertainment'],initiative:'high',look:{clothes:'Джинсовая куртка, топ, свободные брюки, кроссовки'}},
 sonya:{name:'Соня',circle:'alina',kind:'friend',personality:'Весёлая, душевная подруга, любит разговоры и поддержку',topics:['Отношения','Быт','Сплетни','Личные переживания','Фильмы и сериалы','Иногда деньги в долг'],activities:['talk','support','coffee','drinks','hookah','film','coop','cafe','entertainment'],initiative:'high',look:{clothes:'Вязаный свитер, джинсы, кеды'},loanRequests:true}
} as const satisfies Record<CloseContactId,ContactProfile>;
export function isCloseContactId(id:unknown):id is CloseContactId{return typeof id==='string'&&Object.hasOwn(CLOSE_CONTACTS,id);}
export function contactProfile(id:CloseContactId):ContactProfile{return CLOSE_CONTACTS[id];}
export function contactRelation(id:CloseContactId,_role:CharacterId):'friendship'|'family'{
 return id==='alinaMom'?'family':'friendship';
}
export const HOME_GUEST_LIMIT=2;
// A visit to a friend's home is represented by the existing authoritative place.
export function residentialHomeOccupied(s:Pick<GameState,'world'>,id:CloseContactId){return Object.values(s.world.places).some(p=>p==='residence-'+id);}
export type GuestDogCare='pet'|'play'|'feed'|'brush'|'treat'|'bathe';
export const MOM_DOG_CARE=['pet','play','feed','brush','treat','bathe'] as const satisfies readonly GuestDogCare[];
// Capability and need checks for the future visit scheduler, not an action executor.
// Actual mutation must pass through the pet task system after guest arrival.
export function guestDogCareDenial(state:GameState,id:CloseContactId,action:string,atHome:boolean):string|undefined{
 if(!isCloseContactId(id)||!(id==='alinaMom'?MOM_DOG_CARE.some(a=>a===action):action==='pet'||action==='treat'))return 'Действие недоступно гостю';
 if(!atHome||state.world.dogWalker)return 'Мама и Верделл должны быть дома';
 const dog=state.pets.verdell;
 if(dog.routine?.training||['eat','toilet','bath'].includes(dog.routine?.kind??''))return 'Верделл сейчас занят';
 if(action==='treat'&&treatsRemaining(dog,state.clock.day)<=0)return 'На сегодня достаточно лакомств';
 if(action==='feed'&&state.petBowls.verdell>0)return 'В миске уже есть корм';
 if(action==='feed'&&state.petFood.verdell<=0&&!dog.feederReserve?.length)return 'Корм закончился';
 if(action==='bathe'&&(dog.satiety<20||dog.energy<15||dog.bladder<18))return 'Сначала основные потребности Верделла';
 if(action==='play'&&(dog.satiety<8||dog.energy<20))return 'Верделлу нужно поесть или отдохнуть';
 return undefined;
}
// No romance fields or romantic events exist in this independent save section.
export const CONTACT_MEMORY_LABELS={homeBeauty:'Навели марафет дома',townChat:'Разговор в городе',residentialRest:'Провели время в гостях',residentialMeal:'Хозяин подал угощение',handshake:'Пожали друг другу руки',friendHug:'По-дружески обнялись',groupTalk:'Посидели и поговорили компанией',dice:'Сыграли в кости',film:'Посмотрели фильм',tv:'Посмотрели телевизор',youtube:'Посмотрели YouTube',console:'Поиграли на приставке',cooking:'Готовили вместе',badminton:'Сыграли в бадминтон',venue:'Сходили в PLAY ARENA',parkRest:'Отдохнули вместе в парке',cafeRest:'Посидели вместе в кафе',cafeTreat:'Угостили друга в кафе'} as const;
export type ContactMemoryKind=keyof typeof CONTACT_MEMORY_LABELS;
export type ContactMemory={at:number;kind:ContactMemoryKind;detail?:string};
export const CONTACT_MEMORY_LIMIT=16;
export type ContactBond={closeness:number;lastContact?:number;dailyCredit?:1|2|3;memories?:ContactMemory[]};
export function recordContactMemory(s:GameState,id:CloseContactId,role:CharacterId,kind:ContactMemoryKind,detail?:string){
 const at=Math.floor(gameMinutes(s.clock)),bond=(s.closeContacts??=initialCloseContacts()).bonds[id][role],list=bond.memories??[];
 if(list.length&&at<list[list.length-1].at)return;
 // Keep meaningful events, not a log of repeated clicks or the same activity all day.
 const day=Math.floor(at/1440);
 if(list.some(e=>Math.floor(e.at/1440)===day&&e.kind===kind&&e.detail===detail))return;
 bond.memories=[...list,{at,kind,...(detail?{detail}:{})}].slice(-CONTACT_MEMORY_LIMIT);
}
export function contactMemoryLabel(m:ContactMemory){return CONTACT_MEMORY_LABELS[m.kind]+(m.detail?' · '+m.detail:'');}
export type ContactBondMoment='phone'|'meeting'|'activity';
const CONTACT_CREDIT={phone:1,meeting:2,activity:3} as const;
// Best meaningful contact of the day, never a sum of repeat actions.
// Legacy lastContact implies the original one point was already credited.
export function recordContactBond(s:GameState,id:CloseContactId,role:CharacterId,moment:ContactBondMoment){
 const at=Math.floor(gameMinutes(s.clock)),bond=(s.closeContacts??=initialCloseContacts()).bonds[id][role];
 if(bond.lastContact!==undefined&&at<bond.lastContact)return 0;
 const sameDay=bond.lastContact!==undefined&&Math.floor(bond.lastContact/1440)===Math.floor(at/1440);
 const previous=sameDay?(bond.dailyCredit??1):0,credit=CONTACT_CREDIT[moment];
 const before=bond.closeness;
 bond.closeness=Math.min(100,before+Math.max(0,credit-previous));
 bond.lastContact=at;bond.dailyCredit=Math.max(previous,credit) as 1|2|3;
 return bond.closeness-before;
}
export function contactBondLabel(id:CloseContactId,value:number){
 if(id==='alinaMom')return value>=90?'Очень близкая семья':value>=65?'Близкая семья':'Родные';
 return value>=90?'Крепкая дружба':value>=65?'Близкие друзья':value>=40?'Друзья':'Знакомые';
}
export type LoanContact='vityok'|'sonya';
export type ContactLoan={id:number;role:CharacterId;amount:number;requestedAt:number;expiresAt:number;status:'offered'|'active'|'declined'|'expired'|'repaid';acceptedAt?:number;dueAt?:number;resolvedAt?:number};
export type CloseContactState={version:1;bonds:Record<CloseContactId,Record<CharacterId,ContactBond>>;loans?:Partial<Record<LoanContact,ContactLoan>>};
export function initialCloseContacts():CloseContactState{
 const bonds={} as CloseContactState['bonds'];
 for(const id of CLOSE_CONTACT_IDS){
  const p=contactProfile(id);
  bonds[id]={vlad:{closeness:p.circle==='vlad'?75:id==='alinaMom'?75:45},alina:{closeness:p.circle==='alina'?(id==='alinaMom'?95:75):45}};
 }
 return {version:1,bonds};
}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(o:Record<string,unknown>,allowed:readonly string[])=>Object.keys(o).every(k=>allowed.includes(k));
function validContactMemories(value:unknown){
 if(value===undefined)return true;
 if(!Array.isArray(value)||value.length>CONTACT_MEMORY_LIMIT)return false;
 let prev=-1;const unique=new Set<string>();
 return value.every(m=>{if(!object(m)||!keys(m,['at','kind','detail'])||typeof m.at!=='number'||!Number.isSafeInteger(m.at)||m.at<0||m.at<prev||typeof m.kind!=='string'||!Object.hasOwn(CONTACT_MEMORY_LABELS,m.kind)||m.detail!==undefined&&(typeof m.detail!=='string'||m.detail.length<1||m.detail.length>120))return false;
  const key=Math.floor(m.at/1440)+'|'+m.kind+'|'+(m.detail??'');if(unique.has(key))return false;unique.add(key);prev=m.at;return true;});
}
const validBond=(v:unknown)=>object(v)&&keys(v,['closeness','lastContact','dailyCredit','memories'])&&validContactMemories(v.memories)&&typeof v.closeness==='number'&&Number.isInteger(v.closeness)&&v.closeness>=0&&v.closeness<=100&&(v.lastContact===undefined||typeof v.lastContact==='number'&&Number.isSafeInteger(v.lastContact)&&v.lastContact>=0)&&(v.dailyCredit===undefined||(v.lastContact!==undefined&&(v.dailyCredit===1||v.dailyCredit===2||v.dailyCredit===3)));
export function validCloseContacts(v:unknown):v is CloseContactState{
 if(!object(v)||!keys(v,['version','bonds','loans'])||v.version!==1||!object(v.bonds)||!keys(v.bonds,CLOSE_CONTACT_IDS))return false;
 if(v.loans!==undefined&&!validLoans(v.loans))return false;
 const bonds=v.bonds;
 return CLOSE_CONTACT_IDS.every(id=>{const b=bonds[id];return object(b)&&keys(b,['vlad','alina'])&&validBond(b.vlad)&&validBond(b.alina);});
}

export const LOAN_TERMS={vityok:{role:'vlad',amounts:[1500,2500,3500],days:5},sonya:{role:'alina',amounts:[500,1000,1500],days:3}} as const;
export function isLoanContact(id:unknown):id is LoanContact{return id==='vityok'||id==='sonya';}
export function contactLoan(s:GameState,id:CloseContactId){return isLoanContact(id)?s.closeContacts?.loans?.[id]:undefined;}
function validLoans(value:unknown){
 if(!object(value)||!keys(value,['vityok','sonya']))return false;
 return Object.entries(value).every(([id,l])=>{
  if(!isLoanContact(id)||!object(l)||!keys(l,['id','role','amount','requestedAt','expiresAt','status','acceptedAt','dueAt','resolvedAt']))return false;
  const t=LOAN_TERMS[id],loan=l as unknown as ContactLoan;
  const date=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
  if(!date(loan.id)||loan.id<1||loan.role!==t.role||!(t.amounts as readonly number[]).includes(loan.amount)||!date(loan.requestedAt)||loan.expiresAt!==loan.requestedAt+1440)return false;
  if(loan.status==='offered')return loan.acceptedAt===undefined&&loan.dueAt===undefined&&loan.resolvedAt===undefined;
  if(loan.status==='declined'||loan.status==='expired')return loan.acceptedAt===undefined&&loan.dueAt===undefined&&date(loan.resolvedAt)&&loan.resolvedAt>=loan.requestedAt;
  if(loan.status!=='active'&&loan.status!=='repaid')return false;
  return date(loan.acceptedAt)&&loan.acceptedAt>=loan.requestedAt&&loan.acceptedAt<loan.expiresAt&&loan.dueAt===loan.acceptedAt+t.days*1440&&(loan.status==='active'?loan.resolvedAt===undefined:date(loan.resolvedAt)&&loan.resolvedAt>=loan.dueAt!);
 });
}
// An authored money-related message may create an offer, never a transaction.
export function offerContactLoan(s:GameState,id:CloseContactId,role:CharacterId,messageId:number,scenario:number){
 if(!isLoanContact(id)||LOAN_TERMS[id].role!==role||scenario!==2)return;
 const at=Math.floor(gameMinutes(s.clock)),old=contactLoan(s,id);
 if(old&&(old.status==='active'||old.status==='offered'||at-(old.resolvedAt??at)<7*1440))return;
 const t=LOAN_TERMS[id],contacts=s.closeContacts??=initialCloseContacts();
 (contacts.loans??={})[id]={id:messageId,role,amount:t.amounts[(s.clock.day+messageId)%t.amounts.length],requestedAt:at,expiresAt:at+1440,status:'offered'};
}
export function advanceContactLoans(s:GameState){
 const at=Math.floor(gameMinutes(s.clock));
 for(const id of ['vityok','sonya'] as const){
  const l=contactLoan(s,id);if(!l)continue;
  if(l.status==='offered'&&at>=l.expiresAt){l.status='expired';l.resolvedAt=at;}
  if(l.status==='active'&&at>=l.dueAt!){
   s.money+=l.amount;l.status='repaid';l.resolvedAt=at;
   addLedger(s,l.role,'income','loans',l.amount,'Возврат долга: '+contactProfile(id).name);
  }
 }
}
export type ContactLoanCommand={type:'contact_loan_answer';contact:LoanContact;id:number;accept:boolean};
export function applyContactLoan(source:GameState,role:CharacterId,c:Record<string,unknown>){
 if(!isLoanContact(c.contact)||typeof c.accept!=='boolean'||!Number.isSafeInteger(c.id))return {ok:false as const,reason:'Некорректный ответ на просьбу'};
 const old=contactLoan(source,c.contact),at=Math.floor(gameMinutes(source.clock));
 if(!old||old.role!==role||old.id!==c.id||old.status!=='offered'||at>=old.expiresAt)return {ok:false as const,reason:'Просьба уже недоступна'};
 if(c.accept&&source.money<old.amount)return {ok:false as const,reason:'Недостаточно денег в семейном бюджете'};
 const s=structuredClone(source),l=contactLoan(s,c.contact)!;
 if(c.accept){
  s.money-=l.amount;l.status='active';l.acceptedAt=at;l.dueAt=at+LOAN_TERMS[c.contact].days*1440;
  addLedger(s,role,'expense','loans',l.amount,'Деньги в долг: '+contactProfile(c.contact).name);
 }else{l.status='declined';l.resolvedAt=at;}
 s.revision++;return {ok:true as const,state:s};
}
