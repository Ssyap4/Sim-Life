import type {Contract,Profile} from './flagship';
import type {CharacterId,GameState} from './protocol';
import type {KnowledgeRequirement} from './education';
export type Preference='quality'|'budget'|'speed';
type ClientSpec={preference:Preference;note:string};
import type {HairRecord} from './hairConsultation';
export type ClientRecord={trust:number;completed:number;cancelled:number;totalPaid:number;lastAt:number;lastQuality:number;lastReview:string;hair?:HairRecord};
export const CLIENTS:Record<string,ClientSpec>={
 'coffee-site':{preference:'speed',note:'Меню меняется часто; владелец ценит оперативность.'},
 'pet-bot':{preference:'quality',note:'Важнее всего надёжное оформление заказов.'},
 'portfolio-web':{preference:'budget',note:'Небольшое ателье внимательно следит за бюджетом.'},
 'game-demo':{preference:'quality',note:'Команда не хочет повторного появления ошибок.'},
 'delivery-bot':{preference:'speed',note:'Запуск важен до утренних предзаказов.'},
 'mobile-audit':{preference:'quality',note:'Стабильная работа на старых телефонах важнее украшений.'},
 'booking-app':{preference:'quality',note:'Не допускает накладок в расписании.'},
 'budget-app':{preference:'budget',note:'Предпочитает предсказуемые расходы.'},
 'shop-report':{preference:'quality',note:'Точность данных важнее всего.'},
 'pet-game':{preference:'quality',note:'Особенно внимательно оценивает реакции питомцев.'},
 'cozy-game':{preference:'quality',note:'Ценит плавность и цельность игрового мира.'},
 'crm-service':{preference:'budget',note:'Не хочет покупать лишние инструменты.'},
 'coop-game':{preference:'quality',note:'Для команды критична синхронизация игроков.'},
 'release-support':{preference:'speed',note:'Нужен предсказуемый срок выхода.'},
 'care-first':{preference:'quality',note:'Ценит внимательное объяснение и индивидуальный подход.'},
 'care-course':{preference:'quality',note:'Марии важно понимать причины, а не зубрить ответы.'},
 'care-budget':{preference:'budget',note:'Дарья не хочет переплачивать за лишние дополнения.'},
 'care-color':{preference:'quality',note:'Ольга ценит реалистичные ожидания и последовательность.'},
 'care-curly':{preference:'quality',note:'Виктория хочет сохранить индивидуальный образ.'},
 'care-bridal':{preference:'speed',note:'Срок до события особенно важен.'},
 'care-team':{preference:'quality',note:'Команде нужны понятные применимые примеры.'},
 'care-repeat':{preference:'budget',note:'Елене важен простой и доступный план.'},
 'care-return':{preference:'quality',note:'Анна ценит непрерывность сопровождения.'},
 'care-workshop':{preference:'quality',note:'Разный уровень группы требует внимательной подготовки.'},
 'care-master':{preference:'quality',note:'Школе нужны содержательные учебные кейсы.'},
 'care-salon-quality':{preference:'speed',note:'Студия хочет внедрить удобный стандарт без простоя.'},
 'care-mentoring':{preference:'quality',note:'Полина ценит конкретную обратную связь.'},
 'care-academy':{preference:'quality',note:'Академии важно качество материалов для выпускников.'},
 'ref-bakery':{preference:'speed',note:'Владельцу важна оперативная смена ассортимента.'},
 'ref-pet-clinic':{preference:'quality',note:'Клиника ценит ясную запись и надёжные напоминания.'},
 'ref-friend':{preference:'budget',note:'Новая клиентка хочет понятный план в пределах бюджета.'},
 'network-platform':{preference:'quality',note:'Команда требует надёжной синхронизации и восстановления сессии.'},
 'hair-educator-intensive':{preference:'quality',note:'Школе важно самостоятельное понимание материала ученицами.'},
 'ref-stylist':{preference:'quality',note:'Начинающий мастер ценит конкретные учебные примеры.'},
 'studio-clinic':{preference:'quality',note:'Надёжность расписания и разграничение доступа важнее скорости.'},
 'studio-market':{preference:'budget',note:'Нужен контролируемый бюджет и точные отчёты.'},
 'studio-world':{preference:'quality',note:'Совместная игра и восстановление после сбоя важнее декора.'}
};
type Followup={contract:Contract;source:string;kind:'repeat'|'referral';trust:number;delay:number;requirement:KnowledgeRequirement};
const follow=(contract:Contract,source:string,kind:Followup['kind'],trust:number,delay:number,requirement:KnowledgeRequirement):Followup=>({contract,source,kind,trust,delay,requirement});
export const FOLLOWUPS:Followup[]=[
 follow({id:'return-coffee',owner:'vlad',client:'Кофейня «Зёрна»',title:'Обновление сезонного меню',brief:'Постоянный клиент просит новые позиции, фотографии и проверку формы.',pay:5200,days:2,unlock:1,stages:[{title:'Обновление каталога',job:'vibeSite'},{title:'Проверка бронирования',job:'vibeSite'}]},'coffee-site','repeat',65,3,{skills:{technology:1}}),
 follow({id:'return-pet',owner:'vlad',client:'Зоомагазин «Лапки»',title:'Поддержка бота заказов',brief:'Добавить новые категории товаров и уточнить обработку отмен.',pay:6100,days:2,unlock:1,stages:[{title:'Настройка категорий',job:'vibeBot'},{title:'Проверка отмен',job:'automation'}]},'pet-bot','repeat',65,4,{skills:{logic:1}}),
 follow({id:'return-atelier',owner:'vlad',client:'Ателье «Нить»',title:'Новая коллекция ателье',brief:'Обновить портфолио, карточки и запись на примерку.',pay:5500,days:2,unlock:1,stages:[{title:'Новая коллекция',job:'vibeSite'},{title:'Приёмка на телефоне',job:'vibeSite'}]},'portfolio-web','repeat',65,4,{skills:{technology:1}}),
 follow({id:'return-pixel',owner:'vlad',client:'Студия «Пиксель»',title:'Поддержка игрового прототипа',brief:'Разобрать обратную связь тестировщиков и подготовить обновление.',pay:9800,days:3,unlock:2,stages:[{title:'Разбор отзывов',job:'gameFix'},{title:'Исправления',job:'gameFix'},{title:'Приёмка',job:'automation'}]},'game-demo','repeat',65,4,{skills:{technology:2,attention:2}}),
 follow({id:'ref-bakery',owner:'vlad',client:'Кафе «Утро»',title:'Сайт по рекомендации кофейни',brief:'Владелец «Зёрен» познакомил тебя с коллегой. Нужна небольшая мобильная витрина.',pay:9100,days:3,unlock:1,stages:[{title:'Витрина',job:'vibeSite'},{title:'Приёмка',job:'vibeSite'}]},'coffee-site','referral',75,1,{skills:{technology:2}}),
 follow({id:'ref-pet-clinic',owner:'vlad',client:'Ветклиника «Мокрый нос»',title:'Запись по рекомендации зоомагазина',brief:'«Лапки» рекомендуют разработчика. Нужна удобная система записи и уведомлений.',pay:11800,days:3,unlock:2,stages:[{title:'Сценарии записи',job:'vibeSite'},{title:'Напоминания',job:'vibeBot'},{title:'Проверка расписания',job:'automation'}]},'pet-bot','referral',75,1,{skills:{technology:3,logic:2}}),
 follow({id:'return-kate',owner:'alina',client:'Екатерина',title:'Контрольная консультация Екатерины',brief:'Клиентка возвращается, чтобы обсудить наблюдения и уточнить цели ухода.',pay:5100,days:2,unlock:1,stages:[{title:'Обратная связь',job:'hairConsult'},{title:'Обновление памятки',job:'hairConsult'}]},'care-first','repeat',65,3,{skills:{practical:1}}),
 follow({id:'return-maria',owner:'alina',client:'Ученица Мария',title:'Следующее занятие Марии',brief:'Ученица хочет продолжить обучение на новых примерах и разобрать вопросы.',pay:6200,days:2,unlock:1,stages:[{title:'Учебные примеры',job:'hairLesson'},{title:'Разбор вопросов',job:'hairLesson'}]},'care-course','repeat',65,4,{skills:{communication:1}}),
 follow({id:'return-daria',owner:'alina',client:'Дарья',title:'Повторная консультация Дарьи',brief:'Проверить удобство выбранного плана и согласовать бюджет следующего периода.',pay:5400,days:2,unlock:1,stages:[{title:'Наблюдения клиентки',job:'hairConsult'},{title:'План в пределах бюджета',job:'hairConsult'}]},'care-budget','repeat',65,4,{skills:{practical:1}}),
 follow({id:'return-olga',owner:'alina',client:'Ольга',title:'Сопровождение после окрашивания',brief:'Обсудить обновившиеся ожидания и составить индивидуальную косметическую памятку.',pay:9200,days:3,unlock:2,stages:[{title:'История изменений',job:'hairConsult'},{title:'Согласование целей',job:'hairConsult'},{title:'Контрольная встреча',job:'hairConsult'}]},'care-color','repeat',65,4,{skills:{practical:2,communication:2}}),
 follow({id:'ref-friend',owner:'alina',client:'Юлия',title:'Консультация по рекомендации Екатерины',brief:'Подруга Екатерины заинтересовалась индивидуальным подходом и хочет обсудить уход.',pay:8700,days:3,unlock:1,stages:[{title:'Первичная анкета',job:'hairConsult'},{title:'Индивидуальный план',job:'hairConsult'}]},'care-first','referral',75,1,{skills:{practical:2}}),
 follow({id:'ref-stylist',owner:'alina',client:'Мастер Ксения',title:'Урок по рекомендации Марии',brief:'Мария рекомендует наставника коллеге. Нужен персональный разбор учебных ситуаций.',pay:11600,days:3,unlock:2,stages:[{title:'Учебные цели',job:'hairConsult'},{title:'Практические кейсы',job:'hairLesson'},{title:'Обратная связь',job:'hairLesson'}]},'care-course','referral',75,1,{skills:{communication:3,practical:2}})
];
export const followupById=(id:string)=>FOLLOWUPS.find(x=>x.contract.id===id);
export const clientKey=(id:string)=>{const f=followupById(id);return f?.kind==='repeat'?f.source:id;};
export const clientSpec=(id:string)=>CLIENTS[clientKey(id)];
export const clientRecord=(p:Profile,id:string)=>p.clients?.[clientKey(id)];
export function clientGate(p:Profile,id:string,now:number){
 const f=followupById(id);if(!f)return true;
 const source=p.clients?.[f.source];
 if(f.kind==='referral'&&(p.clients?.[id]?.completed??0)>0)return false;
 return !!source&&source.completed>0&&source.trust>=f.trust&&now>=source.lastAt+f.delay*1440;
}
export function clientOutcome(s:GameState,role:CharacterId,id:string,now:number,quality:number,pay:number,spent:number,late:boolean,cancelled:boolean){
 const p=s.flagship[role],key=clientKey(id),spec=clientSpec(id);
 const clients=p.clients??={};
 const old=clients[key]??{trust:50,completed:0,cancelled:0,totalPaid:0,lastAt:0,lastQuality:0,lastReview:''};
 const matched=spec.preference==='quality'?quality>=85:spec.preference==='budget'?spent<=450:!late;
 const delta=cancelled?-12:quality>=80&&!late?18:quality>=65&&!late?10:quality>=65?-4:-12;
 const trust=Math.max(0,Math.min(100,old.trust+delta+(!cancelled&&!late&&matched&&quality>=65?7:0)));
 const review=cancelled?'Заказ отменён. Клиенту потребуется время, чтобы восстановить доверие.':quality<65?'Результат не оправдал ожиданий. Клиент готов обсудить улучшения при следующем обращении.':late?'Результат принят, но срок был нарушен.':matched?spec.preference==='quality'?'Отличный результат, видно внимание к деталям.':spec.preference==='budget'?'Спасибо за экономный подход без лишних ресурсов.':'Спасибо за своевременную сдачу.':'Работа принята. В следующий раз хотелось бы лучше учесть мои приоритеты.';
 clients[key]={...old,trust,completed:old.completed+(cancelled?0:1),cancelled:old.cancelled+(cancelled?1:0),totalPaid:old.totalPaid+pay,lastAt:now,lastQuality:quality,lastReview:review};
 return clients[key];
}
export const clientTier=(r:ClientRecord)=>r.trust>=85?'Постоянный клиент':r.trust>=65?'Доверяет':r.trust<40?'Нужно восстановить доверие':'Знакомство';
