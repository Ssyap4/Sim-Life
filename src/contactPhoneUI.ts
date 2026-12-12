import {ambientChatView} from './shared/ambientChat138';
import {activeEncounterPrompt,encounterContent} from './shared/encounterInitiative138';
import {storyNearbyReady} from './shared/storyVisit138';
import {groupThreadView} from './shared/groupThread138';
import {townGreeting,townJoinTable,townLiveMeeting,townWalkReady} from './shared/townLife137';
import {residentialOwnerStatus,residentialTalkReady} from './shared/residentialLife134';
import {residentialPlace} from './shared/residentialHomes';
import {residentialHomeOccupied} from './shared/closeContacts125';
import {meetingGuests,MEETING_STATUS_LABELS} from './shared/socialNotices130';
import {currentPairRide,pairRideDenial,pairRidePrice,type PairRideMode} from './shared/pairRide130';
import {TAXI_PLACES,taxiFare,taxiDenial,parkedCar,parkedReturnDenial,drivingOwnCar,type TaxiPlace} from './shared/taxi130';
import {PLACES} from './shared/locations';
import {PUB_PLAN_DELAYS,SOCIAL_PLAN_PLACES,SOCIAL_PLAN_NAMES,planPlace,socialPlanLimit,socialPlanTime,socialPlanContact,socialPlanReady,pubPlanBusy,socialPlanDenial,type SocialPlanPlace} from './shared/socialPlans130';
import {invitationText,invitationDenial} from './shared/contactInvitations128';
import {guestIdea} from './shared/guestIdeas128';
import {guestGreetingKind,guestGreetingReady} from './shared/guestGreeting128';
import {HOME_BEAUTY,homeBeautyReady,isHomeBeautyContact,type HomeBeautyKind} from './shared/homeBeauty140';
import {guestCatCallReady,guestCatPetReady,guestToyChoices} from './shared/petGuest127';
import {VENUE_GAMES} from './shared/venue';
import {groupBowlingReady,outingGroupBowling,outingTeamPool,outingGroupTable,groupVenueStation,groupTableStation} from './shared/guestOutings125';
import {CUP_NAMES,cupGames,cupComplete,cupStandings,cupStartDenial,cupName} from './shared/venueCup132';
import {currentBowlingOffer,bowlingPairDenial,bowlingCompanyConsent} from './shared/bowlingCompanyConsent132';
import {teamPoolFrame} from './shared/teamPool132';
import {groupTableView} from './shared/groupTableView132';
import {groupBowlingFrame,groupBowlingLiveScores} from './shared/groupBowling132';
import {outingHockeyReady,outingVenueGame,outingVenueAction,OUTING_VENUE_STATIONS,type OutingVenueStation} from './shared/guestOutings125';
import {CAFE_MENU,type CafeItem} from './shared/locations';
import {outingCanExtend,OUTING_EXTENSION_MINUTES,OUTING_RELAX_MINUTES,outingRelaxLabel,outingOrderReady,outingMoveReady,outingJoinReady,outingLikesBadminton} from './shared/guestOutings125';
import {guestOuting,outingCanSwitch,outingCanInvite,outingHostSeated,outingLikes} from './shared/guestOutings125';
import {stationById} from './shared/locations';
import {RECIPES} from './shared/food';
import {CONSOLE_GAMES} from './shared/consoleCatalog';
import {guestConsoleChoices,guestConsoleReady} from './shared/guestVisits125';
import {guestOvernightReady,guestOvernightActive,guestLivingRoomReady,guestKitchenReady,guestKitchenRecipes,guestHookahReady} from './shared/guestVisits125';
import {guestLikesDice,guestDiceActive,guestDiceRolling,guestDiceReady,guestDiceScore,GUEST_DICE_ROUNDS} from './shared/guestVisits125';
import {contactLoan,isLoanContact,LOAN_TERMS} from './shared/closeContacts125';
import {formatRub} from './shared/economy';
import {contactProfile,initialCloseContacts,contactBondLabel,contactMemoryLabel,type CloseContactId} from './shared/closeContacts125';
import {GROUP_TOPICS,groupParty,outingGroupParty} from './shared/contactGroup128';
import {contextTopics} from './shared/contactContext128';
import {npcWorkStoryTopics} from './shared/npcWorkStories135';
import {outgoingFollowups} from './shared/contactFollowups128';
import {contactLifeStories,readyLifeStoryNews} from './shared/lifeStoryBook138';
import {topicsForContact,contactHistory,pendingOutgoingFollowup,orderedContacts,type ContactCommand,type ContactConversationChannel} from './shared/contactPhone125';
import type {CharacterId,GameState} from './shared/protocol';
import {activeContactInvitations,contactInbox,incomingContent,continuationContent,canContinueIncoming,unreadContacts,type IncomingContactCommand} from './shared/contactInbox125';
import {clockAt,clockLabel,timeLabel,gameMinutes} from './shared/life';
import {guestGroupServingOptions144,guestDiningReady,guestDogBathReady,guestDogFeedReady,guestAwayFromSeat,guestDogCareReady,guestDogTreatReady,guestDogAtMom,guestDogCalling,guestVisits,guestDrinkChoices,guestDrinking,guestCoffeeChoices,guestMealChoices,guestEating,guestAlcoholChoices,guestCanExtend,guestExtendUntil,guestStation,GUEST_DRINK_LIMIT,type GuestStation,type GuestVisitCommand} from './shared/guestVisits125';

export function createContactPhone(root:HTMLElement,send:(c:ContactCommand|IncomingContactCommand|GuestVisitCommand)=>boolean,sitWithGuest:(station:GuestStation)=>void,walkToTownTable?:(station:string)=>void,localMode=false){
 let selected:CloseContactId|undefined,channel:ContactConversationChannel='sms',state:GameState|undefined,role:CharacterId='vlad',key='',loanConfirm:number|undefined,outingConfirm:{contact:CloseContactId;item:CafeItem}|undefined,venueConfirm:{id:CloseContactId;station:string;group?:true}|undefined;
 const panel=document.createElement('section');panel.className='close-contact-phone';
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text:string,cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
 const button=(text:string,fn:()=>void,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;};
 let renderedPage='';
 let topicSearch='';
 let pubDraft:CloseContactId[]=[];
 let pubDelay:number=60;
 let draftPlace:SocialPlanPlace='pub';
 let personalDraft:Partial<Record<CloseContactId,{place:SocialPlanPlace;delay:number}>>={};
 let taxiConfirm:TaxiPlace|undefined;
 let pairDestination:TaxiPlace|undefined;
 const dismissedIdeas=new Set<string>();
 const detailsKey=(d:Element)=>d.getAttribute('data-contact-fold')??d.getAttribute('data-life-story')??d.querySelector('summary')?.textContent??'';
 const draw=()=>{
  if(!state)return;
  const s=state,bonds=(s.closeContacts??initialCloseContacts()).bonds,inbox=contactInbox(s).items[role],unread=unreadContacts(s,role);
  const page=role+'|'+(selected??'')+'|'+channel,samePage=page===renderedPage,searchFocused=samePage&&document.activeElement?.classList.contains('contact-topic-search'),opened=new Set(samePage?Array.from(panel.querySelectorAll('details[open]')).map(detailsKey):[]);
  if(!samePage)topicSearch='';
  renderedPage=page;panel.replaceChildren();
  if(!selected){
   if(localMode){if(panel.parentElement!==root)root.replaceChildren(panel);return;}
   panel.append(el('h3','Контакты'),el('p','Близкие люди · личные сообщения и звонки','contact-subtitle'));
   const at=Math.floor(gameMinutes(s.clock)),plan=s.pubPlan;
   const planner=el('details','','contact-reply-card contact-meeting-planner');planner.dataset.contactFold='meeting-planner';planner.append(el('summary','Запланировать встречу'));if(plan&&at<plan.expiresAt)planner.open=true;
   if(plan&&at<plan.expiresAt){
    planner.append(el('strong',SOCIAL_PLAN_NAMES[planPlace(plan)]+' · '+plan.contacts.map(id=>contactProfile(id).name).join(', ')),el('small','Встреча в '+timeLabel(clockAt(plan.startAt))+' · прибудьте до '+timeLabel(clockAt(plan.expiresAt)),'contact-subtitle'));
    if(plan.host===role){const b=button('Начать встречу',()=>send({type:'social_pub_start',startAt:plan.startAt}));b.disabled=at<plan.startAt||!socialPlanReady(s,role,plan);planner.append(el('small',planPlace(plan)==='pub'?'К назначенному времени займите большой столик: друзья придут автоматически.':'Прибудьте в заведение к назначенному времени: друзья придут автоматически.','contact-subtitle'),b,button('Отменить встречу',()=>send({type:'social_pub_cancel',startAt:plan.startAt})));}
   }else{
    planner.append(el('small','Выберите друзей и время. Поездка и заказы отдельно, без автоматической оплаты.','contact-subtitle'));
    for(const place of SOCIAL_PLAN_PLACES){planner.append(button((draftPlace===place?'✓ ':'')+SOCIAL_PLAN_NAMES[place],()=>{draftPlace=place;pubDraft=[];key='';draw();}));}
    planner.append(el('small','Гостей: '+pubDraft.length+' / '+socialPlanLimit(draftPlace),'contact-subtitle'));
    for(const id of orderedContacts(role).filter(id=>socialPlanContact(role,id,draftPlace))){const b=button((pubDraft.includes(id)?'✓ ':'＋ ')+contactProfile(id).name,()=>{pubDraft=pubDraft.includes(id)?pubDraft.filter(x=>x!==id):[...pubDraft,id];key='';draw();});b.disabled=pubPlanBusy(s,id)||!pubDraft.includes(id)&&pubDraft.length>=socialPlanLimit(draftPlace);planner.append(b);}
    for(const delay of PUB_PLAN_DELAYS){const start=at+delay,b=button((pubDelay===delay?'✓ ':'')+'Через '+delay+' мин · '+timeLabel(clockAt(start)),()=>{pubDelay=delay;key='';draw();});b.disabled=Math.floor(start/1440)!==Math.floor(at/1440)||!socialPlanTime(draftPlace,start);planner.append(b);}
    const confirm=button('Запланировать встречу',()=>{if(send({type:'social_pub_plan',contacts:[...pubDraft],delay:pubDelay,place:draftPlace})){pubDraft=[];key='';draw();}});const denial=socialPlanDenial(s,role,pubDraft,pubDelay,draftPlace);confirm.disabled=!!denial;planner.append(confirm);if(pubDraft.length&&denial)planner.append(el('small',denial,'contact-subtitle'));
   }
   panel.append(planner);
   const guests=meetingGuests(s,role);if(guests.length){const card=el('section','','contact-reply-card');card.append(el('strong','Текущая встреча · '+SOCIAL_PLAN_NAMES[guests[0].place]));for(const g of guests){const b=button(contactProfile(g.contact).name+' · '+MEETING_STATUS_LABELS[g.status],()=>{selected=g.contact;channel='sms';key='';draw();});card.append(b,el('small',g.status==='expected'||g.status==='walking'?'Прибудет к '+timeLabel(clockAt(g.arriveAt)):g.status==='present'?'Встреча до '+timeLabel(clockAt(g.endAt)):'','contact-subtitle'));}panel.append(card);}

   const bowlingOffer=currentBowlingOffer(s);if(bowlingOffer){const card=el('section','','contact-reply-card');card.append(el('strong',bowlingOffer.station==='venue-billiards'?'Командный бильярд · 850 ₽':bowlingOffer.station==='venue-uno'?'UNO вчетвером · 450 ₽':bowlingOffer.station==='venue-jenga'?'Дженга вчетвером · 450 ₽':'Боулинг вчетвером · 1 200 ₽'),el('small',bowlingOffer.contacts.map(id=>contactProfile(id).name).join(' · ')+' · Влад и Алина','contact-subtitle'));if(bowlingOffer.host!==role){const accept=button('Согласиться на партию',()=>send({type:'group_bowling_answer',createdAt:bowlingOffer.createdAt,accept:true}));accept.dataset.bowlingCompanyAccept='';accept.disabled=!bowlingCompanyConsent(s,bowlingOffer,role,bowlingOffer.createdAt);card.append(accept);}else card.append(el('small','Ожидаем согласия второго игрока','contact-subtitle'));card.append(button(bowlingOffer.host===role?'Отозвать приглашение':'Отказаться',()=>send({type:'group_bowling_answer',createdAt:bowlingOffer.createdAt,accept:false})));panel.append(card);}
   const liveBowling=outingGroupBowling(s);if(liveBowling?.players.includes(role)){const m=s.guestVisits!.outing!.venueMatch!,f=groupBowlingFrame(liveBowling,(gameMinutes(s.clock)-m.startedAt)*2),card=el('section','','contact-reply-card');card.append(el('strong','Боулинг · текущий счёт'));for(const row of groupBowlingLiveScores(liveBowling,f.completed)){const label=row.player==='vlad'?'Влад':row.player==='alina'?'Алина':contactProfile(row.player.slice(6) as CloseContactId).name;card.append(el('small',label+' — '+row.score+(f.playing&&f.turn.player===row.player?' · бросает':''),'contact-subtitle'));}panel.append(card);}
   const livePool=outingTeamPool(s);if(livePool?.teams.some(t=>t.includes(role))){const m=s.guestVisits!.outing!.venueMatch!,f=teamPoolFrame(livePool,(gameMinutes(s.clock)-m.startedAt)*2),card=el('section','','contact-reply-card'),label=(id:string)=>id==='vlad'?'Влад':id==='alina'?'Алина':contactProfile(id.slice(6) as CloseContactId).name;card.append(el('strong','Командный бильярд · счёт'));livePool.teams.forEach((team,i)=>card.append(el('small',team.map(label).join(' + ')+' — '+f.score[i],'contact-subtitle')));if(f.playing)card.append(el('small','Ход: '+label(f.shot.player),'contact-subtitle'));panel.append(card);}
   const table=outingGroupTable(s);if(table?.players.includes(role)){const m=s.guestVisits!.outing!.venueMatch!,f=groupTableView(table,(gameMinutes(s.clock)-m.startedAt)*2),card=el('section','','contact-reply-card'),label=(id:string)=>id==='vlad'?'Влад':id==='alina'?'Алина':contactProfile(id.slice(6) as CloseContactId).name;card.append(el('strong',f.kind==='uno'?'UNO · карты на руках':'Дженга · успешные ходы'));table.players.forEach((id,i)=>{const count=f.kind==='uno'?f.state.hands[i].length:'moves' in table?table.turns.slice(0,f.f.completed).filter(x=>x.player===id&&!x.collapsed).length:0;card.append(el('small',label(id)+' — '+count+(f.f.playing&&f.turn.player===id?' · ход':''),'contact-subtitle'));});panel.append(card);}
   const cup=s.guestVisits?.venueCup;if(cup||s.guestVisits?.outing?.place==='venue'&&s.guestVisits?.secondOuting){const card=el('details','','contact-reply-card');card.append(el('summary',cup&&cupComplete(cup)?'Кубок компании · завершён':'Кубок компании'));if(cup){card.append(el('small',cup.players.map(cupName).join(' · '),'contact-subtitle'));for(const game of cupGames(cup)){const done=cup.rounds.some(r=>r.game===game);card.append(el('small',(done?'✓ ':'○ ')+CUP_NAMES[game],'contact-subtitle'));}const rows=cupStandings(cup);rows.forEach(row=>card.append(el('strong',cupName(row.player)+' — '+row.points+' очк.')));if(cupComplete(cup))card.append(el('small','Победители: '+rows.filter(r=>r.points===rows[0].points).map(r=>cupName(r.player)).join(', '),'contact-subtitle'));else{card.append(el('small','Засчитывается первая завершённая партия каждого вида с тем же составом. Можно продолжить в другой день.','contact-subtitle'));if(cup.host===role)card.append(button('Отменить кубок',()=>send({type:'venue_cup_cancel'})));}}if(!cup||cupComplete(cup)){card.append(el('small','Кубок бесплатный. Игры оплачиваются отдельно по обычным ценам. Второй игрок подтверждает каждую совместную партию.','contact-subtitle'));for(const size of [3,4] as const){const b=button(size===3?'Начать кубок втроём · 3 игры':'Начать кубок вчетвером · 4 игры',()=>send({type:'venue_cup_start',size}));b.dataset.venueCupStart=String(size);b.disabled=!!cupStartDenial(s,role,size);card.append(b);}}panel.append(card);}
   const company=outingGroupParty(s,role);if(company){const card=el('details','','contact-reply-card');card.append(el('summary','Общение всей компанией'),el('small',company.guests.map(g=>contactProfile(g.contact).name).join(' · ')+' · '+(company.ready?'Можно поговорить':'Подойдите ближе к обоим друзьям'),'contact-subtitle'));for(const topic of GROUP_TOPICS){const b=button(topic.question,()=>{selected=company.guests[0].contact;channel='visit';send({type:'contact_group_talk',contact:company.guests[0].contact,topic:topic.id,partyKey:company.key});key='';draw();});b.disabled=!company.ready;card.append(b);}panel.append(card);}
   const offer=currentPairRide(s),pairOrigin=s.world.places[role],otherRole=role==='vlad'?'alina':'vlad';
   const pair=el('details','','contact-reply-card');pair.append(el('summary','Поехать вдвоём'));
   if(offer){pair.append(el('strong',PLACES[offer.destination].name+' · '+(offer.mode==='taxi'?'Такси · '+formatRub(offer.price)+' за двоих':offer.mode==='mini'?'Mini Cooper':'Семейная машина')),el('small',offer.from===role?'Ожидаем согласия второго игрока':'Предложение от '+(offer.from==='vlad'?'Влада':'Алины'),'contact-subtitle'));
    if(offer.mode==='taxi'&&offer.destination==='home')pair.append(el('small','Личные машины, если приехали на них, останутся у заведения.','contact-subtitle'));
    if(offer.from!==role){const reason=pairRideDenial(s,offer.from,offer.destination,offer.mode);const accept=button('Согласиться и поехать',()=>send({type:'pair_ride_answer',createdAt:offer.createdAt,accept:true}));accept.disabled=!!reason;if(reason)pair.append(el('small',reason,'contact-subtitle'));pair.append(accept);}
    pair.append(button(offer.from===role?'Отменить предложение':'Отказаться',()=>send({type:'pair_ride_answer',createdAt:offer.createdAt,accept:false})));}
   else if(s.world.places[otherRole]!==pairOrigin)pair.append(el('small','Для совместной поездки нужно быть в одном месте.','contact-subtitle'));
   else if(pairOrigin==='home'||pairOrigin==='district'||TAXI_PLACES.some(p=>p===pairOrigin)){
    const destinations=TAXI_PLACES.filter(p=>p!==pairOrigin&&(pairOrigin==='home'||pairOrigin==='district'||p==='home'));
    if(!pairDestination||!destinations.includes(pairDestination)){for(const p of destinations)pair.append(button(PLACES[p].name,()=>{pairDestination=p;key='';draw();}));}
    else{const dest=pairDestination;pair.append(el('strong',PLACES[dest].name),el('small','Выберите транспорт. Поездка начнётся только после согласия партнёра.','contact-subtitle'));for(const mode of ['taxi','family','mini'] as const satisfies readonly PairRideMode[]){if(mode==='mini'&&role!=='alina')continue;const reason=pairRideDenial(s,role,dest,mode),price=pairRidePrice(pairOrigin,dest,mode),b=button(mode==='taxi'?'Такси · '+formatRub(price)+' за двоих':mode==='mini'?'Mini Cooper':'Семейная машина',()=>{if(send({type:'pair_ride_offer',place:dest,mode,confirmedPrice:price,sequence:s.world.sequence[role]})){pairDestination=undefined;key='';draw();}});b.disabled=!!reason;pair.append(b);if(reason)pair.append(el('small',reason,'contact-subtitle'));}pair.append(button('Выбрать другой маршрут',()=>{pairDestination=undefined;key='';draw();}));}}
   else pair.append(el('small','Доступно для поездок в кафе, парк, паб и PLAY ARENA.','contact-subtitle'));
   panel.append(pair);
   const parked=parkedCar(s,role);if(parked){const card=el('section','','contact-reply-card');card.append(el('strong',parked.car==='mini'?'Mini Cooper на парковке':'Семейная машина на парковке'),el('small',PLACES[parked.place].name+(parked.place==='venue'?' · вернитесь за машиной на такси':' · вернитесь за машиной пешком или на такси'),'contact-subtitle'));const reason=parkedReturnDenial(s,role);const b=button('Забрать машину и поехать домой',()=>send({type:'parked_car_return',sequence:s.world.sequence[role]}));b.disabled=!!reason;card.append(b);if(reason)card.append(el('small',reason,'contact-subtitle'));panel.append(card);}
   const from=s.world.places[role];if(from==='home'||from==='district'||TAXI_PLACES.some(p=>p===from)){const taxi=el('details','','contact-reply-card');taxi.append(el('summary','🚕 Такси'),el('small','Стоимость за одну поездку. Оплата только после подтверждения.','contact-subtitle'));
    if(taxiConfirm&&taxiConfirm!==from){const dest=taxiConfirm,price=taxiFare(from,dest),reason=taxiDenial(s,role,dest);taxi.append(el('strong',PLACES[dest].name+' · '+formatRub(price)));const leaveCar=drivingOwnCar(s,role);if(leaveCar)taxi.append(el('small','Личная машина останется на парковке у заведения. Забрать её можно позже.','contact-subtitle'));if(reason)taxi.append(el('small',reason,'contact-subtitle'));const b=button('Подтвердить поездку',()=>{if(send({type:'taxi_travel',place:dest,confirmedPrice:price,sequence:s.world.sequence[role],...(leaveCar?{leaveCar:true as const}:{})})){taxiConfirm=undefined;key='';draw();}});b.disabled=!!reason;taxi.append(b,button('Отмена',()=>{taxiConfirm=undefined;key='';draw();}));}
    else for(const dest of TAXI_PLACES.filter(p=>p!==from&&(from==='home'||from==='district'||p==='home'))){const reason=taxiDenial(s,role,dest);const b=button(PLACES[dest].name+' · '+formatRub(taxiFare(from,dest)),()=>{taxiConfirm=dest;key='';draw();});b.disabled=!!reason;taxi.append(b);if(reason)taxi.append(el('small',reason,'contact-subtitle'));}panel.append(taxi);}

   if(unread.length){const latest=unread.at(-1)!;const card=button('',()=>{selected=latest.contact;channel=latest.channel;key='';draw();},'contact-incoming-preview');card.append(el('strong',unread.length+' · '+(latest.status==='missed'?'Пропущенный звонок':latest.channel==='call'?'Входящий звонок':'Новое СМС')),el('span',contactProfile(latest.contact).name+' · '+(latest.invitation?.status==='offered'?invitationText(latest.contact,latest.invitation):incomingContent(latest).text)));panel.append(card);}
   const news=readyLifeStoryNews(s,role);
   if(news.length){const latest=news.at(-1)!;const card=button('',()=>{selected=latest.contact;channel='sms';key='';draw();const d=Array.from(panel.querySelectorAll<HTMLDetailsElement>('[data-life-story]')).find(x=>x.dataset.lifeStory===latest.id);if(d)d.open=true;},'contact-incoming-preview');card.dataset.contactNews='';card.append(el('strong','Новости друзей · '+news.length),el('span',contactProfile(latest.contact).name+' · '+latest.text));panel.append(card);}
   const encounter=activeEncounterPrompt(s,role);
   if(encounter){const card=button('',()=>{selected=encounter.contact;channel='visit';key='';draw();},'contact-incoming-preview');card.dataset.encounterPreview='';card.append(el('strong',contactProfile(encounter.contact).name+' · хочет поговорить'),el('span',encounterContent(encounter).text));panel.append(card);}
   const contactsStart=panel.children.length;
   for(const id of orderedContacts(role)){
    const p=contactProfile(id),b=button('',()=>{selected=id;channel=encounter?.contact===id?'visit':unread.filter(e=>e.contact===id).at(-1)?.channel??'sms';key='';draw();},'contact-list-item');
    b.dataset.contactId=id;
    const loan=contactLoan(s,id);const count=unread.filter(e=>e.contact===id).length;b.append(el('span',p.name[0],'contact-avatar'),el('strong',p.name+(count?' · '+count:'')),el('small',(p.kind==='family'?(role==='alina'?'Мама':'Тёща'):p.circle===role?(bonds[id][role].closeness>=90?'Крепкая дружба':bonds[id][role].closeness>=65?(p.circle==='alina'?'Близкая подруга':'Близкий друг'):bonds[id][role].closeness>=40?(p.circle==='alina'?'Подруга':'Друг'):'Знакомые'):'Друг семьи')+' · '+bonds[id][role].closeness+'%'));
    if(encounter?.contact===id)b.append(el('small','Хочет поговорить рядом','contact-subtitle contact-list-loan'));
    if(contactLifeStories(s,role,id).some(story=>story.node))b.append(el('small','Есть новости','contact-subtitle contact-list-loan'));
    if(loan?.status==='offered'&&loan.role===role)b.append(el('small','Просьба о займе · '+formatRub(loan.amount),'contact-subtitle contact-list-loan'));if(inbox.some(e=>e.contact===id&&e.invitation?.status==='offered'&&gameMinutes(s.clock)<e.invitation.expiresAt))b.append(el('small','Предлагает встретиться','contact-subtitle contact-list-loan'));panel.append(b);
   }
   // Contact list first, utility controls below. Current group/activity cards remain accessible.
   const contacts=Array.from(panel.children).slice(contactsStart);
   const utilities=Array.from(panel.children).slice(2,contactsStart).filter(n=>!n.classList.contains('contact-incoming-preview'));
   const previews=Array.from(panel.querySelectorAll('.contact-incoming-preview'));
   const list=el('div','','contact-people-list');for(const item of contacts)list.append(item);
   for(const preview of [...previews].reverse())panel.insertBefore(preview,panel.children[2]??null);
   panel.insertBefore(list,panel.children[2+previews.length]??null);
   const utilityFold=el('details','','contact-reply-card');utilityFold.dataset.contactFold='utilities';
   utilityFold.append(el('summary','Встречи, компания и поездки'));
   // Keep current actionable reservations, scores and invitations outside the collapsed utility section.
   for(const item of utilities){if(item instanceof HTMLDetailsElement&&!item.querySelector('[data-venue-cup-start]')&&item!==planner&&item!==pair)utilityFold.append(item);else if(item===planner&&!plan||item===pair&&!offer)utilityFold.append(item);}
   if(utilityFold.children.length>1)panel.append(utilityFold);

   const invitationList=activeContactInvitations(s,role);
   const invitations=el('section','','contact-reply-card contact-meeting-inbox');invitations.dataset.meetingInbox='';
   invitations.append(el('strong','Приглашения на встречи'+(invitationList.length?' · '+invitationList.length:'')));
   if(!invitationList.length)invitations.append(el('small','Пока нет новых приглашений. Друзья могут предложить встретиться сами.','contact-subtitle'));
   for(const e of invitationList){const i=e.invitation!,card=el('section','','contact-meeting-offer');card.dataset.meetingOffer=String(e.id);card.append(el('strong',contactProfile(e.contact).name+' · '+(i.place==='home'?'В гости':SOCIAL_PLAN_NAMES[i.place])),el('p',invitationText(e.contact,i)),el('small','Ответ до '+timeLabel(clockAt(i.expiresAt)),'contact-subtitle'));
    const reason=invitationDenial(s,role,e.contact,i.place,i.planned,i.townVisitStart);
    const accept=button(i.planned?'Да, через час':i.townVisitStart!==undefined?'Хорошо, подойду':'Согласиться',()=>send({type:'contact_invitation_answer',id:e.id,accept:true}));accept.dataset.meetingAccept='';accept.disabled=!!reason;
    const actions=el('div','','contact-meeting-times');actions.append(accept,button('В другой раз',()=>send({type:'contact_invitation_answer',id:e.id,accept:false})));card.append(actions);if(reason)card.append(el('small',reason,'contact-subtitle'));
    card.append(button('Открыть переписку',()=>{selected=e.contact;channel=e.channel;key='';draw();}));invitations.append(card);
   }
   panel.insertBefore(invitations,panel.children[2]??null);
   panel.insertBefore(planner,invitations.nextSibling);
  }else{
   const id=selected,p=contactProfile(id),header=el('div','','contact-header');
   header.append(button('‹ Контакты',()=>{selected=undefined;key='';draw();}),el('strong',p.name),el('small',contactBondLabel(id,bonds[id][role].closeness)));
   const bond=bonds[id][role],bondCard=el('section','','contact-bond-card'),meter=document.createElement('progress');
   meter.max=100;meter.value=bond.closeness;meter.setAttribute('aria-label','Близость: '+bond.closeness+'%');
   bondCard.append(el('strong','Близость · '+bond.closeness+'%'),meter,el('small','Общение, встречи и совместные занятия укрепляют отношения. За перерывы штрафов нет.','contact-subtitle'));
   const tabs=el('div','','contact-tabs');
   const outing=guestOuting(s),meeting=outingHostSeated(s,role,id);
   const localHome=s.world.places[role]==='home',localOuting=!!(outing?.contact===id&&outing.place===s.world.places[role]||s.guestVisits?.secondOuting?.contact===id&&s.guestVisits.secondOuting.place===s.world.places[role]);
   const secondary=s.guestVisits?.secondOuting;
   if(secondary?.contact===id){const card=el('section','','contact-reply-card');card.dataset.localSecondary='';card.append(el('strong','Второй участник встречи'),el('small',stationById(secondary.place,secondary.station)!.name+' · '+(secondary.phase==='meeting'?'На месте':secondary.phase==='leaving'?'Уходит':'В пути'),'contact-subtitle'));if(secondary.role===role){const b=button('Провести время с другом',()=>send({type:'guest_outing_switch',contact:id}));b.disabled=!outingCanSwitch(s,role);const extend=button('Побыть ещё '+OUTING_EXTENSION_MINUTES+' мин',()=>send({type:'guest_outing_extend',contact:id}));extend.disabled=!outingCanExtend(s,role,id);card.append(el('small','Встреча до '+timeLabel(clockAt(secondary.endAt)),'contact-subtitle'),b,extend,button('Попрощаться',()=>send({type:'guest_outing_end',contact:id})));}panel.append(card);}
   const residentialHere=s.world.places[role]===residentialPlace(id),residentialReady=residentialTalkReady(s,role,id);
   const nearbyStory=storyNearbyReady(s,role,id);
   const canVisit=residentialReady||(!localMode||localHome)&&guestVisits(s).items.some(v=>v.contact===id&&v.phase==='visiting');
   const modes:readonly (readonly [ContactConversationChannel,string])[]=meeting||canVisit||nearbyStory||residentialHere||channel==='visit'||contactHistory(s,role,id).some(e=>e.channel==='visit')?[['sms','СМС'],['call','Звонок'],['visit','Лично']]:[['sms','СМС'],['call','Звонок']];
   tabs.style.gridTemplateColumns='repeat('+modes.length+',minmax(0,1fr))';
   for(const [mode,label] of modes){const b=button(label,()=>{channel=mode;key='';draw();});b.dataset.contactChannel=mode;b.setAttribute('aria-pressed',String(channel===mode));tabs.append(b);}
   const visit=guestVisits(s).items.find(v=>v.contact===id),guestCard=el('section','','contact-reply-card');
   if(visit){guestCard.append(el('strong',guestOvernightActive(visit,gameMinutes(s.clock))?'Витёк остаётся на ночь':visit.kitchen?'Мама помогает на кухне':visit.greeting?'Дружеское приветствие':guestAwayFromSeat(visit,gameMinutes(s.clock))?'Мама проводит время с Верделлом':({expected:'Гость собирается',walking:visit.station==='sofa'?'Гость идёт в гостиную':visit.station==='yardTable'?'Гость идёт на веранду':visit.station==='table'?'Гость идёт к обеденному столу':'Гость идёт к перголе',visiting:visit.station==='sofa'?'Гость в гостиной':visit.station==='yardTable'?'Гость отдыхает на веранде':visit.station==='table'?'Гость за обеденным столом':'Гость отдыхает в перголе',leaving:'Гость уходит'})[visit.phase]));if(visit.phase!=='leaving'){guestCard.append(el('small','До '+clockLabel(clockAt(visit.endAt)),'contact-subtitle'));if(guestCanExtend(visit,gameMinutes(s.clock))&&s.world.places[role]==='home'){const extend=button('Остаться до '+clockLabel(clockAt(guestExtendUntil(visit))),()=>send({type:'guest_extend',contact:id}));extend.dataset.guestExtend='';guestCard.append(extend);}const leave=button(visit.phase==='expected'?'Отменить визит':visit.overnight?'Разбудить и проводить':'Проводить гостя',()=>send({type:'guest_depart',contact:id}));leave.dataset.guestDepart='';guestCard.append(leave);}}
   else{const invite=button('Пригласить в гости',()=>send({type:'guest_invite',contact:id}));invite.dataset.guestInvite='';invite.disabled=residentialHomeOccupied(s,id)||outing?.contact===id||s.world.places[role]!=='home'||s.clock.minute<540||s.clock.minute>=1260||guestVisits(s).items.length>=2;guestCard.append(invite);if(invite.disabled)guestCard.append(el('small','Дома, с 09:00 до 21:00 · не больше двух гостей','contact-subtitle'));}
   if(visit&&role==='alina'&&isHomeBeautyContact(id)){const section=document.createElement('div');section.className='contact-section';const label=document.createElement('p');label.textContent=visit.beautified?'Марафет уже готов!':visit.beauty?'Домашний уход идёт':'Навести марафет · бесплатно, у столика с зеркалом. Время процедуры без дороги.';section.append(label);for(const care of Object.keys(HOME_BEAUTY) as HomeBeautyKind[]){const b=button(HOME_BEAUTY[care].label+' · '+HOME_BEAUTY[care].seconds+' с',()=>send({type:'guest_beauty',contact:id,care}));b.dataset.guestBeauty=care;b.disabled=!homeBeautyReady(s,role,id);section.append(b);}guestCard.append(section);}
   if(visit&&guestGreetingKind(role,id)){const kind=guestGreetingKind(role,id),b=button(visit.greeted?'Уже поприветствовали':visit.greeting?'Приветствие идёт':kind==='handshake'?'Пожать руку':'По-дружески обняться',()=>send({type:'guest_greet',contact:id}));b.dataset.guestGreeting=kind;b.disabled=!guestGreetingReady(s,role,id);guestCard.append(b);}
   const presence=el('section','','contact-reply-card');presence.append(el('strong',residentialOwnerStatus(s,id).label),el('small',residentialHere?(residentialReady?(s.characters[role].pose==='sit'?'Можно беседовать сидя':'Можно поговорить лично'):'Подойди ближе к хозяину, когда он остановится'):'Посетить дом можно через карту района','contact-subtitle'));
   if(residentialHere){const personal=button('Поговорить лично',()=>{channel='visit';key='';draw();});personal.disabled=!residentialReady;presence.append(personal);}
   if(townGreeting(s,id,role)){
    const row=el('section','','contact-reply-card');row.append(el('strong','Встретились в городе'));
    for(const [topic,label] of [['hello','Поздороваться'],['plans','Спросить о планах'],['day','Как прошёл день?'],['goodbye','Попрощаться']] as const){
     row.append(button(label,()=>send({type:'town_chat',contact:id,topic})));
    }
    if(townWalkReady(s,id,role))row.append(button('Пройтись вместе',()=>send({type:'town_walk',contact:id})));
    const table=townJoinTable(s,id,role);
    if(table)row.append(button('Подойти к столику',()=>walkToTownTable?.(table)));
    presence.append(row);
   }
   panel.prepend(header,tabs);
   const livePrompt=activeEncounterPrompt(s,role),lastPrompt=s.contactMailbox?.encounterPrompts?.[role]?.at(-1);
   const prompt=livePrompt?.contact===id?livePrompt:lastPrompt?.contact===id&&lastPrompt.choice!==undefined&&gameMinutes(s.clock)<lastPrompt.until&&lastPrompt.place===s.world.places[role]?lastPrompt:undefined;
   if(channel==='visit'&&prompt){
    const card=el('details','','contact-reply-card');card.dataset.encounterPrompt=prompt.id;card.dataset.contactFold='encounter:'+prompt.id;
    card.append(el('summary',prompt.choice===undefined?p.name+' · хочет поговорить':'Разговор · '+p.name));
    const content=encounterContent(prompt);
    card.append(el('div',content.text,'contact-bubble theirs'));
    if(prompt.choice===undefined){content.choices.forEach(([label],i)=>{const b=button(label,()=>send({type:'contact_encounter_answer',id:prompt.id,choice:i}));b.dataset.encounterChoice=String(i);card.append(b);});if(!samePage)card.open=true;}
    else{card.append(el('div',content.choices[prompt.choice][0],'contact-bubble mine'),el('div',content.choices[prompt.choice][1],'contact-bubble theirs'));card.open=true;}
    panel.append(card);
   }
   const stories=contactLifeStories(s,role,id);
   const archive=el('details','','contact-reply-card');archive.dataset.contactFold='story-archive';archive.append(el('summary','Прошлые истории · '+stories.filter(x=>x.finished).length));
   for(const story of stories){
    const card=el('details','','contact-reply-card');card.dataset.lifeStory=story.id;
    card.append(el('summary',story.title+(story.finished?' · завершено':story.node?' · есть новости':' · ждём новостей')));
    if(story.finished||story.history.length>1){const past=el('details','','contact-context-topics');past.dataset.contactFold=story.id+':history';past.append(el('summary','История разговора · '+story.history.length));card.append(past);}
    for(const turn of story.history){
     const target=card.querySelector('details')??card;
     target.append(el('small',clockLabel(clockAt(turn.at)),'contact-time'),el('div',turn.text,'contact-bubble theirs'));
     if(turn.answer&&turn.reply)target.append(el('div',turn.answer,'contact-bubble mine'),el('div',turn.reply,'contact-bubble theirs'));
     else target.append(el('small','Самостоятельное решение','contact-subtitle'),el('div',turn.reply??'','contact-bubble theirs'));
    }
    if(story.node&&story.nodeId!==null){
     const nodeId=story.nodeId;card.append(el('div',story.node.text,'contact-bubble theirs'));
     if(channel==='visit'&&!meeting&&!canVisit&&!nearbyStory)card.append(el('small','Подойди к другу или выбери СМС, чтобы ответить.','contact-subtitle'));
     story.node.choices.forEach((choice,i)=>{const b=button(choice.label,()=>send(channel==='visit'?{type:'contact_story_visit',contact:id,channel:'visit',id:story.id,node:nodeId,choice:i}:{type:'contact_story_answer',id:story.id,node:nodeId,choice:i}));b.dataset.lifeStoryChoice=String(i);b.disabled=channel==='visit'&&!meeting&&!canVisit&&!nearbyStory;card.append(b);});
    }else if(story.waiting)card.append(el('small','Друг расскажет, когда появятся новости.','contact-subtitle'));
    if(story.finished)archive.append(card);else panel.append(card);
   }
   if(archive.children.length>1)panel.append(archive);
   const profile=el('details','','contact-reply-card');profile.dataset.contactFold='profile';profile.append(el('summary','Отношения и местоположение'),bondCard,presence);
   if(residentialHere||townGreeting(s,id,role))profile.open=true;
   panel.append(profile);if(!residentialHere)panel.append(guestCard);
   const idea=guestIdea(s,role,id);
   if(!residentialHere&&idea&&!dismissedIdeas.has(idea.key)){
    const card=el('section','','contact-reply-card');card.dataset.guestIdea=idea.kind;card.append(el('strong',p.name+' предлагает'),el('p',idea.text));
    card.append(button('К совместному действию',()=>{channel='visit';key='';draw();const target=panel.querySelector<HTMLElement>(idea.target);if(target){for(let parent=target.parentElement;parent&&parent!==panel;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;target.scrollIntoView({block:'center',behavior:'smooth'});}}),button('Пока не будем',()=>{if(dismissedIdeas.size>=64)dismissedIdeas.delete(dismissedIdeas.values().next().value!);dismissedIdeas.add(idea.key);draw();}));panel.append(card);
   }
   if(bond.memories?.length){const memories=el('details','','contact-memory-card');memories.dataset.contactMemories='';memories.append(el('summary','Общие воспоминания · '+bond.memories.length));
    for(const m of [...bond.memories].reverse()){const row=el('div','','contact-memory-row');row.append(el('strong',contactMemoryLabel(m)),el('small','День '+clockAt(m.at).day+' · '+clockLabel(clockAt(m.at)),'contact-subtitle'));memories.append(row);}
    panel.append(memories);
   }
   const outingCard=el('section','','contact-reply-card');outingCard.append(el('strong','Встречи вне дома'));if(outing?.contact===id){outingCard.append(el('small',(outing.place==='venue'?'PLAY ARENA · ':outing.place==='cafe'?'Кафе · ':'Парк · ')+stationById(outing.place,outing.station)!.name,'contact-subtitle'),el('small',outing.phase==='expected'?'Друг собирается':outing.phase==='walking'?'Друг идёт к месту встречи':outing.phase==='leaving'?'Друг уходит':meeting?'Вы встретились':'Друг ждёт. Займите своё место рядом.', 'contact-subtitle'));if(outing.role===role&&outing.phase!=='leaving'){outingCard.append(el('small','Встреча до '+timeLabel(clockAt(outing.endAt)),'contact-subtitle'));if(outing.phase==='meeting'){const extend=button('Побыть ещё '+OUTING_EXTENSION_MINUTES+' мин',()=>send({type:'guest_outing_extend',contact:id}));extend.dataset.outingExtend='';extend.disabled=!outingCanExtend(s,role);outingCard.append(extend);if(outing.place!=='venue'&&outing.station!=='park-badminton'){const done=outing.relaxedStations?.includes(outing.station);outingCard.append(el('small',done?'Воспоминание: '+outingRelaxLabel(outing):meeting?'Отдыхайте вместе: '+Math.min(OUTING_RELAX_MINUTES,Math.max(0,Math.floor(gameMinutes(s.clock)-(outing.relaxSince??gameMinutes(s.clock)))))+' / '+OUTING_RELAX_MINUTES+' мин':'Сядьте рядом, чтобы провести время вместе','contact-subtitle'));}}outingCard.append(button('Завершить встречу',()=>send({type:'guest_outing_end',contact:id})));}}else for(const place of ['cafe','park','venue'] as const){if(!outingLikes(id,place))continue;const b=button(place==='venue'?'Встретиться в PLAY ARENA':place==='cafe'?'Встретиться в кафе':'Встретиться в парке',()=>send({type:'guest_outing_invite',contact:id,place}));b.dataset.guestOuting=place;b.disabled=!outingCanInvite(s,id,place)||place==='venue'&&s.world.places[role]!=='venue';outingCard.append(b);}if(outing?.contact===id&&outing.place==='cafe'&&outing.role===role&&outing.phase==='meeting'){const at=gameMinutes(s.clock),order=outing.order;const menu=el('section','','contact-reply-card');menu.append(el('strong','Угостить друга в кафе'));if(order&&at<order.until)menu.append(el('small',CAFE_MENU[order.item].name+' · '+(at<order.readyAt?'Будет готово в '+clockLabel(clockAt(order.readyAt)):'Друг ест или пьёт'),'contact-subtitle'));else if(meeting){if(outingConfirm?.contact===id){const item=outingConfirm.item,d=CAFE_MENU[item];menu.append(el('small',d.name+' · '+formatRub(d.price),'contact-subtitle'));const b=button('Подтвердить заказ',()=>{outingConfirm=undefined;send({type:'guest_outing_order',contact:id,item,confirmedPrice:d.price});key='';draw();});b.dataset.outingOrderConfirm='';b.disabled=!outingOrderReady(s,role,item);menu.append(b,button('Отмена',()=>{outingConfirm=undefined;key='';draw();}));}else{const picker=el('details','');picker.append(el('summary','Выбрать блюдо или напиток'));for(const item of Object.keys(CAFE_MENU) as CafeItem[]){const d=CAFE_MENU[item];if(d.group==='wine')continue;const b=button(d.name+' · '+formatRub(d.price),()=>{outingConfirm={contact:id,item};key='';draw();});b.dataset.outingOrder=item;b.disabled=!outingOrderReady(s,role,item);picker.append(b);}menu.append(picker);}}else menu.append(el('small','Сначала сядьте рядом','contact-subtitle'));outingCard.append(menu);}if(outing?.contact===id&&outing.place==='park'&&outing.role===role&&outing.phase==='meeting'){const menu=el('section','','contact-reply-card');menu.append(el('strong','Отдых в парке'));if(!meeting){const action=outing.station==='park-badminton'?'badminton':outing.station==='park-swing'?'swing':'rest';const join=button(outing.badminton?'Матч идёт':action==='badminton'?'Начать матч':'Присоединиться к другу',()=>send({type:'local_activity',action,station:outing.station}));join.dataset.outingJoin='';join.disabled=!outingJoinReady(s,role,outing.station,action);menu.append(join);}for(const [station,label] of [['park-swing','Покачаться на качелях'],['park-bench','Сесть на скамейку'],['park-pond-seat','Посидеть у пруда'],['park-badminton','Поиграть в бадминтон']] as const){if(outing.station===station||station==='park-badminton'&&!outingLikesBadminton(id))continue;const b=button(label,()=>send({type:'guest_outing_move',contact:id,station}));b.dataset.outingMove=station;b.disabled=!outingMoveReady(s,role,station);menu.append(b);}outingCard.append(menu);}if(outing?.contact===id&&outing.place==='venue'&&outing.role===role){const card=el('section','','contact-reply-card'),d=VENUE_GAMES[outingVenueGame(outing.station)!];card.append(el('strong',d.name+' · '+formatRub(d.price)));if(outing.venueMatch){const group=outingGroupBowling(s);card.append(el('small',group?'Боулинг компанией · партия идёт':'Партия идёт','contact-subtitle'));if(group){const f=groupBowlingFrame(group,(gameMinutes(s.clock)-outing.venueMatch.startedAt)*2);const label=(id:string)=>id==='vlad'?'Влад':id==='alina'?'Алина':contactProfile(id.slice(6) as CloseContactId).name;for(const row of groupBowlingLiveScores(group,f.completed))card.append(el('small',label(row.player)+' — '+row.score+(f.playing&&f.turn.player===row.player?' · бросает':''),'contact-subtitle'));}}else if(venueConfirm?.id===id&&venueConfirm.station===outing.station){const group=venueConfirm.group===true;card.append(el('small',(group?(groupTableStation(outing.station)?'Три участника · ':'Три участника · 5 фреймов · '):'')+'Оплата после завершения партии','contact-subtitle'));const b=button('Подтвердить партию',()=>{venueConfirm=undefined;send({type:'local_activity',action:outingVenueAction(outing.station),station:outing.station as OutingVenueStation,confirmedPrice:d.price,...(group?{groupBowling:true as const}:{})});key='';draw();});b.dataset.outingHockeyConfirm='';b.disabled=group?!groupBowlingReady(s,role):!outingHockeyReady(s,role);card.append(b,button('Отмена',()=>{venueConfirm=undefined;key='';draw();}));}else{const b=button('Сыграть с другом',()=>{venueConfirm={id,station:outing.station};key='';draw();});b.dataset.outingHockey='';b.disabled=!outingHockeyReady(s,role);card.append(b);if(groupVenueStation(outing.station)&&s.guestVisits?.secondOuting){const g=button(d.name+' компанией',()=>{venueConfirm={id,station:outing.station,group:true};key='';draw();});g.dataset.groupBowling='';g.disabled=!groupBowlingReady(s,role);if(outing.station!=='venue-billiards')card.append(g);const isPool=outing.station==='venue-billiards',pair=button(isPool?'Предложить бильярд 2 × 2 · 850 ₽':groupTableStation(outing.station)?'Предложить '+d.name+' вчетвером · 450 ₽':'Предложить боулинг вчетвером · 1 200 ₽',()=>send({type:'group_bowling_offer',confirmedPrice:isPool?850:groupTableStation(outing.station)?450:1200}));pair.dataset.bowlingCompanyOffer='';const denial=bowlingPairDenial(s,role);pair.disabled=!!denial||!!currentBowlingOffer(s);card.append(pair);if(denial)card.append(el('small',denial,'contact-subtitle'));if(isPool?!!denial:g.disabled){card.append(el('small','Нужны оба друга и более 78 игровых минут до конца встречи','contact-subtitle'));for(const guest of [outing,s.guestVisits.secondOuting]){const extend=button('Продлить: '+contactProfile(guest.contact).name+' (+30 мин)',()=>send({type:'guest_outing_extend',contact:guest.contact}));extend.disabled=!outingCanExtend(s,role,guest.contact);card.append(extend);}}}}if(!outing.venueMatch&&outing.phase==='meeting'){for(const target of OUTING_VENUE_STATIONS){if(target===outing.station)continue;const move=button('Перейти: '+VENUE_GAMES[outingVenueGame(target)!].name,()=>{venueConfirm=undefined;send({type:'guest_outing_move',contact:id,station:target});});move.dataset.outingMove=target;move.disabled=!outingMoveReady(s,role,target);card.append(move);}}outingCard.append(card);}if(!residentialHere&&outingCard.children.length>1)panel.append(outingCard);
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
   if(channel==='visit'&&residentialHere){const hint=el('small',residentialReady?'Личный разговор · вы рядом с хозяином':'Личный разговор · подойди к хозяину, когда он остановится','contact-subtitle');hint.dataset.residentialTalkHint=residentialReady?'ready':'approach';panel.append(hint);}
    else if(channel==='visit'){panel.append(el('small',nearbyStory?'Личный разговор · друг рядом':'Личный разговор · сначала сядь рядом с гостем','contact-subtitle'));if(canVisit){const b=button(visit?.station==='sofa'?'Сесть рядом на диване':visit?.station==='yardTable'?'Сесть рядом на веранде':visit?.station==='table'?'Сесть рядом за столом':'Сесть рядом в перголе',()=>sitWithGuest(visit?guestStation(visit):'pergola'));b.dataset.guestSit='';b.disabled=!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock));panel.append(b);
    if(visit){if(p.activities.includes('hookah')&&guestStation(visit)==='yardTable'){const card=el('section','','contact-reply-card');card.append(el('strong','Посиделки с кальяном'));if(visit.hookah)card.append(el('small','Отдыхаете вместе на веранде','contact-subtitle'));else{const b=button('Посидеть вместе',()=>send({type:'act',actionId:'yardHookahSolo',guest:id}));b.dataset.guestHookah='';b.disabled=!guestHookahReady(s,role,id);card.append(b);}panel.append(card);}if(id==='alinaMom'){const kitchen=el('section','','contact-reply-card');kitchen.append(el('strong','Готовим вместе с мамой'));if(!visit.kitchen){const b=button('Позвать маму на кухню',()=>send({type:'guest_kitchen',contact:'alinaMom'}));b.dataset.guestKitchen='';b.disabled=!guestKitchenReady(s,visit)||s.world.places[role]!=='home';kitchen.append(b);}else{const k=visit.kitchen,at=gameMinutes(s.clock);kitchen.append(el('small',k.result==='done'?'Готово! Мама возвращается к столу':k.result==='cancelled'||at>=k.returnAt?'Мама возвращается к столу':k.task?'Мама помогает готовить '+RECIPES[k.task.recipe].name:at<k.arriveAt?'Мама идёт на кухню':'Выберите доступный рецепт','contact-subtitle'));if(!k.task&&!k.result){const recipes=guestKitchenRecipes(s,role);if(recipes.length){const picker=el('details','');picker.append(el('summary','Выбрать блюдо'));for(const recipe of recipes){const b=button(RECIPES[recipe].name,()=>send({type:'cook',recipe,withMom:true}));b.dataset.guestCook=recipe;picker.append(b);}kitchen.append(picker);}}if(k.role===role&&!k.result&&at>=k.arriveAt&&at<k.returnAt)kitchen.append(button('Закончить помощь',()=>send({type:'guest_kitchen_cancel',contact:'alinaMom'})));}panel.append(kitchen);}if(id==='vityok'){const night=el('section','','contact-reply-card');night.dataset.guestNight=visit.overnight?'active':'available';night.append(el('strong','Ночёвка на диване'));if(visit.overnight){night.append(el('small','Витёк отдыхает до утра · '+clockLabel(clockAt(visit.overnight.returnAt)),'contact-subtitle'));}else{const b=button('Предложить остаться до утра',()=>send({type:'guest_overnight',contact:id}));b.dataset.guestOvernight='';b.disabled=!guestOvernightReady(s,visit)||s.world.places[role]!=='home';night.append(b,el('small','После 21:00 · свободный диван в гостиной','contact-subtitle'));}panel.append(night);}if(guestLikesDice(id)&&(guestStation(visit)==='pergola'||guestStation(visit)==='yardTable')){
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
}{const care=el('section','','contact-reply-card');care.append(el('strong',id==='alinaMom'?'Мама и Верделл':'Гость и Верделл'));const call=button(guestDogAtMom(s,visit)?'Верделл рядом с гостем':guestDogCalling(s,visit)?'Верделл идёт к гостю':visit.dogCalledAt!==undefined?'Верделла уже позвали':'Позвать Верделла',()=>send({type:'guest_dog_call',contact:id}));call.dataset.guestDogCall='';call.disabled=!!s.pets.verdell.routine?.guestCaller||!!visit.media||!!visit.hookah||guestDiceActive(visit,gameMinutes(s.clock))||(guestStation(visit)==='sofa'||guestStation(visit)==='table')||guestAwayFromSeat(visit,gameMinutes(s.clock))||visit.dogCalledAt!==undefined||s.world.places[role]!=='home'||guestEating(visit,gameMinutes(s.clock))||guestDrinking(visit,gameMinutes(s.clock));care.append(call);if(id==='alinaMom'){const feed=button(visit.dogFeed?.status==='done'?'Миска наполнена':visit.dogFeed?.status==='pending'?'Мама идёт к миске':visit.dogFeed?.status==='cancelled'?'Кормление отменено':'Насыпать корм',()=>send({type:'guest_dog_feed',contact:id}));feed.dataset.guestDogFeed='';feed.disabled=!guestDogFeedReady(s,visit)||s.world.places[role]!=='home';care.append(feed);const bath=button(visit.dogBath?.status==='done'?'Верделл искупан':visit.dogBath?.status==='pending'?'Мама купает Верделла':visit.dogBath?.status==='cancelled'?'Купание отменено':'Искупать Верделла',()=>send({type:'guest_dog_bath',contact:id}));bath.dataset.guestDogBath='';bath.disabled=!guestDogBathReady(s,visit)||s.world.places[role]!=='home';care.append(bath);}if(visit.dogCalledAt!==undefined){const treat=button(visit.dogTreat?.status==='done'?'Верделл получил лакомство':visit.dogTreat?.status==='pending'?'Гость угощает Верделла':visit.dogTreat?.status==='cancelled'?'Угощение отменено':'Дать лакомство',()=>send({type:'guest_dog_treat',contact:id}));treat.dataset.guestDogTreat='';treat.disabled=!guestDogTreatReady(s,visit)||s.world.places[role]!=='home';care.append(treat);for(const action of (id==='alinaMom'?['pet','brush'] as const:['pet'] as const)){const task=visit.dogCare?.[action],label=action==='pet'?'Погладить':'Расчесать';const b=button(task?.status==='done'?label+' · готово':task?.status==='pending'?'Гость ухаживает за Верделлом':task?.status==='cancelled'?label+' · отменено':label,()=>send({type:'guest_dog_care',contact:id,action}));b.dataset.guestDogCare=action;b.disabled=!guestDogCareReady(s,visit,action)||s.world.places[role]!=='home';care.append(b);}}const catCall=button(s.pets.simba.routine?.guestInterest?.contact===id?'Симба рядом с гостем':'Позвать Симбу',()=>send({type:'guest_cat_call',contact:id}));catCall.dataset.guestCatCall='';catCall.disabled=s.world.places[role]!=='home'||!guestCatCallReady(s,id,gameMinutes(s.clock));care.append(catCall);const catPet=button(visit.catPet?.status==="pending"?"Гость гладит Симбу":visit.catPetted?"Симба уже получил внимание":"Погладить Симбу",()=>send({type:"guest_cat_pet",contact:id}));catPet.disabled=s.world.places[role]!=="home"||!guestCatPetReady(s,id,gameMinutes(s.clock));catPet.dataset.guestCatPet="";care.append(catPet);for(const pet of ["verdell","simba"] as const){const options=guestToyChoices(s,id,pet,gameMinutes(s.clock)),name=pet==="verdell"?"Верделлом":"Симбой";const play=button(s.pets[pet].routine?.guestToy?.contact===id?"Играет с "+name:visit.guestPlayed?.[pet]?"Уже поиграли с "+name:options.length?"Поиграть с "+name+" · "+options[0].toy.name:"Игрушка для игры с "+name+" недоступна",()=>send({type:"guest_pet_play",contact:id,pet}));play.disabled=s.world.places[role]!=="home"||!options.length;care.append(play);}panel.append(care);}const station=guestStation(visit)==='pergola'?'yardTable':'pergola';const move=button(station==='yardTable'?'Перейти на веранду':'Вернуться в перголу',()=>send({type:'guest_move',contact:id,station}));move.dataset.guestMove=station;move.disabled=!!visit.media||guestDiceActive(visit,gameMinutes(s.clock))||guestAwayFromSeat(visit,gameMinutes(s.clock))||guestDogCalling(s,visit)||guestDrinking(visit,gameMinutes(s.clock))||guestEating(visit,gameMinutes(s.clock));panel.append(move);
 if(guestStation(visit)!=='table'){const dining=button('Пригласить за обеденный стол',()=>send({type:'guest_move',contact:id,station:'table'}));dining.dataset.guestMove='table';dining.disabled=move.disabled||!guestDiningReady(s,visit);panel.append(dining);}
 if(guestStation(visit)!=='sofa'){const living=button('Перейти в гостиную',()=>send({type:'guest_move',contact:id,station:'sofa'}));living.dataset.guestMove='sofa';living.disabled=move.disabled||!guestLivingRoomReady(s,visit);panel.append(living);}
 else{const media=el('section','','contact-reply-card');media.append(el('strong','В гостиной'),el('small',visit.media?visit.media.kind==='console'?(visit.media.guest===id?'Играете вместе · '+CONSOLE_GAMES[visit.media.game!].name:'Гость смотрит, как вы играете'):'Гость смотрит вместе с вами':'Запустите фильм или игру на телевизоре обычным способом. Гость присоединится к просмотру, если ему интересно.','contact-subtitle'));const games=guestConsoleChoices(s,id);if(games.length){const picker=el('details','');picker.append(el('summary','Сыграть вместе на приставке'));for(const game of games){const b=button(CONSOLE_GAMES[game].name,()=>send({type:'console_play',game,guest:id}));b.dataset.guestConsole=game;b.disabled=!!visit.media||!guestConsoleReady(s,role,id,game);picker.append(b);}media.append(picker);}panel.append(media);}
 const drinks=el('section','','contact-reply-card');drinks.append(el('strong','Угостить напитком'));
     if(visit.hookah||visit.media?.guest===id||guestDiceActive(visit,gameMinutes(s.clock)))drinks.append(el('small','Сначала завершите игру','contact-subtitle'));else if(guestAwayFromSeat(visit,gameMinutes(s.clock)))drinks.append(el('small',(visit.overnight?'Гость сейчас отдыхает в гостиной':visit.kitchen?'Мама сейчас на кухне':'Мама сейчас с Верделлом'),'contact-subtitle'));
     else if(guestEating(visit,gameMinutes(s.clock)))drinks.append(el('small','Гость сейчас ест','contact-subtitle'));
     else if(guestDrinking(visit,gameMinutes(s.clock)))drinks.append(el('small','Гость сейчас пьёт напиток','contact-subtitle'));
     else if((visit.drink?.count??0)>=GUEST_DRINK_LIMIT)drinks.append(el('small','На этот визит достаточно напитков','contact-subtitle'));
     else{const choices=guestDrinkChoices(s);if(!choices.length)drinks.append(el('small','Сначала приготовь чай или другой напиток на кухне','contact-subtitle'));for(const d of choices){const b=button(d.label+' · '+d.portions+' порц.',()=>send({type:'guest_drink',contact:id,item:d.item}));b.dataset.guestDrink=d.item;drinks.append(b);}const coffee=guestCoffeeChoices(s,role);if(coffee.length){const picker=el('details','');picker.append(el('summary','Приготовить кофе гостю'));for(const d of coffee){const b=button(d.label+' · 1 порция',()=>send({type:'guest_coffee',contact:id,blend:d.blend,drink:d.drink}));b.dataset.guestCoffee=d.blend;picker.append(b);}drinks.append(picker);}const alcohol=guestAlcoholChoices(s,id);if(alcohol.length){const picker=el('details','');picker.append(el('summary','Другие напитки'));for(const d of alcohol){const b=button(d.label+' · 1 порция',()=>send({type:'guest_alcohol',contact:id,item:d.item}));b.dataset.guestAlcohol=d.item;picker.append(b);}drinks.append(picker);}}panel.append(drinks);
     const food=el('section','','contact-reply-card');food.append(el('strong','Угостить едой'));if(visit.hookah||visit.media?.guest===id||guestDiceActive(visit,gameMinutes(s.clock)))food.append(el('small','Сначала завершите игру','contact-subtitle'));else if(guestAwayFromSeat(visit,gameMinutes(s.clock)))food.append(el('small',(visit.overnight?'Гость сейчас отдыхает в гостиной':visit.kitchen?'Мама сейчас на кухне':'Мама сейчас с Верделлом'),'contact-subtitle'));else if(visit.meal)food.append(el('small',guestEating(visit,gameMinutes(s.clock))?'Гость сейчас ест':'Гость уже поел','contact-subtitle'));else if(guestDrinking(visit,gameMinutes(s.clock)))food.append(el('small','Сначала гость допьёт напиток','contact-subtitle'));else{const choices=guestMealChoices(s);if(!choices.length)food.append(el('small','Нет свежих готовых блюд на столе','contact-subtitle'));else{const picker=el('details','');picker.append(el('summary','Выбрать блюдо'));for(const d of choices){const b=button(d.label+' · '+d.portions+' порц.',()=>send({type:'guest_meal',contact:id,kind:d.kind,item:d.item}));b.dataset.guestMeal=d.item;picker.append(b);}food.append(picker);}}panel.append(food);
    }}}
   const history=el('div','','contact-history');
   history.setAttribute('role','log');
   const entries=contactHistory(s,role,id).filter(e=>e.channel===channel).slice(-20);
   const received=inbox.filter(e=>e.contact===id&&e.channel===channel).slice(-12);
   if(!entries.length&&!received.length&&!stories.length)history.append(el('p',channel==='sms'?'Начни переписку с выбранной темы.':'Выбери тему разговора.','contact-subtitle'));
   const pending=received.find(e=>e.invitation?.reason===undefined&&e.invitation?.townVisitStart===undefined&&(e.status==='new'||e.status==='read'||e.status==='missed'));
   const lastReceived=received.at(-1);
   const continued=!pending&&lastReceived&&canContinueIncoming(lastReceived)?lastReceived:undefined;
   const timeline=[...entries.map(e=>({at:e.at,kind:'out' as const,e})),...received.map(e=>({at:e.at,kind:'in' as const,e}))].sort((a,b)=>Number(a.kind==='in'&&a.e.id===pending?.id)-Number(b.kind==='in'&&b.e.id===pending?.id)||a.at-b.at);
   for(const item of timeline){const e=item.e;if(item.kind==='out'){const out=item.e;history.append(el('div',out.question,'contact-bubble mine'));if(out.group){history.append(el('div',contactProfile(out.contact).name+': '+out.reply,'contact-bubble theirs'),el('div',contactProfile(out.group.other).name+': '+out.group.reply,'contact-bubble theirs'));}else history.append(el('div',out.reply,'contact-bubble theirs'));if(out.followup)history.append(el('div',out.followup.question,'contact-bubble mine'),el('div',out.followup.reply,'contact-bubble theirs'));history.append(el('small',clockLabel(clockAt(out.at)),'contact-time'));continue;}
    const incoming=item.e,prompt=incomingContent(incoming);history.append(el('div',incoming.invitation&&(incoming.invitation.townVisitStart!==undefined||incoming.invitation.reason!==undefined)?invitationText(incoming.contact,incoming.invitation):prompt.text,'contact-bubble theirs'),el('small',clockLabel(clockAt(e.at))+(incoming.status==='missed'?' · Пропущен':incoming.status==='new'?' · Новое':''),'contact-time'));
    if(incoming.status==='answered'&&incoming.choice!==undefined){const branch=prompt.branches[incoming.choice];history.append(el('div',branch[0],'contact-bubble mine'),el('div',branch[1],'contact-bubble theirs'));if(incoming.continuation!==undefined){const c=continuationContent(incoming)[incoming.continuation];history.append(el('div',c[0],'contact-bubble mine'),el('div',c[1],'contact-bubble theirs'));}}
    else if(incoming.status==='declined')history.append(el('small','Разговор завершён','contact-time'));
   }
   if(entries.length||received.length||!stories.length)panel.append(history);
   const dialogueStart=panel.children.length-(history.parentElement===panel?1:0);
   const offer=inbox.filter(e=>e.contact===id&&e.invitation?.status==='offered'&&gameMinutes(s.clock)<e.invitation.expiresAt).at(-1)??received.filter(e=>e.invitation).at(-1);
   if(offer?.invitation){const i=offer.invitation,at=gameMinutes(s.clock),card=el('section','','contact-reply-card');card.dataset.contactInvitation=String(offer.id);card.append(el('strong','Предложение встретиться'),el('p',invitationText(id,i)));
    if(i.status==='offered'&&at<i.expiresAt){const reason=invitationDenial(s,role,id,i.place,i.planned,i.townVisitStart);card.append(el('small','Ответ до '+timeLabel(clockAt(i.expiresAt))+' · без автоматических покупок','contact-subtitle'));const accept=button(i.townVisitStart!==undefined?'Хорошо, подойду':i.planned?'Да, через час':i.place==='home'?'Да, приезжай':i.place==='pub'?'Присоединяйся к столу':'Договорились, встречаемся',()=>send({type:'contact_invitation_answer',id:offer.id,accept:true}));accept.dataset.invitationAccept='';accept.disabled=!!reason;card.append(accept,button('В другой раз',()=>send({type:'contact_invitation_answer',id:offer.id,accept:false})));if(reason)card.append(el('small',reason,'contact-subtitle'));}
    else if(i.status==='accepted'&&i.townVisitStart!==undefined){
     const meeting=townLiveMeeting(s,id,role);
     if(meeting?.start===i.townVisitStart&&at<i.expiresAt){card.append(el('small','Друг ещё на месте до '+timeLabel(clockAt(i.expiresAt)),'contact-subtitle'));const table=townJoinTable(s,id,role);if(table)card.append(button('Подойти к столику',()=>walkToTownTable?.(table)));else card.append(el('small','Открой карту и отправляйся в '+PLACES[i.place].name,'contact-subtitle'));}
     else card.append(el('small','Встреча уже закончилась','contact-subtitle'));
    }else card.append(el('small',i.status==='accepted'?'Договорились о встрече':i.status==='declined'?'В другой раз':'Время предложения истекло','contact-subtitle'));panel.append(card);
   }
   if(pending){const p=incomingContent(pending),card=el('section','','contact-reply-card');card.dataset.incomingContact=String(pending.id);card.append(el('strong',pending.status==='missed'?'Пропущенный звонок':channel==='call'?'Входящий разговор':'Ответить на сообщение'));
    p.branches.forEach((b,i)=>{const option=button(b[0],()=>send({type:'contact_incoming_reply',id:pending.id,choice:i}));option.dataset.contactReply=String(i);card.append(option);});
    const dismiss=button(channel==='call'?'Завершить разговор':'Оставить без ответа',()=>send({type:'contact_incoming_decline',id:pending.id}));dismiss.dataset.contactDecline='';card.append(dismiss);panel.append(card);
   }
   if(continued){const card=el('section','','contact-reply-card');card.append(el('strong','Продолжить разговор'));continuationContent(continued).forEach((b,i)=>{const option=button(b[0],()=>send({type:'contact_incoming_continue',id:continued.id,choice:i}));option.dataset.contactContinue=String(i);card.append(option);});panel.append(card);}
   const followup=!pending&&!continued?pendingOutgoingFollowup(s,role,id,channel):undefined;
   if(followup){const card=el('section','','contact-reply-card');card.dataset.outgoingFollowup=String(followup.id);card.append(el('strong','Продолжить тему'));
    outgoingFollowups(id,followup.topic)!.forEach((branch,i)=>{const option=button(branch[0],()=>send({type:'contact_exchange_continue',contact:id,channel,id:followup.id,choice:i}));option.dataset.outgoingChoice=String(i);option.disabled=channel==='visit'&&!meeting&&(!canVisit||!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock)));card.append(option);});panel.append(card);}
   const ambient=channel==='visit'?ambientChatView(s,role):undefined;
   if(ambient?.people.includes(id)){
    const card=el('details','','contact-reply-card');card.dataset.contactFold='ambient-company';card.dataset.ambientChat='';
    card.append(el('summary','Друзья беседуют · '+ambient.title));
    for(const line of ambient.lines)card.append(el('div',contactProfile(line.contact).name+(line.to?' → '+contactProfile(line.to).name:'')+': '+line.text,'contact-bubble theirs'));
    panel.append(card);
   }
   const outsideParty=channel==='visit'?outingGroupParty(s,role):undefined;
   if(channel==='visit'){
    const serving=el('details','','contact-reply-card');serving.dataset.guestGroupServing='';serving.append(el('summary','Угостить обоих гостей'));
    for(const course of ['food','drink'] as const){
     const menu=guestGroupServingOptions144(s,role,course);if(!menu||!menu.guests.some(v=>v.contact===id)||!menu.choices.length)continue;
     const section=el('section','','contact-reply-card');section.append(el('strong',course==='food'?'Еда для компании':'Напитки для компании'));
     const selects=menu.guests.map(g=>{
      const select=el('select','');select.dataset.groupServingContact=g.contact;select.setAttribute('aria-label',contactProfile(g.contact).name+' · '+(course==='food'?'блюдо':'напиток'));
      const label=el('label',contactProfile(g.contact).name);label.append(select);section.append(label);return select;
     });
     const key=(d:{kind:string;item:string})=>d.kind+':'+d.item;
     const populate=(select:HTMLSelectElement,choices:typeof menu.choices)=>{
      const old=select.value;select.replaceChildren();for(const d of choices){const option=el('option',d.label+' · '+d.portions+' порц.');option.value=key(d);select.append(option);}if(choices.some(d=>key(d)===old))select.value=old;
     };
     const first=menu.choices.filter(d=>d.portions>=2||menu.choices.some(o=>key(o)!==key(d)));
     populate(selects[0],first);
     const submit=button('Подать обоим',()=>{const servings=menu.guests.map((g,i)=>{const d=menu.choices.find(d=>key(d)===selects[i].value)!;return {contact:g.contact,kind:d.kind,item:d.item};});send({type:'guest_group_serve144',contact:id,course,servings});});submit.dataset.groupServe=course;
     const update=()=>{populate(selects[1],menu.choices.filter(d=>key(d)!==selects[0].value||d.portions>=2));submit.disabled=!selects[0].value||!selects[1].value;};
     selects[0].onchange=update;update();section.append(submit);serving.append(section);
    }
    if(serving.children.length>1){serving.append(el('small','Обе порции списываются вместе. Если одной не хватит, подача не начнётся.','contact-subtitle'));panel.append(serving);}
   }

   const party=channel==='visit'?(groupParty(s,role)??(outsideParty?.ready?outsideParty:undefined)):undefined;
   if(party&&party.guests.some(v=>v.contact===id)){
    if('station' in party&&party.guests.every(v=>'phase' in v&&v.phase==='visiting')){
     const groupMove=el('details','','contact-reply-card');groupMove.append(el('summary','Перейти всей компанией'));
     for(const [station,label] of [['table','За обеденный стол'],['pergola','В перголу'],['yardTable','На веранду'],['sofa','В гостиную']] as const){
      if(station===party.station)continue;
      const b=button(label,()=>send({type:'guest_group_move144',contact:id,station}));b.dataset.groupMove=station;groupMove.append(b);
     }panel.append(groupMove);
    }
    const card=el('details','','contact-reply-card');card.dataset.groupConversation='';card.append(el('summary','Общение всей компанией'),el('small',party.guests.map(v=>contactProfile(v.contact).name).join(' · ')+' · Сядьте рядом с гостями','contact-subtitle'));
    for(const topic of GROUP_TOPICS){const option=button(topic.question,()=>send({type:'contact_group_talk',contact:id,topic:topic.id,partyKey:party.key}));option.dataset.groupTopic=topic.id;card.append(option);}
    const thread=groupThreadView(s,role,{key:party.key,people:party.guests.map(g=>g.contact).sort()});
    if(thread){
     const section=el('section','','contact-reply-card');section.dataset.groupThread=thread.id;
     section.append(el('strong',thread.title+' · '+(thread.choices.length?'продолжить':'обсудили')));
     for(const [index,turn] of thread.history.entries()){const target=index===thread.history.length-1?section:el('details','','contact-context-topics');if(target!==section){target.append(el('summary','Предыдущие реплики'));section.append(target);}target.append(el('div',turn.answer,'contact-bubble mine'));for(const reply of turn.replies){const b=el('div',contactProfile(reply.contact).name+(reply.to?' → '+contactProfile(reply.to).name:'')+': '+reply.text,'contact-bubble theirs');if(reply.to)b.dataset.npcReaction='';target.append(b);}}
     thread.choices.forEach((choice,i)=>{const b=button(choice,()=>send({type:'contact_group_continue',contact:id,partyKey:party.key,id:thread.id,step:thread.step,choice:i}));b.dataset.groupThreadChoice=String(i);section.append(b);});
     card.insertBefore(section,card.children[2]??null);
    }
    panel.append(card);
   }
   const share=document.createElement('details');share.className='contact-context-topics';share.append(el('summary',bond.memories?.length?'Рассказать о дне или вспомнить встречу':'Рассказать о своём дне'));
   for(const topic of contextTopics(s,role,id)){const option=button(topic.question,()=>send({type:'contact_exchange',contact:id,channel,topic:topic.id,contextKey:topic.key}));option.dataset.contextTopic=topic.id;option.disabled=channel==='visit'&&!meeting&&(!canVisit||!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock)));share.append(option);}
   panel.append(share);
   const workTopics=npcWorkStoryTopics(s,id);
   if(workTopics.length){const workCard=el('details','','contact-reply-card');workCard.append(el('summary','Новости работы · '+workTopics.length));
    for(const t of workTopics){const discussed=contactHistory(s,role,id).some(e=>e.contact===id&&e.channel===channel&&e.topic===t.id&&e.workEventAt===t.eventAt);const option=button(t.question+(discussed?' · обсудили':''),()=>send({type:'contact_exchange',contact:id,channel,topic:t.id,contextKey:t.key}));option.dataset.npcWorkTopic=t.id;option.disabled=discussed||channel==='visit'&&!meeting&&(!canVisit||!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock)));workCard.append(option);}
    panel.append(workCard);}
   const topicFold=el('details','','contact-context-topics');topicFold.dataset.contactFold='topics';topicFold.append(el('summary','О чём поговорим? · '+topicsForContact(id,channel).length));
   const search=el('input','','contact-topic-search');search.type='search';search.placeholder='Найти тему…';search.value=topicSearch;search.setAttribute('aria-label','Поиск темы разговора');topicFold.append(search);
   const options=el('div','','contact-topics');
   for(const t of topicsForContact(id,channel)){const b=button(t.question,()=>send({type:'contact_exchange',contact:id,channel,topic:t.id}));b.disabled=channel==='visit'&&!meeting&&(!canVisit||!!visit&&guestAwayFromSeat(visit,gameMinutes(s.clock)));b.dataset.contactTopic=t.id;options.append(b);}
   const filterTopics=()=>{const q=topicSearch.toLocaleLowerCase('ru').trim();for(const b of options.querySelectorAll('button'))b.hidden=!!q&&!b.textContent?.toLocaleLowerCase('ru').includes(q);};search.oninput=()=>{topicSearch=search.value;filterTopics();};filterTopics();topicFold.append(options);panel.append(topicFold);
   // Bring current dialogue above non-conversation actions. Keep meeting controls together, with active visits exposed.
   const dialogue=Array.from(panel.children).slice(dialogueStart);
   const start=Array.from(panel.children).indexOf(profile);
   const meetingNodes=Array.from(panel.children).slice(start+1,dialogueStart).filter(n=>!(n instanceof HTMLElement&&(n.dataset.contactLoan==='offered'||n.dataset.contactLoan==='active')));
   const meetingFold=el('details','','contact-reply-card');meetingFold.dataset.contactFold='meeting-actions';meetingFold.append(el('summary','Встречи и совместные занятия'));
   const activeMeeting=channel==='visit'&&!nearbyStory||!!visit||outing?.contact===id||secondary?.contact===id;
   if(activeMeeting&&!samePage)meetingFold.open=true;
   for(const n of meetingNodes)meetingFold.append(n);
   if(meetingFold.children.length>1)panel.append(meetingFold);
   for(const n of dialogue)panel.insertBefore(n,profile);
   const activeLoan=panel.querySelector<HTMLElement>('[data-contact-loan="offered"],[data-contact-loan="active"]');if(activeLoan&&activeLoan.parentElement===panel)panel.insertBefore(activeLoan,profile);
   history.scrollTop=history.scrollHeight;

   if(localMode){
    header.remove();tabs.remove();profile.remove();activeLoan?.remove();
    const localTown=!!townGreeting(s,id,role);
    const localVisit=localHome&&!!visit&&visit.phase==='visiting';
    if(localTown&&!residentialHere)panel.insertBefore(presence,panel.firstChild);
    if(localVisit){
     outingCard.remove();
     for(const n of [...meetingFold.querySelectorAll<HTMLElement>('[data-contact-loan],.contact-memory-card')])n.remove();
    }else{
     guestCard.remove();
     if(!localOuting)meetingFold.remove();
     else{for(const n of [...meetingFold.children])if(n.tagName!=='SUMMARY'&&(n!==outingCard||outing?.contact!==id)&&(n instanceof HTMLElement&&n.dataset.localSecondary===undefined||secondary?.contact!==id))n.remove();}
    }
    if(!localVisit&&!localOuting&&!residentialHere&&!localTown&&!nearbyStory){
     panel.replaceChildren(el('p','Друг пока занят или ушёл. Подойди ближе, когда он остановится.','contact-subtitle'));
    }else{
     if(meetingFold.parentElement===panel){if(!samePage)meetingFold.open=true;panel.insertBefore(meetingFold,panel.firstChild);}
     if(localVisit||localOuting||residentialReady){if(residentialReady&&!samePage)topicFold.open=true;panel.insertBefore(topicFold,panel.firstChild);}
     else if(!nearbyStory){topicFold.remove();share.remove();workTopics.length&&[...panel.querySelectorAll('details')].find(d=>d.querySelector('[data-npc-work-topic]'))?.remove();}
     for(const n of panel.querySelectorAll('[data-contact-invitation],[data-incoming-contact],[data-contact-loan]'))n.remove();
     for(const b of panel.querySelectorAll('button:disabled'))b.remove();
     for(const d of [...panel.querySelectorAll('details')].reverse())if(!d.querySelector('button,select,.contact-bubble'))d.remove();
     if(residentialHere&&!residentialReady){for(const n of [...panel.children])if(n!==history&&!n.querySelector('button:not(:disabled)'))n.remove();}
     if(residentialHere&&residentialReady&&!samePage)topicFold.open=true;
    }
   }
   const personalPlaces=SOCIAL_PLAN_PLACES.filter(place=>socialPlanContact(role,id,place));
   if(personalPlaces.length&&!localMode){
    const quick=el('details','','contact-reply-card contact-meeting-planner');quick.dataset.contactFold='personal-meeting';quick.dataset.personalMeeting=id;
    quick.append(el('summary','Пригласить на встречу'));
    const at=Math.floor(gameMinutes(s.clock)),plan=s.pubPlan;
    if(plan&&at<plan.expiresAt){
     quick.append(el('strong',SOCIAL_PLAN_NAMES[planPlace(plan)]+' · '+plan.contacts.map(i=>contactProfile(i).name).join(', ')),el('small','Уже запланировано на '+timeLabel(clockAt(plan.startAt)),'contact-subtitle'));
     if(plan.host===role){const start=button('Начать встречу',()=>send({type:'social_pub_start',startAt:plan.startAt}));start.disabled=at<plan.startAt||!socialPlanReady(s,role,plan);quick.append(start,button('Отменить встречу',()=>send({type:'social_pub_cancel',startAt:plan.startAt})));}
     else quick.append(el('small','Встречу запланировал партнёр','contact-subtitle'));
    }else{
     const choice=personalDraft[id]??{place:personalPlaces.includes('coffeehouse')?'coffeehouse':personalPlaces[0],delay:60};
     const place=personalPlaces.includes(choice.place)?choice.place:personalPlaces[0];
     quick.append(el('small','Выбери место и время. Приглашение бесплатно; поездка и заказ отдельно.','contact-subtitle'));
     const places=el('div','','contact-meeting-places');
     for(const dest of personalPlaces){const b=button(SOCIAL_PLAN_NAMES[dest],()=>{personalDraft[id]={place:dest,delay:choice.delay};key='';draw();});b.dataset.meetingPlace=dest;b.setAttribute('aria-pressed',String(dest===place));places.append(b);}
     quick.append(places);
     if(s.world.places[role]===place){
      const reason=invitationDenial(s,role,id,place);
      const immediate=button('Пригласить сюда сейчас',()=>send({type:'contact_meet_here',contact:id,place}));immediate.dataset.meetingNow='';immediate.disabled=!!reason;quick.append(immediate);if(reason)quick.append(el('small',reason,'contact-subtitle'));
     }
     const times=el('div','','contact-meeting-times');
     for(const delay of PUB_PLAN_DELAYS){const b=button('Через '+delay+' мин · '+timeLabel(clockAt(at+delay)),()=>{personalDraft[id]={place,delay};key='';draw();});b.dataset.meetingDelay=String(delay);b.setAttribute('aria-pressed',String(choice.delay===delay));b.disabled=Math.floor((at+delay)/1440)!==Math.floor(at/1440)||!socialPlanTime(place,at+delay);times.append(b);}
     quick.append(times);
     const reason=socialPlanDenial(s,role,[id],choice.delay,place);
     const confirm=button('Пригласить · '+timeLabel(clockAt(at+choice.delay)),()=>send({type:'social_pub_plan',contacts:[id],delay:choice.delay,place}));confirm.dataset.meetingConfirm='';confirm.disabled=!!reason;quick.append(confirm);
     if(reason)quick.append(el('small',reason,'contact-subtitle'));
    }
    // Keep it above the long discussion history and outside the utility folds.
    panel.insertBefore(quick,panel.children[2]??null);
   }
  }
  for(const d of panel.querySelectorAll('details'))if(opened.has(detailsKey(d)))d.open=true;
  if(panel.parentElement!==root)root.replaceChildren(panel);
  if(searchFocused){const input=panel.querySelector<HTMLInputElement>('.contact-topic-search');input?.focus({preventScroll:true});}
 };
 return {select(id:CloseContactId,mode:ContactConversationChannel,storyId?:string){selected=id;channel=mode;key='';draw();if(mode==='visit'){const encounter=panel.querySelector<HTMLDetailsElement>('[data-encounter-prompt]');if(encounter)encounter.open=true;}if(storyId){const card=Array.from(panel.querySelectorAll<HTMLDetailsElement>('details[data-life-story]')).find(d=>d.dataset.lifeStory===storyId);if(card){for(let parent:HTMLElement|null=card;parent&&parent!==panel;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;card.scrollIntoView({block:'start'});}}},reset(){selected=undefined;channel='sms';key='';},back(){if(!selected)return false;selected=undefined;key='';draw();return true;},render(s:GameState,r:CharacterId){if(role!==r){role=r;pairDestination=undefined;taxiConfirm=undefined;pubDraft=[];pubDelay=60;draftPlace='pub';personalDraft={};loanConfirm=undefined;outingConfirm=undefined;venueConfirm=undefined;selected=undefined;channel='sms';key='';}state=s;const next=JSON.stringify([r,selected?[residentialOwnerStatus(s,selected).label,residentialTalkReady(s,r,selected),storyNearbyReady(s,r,selected),!!townGreeting(s,selected,r),townJoinTable(s,selected,r),townWalkReady(s,selected,r)]:null,currentPairRide(s),s.world.places,s.money,s.world.carDriver,s.world.miniDriver,s.world.carParkedAt,s.world.miniParkedAt,s.world.pubLastAlcoholAt,s.world.sequence[r],s.pubPlan,s.coffeehouse?.seats[r],s.coffeehouse?.guests,s.characters[r].pose,s.activeShifts[r],s.careers.residents[r].shift,Math.floor(gameMinutes(s.clock)/5),s.pubPlan?gameMinutes(s.clock)>=s.pubPlan.startAt:false,s.pubPlan?gameMinutes(s.clock)>=s.pubPlan.expiresAt:false,s.pub?.seats[r],s.pub?.guests,meetingGuests(s,r).map(g=>g.status),selected?guestIdea(s,r,selected):undefined,groupParty(s,r)?.key,outingGroupParty(s,r)?.key,outingGroupParty(s,r)?.ready,selected?contextTopics(s,r,selected).map(t=>t.key):[],selected?npcWorkStoryTopics(s,selected).map(t=>t.key):[],selected?guestConsoleChoices(s,selected):[],s.closeContacts,selected&&contactLoan(s,selected)?.status==='offered'?s.money:undefined,s.contactMailbox,ambientChatView(s,r),activeEncounterPrompt(s,r)?.id,s.contactInbox,selected?contactInbox(s).items[r].filter(e=>e.contact===selected&&e.invitation?.status==='offered').map(e=>[gameMinutes(s.clock)>=e.invitation!.expiresAt,invitationDenial(s,r,e.contact,e.invitation!.place,e.invitation!.planned,e.invitation!.townVisitStart)]):[],s.guestVisits,guestDrinkChoices(s),guestCoffeeChoices(s,r),guestMealChoices(s),selected?guestAlcoholChoices(s,selected):[],s.guestVisits?.items.map(v=>[guestHookahReady(s,r,v.contact),v.contact==='alinaMom'?guestKitchenRecipes(s,r):[],guestKitchenReady(s,v),guestLivingRoomReady(s,v),guestOvernightReady(s,v),guestDiceReady(s,v),guestDiceActive(v,gameMinutes(s.clock)),guestDiceRolling(v,gameMinutes(s.clock)),guestDrinking(v,gameMinutes(s.clock)),guestEating(v,gameMinutes(s.clock)),guestAwayFromSeat(v,gameMinutes(s.clock)),guestDogBathReady(s,v),guestDogFeedReady(s,v),guestDogCalling(s,v),guestDogAtMom(s,v),guestDogTreatReady(s,v),guestDogCareReady(s,v,'pet'),guestDogCareReady(s,v,'brush'),guestCatCallReady(s,v.contact,gameMinutes(s.clock)),guestCatPetReady(s,v.contact,gameMinutes(s.clock)),...(["verdell","simba"] as const).map(p=>[v.guestPlayed?.[p],s.pets[p].routine?.guestToy?.contact,guestToyChoices(s,v.contact,p,gameMinutes(s.clock)).map(t=>t.index)]),s.pets.simba.routine?.guestInterest?.contact]),s.world.places[r],outingCanExtend(s,r),s.guestVisits?.outing?.relaxSince!==undefined?Math.floor(gameMinutes(s.clock)-s.guestVisits.outing.relaxSince):null,selected?outingHostSeated(s,r,selected):false,outingHockeyReady(s,r),groupBowlingReady(s,r),currentBowlingOffer(s),bowlingPairDenial(s,r),s.guestVisits?.secondOuting?outingCanExtend(s,r,s.guestVisits.secondOuting.contact):null,s.guestVisits?.outing?.venueMatch?.groupGuest?Math.floor(gameMinutes(s.clock)):null,s.guestVisits?.outing?.place==='venue'?[s.money,...OUTING_VENUE_STATIONS.map(i=>outingMoveReady(s,r,i))]:undefined,['park-swing','park-bench','park-pond-seat','park-badminton'].map(i=>outingMoveReady(s,r,i)),s.guestVisits?.outing?.place==='cafe'?[s.money,s.guestVisits.outing.order?gameMinutes(s.clock)>=s.guestVisits.outing.order.readyAt:false,s.guestVisits.outing.order?gameMinutes(s.clock)>=s.guestVisits.outing.order.until:false, (Object.keys(CAFE_MENU) as CafeItem[]).map(i=>outingOrderReady(s,r,i))]:null,s.clock.minute<1200,s.clock.minute>=540&&s.clock.minute<1260]);if(key!==next||panel.parentElement!==root){key=next;draw();}}};
}
