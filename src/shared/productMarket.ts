import type {Product,ProductId,StarterProductId} from './ownProducts';
export const UPDATE_FOCUSES=['stability','content','ease'] as const;
export type UpdateFocus=typeof UPDATE_FOCUSES[number];
export const FOCUS_LABELS:Record<UpdateFocus,string>={stability:'Стабильность',content:'Новый функционал',ease:'Удобство'};
export const FOCUS_COST:Record<UpdateFocus,number>={stability:800,content:1200,ease:900};
export const isFocus=(x:unknown):x is UpdateFocus=>UPDATE_FOCUSES.some(f=>f===x);
type Review={day:number;version:number;author:string;stars:number;focus:UpdateFocus;resolved?:boolean;text:string};
export type Market={reviews:Review[];ratings:number[];requests:Record<UpdateFocus,number>;updates:{version:number;focus:UpdateFocus;resolved:number}[];pending?:UpdateFocus};
export const initialMarket=():Market=>({reviews:[],ratings:[0,0,0,0,0],requests:{stability:0,content:0,ease:0},updates:[]});
const names=['Настя','Артём','Михаил','Лера','Ирина','Денис','Олег','Юля','Максим','Саша','Кира','Роман','Маша','Павел','Вика','Дима'];
const topics:Record<StarterProductId,Record<UpdateFocus,string>>={
 'pet-app':{stability:'напоминания после перезапуска',content:'график прогулок и история кормлений',ease:'быстрое добавление записи'},
 'budget-tool':{stability:'сохранение и возвраты расходов',content:'семейные цели и экспорт отчётов',ease:'удобный ввод повседневных покупок'},
 'cozy-pets':{stability:'сохранения и плавность на телефоне',content:'новые игры и реакции питомцев',ease:'управление и подсказки для новичка'},
 'cozy-coop':{stability:'переподключение и синхронизация',content:'совместные занятия и общий инвентарь',ease:'приглашение второго игрока и понятное меню'}
};
const genreTopics:Record<string,Record<UpdateFocus,string>>={
 sim:{stability:'сохранение прогресса и повседневных действий',content:'новые занятия и развитие мира',ease:'выбор действий и понятные подсказки'},
 strategy:{stability:'корректный расчёт ресурсов и сохранение партии',content:'новые сценарии и экономические решения',ease:'читаемость статистики и управление ресурсами'},
 racing:{stability:'плавность заезда и сохранение результатов',content:'новые трассы и испытания',ease:'настройки управления и выбор трассы'},
 adventure:{stability:'сохранение прогресса заданий',content:'новые места и сюжетные задания',ease:'ориентирование в мире и журнал заданий'},
 puzzle:{stability:'сохранение пройденных уровней',content:'новые головоломки и уровни',ease:'объяснение правил и управление'},
 coop:{stability:'переподключение и согласованность действий игроков',content:'новые совместные занятия',ease:'приглашение партнёра и общие меню'},
 utility:{stability:'сохранение настроек и восстановление после перезапуска',content:'автоматизация повторяющихся действий',ease:'быстрый доступ к частым инструментам'},
 finance:{stability:'корректность расчётов и сохранение записей',content:'новые отчёты и семейные цели',ease:'ввод расходов и фильтры'},
 learning:{stability:'сохранение учебного прогресса',content:'новые задания и учебные темы',ease:'навигация между занятиями и подсказки'},
 social:{stability:'доставка сообщений и сохранение настроек доступа',content:'группы и дополнительные возможности общения',ease:'поиск переписок и настройки уведомлений'}
};
export const focusTopic=(id:ProductId,focus:UpdateFocus)=>topics[id as StarterProductId]?.[focus]??genreTopics[id.split('-')[1]]?.[focus]??({stability:'стабильность и сохранение прогресса',content:'новые возможности и контент',ease:'интерфейс и обучение новичков'})[focus];
const reviewVoices:Record<number,readonly string[]>={
 5:['Очень нравится! Есть идея на будущее: ','Покупкой доволен. Буду следить за обновлениями. Особенно интересует: ','Приятный опыт, хочется возвращаться. Из пожеланий — ','Хорошая работа, спасибо! Было бы здорово развить направление: '],
 4:['Хороший продукт. Следующее пожелание: ','В целом покупка радует. Из пожеланий: ','Пока впечатления положительные. Обратите внимание на следующее: ','Уже освоился, однако есть вопрос к следующему обновлению: '],
 3:['Пользоваться можно. Что стоит улучшить: ','Идея интересная, впечатления смешанные. Что стоит доработать: ','Пока не всё удобно, в первую очередь жду улучшений: ','Есть удачные моменты, но пока не хватает полировки. Приоритет — '],
 2:['Пока сложно рекомендовать. Обратите внимание на следующее: ','Ожидания были выше. Прежде чем возвращаться, хотелось бы увидеть улучшения: ','Покупка пока не оправдала ожиданий. Главный вопрос — ','Есть потенциал, но текущая версия оставляет вопросы. Что нужно улучшить: '],
 1:['Пока разочарован. Приоритет для доработки: ','С этой версией мне трудно освоиться. Надеюсь на улучшения в этой области: ','Пока не готов рекомендовать знакомым. Жду работы над направлением: ','Хотелось бы вернуться после серьёзной доработки. Главный вопрос — ']
};
export function audienceReviewText(id:ProductId,focus:UpdateFocus,stars:number,seed:number){
 const variants=reviewVoices[stars]??reviewVoices[3];
 return variants[Math.abs(seed)%variants.length]+focusTopic(id,focus)+'.';
}
const count=(n:unknown,max:number)=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=max;
export function validMarket(p:Product,updating:boolean){
 const m=p.market;if(m===undefined)return true;
 return !!m&&Array.isArray(m.ratings)&&m.ratings.length===5&&m.ratings.every(n=>count(n,1e9))&&m.ratings.reduce((a,b)=>a+b,0)<=p.sales&&!!m.requests&&UPDATE_FOCUSES.every(f=>count(m.requests[f],1e9))&&UPDATE_FOCUSES.reduce((sum,f)=>sum+m.requests[f],0)<=m.ratings.reduce((a,b)=>a+b,0)&&Array.isArray(m.reviews)&&m.reviews.length<=6&&m.reviews.length<=m.ratings.reduce((a,b)=>a+b,0)&&m.reviews.every(r=>r&&count(r.day,p.lastDay)&&count(r.version,p.version)&&r.version>=1&&typeof r.author==='string'&&r.author.length<=40&&count(r.stars,5)&&r.stars>=1&&isFocus(r.focus)&&typeof r.text==='string'&&r.text.length<=240&&(r.resolved===undefined||typeof r.resolved==='boolean'))&&Array.isArray(m.updates)&&m.updates.length<=2&&m.updates.every(u=>u&&count(u.version,p.version)&&u.version>=2&&isFocus(u.focus)&&count(u.resolved,1e9))&&(m.pending===undefined||updating&&isFocus(m.pending));
}
export function collectReviews(id:ProductId,p:Product,day:number,sold:number){
 if(sold<1)return;
 const m=p.market??=initialMarket();
 const n=Math.min(sold,sold>=5?2:1);
 for(let i=0;i<n;i++){
  const serial=/^custom-[a-z]+-[a-z]+-([0-9]+)$/.exec(id);
  const seed=day*17+(serial?Number(serial[1]):id.length)*7+i*13+p.version*5;
  const focus=UPDATE_FOCUSES[(seed+(p.quality<75?0:1))%3];
  const variation=[-1,0,0,1,0][seed%5];
  const stars=Math.max(1,Math.min(5,Math.round(p.quality/20)+variation));

  const text=audienceReviewText(id,focus,stars,seed);
  m.ratings[stars-1]++;m.requests[focus]++;
  m.reviews.push({day,version:p.version,author:names[seed%names.length],stars,focus,text});
 }
 m.reviews=m.reviews.slice(-6);
}
export function completeMarketUpdate(p:Product,quality:number){
 const m=p.market??=initialMarket(),focus=m.pending??'stability';delete m.pending;
 const resolved=quality>=75?m.requests[focus]:quality>=60?Math.floor(m.requests[focus]/2):0;
 m.requests[focus]-=resolved;
 let left=resolved;
 for(const r of m.reviews){if(left&&r.focus===focus&&!r.resolved){r.resolved=true;left--;}}
 m.updates.push({version:p.version,focus,resolved});
 m.updates=m.updates.slice(-2);
 return {focus,resolved};
}
export function marketRating(p:Product){const bins=p.market?.ratings??[],total=bins.reduce((a,b)=>a+b,0);return {total,average:total?bins.reduce((sum,n,i)=>sum+n*(i+1),0)/total:0};}
