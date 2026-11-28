import {validMarket,UPDATE_FOCUSES,FOCUS_LABELS,focusTopic,type Market,type UpdateFocus} from './productMarket';
import type {Contract,Project} from './flagship';
import {skillRank,type EducationProfile,type SkillId} from './education';
export const PRODUCT_IDEAS={
 'pet-app':{title:'Лапки · ежедневник питомцев',kind:'Приложение',brief:'Кормление, прогулки и заметки о питомцах.',feature:'Напоминания и история ухода',cost:2400,extra:1100,prices:[149,249,399],demand:8,skill:2,experience:1,modules:['layout','pet','notify']},
 'budget-tool':{title:'Домашний баланс',kind:'Приложение',brief:'Категории расходов, накопления и отчёты.',feature:'Экспорт и семейные цели',cost:3400,extra:1500,prices:[199,349,499],demand:7,skill:3,experience:2,modules:['layout','report','save']},
 'cozy-pets':{title:'Куборь и Симба',kind:'Уютная игра',brief:'Уход за питомцами, маленький дом и сохранения.',feature:'Дополнительные занятия питомцев',cost:5500,extra:2200,prices:[249,399,599],demand:10,skill:4,experience:3,modules:['pet','save','perf']},
 'cozy-coop':{title:'Наш уютный мир',kind:'Кооперативная игра',brief:'Два игрока, совместные занятия и общий мир.',feature:'Общий инвентарь и восстановление сессии',cost:8500,extra:3200,prices:[399,599,799],demand:8,skill:6,experience:5,modules:['sync','order','perf']},
} as const;
export type ProductId=keyof typeof PRODUCT_IDEAS;
export const isProductId=(x:unknown):x is ProductId=>typeof x==='string'&&Object.hasOwn(PRODUCT_IDEAS,x);
export type Product={feature:0|1;price:number;status:'building'|'ready'|'live'|'retired';quality:number;version:number;invested:number;revenue:number;sales:number;publishedAt:number;lastDay:number;lastUpdateAt:number;lastSales:number;promoUntil:number;promotedAt:number;review:string;market?:Market};
export type Products=Partial<Record<ProductId,Product>>;
export type ProductCommand={type:'product_create';idea:ProductId;feature:0|1;price:number}|{type:'product_publish'|'product_promote'|'product_retire';idea:ProductId}|{type:'product_update';idea:ProductId;focus?:UpdateFocus};
export const productContractId=(id:ProductId,update=false,feature:0|1=0,focus:UpdateFocus='stability')=>'own:'+id+(update?':update'+(focus==='stability'?'':'-'+focus):feature?':plus':'');
export function productRef(id:unknown){if(typeof id!=='string')return;const [prefix,idea,suffix,...rest]=id.split(':');if(prefix==='own'&&isProductId(idea)&&!rest.length&&(suffix===undefined||suffix==='update'||suffix==='update-content'||suffix==='update-ease'||suffix==='plus'))return {idea,update:!!suffix&&suffix.startsWith('update'),focus:(suffix==='update-content'?'content':suffix==='update-ease'?'ease':'stability') as UpdateFocus,feature:suffix==='plus'?1:0};}
export const PRODUCT_CONTRACTS:Contract[]=Object.entries(PRODUCT_IDEAS).flatMap(([key,s])=>{
 const id=key as ProductId,game=s.kind.includes('игра');
 const base:Contract={id:productContractId(id),owner:'vlad',client:'Собственный продукт',title:s.title,brief:s.brief,pay:0,days:10,unlock:0,stages:[{title:'Прототип и основная механика',job:game?'gameFix':'vibeSite'},{title:'Реализация функционала',job:game?'gameFix':'automation'},{title:'Проверка релизной сборки',job:'gameFix'}]};return [base,{...base,id:productContractId(id,false,1),brief:s.brief+' Дополнение: '+s.feature,stages:[...base.stages.slice(0,2),{title:s.feature,job:game?'gameFix':'automation'},base.stages[2]]},...UPDATE_FOCUSES.map(focus=>({id:productContractId(id,true,0,focus),owner:'vlad',client:'Собственный продукт',title:s.title+' · '+FOCUS_LABELS[focus],brief:'Пожелания аудитории: '+focusTopic(id,focus),pay:0,days:10,unlock:0,stages:[{title:FOCUS_LABELS[focus]+' · '+focusTopic(id,focus),job:focus==='ease'?'vibeSite':focus==='content'&&!game?'automation':'gameFix'},{title:'Проверка обновления',job:'automation'}]}))] as Contract[];
});
export function productNeeds(p:EducationProfile,completed:number,id:ProductId,feature:0|1){
 const s=PRODUCT_IDEAS[id],needs:string[]=[];
 if(completed<s.experience)needs.push('Сдать заказов '+completed+'/'+s.experience);
 const required:Partial<Record<SkillId,number>>={technology:s.skill+(feature?1:0),...(id==='cozy-coop'?{logic:4}:id==='budget-tool'?{logic:2}: {})};
 for(const [k,n] of Object.entries(required)){const level=skillRank(p.xp[k as SkillId]).level;if(level<n)needs.push(({technology:'Технологии',logic:'Логика'} as Record<string,string>)[k]+' '+level+'/'+n+' ур.');}
 if(id==='cozy-coop'&&!p.certificates.includes('network-dev'))needs.push('Сертификат сетевого разработчика');
 return needs;
}
export function productDemand(id:ProductId,p:Product,day:number){
 if(p.status!=='live'||day<=Math.floor(p.publishedAt/1440))return 0;
 const s=PRODUCT_IDEAS[id],age=day-Math.floor(p.lastUpdateAt/1440);
 if(age<=0)return 0;
 const fade=Math.max(0,1-(age-1)/18),quality=Math.pow(Math.max(0,(p.quality-45)/45),1.3);
 const priceFactor=p.price===s.prices[0]?1.3:p.price===s.prices[1]?1:.64;
 const variation=[.8,1.1,.95,1.2,.9][(day+id.length)%5];
 const addressed=p.market?.updates.at(-1);const response=addressed?.version===p.version?1+Math.min(.15,addressed.resolved*.025):1;
 return Math.max(0,Math.floor(s.demand*fade*quality*priceFactor*(p.feature?1.2:1)*(day*1440<=p.promoUntil&&day*1440>p.promotedAt?1.6:1)*variation*response));
}
export function productReview(p:Product){return p.quality>=90?'Удобно и стабильно, ждём новых возможностей.':p.quality>=75?'Хорошая идея, хотелось бы ещё немного полировки.':p.quality>=60?'Есть полезные функции, но встречаются недочёты.':'Пока сыровато, ждём исправления.';}
const int=(x:unknown,min:number,max:number)=>Number.isSafeInteger(x)&&Number(x)>=min&&Number(x)<=max;
export function validProducts(value:unknown,project:Project|null){
 const ref=productRef(project?.contract);
 if(value===undefined)return !ref;
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const rows=value as Products;
 if(ref&&(!rows[ref.idea]||rows[ref.idea]!.status!==(ref.update?'live':'building')||!ref.update&&rows[ref.idea]!.feature!==ref.feature))return false;
 return Object.entries(rows).every(([id,p])=>isProductId(id)&&p&&validMarket(p,ref?.idea===id&&ref.update)&&(ref?.idea!==id||!ref.update||ref.focus===(p.market?.pending??'stability'))&&['building','ready','live','retired'].includes(p.status)&&[0,1].includes(p.feature)&&PRODUCT_IDEAS[id].prices.some(n=>n===p.price)&&int(p.quality,0,100)&&int(p.version,0,3)&&int(p.invested,0,1e9)&&int(p.revenue,0,1e12)&&int(p.sales,0,1e9)&&p.revenue===p.sales*p.price&&int(p.publishedAt,0,1e12)&&int(p.lastDay,0,1e9)&&int(p.lastUpdateAt,0,1e12)&&int(p.lastSales,0,1000)&&int(p.promoUntil,0,1e12)&&int(p.promotedAt,0,1e12)&&typeof p.review==='string'&&p.review.length<=200&&(p.status==='building'?ref?.idea===id&&!ref.update&&p.version===0:p.status==='ready'?p.version===0:p.version>=1)&&((p.version===0)?p.publishedAt===0&&p.sales===0:p.lastUpdateAt>=p.publishedAt&&p.lastDay>=Math.floor(p.publishedAt/1440)&&p.invested>=PRODUCT_IDEAS[id].cost+(p.feature?PRODUCT_IDEAS[id].extra:0)));
}
