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
 kuzya:{name:'Кузя',circle:'vlad',kind:'friend',personality:'Умный, любит глубокие разговоры, технологии и весёлую компанию',work:'Сборка и тестирование дронов',topics:['Игровая индустрия','Игры на ПК и приставках','Технологии','Дроны','Разработка игр','Глубокие разговоры'],activities:['talk','coop','drinks','hookah','nature'],initiative:'medium',look:{hair:'Средняя длина с небольшой чёлкой',clothes:'Худи, джинсы или повседневные штаны, кеды',details:'Лицо обычной полноты, не худощавое'}},
 yura:{name:'Юра',circle:'vlad',kind:'friend',personality:'Семьянин, с чувством юмора; жена и маленький ребёнок',work:'Сбербанк — обслуживание и ремонт банкоматов',topics:['Семья и ребёнок','Рабочие истории','Последние новости','Рэп','Хип-хоп','Соревновательные игры'],activities:['talk','competition'],initiative:'medium',look:{hair:'Очень короткая стрижка под 0.3',clothes:'Футболка, спортивные штаны, кеды',details:'Высокий, худое лицо'}},
 vityok:{name:'Витёк',circle:'vlad',kind:'friend',personality:'Беззаботный, компанейский, любит простые разговоры и угар',work:'Безработный',topics:['Весёлые истории','Посиделки','Кооперативные игры','Деньги в долг'],activities:['talk','drinks','hookah','coop'],initiative:'veryHigh',look:{clothes:'Олимпийка и спортивные штаны с тремя полосками',details:'Тощий, худое лицо'},overnight:true,loanRequests:true},
 vanya:{name:'Ваня',circle:'vlad',kind:'friend',personality:'Общительный, любит трендовый юмор и выезды компанией',topics:['Мемы и тренды','Красивые девушки','Работа','Заработок и развитие дохода','Последние события'],activities:['talk','drinks','hookah','nature','club','cafe','entertainment'],initiative:'high',look:{hair:'Короткий фейд как у Влада, чёрные волосы',clothes:'Олимпийка, джинсы, кеды',details:'Высокий, одного роста с Юрой'}},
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
export type GuestDogCare='pet'|'play'|'feed'|'brush'|'treat'|'bathe';
export const MOM_DOG_CARE=['pet','play','feed','brush','treat','bathe'] as const satisfies readonly GuestDogCare[];
// Capability and need checks for the future visit scheduler, not an action executor.
// Actual mutation must pass through the pet task system after guest arrival.
export function guestDogCareDenial(state:GameState,id:CloseContactId,action:string,atHome:boolean):string|undefined{
 if(id!=='alinaMom'||!MOM_DOG_CARE.some(a=>a===action))return 'Действие недоступно гостю';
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
export type ContactBond={closeness:number;lastContact?:number};
export type CloseContactState={version:1;bonds:Record<CloseContactId,Record<CharacterId,ContactBond>>};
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
const validBond=(v:unknown)=>object(v)&&keys(v,['closeness','lastContact'])&&typeof v.closeness==='number'&&Number.isInteger(v.closeness)&&v.closeness>=0&&v.closeness<=100&&(v.lastContact===undefined||typeof v.lastContact==='number'&&Number.isSafeInteger(v.lastContact)&&v.lastContact>=0);
export function validCloseContacts(v:unknown):v is CloseContactState{
 if(!object(v)||!keys(v,['version','bonds'])||v.version!==1||!object(v.bonds)||!keys(v.bonds,CLOSE_CONTACT_IDS))return false;
 const bonds=v.bonds;
 return CLOSE_CONTACT_IDS.every(id=>{const b=bonds[id];return object(b)&&keys(b,['vlad','alina'])&&validBond(b.vlad)&&validBond(b.alina);});
}
