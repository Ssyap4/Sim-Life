import type {GameState,CharacterId} from './protocol';
import type {Contract,Profile,Project} from './flagship';
import {productRef} from './ownProducts';
import type {Incident,IncidentChoice} from './flagshipContent';
import {skillRank} from './education';
import {gameMinutes} from './life';
import {serviceAvailable} from './services';
export const DEV_STUDIO_PRICE=24000;
export const DEV_STUDIO_DEFAULT='Студия разработки';
export const DEV_STUDIO_REQUIREMENTS={completed:5,clients:3,trust:75,quality:80,reputation:70,technology:4,organization:2} as const;
export const DEV_STUDIO_EQUIPMENT={workstation:{name:'Мощная рабочая станция',price:11500,technology:5,detail:'Ускорение рабочих этапов с 18% до 25%.'},qa:{name:'Автоматизированный тестовый стенд',price:8500,technology:4,detail:'Первый и повторный прогоны занимают по 5 вместо 10 игровых минут.'}} as const;
export type DevStudioEquipment=keyof typeof DEV_STUDIO_EQUIPMENT;
export const isDevStudioEquipment=(id:unknown):id is DevStudioEquipment=>typeof id==='string'&&Object.hasOwn(DEV_STUDIO_EQUIPMENT,id);
export const DEV_STUDIO_EXPANSION_PRICE=26000;
export const DEV_STUDIO_EXPANSION_REQUIREMENTS={completed:2,organization:4,equipment:1} as const;
export const DEV_STUDIO_HIRE={frontend:{price:4000,taskPrice:550},qa:{price:3500,taskPrice:450}} as const;
export type DevStudio={name:string;foundedAt:number;completed:number;revenue:number;spent:number;equipment?:Partial<Record<DevStudioEquipment,true>>;expandedAt?:number;team?:Partial<Record<DevStudioSpecialist,true>>};
export const devStudioSpeed=(s:GameState)=>s.flagship.vlad.studio?.equipment?.workstation?25:18;
export const devStudioPreparationMinutes=(s:GameState,role:CharacterId,w:import('./devWorkspace').DevWorkspace|undefined,base:number)=>role==='vlad'&&s.world?.places?.vlad==='dev-studio'&&s.flagship?.vlad?.studio?.equipment?.qa&&w?Math.max(0,base-(w.tested?5:0)-(w.retested?5:0)):base;
export function devStudioEquipmentDenial(s:GameState,role:CharacterId,id:unknown){
 if(!isDevStudioEquipment(id))return 'Неизвестное оборудование';const d=s.flagship.vlad.studio;
 if(role!=='vlad'||!d||s.world.places.vlad!=='dev-studio')return 'Покупка доступна в собственной студии Влада';
 if(s.activeShifts.vlad||s.careers.residents.vlad.shift)return 'Сначала закончи рабочий этап';
 if(d.equipment?.[id])return 'Оборудование уже установлено';const q=DEV_STUDIO_EQUIPMENT[id];
 if(skillRank(s.education.characters.vlad.xp.technology).level<q.technology)return 'Технологии '+q.technology+' ур.';
 if(s.money<q.price)return 'Не хватает средств';
}
export type DevStudioCommand={type:'studio_open';name:string}|{type:'studio_rename';name:string;expectedName:string}|{type:'studio_buy';equipment:DevStudioEquipment}|{type:'studio_delegate';id:number;stage:number;specialist:DevStudioSpecialist}|{type:'studio_expand'}|{type:'studio_hire';specialist:DevStudioSpecialist};
export function normalizeDevStudioName(value:unknown):string|undefined{
 if(typeof value!=='string'||value.length>128||/[\p{C}\r\n]/u.test(value))return;
 const name=value.normalize('NFC').trim().replace(/ +/g,' ');if([...name].length<2||[...name].length>32||! /^(?:[\p{L}\p{N}])[\p{L}\p{M}\p{N} .&’'«»\-]*$/u.test(name))return;return name;
}
export function validDevStudio(p:Profile){
 const d=p.studio;if(d===undefined)return true;const int=(x:unknown,min:number,max:number)=>Number.isSafeInteger(x)&&Number(x)>=min&&Number(x)<=max;
 if(!d||typeof d!=='object')return false;
 if(d.expandedAt!==undefined&&!int(d.expandedAt,d.foundedAt,1e12))return false;
 if(d.team!==undefined&&(!d.team||typeof d.team!=='object'||Array.isArray(d.team)||d.expandedAt===undefined||!Object.entries(d.team).every(([k,v])=>isDevStudioSpecialist(k)&&v===true)))return false;
 const extra=(d.expandedAt===undefined?0:DEV_STUDIO_EXPANSION_PRICE)+Object.keys(d.team??{}).reduce((sum,k)=>sum+DEV_STUDIO_HIRE[k as DevStudioSpecialist].price,0);
 if(d.spent<DEV_STUDIO_PRICE+extra)return false;
 return !!d&&typeof d==='object'&&typeof d.name==='string'&&normalizeDevStudioName(d.name)===d.name&&int(d.foundedAt,0,1e12)&&int(d.completed,0,p.completed)&&int(d.revenue,0,1e14)&&int(d.spent,DEV_STUDIO_PRICE,1e14)&&(d.equipment===undefined||!!d.equipment&&typeof d.equipment==='object'&&!Array.isArray(d.equipment)&&Object.entries(d.equipment).every(([k,v])=>isDevStudioEquipment(k)&&v===true)&&d.spent>=DEV_STUDIO_PRICE+extra+Object.keys(d.equipment).reduce((sum,k)=>sum+DEV_STUDIO_EQUIPMENT[k as DevStudioEquipment].price,0));
}
export function devStudioProgress(s:GameState){
 const p=s.flagship.vlad,e=s.education.characters.vlad,q=DEV_STUDIO_REQUIREMENTS;
 return {completed:p.completed,clients:Object.values(p.clients??{}).filter(c=>c.completed>0&&c.trust>=q.trust&&c.lastQuality>=q.quality).length,reputation:p.reputation,technology:skillRank(e.xp.technology).level,organization:skillRank(e.xp.organization).level};
}
export function devStudioDenial(s:GameState,role:CharacterId,rename=false){
 if(role!=='vlad'||(s.world.places[role]!=='home'&&!(rename&&s.world.places[role]==='dev-studio'))||s.activeShifts[role]||s.careers.residents[role].shift)return 'Нужен свободный домашний компьютер Влада';
 if(s.world.places[role]!=='dev-studio'&&!serviceAvailable(s.billing,'internet',gameMinutes(s.clock)))return 'Нужен действующий интернет';
 const p=s.flagship.vlad;if(rename)return p.studio?undefined:'Сначала открой студию';
 if(p.studio)return 'Студия уже открыта';if(p.project)return 'Сначала закончи активный проект';
 const v=devStudioProgress(s),q=DEV_STUDIO_REQUIREMENTS;if(v.completed<q.completed||v.clients<q.clients||v.reputation<q.reputation||v.technology<q.technology||v.organization<q.organization)return 'Не выполнены условия открытия студии';
 if(s.money<DEV_STUDIO_PRICE)return 'Не хватает средств';
}
export const DEV_STUDIO_TEAM={frontend:{name:'Михаил',role:'Разработчик интерфейсов',price:950,skill:'organization',level:3,jobs:['vibeSite'],minutes:25,quality:2,detail:'Подготовит компоненты и адаптивную вёрстку.'},qa:{name:'Дарья',role:'QA-инженер',price:800,skill:'organization',level:3,jobs:['automation','gameFix','vibeBot'],minutes:20,quality:4,detail:'Разберёт крайние случаи и подготовит замечания к сборке.'}} as const;
export type DevStudioSpecialist=keyof typeof DEV_STUDIO_TEAM;
export type DevStudioHelp={stage:number;specialist:DevStudioSpecialist;inHouse?:true};
export const isDevStudioSpecialist=(id:unknown):id is DevStudioSpecialist=>typeof id==='string'&&Object.hasOwn(DEV_STUDIO_TEAM,id);
export function validDevStudioHelp(p:Profile,c:Contract,a:Project){const h=a.studioHelp;if(h===undefined)return true;return !!p.studio&&(isDevStudioContract(c.id)||!!productRef(c.id)&&h?.inHouse===true)&&!!h&&typeof h==='object'&&h.stage===a.scores.length&&isDevStudioSpecialist(h.specialist)&&(DEV_STUDIO_TEAM[h.specialist].jobs as readonly string[]).includes(c.stages[h.stage]?.job)&&(h.inHouse===undefined||h.inHouse===true&&p.studio.team?.[h.specialist]===true)&&a.spent>=(h.inHouse?DEV_STUDIO_HIRE[h.specialist].taskPrice:DEV_STUDIO_TEAM[h.specialist].price);}
export function devStudioHelpEffects(a:Project|null|undefined){const h=a?.studioHelp;return h&&isDevStudioSpecialist(h.specialist)?{minutes:DEV_STUDIO_TEAM[h.specialist].minutes,quality:DEV_STUDIO_TEAM[h.specialist].quality}:{minutes:0,quality:0};}
export const devStudioHirePayback=(id:DevStudioSpecialist)=>Math.ceil(DEV_STUDIO_HIRE[id].price/(DEV_STUDIO_TEAM[id].price-DEV_STUDIO_HIRE[id].taskPrice));
export function devBusinessOverview(p:Profile){
 const products=Object.values(p.products??{}).filter(x=>x!==undefined),active=p.project;
 const clientRevenue=p.studio?.revenue??0,clientSpent=(p.studio?.spent??0)+(active&&isDevStudioContract(active.contract)?active.spent:0);
 const abandonedProductSpent=p.abandonedProductSpent??0,productRevenue=products.reduce((n,x)=>n+x.revenue,0),productSpent=abandonedProductSpent+products.reduce((n,x)=>n+x.invested,0)+(active&&productRef(active.contract)?active.spent:0);
 return {clientRevenue,clientSpent,productRevenue,productSpent,abandonedProductSpent,live:products.filter(x=>x.status==='live').length,sales:products.reduce((n,x)=>n+x.sales,0),net:clientRevenue+productRevenue-clientSpent-productSpent};
}
export const devStudioTaskPrice=(s:GameState,id:DevStudioSpecialist)=>s.flagship.vlad.studio?.team?.[id]?DEV_STUDIO_HIRE[id].taskPrice:DEV_STUDIO_TEAM[id].price;
export const devStudioExpansionProgress=(s:GameState)=>({completed:s.flagship.vlad.studio?.completed??0,organization:skillRank(s.education.characters.vlad.xp.organization).level,equipment:Object.values(s.flagship.vlad.studio?.equipment??{}).filter(Boolean).length});
export function devStudioExpansionDenial(s:GameState,role:CharacterId){
 const d=s.flagship.vlad.studio;if(role!=='vlad'||!d||s.world.places.vlad!=='dev-studio')return 'Нужна собственная студия Влада';
 if(s.activeShifts.vlad||s.careers.residents.vlad.shift||s.flagship.vlad.project)return 'Сначала закончи текущий проект';
 if(d.expandedAt!==undefined)return 'Командная зона уже открыта';const p=devStudioExpansionProgress(s),q=DEV_STUDIO_EXPANSION_REQUIREMENTS;
 if(p.completed<q.completed||p.organization<q.organization||p.equipment<q.equipment)return 'Не выполнены условия расширения';
 if(s.money<DEV_STUDIO_EXPANSION_PRICE)return 'Не хватает средств';
}
export function devStudioHireDenial(s:GameState,role:CharacterId,id:unknown){
 const d=s.flagship.vlad.studio;if(!isDevStudioSpecialist(id))return 'Неизвестный специалист';
 if(role!=='vlad'||!d||d.expandedAt===undefined||s.world.places.vlad!=='dev-studio')return 'Сначала оборудуй командную зону';
 if(s.activeShifts.vlad||s.careers.residents.vlad.shift||s.flagship.vlad.project)return 'Сначала закончи текущий проект';
 if(d.team?.[id])return 'Специалист уже в команде';const second=Object.values(d.team??{}).filter(Boolean).length>0;
 if(second&&(d.completed<3||skillRank(s.education.characters.vlad.xp.organization).level<5))return 'Второе место: 3 крупных проекта и организация 5 ур.';
 if(s.money<DEV_STUDIO_HIRE[id].price)return 'Не хватает средств';
}
export function devStudioHelpDenial(s:GameState,role:CharacterId,c:Contract|undefined,id:unknown){
 const p=s.flagship.vlad,a=p.project;if(!isDevStudioSpecialist(id))return 'Неизвестный специалист';
 if(role!=='vlad'||!p.studio||s.world.places.vlad!=='dev-studio')return 'Нужна собственная студия Влада';
 if(!a||!c||a.contract!==c.id||!isDevStudioContract(c.id)&&!productRef(c.id))return 'Помощь доступна для крупного проекта или собственного продукта';
 if(productRef(c.id)&&!p.studio.team?.[id])return 'Для собственных продуктов нужен закреплённый партнёр';
 if(s.activeShifts.vlad||s.careers.residents.vlad.shift)return 'Сначала закончи смену';
 if(isDevStudioContract(c.id)&&a.scores.length===1&&a.decision===undefined)return 'Согласуй условия с клиентом';
 if(a.studioHelp)return 'Помощь на этот этап уже оплачена';
 const q=DEV_STUDIO_TEAM[id];if(!(q.jobs as readonly string[]).includes(c.stages[a.scores.length]?.job))return 'Специализация не подходит текущему этапу';
 if(skillRank(s.education.characters.vlad.xp[q.skill]).level<q.level)return 'Организация '+q.level+' ур.';
 if(s.money<devStudioTaskPrice(s,id))return 'Не хватает средств';
}
export const DEV_STUDIO_CONTRACTS:Contract[]=[
 {id:'studio-clinic',owner:'vlad',client:'Сеть клиник «Вектор»',title:'Платформа записи для сети клиник',brief:'Единый календарь филиалов, роли персонала, защита от дублей и восстановление после потери связи.',pay:27500,days:5,unlock:5,stages:[{title:'Права и сценарии персонала',job:'automation'},{title:'Общий календарь',job:'vibeSite'},{title:'Очередь запросов после сбоя',job:'vibeBot'},{title:'Приёмка на тестовом стенде',job:'gameFix'}]},
 {id:'studio-market',owner:'vlad',client:'Маркетплейс «Север»',title:'Кабинет продавца и аналитика',brief:'Витрина, безопасный импорт отчётов, отмены и корректная финансовая сверка.',pay:32000,days:6,unlock:6,stages:[{title:'Мобильный кабинет',job:'vibeSite'},{title:'Импорт старых записей',job:'automation'},{title:'Отмены и возвраты',job:'vibeBot'},{title:'Сверка финансов',job:'automation'}]},
 {id:'studio-world',owner:'vlad',client:'Команда «Острова»',title:'Кооперативный игровой вертикальный срез',brief:'Общий мир, восстановление сессии, согласованный инвентарь и мобильный бюджет ресурсов.',pay:39000,days:7,unlock:7,stages:[{title:'Контракт состояния игроков',job:'gameFix'},{title:'Восстановление соединения',job:'gameFix'},{title:'Совместные операции',job:'automation'},{title:'Мобильная оптимизация',job:'gameFix'},{title:'Приёмка и восстановление сохранения',job:'gameFix'}]},
];
export const isDevStudioContract=(id:unknown)=>DEV_STUDIO_CONTRACTS.some(c=>c.id===id);
const choice=(label:string,quality:number,cost:number,extraMinutes:number,payPercent:number,extraHours:number,feedback:string):IncidentChoice=>({label,quality,cost,extraMinutes,payPercent,extraHours,feedback});
export const DEV_STUDIO_INCIDENTS:Record<string,Incident>={
 'studio-clinic':{prompt:'Филиал хочет отдельные роли администратора и ограничение доступа к чужим записям. Первоначальный объём предусматривал только общий календарь.',choices:[choice('Согласовать ограниченный первый релиз',4,0,0,-3,0,'Клиент принимает первый релиз с разделением доступа и планом дальнейшего развития.'),choice('Расширить матрицу ролей и проверку доступа',8,900,720,8,1,'Согласовано расширение объёма и отдельная приёмка прав.'),choice('Выделить отдельный пилотный филиал',6,250,360,0,0,'Пилотный филиал поможет проверить правила перед общим запуском.')]},
 'studio-market':{prompt:'Старые отчёты содержат несовместимые строки. Заказчик хочет перенести историю без потери возвратов.',choices:[choice('Импортировать только проверенные записи',5,0,0,-4,0,'Клиент согласовал отчёт об исключённых строках.'),choice('Добавить проверяемый преобразователь данных',8,1200,720,9,1,'Утверждены дополнительная проверка и бюджет импорта.'),choice('Вынести старые отчёты в отдельный архив',6,350,360,0,0,'Архив остаётся доступен, новые данные проходят проверку.')]},
 'studio-world':{prompt:'На слабом телефоне совместная сцена не укладывается в бюджет загрузки. Команда предлагает вырезать часть механик.',choices:[choice('Сократить только необязательный декор',5,0,0,0,0,'Основные механики сохранены; визуальный объём уменьшен.'),choice('Добавить профили ресурсов и регрессионный прогон',8,1400,720,8,1,'Согласован дополнительный цикл мобильной оптимизации.'),choice('Разделить демо на две лёгкие зоны',6,400,360,2,0,'Команда согласовала разделение сцены без удаления совместных действий.')]},
};
