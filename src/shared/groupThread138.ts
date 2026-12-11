import type {CharacterId,GameState} from './protocol';
import {isCloseContactId,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {MORE_GROUP_THREADS,type GroupRound} from './groupThreadMore138';
const rounds:readonly GroupRound[]=[
 {choices:['Давайте на природу, без городской суеты.','Может, устроим домашний вечер с играми?','Я за кафе и прогулку, спокойно поболтаем.','Хочется попробовать новое развлечение.','Давайте каждый скажет, чего ему хочется.','Пока ничего не планируем, просто отдыхаем.'],voices:{
 kuzya:['У озера можно без телефонов посидеть, я за.','Только кооп, где каждый реально участвует.','Нормально, заодно обсудим что-нибудь нерабочее.','Я бы попробовал что-нибудь, чего ещё никто не умеет.','Так разумнее, не будем выбирать за всех.','Согласен, бля, иногда планы только мешают отдыхать.'],
 yura:['Если заранее договоримся дома, с удовольствием.','Мне бы пару матчей, а не до утра.','Хороший вариант, не нужно ехать далеко.','Давайте что-нибудь, где есть небольшое соревнование.','Я сначала сверю семейный график.','Да, сегодня без расписания.'],
 vityok:['О, нахер город, я за костёр и еду!','Только не зовите меня в игру, где надо читать учебник.','Ну если потом нормально поесть, я за.','Вот это уже интересно, главное не скучать.','Мой голос за движ и нормальную компанию.','Брат, наконец-то без совещания!'],
 vanya:['Можно выбрать место поближе, чтобы день не ушёл на дорогу.','Поиграем, потом фильм какой-нибудь.','Я за, можно даже спонтанно собраться.','Давайте сравним пару мест, где ещё не были.','Главное, чтобы всем было интересно.','Да, не обязаны решать всё прямо сейчас.'],
 alisa:['Ой, на природе можно ещё красивые фотки сделать.','Я за лёгкий кооп и вкусняшки!','Вот это мне нравится, можно нормально поговорить.','Блин, давно хочется чего-нибудь нового.','Давайте без давления, каждый предложит своё.','Хорошо, просто поболтаем.'],
 alinaMom:['Хорошо бы выбрать место с удобной прогулкой.','Можно приготовить что-нибудь вкусное и посидеть вместе.','Мне нравится такой спокойный отдых.','Главное, чтобы всем было удобно.','Послушаем каждого, а потом решим.','Хорошо, не будем торопиться.'],
 ksyusha:['Можно выбрать красивое место и прогуляться.','Главное, чтобы всем было чем заняться.','Я за, давно хочется спокойно посидеть.','О, я бы попробовала что-нибудь новое!','Интересно, какие у всех будут идеи.','Блин, тоже иногда хочется без планов.'],
 sonya:['Я за, если получится спокойно отдохнуть.','Уютный вечер дома тоже звучит классно.','Кофе и прогулка — отличный вариант.','Давайте только без слишком утомительной программы.','Хорошо, пусть каждый скажет своё мнение.','Да, сегодня можно просто быть вместе.']
 }},
 {choices:['Главное, чтобы всем подошло время.','Давайте без лишних расходов.','Можно совместить два варианта.','Не будем расписывать каждую минуту.','Лучше потом отдельно договориться о встрече.','Ладно, сменим тему.'],voices:{
 kuzya:['Сначала выясним, когда у всех реально свободное окно.','Не вижу смысла переплачивать только ради красивой вывески.','Можно, если не получится два мероприятия вместо отдыха.','Вот, оставим пространство для импровизации.','Да, отдельно решим, без обещаний за других.','Давайте, есть ещё куча тем.'],
 yura:['Мне так проще согласовать всё с семьёй.','Согласен, компания важнее дорогого места.','Только не растягивайте на весь день.','Лучше знать начало, а остальное по настроению.','Хорошо, потом уточним графики.','Давайте, а то уже как рабочее совещание.'],
 vityok:['Бля, только не на семь утра!','Вот это правильный разговор, брат.','Если без беготни, то вообще збс.','Да нахер расписание на отдыхе!','Потом напишите, я скажу как с делами.','Во, а то ещё протокол составим!'],
 vanya:['Да, сначала время, потом место.','Хорошо, выберем разумный вариант.','Два занятия в одном районе вполне реально.','Главное не зависнуть на дороге.','Договорились, обсудим конкретику потом.','Я за, давайте о чём-нибудь другом.'],
 alisa:['Лучше день, когда никто не сбегает через час.','Да, можно хорошо отдохнуть и без больших трат.','Кофе после прогулки звучит идеально.','Ой, да, не надо превращать выходной в список задач.','Отлично, потом спишемся.','Давайте! Как у вас вообще настроение?'],
 alinaMom:['Подберём день, когда у всех меньше дел.','Можно обойтись простыми вещами.','Если останутся силы, почему бы нет.','Хорошо, пусть будет спокойно.','Конечно, договоримся заранее.','Хорошо, расскажите что-нибудь ещё.'],
 ksyusha:['Я смогу уточнить, когда будет понятно с заказами.','Можно найти интересные варианты без дорогих билетов.','Мне нравится, когда есть выбор по настроению.','Да, не хочется вечно смотреть на часы.','Хорошо, потом решим.','Давайте, хочется ещё поболтать.'],
 sonya:['Сверю смены, тогда будет понятнее.','Согласна, не надо тратить всё на один вечер.','Можно начать с чего-нибудь лёгкого, а потом решить.','Вот, без обязательной программы.','Договорились, напишу когда освобожусь.','Хорошо, рассказывайте что нового.']
 }}
];
const WEEKEND='group_weekend';
const topicDefinition=(topic:string)=>topic===WEEKEND?{title:'Планы на выходные',rounds}:Object.hasOwn(MORE_GROUP_THREADS,topic)?MORE_GROUP_THREADS[topic]:undefined;
export type GroupThread={id:string;party:string;people:CloseContactId[];at:number;choices:number[];topic?:string;serial?:number};
const threadId=(party:string,at:number,topic?:string,serial?:number)=>party+'@'+at+(topic===undefined&&serial===undefined?'':'#'+topic+'#'+serial);
export type GroupThreads=Partial<Record<CharacterId,GroupThread>>;
type Party={key:string;people:readonly CloseContactId[]};
export const groupThreadParty=(prefix:string,guests:readonly {contact:CloseContactId;arriveAt:number}[]):Party=>({key:prefix+'|'+guests.map(g=>g.contact+':'+g.arriveAt).sort().join('|'),people:guests.map(g=>g.contact).sort()});
export function validGroupThreads(v:unknown):v is GroupThreads{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 return Object.entries(v).every(([role,x])=>['vlad','alina'].includes(role)&&!!x&&typeof x==='object'&&typeof x.party==='string'&&x.party.length>0&&x.party.length<=500&&Number.isSafeInteger(x.at)&&x.at>=0&&(x.topic===undefined&&x.serial===undefined||typeof x.topic==='string'&&!!topicDefinition(x.topic)&&Number.isSafeInteger(x.serial)&&x.serial>=1)&&x.id===threadId(x.party,x.at,x.topic,x.serial)&&Array.isArray(x.people)&&x.people.length>=2&&x.people.length<=4&&x.people.every(isCloseContactId)&&new Set(x.people).size===x.people.length&&Array.isArray(x.choices)&&x.choices.length<=(topicDefinition(x.topic??WEEKEND)?.rounds.length??-1)&&x.choices.every((i:unknown)=>typeof i==='number'&&Number.isInteger(i)&&i>=0&&i<6));
}
export function startGroupThread(s:GameState,role:CharacterId,topic:string,party:Party){
 const def=topicDefinition(topic);if(!def||party.people.length<2||party.people.length>4||new Set(party.people).size!==party.people.length)return;
 const at=Math.floor(gameMinutes(s.clock)),mail=s.contactMailbox??={nextId:1,items:{vlad:[],alina:[]}},threads=mail.groupThreads??={};
 const current=threads[role];
 if(current?.party===party.key&&(current.topic??WEEKEND)===topic&&(current.choices.length<def.rounds.length||current.at===at))return;
 const serial=(current?.serial??0)+1;if(!Number.isSafeInteger(serial))return;
 threads[role]={id:threadId(party.key,at,topic,serial),party:party.key,people:[...party.people],at,topic,serial,choices:[]};
}
export function groupThreadView(s:GameState,role:CharacterId,party:Party){
 const t=s.contactMailbox?.groupThreads?.[role];
 if(!t||t.party!==party.key||t.people.join('|')!==party.people.join('|'))return;
 const def=topicDefinition(t.topic??WEEKEND);if(!def)return;
 const history=t.choices.map((choice,step)=>{
  const round=def.rounds[step];
  const replies:{contact:CloseContactId;text:string;to?:CloseContactId}[]=t.people.map(contact=>({contact,text:round.voices[contact][choice]}));
  if(round.reactions){
   // The next participant addresses an actual preceding speaker; stable on reload.
   const speaker=(choice+step)%t.people.length,other=(speaker+1)%t.people.length;
   replies.push({contact:t.people[speaker],to:t.people[other],text:round.reactions[choice]});
  }
  return {answer:round.choices[choice],replies};
 });
 return {id:t.id,title:def.title,step:t.choices.length,choices:def.rounds[t.choices.length]?.choices??[],history};
}
export function chooseGroupThread(s:GameState,role:CharacterId,party:Party,c:Record<string,unknown>){
 const view=groupThreadView(s,role,party);
 if(!view||view.id!==c.id||view.step!==c.step||typeof c.choice!=='number'||!Number.isInteger(c.choice)||c.choice<0||c.choice>=view.choices.length)return false;
 s.contactMailbox!.groupThreads![role]!.choices.push(c.choice);return true;
}
