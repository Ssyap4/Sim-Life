import type {CharacterId,GameState} from './protocol';
import {type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {guestVisits,guestStation,guestAwayFromSeat,guestDogCalling,guestDiceActive,guestDrinking,guestEating,guestDiceReady,guestLivingRoomReady,guestLikesMedia,guestConsoleChoices,guestConsoleReady,guestHookahReady,guestKitchenReady,guestDrinkChoices,guestCoffeeChoices,GUEST_DRINK_LIMIT,type GuestVisit} from './guestVisits125';

type IdeaKind='dice'|'living'|'console'|'hookah'|'kitchen'|'drink'|'coffee'|'talk';
export type GuestIdea={key:string;kind:IdeaKind;text:string;target:string};
const TEXT:Record<CloseContactId,Partial<Record<IdeaKind,string>>>={
 kuzya:{dice:'Давай пару раундов в кости, посмотрим, кому повезёт.',console:'Если есть время, давай пройдём немного коопа.',living:'Может, переберёмся к приставке?',hookah:'Посидим на веранде, обсудим игры?',talk:'Есть одна интересная идея по разработке, хочу обсудить.'},
 yura:{dice:'Давай устроим дружеский реванш в кости.',console:'Есть время на пару раундов? Давай сыграем.',living:'Может, перейдём к приставке?',talk:'Расскажу, как у нас дома дела, да и твои новости интересно услышать.'},
 vityok:{dice:'Брат, погнали в кости, чисто поржать.',hookah:'Брат, посидим на веранде? Хочется поговорить за жизнь.',talk:'Брат, у меня история, ты сейчас охренеешь.'},
 vanya:{living:'Может, перейдём в гостиную, там спокойно поболтаем?',hookah:'Давай посидим на веранде, есть одна идея заработка.',talk:'Хочу обсудить с тобой пару идей своего дела.'},
 alisa:{coffee:'Может, кофе и немного девичьих разговоров?',drink:'Давай попьём чего-нибудь и спокойно поболтаем.',living:'Может, переберёмся в гостиную и выберем фильм?',console:'Давай немного поиграем вдвоём!',talk:'Ой, есть что рассказать, только устраивайся поудобнее!'},
 alinaMom:{kitchen:'Если хотите, помогу приготовить что-нибудь вместе.',coffee:'Давайте посидим за чашкой кофе.',drink:'Хочется немного посидеть за чаем и поговорить.',living:'Может, посмотрим что-нибудь вместе?',talk:'Расскажите, как у вас дела, и как там Верделл?'},
 ksyusha:{living:'Может, выберем что-нибудь посмотреть в гостиной?',console:'Давай ненадолго отвлечёмся и поиграем.',dice:'Хочется чего-нибудь весёлого, сыграем в кости?',talk:'Есть пара новостей и идей, давай обсудим.'},
 sonya:{coffee:'Может, устроим спокойные посиделки за кофе?',drink:'Хочется уютно посидеть с чашкой чего-нибудь тёплого.',living:'Может, выберем кино и устроимся на диване?',console:'Можно немного поиграть вместе, без спешки.',talk:'Давай просто поболтаем, как у тебя всё?'}
};
const ready=(s:GameState,role:CharacterId,v:GuestVisit)=>{
 const at=gameMinutes(s.clock);
 return v.host===role&&v.phase==='visiting'&&at>=v.arriveAt+5&&at+12<v.endAt&&s.world.places[role]==='home'&&s.characters[role].pose!=='sleep'&&s.characters[role].pose!=='work'&&!s.activeShifts[role]&&!v.overnight&&!v.media&&!v.hookah&&!guestAwayFromSeat(v,at)&&!guestDogCalling(s,v)&&!guestDiceActive(v,at)&&!guestDrinking(v,at)&&!guestEating(v,at)&&v.dogTreat?.status!=='pending';
};
/** A contextual suggestion, not an automatic command or a new reward. */
export function guestIdea(s:GameState,role:CharacterId,id:CloseContactId):GuestIdea|undefined{
 const v=guestVisits(s).items.find(v=>v.contact===id);if(!v||!ready(s,role,v))return;
 const station=guestStation(v),at=gameMinutes(s.clock),text=TEXT[id],key=role+'|'+id+'|'+(v.firstArrival??v.arriveAt);
 const offer=(kind:IdeaKind,target:string):GuestIdea|undefined=>text[kind]?{key,kind,text:text[kind]!,target}:undefined;
 const ideas: (GuestIdea|undefined)[]=[];
 if(id==='alinaMom'&&role==='alina'&&guestKitchenReady(s,v))ideas.push(offer('kitchen','[data-guest-kitchen]'));
 if((v.drink?.count??0)<GUEST_DRINK_LIMIT&&at+15<v.endAt){
  const coffee=guestCoffeeChoices(s,role)[0],drink=guestDrinkChoices(s)[0];
  if(coffee)ideas.push(offer('coffee','[data-guest-coffee="'+coffee.blend+'"]'));
  if(drink)ideas.push(offer('drink','[data-guest-drink="'+drink.item+'"]'));
 }
 if(guestHookahReady(s,role,id))ideas.push(offer('hookah','[data-guest-hookah]'));
 const game=guestConsoleChoices(s,id).find(g=>guestConsoleReady(s,role,id,g));
 if(game)ideas.push(offer('console','[data-guest-console="'+game+'"]'));
 if(guestDiceReady(s,v)&&!guestVisits(s).items.some(g=>guestDiceActive(g,at)&&guestStation(g)===station))ideas.push(offer('dice','[data-guest-dice-start]'));
 if(station!=='sofa'&&at+25<v.endAt&&guestLivingRoomReady(s,v)&&(guestLikesMedia(id,'film')||guestConsoleChoices(s,id).length))ideas.push(offer('living','[data-guest-move="sofa"]'));
 return ideas.find(Boolean)??offer('talk','[data-guest-sit]');
}
