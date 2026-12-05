import {isHomeJob} from './shared/jobs';
import {prependIcon} from './uiIcons';
import {workBreakStatus} from './shared/workContext';
import {devBusinessOverview,devStudioHirePayback,DEV_STUDIO_EXPANSION_PRICE,DEV_STUDIO_EXPANSION_REQUIREMENTS,DEV_STUDIO_HIRE,devStudioExpansionProgress,devStudioExpansionDenial,devStudioHireDenial,devStudioTaskPrice,DEV_STUDIO_TEAM,devStudioHelpDenial,devStudioHelpEffects,type DevStudioSpecialist,DEV_STUDIO_EQUIPMENT,devStudioSpeed,devStudioEquipmentDenial,devStudioPreparationMinutes,type DevStudioEquipment,DEV_STUDIO_PRICE,DEV_STUDIO_REQUIREMENTS,DEV_STUDIO_DEFAULT,DEV_STUDIO_CONTRACTS,devStudioProgress,devStudioDenial,normalizeDevStudioName,isDevStudioContract} from './shared/devStudio';
import {SALON_STAFF,salonStaffOnDuty,type SalonStaffRole} from './shared/salonStaff';
import {salonCashSummary} from './shared/salonFinance';
import {salonReputation,salonReturnOffers,salonCampaignActive,SALON_CAMPAIGNS} from './shared/salonMarketing';
import {salonRequestList} from './shared/salonInbox';
import {salonListPage,salonNameMatches,salonProgramSpec,salonCareerProgress,salonStudioName,salonBookings,salonScheduleLimit,salonHasAccess,salonCustomerSpec,SALON_ROOM_REQUIREMENTS,SALON_STUDIO_REQUIREMENTS,SALON_RENT,salonPortfolio} from './shared/salon';
import {clientKey,clientRecord,clientSpec,clientTier,followupById,FOLLOWUPS} from './shared/flagshipClients';
import {UPDATE_FOCUSES,FOCUS_LABELS,focusTopic,marketRating} from './shared/productMarket';
import {genreMarket,studioAudience,releaseResult} from './shared/devMarket';
import {sequelDenial,seriesPart,type CustomProductId,PRODUCT_PLATFORMS,platformCost,platformDemand,productUpdateLimit,productUpdateWait,productUpdateCost,type ProductPlatform,PRODUCT_IDEAS,CUSTOM_GENRES,CUSTOM_SCALES,customProductId,customProductRef,productSpec,productModules,normalizeProductName,productNeeds,productRef,type CustomGenre,type CustomScale,type ProductId,type ProductCommand} from './shared/ownProducts';
import {hairCase,hairAnswer,hairDenial,hairEffects,HAIR_TOPICS,HAIR_TOPIC_LABELS} from './shared/hairConsultation';
import {devModule,devTests,devEffects,devActionDenial,type DevAction} from './shared/devWorkspace';
import {SPECIALIZATIONS,isSpecialty} from './shared/professionalSpecialties';
import {projectSkillNeeds,missingProjectCertificates,PROJECT_REQUIREMENTS,decisionSkillNeed,projectSkillEffects} from './shared/flagshipSkills';
import {APPROACHES,CONTRACTS,availableContracts,candidateContracts,contractById,reputationNeeded,stageApproaches,pendingIncident,chosenIncident,type Approach} from './shared/flagship';
import { electronicsModel } from "./shared/electronics";
import { homeJobSkillLabel, homeJobSkillXP, homeJobSkillCap, HOME_JOB_SKILLS } from "./shared/homeJobSkills";
import { SKILLS,certificateName } from "./shared/education";
import { pendingHomeQuest, homeQuestContent, isContextQuest } from "./shared/homeJobQuests";
import { JOBS, homeJobsFor, shiftFullPay, shiftWage, stageForJob, type JobId } from './shared/jobs';
import type { ComputerDevice } from './shared/computer';
import { CAREERS, CAREER_IDS, CLINIC_MODULES, DETAIL_SERVICES, nextCareerShift, shiftWindow, dayOf,
  type CareerCommand, type CareerProgress } from './shared/careers';
import { CAREER_STORIES, WORK_CHECKS, WORK_EVENT_BY_ID } from './shared/careerCatalog';
import { promotionNeeds } from './shared/careerPromotion';
import { educationalXP, missingKnowledge, skillRank } from './shared/education';
import { MATERIAL_BY_ID, PROGRAMS,careerStudyRecommendation } from './shared/educationCatalog';
import { clockAt, clockLabel, gameMinutes, timeLabel } from './shared/life';
import { formatRub } from './shared/economy';
import type { CharacterId, GameState } from './shared/protocol';
import type { TimeStatus } from './shared/timeControl';

const weekdays = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const at = (time: number) => clockLabel(clockAt(time));
const hour = (time: number) => timeLabel(clockAt(time));
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (className) n.className = className;
  return n;
};
function button(text: string, press: () => void, disabled = false) {
  const n = node('button', text, 'career-button');
  n.type = 'button';
  n.disabled = disabled;
  n.addEventListener('click', press);
  return n;
}
function block(title: string, text?: string) {
  const n = node('article', '', 'career-card');
  n.append(node('h3',title));
  if (text) n.append(node('p',text));
  return n;
}
type Submit = (command: CareerCommand) => boolean;

function orderCards(parent: HTMLElement, progress: CareerProgress) {
  for (const order of progress.orders.slice(-4).reverse()) {
    parent.append(block(DETAIL_SERVICES[order.service].name + ' · пост ' + order.bay,
      formatRub(order.agreed) + ' · ' + (order.delivered ? 'Выдано, оценка ' + order.loyalty + '%' : 'Готовность ' + at(order.readyAt))));
  }
}
function taskCard(state: GameState, role: CharacterId, send: Submit, device: ComputerDevice = 'laptop') {
  const shift = state.careers.residents[role].shift!;
  const spec = CAREERS[shift.career], task = shift.task, now = gameMinutes(state.clock);
  const event = task && WORK_EVENT_BY_ID.get(task.event);
  const card = block(event?.title ?? (shift.mode === 'remote' ? 'Алина работает из дома' : 'Рабочая смена'),
    event?.text ?? 'Выполняются текущие обязанности. Новое поручение появится по графику.');
  if (!event || !task) return card;
  const staff = spec.staff[event.author];
  card.prepend(node('small', staff.name + ' · ' + staff.position + ' · ' + event.topic));
  if (task.story) {
    const story = CAREER_STORIES[shift.career].find(item => item.id === task.story)!;
    const entry = state.careers.residents[role].progress[shift.career]!.stories[task.story];
    card.append(node('small', story.title + ' · этап ' + ((entry?.stage ?? 0)+1) + '/' + story.events.length +
      (entry ? entry.outcome >= 0 ? ' · прошлый результат принят' : ' · требуется дополнительная сверка' : '')));
  }
  if (task.phase === 'new') {
    const action = button('Подойти · ' + (shift.mode === 'remote' ? (device === 'laptop' ? 'Ноутбук Алины' : 'ПК Влада') : spec.stations[event.station]),
      () => send({type:'career_approach',nonce:task.nonce}));
    action.dataset.careerApproach = '';
    card.append(action);
  } else if (task.phase === 'walking') {
    card.append(node('p','Персонаж идёт к рабочему месту…'));
    if(task.arrival)card.append(button('Повторить подход',()=>send({type:'career_approach',nonce:task.nonce})));
  }
  else if (task.phase === 'checking') {
    const checks = WORK_CHECKS[event.id];
    const check = checks[task.checkStep ?? 0];
    card.append(node('small', 'Профессиональная проверка · шаг ' + ((task.checkStep ?? 0) + 1) + '/' + checks.length),
      node('p', check.prompt));
    if (task.hint) card.append(node('small', 'Разбор: ' + task.hint));
    for (const [index,label] of check.options.entries()) {
      const action = button(label,()=>send({type:'career_verify',nonce:task.nonce,choice:index,step:task.checkStep??0}));
      action.dataset.careerVerify=String(index); card.append(action);
    }
  }
  else if (task.phase === 'working') {
    const choice = event.choices[task.choice!];
    const track = node('progress');
    track.max = choice.minutes; track.value = Math.min(choice.minutes, Math.max(0,choice.minutes-(task.readyAt-now)));
    track.setAttribute('aria-label','Прогресс поручения');
    card.append(node('p',choice.label + ' · результат в ' + hour(task.readyAt)),track);
  } else {
    for (const [index,choice] of event.choices.entries()) {
      const need = choice.requires ? missingKnowledge(state.education.characters[role],choice.requires) : [];
      const action = button(choice.label + ' · ' + choice.minutes + ' мин' + (need.length ? ' · нужно: ' + need.join(', ') : ''),
        () => send({type:'career_choose',nonce:task.nonce,choice:index}), need.length > 0 || now + choice.minutes > task.deadline);
      action.dataset.careerChoice = String(index);
      card.append(action);
    }
    card.append(node('small','Срок до ' + hour(task.deadline)));
  }
  return card;
}

type HomeAnswer=(nonce:string,choice:number)=>boolean;
const questDrafts=new Map<string,number>();
function homeQuestCard(state:GameState,role:CharacterId,answer:HomeAnswer){
  const shift=state.activeShifts[role],now=gameMinutes(state.clock);
  const run=pendingHomeQuest(shift,now);
  if(!shift)return;
  if(!run){const last=shift.quests?.filter(q=>q.result&&q.result!=="skipped"&&now<q.until).at(-1);if(last){const spec=homeQuestContent(shift,last);if(spec)return block(last.result==="correct"?"✓ Задание выполнено":"Работа продолжается",spec.explanation);}return;}
  const spec=homeQuestContent(shift,run);
  if(!spec)return;
  const card=block('⚡ '+spec.title,spec.prompt);
  card.classList.add('home-quest-card');
  card.dataset.homeQuest=run.nonce;
  if(shift.flagship&&isHomeJob(shift.job)&&isContextQuest(shift.job,run.index)){const c=contractById(state.flagship[role].project?.contract);if(c)card.append(node('small','По проекту: '+c.title+' · '+c.stages[shift.flagship.stage].title));}
  const bonus=shift.flagship?0:Math.max(0,Math.min(150,3500-shiftFullPay(shift)));
  if(shift.flagship)card.append(node('small','Осталось '+(run.until-now)+' мин. · ответ влияет на качество проекта'));
  else card.append(node('small','Осталось '+(run.until-now)+' игровых мин. · '+(bonus?'бонус '+formatRub(bonus):'бонус настроения')));
  for(const key of questDrafts.keys())if(key!==run.nonce&&!Object.values(state.activeShifts).some(s=>s?.quests?.some(q=>q.nonce===key&&!q.result&&q.until>now)))questDrafts.delete(key);
  const submit=(choice:number)=>{if(answer(run.nonce,choice)){questDrafts.delete(run.nonce);for(const b of card.querySelectorAll('button'))b.disabled=true;}};
  if(spec.kind==='multi'){
    card.append(node('small','Выбери все подходящие варианты'));
    let mask=questDrafts.get(run.nonce)??0;
    const confirm=button('Отправить ответ',()=>submit(100+mask),!mask);
    for(const [i,key] of run.order.entries()){
      const option=button(spec.options[key],()=>{mask^=1<<i;questDrafts.set(run.nonce,mask);option.setAttribute('aria-pressed',String(Boolean(mask&(1<<i))));confirm.disabled=!mask;});
      option.setAttribute('aria-pressed',String(Boolean(mask&(1<<i))));option.classList.add('home-quest-select');card.append(option);
    }
    card.append(confirm);
  }else{
    if(spec.kind==='sequence')card.append(node('small','Выбери правильный порядок действий'));
    for(const [i,key] of run.order.entries()){
      const choice=button(spec.options[key],()=>submit(i));
      choice.dataset.homeQuestChoice=String(i);card.append(choice);
    }
  }
  card.append(button('Пропустить',()=>submit(-1)));
  return card;
}
export function createCareerHUD(root: HTMLElement, send: Submit, open: () => void,
  home?:{answer:HomeAnswer;leave:()=>boolean}) {
  let previous = '', leaveConfirm='',shownQuest='';
  return {
    render(state: GameState | null, role: CharacterId | null) {
      const person = state && role && state.careers.residents[role];
      const shift = person && person.shift;
      const remote=state&&role&&state.activeShifts[role];
      root.hidden = !shift && !remote?.homeDevice;
      if(state&&role&&remote?.homeDevice&&home){
        const now=gameMinutes(state.clock),signature=JSON.stringify([role,remote,now]);
        if(signature===previous)return;
        previous=signature;
        const label=node('header');
        const shiftKey=role+':'+remote.startedAt;
        const leave=button(leaveConfirm===shiftKey?'Подтвердить':'Досрочно',()=>{if(leaveConfirm===shiftKey){if(home.leave())leaveConfirm='';}else{leaveConfirm=shiftKey;leave.textContent='Подтвердить';}});
        const project=remote.flagship?contractById(state.flagship[role].project?.contract):undefined;
        label.append(node('strong','💻 '+(project?.title??JOBS[remote.job].name)),leave);
        const fraction=Math.max(0,Math.min(1,(now-remote.startedAt)/(remote.endsAt-remote.startedAt)));
        const progress=node('progress');progress.max=1;progress.value=fraction;
        const details=node('small',now<remote.startedAt?'Идёт к компьютеру':stageForJob(remote.job,fraction)+' · '+Math.round(fraction*100)+'% · '+(remote.flagship?'Оплата при сдаче проекта':formatRub(shiftFullPay(remote))));
        const scroll=root.scrollTop;
        const counter=node('small','Задания: '+(remote.quests?.filter(q=>q.result==='correct').length??0)+' верно · '+(remote.quests?.filter(q=>q.result).length??0)+'/'+(remote.quests?.length??0)+' завершено');
        const practice=homeJobSkillXP(state.education.characters[role],remote,1);
        const quest=homeQuestCard(state,role,home.answer),nonce=quest?.dataset.homeQuest??'';
        root.replaceChildren(label,progress);
        // Keep the actionable question above routine metrics on small screens.
        if(quest)root.append(quest);
        root.append(details,counter);
        if(practice)root.append(node('small','Практика · '+SKILLS[practice.skill][1]+' · до '+practice.percent.toFixed(1).replace('.',',')+'% при текущем результате'));
        root.scrollTop=nonce!==shownQuest?0:scroll;
        shownQuest=nonce;
        return;
      }
      if (!state || !role || !shift || !person) { previous = ''; leaveConfirm=''; root.replaceChildren(); return; }
      const p = person.progress[shift.career]!;
      const signature = JSON.stringify([shift,gameMinutes(state.clock),p.history.at(-1)]);
      if (signature === previous) return;
      previous = signature;
      const spec = CAREERS[shift.career];
      const label = node('header');
      label.append(node('strong',shift.mode === 'remote' ? 'Алина работает из дома' : spec.employer),
        button('Карьера',open));
      const task = taskCard(state,role,send);
      const last = p.history.at(-1);
      if (last?.choice && !shift.task) task.append(node('small',last.text));
      root.replaceChildren(label,task);
    },
  };
}

export function createCareerUI(root: HTMLElement, send: Submit, education: (materialId: string) => void,
  close: () => void, vote: (enabled: boolean) => boolean, device: () => ComputerDevice = () => 'laptop', homeOrders?: {start:(id:JobId)=>boolean;leave:()=>boolean;answer:HomeAnswer}) {
  const labels = { projects:'Профессиональная карьера', job:'Работа по найму', vacancies:homeOrders?'Подработки':'Вакансии', inbox:'Письма', pay:'Зарплата' };
  let page: keyof typeof labels = 'projects';
  let prior = '', confirmed = '';
  let offerFilter:'available'|'all'='available';
  const careerExpanded=new Set<string>();
  let clientView=false,productView=false,salonView=false,studioView=false,studioNameDraft:string|undefined;
  let expandedMarket:ProductId|undefined;
  let salonPortfolioPage=0,salonPortfolioQuery='';
  let customTab=false,customName='',genre:CustomGenre='sim',scale:CustomScale='small',customFeature:0|1=0,customPrice=249,customPage=0,portfolioFilter:'all'|'live'|'ready'|'building'|'retired'='all',portfolioSort:'recent'|'profit'='recent',platform:ProductPlatform='pc',predecessor:CustomProductId|undefined;
  const productChoices:Partial<Record<ProductId,{feature:0|1;price:number}>>={};
  let historyCareer: typeof CAREER_IDS[number] | undefined;
  function render(state: GameState, role: CharacterId, time: TimeStatus) {
    const person = state.careers.residents[role], shift = person.shift, id = person.contract?.career, now = gameMinutes(state.clock);
    const signature = JSON.stringify([page,offerFilter,clientView,productView,salonView,studioView,role==='alina'?state.salon:undefined,salonPortfolioPage,salonPortfolioQuery,expandedMarket,productChoices,customTab,genre,scale,customFeature,customPrice,customPage,portfolioFilter,portfolioSort,platform,predecessor,confirmed,historyCareer,person,now,role,time,state.education.characters[role],state.activeShifts[role],
      Object.values(state.careers.residents).map(member=>Boolean(member.shift)),state.flagship[role],state.money]);
    if (prior === signature||salonView&&root.contains(document.activeElement)&&document.activeElement?.hasAttribute('data-salon-portfolio-search')||studioView&&root.contains(document.activeElement)&&document.activeElement?.hasAttribute('data-dev-studio-name')||productView&&customTab&&root.contains(document.activeElement)&&document.activeElement?.hasAttribute('data-custom-product-name')) return;
    const scroll = root.scrollTop;
    const section = node('section','','career-phone');
    const tabs = node('nav','','career-tabs');
    for (const [value,label] of Object.entries(labels) as [keyof typeof labels,string][]) {
      const tab = button(label, () => { page=value; confirmed=''; render(state,role,time); root.scrollTop=0; });
      tab.setAttribute('aria-current',value===page?'page':'false');
      tab.dataset.careerTab = value;prependIcon(tab,({projects:'chart',job:'case',vacancies:'news',inbox:'chat',pay:'wallet'} as const)[value]);
      tabs.append(tab);
    }
    if(homeOrders)tabs.classList.add('home-career-tabs');
    tabs.classList.add('career-compact-tabs');
    section.append(tabs);
    const care=workBreakStatus(state,role);if(care)section.append(node('p',care,'jobs-break-status'));
    if (Object.values(state.careers.residents).some(p=>p.shift)) {
      const enabled = time.shiftVotes.includes(role);
      section.append(button((enabled?'✓ ':'')+'Согласие на скорость ×1,5',()=>vote(!enabled)));
    }
    function confirm(key: string, label: string, action: CareerCommand) {
      return button(confirmed === key ? 'Подтвердить · ' + label : label, () => {
        if (confirmed === key) { if (send(action)) confirmed=''; }
        else confirmed=key;
        render(state,role,time);
      });
    }
    if(page==='projects'){
      const profile=state.flagship[role],project=profile.project,active=state.activeShifts[role],workplace=state.world.places[role]==='home'||role==='vlad'&&state.world.places[role]==='dev-studio'&&!!profile.studio;
      section.append(block(role==='vlad'?(profile.studio?.name??'Разработка · фриланс'):state.salon?.owned?salonStudioName(state.salon):'Реконструкция волос',
        'Сдано проектов: '+profile.completed+' · Репутация: '+profile.reputation+'%'));
      const nav=node('nav','','career-project-nav');const sub=clientView?'clients':productView?'products':salonView?'salon':studioView?'studio':'orders';
      for(const [key,label] of [['orders',project?'Текущий проект':'Заказы'],['clients','Клиенты и рекомендации'],...(role==='vlad'?[['products','Мои продукты'],['studio','Моя студия']]:[['salon','Мой салон']])]){const b=button(label,()=>{clientView=key==='clients';productView=key==='products';salonView=key==='salon';studioView=key==='studio';render(state,role,time);root.scrollTop=0;});b.dataset.careerSection=key;b.setAttribute('aria-current',key===sub?'page':'false');nav.append(b);}section.append(nav);
      if(studioView&&role==='vlad'){
       const d=profile.studio,g=devStudioProgress(state),q=DEV_STUDIO_REQUIREMENTS,reason=devStudioDenial(state,role,!!d),card=block(d?.name??'Путь к своей студии',d?'Собственный бренд и крупные клиентские проекты.':'Фриланс → постоянные клиенты → собственные продукты или студия → крупные проекты.');
       if(!d){card.append(node('p','Открытие студии · '+formatRub(DEV_STUDIO_PRICE)),node('small','Сдано заказов '+g.completed+'/'+q.completed+' · довольных клиентов '+g.clients+'/'+q.clients+' · репутация '+g.reputation+'/'+q.reputation+'%'),node('small','Технологии '+g.technology+'/'+q.technology+' · организация '+g.organization+'/'+q.organization),node('small','Довольный клиент: доверие от '+q.trust+'%, последняя работа от '+q.quality+'%. Без обязательного выпуска продукта и без ежемесячных платежей.'));
        for(const [skill,level,need] of [['technology',g.technology,q.technology],['organization',g.organization,q.organization]] as const)if(level<need&&!homeOrders){const p=state.education.characters.vlad,m=careerStudyRecommendation(role,p,skill);if(m)card.append(button('Учиться · '+m.title,()=>education(m.id)));}
       }else{card.append(node('p','Крупных проектов сдано '+d.completed+' · Выручка '+formatRub(d.revenue)),node('small','Вложения '+formatRub(d.spent)+' · финансовый итог '+formatRub(d.revenue-d.spent)));}
       const input=node('input','','salon-studio-name');input.type='text';input.maxLength=64;input.autocomplete='off';input.dataset.devStudioName='';input.setAttribute('aria-label','Название студии разработки');input.value=studioNameDraft??d?.name??DEV_STUDIO_DEFAULT;
       const canWork=!!homeOrders&&device()==='desktop'&&!reason,action=button(d?'Сохранить название':'Открыть студию · '+formatRub(DEV_STUDIO_PRICE),()=>{const name=normalizeDevStudioName(input.value);if(!name)return;if(send(d?{type:'studio_rename',name,expectedName:d.name}:{type:'studio_open',name})){studioNameDraft=undefined;input.blur();action.disabled=true;}},true);
       const validate=()=>{const name=normalizeDevStudioName(input.value);action.disabled=!canWork||!name||name===d?.name;};input.disabled=!canWork;input.addEventListener('input',()=>{studioNameDraft=input.value;validate();});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!action.disabled){e.preventDefault();action.click();}});validate();card.append(input,action);
       if(!homeOrders||device()!=='desktop')card.append(node('small','Открытие и переименование — на свободном ПК Влада.'));if(reason)card.append(node('small',reason));section.append(card);
       if(d){const totals=devBusinessOverview(profile),overview=block('Финансы бизнеса','Студия и учтённые собственные продукты · без обычного фриланса.');overview.append(node('p','Клиентские проекты и офис: '+formatRub(totals.clientRevenue)+' / расходы '+formatRub(totals.clientSpent)),node('p','Продукты: '+formatRub(totals.productRevenue)+' / вложения '+formatRub(totals.productSpent)),node('small','В продаже '+totals.live+' · всего продаж '+totals.sales),node('p','Учтённый финансовый итог '+formatRub(totals.net)),node('small','В том числе потери на отменённых прототипах: '+formatRub(totals.abandonedProductSpent)));section.append(overview);}
       if(d){const eq=block('Оборудование студии','Улучшения действуют только в офисе; домашний ПК не меняется.');for(const id of Object.keys(DEV_STUDIO_EQUIPMENT) as DevStudioEquipment[]){const e=DEV_STUDIO_EQUIPMENT[id],owned=d.equipment?.[id],reason=devStudioEquipmentDenial(state,role,id);eq.append(node('p',e.name+' · '+(owned?'установлено':formatRub(e.price))),node('small',e.detail));if(!owned){eq.append(node('small',reason??'Можно установить в студии'));if(homeOrders&&state.world.places[role]==='dev-studio')eq.append(button('Установить: '+e.name,()=>send({type:'studio_buy',equipment:id}),!!reason));}}section.append(eq);}
       if(d){const team=block('Команда студии','Два оборудованных рабочих места. Постоянные партнёры получают оплату за поручения по сниженной ставке, без оклада и пассивной сдачи проектов.');const p=devStudioExpansionProgress(state),q=DEV_STUDIO_EXPANSION_REQUIREMENTS,reason=devStudioExpansionDenial(state,role);if(d.expandedAt===undefined){team.append(node('p','Командная зона · '+formatRub(DEV_STUDIO_EXPANSION_PRICE)),node('small','Крупные проекты '+p.completed+'/'+q.completed+' · организация '+p.organization+'/'+q.organization+' · оборудование '+p.equipment+'/'+q.equipment));if(homeOrders&&state.world.places.vlad==='dev-studio')team.append(button('Оборудовать командную зону',()=>send({type:'studio_expand'}),!!reason));if(reason)team.append(node('small',reason));}else team.append(node('p','Командная зона открыта · '+Object.keys(d.team??{}).length+'/2 партнёров'));for(const id of Object.keys(DEV_STUDIO_TEAM) as DevStudioSpecialist[]){const e=DEV_STUDIO_TEAM[id],h=DEV_STUDIO_HIRE[id],owned=d.team?.[id],why=devStudioHireDenial(state,role,id);team.append(node('p',e.name+' · '+e.role+(owned?' · в команде':' · внештатный')),node('small',e.detail+' · '+formatRub(devStudioTaskPrice(state,id))+' за этап'));if(d.expandedAt!==undefined&&!owned){team.append(node('small','Закрепление '+formatRub(h.price)+' · ставка '+formatRub(h.taskPrice)),node('small','Окупаемость закрепления на клиентских поручениях: '+devStudioHirePayback(id)+' этапов (без стоимости командной зоны). Доступна работа над своими продуктами.'));if(homeOrders&&state.world.places.vlad==='dev-studio')team.append(button('Пригласить в команду: '+e.name,()=>send({type:'studio_hire',specialist:id}),!!why));if(why)team.append(node('small',why));}}section.append(team);}
       for(const c of DEV_STUDIO_CONTRACTS){const offer=block(c.title,c.client+' · '+formatRub(c.pay)+' · '+c.stages.length+' этапов');offer.append(node('small',c.brief));const needs=projectSkillNeeds(state.education.characters.vlad,c.id);for(const n of needs)offer.append(node('small',n.label+' '+n.level+'/'+n.need));const eligible=availableContracts(state,'vlad',now).some(x=>x.id===c.id);offer.append(button(!d?'Нужна своя студия':eligible?'Принять проект':'Пока недоступен',()=>{if(send({type:'flagship_accept',contract:c.id})){studioView=false;prior='';}},!eligible||!!active||!!shift||!!project));section.append(offer);}
       if(d&&project&&(isDevStudioContract(project.contract)||productRef(project.contract))){section.append(node('small','Расходы активного проекта '+formatRub(project.spent)));section.append(button('Продолжить текущий проект',()=>{studioView=false;render(state,role,time);root.scrollTop=0;}));}
      }else if(salonView&&role==='alina'){
       const p=state.salon,g=salonCareerProgress(state),schedule=salonBookings(state),owned=!!p?.owned;
       const card=block('Путь к своей студии',({consultation:'Первый шаг · удалённые консультации',practice:'Очная практика · арендованное место',room:'Свой кабинет',studio:'Полноценная собственная студия'})[g.stage]);
       card.append(node('p','Консультации → очные визиты → кабинет → расширенная студия → авторские программы'));
       card.append(node('small','Знакомых клиенток '+g.contacts.length+' · доступно к записи сейчас '+g.ready.length),node('small','Очных работ '+(p?.completed??0)));
       if(g.stage==='consultation')card.append(node('p',g.contacts.length?'Первая клиентка уже знакома. Освой практику 1, приезжай на машине в салон и оформи запись на ресепшене.':'Выполни первый удалённый заказ Екатерины или Дарьи. Затем можно работать с ними очно.'),node('small','Аренда места '+formatRub(SALON_RENT)+' за рабочий день; материалы отдельно.'));
       else if(g.stage==='practice'||g.stage==='room'){const q=g.stage==='practice'?SALON_ROOM_REQUIREMENTS:SALON_STUDIO_REQUIREMENTS,v=g.stage==='practice'?g.room:g.studio;
        card.append(node('p',(g.stage==='practice'?'Выкуп кабинета':'Расширение студии')+' · '+formatRub(g.price)),node('small','Очные работы '+v.visits+'/'+q.visits+' · постоянные клиентки '+v.loyalClients+'/'+q.loyalClients+' (доверие от '+q.trust+'%)'),node('small','Практика '+v.practical+'/'+q.practical+' · организация '+v.organization+'/'+q.organization));
        if(g.stage==='room')card.append(node('small','Оборудование '+g.studio.equipment+'/'+SALON_STUDIO_REQUIREMENTS.equipment));
        if(state.money<g.price)card.append(node('small','Не хватает '+formatRub(g.price-state.money)));
        if(schedule.length)card.append(node('small','Перед покупкой освободи расписание.'));
        card.append(node('small','Покупка и оснащение — на ресепшене.'));
       }else card.append(node('p','Авторские программы доступны '+g.signatureCount+'/4. Подбирай их по пожеланиям и бюджету клиентки.'));
       for(const need of g.needs){card.append(node('small',SKILLS[need.skill][1]+' '+need.level+'/'+need.need+' ур.'));const skillProfile=state.education.characters.alina;
        const material=careerStudyRecommendation(role,skillProfile,need.skill);
        if(material&&!homeOrders)card.append(button('Учиться · '+material.title,()=>education(material.id)));
       }section.append(card);
       if(owned){const requests=block('Новые заявки',salonRequestList(state).length+' · сохранённых контактов '+(p?.inbox?.accepted.length??0));requests.append(node('small','Обращения можно просмотреть и сохранить на ресепшене. Запись не создаётся автоматически.'));section.append(requests);}
       if(owned){const rep=salonReputation(state),c=salonCampaignActive(state),m=p?.marketing,marketing=block('Репутация и продвижение','Качество '+rep.quality+'% · рекомендателей '+rep.referrals.length);if(c)marketing.append(node('small',SALON_CAMPAIGNS[c.kind].name+' · до дня '+(c.day+SALON_CAMPAIGNS[c.kind].days)));if(m)marketing.append(node('small','Рекламные расходы '+formatRub(m.spent)+' · первых визитов '+m.converted+' · выручка '+formatRub(m.revenue)));for(const r of salonReturnOffers(state))marketing.append(node('small','Повторный визит: '+r.name+' · '+r.note));section.append(marketing);}
       if(p?.team){const team=block('Команда студии','Зарплаты '+formatRub(p.team.payroll));for(const [key,e] of Object.entries(p.team.employees)){const id=key as SalonStaffRole;if(e.hired)team.append(node('small',SALON_STAFF[id].name+' · '+SALON_STAFF[id].role+' · '+(salonStaffOnDuty(p,id,state.clock.day)?'на смене':'выходной')));}section.append(team);}
       if(owned){const cash=salonCashSummary(p),finance=block('Финансы студии',formatRub(cash.balance));finance.append(node('small','Выручка '+formatRub(cash.revenue)+' · расходы '+formatRub(cash.spent)),node('small','Закупки '+formatRub(cash.expenses.supplies)+' · продвижение '+formatRub(cash.expenses.promotion)+' · смены '+formatRub(cash.expenses.payroll)));if(cash.expenses.prior)finance.append(node('small','Прежние неразделённые расходы '+formatRub(cash.expenses.prior)));section.append(finance);}
       if(p?.programs?.length){const custom=block('Мои программы',p.programs.filter(v=>!v.archived).length+' в прайсе');for(const v of p.programs.filter(v=>!v.archived))custom.append(node('small',v.name+' · '+formatRub(v.price)+' · визитов '+v.visits+' · выручка '+formatRub(v.revenue)));section.append(custom);}
       const appointment=block('Мои записи',schedule.length+'/'+salonScheduleLimit(p)+' · '+(owned?'Своё помещение':salonHasAccess(state)?'Аренда оплачена':'Аренда оплачивается на месте'));
       if(!schedule.length)appointment.append(node('small','Записи оформляются в салоне.'));
       for(const b of schedule)appointment.append(node('p',salonCustomerSpec(p,b.client).name+' · '+salonProgramSpec(p,b).name),node('small',at(b.at)+(b.phase===2?' · осталось завершить укладку':b.phase===1?' · подготовка завершена':'')));section.append(appointment);
       if(p?.completed){const financial=block('Мой бизнес','Выручка '+formatRub(p.revenue)+' · вложения '+formatRub(p.spent));financial.append(node('small','Финансовый итог '+formatRub(p.revenue-p.spent)));section.append(financial);
        const portfolio=block('Портфолио очных работ'),search=node('input');search.type='search';search.placeholder='Имя или фамилия';search.setAttribute('aria-label','Поиск в портфолио');search.dataset.salonPortfolioSearch='';search.value=salonPortfolioQuery;const results=node('div'),count=node('small');const prev=button('← Предыдущие',()=>{salonPortfolioPage--;drawPortfolio();}),next=button('Следующие →',()=>{salonPortfolioPage++;drawPortfolio();});const works=salonPortfolio(state);function drawPortfolio(){const page=salonListPage(works.filter(r=>salonNameMatches(salonCustomerSpec(p,r.client).name,salonPortfolioQuery)),salonPortfolioPage);salonPortfolioPage=page.index;count.textContent='Клиенток '+page.total+' · страница '+(page.index+1)+'/'+page.pages;prev.disabled=page.index===0;next.disabled=page.index+1>=page.pages;results.replaceChildren();for(const r of page.items)results.append(node('small',salonCustomerSpec(p,r.client).name+' · визитов '+r.visits+' · лучший результат '+r.best.before+' → '+r.best.after+' · качество '+r.best.quality+'%'));if(!page.total)results.append(node('small','Нет совпадений'));}search.addEventListener('input',()=>{salonPortfolioQuery=search.value;salonPortfolioPage=0;drawPortfolio();});drawPortfolio();portfolio.append(search,count,prev,next,results);section.append(portfolio);}
      }else if(productView&&role==='vlad'){
        const canWork=!!homeOrders&&device()==='desktop'&&!active&&!shift&&workplace;
        section.append(block('Собственная разработка','Одна разработка за раз. Продажи один раз за игровой день; спрос постепенно снижается. Обновления необязательны.'));
        if(!canWork)section.append(node('small','Для управления открой свободный ПК Влада.'));
        section.append(button(customTab?'Стартовые идеи':'Новая разработка',()=>{customTab=!customTab;customPage=0;render(state,role,time);root.scrollTop=0;}));
        if(customTab){
          const market=block('Рынок разработки','Аудитория студии: '+studioAudience(profile.products)+' потенциальных поклонников (оценка по продажам и качеству). Тренды меняются раз в 7 игровых дней.');
          const trends=Object.entries(CUSTOM_GENRES).map(([id,g])=>({g,m:genreMarket(id as CustomGenre,Math.floor(now/1440))}));
          for(const {g,m} of trends.filter(x=>x.m.demand>=1.18))market.append(node('small',g.title+' · спрос '+m.trend.toLowerCase()+' · конкуренция '+m.rivals.toLowerCase()));
          section.append(market);
          const idea=customProductId(genre,scale,profile.nextId),spec=productSpec(idea),draft=block('Новый проект','Своё название, жанр и масштаб. Каждый выпуск сохраняется отдельно.');
          const name=node('input');name.type='text';name.maxLength=48;name.placeholder='Название игры или приложения';name.setAttribute('aria-label','Название продукта');name.dataset.customProductName='';name.value=customName;
          const choose=(label:string,options:[string,string][],value:string,change:(v:string)=>void)=>{const select=node('select');select.setAttribute('aria-label',label);for(const [v,title] of options){const o=node('option',title);o.value=v;select.append(o);}select.value=value;select.addEventListener('change',()=>{name.blur();change(select.value);render(state,role,time);});return select;};
          draft.append(name,choose('Жанр',Object.entries(CUSTOM_GENRES).map(([v,g])=>[v,g.kind+' · '+g.title]),genre,v=>{genre=v as CustomGenre;predecessor=undefined;}),choose('Масштаб',Object.entries(CUSTOM_SCALES).map(([v,g])=>[v,g.title]),scale,v=>{scale=v as CustomScale;customPrice=CUSTOM_SCALES[scale].prices[1];}),choose('Платформа',Object.entries(PRODUCT_PLATFORMS).map(([v,p])=>[v,p.title]),platform,v=>{platform=v as ProductPlatform;}),choose('Функционал',[['0','Базовая версия'],['1','Расширенная · '+spec.feature]],String(customFeature),v=>{customFeature=Number(v) as 0|1;}),choose('Цена',spec.prices.map(n=>[String(n),formatRub(n)]),String(customPrice),v=>{customPrice=Number(v);}));
          const parents=Object.entries(profile.products??{}).filter(([id,p])=>p&&customProductRef(id)?.genre===genre&&!sequelDenial(profile.products,idea,id,now));
          if(predecessor&&!parents.some(([id])=>id===predecessor))predecessor=undefined;
          draft.append(choose('Серия',[['','Самостоятельный проект'],...parents.map(([id,p])=>[id,'Продолжение: '+p!.name] as [string,string])],predecessor??'',v=>{predecessor=v?v as CustomProductId:undefined;}));
          if(predecessor)draft.append(node('small','Новая часть серии · узнаваемость зависит от качества и продаж предыдущей игры.'));
          const needs=productNeeds(state.education.characters.vlad,profile.completed,idea,customFeature);
          if(scale==='large'&&profile.studio?.expandedAt===undefined)needs.push('Нужна командная зона студии');
          const cost=spec.cost+(customFeature?spec.extra:0)+platformCost(idea,platform),blocked=!canWork||!!project||needs.length>0||state.money<cost;
          const trend=genreMarket(genre,Math.floor(now/1440));
          draft.append(node('small','Платформа: '+PRODUCT_PLATFORMS[platform].title+' · доп. вложения '+formatRub(platformCost(idea,platform))+' · относительный спрос '+Math.round(platformDemand(idea,platform)*100)+'%'),node('small','Спрос: '+trend.trend+' · Конкуренция: '+trend.rivals),node('small','Следующая смена рынка: '+at(trend.nextDay*1440)+' · Частые релизы одного жанра делят аудиторию.'),node('p',spec.brief),node('small','Вложения '+formatRub(cost)+' · '+productModules(idea,customFeature).length+' этапов'));
          for(const n of needs)draft.append(node('small','🔒 '+n));
          const create=button('Начать новый проект',()=>{const title=normalizeProductName(name.value);if(!title)return;if(send({type:'product_create',idea,name:title,feature:customFeature,price:customPrice,platform,...(predecessor?{predecessor}:{})})){customName='';predecessor=undefined;name.blur();create.disabled=true;}},blocked||!normalizeProductName(customName));
          name.addEventListener('input',()=>{customName=name.value;create.disabled=blocked||!normalizeProductName(customName);});
          draft.append(create);section.append(draft);
        }
        const allCustomKeys=Object.keys(profile.products??{}).filter(k=>!!customProductRef(k)) as ProductId[];
        const customKeys=allCustomKeys.filter(k=>portfolioFilter==='all'||profile.products?.[k]?.status===portfolioFilter).sort((a,b)=>{const A=profile.products![a]!,B=profile.products![b]!;return (portfolioSort==='profit'?(B.revenue-B.invested)-(A.revenue-A.invested):0)||customProductRef(b)!.serial-customProductRef(a)!.serial;});
        if(customTab){const filters=block('Портфолио','Всего собственных релизов: '+allCustomKeys.filter(k=>profile.products?.[k]?.version).length+' · В продаже: '+allCustomKeys.filter(k=>profile.products?.[k]?.status==='live').length);const select=(label:string,values:[string,string][],value:string,change:(v:string)=>void)=>{const el=node('select');el.setAttribute('aria-label',label);for(const [id,title] of values){const o=node('option',title);o.value=id;el.append(o);}el.value=value;el.addEventListener('change',()=>{change(el.value);customPage=0;render(state,role,time);});return el;};filters.append(select('Статус продукта',[['all','Все продукты'],['live','В продаже'],['ready','Готовые к релизу'],['building','В разработке'],['retired','Снятые с продажи']],portfolioFilter,v=>{portfolioFilter=v as typeof portfolioFilter;}),select('Сортировка портфолио',[['recent','Сначала новые'],['profit','По финансовому результату']],portfolioSort,v=>{portfolioSort=v as typeof portfolioSort;}));section.append(filters);if(!customKeys.length)section.append(node('small','Нет продуктов в этой категории.'));const pages=Math.max(1,Math.ceil(customKeys.length/8));customPage=Math.min(customPage,pages-1);section.append(node('p','Мои разработки · '+customKeys.length+' · страница '+(customPage+1)+'/'+pages));if(pages>1)section.append(button('← Предыдущие',()=>{customPage--;render(state,role,time);},customPage===0),button('Следующие →',()=>{customPage++;render(state,role,time);},customPage>=pages-1));}
        for(const idea of (customTab?customKeys.slice(customPage*8,customPage*8+8):Object.keys(PRODUCT_IDEAS) as ProductId[])){
          const spec=productSpec(idea),p=profile.products?.[idea],card=block(p?.name??spec.title,spec.kind+' · '+spec.brief);
          if(p){
            card.append(node('p',({building:'В разработке',ready:'Готов к публикации',live:'В продаже',retired:'Снят с продажи'})[p.status]+' · '+(p.version?'Версия '+p.version:'Прототип')),node('small','Цена '+formatRub(p.price)+' · '+(p.feature?spec.feature:'Базовая версия')),node('p','Продано '+p.sales+' · Выручка '+formatRub(p.revenue)),node('small','Вложено '+formatRub(p.invested+(productRef(project?.contract)?.idea===idea?project!.spent:0))+' · Финансовый результат '+formatRub(p.revenue-p.invested-(productRef(project?.contract)?.idea===idea?project!.spent:0))),node('small','Качество '+p.quality+'% · Последние продажи '+p.lastSales),node('p',p.review));
            if(customProductRef(idea)){card.append(node('small','Платформа: '+PRODUCT_PLATFORMS[p.platform??'pc'].title),node('p',releaseResult(p,Math.floor(now/1440))));if(p.predecessor)card.append(node('small','Часть '+seriesPart(profile.products,idea)+' · продолжение '+(profile.products?.[p.predecessor]?.name??'предыдущего продукта')));if(p.launchMarket?.seriesBonus!==undefined)card.append(node('small','Влияние известности серии: '+(p.launchMarket.seriesBonus>=0?'+':'')+p.launchMarket.seriesBonus+'%'));if(p.launchMarket)card.append(node('small','Аудитория на релизе: '+p.launchMarket.audience+' · Недавних релизов этого жанра: '+p.launchMarket.crowding));}
            const rating=marketRating(p);
            if(rating.total){card.append(node('p','★ '+rating.average.toFixed(1)+' / 5 · '+rating.total+' оценок'),button(expandedMarket===idea?'Скрыть отзывы':'Отзывы и пожелания',()=>{expandedMarket=expandedMarket===idea?undefined:idea;render(state,role,time);}));
              card.append(node('small','Запросы аудитории'));
              for(const f of UPDATE_FOCUSES)card.append(node('small',FOCUS_LABELS[f]+': '+(p.market?.requests[f]??0)+' · '+focusTopic(idea,f)));
              if(expandedMarket===idea)for(const review of [...(p.market?.reviews??[])].reverse())card.append(node('small',review.author+' · '+'★'.repeat(review.stars)+' · v'+review.version+' · '+review.text+(review.resolved?' ✓ Учтено':'')));
              if(expandedMarket===idea)for(const u of p.market?.updates??[])card.append(node('small','v'+u.version+' · '+FOCUS_LABELS[u.focus]+' · учтено пожеланий '+u.resolved));
            }
            if(p.market?.pending)card.append(node('p','В работе: '+FOCUS_LABELS[p.market.pending]+' · '+focusTopic(idea,p.market.pending)));
            const action=(label:string,type:ProductCommand['type'],disabled=false)=>button(label,()=>send({type,idea} as ProductCommand),!canWork||disabled);
            if(productRef(project?.contract)?.idea===idea)card.append(button('Продолжить разработку',()=>{productView=false;render(state,role,time);root.scrollTop=0;}));
            else if(p.status==='ready')card.append(action('Опубликовать','product_publish'));
            else if(p.status==='live'){
              if(p.version<productUpdateLimit(idea))for(const focus of UPDATE_FOCUSES)card.append(button('Обновить: '+FOCUS_LABELS[focus]+' · '+formatRub(productUpdateCost(idea,p,focus)),()=>send({type:'product_update',idea,focus}),!canWork||!!project||now<p.lastUpdateAt+productUpdateWait(idea,p)||state.money<productUpdateCost(idea,p,focus)));
              card.append(action('Продвижение на 3 дня · 900 ₽','product_promote',p.promotedAt!==0&&p.promotedAt>=p.lastUpdateAt||state.money<900));
              card.append(node('small',p.version>=productUpdateLimit(idea)?'Достигнут предел текущих обновлений':now<p.lastUpdateAt+productUpdateWait(idea,p)?'Следующее обновление с '+at(p.lastUpdateAt+productUpdateWait(idea,p)):'Можно разработать обновление'));
              if(customProductRef(idea)&&p.version>=3)card.append(node('small','Долгая поддержка: обновления каждые 7 дней, растущие расходы и меньший приток новых покупателей.'));
              if(p.promoUntil>now)card.append(node('small','Продвижение до '+at(p.promoUntil)));
              if(canWork)card.append(confirm('retire-'+idea,'Снять с продажи',{type:'product_retire',idea}));
            }
          }else{
            const choice=productChoices[idea]??{feature:0,price:spec.prices[1]};
            const feature=node('select');feature.setAttribute('aria-label','Функционал '+spec.title);for(const [i,label] of ['Базовая версия','Расширенная · '+spec.feature].entries()){const o=node('option',label);o.value=String(i);feature.append(o);}feature.value=String(choice.feature);feature.addEventListener('change',()=>{productChoices[idea]={...choice,feature:Number(feature.value) as 0|1};render(state,role,time);});
            const price=node('select');price.setAttribute('aria-label','Цена '+spec.title);for(const n of spec.prices){const o=node('option',formatRub(n));o.value=String(n);price.append(o);}price.value=String(choice.price);price.addEventListener('change',()=>{productChoices[idea]={...choice,price:Number(price.value)};render(state,role,time);});
            const cost=spec.cost+(choice.feature?spec.extra:0),needs=productNeeds(state.education.characters.vlad,profile.completed,idea,choice.feature);
            card.append(feature,price,node('small','Вложения '+formatRub(cost)+' · '+(choice.feature?4:3)+' этапа · разовая покупка продукта'));for(const n of needs)card.append(node('small','🔒 '+n));
            card.append(button('Начать разработку',()=>send({type:'product_create',idea,...choice}),!canWork||!!project||needs.length>0||state.money<cost));
          }section.append(card);
        }
      }else if(clientView){
        const records=Object.entries(profile.clients??{}).sort((a,b)=>b[1].lastAt-a[1].lastAt);
        section.append(block('Клиентская база','Знакомых клиентов: '+records.length+' · У некоторых клиентов доверие от 65% открывает повторные обращения, от 75% — рекомендации. Учитываются сроки, качество и предпочтения.'));
        if(!records.length)section.append(block('Пока нет клиентов','Выполни первый заказ, чтобы получить отзыв.'));
        for(const [key,r] of records){const c=contractById(key)!;const card=block(c.client,clientTier(r)+' · Доверие '+r.trust+'%');
          card.append(node('p',clientSpec(key).note),node('p','Заказов: '+r.completed+' · Отмен: '+r.cancelled+' · Получено '+formatRub(r.totalPaid)),node('small','Последний контакт: '+at(r.lastAt)+' · Качество '+r.lastQuality+'%'),node('p',r.lastReview));
          const hair=hairCase(key);if(hair&&r.hair)card.append(node('small',hair.texture+' · '+hair.length+' · '+hair.color),node('p','Консультаций с памяткой: '+r.hair.visits+' · '+hair.plans[r.hair.lastPlan].title),node('small','Последний отзыв: '+r.hair.response));
          const recent=profile.history.filter(h=>clientKey(h.contract)===key).slice(-3).reverse();
          for(const h of recent)card.append(node('small',at(h.finished)+' · '+contractById(h.contract)!.title+' · '+(h.cancelled?'Отменён':h.quality+'% · '+formatRub(h.pay))));
          for(const f of FOLLOWUPS.filter(f=>f.source===key)){
            if(f.kind==='referral'&&(profile.clients?.[f.contract.id]?.completed??0)>0){card.append(node('small','✓ Рекомендация реализована: '+f.contract.client));continue;}
            const status=r.trust<f.trust?'доверие '+r.trust+'/'+f.trust+'%':now<r.lastAt+f.delay*1440?'ожидается с '+at(r.lastAt+f.delay*1440):'проверь доступные контракты';
            card.append(node('small',(f.kind==='repeat'?'Повторный заказ: ':'Рекомендация: ')+f.contract.title+' · '+status));
          }
          section.append(card);
        }
      }else if(project){
        const c=contractById(project.contract)!;
        const own=productRef(c.id);
        const card=block(own?profile.products?.[own.idea]?.name??c.title:c.title,c.client+' · '+c.brief);
        const focus=own?.update?profile.products?.[own.idea]?.market?.pending:undefined;if(own&&focus)card.append(node('p','Цель обновления: '+FOCUS_LABELS[focus]+' · '+focusTopic(own.idea,focus)));
        if(!own)card.append(node('p','Приоритет клиента: '+clientSpec(c.id).note));
        const record=own?undefined:clientRecord(profile,c.id);if(record)card.append(node('small',clientTier(record)+' · Доверие '+record.trust+'%'));
        card.append(node('small',own?'Собственный продукт: доход только после публикации и продаж.':'Итоговая оплата зависит от качества; опоздание −20%. Ресурсы оплачиваются при начале этапа.'));
        card.append(node('p',own?'Собственная разработка · без оплаты заказчика':'Базовая оплата '+formatRub(c.pay)+' · срок '+at(project.deadline)),node('small','Расходы '+formatRub(project.spent)));
        const bar=node('progress');bar.max=c.stages.length;bar.value=project.scores.length;card.append(bar);
        for(const [i,s] of c.stages.entries())card.append(node('p',(i<project.scores.length?'✓ '+project.scores[i]+'% · ':i===project.scores.length?'→ ':'○ ')+s.title));
        const incident=pendingIncident(project),chosen=chosenIncident(project);
        if(role==='vlad'&&(isDevStudioContract(project.contract)||own&&profile.studio)){const team=block('Помощь команды',own?'Закреплённые партнёры помогают с продуктом. Плата входит в его себестоимость; Влад сам завершает этап.':'Необязательное поручение на текущий этап. Влад сам завершает работу.');if(project.studioHelp){const q=DEV_STUDIO_TEAM[project.studioHelp.specialist];team.append(node('p',q.name+' · оплачено'),node('small','−'+q.minutes+' мин. · качество +'+q.quality+' · не оплачивается повторно при прерывании'));}else for(const id of Object.keys(DEV_STUDIO_TEAM) as DevStudioSpecialist[]){const q=DEV_STUDIO_TEAM[id],reason=devStudioHelpDenial(state,role,c,id);team.append(node('small',q.name+' · '+q.role+' · '+formatRub(devStudioTaskPrice(state,id))+' · −'+q.minutes+' мин. · качество +'+q.quality));if(homeOrders&&state.world.places.vlad==='dev-studio')team.append(button('Поручить: '+q.name,()=>send({type:'studio_delegate',id:project.id,stage:project.scores.length,specialist:id}),!!reason));if(reason)team.append(node('small',reason));}card.append(team);}
        if(chosen)card.append(node('p','Согласовано: '+chosen.label+' · '+chosen.feedback));
        if(incident&&!active&&!shift){
          const discussion=block('Сообщение заказчика',incident.prompt);
          for(const [i,choice] of incident.choices.entries()){
            const need=decisionSkillNeed(state.education.characters[role],c.id,i);
            const details=(choice.extraMinutes?' · срок +'+choice.extraMinutes/60+' ч.':' · исходный срок')+(choice.cost?' · расходы '+formatRub(choice.cost):'')+(choice.extraHours?' · работа +'+choice.extraHours+' ч.':'')+(choice.payPercent?' · оплата '+(choice.payPercent>0?'+':'')+choice.payPercent+'%':'');
            discussion.append(node('p',choice.label+details+(need?' · '+need.label+' '+need.level+'/'+need.need+' ур.':'')),button('Выбрать: '+choice.label,()=>send({type:'flagship_decide',id:project.id,choice:i}),state.money<choice.cost||!!need&&need.level<need.need));
          }
          card.append(discussion);
        }else if(active?.flagship){
          card.append(node('p',own?'Этап собственной разработки в работе':'Этап в работе · оплата при сдаче проекта'),button('Прервать этап',()=>{if(homeOrders)homeOrders.leave();},!homeOrders));
          if(homeOrders){const quest=homeQuestCard(state,role,homeOrders.answer);if(quest)card.append(quest);}
        }else if(homeOrders){
          const hair=role==='alina'&&device()==='laptop'&&project.scores.length===0?hairCase(c.id):undefined;
          if(hair){
            const h=project.hair,person=state.education.characters[role],previous=record?.hair,work=block('Карта клиентки',hair.texture+' · '+hair.length+' · '+hair.color);
            work.append(node('p','Наблюдения по фото: '+hair.appearance));
            if(previous)work.append(node('small','Предыдущая памятка: '+hair.plans[previous.lastPlan].title+' · '+previous.response));
            const busy=Boolean(active||shift||state.world.places[role]!=='home');
            for(const topic of HAIR_TOPICS){if(h?.asked.includes(topic))work.append(node('p',HAIR_TOPIC_LABELS[topic]+': «'+hairAnswer(c,topic,previous)+'»'));else if(h?.plan===undefined)work.append(button(HAIR_TOPIC_LABELS[topic]+' · +5 мин.'+(topic==='detail'?' · внимательность 2':''),()=>send({type:'flagship_hair',id:project.id,stage:0,topic}),busy||!!hairDenial(c,project,person,{topic})));}
            if(h?.plan!==undefined){const plan=hair.plans[h.plan];work.append(node('p','Согласовано: '+plan.title),node('p','Клиентка: «'+plan.response+'»'));}
            else if((h?.asked.length??0)>=2){work.append(node('h3','Индивидуальная памятка'));for(const [i,plan] of hair.plans.entries())work.append(node('small',plan.description),button(plan.title+' · +10 мин.',()=>send({type:'flagship_hair',id:project.id,stage:0,plan:i}),busy));}
            work.append(node('small','Необязательная подготовка: '+hairEffects(c,project).minutes+' игровых мин. добавится к этапу. Удалённая консультация не изменяет волосы физически.'));card.append(work);
          }
          const module=role==='vlad'?devModule(c,project.scores.length):undefined;
          if(module&&device()==='desktop'){
            const work=block('Dev Studio · '+module.file,module.brief);work.classList.add('dev-workspace');
            const w=project.workspace,profile=state.education.characters[role];
            const action=(label:string,action:DevAction)=>button(label,()=>send({type:'flagship_dev',id:project.id,stage:project.scores.length,action}),Boolean(active||shift||!workplace||devActionDenial(c,project,profile,action)));
            work.append(node('small','Рабочая ветка · '+module.title+' · необязательная ручная подготовка'));
            if(!w){work.append(node('small','Быстрый шаблон · +5 мин. / модульная реализация · +25 мин. (технологии 2)'),action('Сгенерировать быстрый шаблон','fast'),action('Собрать надёжную реализацию','safe'));}
            else{
              work.append(node('pre',w.implementation===1||w.fixed?module.safe:module.fast,'dev-code'));
              if(w.tested){
                const rows=devTests(c,w,w.retested);
                work.append(node('small',w.fixed&&!w.retested?'Предыдущий прогон · после исправления нужна перепроверка':'Результат тестов'));
                for(const t of rows)work.append(node('p',(t.passed?'✓ ':'✕ ')+t.name+' · ожидали '+String(t.expected)+' / получили '+String(t.actual),t.passed?'dev-pass':'dev-fail'));
              }
              if(!w.tested)work.append(action('Запустить тесты · +'+(state.world.places[role]==='dev-studio'&&state.flagship.vlad.studio?.equipment?.qa?5:10)+' мин.','test'));
              if(w.tested&&!w.fixed&&w.implementation===0)work.append(action(module.patch+' · +20 мин.','fix'));
              if(w.fixed&&!w.retested)work.append(action('Повторить проверку · +'+(state.world.places[role]==='dev-studio'&&state.flagship.vlad.studio?.equipment?.qa?5:10)+' мин.','retest'));
              const result=devEffects(c,w);work.append(node('small','Подготовка добавит '+devStudioPreparationMinutes(state,role,w,result.minutes)+' игровых мин. к работе; '+(w.tested&&(!w.fixed||w.retested)?'качество '+(result.quality>=0?'+':'')+result.quality:'влияние на качество уточняется тестами')));
            }
            work.append(node('small','Можно начать обычный этап без ручной подготовки. Изменения сохраняются до завершения этапа.'));card.append(work);
          }
          const effects=projectSkillEffects(state.education.characters[role],c.stages[project.scores.length].job);
          if(effects.speed||effects.quality)card.append(node('small','Навыки: +'+effects.quality+' к качеству · −'+effects.speed+'% времени этапа'));
          for(const [i,a] of APPROACHES.entries()){
            const job=c.stages[project.scores.length].job;
            const label=(stageApproaches[job]?.[i]??a.label)+' · '+( (i===1?4:3)+(project.scores.length===1?(chosen?.extraHours??0):0) )+' ч.'+(project.workspace?' + '+devStudioPreparationMinutes(state,role,project.workspace,devEffects(c,project.workspace).minutes)+' мин. подготовки':'')+(project.studioHelp?' − '+devStudioHelpEffects(project).minutes+' мин. помощь команды':'')+(hairEffects(c,project).minutes?' + '+hairEffects(c,project).minutes+' мин. консультации':'')+(a.cost?' · '+formatRub(a.cost):'')+' · '+(i===0?'обычная':i===1?'высокая':'повышенная')+' точность';
            card.append(button(label,()=>{if(send({type:'job_start',job:c.stages[project.scores.length].job,device:device(),flagship:{id:project.id,stage:project.scores.length,approach:i as Approach}}))close();},Boolean(active||shift||!workplace||role==='vlad'&&device()!=='desktop'||state.money<a.cost)));
          }
        }else card.append(node('small',role==='vlad'&&profile.studio?'Продолжить этап можно с ПК дома или в собственной студии.':'Продолжить этап можно с домашнего компьютера.'));
        card.append(confirm('cancel-project-'+project.id,'Отказаться от проекта',{type:'flagship_cancel',id:project.id}));
        section.append(card);
      }else{
        section.append(node('h2','Доступные контракты'));
        const offers=availableContracts(state,role,now);
        const eligible=new Set(offers.map(c=>c.id));
        const candidates=candidateContracts(state,role,now).sort((a,b)=>Number(!!followupById(b.id))-Number(!!followupById(a.id)));
        const skillProfile=state.education.characters[role];
        const filters=node('nav','','career-project-nav');for(const [key,label] of [['available','Можно принять · '+offers.length],['all','Все · '+candidates.length]] as const){const b=button(label,()=>{offerFilter=key;render(state,role,time);});b.dataset.careerOfferFilter=key;b.setAttribute('aria-current',offerFilter===key?'page':'false');filters.append(b);}section.append(filters);
        if(!offers.length&&candidates.length&&offerFilter==='available')section.append(block('Пока нет доступных заказов','Открой «Все», чтобы увидеть недостающие навыки и обучение.'));
        for(const c of candidates.filter(c=>offerFilter==='all'||eligible.has(c.id))){const card=block(c.title,c.client+' · '+c.brief);const f=followupById(c.id),record=clientRecord(profile,c.id);
          if(f)card.append(node('small',f.kind==='repeat'?'↻ Повторное обращение':'★ Рекомендация от '+contractById(f.source)!.client));
          card.append(node('small',clientSpec(c.id).note));if(record)card.append(node('small',clientTier(record)+' · Доверие '+record.trust+'%'));
          card.append(node('p',formatRub(c.pay)+' · '+c.days+' дн. · '+c.stages.length+' этапа'));
          for(const need of projectSkillNeeds(skillProfile,c.id)){card.append(node('small',(need.level>=need.need?'✓ ':'🔒 ')+need.label+' '+need.level+'/'+need.need+' ур.'));
            if(need.level<need.need){const material=careerStudyRecommendation(role,skillProfile,need.skill);
              if(material)card.append(button('Учиться · '+material.title,()=>education(material.id)));
            }
          }
          const certificates=missingProjectCertificates(skillProfile,c.id);
          for(const id of PROJECT_REQUIREMENTS[c.id]?.certificates??[]){const missing=certificates.includes(id);card.append(node('small',(missing?'🔒 ':'✓ ')+'Сертификат · '+certificateName(id)));if(missing&&isSpecialty(id)&&!homeOrders)card.append(button('Подробнее об аттестации',()=>education(SPECIALIZATIONS[id].exam)));}
          card.append(button(eligible.has(c.id)?'Принять проект':certificates.length?'Нужна квалификация':'Не хватает навыков',()=>send({type:'flagship_accept',contract:c.id}),Boolean(active||shift||!eligible.has(c.id))));section.append(card);
        }
        if(!candidates.length)section.append(block('Новые заказы появятся после перерыва'));
        const locked=CONTRACTS.filter(c=>c.owner===role&&(c.unlock>profile.completed||reputationNeeded(c)>profile.reputation));
        if(locked.length){const next=locked[0];section.append(block('Следующий уровень · '+next.title,'Нужно сдать '+next.unlock+' проекта(ов)'+(reputationNeeded(next)?' · репутация '+reputationNeeded(next)+'%':'')));}
      }
      if(!clientView&&!productView&&!salonView&&!studioView&&profile.history.length){const history=node('details','','career-fold');history.open=careerExpanded.has('portfolio');history.append(node('summary','Портфолио · '+profile.history.length+' записей'));history.ontoggle=()=>{if(!history.isConnected)return;if(history.open)careerExpanded.add('portfolio');else careerExpanded.delete('portfolio');};for(const h of profile.history.slice(-8).reverse())history.append(block(contractById(h.contract)!.title,h.cancelled?'Отменён · расходы '+formatRub(h.spent):'Оценка '+h.quality+'% · получено '+formatRub(h.pay)+' · прибыль '+formatRub(h.pay-h.spent)));section.append(history);}
    } else if (page === 'inbox' || page === 'pay') {
      section.append(node('h2',page==='inbox'?'Рабочая переписка':'Зарплата и премии'));
      const available = CAREER_IDS.filter(key=>person.progress[key]);
      const selected = historyCareer && available.includes(historyCareer) ? historyCareer : id ?? available[0];
      if (available.length > 1) {
        const selector = node('select'); selector.setAttribute('aria-label','История работодателя');
        for (const key of available) {
          const choice = node('option',CAREERS[key].employer); choice.value=key; selector.append(choice);
        }
        selector.value=selected;
        selector.addEventListener('change',()=>{historyCareer=available.find(key=>key===selector.value);render(state,role,time);});
        section.append(selector);
      }
      const spec = selected && CAREERS[selected];
      const events = selected ? person.progress[selected]!.history.filter(entry=>page==='inbox' || entry.pay !== undefined).slice(-24).reverse() : [];
      if (!events.length || !spec) section.append(block('История пока пуста'));
      else for (const item of events) {
        const author = item.author === undefined ? spec.employer : spec.staff[item.author]?.name + ' · ' + spec.employer;
        const card = block(item.title,item.text);
        card.prepend(node('small',author+' · '+at(item.at)));
        if (item.choice) card.append(node('small','Решение · '+item.choice));
        section.append(card);
      }
    } else if(page==='vacancies' && homeOrders) {
      section.append(node('h2','Подработки'),node('p','Разовые проекты · 3–4 игровых часа · 2 000–3 500 ₽. За заказ появятся 3–4 мини-задания с бонусом за правильный ответ.'));
      const hardware=electronicsModel(state,role,device());
      if(state.world.places[role]==='dev-studio')section.append(node('small','Обычные домашние заказы доступны дома. Здесь работай через вкладку «Профессиональная карьера».'));
      section.append(node('small','Устройство: '+(state.world.places[role]==='dev-studio'?'Рабочая станция студии':hardware.name)+(state.world.places[role]==='dev-studio'?' · время этапа −'+devStudioSpeed(state)+'%':hardware.speed?' · время заказа −'+hardware.speed+'%':' · обычная скорость')));
      const active=state.activeShifts[role];
      if(active?.homeDevice){
        const spec=JOBS[active.job],fraction=Math.max(0,Math.min(1,(now-active.startedAt)/(active.endsAt-active.startedAt)));
        const card=block('В работе · '+spec.name,now<active.startedAt?'Персонаж идёт к компьютеру':stageForJob(active.job,fraction));
        const progress=node('progress');progress.max=1;progress.value=fraction;
        card.append(progress,node('p',Math.round(fraction*100)+'% · осталось '+Math.max(0,active.endsAt-Math.max(now,active.startedAt))+' мин.'),node('small','Оплата: '+(active.flagship?'при сдаче проекта':formatRub(shiftFullPay(active)))),button('Завершить досрочно · '+formatRub(shiftWage(active,state.clock)),()=>homeOrders.leave()));section.append(card);
        const quest=homeQuestCard(state,role,homeOrders.answer);if(quest)section.append(quest);
      }
      if(state.world.places[role]==='dev-studio')section.append(block('Работа в собственной студии','Выбирай этапы в разделе «Профессиональная карьера».'));
      else if(role==='vlad'&&device()!=='desktop')section.append(block('Заказы Влада доступны на ПК'));
      else for(const key of homeJobsFor(role)){
        const job=JOBS[key],card=block(job.emoji+' '+job.name,job.description);
        card.append(node('small',(hardware.speed?(Math.round(180*(100-hardware.speed)/100))+'–'+Math.round(240*(100-hardware.speed)/100)+' игровых мин.':'3–4 игровых часа')+' · 2 000–3 500 ₽'),node('small',job.stages.join(' → ')),node('small','Практика: '+homeJobSkillLabel(key)+' · '+(homeJobSkillCap(skillRank(state.education.characters[role].xp[HOME_JOB_SKILLS[key]]).level)?'до '+homeJobSkillCap(skillRank(state.education.characters[role].xp[HOME_JOB_SKILLS[key]]).level)+'% уровня':'максимальный уровень')),button('Взять заказ',()=>{if(homeOrders.start(key))close();},Boolean(active||shift||state.world.places[role]!=='home')));section.append(card);
      }
    } else if (page === 'vacancies' || !id) {
      section.append(node('h2',homeOrders?'Работа по найму':'Вакансии'));
      for (const career of CAREER_IDS.filter(candidate=>CAREERS[candidate].owner===role)) {
        const spec = CAREERS[career], progress = person.progress[career], rank = progress?.rank ?? 0;
        const card = block(spec.icon + ' ' + spec.title,spec.employer);
        const window = nextCareerShift(career,now,person.lastDay);
        card.append(node('p',spec.roles[rank][0]+' · '+formatRub(spec.roles[rank][1])+' за полную смену'),
          node('small','График '+spec.days.map(day=>weekdays[day]).join(', ')+' · '+hour(window.start)+'–'+hour(window.end) +
            (spec.remoteDays ? ' · дома по '+spec.remoteDays.map(day=>weekdays[day]).join(', ') : '')));
        const sign = id && id !== career ? confirm(career,'Сменить работу',{type:'career_hire',career})
          : button(id === career ? 'Текущий контракт' : 'Подписать договор',()=>send({type:'career_hire',career}),Boolean(shift || id===career || state.activeShifts[role]));
        sign.dataset.hire = career;
        card.append(sign);
        const list = node('ol','','career-ranks');
        for (const [name,pay] of spec.roles) list.append(node('li',name+' · '+formatRub(pay)));
        card.append(list); section.append(card);
      }
    } else {
      const spec = CAREERS[id], p = person.progress[id]!;
      const hero = block(spec.icon+' '+spec.employer,spec.roles[p.rank][0]+' · '+formatRub(spec.roles[p.rank][1])+' за полную смену');
      hero.classList.add('career-hero');
      hero.append(node('p','Репутация '+p.reputation+'% · Опыт '+p.experience+' · Смены '+p.shifts),
        node('small','Последняя продуктивность '+p.productivity+'% · Поручения '+p.duties));
      const work = p.workplace;
      const trustName = id==='it' ? 'Надёжность команды' : id==='detail' ? 'Доверие клиентов'
        : id==='marketing' ? 'Доверие агентства' : 'Доверие посетителей';
      hero.append(node('small',trustName+' '+(work?.trust??50)+'% · Нерешённые вопросы '+(work?.backlog??0)+
        ' · Улучшения '+(work?.improvements??0)));
      if ((work?.backlog??0) >= 3) hero.append(node('small',
        'На следующей смене может прийти отдельное поручение по разбору накопившихся вопросов.'));
      section.append(hero);
      if (shift) {
        const current = block(shift.mode === 'remote' ? 'Алина работает из дома' : 'Смена идёт',
          'До '+hour(shift.endsAt)+' · поручений выполнено '+shift.completed+' · пропущено '+shift.missed+
          (shift.completed ? ' · качество работы '+Math.round(shift.score/shift.completed)+'%' : ''));
        current.append(taskCard(state,role,send,device()),button('Закрыть рабочее окно',close),
          button('Взять дополнительный час',()=>send({type:'career_overtime'}),
            shift.overtime || now<shift.regularEnd-90 || now>=shift.regularEnd || p.reputation<55),
          confirm('leave','Уйти досрочно',{type:'career_leave'}));
        section.append(current);
      } else {
        const next = nextCareerShift(id,now,person.lastDay);
        const today = shiftWindow(id,dayOf(now));
        const allowed = today.open && person.lastDay<today.day && now>=today.start && now<=today.end-60 &&
          !state.activeShifts[role] && (today.mode!=='remote'||state.world.places[role]==='home');
        const card = block('График',at(next.start)+'–'+hour(next.end)+' · '+(next.mode==='remote'?'удалённо':'на месте'));
        card.append(node('small','Первые 30 отработанных минут без оплаты при раннем уходе. Опоздание свыше 30 минут снижает репутацию.'),
          button(today.mode==='remote'?'Начать из дома':'Отправиться на смену',()=>{if(send({type:'career_start'})) close();},!allowed),
          confirm('resign','Уволиться',{type:'career_resign'}));
        section.append(card);
      }
      const rules = promotionNeeds(state,role,id,p);
      const promotion = block('Продвижение',p.rank<4 ? spec.roles[p.rank+1][0]+' · '+formatRub(spec.roles[p.rank+1][1]) : 'Высшая должность');
      if (p.rank < 4) {
        for (const rule of rules.missing) promotion.append(node('small','• '+(PROGRAMS[rule]?.name ?? rule)));
        if (!rules.missing.length) promotion.append(node('small',p.evaluation?'Оценка руководителя пройдена':'В следующую смену доступна оценка руководителя'));
        promotion.append(button('Подать заявку',()=>send({type:'career_promote'}),Boolean(shift || rules.missing.length || !p.evaluation)));
        const profile = state.education.characters[role];
        const options = rules.recommendations.map(key=>MATERIAL_BY_ID.get(key)).filter(item=>item!==undefined);
        const suggestion = rules.missing.length && options.find(item=>
          item.min<=skillRank(profile.xp[item.skill]).level && (item.program && rules.missing.includes(item.program) ||
            item.certificate && rules.missing.includes(item.certificate) || !item.price && educationalXP(item,role,profile)>0));
        if (suggestion) promotion.append(button('К обучению · '+suggestion.title,()=>education(suggestion.id)));
      }
      section.append(promotion);
      if (id==='clinic') section.append(block('Игровая квалификация · Клинический практикум',
        p.clinicModules+'/'+CLINIC_MODULES.length+' модулей с наставником. Модули открываются после качественно отработанных смен.'));
      if (id==='detail') orderCards(section,p);
      if (p.campaign) section.append(block('Последняя кампания',formatRub(p.campaign.budget)+' · охват '+p.campaign.reach+
        ' · взаимодействия '+p.campaign.engagement+' · заявки '+p.campaign.leads));
      if (p.clinic) section.append(block('Учебная карточка №'+p.clinic.reference,
        'Наблюдений '+p.clinic.observations+' · '+(p.clinic.reviewed?'проверена наставником':'требуется сверка')));
      for (const story of CAREER_STORIES[id]) {
        const entry = p.stories[story.id];
        if (entry) section.append(block(story.title,'Выполнено этапов '+entry.stage+'/'+story.events.length));
      }
      const staff = block('Команда');
      for (const contact of spec.staff) staff.append(node('p',contact.name+' · '+contact.position+'. '+contact.approach));
      section.append(staff);
    }
    root.replaceChildren(section);
    root.scrollTop = scroll;prior=signature;
  }
  return { render, open(section?:'products'|'salon'|'studio'){prior='';confirmed='';offerFilter='available';careerExpanded.clear();historyCareer=undefined;page='projects';clientView=false;productView=section==='products';salonView=section==='salon';studioView=section==='studio';studioNameDraft=undefined;expandedMarket=undefined;salonPortfolioPage=0;salonPortfolioQuery='';} };
}
