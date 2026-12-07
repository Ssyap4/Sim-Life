import {CONSOLE_GAMES} from './shared/consoleCatalog';
import {guestConsoleChoices,guestConsoleReady} from './shared/guestVisits125';
import {guestOvernightReady,guestOvernightActive,guestLivingRoomReady} from './shared/guestVisits125';
import {guestLikesDice,guestDiceActive,guestDiceRolling,guestDiceReady,guestDiceScore,GUEST_DICE_ROUNDS} from './shared/guestVisits125';
import {contactLoan,isLoanContact,LOAN_TERMS} from './shared/closeContacts125';
import {formatRub} from './shared/economy';
import {contactProfile,initialCloseContacts,type CloseContactId} from './shared/closeContacts125';
import {topicsForContact,contactHistory,orderedContacts,type ContactCommand,type ContactConversationChannel} from './shared/contactPhone125';
import type {CharacterId,GameState} from './shared/protocol';
import {contactInbox,incomingContent,continuationContent,unreadContacts,type IncomingContactCommand} from './shared/contactInbox125';
import {clockAt,clockLabel,gameMinutes} from './shared/life';
import {guestDogBathReady,guestDogFeedReady,guestAwayFromSeat,guestDogCareReady,guestDogTreatReady,guestDogAtMom,guestDogCalling,guestVisits,guestDrinkChoices,guestDrinking,guestCoffeeChoices,guestMealChoices,guestEating,guestAlcoholChoices,guestCanExtend,guestExtendUntil,guestStation,GUEST_DRINK_LIMIT,type GuestStation,type GuestVisitCommand} from './shared/guestVisits125';

export function createContactPhone(root:HTMLElement,send:(c:ContactCommand|IncomingContactCommand|GuestVisitCommand)=>boolean,sitWithGuest:(station:GuestStation)=>void){
 let selected:CloseContactId|undefined,channel:ContactConversationChannel='sms',state:GameState|undefined,role:CharacterId='vlad',key='',loanConfirm:number|undefined;
 const panel=document.createElement('section');panel.className='close-contact-phone';
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
 const button=(text:string,fn:()=>void,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;};
 const draw=()=>{
  if(!state)return;
  const s=state,bonds=(s.closeContacts??initialCloseContacts()).bonds,inbox=contactInbox(s).items[role],unread=unreadContacts(s,role);
  panel.replaceChildren();
  if(!selected){
   panel.append(el('h3','Контакты'),el('p','Близкие люди · личные сообщения и звонки','contact-subtitle'));
   if(unread.length){const latest=unread.at(-1)!;const card=button('',()=>{selected=latest.contact;channel=latest.channel;key='';draw();},'contact-incoming-preview');card.append(el('strong',unread.length+' · '+(latest.status==='missed'?'Пропущенный звонок':latest.channel==='call'?'Входящий звонок':'Новое СМС')),el('span',contactProfile(latest.contact).name+' · '+incomingContent(latest).text));panel.append(card);}
   for(const id of orderedContacts(role)){
    const p=contactProfile(id),b=button('',()=>{selected=id;channel='sms';key='';draw();},'contact-list-item');
    b.dataset.contactId=id;
    const loan=contactLoan(s,id);const count=unread.filter(e=>e.contact===id).length;b.append(el('span',p.name[0],'contact-avatar'),el('strong',p.name+(count?' · '+count:'')),el('small',(p.kind==='family'?(role==='alina'?'Мама':'Тёща'):p.circle===role?(p.circle==='alina'?'Близкая подруга':'Близкий друг'):'Друг семьи')+' · '+bonds[id][role].closeness+'%'));
    if(loan?.status==='offered'&&loan.role===role)b.append(el('small','Просьба о займе · '+formatRub(loan.amount),'contact-subtitle'));panel.append(b);
   }
  }else{
   const id=selected,p=contactProfile(id),header=el('div','','contact-header');
   header.append(button('‹ Контакты',()=>{selected=undefined;key='';draw();}),el('strong',p.name),el('small','Близость '+bonds[id][role].closeness+'%'));
   const tabs=el('div','','contact-tabs');
   const canVisit=guestVisits(s).items.some(v=>v.contact===id&&v.phase==='visiting');
   const modes:readonly (readonly [ContactConversationChannel,string])[]=canVisit||channel==='visit'||contactHistory(s,role,id).some(e=>e.channel==='visit')?[['sms','СМС'],['call','Звонок'],['visit','Лично']]:[['sms','СМС'],['call','Звонок']];
   tabs.style.gridTemplateColumns='repeat('+modes.length+',minmax(0,1fr))';
   for(const [mode,label] of modes){const b=button(label,()=>{channel=mode;key='';draw();});b.dataset.contactChannel=mode;b.setAttribute('aria-pressed',String(channel===mode));tabs.append(b);}
   const visit=guestVisits(s).items.find(v=>v.contact===id),guestCard=el('section','','contact-reply-card');
   if(visit){guestCard.append(el('strong',guestOvernightActive(visit,gameMinutes(s.clock))?'Витёк остаётся на ночь':guestAwayFromSeat(visit,gameMinutes(s.clock))?'Мама проводит время с Верделлом':({expected:'Гость собирается',walking:visit.station==='sofa'?'Гость идёт в гостиную':visit.station==='yardTable'?'Гость идёт на веранду':'Гость идёт к перголе',visiting:visit.station==='sofa'?'Гость в гостиной':visit.station==='yardTable'?'Гость отдыхает на веранде':'Гость отдыхает в перголе',leaving:'Гость уходит'})[visit.phase]));if(visit.phase!=='leaving'){guestCard.append(el('small','До '+clockLabel(clockAt(visit.endAt)),'contact-subtitle'));if(guestCanExtend(visit,gameMinutes(s.clock))&&s.world.places[role]==='home'){const extend=button('Остаться до '+clockLabel(clockAt(guestExtendUntil(visit))),()=>send({type:'guest_extend',contact:id}));extend.dataset.guestExtend='';guestCard.append(extend);}const leave=button(visit.phase==='expected'?'Отменить визит':visit.overnight?'Разбудить и проводить':'Проводить гостя',()=>send({type:'guest_depart',contact:id}));leave.dataset.guestDepart='';guestCard.append(leave);}}
   else{const invite=button('Пригласить в гости',()=>send({type:'guest_invite',contact:id}));invite.dataset.guestInvite='';invite.disabled=s.world.places[role]!=='home'||s.clock.minute<540||s.clock.minute>=1260||guestVisits(s).items.length>=2;guestCard.append(invite);if(invite.disabled)guestCard.append(el('small','Дома, с 09:00 до 21:00 · не больше двух гостей','contact-subtitle'));}
   panel.append(header,guestCard,tabs);
   const loan=contactLoan(s,id);
   if(loan&&isLoanContact(id)){
    const card=el('section','','contact-reply-card');card.dataset.contactLoan=loan.status;
    card.append(el('strong','Деньги в долг · '+formatRub(loan.amount)));
    if(loan.status==='offered'){
     card.append(el('p',(id==='vityok'?'Брат, выручишь до заработка?':'Сможешь одолжить до ближайших поступлений?')+' Верну через '+LOAN_TERMS[id].days+' дн.'));
     card.append(el('small','Семейный баланс: '+formatRub(s.money),'contact-subtitle'));
     if(loan.role===role){
      if(loanConfirm===loan.id){
       const yes=button('Подтвердить перевод '+formatRub(loan.amount),()=>{loanConfirm=undefined;send({type:'contact_loan_answer',contact:id,id:loan.id,accept:true});});yes.dataset.loanConfirm='';yes.disabled=s.money<loan.amount;card.append(yes,button('Отмена',()=>{loanConfirm=undefined;draw();}));
      }else{
       const lend=button('Одолжить '+formatRub(loan.amount),()=>{loanConfirm=loan.id;draw();});lend.dataset.loanOffer='';lend.disabled=s.money<loan.amount;card.append(lend,button('Отказать',()=>send({type:'contact_loan_answer',contact:id,id:loan.id,accept:false})));
      }
     }else card.append(el('small','Решение принимает '+(loan.role==='vlad'?'Влад':'Алина'),'contact-subtitle'));
    }else if(loan.status==='active')card.append(el('small','Возврат: день '+clockAt(loan.dueAt!).day+', '+clockLabel(clockAt(loan.dueAt!)),'contact-subtitle'));
    else card.append(el('small',loan.status==='repaid'?'Долг возвращён в семейный бюджет':loan.status==='declined'?'Вы отказались — без обид':'Срок просьбы истёк','contact-subtitle'));
    panel.append(card);
   }
   if(channel==='call')panel.append(el('small','Звонок · текстовый разговор','contact-subtitle'));
   if(channel==='visit'){panel.append(el('small','Личный разговор · сначала сядь рядом с гостем','contact-subtitle'));if(canVisit){const b=button(visit?.station==='sofa'?'Сесть рядом на диване':visit?.station==='yardTable'?'Сесть рядом на веранде':'Сесть рядом в перголе',()=>sitWithGuest(visit?guestStation(visit):'pergola'));b.dataset.guestSit='';b.disabled=!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock));panel.append(b);
    if(visit){if(id==='vityok'){const night=el('section','','contact-reply-card');night.dataset.guestNight=visit.overnight?'active':'available';night.append(el('strong','Ночёвка на диване'));if(visit.overnight){night.append(el('small','Витёк отдыхает до утра · '+clockLabel(clockAt(visit.overnight.returnAt)),'contact-subtitle'));}else{const b=button('Предложить остаться до утра',()=>send({type:'guest_overnight',contact:id}));b.dataset.guestOvernight='';b.disabled=!guestOvernightReady(s,visit)||s.world.places[role]!=='home';night.append(b,el('small','После 21:00 · свободный диван в гостиной','contact-subtitle'));}panel.append(night);}if(guestLikesDice(id)&&guestStation(visit)!=='sofa'){
 const at=gameMinutes(s.clock),g=visit.dice,card=el('section','','contact-reply-card');card.dataset.guestDice=g?.status??'available';
 card.append(el('strong','Настольные кости · 3 раунда'),el('small','Без ставок · победа по числу выигранных раундов','contact-subtitle'));
 if(!g){const start=button('Сыграть в кости',()=>send({type:'guest_dice_start',contact:id}));start.dataset.guestDiceStart='';start.disabled=!guestDiceReady(s,visit)||s.world.places[role]!=='home';card.append(start);}
 else{
  const score=guestDiceScore(g,at);card.append(el('strong','Игрок '+score.player+' : '+score.guest+' '+p.name));
  for(const [i,r] of g.rounds.entries())card.append(el('small','Раунд '+(i+1)+' · '+(r.until>at?'Кубики катятся…':r.player+' : '+r.guest),'contact-subtitle'));
  if(g.status==='playing'&&g.role===role){
   const roll=button(guestDiceRolling(visit,at)?'Кубики катятся…':'Бросить кубики',()=>send({type:'guest_dice_roll',contact:id,round:g.rounds.length}));roll.dataset.guestDiceRoll='';roll.disabled=guestDiceRolling(visit,at)||g.rounds.length>=GUEST_DICE_ROUNDS||!guestDiceActive(visit,at);card.append(roll,button('Завершить игру',()=>send({type:'guest_dice_cancel',contact:id})));
  }else if(g.status==='done')card.append(el('strong',score.player===score.guest?'Ничья!':score.player>score.guest?'Игрок победил!':p.name+' победил(а)!'));
  else if(g.status==='cancelled')card.append(el('small','Игра завершена досрочно','contact-subtitle'));
 }
 panel.append(card);
}if(id==='alinaMom'){const care=el('section','','contact-reply-card');care.append(el('strong','Мама и Верделл'));const call=button(guestDogAtMom(s,visit)?'Верделл рядом с мамой':guestDogCalling(s,visit)?'Верделл идёт к маме':visit.dogCalledAt!==undefined?'Мама уже позвала Верделла':'Мама, позови Верделла',()=>send({type:'guest_dog_call',contact:id}));call.dataset.guestDogCall='';call.disabled=guestStation(visit)==='sofa'||guestAwayFromSeat(visit,gameMinutes(s.clock))||visit.dogCalledAt!==undefined||s.world.places[role]!=='home'||guestEating(visit,gameMinutes(s.clock))||guestDrinking(visit,gameMinutes(s.clock));care.append(call);const feed=button(visit.dogFeed?.status==='done'?'Миска наполнена':visit.dogFeed?.status==='pending'?'Мама идёт к миске':visit.dogFeed?.status==='cancelled'?'Кормление отменено':'Насыпать корм',()=>send({type:'guest_dog_feed',contact:id}));feed.dataset.guestDogFeed='';feed.disabled=!guestDogFeedReady(s,visit)||s.world.places[role]!=='home';care.append(feed);const bath=button(visit.dogBath?.status==='done'?'Верделл искупан':visit.dogBath?.status==='pending'?'Мама купает Верделла':visit.dogBath?.status==='cancelled'?'Купание отменено':'Искупать Верделла',()=>send({type:'guest_dog_bath',contact:id}));bath.dataset.guestDogBath='';bath.disabled=!guestDogBathReady(s,visit)||s.world.places[role]!=='home';care.append(bath);if(visit.dogCalledAt!==undefined){const treat=button(visit.dogTreat?.status==='done'?'Верделл получил лакомство':visit.dogTreat?.status==='pending'?'Мама угощает Верделла':visit.dogTreat?.status==='cancelled'?'Угощение отменено':'Дать лакомство',()=>send({type:'guest_dog_treat',contact:id}));treat.dataset.guestDogTreat='';treat.disabled=!guestDogTreatReady(s,visit)||s.world.places[role]!=='home';care.append(treat);for(const action of ['pet','brush'] as const){const task=visit.dogCare?.[action],label=action==='pet'?'Погладить':'Расчесать';const b=button(task?.status==='done'?label+' · готово':task?.status==='pending'?'Мама ухаживает за Верделлом':task?.status==='cancelled'?label+' · отменено':label,()=>send({type:'guest_dog_care',contact:id,action}));b.dataset.guestDogCare=action;b.disabled=!guestDogCareReady(s,visit,action)||s.world.places[role]!=='home';care.append(b);}}panel.append(care);}const station=guestStation(visit)==='pergola'?'yardTable':'pergola';const move=button(station==='yardTable'?'Перейти на веранду':'Вернуться в перголу',()=>send({type:'guest_move',contact:id,station}));move.dataset.guestMove=station;move.disabled=!!visit.media||guestDiceActive(visit,gameMinutes(s.clock))||guestAwayFromSeat(visit,gameMinutes(s.clock))||guestDogCalling(s,visit)||guestDrinking(visit,gameMinutes(s.clock))||guestEating(visit,gameMinutes(s.clock));panel.append(move);
 if(guestStation(visit)!=='sofa'){const living=button('Перейти в гостиную',()=>send({type:'guest_move',contact:id,station:'sofa'}));living.dataset.guestMove='sofa';living.disabled=move.disabled||!guestLivingRoomReady(s,visit);panel.append(living);}
 else{const media=el('section','','contact-reply-card');media.append(el('strong','В гостиной'),el('small',visit.media?visit.media.kind==='console'?(visit.media.guest===id?'Играете вместе · '+CONSOLE_GAMES[visit.media.game!].name:'Гость смотрит, как вы играете'):'Гость смотрит вместе с вами':'Запустите фильм или игру на телевизоре обычным способом. Гость присоединится к просмотру, если ему интересно.','contact-subtitle'));const games=guestConsoleChoices(s,id);if(games.length){const picker=el('details','');picker.append(el('summary','Сыграть вместе на приставке'));for(const game of games){const b=button(CONSOLE_GAMES[game].name,()=>send({type:'console_play',game,guest:id}));b.dataset.guestConsole=game;b.disabled=!!visit.media||!guestConsoleReady(s,role,id,game);picker.append(b);}media.append(picker);}panel.append(media);}
 const drinks=el('section','','contact-reply-card');drinks.append(el('strong','Угостить напитком'));
     if(visit.media?.guest===id||guestDiceActive(visit,gameMinutes(s.clock)))drinks.append(el('small','Сначала завершите игру','contact-subtitle'));else if(guestAwayFromSeat(visit,gameMinutes(s.clock)))drinks.append(el('small',(visit.overnight?'Гость сейчас отдыхает в гостиной':'Мама сейчас с Верделлом'),'contact-subtitle'));
     else if(guestEating(visit,gameMinutes(s.clock)))drinks.append(el('small','Гость сейчас ест','contact-subtitle'));
     else if(guestDrinking(visit,gameMinutes(s.clock)))drinks.append(el('small','Гость сейчас пьёт напиток','contact-subtitle'));
     else if((visit.drink?.count??0)>=GUEST_DRINK_LIMIT)drinks.append(el('small','На этот визит достаточно напитков','contact-subtitle'));
     else{const choices=guestDrinkChoices(s);if(!choices.length)drinks.append(el('small','Сначала приготовь чай или другой напиток на кухне','contact-subtitle'));for(const d of choices){const b=button(d.label+' · '+d.portions+' порц.',()=>send({type:'guest_drink',contact:id,item:d.item}));b.dataset.guestDrink=d.item;drinks.append(b);}const coffee=guestCoffeeChoices(s,role);if(coffee.length){const picker=el('details','');picker.append(el('summary','Приготовить кофе гостю'));for(const d of coffee){const b=button(d.label+' · 1 порция',()=>send({type:'guest_coffee',contact:id,blend:d.blend,drink:d.drink}));b.dataset.guestCoffee=d.blend;picker.append(b);}drinks.append(picker);}const alcohol=guestAlcoholChoices(s,id);if(alcohol.length){const picker=el('details','');picker.append(el('summary','Другие напитки'));for(const d of alcohol){const b=button(d.label+' · 1 порция',()=>send({type:'guest_alcohol',contact:id,item:d.item}));b.dataset.guestAlcohol=d.item;picker.append(b);}drinks.append(picker);}}panel.append(drinks);
     const food=el('section','','contact-reply-card');food.append(el('strong','Угостить едой'));if(visit.media?.guest===id||guestDiceActive(visit,gameMinutes(s.clock)))food.append(el('small','Сначала завершите игру','contact-subtitle'));else if(guestAwayFromSeat(visit,gameMinutes(s.clock)))food.append(el('small',(visit.overnight?'Гость сейчас отдыхает в гостиной':'Мама сейчас с Верделлом'),'contact-subtitle'));else if(visit.meal)food.append(el('small',guestEating(visit,gameMinutes(s.clock))?'Гость сейчас ест':'Гость уже поел','contact-subtitle'));else if(guestDrinking(visit,gameMinutes(s.clock)))food.append(el('small','Сначала гость допьёт напиток','contact-subtitle'));else{const choices=guestMealChoices(s);if(!choices.length)food.append(el('small','Нет свежих готовых блюд на столе','contact-subtitle'));else{const picker=el('details','');picker.append(el('summary','Выбрать блюдо'));for(const d of choices){const b=button(d.label+' · '+d.portions+' порц.',()=>send({type:'guest_meal',contact:id,kind:d.kind,item:d.item}));b.dataset.guestMeal=d.item;picker.append(b);}food.append(picker);}}panel.append(food);
    }}}
   const history=el('div','','contact-history');
   history.setAttribute('role','log');
   const entries=contactHistory(s,role,id).filter(e=>e.channel===channel).slice(-20);
   const received=inbox.filter(e=>e.contact===id&&e.channel===channel).slice(-12);
   if(!entries.length&&!received.length)history.append(el('p',channel==='sms'?'Начни переписку с выбранной темы.':'Выбери тему разговора.','contact-subtitle'));
   const pending=received.find(e=>e.status==='new'||e.status==='read'||e.status==='missed');
   const lastReceived=received.at(-1);
   const continued=!pending&&lastReceived?.status==='answered'&&lastReceived.choice!==2&&lastReceived.continuation===undefined?lastReceived:undefined;
   const timeline=[...entries.map(e=>({at:e.at,kind:'out' as const,e})),...received.map(e=>({at:e.at,kind:'in' as const,e}))].sort((a,b)=>Number(a.kind==='in'&&a.e.id===pending?.id)-Number(b.kind==='in'&&b.e.id===pending?.id)||a.at-b.at);
   for(const item of timeline){const e=item.e;if(item.kind==='out'){const out=item.e;history.append(el('div',out.question,'contact-bubble mine'),el('div',out.reply,'contact-bubble theirs'),el('small',clockLabel(clockAt(out.at)),'contact-time'));continue;}
    const incoming=item.e,prompt=incomingContent(incoming);history.append(el('div',prompt.text,'contact-bubble theirs'),el('small',clockLabel(clockAt(e.at))+(incoming.status==='missed'?' · Пропущен':incoming.status==='new'?' · Новое':''),'contact-time'));
    if(incoming.status==='answered'&&incoming.choice!==undefined){const branch=prompt.branches[incoming.choice];history.append(el('div',branch[0],'contact-bubble mine'),el('div',branch[1],'contact-bubble theirs'));if(incoming.continuation!==undefined){const c=continuationContent(incoming)[incoming.continuation];history.append(el('div',c[0],'contact-bubble mine'),el('div',c[1],'contact-bubble theirs'));}}
    else if(incoming.status==='declined')history.append(el('small','Разговор завершён','contact-time'));
   }
   panel.append(history);
   if(pending){const p=incomingContent(pending),card=el('section','','contact-reply-card');card.dataset.incomingContact=String(pending.id);card.append(el('strong',pending.status==='missed'?'Пропущенный звонок':channel==='call'?'Входящий разговор':'Ответить на сообщение'));
    p.branches.forEach((b,i)=>{const option=button(b[0],()=>send({type:'contact_incoming_reply',id:pending.id,choice:i}));option.dataset.contactReply=String(i);card.append(option);});
    const dismiss=button(channel==='call'?'Завершить разговор':'Оставить без ответа',()=>send({type:'contact_incoming_decline',id:pending.id}));dismiss.dataset.contactDecline='';card.append(dismiss);panel.append(card);
   }
   if(continued){const card=el('section','','contact-reply-card');card.append(el('strong','Продолжить разговор'));continuationContent(continued).forEach((b,i)=>{const option=button(b[0],()=>send({type:'contact_incoming_continue',id:continued.id,choice:i}));option.dataset.contactContinue=String(i);card.append(option);});panel.append(card);}
   panel.append(el('h4','О чём поговорим?'));
   const options=el('div','','contact-topics');
   for(const t of topicsForContact(id,channel)){const b=button(t.question,()=>send({type:'contact_exchange',contact:id,channel,topic:t.id}));b.disabled=channel==='visit'&&(!canVisit||!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock)));b.dataset.contactTopic=t.id;options.append(b);}
   panel.append(options);history.scrollTop=history.scrollHeight;
  }
  if(panel.parentElement!==root)root.replaceChildren(panel);
 };
 return {select(id:CloseContactId,mode:ContactConversationChannel){selected=id;channel=mode;key='';draw();},reset(){selected=undefined;channel='sms';key='';},back(){if(!selected)return false;selected=undefined;key='';draw();return true;},render(s:GameState,r:CharacterId){if(role!==r){role=r;loanConfirm=undefined;selected=undefined;channel='sms';key='';}state=s;const next=JSON.stringify([r,selected?guestConsoleChoices(s,selected):[],s.closeContacts,selected&&contactLoan(s,selected)?.status==='offered'?s.money:undefined,s.contactMailbox,s.contactInbox,s.guestVisits,guestDrinkChoices(s),guestCoffeeChoices(s,r),guestMealChoices(s),selected?guestAlcoholChoices(s,selected):[],s.guestVisits?.items.map(v=>[guestLivingRoomReady(s,v),guestOvernightReady(s,v),guestDiceReady(s,v),guestDiceActive(v,gameMinutes(s.clock)),guestDiceRolling(v,gameMinutes(s.clock)),guestDrinking(v,gameMinutes(s.clock)),guestEating(v,gameMinutes(s.clock)),guestAwayFromSeat(v,gameMinutes(s.clock)),guestDogBathReady(s,v),guestDogFeedReady(s,v),guestDogCalling(s,v),guestDogAtMom(s,v),guestDogTreatReady(s,v),guestDogCareReady(s,v,'pet'),guestDogCareReady(s,v,'brush')]),s.world.places[r],s.clock.minute>=540&&s.clock.minute<1260]);if(key!==next||panel.parentElement!==root){key=next;draw();}}};
}
