import {EXTRA_GROUP_TOPICS,GROUP_VARIANTS} from './dialogueContent138';
import type {CharacterId,GameState} from './protocol';
import {type CloseContactId} from './closeContacts125';
import {guestStation,guestAwayFromSeat,guestDiceActive,guestDogCalling,guestVisits} from './guestVisits125';
import {gameMinutes} from './life';
import {guestOutings,outingSeat} from './guestOutings125';
import {activeCarRide} from './carRide';
type Replies=readonly string[];
type GroupTopic={id:string;question:string;replies:Record<CloseContactId,Replies>};
const BASE_GROUP_TOPICS=[
 {id:'group_day',question:'Обсудить, как у всех прошёл день',replies:{
 kuzya:['У меня после работы голова ещё в тестах дронов. Хорошо хоть сейчас можно переключиться.','Сегодня хочется поговорить не только о работе.'],yura:['У нас дома опять целая история с игрушками. А как у вас?','После семейных дел приятно просто посидеть.'],vityok:['Брат, мой день — отдельный сериал. Потом расскажу, будете ржать.','У меня всё по плану: опять никакого плана.'],vanya:['День обычный, зато есть время обсудить новые идеи заработка.','Хорошо, что собрались. Можно наконец спокойно поговорить.'],alisa:['Давайте сначала хорошие новости, а потом всё остальное!','Ой, мне уже интересно, что у кого случилось.'],alinaMom:['Расскажите, как у вас дела. Надеюсь, не слишком устали.','Хорошо, что нашли время посидеть вместе.'],ksyusha:['У кого сегодня что получилось? Даже маленькая победа считается.','Предлагаю на время забыть про список дел.'],sonya:['Давайте вспомним хотя бы что-нибудь приятное за сегодня.','Хочется просто поболтать без спешки.']}},
 {id:'group_funny',question:'Обменяться смешными историями',replies:{
 kuzya:['Самое смешное, когда сложную проблему решает самая простая мелочь.','У нас бы половина рабочих историй в мемы пошла.'],yura:['С ребёнком каждый день можно собирать материал для комедии.','Только потом не будем спорить, кто рассказывает лучше!'],vityok:['Вот сейчас расскажу, как из обычного похода в магазин у меня получился цирк.','У меня таких историй на три вечера хватит!'],vanya:['Иногда самый тупой мем становится шуткой всей компании.','Надо запоминать такие истории, потом сами же будем смеяться.'],alisa:['Ой, только по порядку, а то я сейчас начну смеяться раньше конца!','Я уже представляю, как мы потом это будем вспоминать.'],alinaMom:['У нас с Верделлом тоже бывают очень смешные моменты.','Как хорошо, когда можно просто вместе посмеяться.'],ksyusha:['Мне нравится, когда смешно даже без всякой подготовки.','У каждого наверняка найдётся своя нелепая история.'],sonya:['Иногда самая обычная история смешит больше всего.','Вот за такие моменты и люблю домашние посиделки.']}},
 {id:'group_weekend',question:'Придумать планы на выходные',replies:{
 kuzya:['Я бы выбрал природу или хороший кооп, без спешки.','Можно спокойно посидеть у озера, когда у всех будет время.'],yura:['Сначала уточню семейные планы, а потом уже решим.','Если будет свободное окно, можно устроить игровое соревнование.'],vityok:['Главное собраться, а движ придумаем по ходу!','Я за домашние посиделки, чтобы не усложнять.'],vanya:['Можно выбрать новое место, где есть чем заняться компанией.','Я бы сравнил несколько вариантов и выбрал удобный для всех.'],alisa:['Кофе, кино или вылазка куда-нибудь — я за!','Давайте выберем то, где можно и поговорить, и повеселиться.'],alinaMom:['Договоритесь так, чтобы никто не торопился.','Можно приготовить что-нибудь вместе, если всем захочется.'],ksyusha:['Хочется выбраться куда-нибудь и сменить обстановку.','Можно обсудить кино или развлечения, главное согласовать время.'],sonya:['Я за уютный вечер, где никто никуда не спешит.','Можно сначала решить, что всем по настроению.']}},
 {id:'group_life',question:'Поговорить о жизни и будущих планах',replies:{
 kuzya:['Мне интересно, что каждый хочет изменить в ближайшее время.','Главное не забывать жить, пока занимаешься планами.'],yura:['Для меня важно, чтобы хватало времени на семью и на себя.','Лучше маленький реальный шаг, чем вечное обещание начать.'],vityok:['Мне бы с жизнью и отношениями наконец нормально разобраться.','Иногда хочется просто выговориться, а не опять делать вид, что всё отлично.'],vanya:['Мне интересно найти своё прибыльное дело. Надо проверять идеи, а не просто мечтать.','Я бы начал с небольшого бизнеса и посмотрел на реальный спрос.'],alisa:['Главное, чтобы каждый мог рассказать о своём без осуждения.','Иногда разговор с друзьями помогает понять, чего самой хочется.'],alinaMom:['Не забывайте отдыхать и беречь друг друга.','У каждого свой темп, главное не торопить себя.'],ksyusha:['Хочется расти в работе, но не забывать о жизни вне неё.','Интересно обменяться идеями, не обязательно сразу всё решать.'],sonya:['Хорошо, когда рядом есть люди, с которыми можно спокойно поговорить.','Пусть у каждого будет время и на свои планы, и на отдых.']}},
 {id:'group_food',question:'Обсудить любимую еду и домашние посиделки',replies:{
 kuzya:['Мне нравится простая еда, после которой можно спокойно посидеть и поговорить.','Главное, чтобы готовка не заняла весь вечер.'],yura:['Семейный ужин — хороший способ собраться вместе.','Можно придумать блюдо, которое понравится всем.'],vityok:['Брат, главное не забыть вкусняшки, а то одними разговорами не наешься!','Я за простую еду и нормальную компанию.'],vanya:['Я бы выбрал что-нибудь вкусное без лишних расходов.','Можно сравнить, что выгоднее приготовить дома, а что заказать.'],alisa:['Ой, давайте придумаем уютное меню для следующей встречи!','Мне нравится, когда можно сидеть за столом и болтать.'],alinaMom:['Можно сначала посмотреть, какие продукты есть дома, а потом выбрать рецепт.','Я с удовольствием помогу приготовить что-нибудь при следующей встрече.'],ksyusha:['Интересно, какие блюда у всех любимые.','Можно придумать меню без сложной готовки.'],sonya:['Тёплый домашний ужин и разговоры — уже хороший вечер.','Я за что-нибудь простое, чтобы осталось время на общение.']}}
] as const satisfies readonly GroupTopic[];
function expandedGroup(t:GroupTopic):GroupTopic{
 const extra=GROUP_VARIANTS[t.id];
 const add=(id:CloseContactId)=>[...t.replies[id],...(extra?.[id]??[])];
 return {...t,replies:{kuzya:add('kuzya'),yura:add('yura'),vityok:add('vityok'),vanya:add('vanya'),alisa:add('alisa'),alinaMom:add('alinaMom'),ksyusha:add('ksyusha'),sonya:add('sonya')}};
}
export const GROUP_TOPICS:readonly GroupTopic[]=[...BASE_GROUP_TOPICS.map(expandedGroup),...EXTRA_GROUP_TOPICS];
export function groupTopic(id:unknown){return GROUP_TOPICS.find(t=>t.id===id);}
export const OUTING_GROUP_RANGE=3.8;
export function outingGroupParty(s:GameState,role:CharacterId){
 const at=gameMinutes(s.clock),place=s.world.places[role],actor=s.characters[role];if(actor.pose==='sleep'||actor.pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift||activeCarRide(s,role))return;
 const guests=guestOutings(s).filter(o=>o.role===role&&o.place===place&&o.phase==='meeting'&&at>=o.arriveAt+1&&at<o.endAt&&!o.badminton&&!o.venueMatch&&(!o.order||at>=o.order.until)).sort((a,b)=>a.contact.localeCompare(b.contact));
 if(guests.length!==2)return;const [a,b]=guests;const ready=guests.every(o=>{const p=outingSeat(o).position;return Math.hypot(actor.x-p.x,actor.z-p.z)<=OUTING_GROUP_RANGE;});
 return {guests:[a,b] as const,place:a.place,ready,key:'outing|'+place+'|'+guests.map(o=>o.contact+':'+o.station+':'+o.arriveAt).join('|')};
}
export function groupParty(s:GameState,role:CharacterId){
 const at=gameMinutes(s.clock);
 if(s.world.places[role]!=='home'||s.characters[role].pose==='sleep'||s.characters[role].pose==='work')return undefined;
 const guests=guestVisits(s).items.filter(v=>v.phase==='visiting'&&at>=v.arriveAt+1&&at<v.endAt&&!v.overnight&&!guestAwayFromSeat(v,at)&&!v.media&&!v.hookah&&!guestDiceActive(v,at)&&!guestDogCalling(s,v)).sort((a,b)=>a.slot-b.slot);
 if(guests.length!==2||guestStation(guests[0])!==guestStation(guests[1]))return undefined;
 const [a,b]=guests,station=guestStation(a);
 return {guests:[a,b] as const,station,key:station+'|'+guests.map(v=>v.contact+':'+v.slot+':'+(v.firstArrival??v.arriveAt)+':'+v.arriveAt).join('|')};
}
