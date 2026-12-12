import type {CharacterId,GameState} from './protocol';
import {MEETING_REASONS_141,meetingReasonText,meetingReasonValid} from './meetingReasons141';
import {npcSocialWorkOffer} from './npcWork135';
import {contactProfile,residentialHomeOccupied,type CloseContactId} from './closeContacts125';
import {applyGuestVisit,guestVisits} from './guestVisits125';
import {applyGuestOuting,outingCanInvite,type OutingPlace} from './guestOutings125';
import {gameMinutes} from './life';
import {townLiveMeeting} from './townLife137';
import {applyPub,pubInviteDenial} from './pubService129';
import {applyCoffeehouse,coffeehouseInviteDenial} from './coffeehouseService136';
export type InvitationPlace='home'|'pub'|'coffeehouse'|OutingPlace;
import {applySocialPlan,pubPlanBusy,validPubPlan,PUB_PLAN_GRACE,socialPlanTime,socialPlanContact,type SocialPlanPlace} from './socialPlans130';
export type ContactInvitation={reason?:number;planned?:true;townVisitStart?:number;place:InvitationPlace;expiresAt:number;status:'offered'|'accepted'|'declined'|'expired'};
export const INVITATION_MINUTES=120;
type Options=Partial<Record<InvitationPlace,string>>;
export const CONTACT_INVITATIONS:Record<CloseContactId,Options>={
 kuzya:{cafe:'Брат, давай встретимся в кафе, поговорим про игры и жизнь.',coffeehouse:'Брат, давай за чашкой флэт уайта обсудим прототип? В новой кофейне у пруда.',pub:"Брат, раз ты в пабе, могу присоединиться. Обсудим игры и новые идеи?",home:'Брат, могу зайти? Обсудим идеи для игр и спокойно поболтаем.',park:'Я бы тоже выбрался в парк. Посидим у пруда?',venue:'Давай пересечёмся в PLAY ARENA, выберем игру на месте.'},
 yura:{cafe:'Есть немного свободного времени, давай посидим в кафе и поболтаем.',coffeehouse:'Есть часик перед домашними делами. Кофе и поговорим про игры?',pub:"Есть свободное время. Могу подойти в паб, немного поболтаем.",home:'У меня есть свободное время. Могу зайти, поболтаем и устроим реванш, если захочешь.',park:'Есть свободное время, давай встретимся в парке.',venue:'Давай встретимся в PLAY ARENA и выберем, во что сыграть.'},
 vityok:{cafe:'Брат, давай перекусим в кафе, есть о чём поболтать.',coffeehouse:'Брат, махнём за кофе со сгущёнкой? Расскажу, как с подработкой вышло.',pub:"Брат, ты в пабе? Подвинь стул, есть пара историй за жизнь!",home:'Брат, можно к вам заскочить? Есть истории, надо нормально посидеть.',park:'Слушай, давай пересечёмся в парке, поболтаем за жизнь.'},
 vanya:{coffeehouse:'Давай в кофейне у пруда прикинем пару идей по заработку, за капучино.',pub:"Давай пересечёмся в пабе, хочу обсудить пару идей для своего дела.",home:'Брат, могу зайти? Есть пара идей для своего дела, интересно обсудить.',park:'Может, посидим у пруда и обсудим новые идеи?',cafe:'Давай пересечёмся в кафе, поболтаем про жизнь и заработок.',venue:'Давай увидимся в PLAY ARENA, там выберем развлечение.'},
 alisa:{coffeehouse:'Алин, хочу лавандовый раф и наши разговоры! Сходим в кофейню?',pub:"Алин, могу к вам в паб присоединиться? Посидим, поболтаем!",home:'Алин, могу зайти? Поболтаем, выберем фильм или поиграем.',cafe:'Алин, давай встретимся за кофе? Есть что обсудить!',park:'Может, посидим в парке и спокойно поболтаем?',venue:'Давай увидимся в PLAY ARENA, хочется повеселиться.'},
 alinaMom:{coffeehouse:'Алина, давай посидим у прудика за чаем с десертом. Как у вас дела?',home:'Алина, можно приехать? Повидаю вас и Верделла, если будет время — приготовим что-нибудь вместе.'},
 ksyusha:{coffeehouse:'Алин, побалуем себя рафом и поболтаем про новые образы?',pub:"Алин, если за столом есть место, могу заглянуть и обсудить новости.",home:'Алин, можно к вам? Обсудим работу, образы или выберем фильм.',cafe:'Давай встретимся в кафе, обсудим новости и планы.',park:'Может, посидим в парке и обменяемся новостями?',venue:'Давай увидимся в PLAY ARENA, выберем что-нибудь интересное.'},
 sonya:{coffeehouse:'Хочется уютного места, жасминового чая и спокойного разговора. Встретимся у пруда?',pub:"Может, присоединюсь к тебе в пабе? Хочется спокойно поболтать.",home:'Алин, можно заглянуть? Хочется уютных посиделок и разговоров.',cafe:'Давай посидим за кофе, без спешки.',park:'Давай встретимся в парке, спокойно поговорим.',venue:'Может, встретимся в PLAY ARENA и выберем игру?'}
};
const PUB_FROM_HOME:Partial<Record<CloseContactId,string>>={kuzya:'Брат, через час в Хмель и солод? Есть идеи, хочу обсудить.',yura:'Есть свободный час вечером. Встретимся в пабе?',vityok:'Брат, через час в паб? Давно нормально не сидели!',vanya:'Давай через час в Хмель и солод, расскажу пару бизнес-идей.',alisa:'Алин, через час в паб? Посидим, поболтаем!',ksyusha:'Алин, есть время через час? Давай в паб, обсудим новости.',sonya:'Может, через час встретимся в пабе? Хочется поболтать.'};
export function plannedPubDenial(s:GameState,role:CharacterId,id:CloseContactId,place:SocialPlanPlace='pub'){
 const at=Math.floor(gameMinutes(s.clock)),startAt=at+60;
 if(!CONTACT_INVITATIONS[id][place]||!socialPlanContact(role,id,place))return 'Такое приглашение недоступно';
 if(s.pubPlan&&at<s.pubPlan.expiresAt)return 'Уже есть запланированная встреча';
 if(pubPlanBusy(s,id))return 'Друг уже на встрече';
 if(!socialPlanTime(place,startAt)||!validPubPlan({host:role,contacts:[id],startAt,expiresAt:startAt+PUB_PLAN_GRACE,place})||Math.floor(at/1440)!==Math.floor(startAt/1440))return 'Нет подходящего времени встречи';
 if(s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift)return 'Сначала освободитесь от дел';
}
export function proposePlannedPub(s:GameState,role:CharacterId,id:CloseContactId):ContactInvitation|undefined{
 if(s.world.places[role]!=='home'||s.clock.minute<720||plannedPubDenial(s,role,id))return;
 return {place:'pub',planned:true,expiresAt:Math.floor(gameMinutes(s.clock))+INVITATION_MINUTES,status:'offered'};
}
export function proposePlannedOuting(s:GameState,role:CharacterId,id:CloseContactId):ContactInvitation|undefined{
 if(s.world.places[role]!=='home'||s.clock.minute<720)return;
 const places:SocialPlanPlace[]=s.clock.day%4===0?['coffeehouse','cafe','park','venue','pub']:s.clock.day%4===2?['pub','coffeehouse','cafe','park','venue']:s.clock.day%4===3?['venue','park','coffeehouse','cafe','pub']:['cafe','coffeehouse','park','venue','pub'];
 const place=places.find(p=>!plannedPubDenial(s,role,id,p));
 return place?{place,planned:true,expiresAt:Math.floor(gameMinutes(s.clock))+INVITATION_MINUTES,status:'offered'}:undefined;
}

/** Additional, invitation-only initiative, independent of the ordinary SMS quota. */
export function proposeFriendMeeting(s:GameState,role:CharacterId,id:CloseContactId,previous:readonly ContactInvitation[]):ContactInvitation|undefined{
 const at=Math.floor(gameMinutes(s.clock)),start=at+60;
 if(contactProfile(id).circle!==role||s.world.places[role]==='home'&&s.characters[role].pose==='sleep')return;
 if(npcSocialWorkOffer(id,start).kind==='away')return;
 const places:SocialPlanPlace[]=['coffeehouse','cafe','pub','park','venue'];
 const eligible=places.filter(p=>!plannedPubDenial(s,role,id,p));
 if(!eligible.length)return;
 const last=previous.at(-1),lastIndex=eligible.indexOf(last?.place as SocialPlanPlace);
 const place=eligible[(lastIndex>=0?lastIndex+1:s.clock.day+id.length)%eligible.length];
 const reason=(previous.filter(i=>i.reason!==undefined).at(-1)?.reason??-1)+1;
 return {place,planned:true,reason:reason%MEETING_REASONS_141[id].length,expiresAt:at+INVITATION_MINUTES,status:'offered'};
}
export function invitationDenial(s:GameState,role:CharacterId,id:CloseContactId,place:InvitationPlace,planned?:true,townVisitStart?:number){
 if(townVisitStart!==undefined){const meeting=townLiveMeeting(s,id,role);if(!meeting||meeting.place!==place||meeting.start!==townVisitStart)return 'Друг уже ушёл или встреча закончилась';if(s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift)return 'Сначала освободитесь от дел';return;}
 if(npcSocialWorkOffer(id,gameMinutes(s.clock)).kind==='away')return 'Друг в командировке';
 if(residentialHomeOccupied(s,id))return 'У друга сейчас гости';
 if(planned)return place!=='home'?plannedPubDenial(s,role,id,place):'Такое приглашение недоступно';
 if(contactProfile(id).circle!==role||!CONTACT_INVITATIONS[id][place])return 'Такое приглашение недоступно';
 if(s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift)return 'Сначала освободитесь от дел';
 if(s.world.places[role]!==place)return 'Нужно находиться в месте встречи';
 if(guestVisits(s).items.some(v=>v.contact===id)||(s.guestVisits?.outing?.contact===id||s.guestVisits?.secondOuting?.contact===id))return 'Вы уже договорились о встрече';
 if(place==='coffeehouse')return coffeehouseInviteDenial(s,role,id);
 if(s.coffeehouse?.guests.some(g=>g.contact===id))return 'Друг уже в кофейне';
 if(place==='pub')return pubInviteDenial(s,role,id);
 if(s.pub?.guests?.some(g=>g.contact===id))return 'Друг уже в пабе';
 if(place==='home')return s.clock.minute<540||s.clock.minute>=1260?'Время визитов с 09:00 до 21:00':guestVisits(s).items.length>=2?'Дома уже два гостя':undefined;
 return outingCanInvite(s,id,place)?undefined:'Встреча сейчас недоступна';
}
export function proposeContactInvitation(s:GameState,role:CharacterId,id:CloseContactId):ContactInvitation|undefined{
 const place=s.world.places[role] as InvitationPlace;
 if(!CONTACT_INVITATIONS[id][place]||invitationDenial(s,role,id,place))return;
 return {place,expiresAt:Math.floor(gameMinutes(s.clock))+INVITATION_MINUTES,status:'offered'};
}
export function proposeTownInvitation(s:GameState,role:CharacterId,id:CloseContactId):ContactInvitation|undefined{
 const at=Math.floor(gameMinutes(s.clock)),meeting=townLiveMeeting(s,id,role);
 if(!meeting||!CONTACT_INVITATIONS[id][meeting.place]||meeting.until-at<14||s.world.places[role]===meeting.place)return;
 return {place:meeting.place,townVisitStart:meeting.start,expiresAt:Math.min(at+INVITATION_MINUTES,meeting.until),status:'offered'};
}
export function invitationText(id:CloseContactId,i:ContactInvitation){
 if(i.reason!==undefined&&i.planned&&i.place!=='home'&&meetingReasonValid(id,i.reason))return meetingReasonText(id,i.reason,i.place);
 if(i.townVisitStart!==undefined){
  const venue=i.place==='coffeehouse'?'в кофейне «Зёрна и уют»':'в пабе «Хмель и солод»';
  const prefix=id==='alinaMom'?'Алина, я сейчас ':id==='alisa'||id==='ksyusha'||id==='sonya'?'Алин, я сейчас ':'Привет! Я сейчас ';
  return prefix+venue+'. Если есть свободное время, подходи, за столом есть место!';
 }
 return (i.planned?(i.place==='pub'?PUB_FROM_HOME[id]:CONTACT_INVITATIONS[id][i.place]+' Через час удобно?'):CONTACT_INVITATIONS[id][i.place])??'';}
export function acceptContactInvitation(s:GameState,role:CharacterId,id:CloseContactId,place:InvitationPlace,planned?:true,townVisitStart?:number){
 const reason=invitationDenial(s,role,id,place,planned,townVisitStart);if(reason)return {ok:false as const,reason};
 if(townVisitStart!==undefined){const state=structuredClone(s);state.revision++;return {ok:true as const,state};}
 if(planned)return applySocialPlan(s,role,{type:'social_pub_plan',contacts:[id],delay:60,place});
 if(place==='coffeehouse')return applyCoffeehouse(s,role,{type:'coffeehouse_invite',contact:id,sequence:s.world.sequence[role]});
 if(place==='pub')return applyPub(s,role,{type:'pub_invite',contact:id,sequence:s.world.sequence[role]});
 return place==='home'?applyGuestVisit(s,role,{type:'guest_invite',contact:id}):applyGuestOuting(s,role,{type:'guest_outing_invite',contact:id,place});
}
export function validContactInvitation(i:ContactInvitation|undefined,id:CloseContactId,at:number,role:CharacterId){
 if(i===undefined)return true;
 return !!i&&typeof i==='object'&&Object.keys(i).every(k=>['place','expiresAt','status','planned','townVisitStart','reason'].includes(k))&&(i.reason===undefined||i.planned===true&&i.townVisitStart===undefined&&meetingReasonValid(id,i.reason))&&contactProfile(id).circle===role&&typeof i.place==='string'&&Object.hasOwn(CONTACT_INVITATIONS[id],i.place)&&(i.planned===undefined||i.planned===true&&i.place!=='home'&&socialPlanContact(role,id,i.place))&&(i.townVisitStart===undefined?i.expiresAt===at+INVITATION_MINUTES:
  i.planned===undefined&&(i.place==='coffeehouse'||i.place==='pub')&&Number.isSafeInteger(i.townVisitStart)&&i.townVisitStart>=0&&i.townVisitStart<=at&&Number.isSafeInteger(i.expiresAt)&&i.expiresAt>at&&i.expiresAt<=at+INVITATION_MINUTES)&&['offered','accepted','declined','expired'].includes(i.status);
}
