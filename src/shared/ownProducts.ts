import {marketMultiplier,validLaunchMarket,type LaunchMarket} from './devMarket';
import {validMarket,UPDATE_FOCUSES,FOCUS_COST,FOCUS_LABELS,focusTopic,type Market,type UpdateFocus} from './productMarket';
import type {Contract,Project} from './flagship';
import {skillRank,type EducationProfile,type SkillId} from './education';
export const PRODUCT_IDEAS={
 'pet-app':{title:'Лапки · ежедневник питомцев',kind:'Приложение',brief:'Кормление, прогулки и заметки о питомцах.',feature:'Напоминания и история ухода',cost:2400,extra:1100,prices:[149,249,399],demand:8,skill:2,experience:1,modules:['layout','pet','notify']},
 'budget-tool':{title:'Домашний баланс',kind:'Приложение',brief:'Категории расходов, накопления и отчёты.',feature:'Экспорт и семейные цели',cost:3400,extra:1500,prices:[199,349,499],demand:7,skill:3,experience:2,modules:['layout','report','save']},
 'cozy-pets':{title:'Куборь и Симба',kind:'Уютная игра',brief:'Уход за питомцами, маленький дом и сохранения.',feature:'Дополнительные занятия питомцев',cost:5500,extra:2200,prices:[249,399,599],demand:10,skill:4,experience:3,modules:['pet','save','perf']},
 'cozy-coop':{title:'Наш уютный мир',kind:'Кооперативная игра',brief:'Два игрока, совместные занятия и общий мир.',feature:'Общий инвентарь и восстановление сессии',cost:8500,extra:3200,prices:[399,599,799],demand:8,skill:6,experience:5,modules:['sync','order','perf']},
} as const;
export type StarterProductId=keyof typeof PRODUCT_IDEAS;
export const CUSTOM_GENRES={
 sim:{title:'Симулятор',kind:'Игра',brief:'Система повседневных действий и прогрессии.',modules:['pet','inventory','perf'],feature:'Расширение мира'},
 strategy:{title:'Стратегия',kind:'Игра',brief:'Экономика, ресурсы и решения игрока.',modules:['inventory','report','save'],feature:'Новые сценарии'},
 racing:{title:'Гонки',kind:'Игра',brief:'Трассы, результаты и производительность.',modules:['perf','save','report'],feature:'Дополнительные трассы'},
 adventure:{title:'Приключения',kind:'Игра',brief:'Исследование мира, задания и сохранения.',modules:['inventory','save','perf'],feature:'Новые задания'},
 puzzle:{title:'Головоломка',kind:'Игра',brief:'Уровни, правила и прогресс.',modules:['save','order','perf'],feature:'Набор уровней'},
 coop:{title:'Кооператив',kind:'Игра',brief:'Совместные действия и синхронизация.',modules:['sync','order','perf'],feature:'Совместные режимы'},
 utility:{title:'Утилита',kind:'Приложение',brief:'Повседневные инструменты и настройки.',modules:['layout','offline','save'],feature:'Автоматизация'},
 finance:{title:'Финансы',kind:'Приложение',brief:'Учёт средств и финансовые отчёты.',modules:['layout','report','save'],feature:'Расширенная аналитика'},
 learning:{title:'Образование',kind:'Приложение',brief:'Занятия, прогресс и напоминания.',modules:['layout','notify','save'],feature:'Новые курсы'},
 social:{title:'Общение',kind:'Приложение',brief:'Профили, сообщения и права доступа.',modules:['layout','permissions','sync'],feature:'Совместные группы'},
} as const;
export type CustomGenre=keyof typeof CUSTOM_GENRES;
export const CUSTOM_SCALES={
 small:{title:'Инди',cost:4500,extra:1600,prices:[149,249,399],skill:2,experience:1,demand:8,extraStages:0},
 medium:{title:'Средний',cost:15000,extra:4500,prices:[299,499,799],skill:4,experience:3,demand:12,extraStages:1},
 large:{title:'Крупный',cost:45000,extra:12000,prices:[599,999,1499],skill:6,experience:5,demand:19,extraStages:2},
} as const;
export type CustomScale=keyof typeof CUSTOM_SCALES;
export type CustomProductId=`custom-${CustomGenre}-${CustomScale}-${number}`;
export type ProductId=StarterProductId|CustomProductId;
export function customProductRef(id:unknown){if(typeof id!=='string')return;const m=/^custom-([a-z]+)-([a-z]+)-([1-9][0-9]{0,8})$/.exec(id);if(m&&Object.hasOwn(CUSTOM_GENRES,m[1])&&Object.hasOwn(CUSTOM_SCALES,m[2]))return {genre:m[1] as CustomGenre,scale:m[2] as CustomScale,serial:Number(m[3])};}
export const customProductId=(genre:CustomGenre,scale:CustomScale,serial:number):CustomProductId=>`custom-${genre}-${scale}-${serial}`;
export const isProductId=(x:unknown):x is ProductId=>typeof x==='string'&&(Object.hasOwn(PRODUCT_IDEAS,x)||!!customProductRef(x));
export function normalizeProductName(x:unknown){if(typeof x!=='string')return '';const n=x.trim().replace(/ +/g,' ');return n.length>=2&&n.length<=48&&!/[\u0000-\u001f\u007f<>]/.test(n)?n:'';}
export function productSpec(id:ProductId){
 const c=customProductRef(id);if(!c)return PRODUCT_IDEAS[id as StarterProductId];
 const g=CUSTOM_GENRES[c.genre],s=CUSTOM_SCALES[c.scale];return {...g,...s,title:g.title+' #'+c.serial,kind:g.kind,brief:g.brief,feature:g.feature,modules:g.modules,demand:s.demand};
}
export function productModules(id:ProductId,feature:0|1,update=false,focus:UpdateFocus='stability'):string[]{
 const s=productSpec(id),c=customProductRef(id),m=s.modules;
 if(!c)return update?(focus==='ease'?['layout',m[2]]:focus==='content'?[id==='pet-app'?'notify':id==='budget-tool'?'report':id==='cozy-pets'?'pet':'order',m[2]]:[id==='cozy-coop'?'sync':'save',m[2]]):feature?[m[0],m[1],id==='cozy-coop'?'sync':id==='cozy-pets'?'pet':id==='budget-tool'?'report':'notify',m[2]]:[...m];
 if(update)return [focus==='ease'?'layout':focus==='content'?m[1]:m[2],m[2]];
 const extra=CUSTOM_SCALES[c.scale].extraStages,variants=['offline','inventory','report','permissions','notify'];
 return [m[0],m[1],...Array.from({length:extra},(_,i)=>variants[(c.serial+i)%variants.length]),...(feature?[m[0]]:[]),m[2]];
}
export function customProductContract(id:unknown):Contract|undefined{
 const r=productRef(id);if(!r||!customProductRef(r.idea))return;
 const s=productSpec(r.idea),modules=productModules(r.idea,r.feature,r.update,r.focus);
 return {id:id as string,owner:'vlad',client:'Собственная разработка',title:s.title+(r.update?' · '+FOCUS_LABELS[r.focus]:''),brief:s.brief,pay:0,days:10,unlock:0,stages:modules.map((m,i)=>({title:r.update?i===0?FOCUS_LABELS[r.focus]:'Проверка обновления':i===0?'Прототип':i===modules.length-1?'Проверка релизной сборки':r.feature&&i===modules.length-2?s.feature:'Реализация · модуль '+i,job:i===modules.length-1?'gameFix':s.kind==='Игра'?'gameFix':m==='layout'?'vibeSite':'automation'}))};
}
export const PRODUCT_PLATFORMS={pc:{title:'ПК',extra:0},mobile:{title:'Мобильные устройства',extra:.20},web:{title:'Браузер',extra:.10}} as const;
export type ProductPlatform=keyof typeof PRODUCT_PLATFORMS;
export const isProductPlatform=(v:unknown):v is ProductPlatform=>typeof v==='string'&&Object.hasOwn(PRODUCT_PLATFORMS,v);
export const platformCost=(id:ProductId,platform:ProductPlatform='pc')=>customProductRef(id)?Math.round(productSpec(id).cost*PRODUCT_PLATFORMS[platform].extra):0;
export const platformDemand=(id:ProductId,platform:ProductPlatform='pc')=>{const c=customProductRef(id);if(!c||platform==='pc')return 1;const app=CUSTOM_GENRES[c.genre].kind==='Приложение';return platform==='mobile'?(app||c.genre==='puzzle'?1.3:1.08):app?1.18:.82;};
export const productUpdateLimit=(id:ProductId)=>customProductRef(id)?1000000:3;
export const productUpdateWait=(id:ProductId,p:Product)=>customProductRef(id)&&p.version>=3?10080:4320;
export function productUpdateCost(id:ProductId,p:Product,focus:UpdateFocus){const c=customProductRef(id);if(!c)return FOCUS_COST[focus];return Math.round(FOCUS_COST[focus]*({small:1,medium:2,large:4}[c.scale])*Math.min(3,1+Math.max(0,p.version-2)*.25)*(p.platform==='mobile'?1.2:p.platform==='web'?1.1:1));}
export type Product={name?:string;predecessor?:CustomProductId;platform?:ProductPlatform;launchMarket?:LaunchMarket;feature:0|1;price:number;status:'building'|'ready'|'live'|'retired';quality:number;version:number;invested:number;revenue:number;sales:number;publishedAt:number;lastDay:number;lastUpdateAt:number;lastSales:number;promoUntil:number;promotedAt:number;review:string;market?:Market};
export type Products=Partial<Record<ProductId,Product>>;
export type ProductCommand={type:'product_create';idea:ProductId;feature:0|1;price:number;name?:string;platform?:ProductPlatform;predecessor?:CustomProductId}|{type:'product_publish'|'product_promote'|'product_retire';idea:ProductId}|{type:'product_update';idea:ProductId;focus?:UpdateFocus};
export const productContractId=(id:ProductId,update=false,feature:0|1=0,focus:UpdateFocus='stability')=>'own:'+id+(update?':update'+(focus==='stability'?'':'-'+focus):feature?':plus':'');
export function productRef(id:unknown){if(typeof id!=='string')return;const [prefix,idea,suffix,...rest]=id.split(':');if(prefix==='own'&&isProductId(idea)&&!rest.length&&(suffix===undefined||suffix==='update'||suffix==='update-content'||suffix==='update-ease'||suffix==='plus'))return {idea,update:!!suffix&&suffix.startsWith('update'),focus:(suffix==='update-content'?'content':suffix==='update-ease'?'ease':'stability') as UpdateFocus,feature:(suffix==='plus'?1:0) as 0|1};}
export const PRODUCT_CONTRACTS:Contract[]=Object.entries(PRODUCT_IDEAS).flatMap(([key,s])=>{
 const id=key as ProductId,game=s.kind.includes('игра');
 const base:Contract={id:productContractId(id),owner:'vlad',client:'Собственный продукт',title:s.title,brief:s.brief,pay:0,days:10,unlock:0,stages:[{title:'Прототип и основная механика',job:game?'gameFix':'vibeSite'},{title:'Реализация функционала',job:game?'gameFix':'automation'},{title:'Проверка релизной сборки',job:'gameFix'}]};return [base,{...base,id:productContractId(id,false,1),brief:s.brief+' Дополнение: '+s.feature,stages:[...base.stages.slice(0,2),{title:s.feature,job:game?'gameFix':'automation'},base.stages[2]]},...UPDATE_FOCUSES.map(focus=>({id:productContractId(id,true,0,focus),owner:'vlad',client:'Собственный продукт',title:s.title+' · '+FOCUS_LABELS[focus],brief:'Пожелания аудитории: '+focusTopic(id,focus),pay:0,days:10,unlock:0,stages:[{title:FOCUS_LABELS[focus]+' · '+focusTopic(id,focus),job:focus==='ease'?'vibeSite':focus==='content'&&!game?'automation':'gameFix'},{title:'Проверка обновления',job:'automation'}]}))] as Contract[];
});
export function productNeeds(p:EducationProfile,completed:number,id:ProductId,feature:0|1){
 const s=productSpec(id),needs:string[]=[];
 const custom=customProductRef(id);
 if(completed<s.experience)needs.push('Сдать заказов '+completed+'/'+s.experience);
 const required:Partial<Record<SkillId,number>>={technology:s.skill+(feature?1:0),...(id==='cozy-coop'||custom?.genre==='coop'?{logic:4}:id==='budget-tool'||custom?.genre==='finance'?{logic:2}: {})};
 for(const [k,n] of Object.entries(required)){const level=skillRank(p.xp[k as SkillId]).level;if(level<n)needs.push(({technology:'Технологии',logic:'Логика'} as Record<string,string>)[k]+' '+level+'/'+n+' ур.');}
 if((id==='cozy-coop'||custom?.genre==='coop')&&!p.certificates.includes('network-dev'))needs.push('Сертификат сетевого разработчика');
 return needs;
}
export function productDemand(id:ProductId,p:Product,day:number){
 if(p.status!=='live'||day<=Math.floor(p.publishedAt/1440))return 0;
 const s=productSpec(id),age=day-Math.floor(p.lastUpdateAt/1440);
 if(age<=0)return 0;
 const fade=Math.max(0,1-(age-1)/18),quality=Math.pow(Math.max(0,(p.quality-45)/45),1.3);
 const priceFactor=p.price===s.prices[0]?1.3:p.price===s.prices[1]?1:.64;
 const custom=customProductRef(id),variation=[.8,1.1,.95,1.2,.9][(day+(custom?.serial??id.length))%5];
 const addressed=p.market?.updates.at(-1);const response=addressed?.version===p.version?1+Math.min(.15,addressed.resolved*.025):1;
 return Math.max(0,Math.floor(s.demand*fade*quality*priceFactor*(p.feature?1.2:1)*(day*1440<=p.promoUntil&&day*1440>p.promotedAt?1.6:1)*variation*response*marketMultiplier(id,p,day)*platformDemand(id,p.platform)*(custom?Math.max(.12,Math.pow(.75,Math.max(0,p.version-3))):1)));
}
export function productReview(p:Product){return p.quality>=90?'Удобно и стабильно, ждём новых возможностей.':p.quality>=75?'Хорошая идея, хотелось бы ещё немного полировки.':p.quality>=60?'Есть полезные функции, но встречаются недочёты.':'Пока сыровато, ждём исправления.';}
const int=(x:unknown,min:number,max:number)=>Number.isSafeInteger(x)&&Number(x)>=min&&Number(x)<=max;
export function sequelDenial(products:Products|undefined,id:ProductId,previous:unknown,now?:number){
 const child=customProductRef(id),parent=customProductRef(previous);
 if(!child||!parent||child.genre!==parent.genre||parent.serial>=child.serial)return 'Продолжение должно относиться к выпущенному проекту того же жанра';
 const prior=products?.[previous as CustomProductId];
 if(!prior||prior.version<1)return 'Сначала выпусти предыдущую часть';
 if(now!==undefined&&now<prior.publishedAt+10080)return 'Продолжение доступно через 7 игровых дней после релиза';
 if(Object.entries(products??{}).some(([key,p])=>key!==id&&p?.predecessor===previous))return 'У этой части уже есть продолжение';
}
export function seriesPart(products:Products|undefined,id:ProductId){
 let part=1,cur=products?.[id]?.predecessor;
 const seen=new Set<ProductId>([id]);while(cur&&!seen.has(cur)){seen.add(cur);part++;cur=products?.[cur]?.predecessor;}return part;
}
export function validProducts(value:unknown,project:Project|null){
 const ref=productRef(project?.contract);
 if(value===undefined)return !ref;
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const rows=value as Products;
 if(ref&&(!rows[ref.idea]||rows[ref.idea]!.status!==(ref.update?'live':'building')||!ref.update&&rows[ref.idea]!.feature!==ref.feature))return false;
 return Object.entries(rows).every(([id,p])=>isProductId(id)&&p&&(customProductRef(id)?normalizeProductName(p.name)===p.name&&!!p.name:p.name===undefined)&&(p.launchMarket===undefined||!!customProductRef(id)&&p.version>=1&&validLaunchMarket(p.launchMarket))&&(p.platform===undefined||!!customProductRef(id)&&isProductPlatform(p.platform))&&(p.predecessor===undefined||!sequelDenial(rows,id,p.predecessor))&&validMarket(p,ref?.idea===id&&ref.update)&&(ref?.idea!==id||!ref.update||ref.focus===(p.market?.pending??'stability'))&&['building','ready','live','retired'].includes(p.status)&&[0,1].includes(p.feature)&&productSpec(id).prices.some(n=>n===p.price)&&int(p.quality,0,100)&&int(p.version,0,productUpdateLimit(id))&&int(p.invested,0,1e9)&&int(p.revenue,0,1e12)&&int(p.sales,0,1e9)&&p.revenue===p.sales*p.price&&int(p.publishedAt,0,1e12)&&int(p.lastDay,0,1e9)&&int(p.lastUpdateAt,0,1e12)&&int(p.lastSales,0,1000)&&int(p.promoUntil,0,1e12)&&int(p.promotedAt,0,1e12)&&typeof p.review==='string'&&p.review.length<=200&&(p.status==='building'?ref?.idea===id&&!ref.update&&p.version===0:p.status==='ready'?p.version===0:p.version>=1)&&((p.version===0)?p.publishedAt===0&&p.sales===0:p.lastUpdateAt>=p.publishedAt&&p.lastDay>=Math.floor(p.publishedAt/1440)&&p.invested>=productSpec(id).cost+(p.feature?productSpec(id).extra:0)+platformCost(id,p.platform)));
}
