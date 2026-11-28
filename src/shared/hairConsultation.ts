import type {Contract,Project} from './flagship';
import {skillRank,type EducationProfile} from './education';
export const HAIR_TOPICS=['goal','history','budget','detail'] as const;
export type HairTopic=typeof HAIR_TOPICS[number];
export const HAIR_TOPIC_LABELS:Record<HairTopic,string>={goal:'Уточнить желаемый результат',history:'Обсудить историю ухода',budget:'Уточнить бюджет и время',detail:'Подробно разобрать наблюдения'};
type Plan={title:string;description:string;fit:number;response:string};
type HairCase={texture:string;length:string;color:string;appearance:string;answers:Record<HairTopic,string>;plans:[Plan,Plan,Plan]};
const plan=(title:string,description:string,fit:number,response:string):Plan=>({title,description,fit,response});
export const HAIR_CASES:Record<string,HairCase>={
 'care-first':{texture:'Прямые, тонкие',length:'До плеч',color:'Натуральный русый',appearance:'Мало блеска, концы выглядят сухими',
 answers:{goal:'Хочу, чтобы выглядели ухоженно, но не потерять объём.',history:'Обычно тороплюсь утром, пользуюсь привычным уходом.',budget:'Хочу начать с простого плана, без дорогих покупок.',detail:'На фото корни выглядят объёмными, а длина — тусклой. Важно оценить их отдельно.'},
 plans:[plan('Лёгкая повседневная памятка','Сохранить объём, согласовать простой режим и контроль результата.',8,'Мне нравится, что не нужно полностью менять привычки.'),plan('Расширенный набор вариантов','Предложить несколько дополнительных средств и обсуждение образа.',2,'Полезно, но пока хотелось бы попроще.'),plan('Общий каталог услуг','Отправить стандартную подборку без индивидуального приоритета.',-4,'Я не очень поняла, что подойдёт именно мне.')]},
 'care-budget':{texture:'Прямые, средней густоты',length:'Ниже плеч',color:'Тёмно-каштановый',appearance:'Неравномерный блеск',
 answers:{goal:'Хочу аккуратный внешний вид без большого списка покупок.',history:'У меня уже есть несколько средств, не хочу выбрасывать их.',budget:'Могу выделить примерно 1200 ₽ на следующий период.',detail:'Клиентке проще придерживаться двух привычных действий, чем длинного расписания.'},
 plans:[plan('Премиальная подборка','Составить полный список новых покупок.',-4,'Это намного дороже, чем я рассчитывала.'),plan('Приоритеты в пределах бюджета','Сначала учесть имеющиеся средства и одну согласованную покупку.',8,'Вот это мне по силам, наконец-то понятный план.'),plan('Перенос консультации','Отложить все новые варианты до следующей встречи.',1,'Можно, но хотелось бы уйти с понятной памяткой.')]},
 'care-color':{texture:'Слегка волнистые',length:'Длинные',color:'Окрашенный светлый',appearance:'Тусклая длина, неоднородный внешний вид',
 answers:{goal:'Хочу более ровный визуальный результат, не меняя цвет.',history:'Недавно было окрашивание; предыдущие эксперименты не понравились.',budget:'Готова к аккуратному индивидуальному плану, но не к спешке.',detail:'По фото состояние длины неоднородно; удалённо нельзя достоверно оценить совместимость процедур.'},
 plans:[plan('Подбор общего каталога','Список вариантов без уточнения истории окрашивания.',-4,'Боюсь снова получить неподходящий вариант.'),plan('Короткая памятка','Объяснить, чего можно ожидать от обычного косметического ухода.',3,'Хорошее начало, но хочу учитывать прошлое окрашивание.'),plan('Очная оценка и индивидуальный план','Сначала уточнить историю, ограничения и согласовать реалистичный результат.',8,'Спасибо, что не обещаете невозможного.')]},
 'care-curly':{texture:'Выраженные волны',length:'До лопаток',color:'Натуральный тёмный',appearance:'Неоднородная форма волн',
 answers:{goal:'Хочу сохранить свои волны, сделать образ аккуратнее.',history:'Не люблю, когда мои волосы выглядят полностью прямыми.',budget:'На ежедневную укладку есть совсем немного времени.',detail:'Клиентка прислала фото естественной формы и желаемой укладки.'},
 plans:[plan('Сохранение естественной текстуры','Согласовать образ, привычки и простой способ оценки результата.',8,'Именно это и хотела — остаться собой.'),plan('Универсальная памятка','Предложить общий список вариантов внешнего вида.',2,'Часть советов полезна, но не всё про мои волны.'),plan('Образ с другой текстурой','Выбрать визуальную цель без согласования предпочтений.',-4,'Нет, я не хочу терять свои волны.')]},
 'care-bridal':{texture:'Прямые, густые',length:'Длинные',color:'Шоколадный',appearance:'Хороший внешний вид, нужен образ к событию',
 answers:{goal:'Хочу естественный праздничный образ, а не радикальные перемены.',history:'Не хочу незнакомых экспериментов перед событием.',budget:'Событие скоро, времени на исправления практически нет.',detail:'Есть референс образа и ограниченное окно для пробной встречи.'},
 plans:[plan('Большая смена образа','Предложить несколько радикальных вариантов перед событием.',-4,'Я не готова к таким переменам сейчас.'),plan('Пробный образ и согласование','Оставить время на пробу, согласовать ожидания и запасной вариант.',8,'Отлично, так я буду спокойна перед событием.'),plan('Одна финальная встреча','Обсудить образ без пробной встречи.',2,'Удобно по времени, но хотелось бы заранее увидеть вариант.')]},
 'care-repeat':{texture:'Мягкие, тонкие',length:'Каре',color:'Натуральный светлый',appearance:'Концы выглядят менее гладкими',
 answers:{goal:'Хочу понять, что из предыдущей памятки реально удобно.',history:'Часть привычек прижилась, остальные оказались слишком сложными.',budget:'Нужен короткий план с минимальными дополнительными затратами.',detail:'Главный критерий клиентки — удобство, а не число средств.'},
 plans:[plan('Новый расширенный список','Полностью заменить предыдущую памятку.',-4,'Опять слишком много нового.'),plan('Оставить всё без изменений','Сохранить прошлый вариант без обсуждения замечаний.',1,'Не решает то, что мне было неудобно.'),plan('Уточнить и сократить памятку','Оставить работающие привычки, убрать лишние и согласовать проверку.',8,'Теперь я действительно смогу пользоваться планом.')]},
 'care-return':{texture:'Густые, волнистые',length:'Ниже лопаток',color:'Натуральный каштановый',appearance:'Разный блеск по длине',
 answers:{goal:'Хочу постепенно улучшить внешний вид и понимать изменения.',history:'Я записывала наблюдения, но не всегда вижу закономерность.',budget:'Предпочитаю небольшие последовательные изменения.',detail:'Нужен сопоставимый дневник внешнего вида, а не обещание результата за одну встречу.'},
 plans:[plan('Дневник и контрольные встречи','Согласовать одинаковые условия наблюдения и последовательный план.',8,'Мне нравится, что можно сравнить результат через время.'),plan('Один расширенный список','Подобрать много вариантов сразу.',1,'Будет трудно понять, какой вариант помог.'),plan('Стандартная памятка без истории','Начать заново, не учитывая предыдущие наблюдения.',-4,'Зачем тогда я записывала всё это?')]},
 'ref-friend':{texture:'Прямые, средней густоты',length:'До плеч',color:'Медный оттенок',appearance:'Нужен более аккуратный повседневный образ',
 answers:{goal:'Хочу личный план, а не копию памятки Екатерины.',history:'Пришла по рекомендации, но привычки у нас совершенно разные.',budget:'Удобнее начать с небольшого набора и оценить результат.',detail:'Клиентка хочет сначала сравнить варианты и согласовать ограничения.'},
 plans:[plan('Копия памятки подруги','Использовать прежний план без уточнения различий.',-4,'У нас с Катей разные волосы и привычки.'),plan('Индивидуальная короткая памятка','Учесть собственные цели, бюджет и удобство.',8,'Хорошо, что вы разобрали именно мою ситуацию.'),plan('Расширенная консультация','Обсудить несколько вариантов с большим объёмом информации.',3,'Интересно, но для начала мне достаточно простого плана.')]}
};
const repeatKeys:Record<string,string>={'return-kate':'care-first','return-daria':'care-budget','return-olga':'care-color'};
export const hairCaseKey=(id:string)=>{const key=repeatKeys[id]??id;return Object.hasOwn(HAIR_CASES,key)?key:undefined;};
export const hairCase=(id:string)=>{const key=hairCaseKey(id);return key?HAIR_CASES[key]:undefined;};
export type HairConsultation={asked:HairTopic[];plan?:number};
export type HairRecord={visits:number;lastPlan:number;lastQuality:number;lastAt:number;response:string};
export type HairAction={type:'flagship_hair';id:number;stage:number;topic:HairTopic}|{type:'flagship_hair';id:number;stage:number;plan:number};
const integer=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
export function validHairRecord(key:string,h:HairRecord|undefined,completed:number){
 return h===undefined||!!hairCase(key)&&!!h&&integer(h.visits,1,completed)&&integer(h.lastPlan,0,2)&&integer(h.lastQuality,0,100)&&integer(h.lastAt,0,1e12)&&typeof h.response==='string'&&h.response.length<=240;
}
export function validHairConsultation(c:Contract,a:Project){
 const h=a.hair;if(h===undefined)return true;
 return c.owner==='alina'&&!!hairCase(c.id)&&!!h&&Array.isArray(h.asked)&&h.asked.length<=4&&new Set(h.asked).size===h.asked.length&&h.asked.every(t=>HAIR_TOPICS.includes(t))&&(h.plan===undefined||integer(h.plan,0,2)&&h.asked.length>=2);
}
export function hairDenial(c:Contract,a:Project,p:EducationProfile,cmd:Record<string,unknown>){
 if(c.owner!=='alina'||!hairCase(c.id)||a.scores.length!==0)return 'Анкета недоступна на этом этапе';
 const h=a.hair;
 if(h?.plan!==undefined)return 'Памятка уже согласована';
 if(cmd.topic!==undefined&&cmd.plan===undefined){
  if(!HAIR_TOPICS.includes(cmd.topic as HairTopic)||h?.asked.includes(cmd.topic as HairTopic))return 'Вопрос недоступен или уже задан';
  if(cmd.topic==='detail'&&skillRank(p.xp.attention).level<2)return 'Требуется внимательность 2 ур.';
  return;
 }
 if(cmd.topic===undefined&&integer(cmd.plan,0,2)&&(h?.asked.length??0)>=2)return;
 return 'Сначала обсуди хотя бы два вопроса и выбери памятку';
}
export function hairEffects(c:Contract,a:Project|undefined){
 const h=a?.hair,s=hairCase(c.id);
 if(!h||!s||a!.scores.length!==0)return {minutes:0,quality:0};
 return {minutes:h.asked.length*5+(h.plan===undefined?0:10),quality:h.plan===undefined?0:s.plans[h.plan].fit+(h.asked.length===4?2:0)};
}
export function hairAnswer(c:Contract,topic:HairTopic,previous?:HairRecord){
 const s=hairCase(c.id)!;
 if(topic==='history'&&previous)return previous.lastQuality>=80&&s.plans[previous.lastPlan].fit>=2?'С прошлой встречи старалась придерживаться памятки. '+s.answers.history:'Прошлая памятка оказалась не совсем удобной. '+s.answers.history;
 return s.answers[topic];
}
export function recordHair(c:Contract,a:Project,previous:HairRecord|undefined,quality:number,now:number):HairRecord|undefined{
 if(a.hair?.plan===undefined)return previous;
 const chosen=hairCase(c.id)!.plans[a.hair.plan];
 return {visits:(previous?.visits??0)+1,lastPlan:a.hair.plan,lastQuality:quality,lastAt:now,response:chosen.response};
}
