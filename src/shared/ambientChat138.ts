import type {GameState,CharacterId} from './protocol';
import {isCloseContactId,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {groupParty,outingGroupParty} from './contactGroup128';
import {guestSeat,guestStation} from './guestVisits125';
import {pubSeated,pubPresentGuests} from './pubService129';
import {coffeehouseSeated,coffeehousePresent} from './coffeehouseService136';
import {activeCarRide} from './carRide';
type Lines=Record<CloseContactId,readonly [string,string,string]>;
const topics:readonly {title:string;lines:Lines}[]=[
 {title:'Свободное время',lines:{
 kuzya:['Иногда хочется оставить вечер вообще без рабочих чатов. А вы как отдыхаете?','Я бы на пару часов отключил все уведомления и занялся чем-нибудь для себя.','Договорились, сегодня без разговоров о дедлайнах.'],
 yura:['Надо бы иногда оставлять свободный вечер, не расписывая его заранее.','Мне нравится короткая встреча, если она не рушит планы семьи.','Вот и хорошо, главное не превращать отдых в обязанность.'],
 vityok:['Бля, вот бы день без всякой беготни и поисков работы. Что бы вы делали?','Я бы просто нормально поел, посидел с друзьями, а остальное по настроению.','Во, а то ещё расписание отдыха составим!'],
 vanya:['Как вы обычно переключаетесь после дня, когда всё время занят мелкими делами?','Мне бы фильм какой-нибудь посмотреть, не листая объявления параллельно.','Да, иногда самое простое занятие и есть лучший отдых.'],
 alisa:['Ой, хочется иногда вечера, когда можно просто болтать и никуда не бежать.','Мне бы спокойную встречу, вкусный кофе и никаких обязательных дел.','Вот, главное хорошее настроение, а не идеальная программа.'],
 alinaMom:['Как приятно, когда находится немного свободного времени. Как вам нравится отдыхать?','Я люблю спокойно погулять или посмотреть интересную передачу.','Да, важно оставлять время для себя и близких.'],
 ksyusha:['Интересно, у кого какие способы отвлечься от обычных дел?','Я бы попробовала какое-нибудь новое занятие, только без больших обязательств.','Блин, да, не обязательно всё время делать что-то полезное.'],
 sonya:['Хочется иногда провести вечер без спешки. Что вам помогает отдыхать?','Мне нравится просто выбрать фильм или спокойно поболтать.','Да, маленькие приятные моменты тоже важны.']}},
 {title:'Домашний уют',lines:{
 kuzya:['Кстати, что для вас делает дом удобным, а не просто красивым?','Я за понятное место для каждой вещи, иначе всё время что-то ищешь.','Да, главное чтобы самим было удобно, не ради чужих фотографий.'],
 yura:['Интересно, у каждого ведь своё представление о домашнем уюте.','Мне важно, чтобы дома было где спокойно собраться всей семьёй.','Согласен, привычные мелочи часто важнее дорогих покупок.'],
 vityok:['Брат, иногда смотрю на свой старый диван и думаю, что уют явно не в новой мебели.','Мне бы сначала убрать лишний хлам, а потом уже что-нибудь обновлять.','Бля, правильно, главное не устроить ремонт вместо отдыха.'],
 vanya:['Как думаете, что дома действительно стоит улучшать в первую очередь?','Я бы сначала посмотрел, что неудобно в обычной жизни, а не на ценник.','Хорошая мысль, нет смысла покупать всё сразу.'],
 alisa:['Ой, обожаю, когда дома свет мягкий, можно спокойно посидеть и поболтать.','Для меня уют — это ещё и возможность собраться с близкими.','Да, настроение создают не только вещи.'],
 alinaMom:['Мне нравится, когда дома спокойно и есть место для совместного ужина. А вам?','Даже небольшие перемены могут сделать привычную комнату приятнее.','Конечно, важнее всего, чтобы близким было хорошо.'],
 ksyusha:['Иногда хочется немного обновить домашнюю обстановку, но без лишних трат.','Можно начать с перестановки или хорошего освещения.','Да, не обязательно покупать что-то дорогое.'],
 sonya:['Для меня уютный дом — это когда вечером наконец можно выдохнуть. А у вас?','Люблю спокойный свет, чай и возможность заняться чем-нибудь приятным.','Вот, главное чтобы дома хотелось отдыхать.']}},
 {title:'Новые впечатления',lines:{
 kuzya:['А вы часто пробуете что-нибудь новое просто из интереса?','Мне нравится сначала проверить небольшую идею, а потом решать, стоит ли продолжать.','Да, даже неудачный эксперимент бывает интересным.'],
 yura:['Иногда надоедает проводить выходные по одному сценарию. Что бы вы поменяли?','Можно выбрать новое место, если оно подходит по времени всей семье.','Согласен, не обязательно каждый раз устраивать большой выезд.'],
 vityok:['Брат, надо бы как-нибудь придумать движ, которого ещё не было. Есть идеи?','Я за что-нибудь простое, чтобы не тратить полдня на подготовку.','Ахаха, лишь бы компания нормальная была.'],
 vanya:['Интересно иногда выбраться туда, где ещё не были. Как вы обычно выбираете?','Я бы сравнил пару вариантов, но без бесконечных поисков.','Да, лучше попробовать, чем неделю обсуждать.'],
 alisa:['Блин, хочется иногда сменить привычную обстановку. Куда бы вы выбрались?','Мне нравится, когда можно и что-нибудь новое увидеть, и нормально поговорить.','Ой, да, давайте когда-нибудь обсудим конкретный день.'],
 alinaMom:['Как хорошо иногда погулять в новом месте. Что вам особенно нравится?','Мне приятнее неспешная прогулка, где можно остановиться и посмотреть вокруг.','Да, новые впечатления не обязательно требуют долгой поездки.'],
 ksyusha:['Хочется попробовать что-то новое, но пока даже не знаю что. У вас бывает такое?','Я бы начала с пробного занятия или прогулки в незнакомом месте.','Хорошая мысль, не нужно сразу выбирать увлечение на всю жизнь.'],
 sonya:['Иногда думаю, что стоит разнообразить выходные. Что вы любите пробовать?','Мне интересно что-нибудь спокойное и новое, без суеты.','Да, главное по настроению, а не по обязанности.']}}
];
type Party={key:string;people:CloseContactId[]};
export type AmbientChat={party:string;people:CloseContactId[];topic:number;at:number;step:number;until:number;first:number};
export type AmbientChats=AmbientChat[];
const clock=(s:GameState)=>Math.floor(gameMinutes(s.clock));
const make=(key:string,people:CloseContactId[]):Party|undefined=>people.length>=2?{key,people:[...new Set(people)].sort()}:undefined;
export function ambientParty(s:GameState,role:CharacterId):Party|undefined{
 const a=s.characters[role];if(a.pose==='sleep'||a.pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift||activeCarRide(s,role))return;
 const pub=pubSeated(s,role);
 if(pub){const g=pubPresentGuests(s,pub.table);return make('pub|'+pub.table+'|'+g.map(x=>x.contact+':'+x.arriveAt).sort().join('|'),g.map(x=>x.contact));}
 const cafe=coffeehouseSeated(s,role);
 if(cafe){const g=coffeehousePresent(s,cafe.table);return make('coffeehouse|'+cafe.table+'|'+g.map(x=>x.contact+':'+x.arriveAt).sort().join('|'),g.map(x=>x.contact));}
 const home=groupParty(s,role);
 if(home&&home.guests.every(v=>{const p=guestSeat(v.slot,guestStation(v)).position;return Math.hypot(a.x-p.x,a.z-p.z)<=3.2;}))return make('home|'+home.key,home.guests.map(g=>g.contact));
 const outing=outingGroupParty(s,role);if(outing?.ready)return make(outing.key,outing.guests.map(g=>g.contact));
}
export function validAmbientChats(v:unknown):v is AmbientChats{
 if(!Array.isArray(v)||v.length>32)return false;
 return v.every((x:AmbientChat,i)=>!!x&&typeof x.party==='string'&&x.party.length>0&&x.party.length<=500&&Array.isArray(x.people)&&x.people.length>=2&&x.people.length<=4&&x.people.every(isCloseContactId)&&new Set(x.people).size===x.people.length&&Number.isSafeInteger(x.topic)&&x.topic>=0&&x.topic<topics.length&&Number.isSafeInteger(x.at)&&x.at>=0&&x.until===x.at+18&&Number.isInteger(x.step)&&x.step>=1&&x.step<=3&&Number.isInteger(x.first)&&x.first>=0&&x.first<x.people.length&&(i===0||v[i-1].at<=x.at));
}
export function advanceAmbientChats(s:GameState,available:readonly CharacterId[]){
 const now=clock(s),parties=new Map<string,Party>();
 for(const role of available){const party=ambientParty(s,role);if(party)parties.set(party.key,party);}
 if(!parties.size)return;
 const mailbox=s.contactMailbox??={nextId:1,items:{vlad:[],alina:[]}},chats=mailbox.ambientChats??=[];
 for(const party of parties.values()){
  const last=chats.filter(x=>x.party===party.key).at(-1);
  if(last&&now>=last.at&&now<last.until){
   last.step=Math.min(3,1+Math.floor((now-last.at)/2));continue;
  }
  if(last&&now-last.at<45)continue;
  const previous=chats.filter(x=>x.people.join('|')===party.people.join('|')).at(-1);
  if(previous&&now-previous.at<45)continue;
  chats.push({party:party.key,people:party.people,topic:previous?(previous.topic+1)%topics.length:0,at:now,until:now+18,step:1,first:previous?(previous.first+1)%party.people.length:0});
 }
 mailbox.ambientChats=chats.slice(-32);
}
export function ambientChatView(s:GameState,role:CharacterId){
 const party=ambientParty(s,role);if(!party)return;
 const chat=s.contactMailbox?.ambientChats?.filter(x=>x.party===party.key&&x.people.join('|')===party.people.join('|')).at(-1);
 if(!chat||clock(s)<chat.at||clock(s)>=chat.until)return;
 const topic=topics[chat.topic];
 return {title:topic.title,people:chat.people,lines:Array.from({length:chat.step},(_,i)=>{
  const contact=chat.people[(chat.first+i)%chat.people.length];
  const to= i>0?chat.people[(chat.first+i-1)%chat.people.length]:undefined;
  return {contact,to,text:topic.lines[contact][i]};
 })};
}
