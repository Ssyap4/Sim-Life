
import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {CLOSE_CONTACT_IDS,contactProfile,initialCloseContacts,isCloseContactId,type CloseContactId} from './closeContacts125';
import type {ContactChannel} from './contactPhone125';
type Branch=readonly [answer:string,reply:string];
type Prompt={text:string;branches:readonly [Branch,Branch,Branch]};
const prompt=(text:string,a:Branch,b:Branch,c:Branch):Prompt=>({text,branches:[a,b,c]});
export const INCOMING_CONTACTS:Record<CloseContactId,readonly Prompt[]>={
 kuzya:[
 prompt('Слушай, а что для тебя важнее в коопе: общий сюжет или механики?', ['Механики и взаимодействие','Вот! Когда у каждого своя роль, даже простой уровень интересный.'],['Хороший сюжет','Да, особенно когда потом вместе обсуждаешь концовку.'],['Позже обсудим','Окей, оставим на вечер.']),
 prompt('После тестов дронов задумался: сколько времени иногда экономит хороший инструмент.', ['Что именно заметил?','Сначала проверяешь маленькую гипотезу, а потом уже берёшься за большое изменение.'],['В разработке тоже так','Поэтому и люблю обсуждать технологии с вами.'],['Сейчас занят(а)','Без проблем, удачи с делами.']),
 prompt('Давно на природе не сидели. Может, когда-нибудь выберемся?', ['Хорошая идея','У озера было бы здорово. Договоримся отдельно.'],['Лучше поиграть дома','Кооп тоже отличный вариант.'],['Пока не получится','Ничего страшного, ещё выберемся.'])],
 yura:[
 prompt('У вас как день? У нас дома опять целая история с детскими игрушками.', ['Рассказывай!','Один раз убираешь, через пять минут всё снова на полу.'],['Семейная жизнь такая','Зато скучно точно не бывает.'],['Поговорим потом','Давай, семье привет.']),
 prompt('Ну что, когда-нибудь устроим честный реванш?', ['Я готов(а)','Только потом не будем ссылаться на лаги!'],['Давай лучше кооп','Можно и командой, разнообразие не помешает.'],['Не сегодня','Договорились, не горит.']),
 prompt('Слушаю старые треки. Как по-твоему, текст важнее бита?', ['Текст','Когда есть что переслушать и переосмыслить — это сильно.'],['Бит','Если качает, уже половина успеха.'],['Оба одинаково важны','Вот тогда и получается хороший трек.'])],
 vityok:[
 prompt('Эй, как насчёт посиделок? Скучно одному.', ['Можно как-нибудь собраться','Во! Потом отдельно договоримся, когда всем удобно.'],['Лучше зарубиться в кооп','Тоже тема, хоть поржём.'],['Сегодня не получится','Ладно, не напрягаю.']),
 prompt('Если как-нибудь засидимся, можно будет у вас остаться?', ['Обсудим ближе к делу','Окей, заранее спрошу у вас обоих.'],['Лучше без ночёвки','Понял, не вопрос.'],['Пока не знаю','Да не торопись, решим потом.']),
 prompt('С деньгами пока туговато. Можно будет обратиться за помощью, если прижмёт?', ['Скажи, что случилось','Пока справляюсь. Если понадобится, объясню отдельно.'],['Лучше подумать о работе','Да, надо уже что-то делать.'],['Деньги не одалживаю','Понял, без обид.'])],
 vanya:[
 prompt('Слушай, столько всяких мемов вокруг, что уже сами разговоры как мемы.', ['Вот это точно','Одна нормальная шутка — и весь вечер смеёмся.'],['Расскажешь при встрече','Договорились, приберегу историю.'],['Я сейчас занят(а)','Окей, потом поржём.']),
 prompt('Хочется куда-нибудь выбраться компанией. Что думаешь?', ['На природу','Вот это вообще отлично, надо будет согласовать день.'],['В кафе или развлекательный центр','Главное, чтобы все смогли.'],['Пока лучше дома','Тоже вариант, без суеты.']),
 prompt('Как думаешь, что помогает реально увеличить заработок?', ['Развивать навыки','Да, особенно когда умеешь применять их на практике.'],['Лучше искать возможности','Главное не хвататься за всё одновременно.'],['Сейчас не до работы','Понимаю, отдых тоже нужен.'])],
 alisa:[
 prompt('Ну что, как ты? Есть что обсудить за кофе?', ['Ой, есть!','Я вся внимание, рассказывай по порядку.'],['Всё хорошо','Отлично! Надо как-нибудь поболтать просто так.'],['Потом, я занята','Без проблем, не отвлекаю.']),
 prompt('Хочется посмотреть что-нибудь и потом час обсуждать сюжет.', ['Давай сериал','Надо выбрать такой, чтобы обоим было интересно.'],['Лучше кооп','О, будем смеяться над нашими ошибками!'],['В другой раз','Договорились, никуда не денется.']),
 prompt('Если что, можешь мне всё рассказать. Как настроение?', ['Хочется выговориться','Я слушаю. Не обязательно сразу решать все проблемы.'],['Настроение хорошее','Как здорово! Расскажи потом, что порадовало.'],['Хочу отдохнуть','Отдыхай, я рядом.'])],
 alinaMom:[
 prompt('Как самочувствие? Как день прошёл? И как там наш Верделл?', ['Всё нормально, спасибо','Хорошо. Не забывайте отдыхать и следить за Куборем.'],['Немного устали','Поберегите себя. Если нужно, можем спокойно поговорить.'],['Позже созвонимся','Хорошо, не отвлекаю.']),
 prompt('Скучаю по Верделлу. Как он кушает и гуляет?', ['Посмотрю, как он','Передай ему, что я соскучилась. При встрече поглажу.'],['Всё хорошо','Вот и замечательно, пусть отдыхает.'],['Поговорим позже','Хорошо, обнимаю.']),
 prompt('Как-нибудь приеду, вместе что-нибудь приготовим? Заодно поболтаем.', ['Отличная идея','Выберем блюдо и проверим, какие продукты есть дома.'],['Лучше кофе и разговоры','С удовольствием, главное повидаться.'],['Пока много дел','Ничего страшного, найдём удобное время.']),
 prompt('Может, вечером обсудим какое-нибудь кулинарное шоу?', ['Адский шеф или Битва шефов','Интересно смотреть, как по-разному готовят одно блюдо.'],['Лучше Выживалити','Можно выбрать выпуск и обсудить испытания.'],['В другой раз','Хорошо, занимайтесь своими делами.'])],
 ksyusha:[
 prompt('Как дела с работой, появились новые идеи?', ['Есть планы','Расскажешь подробнее, интересно, как всё будет развиваться.'],['Пока обычные дела','Стабильность тоже хороший результат.'],['Давай лучше о другом','Легко! Можно придумать, куда выбраться.']),
 prompt('Надо как-нибудь устроить вечер с фильмом или коопом.', ['Фильм','Потом обязательно обсудим концовку.'],['Кооп','Да! Только давай не слишком сложный.'],['Пока не могу','Договоримся потом.']),
 prompt('Есть новые истории? Хочется поболтать.', ['Обсудим отношения','Давай, у каждого своя история, интересно сравнить.'],['Обсудим тренды','Ой, там всегда есть над чем посмеяться.'],['Сейчас неудобно','Ладно, не отвлекаю.'])],
 sonya:[
 prompt('Как настроение? Давно спокойно не разговаривали.', ['Нормально','Рада слышать! Можно будет посидеть за кофе.'],['Не очень','Я рядом. Можешь рассказать, когда захочешь.'],['Позже напишу','Конечно, не спеши.']),
 prompt('Хочется уютного вечера: кино, кофе, разговоры.', ['Давай как-нибудь','Отлично, выберем удобное время.'],['Лучше поиграть','Кооп тоже люблю, будет весело.'],['Пока не выйдет','Ничего страшного.']),
 prompt('Расходы иногда наваливаются разом. Можно будет спросить совета?', ['Конечно, рассказывай','Спасибо, пока попробую разобраться сама.'],['Лучше планировать расходы','Согласна, надо распределять траты заранее.'],['Не могу помочь','Понимаю, без обид.'])]
};
// A second conversational turn is optional; a declined or deferred reply never
// commits a visit, purchase, loan or other gameplay action.
export const CONTACT_CONTINUATIONS:Record<CloseContactId,readonly [Branch,Branch,Branch]>={
 kuzya:[['А что бы ты сделал по-другому?','Начал бы с небольшой проверки идеи, а потом улучшал по результатам.'],['Давай обсудим при встрече','Да, вживую такие разговоры интереснее.'],['На сегодня хватит','Окей, ещё поговорим.']],
 yura:[['И что дальше?','Расскажу подробности, когда спокойно созвонимся.'],['Давай как-нибудь пересечёмся','Надо будет подобрать время между семейными делами.'],['Пока давай закончим','Давай, семье привет.']],
 vityok:[['Ну ты даёшь!','Ахаха, ну а что, зато не скучно!'],['Договоримся отдельно','Ладно, напишу потом, без суеты.'],['На сегодня всё','Понял, не достаю.']],
 vanya:[['Расскажи подробнее','Надо будет обсудить всё в компании, там точно найдётся над чем посмеяться.'],['Может, позже вместе выберемся?','Я за! Только сначала согласуем время.'],['Потом продолжим','Давай, на связи.']],
 alisa:[['Есть ещё что рассказать','Ой, давай! Я слушаю, не торопись.'],['Обсудим за кофе','Вот это будет нормальный разговор, без спешки.'],['Пойду отдыхать','Отдыхай, потом поболтаем.']],
 alinaMom:[['А как у тебя самой дела?','Всё хорошо, не волнуйтесь. Лучше расскажите, как у вас всё.'],['Увидимся и поговорим','Буду рада повидаться. И Верделла обязательно поглажу.'],['Созвонимся позже','Хорошо, берегите себя.']],
 ksyusha:[['А ты что думаешь?','Давай обсудим разные варианты, интересно узнать и твоё мнение.'],['Поговорим при встрече','С удовольствием, потом выберем удобное время.'],['На сегодня хватит','Окей, ещё спишемся.']],
 sonya:[['Хочется ещё поговорить','Я рядом, можешь спокойно всё рассказать.'],['Обсудим за чашкой кофе','Будет уютно, договоримся отдельно.'],['Продолжим позже','Конечно, не спеши.']]
};
const SCENARIO_CONTINUATIONS:Partial<Record<CloseContactId,Record<number,readonly [Branch,Branch,Branch]>>>={
 kuzya:{0:[['Какие механики тебе нравятся?','Когда один игрок прикрывает второго, а задачи действительно зависят от обоих.'],['Подберём игру с кампанией','Да, главное чтобы прогресс сохранялся для обоих.'],['Ещё обсудим','Окей, при встрече.']],1:[['Как проверяете результат?','Стараемся менять по одному параметру, иначе непонятно, что сработало.'],['Обсудим идеи для разработки','Давай, интересно сравнить наши подходы.'],['Удачи с работой','Спасибо, и вам удачи!']]},
 yura:{1:[['Какой формат реванша?','Лучше серия матчей, а не один случайный результат.'],['Устроим турнир компанией','Надо будет подобрать день, когда все свободны.'],['Ещё сыграем','Обязательно, без спешки.']],2:[['А что насчёт подачи?','Хорошая подача может вытянуть даже простой текст.'],['Послушаем музыку при встрече','Да, можно сравнить любимые треки.'],['Потом обсудим','Договорились.']]},
 vityok:{1:[['Только сначала спросим Алину','Да конечно, без согласия не останусь.'],['Ночёвку решим на месте','Окей, заранее уточним, если засидимся.'],['На сегодня хватит','Понял, не напрягаю.']],2:[['Надо найти стабильный заработок','Да, пора разобраться, куда устроиться.'],['Деньги обсудим отдельно','Конечно, без разрешения ничего не решаем.'],['Удачи','Спасибо, буду стараться.']]},
 vanya:{2:[['Как выбрать направление?','Я бы сначала посмотрел, что умею и за что готовы платить.'],['Обсудим развитие бизнеса','Давай, интересны разные идеи.'],['Потом поговорим','Окей, не горит.']]},
 alisa:{2:[['Хочется просто поговорить','Я тебя слушаю. Не буду давать советы, пока сама не попросишь.'],['Посидим вместе за кофе','Договоримся на удобное время, поболтаем без спешки.'],['Спасибо за поддержку','Всегда пожалуйста!']]},
 alinaMom:{1:[['Как приедешь, расчешешь его?','Конечно, если наш Куборь будет свободен и не устанет.'],['Проверим, есть ли корм и вкусняшки','Хорошо, только не перекармливайте его.'],['Передадим ему привет','Погладьте от меня нашего красавца.']],2:[['Выберем блюдо вместе','Да, посмотрим, какие продукты есть, и решим, что готовить.'],['Увидимся и поговорим','Буду рада повидаться. И Верделла обязательно поглажу.'],['Созвонимся позже','Хорошо, берегите себя.']],3:[['Обсудим, что готовили участники','Интересно, какие идеи можно потом повторить дома.'],['Посмотрим выпуск при встрече','Давай, выберем вместе, когда увидимся.'],['Потом обсудим','Хорошо, не отвлекаю.']]},
 ksyusha:{0:[['Обсудим развитие салона','Интересно, какие услуги хочется развивать дальше.'],['Поговорим об организации работы','Да, чтобы оставалось время ещё и на себя.'],['Пока сменим тему','Давай!']]},
 sonya:{2:[['Как ты справляешься с расходами?','Стараюсь сначала разобраться с обязательными платежами.'],['Обсудим отдельно','Хорошо, никаких обязательств.'],['На сегодня всё','Поняла, ещё поговорим.']]}
};
export function continuationContent(e:IncomingContact){return SCENARIO_CONTINUATIONS[e.contact]?.[e.scenario]??CONTACT_CONTINUATIONS[e.contact];}

export type IncomingContact={id:number;at:number;contact:CloseContactId;channel:ContactChannel;scenario:number;status:'new'|'read'|'answered'|'declined'|'missed';choice?:number;continuation?:number};
export type ContactInbox={nextId:number;items:Record<CharacterId,IncomingContact[]>;lastAt:Partial<Record<CharacterId,number>>};
export function initialContactInbox():ContactInbox{return {nextId:1,items:{vlad:[],alina:[]},lastAt:{}};}
export function contactInbox(s:Pick<GameState,'contactInbox'>){return s.contactInbox??initialContactInbox();}
export function unreadContacts(s:GameState,role:CharacterId){return contactInbox(s).items[role].filter(e=>e.status==='new'||e.status==='missed');}
export function incomingContent(e:IncomingContact){return INCOMING_CONTACTS[e.contact][e.scenario];}
export type IncomingContactCommand={type:'contact_incoming_read'|'contact_incoming_decline';id:number}|{type:'contact_incoming_reply'|'contact_incoming_continue';id:number;choice:number};
export function validContactInbox(v:unknown):v is ContactInbox{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const s=v as ContactInbox;
 if(!Number.isSafeInteger(s.nextId)||s.nextId<1||!s.items||Object.keys(s.items).sort().join(',')!=='alina,vlad'||!s.lastAt||!Object.entries(s.lastAt).every(([k,n])=>['vlad','alina'].includes(k)&&Number.isSafeInteger(n)&&n>=0))return false;
 const ids=new Set<number>();
 return (['vlad','alina'] as const).every(role=>{let prev=0;return Array.isArray(s.items[role])&&s.items[role].length<=80&&s.items[role].every(e=>{
 if(!e||!Number.isSafeInteger(e.id)||e.id<=prev||e.id>=s.nextId||ids.has(e.id)||!Number.isSafeInteger(e.at)||e.at<0||!isCloseContactId(e.contact)||!['sms','call'].includes(e.channel)||!Number.isInteger(e.scenario)||!INCOMING_CONTACTS[e.contact][e.scenario]||!['new','read','answered','declined','missed'].includes(e.status)||(e.status==='missed'&&e.channel!=='call')||(e.status==='answered'?!(Number.isInteger(e.choice)&&e.choice!>=0&&e.choice!<3):e.choice!==undefined))return false;
 if(e.continuation!==undefined&&(e.status!=='answered'||e.choice===2||!Number.isInteger(e.continuation)||e.continuation<0||e.continuation>2))return false;
 prev=e.id;ids.add(e.id);return true;
 });});
}
// Deterministic, bounded and online-only. Never start tasks, charge money or require replies.
export function advanceContactInbox(s:GameState,online:readonly CharacterId[]){
 const at=gameMinutes(s.clock),minute=s.clock.minute,day=s.clock.day;
 if(!online.length)return;
 const m=s.contactInbox??=initialContactInbox();
 for(const role of online){
  const list=m.items[role];
  for(const e of list)if(e.channel==='call'&&e.status==='new'&&at-e.at>=12)e.status='missed';
  if(minute<9*60||minute>=21*60||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role])continue;
  if(m.lastAt[role]!==undefined&&at-m.lastAt[role]!<180)continue;
  const today=list.filter(e=>Math.floor(e.at/1440)===day-1);
  if(today.length>=3||list.filter(e=>e.status==='new'||e.status==='missed').length>=5)continue;
  if(minute<9*60+(role==='vlad'?20:0)+today.length*180)continue;
  const own=CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle===role),other=CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle!==role);
  const recent=new Set(today.map(e=>e.contact));
  const order=[...own,...other];
  const present=new Set(s.guestVisits?.items.filter(v=>v.phase!=='leaving').map(v=>v.contact)??[]);
  const ranked=order.filter(id=>!recent.has(id)&&!present.has(id)).sort((a,b)=>{
   const score=(id:CloseContactId)=>{const p=contactProfile(id),last=list.filter(e=>e.contact===id).at(-1)?.at??-100000;return (at-last)/180+(p.circle===role?6:0)+(p.initiative==='veryHigh'?3:p.initiative==='high'?1:0)+((day+order.indexOf(id))%7)/10;};
   return score(b)-score(a);
  });
  const id=ranked[0];if(!id)continue;
  const previous=list.filter(e=>e.contact===id),scenario=previous.length%INCOMING_CONTACTS[id].length;
  const channel:ContactChannel=(day+today.length+order.indexOf(id))%3===0?'call':'sms';
  list.push({id:m.nextId++,at,contact:id,channel,scenario,status:'new'});m.items[role]=list.slice(-80);m.lastAt[role]=at;
 }
}
export function applyIncomingContact(source:GameState,role:CharacterId,c:Record<string,unknown>){
 if(!['contact_incoming_read','contact_incoming_decline','contact_incoming_reply','contact_incoming_continue'].includes(String(c.type))||!Number.isSafeInteger(c.id))return {ok:false as const,reason:'Неизвестный разговор'};
 const old=contactInbox(source).items[role].find(e=>e.id===c.id);
 if(!old)return {ok:false as const,reason:'Разговор недоступен'};
 if(c.type==='contact_incoming_continue'){
  if(old.status!=='answered'||old.choice===2||old.continuation!==undefined||typeof c.choice!=='number'||!Number.isInteger(c.choice)||c.choice<0||c.choice>2)return {ok:false as const,reason:'Продолжение недоступно'};
  const s=structuredClone(source);s.contactInbox!.items[role].find(e=>e.id===old.id)!.continuation=c.choice;s.revision++;return {ok:true as const,state:s};
 }
 if(old.status==='answered'||old.status==='declined')return {ok:false as const,reason:'Разговор завершён'};
 if(c.type==='contact_incoming_read'&&old.status==='read')return {ok:true as const,state:source};
 if(c.type==='contact_incoming_reply'&&!(typeof c.choice==='number'&&Number.isInteger(c.choice)&&c.choice>=0&&c.choice<3))return {ok:false as const,reason:'Выбери ответ'};
 const s=structuredClone(source),e=s.contactInbox!.items[role].find(x=>x.id===c.id)!;
 if(c.type==='contact_incoming_read')e.status='read';
 else if(c.type==='contact_incoming_decline')e.status='declined';
 else{
  e.status='answered';e.choice=c.choice as number;
  const at=gameMinutes(s.clock),b=(s.closeContacts??=initialCloseContacts()).bonds[e.contact][role];
  if(b.lastContact===undefined||Math.floor(b.lastContact/1440)<Math.floor(at/1440))b.closeness=Math.min(100,b.closeness+1);
  b.lastContact=at;
 }
 s.revision++;return {ok:true as const,state:s};
}
