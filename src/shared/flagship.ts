import {careerIncidentVariant,hasCareerIncidentVariant} from './careerIncidents123';
import type {CharacterId,GameState} from './protocol';
import {DEV_STUDIO_CONTRACTS,DEV_STUDIO_INCIDENTS,isDevStudioContract,validDevStudio,validDevStudioHelp,type DevStudioHelp,type DevStudio,type DevStudioCommand} from './devStudio';
import {customProductContract,PRODUCT_CONTRACTS,productRef,validProducts,type Products,type ProductCommand} from './ownProducts';
import {validHairConsultation,validHairRecord,type HairConsultation,type HairAction} from './hairConsultation';
import {validWorkspace,type DevWorkspace,type DevAction} from './devWorkspace';
import {SPECIALTY_CONTRACTS} from './professionalSpecialties';
import {FOLLOWUPS,clientGate,clientKey,CLIENTS,type ClientRecord} from './flagshipClients';
import {missingProjectSkills,missingProjectCertificates} from './flagshipSkills';
import {EXPANDED_CONTRACTS,INCIDENTS} from './flagshipContent';
import type {HomeJobId} from './jobs';
export type Stage = {title:string;job:HomeJobId};
export type Contract = {id:string;owner:CharacterId;client:string;title:string;brief:string;pay:number;days:number;unlock:number;stages:Stage[]};
const stage=(title:string,job:HomeJobId):Stage=>({title,job});
export const CONTRACTS:Contract[]=[
 {id:'coffee-site',owner:'vlad',client:'Кофейня «Зёрна»',title:'Сайт кофейни',brief:'Меню, мобильная версия и форма бронирования. Владелец ценит понятный интерфейс.',pay:6800,days:2,unlock:0,stages:[stage('Прототип и меню','vibeSite'),stage('Форма и проверка телефонов','vibeSite')]},
 {id:'pet-bot',owner:'vlad',client:'Зоомагазин «Лапки»',title:'Бот для заказов',brief:'Каталог, корзина и уведомления без повторных заказов.',pay:7500,days:2,unlock:0,stages:[stage('Сценарии диалога','vibeBot'),stage('Проверка оформления','vibeBot')]},
 {id:'game-demo',owner:'vlad',client:'Студия «Пиксель»',title:'Игровой прототип',brief:'Починить сохранения, управление и подготовить демонстрационную сборку.',pay:11200,days:3,unlock:1,stages:[stage('Разбор прототипа','gameFix'),stage('Исправление сохранений','gameFix'),stage('Регрессионная проверка','gameFix')]},
 {id:'booking-app',owner:'vlad',client:'Салон «Линия»',title:'Приложение записи',brief:'Календарь, напоминания, отмена и защита от двойной записи.',pay:13000,days:3,unlock:2,stages:[stage('Интерфейс календаря','vibeSite'),stage('Уведомления','vibeBot'),stage('Проверка расписания','automation')]},
 {id:'shop-report',owner:'vlad',client:'Магазин «Склад 24»',title:'Автоматизация магазина',brief:'Собрать отчёты и сверить остатки без потери данных.',pay:15500,days:4,unlock:3,stages:[stage('Схема данных','automation'),stage('Интерфейс отчёта','vibeSite'),stage('Обработка ошибок','automation'),stage('Сдача и документация','automation')]},
 {id:'cozy-game',owner:'vlad',client:'Инди-команда «Маяк»',title:'Уютная игра — вертикальный срез',brief:'Небольшой игровой мир, сохранение, мобильная стабильность и релизная проверка.',pay:19000,days:4,unlock:4,stages:[stage('План механик','gameFix'),stage('Игровая сборка','gameFix'),stage('Стабильность','automation'),stage('Приёмка демо','gameFix')]},
 {id:'care-first',owner:'alina',client:'Екатерина',title:'Первичная консультация',brief:'Клиентка хочет понять причины неудовлетворённости внешним видом волос и выбрать реалистичную цель ухода.',pay:6500,days:2,unlock:0,stages:[stage('Анкета и ожидания','hairConsult'),stage('Индивидуальная памятка','hairConsult')]},
 {id:'care-course',owner:'alina',client:'Ученица Мария',title:'Первый учебный модуль',brief:'Подготовить понятное занятие и обратную связь для начинающего мастера.',pay:7200,days:2,unlock:0,stages:[stage('Программа занятия','hairLesson'),stage('Разбор учебных примеров','hairLesson')]},
 {id:'care-color',owner:'alina',client:'Ольга',title:'План ухода за окрашенными волосами',brief:'Согласовать ожидания, бюджет и домашний косметический уход без обещаний чудесного восстановления.',pay:10900,days:3,unlock:1,stages:[stage('История ухода','hairConsult'),stage('Подбор игровой программы','hairConsult'),stage('Контрольный разговор','hairConsult')]},
 {id:'care-team',owner:'alina',client:'Салон «Ирис»',title:'Обучение команды салона',brief:'Создать серию занятий по консультациям, коммуникации и контролю качества.',pay:12800,days:3,unlock:2,stages:[stage('Запрос команды','hairConsult'),stage('Учебный материал','hairLesson'),stage('Обратная связь','hairLesson')]},
 {id:'care-return',owner:'alina',client:'Анна',title:'Долгосрочное сопровождение',brief:'Несколько встреч, корректировка ожиданий и аккуратное ведение истории клиента.',pay:15000,days:4,unlock:3,stages:[stage('Знакомство','hairConsult'),stage('План ухода','hairConsult'),stage('Разбор наблюдений','hairConsult'),stage('Итоговая памятка','hairConsult')]},
 {id:'care-master',owner:'alina',client:'Школа «Форма»',title:'Авторский учебный курс',brief:'Разработать программу для мастеров, задания, примеры и итоговый разбор.',pay:18200,days:4,unlock:4,stages:[stage('Структура курса','hairLesson'),stage('Учебные кейсы','hairLesson'),stage('Разбор вопросов','hairConsult'),stage('Финальный модуль','hairLesson')]},
 ...EXPANDED_CONTRACTS,
];
export const APPROACHES=[
 {label:'Практичный вариант',cost:0,quality:65},
 {label:'Тщательная проверка',cost:0,quality:80},
 {label:'Дополнительные ресурсы',cost:450,quality:88},
] as const;
export type Approach=0|1|2;
export const stageApproaches:Partial<Record<HomeJobId,readonly [string,string,string]>>={
 vibeSite:['Готовые компоненты','Детально проверить адаптивность','Платные компоненты и инструменты'],
 vibeBot:['Собрать базовый сценарий','Разобрать ветвления и сбои','Подключить тестовый стенд'],
 gameFix:['Локальная правка','Воспроизвести и перепроверить','Дополнительные средства отладки'],
 automation:['Типовая автоматизация','Проверить крайние случаи','Платные инструменты проверки'],
 hairConsult:['Краткий разбор запроса','Подробно уточнить историю и ожидания','Индивидуальные учебные материалы'],
 hairLesson:['Основная программа','Подробный разбор примеров','Дополнительные материалы занятия'],
};
export type StageMark={id:number;stage:number;approach:Approach};
export type Project={id:number;contract:string;accepted:number;deadline:number;scores:number[];spent:number;incidentVariant?:1;decision?:number;workspace?:DevWorkspace;hair?:HairConsultation;studioHelp?:DevStudioHelp};
export type Result={id:number;contract:string;finished:number;quality:number;pay:number;spent:number;cancelled:boolean;incidentVariant?:1;decision?:number};
export type Profile={nextId:number;completed:number;reputation:number;project:Project|null;history:Result[];clients?:Record<string,ClientRecord>;products?:Products;abandonedProductSpent?:number;studio?:DevStudio};
export type FlagshipState=Record<CharacterId,Profile>;
export const initialFlagship=():FlagshipState=>{
 const p=():Profile=>({nextId:1,completed:0,reputation:50,project:null,history:[],clients:{}});return {vlad:p(),alina:p()};
};
export const ALL_CONTRACTS=[...CONTRACTS,...FOLLOWUPS.map(f=>f.contract),...SPECIALTY_CONTRACTS,...DEV_STUDIO_CONTRACTS];
export const contractById=(id:unknown)=>ALL_CONTRACTS.find(c=>c.id===id)??PRODUCT_CONTRACTS.find(c=>c.id===id)??customProductContract(id);
export const reputationNeeded=(c:Contract)=>c.unlock>=2?50+(c.unlock-1)*3:0;
export const candidateContracts=(s:GameState,r:CharacterId,now:number)=>ALL_CONTRACTS.filter(c=>c.owner===r&&(!isDevStudioContract(c.id)||!!s.flagship.vlad.studio)&&c.unlock<=s.flagship[r].completed&&reputationNeeded(c)<=s.flagship[r].reputation&&clientGate(s.flagship[r],c.id,now)&&!s.flagship[r].history.some(h=>h.contract===c.id&&now-h.finished<2880));
export const availableContracts=(s:GameState,r:CharacterId,now:number)=>candidateContracts(s,r,now).filter(c=>missingProjectSkills(s.education.characters[r],c.id).length===0&&missingProjectCertificates(s.education.characters[r],c.id).length===0);
const allIncidents={...INCIDENTS,...DEV_STUDIO_INCIDENTS};
export const incidentFor=(a:Project)=>{const base=allIncidents[a.contract];return base&&a.incidentVariant===1?careerIncidentVariant(a.contract,base):base;};
export const nextIncidentVariant=(p:Profile,id:string):1|undefined=>{const last=[...p.history].reverse().find(h=>h.contract===id&&!h.cancelled);return hasCareerIncidentVariant(id)&&last&&last.incidentVariant!==1?1:undefined;};
const validIncidentVariant=(a:{contract:string;incidentVariant?:1})=>a.incidentVariant===undefined||a.incidentVariant===1&&hasCareerIncidentVariant(a.contract)&&!!allIncidents[a.contract];
export const chosenIncident=(a:Project)=>a.decision===undefined?undefined:incidentFor(a)?.choices[a.decision];
export const pendingIncident=(a:Project)=>a.scores.length===1&&a.decision===undefined?incidentFor(a):undefined;
export type FlagshipCommand=DevStudioCommand|ProductCommand|HairAction|{type:'flagship_dev';id:number;stage:number;action:DevAction}|{type:'flagship_decide';id:number;choice:number}|{type:'flagship_accept';contract:string}|{type:'flagship_cancel';id:number}|{type:'job_start';job:HomeJobId;device:import('./computer').ComputerDevice;flagship:StageMark};
const integer=(v:unknown,min:number,max:number)=>Number.isSafeInteger(v)&&Number(v)>=min&&Number(v)<=max;
export function validFlagship(value:unknown):value is FlagshipState{
 if(!value||typeof value!=='object')return false;
 const s=value as FlagshipState;
 return (['vlad','alina'] as const).every(r=>{
 const p=s[r];if(!p||!integer(p.nextId,1,1e9)||!integer(p.completed,0,1e9)||!integer(p.reputation,0,100)||!Array.isArray(p.history)||p.history.length>40)return false;
 if(r==='vlad'&&p.abandonedProductSpent!==undefined&&!integer(p.abandonedProductSpent,0,1e14)||r==='alina'&&p.abandonedProductSpent!==undefined)return false;
  if(r==='vlad'?(!validProducts(p.products,p.project)||!validDevStudio(p)||!p.studio&&(isDevStudioContract(p.project?.contract)||p.history.some(h=>isDevStudioContract(h?.contract)))):p.studio!==undefined||p.products!==undefined||!!productRef(p.project?.contract))return false;
 const owner=(id:string)=>!productRef(id)&&contractById(id)?.owner===r;
 if(p.clients!==undefined&&(!p.clients||typeof p.clients!=='object'||Array.isArray(p.clients)||Object.keys(p.clients).length>ALL_CONTRACTS.length||!Object.entries(p.clients).every(([key,v])=>owner(key)&&clientKey(key)===key&&Object.hasOwn(CLIENTS,key)&&v&&integer(v.trust,0,100)&&integer(v.completed,0,1e9)&&integer(v.cancelled,0,1e9)&&integer(v.totalPaid,0,1e14)&&integer(v.lastAt,0,1e12)&&integer(v.lastQuality,0,100)&&typeof v.lastReview==='string'&&v.lastReview.length<=400&&validHairRecord(key,v.hair,v.completed))))return false;
 if(!p.history.every(h=>h&&owner(h.contract)&&validIncidentVariant(h)&&integer(h.id,1,p.nextId-1)&&integer(h.finished,0,1e12)&&integer(h.quality,0,100)&&integer(h.pay,0,50000)&&integer(h.spent,0,1e9)&&typeof h.cancelled==='boolean'&&(h.decision===undefined||!!allIncidents[h.contract]&&integer(h.decision,0,allIncidents[h.contract].choices.length-1))))return false;
 const a=p.project;if(a===null)return true;
 const c=a&&contractById(a.contract);return !!c&&c.owner===r&&validIncidentVariant(a)&&integer(a.id,1,p.nextId-1)&&integer(a.accepted,0,1e12)&&(a.decision===undefined||!!allIncidents[a.contract]&&integer(a.decision,0,allIncidents[a.contract].choices.length-1)&&Array.isArray(a.scores)&&a.scores.length>=1)&&a.deadline===a.accepted+c.days*1440+(chosenIncident(a)?.extraMinutes??0)&&Array.isArray(a.scores)&&a.scores.length<c.stages.length&&(!allIncidents[a.contract]||a.scores.length<=1||a.decision!==undefined)&&a.scores.every(q=>integer(q,0,100))&&integer(a.spent,0,1e9)&&validWorkspace(c,a)&&validHairConsultation(c,a)&&validDevStudioHelp(p,c,a);
 });
}
export function validStageMark(s:FlagshipState|undefined,r:CharacterId,job:unknown,mark:unknown):mark is StageMark{
 if(!s||!mark||typeof mark!=='object')return false;
 const m=mark as StageMark,a=s[r].project,c=contractById(a?.contract);
 return !!a&&!!c&&m.id===a.id&&m.stage===a.scores.length&&!pendingIncident(a)&&c.stages[m.stage]?.job===job&&integer(m.approach,0,2);
}
