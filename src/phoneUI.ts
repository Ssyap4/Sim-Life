import {cancelWellnessPurchase,chooseFitnessPurchase,confirmWellnessPurchase,wellnessDate,wellnessFold,wellnessButton,wellnessRemaining} from './wellnessPurchaseUI';
import {diagnostics} from './core/diagnostics';
import {createFamilyAlbumUI} from './familyAlbumUI';
import type {AlbumCommand} from './shared/familyAlbum';
import {createFamilyMessageUI} from './familyMessageUI';
import {createContactPhone} from './contactPhoneUI';
import type {ContactCommand} from './shared/contactPhone125';
import {activeContactInvitations,unreadContacts,type IncomingContactCommand} from './shared/contactInbox125';
import {readyLifeStoryNews} from './shared/lifeStoryBook138';
import {planPlace,SOCIAL_PLAN_NAMES} from './shared/socialPlans130';
import {contactProfile} from './shared/closeContacts125';
import {meetingGuests} from './shared/socialNotices130';
import type {GuestVisitCommand} from './shared/guestVisits125';
import {createWorkMessageUI} from './workMessageUI';
import {unreadWorkMessages,type WorkMessageCommand} from './shared/workMessages';
import {unreadMessages,type MessageCommand} from './shared/familyMessages';
import {renderFoodTastes,type TasteSubmit} from './foodTasteUI';
import {PhoneRefreshGate} from './phoneRefreshGate';
import {renderPersonalCollection} from './personalCollectionUI';
import {collectionFor} from './shared/personalCollections';
import {createWeekendsUI} from './weekendsUI';
import {createFamilyLifeUI} from './familyLifeUI';
import {occasionsAhead,OCCASIONS,type FamilyLifeCommand} from './shared/familyLife';
import type {WeekendCommand} from './shared/weekends';
import { electronicsModel } from './shared/electronics';
import { renderRelationship } from './socialUI';
import type { createThoughtUI, ThoughtPreferences } from './thoughtUI';
import { residentEmotion,PERSONALITIES,activeEmotions,EVENTS } from './shared/emotions';
import { AUTONOMY_LABELS, AUTONOMY_MODES, thoughtFor, type AutonomyMode } from './shared/autonomy';
import {SOCIAL_BY_ID,type SocialGroup} from './shared/socialLife';
import type { FamilyMomentId } from './shared/familyMoments';
import { createBillingUI, type BillingApp } from './billingUI';
import { createEducationUI, educationAppointments, type EducationView } from './educationUI';
import { createCareerUI } from './careerUI';
import { CAREERS, nextCareerShift, type CareerCommand } from './shared/careers';
import { MATERIAL_BY_ID } from './shared/educationCatalog';
import type { EducationCommand } from './shared/education';
import type { ServiceCommand } from './shared/services';
import type { BudgetCommand } from './shared/familyBudget';
import { formatRub } from './shared/economy';
import { JOBS } from './shared/jobs';
import { clockAt, clockLabel, gameDate, gameMinutes, NEED_INFO, VITAL_NEEDS, type GameClock } from './shared/life';
import { PLACES } from './shared/locations';
import { PETS, PET_IDS } from './shared/pets';
import { petWish } from './shared/petWishes';
import { names, type CharacterId, type GameState } from './shared/protocol';
import type { TimeStatus } from './shared/timeControl';
import { gameAudio } from './game/GameAudio';
import { hapticsEnabled, setHapticsEnabled, subtleHaptic } from './mobileHaptics';

import {vacuumItem,vacuumState,type VacuumCommand} from './shared/vacuum';
import {VACUUM_MODELS,type VacuumSku} from './shared/vacuumCatalog';
import {DUST_ROOMS,initialDust,cleanliness,dustStage,type DustRoomId} from './shared/homeDust';
import {CLEANING_PRICE,cleaningDenial,cleaningRoom,type CleaningCommand} from './shared/cleaning';
import {speakerItems,speakerDevice,type SpeakerCommand,type SpeakerAction} from './shared/speaker';
import {SPEAKER_MODELS,MUSIC_GENRES,trackInfo,type SpeakerSku,type MusicGenre} from './shared/speakerCatalog';
import {roomAt} from './shared/homeDust';
import {BARBER_SERVICES,barberSlots,type BarberAction,type BarberCommand} from './shared/barber';
import {humanHealth,petHealth,healthStatus,healthBookingSlots,PET_CONDITIONS,CONDITIONS,healthEventName,humanHealthNote,petHealthNote,type HealthEvent,type HealthCommand} from './shared/health';
import {FITNESS_PASSES,FITNESS_COACH_PASSES,activeFitnessCoach,fitnessCoachStatus,type FitnessCoachId,FITNESS_PROGRAMS,fitnessExercise,type FitnessProgramId,fitnessStats,fitnessForm,fitnessBonuses,fitnessProfile,fitnessAccess,fitnessPassDenial,fitnessBookingSlots,type FitnessCommand,type FitnessPass} from './shared/fitness';

import {CONSOLES,CONSOLE_GAMES,consoleOwned,consoleInstalled,consoleGames,consoleLibrary,type ConsoleSku,type ConsoleCommand} from './shared/consoleCatalog';
import {SPA_PASSES,SPA_ACTIVITIES,SPA_PROGRAMS,SPA_MASSAGE_PRICE,spaProgramSteps,spaPairSteps,type SpaProgram,type SpaCommand} from './shared/spa';
import {apps,createPhoneLauncher,type App,type PhoneHomeCard} from './phoneLauncher';
const billingApps = new Set<App>(['finance','subscriptions','utilities','internet','mobile']);

type View = {state:GameState;role:CharacterId;online:CharacterId[];time:TimeStatus;clock:GameClock};

export function createPhone(root: HTMLElement, delivery: HTMLElement, jobs: HTMLElement,
  read: () => View | null, openDelivery: (state: GameState) => void,
  openJobs: (state: GameState,role:CharacterId) => void, closeApps: () => void,
  sendService: (command: ServiceCommand) => boolean, sendBudget: (command: BudgetCommand) => boolean,
  sendEducation: (command: EducationCommand) => boolean,
  travelToCenter: () => boolean, sendCareer: (command: CareerCommand) => boolean, vote: (enabled: boolean) => boolean,
  social: {suggest:(group:SocialGroup,id?:string,item?:string)=>void; moment:(id:FamilyMomentId)=>void; offer:()=>void; pending:()=>boolean; current:()=>string|undefined},
  openFurnishing:()=>void, setAutonomy:(mode:AutonomyMode)=>boolean,
  thoughts:ReturnType<typeof createThoughtUI>,openFeed?:()=>boolean,cleanRoom?:(room:DustRoomId)=>boolean,vacuumControl?:(command:VacuumCommand|CleaningCommand)=>boolean,speakerControl?:(command:SpeakerCommand)=>boolean,fitnessControl?:(command:FitnessCommand)=>boolean,healthControl?:(command:HealthCommand)=>boolean,consoleControl?:(command:ConsoleCommand)=>boolean,barberControl?:(command:BarberCommand)=>boolean,spaControl?:(command:SpaCommand)=>boolean,weekendControl?:(command:WeekendCommand)=>boolean,weekendMap?:()=>void,weekendVenue?:()=>boolean,familyLifeControl?:(command:FamilyLifeCommand)=>boolean,foodFavorite?:TasteSubmit,messageControl?:(command:MessageCommand|WorkMessageCommand|ContactCommand|IncomingContactCommand|GuestVisitCommand)=>boolean,albumControl?:(command:AlbumCommand)=>boolean,photoCapture?:()=>void,openMedia?:()=>void,openRenovation?:()=>void,gameSettings?:()=>{resetAvailable:boolean;reset?:import('./shared/gameSettings').ResetVote},gameSettingsSend?:(command:import('./shared/gameSettings').GameSettingsCommand)=>boolean,wellnessTravel?:(destination:'car'|'home')=>boolean,guestSit?:(station:import('./shared/guestVisits125').GuestStation)=>boolean,townTable?:(station:string)=>boolean) {
  root.innerHTML = `<section class="phone-case" role="dialog" aria-modal="true" aria-label="Игровой телефон">
    <header class="phone-header">
      <button type="button" data-phone-back aria-label="Назад" hidden>‹</button>
      <div><strong data-phone-owner></strong><small data-phone-clock></small></div>
      <button type="button" data-phone-close aria-label="Закрыть телефон">×</button>
    </header>
    <button type="button" class="phone-social-pending" data-phone-social-pending hidden>💬 Приглашение от партнёра · открыть</button>
    <div class="phone-screen"><div class="phone-grid"></div><div class="phone-info" hidden></div></div>
  </section>`;
  const pendingOffer=root.querySelector<HTMLButtonElement>('[data-phone-social-pending]')!;
  function refreshOffer(){pendingOffer.hidden=!social.pending();}
  pendingOffer.addEventListener('click',()=>social.offer());
  const screen=root.querySelector<HTMLElement>('.phone-screen')!;
  const grid=root.querySelector<HTMLElement>('.phone-grid')!;
  const info=root.querySelector<HTMLElement>('.phone-info')!;
  const album=createFamilyAlbumUI(info,c=>albumControl?.(c)??false,()=>photoCapture?.());
  const chat=createFamilyMessageUI(info,c=>messageControl?.(c)??false);
  const contactPhone=createContactPhone(info,c=>{const ok=messageControl?.(c)??false;if(ok&&(c.type==='guest_beauty'||c.type==='guest_greet'||c.type==='town_chat'||c.type==='town_walk'))close();return ok;},station=>{if(guestSit?.(station))close();},station=>{if(townTable?.(station))close();});
  const workChat=createWorkMessageUI(info,c=>messageControl?.(c)??false,channel=>show(channel==='sms'?'workSms':'workMail'),section=>{show('career');if(section){career.open(section);refresh(true);}});
  const familyLifeUI=createFamilyLifeUI(info,c=>familyLifeControl?.(c)??false,(id,item)=>{if(id==='gift-picker'){social.suggest('romance',id);return;}const a=SOCIAL_BY_ID.get(id);if(a)social.suggest(a.group,id,item);});
  const weekends=createWeekendsUI(info,c=>weekendControl?.(c)??false,id=>{const a=SOCIAL_BY_ID.get(id);if(a)social.suggest(a.group,id);},id=>{if(id==='spa'){show('spa');return;}if(id==='bowling'||id==='hockey'||id==='billiards'){if(weekendVenue?.())close();return;}close();weekendMap?.();});
  const billing = createBillingUI(info, sendService, sendBudget);
  const education = createEducationUI(info, sendEducation, () => close(), travelToCenter);
  const career = createCareerUI(info, sendCareer, id => {
    const material = MATERIAL_BY_ID.get(id);
    if (material) show('education',material.channel,undefined,id);
  }, () => close(), vote);
  const back=root.querySelector<HTMLButtonElement>('[data-phone-back]')!;
  const closeButton=root.querySelector<HTMLButtonElement>('[data-phone-close]')!;
  const owner=root.querySelector<HTMLElement>('[data-phone-owner]')!;
  const clock=root.querySelector<HTMLElement>('[data-phone-clock]')!;
  screen.append(delivery,jobs);
  let app: App | null = null;
  const refreshGate=new PhoneRefreshGate();let refreshPending=false,refreshTimer=0;
  const clearRefresh=()=>{window.clearTimeout(refreshTimer);refreshTimer=0;refreshPending=false;refreshGate.reset();};
  const queueRefresh=()=>{window.clearTimeout(refreshTimer);refreshTimer=0;if(!refreshPending||root.hidden)return;const wait=refreshGate.wait(performance.now());if(Number.isFinite(wait))refreshTimer=window.setTimeout(()=>refresh(),Math.max(32,wait+1));};
  for(const area of [grid,info]){area.addEventListener('pointerdown',e=>{refreshGate.down(e.pointerId);},{capture:true});area.addEventListener('scroll',()=>{refreshGate.scroll(performance.now());queueRefresh();},{passive:true,capture:true});}
  const release=(e:PointerEvent)=>{refreshGate.up(e.pointerId);queueRefresh();};
  window.addEventListener('pointerup',release,true);window.addEventListener('pointercancel',release,true);
  window.addEventListener('blur',()=>{refreshGate.reset();queueRefresh();});
  document.addEventListener('visibilitychange',()=>{refreshGate.reset();queueRefresh();});
  let profileRole:CharacterId='vlad',profileKey='',profileCollection:boolean|'taste'=false;
  let healthTab:'me'|'verdell'|'simba'='me';let wellnessTab:'visit'|'passes'|'training'='visit';let spaTab:'visit'|'programs'|'procedures'='visit';let spaKey='',speakerKey='',fitnessKey='',healthKey='',consoleKey='',barberKey='';
  let audioUnsubscribe:(()=>void)|undefined;
  let gameSettingsKey='',confirmReset=false,confirmCheats=false,confirmCleaning=false,cleaningPending=false;
  const alarmTimes=new Map<number,string>();
  const expandedSpeakers=new Map<number,boolean>();
  let calendarDate: HTMLElement | null = null;

  function block(title: string, description: string) {
    const card=document.createElement('article');
    const label=document.createElement('strong');
    label.textContent=title;
    const text=document.createElement('p');
    text.textContent=description;
    card.append(label,text);
    return card;
  }

  function refresh(force=false) {
    if(!force&&refreshGate.wait(performance.now())>0){refreshPending=true;queueRefresh();return;}
    window.clearTimeout(refreshTimer);refreshTimer=0;refreshPending=false;
    const view=read();
    if(root.hidden||!view) return;
    refreshOffer();
    const {state,role,online,time}=view;
    root.dataset.owner=role;
    owner.textContent=names[role]+(app?' · '+apps[app][1]:launcher.title()?' · '+launcher.title():'');
    const chatCount=unreadMessages(state,role).length,contactNews=readyLifeStoryNews(state,role),invites=activeContactInvitations(state,role),contactUnread=unreadContacts(state,role);
    const smsCount=unreadWorkMessages(state,role,'sms').length,mailCount=unreadWorkMessages(state,role,'mail').length;
    launcher.setUnread(chatCount);launcher.setWorkUnread(smsCount,mailCount);
    launcher.setContactUnread(new Set([...contactUnread,...invites].map(e=>e.id)).size+contactNews.length);
    const at=gameMinutes(state.clock),cards:PhoneHomeCard[]=[];
    if(invites.length)cards.push({app:'contacts',title:'Приглашения · '+invites.length,detail:invites.map(e=>contactProfile(e.contact).name).join(', ')+' · ответить'});
    const plan=state.pubPlan;
    if(plan&&at<plan.expiresAt)cards.push({app:'contacts',title:at>=plan.startAt?'Пора на встречу':'Встреча в '+clockLabel(clockAt(plan.startAt)),detail:SOCIAL_PLAN_NAMES[planPlace(plan)]+' · '+plan.contacts.map(id=>contactProfile(id).name).join(', ')});
    else{const guests=meetingGuests(state,role).filter(g=>g.status!=='leaving');if(guests.length)cards.push({app:'contacts',title:'Текущая встреча',detail:guests.map(g=>contactProfile(g.contact).name).join(', ')+' · '+SOCIAL_PLAN_NAMES[guests[0].place]});}
    if(chatCount)cards.push({app:'messages',title:'Сообщения от партнёра · '+chatCount,detail:'Открыть переписку'});
    if(contactUnread.some(e=>!invites.some(i=>i.id===e.id))||contactNews.length)cards.push({app:'contacts',title:'Новости и сообщения друзей',detail:'Открыть контакты'});
    if(smsCount||mailCount)cards.push({app:smsCount?'workSms':'workMail',title:'Рабочие сообщения · '+(smsCount+mailCount),detail:smsCount+' СМС · '+mailCount+' писем'});
    const work=state.careers.residents[role],careerId=work.contract?.career;
    if(work.shift)cards.push({app:'career',title:'Рабочая смена',detail:'До '+clockLabel(clockAt(work.shift.endsAt))});
    else if(careerId){const next=nextCareerShift(careerId,at,work.lastDay);if(next&&next.start-at<=1440)cards.push({app:'career',title:'Ближайшая смена',detail:CAREERS[careerId].employer+' · '+clockLabel(clockAt(next.start))});}
    if(state.activeShifts[role])cards.push({app:'jobs',title:'Подработка',detail:'До '+clockLabel(clockAt(state.activeShifts[role]!.endsAt))});
    const appointment=educationAppointments(state,role)[0];if(appointment&&appointment.at-at<=1440)cards.push({app:'education',title:'Ближайшее занятие',detail:appointment.title+' · '+clockLabel(clockAt(appointment.at))});
    const occasion=occasionsAhead(state,1).find(o=>!o.celebrated);if(occasion)cards.push({app:'holidays',title:occasion.inDays===0?'Сегодня праздник':'Скоро праздник',detail:OCCASIONS[occasion.id].title});
    launcher.setHomeCards(cards.slice(0,4));
    if(app==='media')return;
    if(app==='rewards'){const scroll=info.scrollTop;thoughts.renderRewards(info,state,role,role);info.scrollTop=scroll;refreshClock(view.clock);return;}
    if(app==='gameSettings'){
      const settings=gameSettings?.()??{resetAvailable:false};
      const key=JSON.stringify([role,online,state.needsFrozen,settings,confirmReset,confirmCheats,diagnostics.enabled]);
      if(gameSettingsKey!==key){
        gameSettingsKey=key;const scroll=info.scrollTop;
        const control=(text:string,fn:()=>void,disabled=false)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.onclick=fn;return b;};
        const reset=block('Начать заново','Общий мир, карьеры, покупки, история и деньги будут сброшены. Стартовый баланс — 10 000 ₽. Предыдущее сохранение останется в резервной копии на сервере.');
        reset.className='game-settings-card';
        const vote=settings.reset;
        if(vote){
          const status=document.createElement('p');status.textContent=vote.solo?'Второй игрок офлайн. Подтверди полный сброс общей семьи (до 30 секунд).':vote.from===role?'Ожидаем согласие второго игрока (до 30 секунд).':'Партнёр предлагает полностью начать заново. Подтверди только если вы оба согласны.';reset.append(status);
          if(vote.solo?vote.from===role:vote.from!==role)reset.append(control('Да, начать новую игру',()=>gameSettingsSend?.({type:'game_reset_reply',id:vote.id,accept:true})));
          reset.append(control('Отмена',()=>gameSettingsSend?.({type:'game_reset_reply',id:vote.id,accept:false})));
        }else if(confirmReset){
          reset.append(control('Запросить сброс всей игры',()=>{if(gameSettingsSend?.({type:'game_reset_request'})){confirmReset=false;refresh(true);}},!settings.resetAvailable));
          reset.append(control('Не сбрасывать',()=>{confirmReset=false;refresh(true);}));
        }else reset.append(control('Начать заново',()=>{confirmReset=true;refresh(true);},!settings.resetAvailable));
        if(online.length===1){const p=document.createElement('p');p.textContent='Можно сбросить всю семью самостоятельно. Если партнёр подключится, потребуется новый запрос и согласие обоих.';reset.append(p);}
        const cheats=block('Читы','Для тестирования. Действуют на общее сохранение и не требуют изменения APK.');cheats.className='game-settings-card';
        cheats.append(control('Добавить 100 000 ₽',()=>{if(confirmCheats){if(gameSettingsSend?.({type:'game_cheat_money'})){confirmCheats=false;refresh(true);}}else{confirmCheats=true;refresh(true);}},!gameSettingsSend));
        if(confirmCheats){const p=document.createElement('p');p.textContent='Нажми ещё раз, чтобы подтвердить начисление.';cheats.append(p,control('Отмена',()=>{confirmCheats=false;refresh(true);}));}
        const freeze=control(state.needsFrozen?'Включить потребности':'Отключить потребности',()=>gameSettingsSend?.({type:'game_cheat_needs',enabled:!state.needsFrozen}),!gameSettingsSend);
        freeze.setAttribute('aria-pressed',String(!!state.needsFrozen));cheats.append(freeze);
        const status=document.createElement('p');status.textContent=state.needsFrozen?'Потребности обоих персонажей и питомцев заморожены на 100%.':'Потребности работают в обычном режиме.';cheats.append(status);
        const diagnostic=block('Диагностика устройства','По желанию: до 30 минут записывает FPS, зависания, этапы движка, категории игровых действий и ошибок на наш сервер. Без сообщений, кодов доступа и снимков экрана. Только для этого устройства.');
        diagnostic.className='game-settings-card';
        diagnostic.append(control(diagnostics.enabled?'Остановить диагностику':'Включить диагностику',()=>{
          const next=!diagnostics.enabled;
          diagnostics.setEnabled(next);

          refresh(true);
        }));
        info.replaceChildren(reset,cheats,diagnostic);info.scrollTop=scroll;
      }
      refreshClock(view.clock);return;
    }
    if(app==='contacts')contactPhone.render(state,role);
    if(app==='messages')chat.render(state,role,online);if(app==='workSms'||app==='workMail')workChat.render(state,role,app==='workSms'?'sms':'mail');
    if(app==='album')album.render(state,role);
    if(app==='weekends')weekends.render(state,role,online);
    if(app==='holidays'||app==='hobbies'||app==='events')familyLifeUI.render(state,role,app);
    if (app && billingApps.has(app)) billing.renderPage(state, app as BillingApp);
    if (app === 'education') education.render(state, role);
    if (app === 'career') {
        try{career.render(state,role,time);}
        catch(error){console.error('Career page render failed',error);career.open();const card=block('Не удалось открыть карьеру','Прогресс сохранён. Можно повторить попытку или закрыть телефон.');const retry=document.createElement('button');retry.type='button';retry.textContent='Повторить';retry.onclick=()=>refresh(true);card.append(retry);info.replaceChildren(card);}
      }
    if(app==='consoles'){
      const key=JSON.stringify([role,state.money,state.consoleLibrary,state.furnishing.placed,state.furnishing.stored,state.world.places[role]]);
      if(key!==consoleKey){consoleKey=key;const scroll=info.scrollTop;const cards=[];
        for(const sku of Object.keys(CONSOLES) as ConsoleSku[]){
          const installed=consoleInstalled(state,sku),card=block(CONSOLES[sku].name,installed?'Установлена':consoleOwned(state,sku)?'На складе · размести дома':'Купить в «Импульсе»');
          for(const id of consoleGames(sku)){const game=CONSOLE_GAMES[id],owned=consoleLibrary(state).includes(id),b=document.createElement('button');b.type='button';b.textContent=game.name+' · '+(owned?'В библиотеке':formatRub(game.price));b.disabled=owned||!installed||state.money<game.price||state.world.places[role]!=='home';b.onclick=()=>consoleControl?.({type:'console_game_buy',game:id});card.append(b);}
          cards.push(card);
        }info.replaceChildren(...cards);info.scrollTop=scroll;
      }
    }
    if(app==='spa'){
      const visit=state.world.places[role]==='spa'?state.world.spa?.[role]:undefined,partner=role==='vlad'?'alina':'vlad';
      const key=JSON.stringify([role,visit,state.world.spa,state.money,state.world.places,state.world.carDriver,online,spaTab,...(['vlad','alina'] as const).map(r=>{const c=state.characters[r];return [c.energy>=35,c.hunger>=30,c.energy>=20,c.hunger>=20];})]);
      if(key!==spaKey){spaKey=key;const scroll=info.scrollTop;
        const card=block('SPA «Лагуна»',visit?'Вход оплачен · '+SPA_PASSES[visit.pass].name:'Бассейн, джакузи, сауна, хамам и зона отдыха.');
        if(!visit){
          const budget=block('Семейный бюджет',formatRub(state.money));
          const solo=block('Один гость · '+formatRub(SPA_PASSES.single.price),'Один визит. Массаж отдельно: '+formatRub(SPA_MASSAGE_PRICE)+'. Для поездки выбери SPA у своей машины.');
          if(wellnessTravel&&state.world.places[role]==='home')solo.append(wellnessButton('К машине',()=>{if(wellnessTravel('car'))close();}));
          const why=online.length!==2?'Второй игрок не в сети.':state.world.places[role]!=='home'||state.world.places[partner]!=='home'?'Оба персонажа должны быть дома.':state.world.carDriver?'Семейная машина занята.':'';
          const offers=['pair','package'].map(p=>{const pass=p as 'pair'|'package',offer=SPA_PASSES[pass];const item=block((pass==='pair'?'Вдвоём':'Вдвоём с массажем')+' · '+formatRub(offer.price),pass==='package'?'Вход и по одному массажу каждому.':'Вход для обоих, массаж отдельно по '+formatRub(SPA_MASSAGE_PRICE)+' с человека.');
          item.append(wellnessButton('Выбрать тариф',()=>confirmWellnessPurchase(()=>read()?.state,s=>s.world.places[role]!=='home'||s.world.places[partner]!=='home'||s.world.carDriver||read()?.online.length!==2?undefined:{title:offer.name,price:offer.price,description:'Цена за двоих. Списание только после согласия обоих игроков.'},()=>spaControl?.({type:'spa_trip',pass})??false),!!why||state.money<offer.price));
          if(!why&&state.money<offer.price)item.append(block('Недоступно','Недостаточно денег.'));return item;});
          info.replaceChildren(card,budget,solo,...(why?[block('Парная поездка недоступна',why)]:[]),...offers,block('Как подтвердить поездку','Оба выбирают одинаковый тариф. Пока партнёр не согласился, деньги не списываются.'));
        }else{
          const nav=document.createElement('nav');nav.className='wellness-tabs';for(const [id,title] of [['visit','Мой визит'],['programs','Программы'],['procedures','Процедуры']] as const){const b=wellnessButton(title,()=>{spaTab=id;spaKey='';refresh(true);info.scrollTop=0;});b.setAttribute('aria-pressed',String(spaTab===id));nav.append(b);}
          const included=block('Что включено','Бассейн, джакузи, сауна, хамам, солевая комната, отдых, душ, чай и фрукты. '+(visit.pass==='package'?'Массаж включён.':'Массаж отдельно: '+formatRub(SPA_MASSAGE_PRICE)+'.'));
          const programs=block('Автоматический отдых','Выбери программу — персонаж сам пройдёт доступные включённые процедуры. Дополнительных списаний нет.');
          for(const [id,p] of Object.entries(SPA_PROGRAMS)){const steps=spaProgramSteps(state,role,id as SpaProgram),pairSteps=spaPairSteps(state,id as SpaProgram);const section=block(p.name,steps.length?steps.map(x=>SPA_ACTIVITIES[x.action].name).join(' → '):'Доступных этапов нет: проверь самочувствие и уже выполненные процедуры.');
            const pairReady=online.length===2&&!!pairSteps.length;
            const controls=document.createElement('div');controls.className='wellness-pair';controls.append(wellnessButton('Самостоятельно',()=>spaControl?.({type:'spa_program',program:id as SpaProgram}),!steps.length),wellnessButton('Вдвоём',()=>spaControl?.({type:'spa_program',program:id as SpaProgram,together:true}),!pairReady));section.append(controls);if(!pairReady)section.append(block('Совместная программа','Оба должны быть онлайн, в SPA и иметь общие доступные этапы.'));programs.append(section);}
          const returnHome=wellnessButton('Вернуться домой',()=>{if(wellnessTravel?.('home'))close();});
          const cancel=wellnessButton('Остановить программу / приглашение',()=>spaControl?.({type:'spa_program_cancel'}));
          const procedures=block('Процедуры за этот визит','Для ручного выбора подойди к нужной зоне. Повторно завершённая процедура не начисляет бонусы.');
          for(const [id,a] of Object.entries(SPA_ACTIVITIES)){if(id==='spaLocker')continue;const line=document.createElement('p');line.textContent=a.name+' · '+(visit.used.includes(id as keyof typeof SPA_ACTIVITIES)?'выполнено':id==='spaMassage'&&visit.pass!=='package'?(visit.progress?.spaMassage?'уже оплачено, можно продолжить':formatRub(SPA_MASSAGE_PRICE)+' отдельно'):'включено');procedures.append(line);}
          info.replaceChildren(nav,card,...(spaTab==='visit'?[included,block('Прогресс',visit.used.length+' процедур завершено · '+(visit.changed===false?'нужно переодеться':'можно отдыхать')),cancel,...(wellnessTravel?[returnHome]:[])]:spaTab==='programs'?[programs,cancel]:[procedures]));
        }
        info.scrollTop=scroll;
      }
    }
    if(app==='barber'){const now=gameMinutes(state.clock),key=JSON.stringify([role,state.barberBooking,Math.floor(now/60)]);if(key!==barberKey){barberKey=key;const card=block('💈 BRO',role==='vlad'?'Запись бесплатная. Оплата после процедуры. Доехать можно на семейной машине.':'Услуги предназначены для Влада.');if(role==='vlad'){const service=document.createElement('select');service.setAttribute('aria-label','Услуга BRO');for(const [id,d] of Object.entries(BARBER_SERVICES)){const o=document.createElement('option');o.value=id;o.textContent=d.name+' · '+formatRub(d.price);service.append(o);}const slot=document.createElement('select');slot.setAttribute('aria-label','Время записи');const format=(at:number)=>{const c=clockAt(at);return 'День '+c.day+' · '+String(Math.floor(c.minute/60)).padStart(2,'0')+':00';};for(const at of barberSlots(now)){const o=document.createElement('option');o.value=String(at);o.textContent=format(at);slot.append(o);}const book=document.createElement('button');book.textContent='Записаться';book.onclick=()=>barberControl?.({type:'barber_book',at:Number(slot.value),service:service.value as BarberAction});card.append(service,slot,book);if(state.barberBooking){const b=state.barberBooking;card.append(block('Твоя запись',BARBER_SERVICES[b.service].name+' · '+format(b.at)));const cancel=document.createElement('button');cancel.textContent='Отменить';cancel.onclick=()=>barberControl?.({type:'barber_cancel'});card.append(cancel);}}info.replaceChildren(card);}}
    if(app==='health'){
      const h=humanHealth(state,role),now=gameMinutes(state.clock);
      const key=JSON.stringify([healthTab,role,h.booking,h.checkupAt,h.history,h.illness?.tested,h.illness?.treated,h.illness?.followup,h.illness?.id,h.illness?.diagnosed,h.illness?.medicine,h.illness?.medicated,Math.ceil((h.illness?.remaining??0)/60),Math.floor(now/60),state.world.places[role],state.world.vetVisit,h.careAt,state.world.carDriver,online,state.pantry.tea,Math.round(state.characters[role].x),Math.round(state.characters[role].z),humanHealth(state,role==='vlad'?'alina':'vlad').illness?.id,...PET_IDS.map(p=>{const q=petHealth(state,p),i=q.illness;return [q.booking,q.checkupAt,q.vaccinationAt,q.history,i?.treated,i?.id,i?.diagnosed,i?.medicine,i?.medicated,Math.ceil((i?.remaining??0)/60)];})]);
      if(key!==healthKey){
        healthKey=key;const scroll=info.scrollTop;const opened=new Set(Array.from(info.querySelectorAll<HTMLDetailsElement>('details[data-health-history][open]')).map(d=>d.dataset.healthHistory));const selected=new Map(Array.from(info.querySelectorAll<HTMLSelectElement>('select[aria-label]')).map(s=>[s.getAttribute('aria-label'),s.value]));
        const card=block('Моё здоровье',healthStatus(state,role)+(h.illness?' · восстановление около '+Math.ceil(h.illness.remaining/60)+' игр. ч.':''));
        const b=(label:string,fn:()=>void)=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=fn;return button;};
        if(h.illness?.medicine&&!h.illness.medicated)card.append(b('Принять назначенное лекарство',()=>{healthControl?.({type:'health_medicine'});}));
        if(state.world.places[role]==='home'&&!state.world.carDriver&&online.length===2)card.append(b('Поехать вдвоём',()=>{healthControl?.({type:'clinic_trip'});}));
        const format=wellnessDate;
        const history=(events:HealthEvent[]|undefined,id:string)=>{
          const d=document.createElement('details');d.className='wellness-section';d.dataset.healthHistory=id;d.open=opened.has(id);
          const summary=document.createElement('summary');summary.textContent='История посещений и лечения · '+(events?.length??0);d.append(summary);
          if(!events?.length){const p=document.createElement('p');p.textContent='Пока нет записей. Новые посещения сохраняются автоматически.';d.append(p);}
          for(const e of events??[]){const diagnosis=e.condition?(CONDITIONS[e.condition as keyof typeof CONDITIONS]?.name??PET_CONDITIONS[e.condition as keyof typeof PET_CONDITIONS]?.name):undefined;d.append(block(healthEventName(e),format(e.at)+(diagnosis?' · '+diagnosis:'')+(e.price?' · '+formatRub(e.price):'')));}
          return d;
        };
        card.append(block('Самочувствие',humanHealthNote(state,role)));
        if(h.checkupAt!==undefined)card.append(block('Последний профилактический осмотр',format(h.checkupAt)));
        card.append(history(h.history,'me'));
        const booking=block('Приём терапевта',h.booking!==undefined&&h.booking>=now?'Записан: '+format(h.booking):'Запись бесплатная. При болезни — терапевт, при хорошем самочувствии — профилактический осмотр. Можно без записи.');
        const select=document.createElement('select');select.setAttribute('aria-label','Время приёма');
        for(const at of healthBookingSlots(now)){const opt=document.createElement('option');opt.value=String(at);opt.textContent=format(at);select.append(opt);}
        booking.append(select,b('Записаться',()=>{healthControl?.({type:'health_book',at:Number(select.value)});}));
        if(h.booking!==undefined)booking.append(b('Отменить запись',()=>{healthControl?.({type:'health_cancel'});}));
        const pets=document.createElement('div');pets.className='health110-pets';
        for(const p of PET_IDS){
          if(healthTab!==p)continue;
          const ph=petHealth(state,p),x=ph.illness,pc=block(PETS[p].name,x?(x.diagnosed?PET_CONDITIONS[x.id].name:'Недомогание')+' · '+Math.ceil(x.remaining/60)+' игр. ч.':'Здоров');
          pc.append(block('Самочувствие',petHealthNote(state,p)));
          if(ph.checkupAt!==undefined)pc.append(block('Последний профилактический осмотр',format(ph.checkupAt)));
          if(ph.vaccinationAt!==undefined)pc.append(block('Ветпаспорт · вакцинация',format(ph.vaccinationAt)+' · игровая запись'));
          pc.append(history(ph.history,p));
          const slot=document.createElement('select');slot.setAttribute('aria-label','Время ветеринара · '+PETS[p].name);
          for(const at of healthBookingSlots(now)){const opt=document.createElement('option');opt.value=String(at);opt.textContent=format(at);slot.append(opt);}
          pc.append(slot,b('Записать к ветеринару',()=>{healthControl?.({type:'vet_book',pet:p,at:Number(slot.value)});}));
          if(ph.booking!==undefined){pc.append(block('Запись',format(ph.booking)),b('Отменить запись',()=>{healthControl?.({type:'vet_cancel',pet:p});}));}
          if(x?.medicine&&!x.medicated)pc.append(b('Дать назначенное лекарство',()=>{healthControl?.({type:'vet_medicine',pet:p});}));
          pets.append(pc);
        }
        const partner=role==='vlad'?'alina':'vlad',care=block('Забота друг о друге',healthStatus(state,partner));
        if(humanHealth(state,partner).illness&&online.includes(partner)){
          care.append(b('Принести чай (1 порция)',()=>{healthControl?.({type:'health_care',care:'tea'});}),b('Поддержать',()=>{healthControl?.({type:'health_care',care:'support'});}));
        }
        const nav=document.createElement('nav');nav.className='wellness-tabs';for(const [id,title] of [['me','Я'],['verdell','Верделл'],['simba','Симба']] as const){const tab=b(title,()=>{healthTab=id;healthKey='';refresh(true);info.scrollTop=0;});tab.setAttribute('aria-pressed',String(healthTab===id));nav.append(tab);}
        info.replaceChildren(nav,...(healthTab==='me'?[card,booking,care]:[pets]));
        for(const s of info.querySelectorAll<HTMLSelectElement>('select[aria-label]')){const old=selected.get(s.getAttribute('aria-label'));if(old&&Array.from(s.options).some(o=>o.value===old))s.value=old;}
        info.scrollTop=scroll;
      }
    }
    if(app==='fitness'){
      const p=fitnessProfile(state,role),now=gameMinutes(state.clock),key=JSON.stringify([role,p,state.money,Math.floor(now/60),state.world.places[role],state.world.carDriver,online,fitnessProfile(state,role==='vlad'?'alina':'vlad').until,fitnessProfile(state,role==='vlad'?'alina':'vlad').ticket,fitnessCoachStatus(state,role),wellnessTab]);
      if(key!==fitnessKey){
        fitnessKey=key;const scroll=info.scrollTop;
        const formatTime=wellnessDate;
        const card=block('PULSE Fitness',p.until>now?'Вход оплачен · '+wellnessRemaining(p.until,now)+' · до '+formatTime(p.until):p.visit?'Разовое посещение активно':p.ticket?'Разовый билет куплен':'Нет оплаченного входа');
        card.append(block('Семейный бюджет',formatRub(state.money)));
        const offers=wellnessFold('Обычные абонементы','Для самостоятельных тренировок. Тренер не нужен. При действующем входе повторная покупка недоступна.');
        for(const pass of Object.keys(FITNESS_PASSES) as FitnessPass[]){const product=FITNESS_PASSES[pass],b=document.createElement('button');b.type='button';b.textContent=product.name+' · '+product.price.toLocaleString('ru-RU')+' ₽';const reason=fitnessPassDenial(state,role,pass);b.disabled=state.money<product.price||!!reason;b.onclick=()=>chooseFitnessPurchase(()=>read()?.state,role,'pass',pass,c=>fitnessControl?.(c)??false);offers.append(b);if(reason)b.title=reason;}
        const travel=block('Посещение клуба',state.world.places[role]==='fitness'?'Ты уже в клубе.': 'Один: выбери PULSE у своей машины. Поездка вдвоём не покупает абонементы.');
        if(wellnessTravel&&state.world.places[role]==='home')travel.append(wellnessButton('К машине',()=>{if(wellnessTravel('car'))close();}));
        if(wellnessTravel&&state.world.places[role]==='fitness')travel.append(wellnessButton('Вернуться домой',()=>{if(wellnessTravel('home'))close();}));
        if(state.world.places[role]==='home'&&!state.world.carDriver){const b=document.createElement('button');b.type='button';b.textContent='Поехать вдвоём';b.disabled=online.length!==2||Object.values(state.world.places).some(p=>p!=='home');b.onclick=()=>fitnessControl?.({type:'fitness_trip'});travel.append(b);if(b.disabled)travel.append(block('Совместная поездка','Оба игрока должны быть дома, онлайн и свободны.'));}
        const coach=activeFitnessCoach(state,role),coaching=block('Персональный тренер · 10 дней',coach?FITNESS_COACH_PASSES[coach.focus].name+' · до '+formatTime(coach.until)+' · '+fitnessCoachStatus(state,role):'Абонемент включает вход, разминку, до трёх упражнений, перерыв, растяжку, сауну и душ. Нагрузка зависит от самочувствия.');
        if(!coach)for(const [id,offer] of Object.entries(FITNESS_COACH_PASSES)){const b=document.createElement('button');b.type='button';b.textContent=offer.name.split(' · ')[1]+' · '+offer.price.toLocaleString('ru-RU')+' ₽';b.disabled=!!coach||state.money<offer.price;b.onclick=()=>chooseFitnessPurchase(()=>read()?.state,role,'coach',id as FitnessCoachId,c=>fitnessControl?.(c)??false);const hint=document.createElement('small');hint.textContent=offer.description;coaching.append(b,hint);}
        const booking=block('Запись',p.booking!==undefined&&p.booking>=now?'Записан: '+formatTime(p.booking):'Выбери удобное время.');
        booking.append(block('Бесплатная запись','Не покупает абонемент и не запускает поездку. Приходить можно и без записи.'));
        const oldSlot=info.querySelector<HTMLSelectElement>('select[aria-label="Время посещения"]')?.value;
        const select=document.createElement('select');select.setAttribute('aria-label','Время посещения');
        for(const at of fitnessBookingSlots(now)){const option=document.createElement('option');option.value=String(at);option.textContent=formatTime(at);select.append(option);}
        if(oldSlot&&Array.from(select.options).some(o=>o.value===oldSlot))select.value=oldSlot;
        const book=document.createElement('button');book.type='button';book.textContent='Записаться бесплатно';book.onclick=()=>fitnessControl?.({type:'fitness_book',at:Number(select.value)});
        booking.append(select,book);if(p.booking!==undefined){const b=document.createElement('button');b.type='button';b.textContent='Отменить запись';b.onclick=()=>fitnessControl?.({type:'fitness_cancel'});booking.append(b);}
        const stats=fitnessStats(state,role),bonus=fitnessBonuses(state,role);
        const form=block('Физическая форма · '+Math.round(fitnessForm(state,role))+'%', 'Сила '+Math.round(stats.strength)+'% · Выносливость '+Math.round(stats.endurance)+'% · Гибкость '+Math.round(stats.flexibility)+'% · Восстановление '+Math.round(stats.recovery)+'%');
        form.append(block('Мышечная усталость · '+Math.round(p.fatigue)+'%','Завершено упражнений: '+(p.workouts??0)+' · Расход энергии −'+Math.round((1-bonus.energyDrain)*100)+'%'));
        const programs=block('Готовые тренировки','Выбери программу в клубе — персонаж сам сменит тренажёры.');
        for(const id of Object.keys(FITNESS_PROGRAMS) as FitnessProgramId[]){const program=FITNESS_PROGRAMS[id],b=document.createElement('button');b.type='button';b.textContent=program.name+' · '+program.stations.length+' упр.';b.disabled=!!coach||state.world.places[role]!=='fitness'||!fitnessAccess(state,role);b.onclick=()=>{if(fitnessControl?.({type:'fitness_program',program:id}))close();};programs.append(b);}
        const history=block('Последние упражнения',p.history?.length?'':'Тренировок пока нет.');
        for(const h of p.history??[]){const line=document.createElement('p');line.textContent='День '+h.day+' · '+(fitnessExercise(h.facility)?.name??'Тренировка');history.append(line);}
        const report=p.coachReport,summary=block('Последняя персональная тренировка',report?'День '+report.day+' · '+FITNESS_COACH_PASSES[report.focus].name+' · '+(report.complete?'Завершена':'Не завершена'):'Отчёт появится после начала персональной программы.');
        if(report){for(const line of ['Упражнения: '+report.exercises.length+'/'+report.planned,'Фитнес: +'+Math.round(report.xp*100)/100+' XP · форма +'+report.formGain.toFixed(1)+' п.п.','Усталость: '+Math.round(report.fatigueBefore)+' → '+Math.round(report.fatigueAfter)+'%','Сауна: '+(report.sauna?'посещена':'не посещена')+' · душ: '+(report.complete?'принят':'ещё нет'),...report.exercises.map(id=>fitnessExercise(id)?.name??id)]){const p=document.createElement('p');p.textContent=line;summary.append(p);}}
        const nav=document.createElement('nav');nav.className='wellness-tabs';for(const [id,title] of [['visit','Посещение'],['passes','Абонементы'],['training','Тренировки']] as const){const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',String(wellnessTab===id));b.onclick=()=>{wellnessTab=id;fitnessKey='';refresh(true);info.scrollTop=0;};nav.append(b);}
        if(coach)programs.replaceChildren(block('Персональная программа','Тренер сам запустит тренировку при посещении. Готовые самостоятельные программы не нужны.'));
        if(!coach&&!fitnessAccess(state,role)&&!p.ticket)offers.open=true;
        info.replaceChildren(nav,card,...(wellnessTab==='visit'?[...(coach?[coaching]:[]),travel,booking]:wellnessTab==='passes'?[...(coach?[coaching,offers]:[coaching,offers])]:[...(coach?[coaching,summary]:[programs]),form,history]));info.scrollTop=scroll;
      }
    }
    if(app==='speakers'){
      const items=speakerItems(state),key=JSON.stringify([items,state.speakers,state.world.places[role]]);
      if(key!==speakerKey){
        speakerKey=key;const scroll=info.scrollTop;
        const intro=block('Умные колонки',items.length?'Звук колонок временно отключён. Команды и игровые функции доступны.':'Купи колонку в «Импульсе» и размести её из склада мебели.');
        const cards=items.map(item=>{
          const m=SPEAKER_MODELS[item.sku as SpeakerSku],d=speakerDevice(state,item.id),where=roomAt(item)?.label??'Дом';
          const card=block(m.name+' · '+where,m.assistant+' · '+(d.track?trackInfo(d.track).title+' (без звука)':'Музыка выключена'));card.dataset.speakerId=String(item.id);card.classList.add('speaker-card');
          const disabled=state.world.places[role]!=='home';
          const send=(action:SpeakerAction,extra:Partial<SpeakerCommand>={})=>speakerControl?.({type:'speaker_control',id:item.id,action,...extra});
          const button=(title:string,action:SpeakerAction,extra:Partial<SpeakerCommand>={})=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.disabled=disabled;b.onclick=()=>send(action,extra);return b;};
          const genres=document.createElement('select');genres.setAttribute('aria-label','Жанр музыки');genres.disabled=disabled;
          for(const [id,label] of Object.entries(MUSIC_GENRES)){const o=document.createElement('option');o.value=id;o.textContent=label;genres.append(o);}
          if(d.track)genres.value=trackInfo(d.track).genre;
          const play=button('Включить музыку','play');play.onclick=()=>send('play',{genre:genres.value as MusicGenre});
          card.append(genres,play,button('Случайный трек','random'),button('Следующий','next'),button('Стоп','stop'));
          const vol=document.createElement('input'),volLabel=document.createElement('label');vol.type='range';vol.min='0';vol.max='100';vol.step='5';vol.value=String(d.volume);vol.disabled=disabled;vol.setAttribute('aria-label','Громкость колонки');
          volLabel.textContent='Громкость '+d.volume+'%';vol.oninput=()=>{volLabel.textContent='Громкость '+vol.value+'%';};vol.onchange=()=>send('volume',{volume:Number(vol.value)});card.append(volLabel,vol);
          const commands=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Команды: '+m.assistant;commands.append(summary);commands.open=expandedSpeakers.get(item.id)??false;commands.ontoggle=()=>expandedSpeakers.set(item.id,commands.open);
          for(const [action,title] of [['weather','Какая погода?'],['time','Который час?'],['joke','Расскажи анекдот'],['morning','Доброе утро'],['night','Спокойной ночи'],['vacuum','Запусти пылесос']] as const)commands.append(button(title,action));
          const alarm=document.createElement('input');alarm.type='time';alarm.value=alarmTimes.get(item.id)??'08:00';alarm.disabled=disabled;alarm.setAttribute('aria-label','Время будильника');alarm.onchange=()=>alarmTimes.set(item.id,alarm.value);
          const set=button('Поставить будильник','alarm');set.onclick=()=>{const [h,min]=alarm.value.split(':').map(Number);send('alarm',{minute:h*60+min});};commands.append(alarm,set);
          if(d.alarmAt!==undefined){const line=document.createElement('p');line.textContent='Будильник: '+clockLabel(clockAt(d.alarmAt));commands.append(line,button('Отменить будильник','cancelAlarm'));}
          card.append(commands);
          if(d.reply){const answer=document.createElement('p');answer.textContent=m.assistant+': '+d.reply.text;card.append(answer);}
          return card;
        });info.replaceChildren(intro,...cards);info.scrollTop=scroll;
      }
    }
    if(app==='home'){
      const dust=state.homeDust??initialDust(),scroll=info.scrollTop;
      const avg=Math.round(DUST_ROOMS.reduce((sum,r)=>sum+cleanliness(dust[r.id]),0)/DUST_ROOMS.length);
      const intro=block('Чистота дома · '+avg+'%','Пыль снижает комфорт и настроение в комнате. За сутки накапливается 25%.');
      const cards=DUST_ROOMS.map(r=>{
        const stage=dustStage(dust[r.id]),card=block(r.label+' · '+cleanliness(dust[r.id])+'%',stage.label+(stage.mood?' · настроение −'+stage.mood+'/ч, комфорт −'+stage.comfort+'/ч':''));
        const meter=document.createElement('progress');meter.max=100;meter.value=cleanliness(dust[r.id]);meter.style.width='100%';card.append(meter);
        const button=document.createElement('button');button.type='button';button.textContent='Убрать комнату';
        button.disabled=state.world.places[role]!=='home'||dust[r.id]<288;
        button.addEventListener('click',()=>{if(cleanRoom?.(r.id))close();});card.append(button);return card;
      });
      const item=vacuumItem(state),v=item&&vacuumState(state,item);
      const robot=block('Робот-пылесос',item&&v?VACUUM_MODELS[item.sku as VacuumSku].name+' · '+({docked:'На станции',cleaning:'Убирает дом',returning:'Возвращается',stopped:'Остановлен'}[v.mode]):'Купи в «Импульсе» и установи станцию из склада мебели.');
      if(v){
        for(const [action,label] of [['start','Начать уборку'],['stop','Остановить'],['return','На станцию']] as const){
          const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=action==='start'?v.mode==='cleaning':v.mode==='docked';b.onclick=()=>{vacuumControl?.({type:'vacuum_control',action});};robot.append(b);
        }
        const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=v.auto;check.onchange=()=>{vacuumControl?.({type:'vacuum_control',action:'auto',enabled:check.checked});};label.append(check,document.createTextNode(' Убирать ежедневно в 10:00'));robot.append(label);
        if(v.skipped.length){const note=document.createElement('small');note.textContent='Недоступные комнаты: '+v.skipped.map(id=>DUST_ROOMS.find(r=>r.id===id)?.label).join(', ');robot.append(note);}
        for(const [i,card] of cards.entries()){
          const b=document.createElement('button');b.type='button';b.textContent='Убрать роботом';b.disabled=v.mode==='cleaning';b.onclick=()=>{vacuumControl?.({type:'vacuum_control',action:'start',room:DUST_ROOMS[i].id});};card.append(b);
        }
      }
      const visit=state.cleaning,activeVisit=visit&&visit.phase!=='finished';
      if(activeVisit)cleaningPending=false;
      const clean=block('🧹 Клининг на дом',activeVisit?({waiting:'Специалист в пути',walking:'Идёт в комнату: '+(cleaningRoom(visit)?.label??''),cleaning:'Убирает: '+(cleaningRoom(visit)?.label??''),leaving:'Специалист закончил уборку и уходит'}[visit.phase as 'waiting'|'walking'|'cleaning'|'leaving']):'Специалист придёт со своим инвентарём. Уборка всего дома · '+formatRub(CLEANING_PRICE));
      clean.dataset.cleaningCard='';
      const coverage=document.createElement('p');coverage.dataset.cleaningCoverage='';
      coverage.textContent='Включено: спальня, кухня, гостиная, кабинет, ванная с душевой, туалет и все 4 дополнительные комнаты.';
      clean.append(coverage);
      if(activeVisit){const status=document.createElement('p');status.dataset.cleaningRooms='';
        status.textContent='Готово: '+(visit.done.map(id=>DUST_ROOMS.find(r=>r.id===id)?.label).join(', ')||'пока нет');
        clean.append(status);
      }
      if(activeVisit){const progress=document.createElement('progress');progress.max=DUST_ROOMS.length;progress.value=visit.done.length;progress.style.width='100%';clean.append(progress,document.createTextNode('Убрано: '+visit.done.length+'/'+DUST_ROOMS.length));}
      else{
       if(visit?.phase==='finished')clean.append(document.createTextNode('Последний визит: '+visit.done.length+' из '+DUST_ROOMS.length+(visit.skipped.length?' · возврат за недоступные комнаты':' · всё готово')));
       const reason=cleaningDenial(state,role);if(reason)clean.append(document.createTextNode(reason));
       const b=document.createElement('button');b.type='button';b.dataset.cleaningOrder='';b.disabled=!!reason||cleaningPending;b.textContent=confirmCleaning?'Подтвердить оплату · '+formatRub(CLEANING_PRICE):'Вызвать клининг';
       b.onclick=()=>{if(confirmCleaning){if(vacuumControl?.({type:'cleaning_order'})){cleaningPending=true;confirmCleaning=false;b.disabled=true;close();}}else{confirmCleaning=true;refresh(true);}};clean.append(b);
       if(confirmCleaning){const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Отмена';cancel.onclick=()=>{confirmCleaning=false;refresh(true);};clean.append(cancel);}
      }
      info.replaceChildren(intro,clean,robot,...cards);info.scrollTop=scroll;
    }
    if(app==='feed'){
      const phone=electronicsModel(state,role,'phone');
      const card=block(phone.name,'Полистать новости, фотографии и короткие ролики. 20 сек. · досуг +'+(18+phone.bonus)+' · настроение +'+(4+phone.comfort));
      const start=document.createElement('button');start.type='button';start.textContent='Полистать ленту';start.disabled=state.world.places[role]!=='home';start.addEventListener('click',()=>{if(openFeed?.())close();});card.append(start);info.replaceChildren(card);
    }
    if(app==='profiles'){
      const id=profileRole,p=PERSONALITIES[id],emotion=residentEmotion(state,id),thought=thoughtFor(state,id);
      const key=JSON.stringify(profileCollection==='taste'?[id,role,'taste',state.foodTastes?.[id]?.favorites]:profileCollection?[id,role,'collection',collectionFor(state,id),state.education.characters[id].xp,state.education.characters[id].studied,state.world.fishing?.record[id],state.world.seaProfile?.[id]?.shells]:[id,role,emotion,thought,online.includes(id),state.world.places[id],Math.round(state.characters[id].mood)]);
      if(key!==profileKey){
        profileKey=key;const scroll=info.scrollTop;
        const tabs=document.createElement('div');tabs.className='profile-tabs';tabs.setAttribute('aria-label','Выбор персонажа');
        for(const who of ['vlad','alina'] as const){
          const tab=document.createElement('button');tab.type='button';tab.dataset.profileRole=who;tab.textContent=names[who]+(who===role?' · ты':'');tab.setAttribute('aria-pressed',String(who===id));
          tab.onclick=()=>{profileRole=who;profileKey='';info.scrollTop=0;refresh(true);};tabs.append(tab);
        }
        const card=document.createElement('article');card.className='resident-profile';card.dataset.profileCard=id;
        const header=document.createElement('div');header.className='profile-hero';
        const mark=document.createElement('span');mark.className='profile-monogram';mark.textContent=names[id][0];
        const identity=document.createElement('div'),name=document.createElement('strong'),status=document.createElement('small');name.textContent=names[id];status.textContent=(online.includes(id)?'В игре':'Не в сети')+' · '+PLACES[state.world.places[id]].name;identity.append(name,status);header.append(mark,identity);
        const section=(title:string,values:readonly string[])=>{
          const el=document.createElement('section'),heading=document.createElement('h3'),list=document.createElement('div');heading.textContent=title;list.className='profile-tags';
          for(const value of values){const tag=document.createElement('span');tag.textContent=value;list.append(tag);}el.append(heading,list);return el;
        };
        const dream=document.createElement('section'),dh=document.createElement('h3'),dp=document.createElement('p');dream.className='profile-dream';dh.textContent='Мечта всей жизни';dp.textContent=p.dream;dream.append(dh,dp);
        const current=document.createElement('section'),ch=document.createElement('h3'),mood=document.createElement('p'),reflection=document.createElement('p');current.className='profile-current';ch.textContent='Сейчас';mood.textContent=emotion.emoji+' '+emotion.label+' · настроение '+Math.round(state.characters[id].mood)+'%';reflection.textContent=thought.emoji+' '+thought.text;current.append(ch,mood,reflection);
        const navigation=document.createElement('div');navigation.className='profile-tabs profile-subtabs';
        for(const [active,label] of [[false,'О персонаже'],[true,'Коллекции'],['taste','♥ Вкусы']] as const){const b=document.createElement('button');b.type='button';b.dataset.profileCollection=String(active);b.textContent=label;b.setAttribute('aria-pressed',String(profileCollection===active));b.onclick=()=>{profileCollection=active;profileKey='';info.scrollTop=0;refresh(true);};navigation.append(b);}
        if(profileCollection==='taste'){renderFoodTastes(card,state,id,role,foodFavorite);info.replaceChildren(tabs,navigation,card);info.scrollTop=scroll;refreshClock(view.clock);return;}
        if(profileCollection){renderPersonalCollection(card,state,id);info.replaceChildren(tabs,navigation,card);info.scrollTop=scroll;refreshClock(view.clock);return;}
        card.append(header,section('Характер',p.traits),section('Интересы и увлечения',p.interests),dream,section('Любимый питомец',[PETS[p.pet].name]),current);
        info.replaceChildren(tabs,navigation,card);info.scrollTop=scroll;
      }
    }
    if(app==='autonomy'){
      const scroll=info.scrollTop;
      const intro=block('🧠 Живая повседневность',
        '«Выключена» оставляет спокойную повседневность: редкие прогулки и помощь лишь при крайней необходимости. Другие режимы дают больше самостоятельности. Твои команды всегда главнее; покупки и рабочие смены остаются под твоим контролем.');
      intro.classList.add('autonomy-phone-intro');
      const rewards=document.createElement('button');rewards.type='button';rewards.textContent='✨ Награды за желания · '+state.happiness[role].points;rewards.onclick=()=>show('rewards');intro.append(rewards);
      const cards=(['vlad','alina'] as const).map(id=>{
        const current=block(names[id]+' · '+AUTONOMY_LABELS[state.autonomy[id]],'');
        current.classList.add('autonomy-phone-card');
        const thought=thoughtFor(state,id),emotion=residentEmotion(state,id);
        current.querySelector('p')!.textContent=emotion.emoji+' '+emotion.label+' · '+Math.round(state.characters[id].mood)+'% · '+emotion.reason;
        const profile=document.createElement('button');profile.type='button';profile.textContent='Открыть профиль';profile.onclick=()=>{show('profiles');profileRole=id;profileKey='';refresh(true);};current.append(profile);
        const reflection=document.createElement('p');reflection.textContent=thought.emoji+' '+thought.text;current.append(reflection);
        for(const event of activeEmotions(state,id)){const line=document.createElement('small');line.style.display='block';line.textContent='• '+EVENTS[event.kind].label+' · ещё '+Math.ceil(event.until-(state.clock.day-1)*1440-state.clock.minute)+' мин.';current.append(line);}
        if(role===id){
          const select=document.createElement('select');
          select.dataset.autonomy=id;
          select.setAttribute('aria-label','Выбрать самостоятельность '+names[id]);
          for(const mode of AUTONOMY_MODES){
            const option=document.createElement('option');
            option.value=mode;option.textContent=AUTONOMY_LABELS[mode];
            select.append(option);
          }
          select.value=state.autonomy[id];
          select.addEventListener('change',()=>{if(setAutonomy(select.value as AutonomyMode))select.disabled=true;});
          current.append(select);
        }else{
          const note=document.createElement('small');
          note.textContent='Настраивает только сам персонаж со своего устройства.';
          current.append(note);
        }
        return current;
      });
      const settings=block('💭 Всплывающая карточка',
        'Настройки показываемых мыслей для этого персонажа на данном устройстве.');
      settings.classList.add('autonomy-phone-settings');
      const preferences=thoughts.preferences();
      for(const [id,label] of [
        ['show','Показывать всплывающие мысли'],
        ['hints','Показывать мини-подсказки'],
        ['pin','Закрепить карточку на экране'],
      ] as [keyof ThoughtPreferences,string][]){
        const row=document.createElement('label');
        const checkbox=document.createElement('input');
        checkbox.type='checkbox';checkbox.dataset.thoughtSetting=id;
        checkbox.checked=preferences[id];
        checkbox.addEventListener('change',()=>{thoughts.setPreference(id,checkbox.checked);});
        row.append(checkbox,document.createTextNode(label));
        settings.append(row);
      }
      const touchCard=block('📱 Удобство управления',
        'Мягкий отклик при нажатии, выборе и подтверждении. На поддерживаемых Android — короткая вибрация; на iPhone — визуальное нажатие.');
      touchCard.classList.add('autonomy-phone-settings');
      const touchRow=document.createElement('label');
      const touchToggle=document.createElement('input');
      touchToggle.type='checkbox';touchToggle.dataset.haptics='';
      touchToggle.checked=hapticsEnabled();
      touchToggle.addEventListener('change',()=>{
        setHapticsEnabled(touchToggle.checked);
        if(touchToggle.checked)subtleHaptic('confirm');
      });
      touchRow.append(touchToggle,document.createTextNode('Виброотклик (на поддерживаемых устройствах)'));
      touchCard.append(touchRow);
      const historyIntro=block('🕰 Недавние мысли',
        'Пять последних мыслей каждого персонажа. История хранится на этом устройстве, не изменяя семейное сохранение.');
      historyIntro.dataset.thoughtHistoryAnchor='true';
      const historyCards=(['vlad','alina'] as const).map(id=>{
        const section=block('💭 '+names[id],'');
        section.classList.add('autonomy-phone-history');
        section.querySelector('p')!.remove();
        const entries=[...thoughts.history(id)].reverse();
        if(!entries.length){
          const empty=document.createElement('p');
          empty.textContent='Пока нет записей. Мысли появятся во время игры.';
          section.append(empty);
        }
        for(const entry of entries){
          const item=document.createElement('div');
          item.className='thought-history-item';
          const time=document.createElement('small');
          time.textContent=entry.emoji+' '+entry.time;
          const text=document.createElement('p');
          text.textContent='«'+entry.text+'»';
          item.append(time,text);
          section.append(item);
        }
        return section;
      });
      info.replaceChildren(intro,...cards,settings,touchCard,historyIntro,...historyCards);
      info.scrollTop=scroll;
    }
    if (app === 'relationship') {
      const scroll=info.scrollTop;
      renderRelationship(info,state,role,social.suggest,social.offer,social.pending(),social.current(),
        social.moment,online.includes(role==='vlad'?'alina':'vlad'));
      info.scrollTop=scroll;
    }
    if (app==='calendar') {
      const shift=state.activeShifts[role];
      const end=shift?.endsAt;
      const ending=end===undefined?'':clockLabel(clockAt(end));
      const work=state.careers.residents[role];
      const careerId=work.contract?.career;
      const careerDate=careerId&&nextCareerShift(careerId,gameMinutes(state.clock),work.lastDay);
      const today=block('📅 Сегодня','');
      calendarDate=today.querySelector('p');
      info.replaceChildren(
        today,
        ...occasionsAhead(state,30).map(o=>block('🎉 '+OCCASIONS[o.id].title,o.date+'.'+String(o.month).padStart(2,'0')+' · '+(o.inDays===0?o.celebrated?'Уже отметили':'Можно праздновать!':'Через '+o.inDays+' игр. дн.'))),
        block('🧰 Подработка',shift ? JOBS[shift.job].name+' · окончание '+ending : 'Активной смены нет'),
        ...(careerId&&careerDate?[block('💼 '+CAREERS[careerId].employer,work.shift ? 'Смена до '+clockLabel(clockAt(work.shift.endsAt)) :
          clockLabel(clockAt(careerDate.start))+(careerDate.mode==='remote'?' · из дома':''))]:[]),
        block('⏱ Скорость общего времени','×'+time.multiplier.toLocaleString('ru-RU')),
        ...educationAppointments(state, role).slice(0, 8).map(item =>
          block('🎓 '+item.title, 'Занятие '+item.lesson+' · '+clockLabel(clockAt(item.at)))));
    }
    if (app==='family') {
      const family=(['vlad','alina'] as const).map(id => {
        const place=state.activeShifts[id]?'На подработке':state.careers.residents[id].shift?.mode==='remote'?'Работает из дома':PLACES[state.world.places[id]].name;
        const status=online.includes(id)?'В сети':'Не в сети';
        const needs=VITAL_NEEDS.map(need=>NEED_INFO[need].label+' '+Math.round(state.characters[id][need])+'%');
        needs.push('Настроение '+Math.round(state.characters[id].mood)+'%');
        return block(names[id]+' · '+status,place+' · '+needs.join(' · '));
      });
      const pets=PET_IDS.map(id => {
        const pet=state.pets[id];
        return block(PETS[id].emoji+' '+PETS[id].name,`Сытость ${Math.round(pet.satiety)}% · Настроение ${Math.round(pet.happiness)}%`);
      });
      info.replaceChildren(block('Семейный бюджет',formatRub(state.money)),...family,...pets);
    }
    if (app==='pets') {
      const cards=PET_IDS.map(id => {
        const pet=state.pets[id];
        const wish=petWish(state,id);
        const card=block(PETS[id].emoji+' '+PETS[id].name+' · '+wish.title,
          wish.message+'\n\nПодсказка: '+wish.advice);
        card.classList.add('pet-phone-card');
        if (wish.urgent) card.classList.add('pet-phone-urgent');
        const stats=document.createElement('small');
        stats.textContent='Сытость '+Math.round(pet.satiety)+'% · Энергия '+Math.round(pet.energy)+
          '% · Настроение '+Math.round(pet.happiness)+'% · Миска '+state.petBowls[id]+'/3';
        card.append(stats);
        return card;
      });
      info.replaceChildren(block('💭 О чём думают питомцы?',
        'Это примерное настроение по их потребностям и привычкам. Тексты меняются со временем.'),...cards);
    }
    refreshClock(view.clock);
  }

  function refreshClock(value: GameClock) {
    if (root.hidden) return;
    const label=clockLabel(value);
    if (clock.textContent!==label) clock.textContent=label;
    if (app==='calendar'&&calendarDate) {
      const today=label+' · '+gameDate(value.day).season;
      if (calendarDate.textContent!==today) calendarDate.textContent=today;
    }
  }

  function show(next: App | null, educationView?: EducationView, room?: string, materialId?: string, skillId?:import('./shared/education').SkillId) {
    if(next==='renovation'){close();openRenovation?.();return;}
    if(next==='media'){close();openMedia?.();return;}
    if(next==='furnishing'){close();openFurnishing();return;}
    const view=read();
    if (!view) return;
    cancelWellnessPurchase();confirmCleaning=false;cleaningPending=false;wellnessTab='visit';spaTab='visit';healthTab='me';clearRefresh();closeApps();
    audioUnsubscribe?.();audioUnsubscribe=undefined;app=next;root.dataset.app=next??'';gameSettingsKey='';confirmReset=false;confirmCheats=false;profileKey='';chat.reset();contactPhone.reset();workChat.reset();album.reset();info.classList.toggle('family-chat-phone',next==='messages');if(next==='profiles'){profileRole=view.role;profileCollection=false;}weekends.reset();familyLifeUI.reset();info.classList.toggle('family-life-phone',next==='holidays'||next==='hobbies'||next==='events');info.classList.toggle('weekend-phone',next==='weekends');spaKey='';barberKey='';speakerKey='';fitnessKey='';healthKey='';consoleKey='';info.classList.toggle('fitness-phone',next==='fitness'||next==='health'||next==='consoles'||next==='spa');
    if (next === 'education') education.open(educationView, room, materialId,skillId);
    if (next === 'career') career.open();
    root.hidden=false;
    back.hidden=!next&&!launcher.hasContext();
    if(!next)launcher.resume();
    grid.hidden=Boolean(next);
    info.hidden=next!=='rewards'&&next!=='gameSettings'&&next!=='album'&&next!=='messages'&&next!=='contacts'&&next!=='workSms'&&next!=='workMail'&&next!=='holidays'&&next!=='hobbies'&&next!=='events'&&next!=='weekends'&&next!=='spa'&&next!=='barber'&&next!=='consoles'&&next!=='health'&&next!=='fitness'&&next!=='speakers'&&next!=='home'&&next!=='audio'&&next!=='feed'&&next!=='relationship'&&next!=='autonomy'&&next!=='profiles'&&next!=='education'&&next!=='career'&&next!=='calendar'&&next!=='family'&&next!=='pets'&&(!next||!billingApps.has(next));
    billing.reset();
    info.scrollTop=0;
    if(next==='audio'){
      const card=block('🎵 Фоновая музыка','Спокойный саундтрек. Композиции сменяются автоматически. Громкость музыки и уведомлений сохраняется на этом устройстве.');
      card.dataset.audioSetting='';card.classList.add('audio-settings');
      const row=document.createElement('label'),name=document.createElement('span'),slider=document.createElement('input'),value=document.createElement('output');
      name.textContent='Громкость музыки';slider.type='range';slider.min='0';slider.max='100';slider.step='5';slider.value=String(Math.round(gameAudio.volume*100));slider.setAttribute('aria-label','Громкость музыки');value.textContent=slider.value+'%';
      slider.addEventListener('input',()=>{gameAudio.setVolume(Number(slider.value)/100);value.textContent=slider.value+'%';});
      row.append(name,value,slider);card.append(row);
      const current=document.createElement('small');const updateTrack=()=>{current.textContent='Сейчас: '+(gameAudio.currentTrack?.title??'Нажми для включения музыки');};updateTrack();audioUnsubscribe=gameAudio.subscribe(updateTrack);card.append(current);
      const nextTrack=document.createElement('button');nextTrack.type='button';nextTrack.textContent='Следующая композиция';nextTrack.onclick=()=>{void gameAudio.unlock().then(()=>{gameAudio.next();current.textContent='Сейчас: '+(gameAudio.currentTrack?.title??'Музыка');});};card.append(nextTrack);
      const mute=document.createElement('button');mute.type='button';mute.textContent=gameAudio.volume?'Выключить музыку':'Включить музыку';mute.onclick=()=>{const v=gameAudio.volume>0?0:.28;gameAudio.setVolume(v);slider.value=String(Math.round(v*100));value.textContent=slider.value+'%';mute.textContent=v?'Выключить музыку':'Включить музыку';void gameAudio.unlock();};card.append(mute);
      const notifications=block('🔔 Звук СМС','Короткий сигнал при новых сообщениях от партнёра, друзей и клиентов. Громкость не зависит от музыки.');
      notifications.classList.add('audio-settings');notifications.dataset.smsSound='';
      const smsRow=document.createElement('label'),smsName=document.createElement('span'),smsSlider=document.createElement('input'),smsValue=document.createElement('output');
      smsName.textContent='Громкость уведомлений';smsSlider.type='range';smsSlider.min='0';smsSlider.max='100';smsSlider.step='5';smsSlider.value=String(Math.round(gameAudio.messageVolume*100));smsSlider.setAttribute('aria-label','Громкость уведомлений');smsValue.textContent=smsSlider.value+'%';
      const preview=document.createElement('button');preview.type='button';preview.textContent='Прослушать сигнал';preview.dataset.smsSoundPreview='';preview.disabled=!gameAudio.messageVolume;preview.onclick=()=>{void gameAudio.previewMessageSound();};
      const toggle=document.createElement('button');toggle.type='button';toggle.dataset.smsSoundToggle='';const sync=()=>{smsValue.textContent=smsSlider.value+'%';toggle.textContent=gameAudio.messageVolume?'Выключить уведомления':'Включить уведомления';preview.disabled=!gameAudio.messageVolume;};smsSlider.oninput=()=>{gameAudio.setMessageVolume(Number(smsSlider.value)/100);sync();};toggle.onclick=()=>{gameAudio.setMessageVolume(gameAudio.messageVolume?0:.35);smsSlider.value=String(Math.round(gameAudio.messageVolume*100));sync();};sync();smsRow.append(smsName,smsValue,smsSlider);notifications.append(smsRow,preview,toggle);
      info.replaceChildren(card,notifications);
    }
    if(next==='delivery') openDelivery(view.state);
    if(next==='jobs') openJobs(view.state,view.role);
    refresh(true);
    if(next==='career'||next==='education')root.dispatchEvent(new CustomEvent('soh-guide',{bubbles:true,detail:next==='career'?'career':'academy'}));
  }

  function close() { cancelWellnessPurchase();clearRefresh();audioUnsubscribe?.();audioUnsubscribe=undefined;root.hidden=true; app=null;delete root.dataset.app;closeApps(); }
  const launcher=createPhoneLauncher(grid,id=>show(id),()=>{back.hidden=!launcher.hasContext();refresh(true);});
  function goBack(){if(app==='contacts'&&contactPhone.back())return;if(app!==null){show(null);return;}if(launcher.back()){back.hidden=!launcher.hasContext();refresh(true);}else close();}
  back.addEventListener('click',goBack);
  closeButton.addEventListener('click',close);
  root.addEventListener('click',event=>{if(event.target===root) close();});
  // The existing apps own their own close buttons. Return to the icon grid.
  const observer = new MutationObserver(() => {
    if ((app==='delivery'&&delivery.hidden)||(app==='jobs'&&jobs.hidden)) show(null);
  });
  for(const section of [delivery,jobs]) observer.observe(section,{attributes:true,attributeFilter:['hidden']});
  return { open(next: App | null = null) {launcher.reset();show(next);closeButton.focus();},
    openContact(link:import('./shared/notices').ContactNoticeLink){if(root.hidden)launcher.reset();show('contacts');contactPhone.select(link.id,link.channel,link.storyId);},
    openGuest(id:import('./shared/closeContacts125').CloseContactId){if(root.hidden)launcher.reset();show('contacts');contactPhone.select(id,'visit');},
    openSpeaker(id:number){if(root.hidden)launcher.reset();show('speakers');info.querySelector('[data-speaker-id="'+id+'"]')?.scrollIntoView({block:'start'});},
    openAutonomyHistory(){
      if(root.hidden)launcher.reset();show('autonomy');
      info.querySelector<HTMLElement>('[data-thought-history-anchor]')?.scrollIntoView({block:'start'});
      closeButton.focus();
    },
    close,
    back:goBack,
    refresh,refreshClock,refreshOffer,
    photoDraft(jpeg:string){const view=read();if(view){album.draft(jpeg,view.role);show('album');}},
    albumImage:(id:string,jpeg:string)=>album.receive(id,jpeg),
    albumError:(reason:string,id?:string)=>album.reject(reason,id),
    contactsOpen:()=>app==='contacts'&&!root.hidden,
    messagingOpen:()=>app==='messages'&&!root.hidden,
    messageRejected:()=>{chat.reject();workChat.reject();},workMessagingOpen:()=>!root.hidden&&(app==='workSms'||app==='workMail'),
    refreshRelationship() { if(app==='relationship')refresh(); },
    openEducation(view: EducationView, room?: string,skillId?:import('./shared/education').SkillId) { if(root.hidden)launcher.reset();show('education', view, room,undefined,skillId); closeButton.focus(); },
    educationMessage(message: string) {
      if (app !== 'education' || root.hidden) return false;
      education.feedback(message); refresh(); return true;
    },
    billingMessages(messages: string[]) { billing.setMessages(messages); refresh(); } };
}
