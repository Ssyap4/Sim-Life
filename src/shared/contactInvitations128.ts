import type {CharacterId,GameState} from './protocol';
import {contactProfile,type CloseContactId} from './closeContacts125';
import {applyGuestVisit,guestVisits} from './guestVisits125';
import {applyGuestOuting,outingCanInvite,type OutingPlace} from './guestOutings125';
import {gameMinutes} from './life';
import {applyPub,pubInviteDenial} from './pubService129';
export type InvitationPlace='home'|'pub'|OutingPlace;
export type ContactInvitation={place:InvitationPlace;expiresAt:number;status:'offered'|'accepted'|'declined'|'expired'};
export const INVITATION_MINUTES=120;
type Options=Partial<Record<InvitationPlace,string>>;
export const CONTACT_INVITATIONS:Record<CloseContactId,Options>={
 kuzya:{pub:"Брат, раз ты в пабе, могу присоединиться. Обсудим игры и новые идеи?",home:'Брат, могу зайти? Обсудим идеи для игр и спокойно поболтаем.',park:'Я бы тоже выбрался в парк. Посидим у пруда?',venue:'Давай пересечёмся в PLAY ARENA, выберем игру на месте.'},
 yura:{pub:"Есть свободное время. Могу подойти в паб, немного поболтаем.",home:'У меня есть свободное время. Могу зайти, поболтаем и устроим реванш, если захочешь.',park:'Есть свободное время, давай встретимся в парке.',venue:'Давай встретимся в PLAY ARENA и выберем, во что сыграть.'},
 vityok:{pub:"Брат, ты в пабе? Подвинь стул, есть пара историй за жизнь!",home:'Брат, можно к вам заскочить? Есть истории, надо нормально посидеть.',park:'Слушай, давай пересечёмся в парке, поболтаем за жизнь.'},
 vanya:{pub:"Давай пересечёмся в пабе, хочу обсудить пару идей для своего дела.",home:'Брат, могу зайти? Есть пара идей для своего дела, интересно обсудить.',park:'Может, посидим у пруда и обсудим новые идеи?',cafe:'Давай пересечёмся в кафе, поболтаем про жизнь и заработок.',venue:'Давай увидимся в PLAY ARENA, там выберем развлечение.'},
 alisa:{pub:"Алин, могу к вам в паб присоединиться? Посидим, поболтаем!",home:'Алин, могу зайти? Поболтаем, выберем фильм или поиграем.',cafe:'Алин, давай встретимся за кофе? Есть что обсудить!',park:'Может, посидим в парке и спокойно поболтаем?',venue:'Давай увидимся в PLAY ARENA, хочется повеселиться.'},
 alinaMom:{home:'Алина, можно приехать? Повидаю вас и Верделла, если будет время — приготовим что-нибудь вместе.'},
 ksyusha:{pub:"Алин, если за столом есть место, могу заглянуть и обсудить новости.",home:'Алин, можно к вам? Обсудим работу, образы или выберем фильм.',cafe:'Давай встретимся в кафе, обсудим новости и планы.',park:'Может, посидим в парке и обменяемся новостями?',venue:'Давай увидимся в PLAY ARENA, выберем что-нибудь интересное.'},
 sonya:{pub:"Может, присоединюсь к тебе в пабе? Хочется спокойно поболтать.",home:'Алин, можно заглянуть? Хочется уютных посиделок и разговоров.',cafe:'Давай посидим за кофе, без спешки.',park:'Давай встретимся в парке, спокойно поговорим.',venue:'Может, встретимся в PLAY ARENA и выберем игру?'}
};
export function invitationDenial(s:GameState,role:CharacterId,id:CloseContactId,place:InvitationPlace){
 if(contactProfile(id).circle!==role||!CONTACT_INVITATIONS[id][place])return 'Такое приглашение недоступно';
 if(s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role]||s.careers.residents[role].shift)return 'Сначала освободитесь от дел';
 if(s.world.places[role]!==place)return 'Нужно находиться в месте встречи';
 if(guestVisits(s).items.some(v=>v.contact===id)||s.guestVisits?.outing?.contact===id)return 'Вы уже договорились о встрече';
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
export function invitationText(id:CloseContactId,i:ContactInvitation){return CONTACT_INVITATIONS[id][i.place]??'';}
export function acceptContactInvitation(s:GameState,role:CharacterId,id:CloseContactId,place:InvitationPlace){
 const reason=invitationDenial(s,role,id,place);if(reason)return {ok:false as const,reason};
 if(place==='pub')return applyPub(s,role,{type:'pub_invite',contact:id,sequence:s.world.sequence[role]});
 return place==='home'?applyGuestVisit(s,role,{type:'guest_invite',contact:id}):applyGuestOuting(s,role,{type:'guest_outing_invite',contact:id,place});
}
export function validContactInvitation(i:ContactInvitation|undefined,id:CloseContactId,at:number,role:CharacterId){
 if(i===undefined)return true;
 return !!i&&typeof i==='object'&&Object.keys(i).every(k=>['place','expiresAt','status'].includes(k))&&contactProfile(id).circle===role&&typeof i.place==='string'&&Object.hasOwn(CONTACT_INVITATIONS[id],i.place)&&i.expiresAt===at+INVITATION_MINUTES&&['offered','accepted','declined','expired'].includes(i.status);
}
