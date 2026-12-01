import {prependIcon} from './uiIcons';
import {careerMaterialOwner,CAREER_SKILLS} from './shared/careerCurriculum';
import { electronicsModel } from "./shared/electronics";
import {
  CLASS_WINDOW, certificateName, SKILLS, SKILL_IDS, educationalXP, materialRepeatFactor, missingKnowledge, nextClassSlots, rankTitle, skillRank, talent,
  type EducationCommand, type EducationProfile, type LearningChannel, type SkillId, type StudyMaterial,
} from './shared/education';
import { careerStudyRecommendation,COURSE_STAGES, examIncluded,specialtyStudyNeed, EDUCATION_GOALS, GOAL_NAMES, MATERIALS, MATERIAL_BY_ID, PROGRAMS, SKILL_GOALS,
  SKILL_GOAL_LEVELS } from './shared/educationCatalog';
import { formatRub } from './shared/economy';
import { clockAt, clockLabel, gameMinutes } from './shared/life';
import { serviceAvailable } from './shared/services';
import type { CharacterId, GameState } from './shared/protocol';

export type EducationView = 'overview' | 'record' | LearningChannel;
const views: Record<EducationView, string> = {
  overview: 'Навыки', tv: 'Телевидение', book: 'Книги', academy: 'Академия знаний', practice: 'Практика',
  center: 'Очные курсы', exam: 'Аттестация', record: 'Мой прогресс',
};
const tabNames: Record<EducationView, string> = {
  overview: 'Навыки', tv: 'ТВ', book: 'Книги', academy: 'Академия', practice: 'Практика',
  center: 'Курсы', exam: 'Экзамены', record: 'Прогресс',
};
const date = (minute: number) => clockLabel(clockAt(minute));

function node<K extends keyof HTMLElementTagNameMap>(tag: K, value = '', className = '') {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  if (className) element.className = className;
  return element;
}
function button(label: string, activate: () => void, disabled = false) {
  const control = node('button', label, 'education-button');
  control.type = 'button';
  control.disabled = disabled;
  control.addEventListener('click', activate);
  return control;
}
function bar(value: number, maximum: number) {
  const progress = node('progress');
  progress.setAttribute('aria-label', 'Прогресс навыка');
  progress.max = maximum || 1;
  progress.value = maximum ? value : 1;
  return progress;
}

export function educationAppointments(state: GameState, role: CharacterId) {
  return Object.entries(state.education.characters[role].enrollments).flatMap(([id, row]) =>
    row.dates.slice(row.attended).map((at, i) => ({ at, id, title: MATERIAL_BY_ID.get(id)!.title, lesson: row.attended + i + 1 })))
    .sort((a, b) => a.at - b.at);
}

export function createEducationUI(root: HTMLElement, submit: (command: EducationCommand) => boolean,
  close: () => void, travelToCenter: () => boolean) {
  let page: EducationView = 'overview';
  let scope:'career'|'general'='career';
  let expanded:string|undefined;
  let filter:'current'|'all'|'owned'='current';
  let initialized=false;
  let careerSkill:SkillId|undefined;
  let skill: SkillId = 'logic';
  let detail = false;
  let selectedRoom: string | undefined;
  let requestedMaterial: string | undefined;
  let previous = '';
  let feedback = '';
  const slotSelection = new Map<string, number>();
  const journalExpanded=new Set<string>();

  function render(state: GameState, role: CharacterId) {
    if(!initialized){initialized=true;if(!requestedMaterial&&!selectedRoom&&scope==='career')skill=role==='alina'?'practical':'technology';}
    const profile = state.education.characters[role], now = gameMinutes(state.clock), place = state.world.places[role];
    const hasInternet = serviceAvailable(state.billing, 'internet', now);
    const signature = JSON.stringify([role,page, scope,filter,expanded,careerSkill,skill, detail, selectedRoom, feedback, state.money, place, hasInternet,
      profile, state.education.licenses, (page === 'center' || page === 'record') && Math.floor(now / 15)]);
    if (signature === previous) return;
    previous = signature;
    const scroll = root.scrollTop;
    const section = node('section', '', 'education-panel');
    const change = (next: EducationView) => {
      page = next; detail = false; selectedRoom = undefined; feedback = '';expanded=undefined;filter='current';
      root.scrollTop = 0; render(state, role);
    };
    const send = (command: EducationCommand) => {
      if (!submit(command)) return;
      if (command.type === 'study') close();
    };
    const hero=node('header','','education-hero');
    hero.append(node('h2',role==='alina'?'Обучение Алины':'Обучение Влада'),node('p',scope==='career'?(role==='alina'?'Реконструкция волос и развитие салона':'Вайб-кодинг и разработка игр'):'Общие навыки и повседневное развитие'));
    section.append(hero);
    const modes=node('nav','','education-scope');
    for(const [id,label] of [['career','Моя профессия'],['general','Общие навыки']] as const){const b=button(label,()=>{scope=id;careerSkill=undefined;skill=id==='career'?(role==='alina'?'practical':'technology'):'cooking';change('overview');});b.dataset.educationScope=id;b.setAttribute('aria-current',scope===id?'page':'false');modes.append(b);}section.append(modes);
    const tabs = node('nav', '', 'education-tabs');
    tabs.setAttribute('aria-label', 'Разделы образования');
    for (const [key, label] of Object.entries(views)) {
      if(scope==='career'&&['tv','book'].includes(key))continue;
      const tab = button(key==='overview'?'Главная':tabNames[key as EducationView], () => {careerSkill=undefined;change(key as EducationView);});
      tab.setAttribute('aria-label', label);
      tab.dataset.educationTab = key;prependIcon(tab,key==='tv'?'tv':key==='book'?'book':key==='overview'?'home':'chart','blue');
      tab.setAttribute('aria-current', key === page ? 'page' : 'false');
      tabs.append(tab);
    }
    section.append(tabs);
    const level = (id: SkillId) => skillRank(profile.xp[id]);
    const selected = level(skill);

    if (feedback) {
      const notice = node('p', feedback, 'education-feedback');
      notice.setAttribute('role', 'status');
      section.append(notice);
    }
    const inScope=(item:StudyMaterial)=>scope==='career'?careerMaterialOwner(item)===role:!careerMaterialOwner(item)||filter==='owned'&&careerMaterialOwner(item)!==role;
    const owned=(item:StudyMaterial)=>!!(profile.enrollments[item.id]||state.education.licenses.includes(item.id)||profile.studied[item.id]?.minutes||profile.studied[item.id]?.completions);
    const relevant=(item:StudyMaterial)=>{const l=level(item.skill).level,enrollment=profile.enrollments[item.id];if(l<item.min)return false;if(item.certificate)return !profile.certificates.includes(item.certificate);if(item.program&&profile.programs.includes(item.program))return false;if(item.channel==='center')return enrollment?enrollment.attended<enrollment.dates.length:l<item.max;return educationalXP(item,role,profile)>0||!!profile.studied[item.id]?.minutes;};
    const openMaterial=(item:StudyMaterial)=>{careerSkill=undefined;skill=item.skill;scope=careerMaterialOwner(item)===role?'career':'general';page=item.channel;expanded=item.id;requestedMaterial=item.id;filter='all';selectedRoom=undefined;previous='';render(state,role);};
    if(page==='overview'&&scope==='career'){
      const recommended=MATERIALS.filter(i=>inScope(i)&&relevant(i)&&['academy','practice'].includes(i.channel)&&(i.channel!=='academy'||hasInternet)&&(!i.price||owned(i)||state.money>=i.price)&&educationalXP(i,role,profile)>0).sort((a,b)=>Number(b.skill===skill)-Number(a.skill===skill)||Number(!!profile.studied[b.id]?.minutes)-Number(!!profile.studied[a.id]?.minutes)||Number(!!a.price)-Number(!!b.price)||Number(!!profile.studied[a.id]?.completions)-Number(!!profile.studied[b.id]?.completions));
      const progress=node('article','','education-card');progress.append(node('h3','Профильные навыки'));
      for(const id of CAREER_SKILLS[role]){const rank=level(id);const b=button(SKILLS[id][0]+' '+SKILLS[id][1]+' · '+rank.level+'/20',()=>{skill=id;careerSkill=id;change(id===(role==='alina'?'practical':'technology')?'practice':'academy');});b.append(bar(rank.current,rank.next));progress.append(b);}
      const next=node('article','','education-card');next.append(node('h3','Что изучить сейчас?'));
      for(const item of recommended.slice(0,3))next.append(button(item.title+' · +'+educationalXP(item,role,profile)+' XP',()=>openMaterial(item)));
      if(!recommended.length)next.append(node('p','Профильные материалы текущих уровней освоены. Проверь практику и развитие дополнительных навыков.'));
      section.append(next);
      const schedule=educationAppointments(state,role).filter(row=>careerMaterialOwner(MATERIAL_BY_ID.get(row.id)!)===role);
      if(schedule.length){const card=node('article','','education-card');card.append(node('h3','Ближайшее занятие'),node('p',schedule[0].title+' · '+date(schedule[0].at)),button('Открыть запись',()=>openMaterial(MATERIAL_BY_ID.get(schedule[0].id)!)));section.append(card);}
      section.append(progress,button('Все очные курсы',()=>change('center')),button('Сертификаты и аттестации',()=>change('exam')));
    } else if (page === 'overview') {
      const hero = node('header', '', 'education-hero');
      hero.append(node('h2', 'Навыки и развитие'),
        node('p', SKILL_IDS.filter(id => talent(role, id)).map(id => SKILLS[id][1]).join(' и ') + ' · склонность +10% XP'));
      section.append(hero);
      const cards = node('div', '', 'education-grid');
      for (const id of SKILL_IDS) {
        const rank = level(id), [icon, name] = SKILLS[id];
        const label = button(icon + ' ' + name, () => {
          skill = id; detail = true; root.scrollTop = 0; render(state, role);
        });
        label.dataset.skill = id;
        label.append(node('small', 'Уровень ' + rank.level + '/20'), bar(rank.current, rank.next));
        cards.append(label);
      }
      section.append(cards);
      if (detail) {
        const card = node('article', '', 'education-card');
        card.append(node('h3', SKILLS[skill][1] + ' · ' + rankTitle(selected.level)),
          node('p', SKILLS[skill][2]), node('p', profile.xp[skill] + ' XP всего' +
            (selected.next ? ' · до следующего уровня ' + (selected.next - selected.current) + ' XP' : ' · максимальный уровень')));
        const next = MATERIALS.find(item => inScope(item)&&item.skill === skill && item.min > selected.level && item.channel === 'book');
        if (next) card.append(node('small', 'Уровень ' + next.min + ' откроет «' + next.title + '»'));
        const recommended=careerStudyRecommendation(role,profile,skill);
        if(recommended&&careerMaterialOwner(recommended)===role)card.append(button('Профильное обучение · '+recommended.title,()=>openMaterial(recommended)));
        const methods = node('div', '', 'education-controls');
        for (const mode of ['tv', 'book', 'academy', 'practice', 'center'] as const)
          methods.append(button(views[mode], () => change(mode)));
        card.append(methods); section.append(card);
        const target = SKILL_GOAL_LEVELS.find(value => value > selected.level);
        if (target) {
          const id = skill + '-' + target;
          card.append(button(profile.goals.includes(id) ? 'Снять цель · уровень ' + target : 'Поставить цель · уровень ' + target,
            () => send({ type: 'education_goal', id })));
        }
      }
      const aim = detail?skill:profile.goals.filter(id => !profile.achievements.includes(id)).map(id => SKILL_GOALS.get(id)?.skill).find(Boolean);
      const options = [...SKILL_IDS].sort((a, b) => Number(b === aim) - Number(a === aim) || profile.xp[a] - profile.xp[b]);
      const available = MATERIALS.filter(item => inScope(item) && !item.price && !item.program &&
        (item.channel === 'book' || item.channel === 'practice' || item.channel === 'tv' || item.channel === 'academy' && hasInternet) &&
        educationalXP(item, role, profile) > 0);
      const recommendation = options.map(id => available.find(item => item.skill === id && item.channel === 'book') ??
        available.find(item => item.skill === id)).find(Boolean);
      if (recommendation) {
        const card = node('article', '', 'education-card');
        card.append(node('h3', 'Что изучить дальше?'), node('p', recommendation.title),
          button('Открыть · ' + views[recommendation.channel], () => { skill = recommendation.skill; change(recommendation.channel); }));
        section.append(card);
      }
    } else if (page === 'record') {
      section.append(node('h2', 'Цели и учебный журнал'));
      const goals = node('details', '', 'education-card');goals.open=journalExpanded.has('goals');goals.ontoggle=()=>{if(goals.open)journalExpanded.add('goals');else journalExpanded.delete('goals');};goals.append(node('summary','Учебные цели · '+profile.goals.length+' выбрано'));
      for (const id of new Set([...EDUCATION_GOALS, ...profile.goals, ...profile.achievements])) {
        const achieved = profile.achievements.includes(id);
        goals.append(button((achieved ? '✓ ' : profile.goals.includes(id) ? '★ ' : '☆ ') + GOAL_NAMES[id],
          () => send({ type: 'education_goal', id }), achieved));
      }
      section.append(goals);
      const achievements = node('details', '', 'education-card');achievements.open=journalExpanded.has('achievements');achievements.ontoggle=()=>{if(achievements.open)journalExpanded.add('achievements');else journalExpanded.delete('achievements');};achievements.append(node('summary','Программы и сертификаты · '+(profile.programs.length+profile.certificates.length)));

      for (const [id, program] of Object.entries(PROGRAMS)) {
        if(scope==='career')continue;
        if (profile.programs.includes(id)) achievements.append(node('p', '✓ ' + program.name));
        else {
          const lesson = MATERIAL_BY_ID.get('program:' + id)!;
          achievements.append(button(program.name, () => { skill = lesson.skill; change('academy'); }));
        }
      }
      for (const id of profile.certificates.filter(id=>scope==='career'?id===(role==='alina'?'hair-educator':'network-dev'):true)) achievements.append(node('p', '🏅 ' + certificateName(id)));
      achievements.append(button('К аттестациям', () => change('exam')));
      section.append(achievements);
      for (const [id, row] of Object.entries(profile.enrollments)) {
        const item = MATERIAL_BY_ID.get(id)!;
        if (!row.dates.length) continue;
        section.append(node('p', item.title + ' · ' + row.attended + '/' + row.dates.length +
          (row.attended < row.dates.length ? ' · ' + date(row.dates[row.attended]) : ' · завершён'), 'education-card'));
      }
      const history=node('details','','education-card');history.open=journalExpanded.has('history');history.ontoggle=()=>{if(history.open)journalExpanded.add('history');else journalExpanded.delete('history');};history.append(node('summary','История обучения · '+profile.events.length));
      for (const event of [...profile.events].reverse().slice(0, 18))
        history.append(node('p', date(event.at) + ' · ' + event.title + (event.xp ? ' · +' + event.xp + ' XP' : ''), 'education-event'));
      section.append(history);
    } else {
      section.append(node('h2', views[page]));
      const picker = node('select');
      picker.setAttribute('aria-label', 'Направление обучения');
      if(scope==='career'){const all=node('option','Все профильные навыки');all.value='';picker.append(all);}
      for (const id of (scope==='career'?CAREER_SKILLS[role]:SKILL_IDS)) {
        const option = node('option', SKILLS[id][1] + ' · ' + level(id).level);
        option.value = id; picker.append(option);
      }
      if(![...picker.options].some(o=>o.value===skill))skill=role==='alina'?'practical':'technology';
      picker.value = scope==='career'?(careerSkill??''):skill;
      picker.addEventListener('change', () => { if(scope==='career')careerSkill=(picker.value||undefined) as SkillId|undefined;else skill = picker.value as SkillId;expanded=undefined;filter='current';root.scrollTop=0; render(state, role); });
      section.append(picker);
      const filters=node('nav','','education-scope');for(const [id,label] of [['current','По уровню'],['owned','Мои'],['all','Все']] as const){const b=button(label,()=>{filter=id;expanded=undefined;render(state,role);});b.dataset.educationFilter=id;b.setAttribute('aria-current',filter===id?'page':'false');filters.append(b);}section.append(filters);
      if (page === 'academy' && !hasInternet)
        section.append(node('p', 'Для занятий в Академии нужен оплаченный домашний интернет.', 'education-feedback'));
      const archived = [...MATERIAL_BY_ID.values()].filter(item => item.retired && item.channel === page &&
        item.skill === skill && (state.education.licenses.includes(item.id) ||
          Boolean(profile.studied[item.id]?.completions || profile.studied[item.id]?.minutes)));
      const pool=[...MATERIALS,...archived].filter(item=>inScope(item)&&item.channel===page&&(scope==='career'?(!careerSkill||item.skill===careerSkill):item.skill===skill)&&(!selectedRoom||item.station===selectedRoom||selectedRoom==='reception'));
      const items=pool.filter(item=>filter==='all'||filter==='owned'&&owned(item)||filter==='current'&&(relevant(item)||owned(item)&&!!profile.enrollments[item.id]&&profile.enrollments[item.id].attended<profile.enrollments[item.id].dates.length));
      items.sort((a,b)=>Number(!!profile.studied[b.id]?.minutes)-Number(!!profile.studied[a.id]?.minutes)||Number(relevant(b))-Number(relevant(a))||a.min-b.min||Number(!!a.price)-Number(!!b.price));
      for(const item of items){
        const full=expanded===item.id;
        const card=node('article','','education-card education-compact');card.dataset.material=item.id;
        const rank=level(item.skill).level,rec=profile.studied[item.id],enr=profile.enrollments[item.id];
        let xp=item.channel==='center'?rank>=item.min&&rank<item.max?Math.round(item.xp*(1+talent(role,item.skill)/100)):0:educationalXP(item,role,profile);
        if(item.channel==='tv')xp=Math.round(xp*(1+electronicsModel(state,role,'tv').study/100));
        const status=enr&&item.channel==='center'?enr.attended===enr.dates.length?'Курс завершён':'Запись '+enr.attended+'/'+enr.dates.length:item.certificate&&profile.certificates.includes(item.certificate)?'Сертификат получен':rank<item.min?'Нужен уровень '+item.min:rec?.minutes?'Можно продолжить':item.channel==='exam'?'Аттестация':xp>0?'+'+xp+' XP':'Без нового опыта';
        const toggle=button(item.title,()=>{expanded=full?undefined:item.id;render(state,role);if(expanded)root.querySelector('[data-material="'+CSS.escape(item.id)+'"]')?.scrollIntoView({block:'nearest'});});toggle.dataset.educationMaterialToggle=item.id;toggle.setAttribute('aria-expanded',String(full));card.append(toggle,node('small',SKILLS[item.skill][1]+' · '+status+' · '+(owned(item)?'Мой материал':item.price?formatRub(examIncluded(profile,item)?0:item.price):'Бесплатно')));
        if(full){const details=materialCard(item,profile,state,role,rank,now,send,!hasInternet);details.removeAttribute('data-material');card.append(details);}
        section.append(card);
      }
      if(!items.length){section.append(node('p',filter==='owned'?'Здесь пока нет купленных или начатых занятий.':'Нет материалов с новым опытом для текущего уровня.'),button('Показать все уровни',()=>{filter='all';render(state,role);}));}
      if(scope==='career'&&page==='exam')section.append(node('p','Общие аттестации доступны в разделе «Общие навыки».'));

    }
    root.replaceChildren(section);
    root.scrollTop = scroll;
    if (requestedMaterial) {
      const card = section.querySelector<HTMLElement>('[data-material="' + CSS.escape(requestedMaterial) + '"]');
      if (card) root.scrollTop += card.getBoundingClientRect().top - root.getBoundingClientRect().top - 12;
      requestedMaterial = undefined;
    }
  }
  function materialCard(item: StudyMaterial, profile: EducationProfile, state: GameState, role: CharacterId, level: number,
    now: number, send: (command: EducationCommand) => void, noInternet: boolean) {
    const record = profile.studied[item.id], course = item.channel === 'center', exam = item.channel === 'exam';
    const enrollment = profile.enrollments[item.id];
    const bought = course || exam ? Boolean(enrollment) : state.education.licenses.includes(item.id);
    const feeIncluded = examIncluded(profile,item);
    const fee = feeIncluded ? 0 : item.price;
    let xp = course && level >= item.min && level < item.max
      ? Math.round(item.xp * (1 + talent(role, item.skill) / 100)) : educationalXP(item, role, profile);
    if(item.channel==="tv")xp=Math.round(xp*(1+electronicsModel(state,role,"tv").study/100));
    const card = node('article', '', 'education-card');
    card.dataset.material = item.id;
    card.append(node('h3', item.title + (item.retired ? ' · Архив' : '')), node('p', item.description),
      node('small', (item.author ? item.author + ' · ' : '') + 'Уровни ' + item.min + '–' +
        (exam ? 20 : item.max - 1) + ' · ' + item.minutes + ' игровых мин' + (exam ? '' : ' · +' + xp + ' XP')));
    if(item.secondary&&xp>0)card.append(node('small','Дополнительно: '+SKILLS[item.secondary][1]+' +'+Math.round(xp*.15)+' XP'));
    if(!exam&&xp===0)card.append(node('small',level<item.min?'Пока закрыто: нужен уровень '+item.min:level>=item.max?'Уровень выше программы: опыт не начисляется':'Лимит опыта за повторения исчерпан'));
    if (record?.completions && !course && !exam) card.append(node('small', 'Завершено: ' + record.completions +
      ' · следующее повторение ' + Math.round(100 * materialRepeatFactor(item, record.completions)) + '%'));
    if (record?.minutes) card.append(node('small', 'Сохранено ' + Math.round(record.minutes / item.minutes * 100) + '%'),
      bar(record.minutes, item.minutes));
    if (item.channel === 'book' && record?.completions) card.append(node('small', '✓ Изучено'));
    const need = item.program ? missingKnowledge(profile, PROGRAMS[item.program].requirement) : [];
    const specialtyNeed=specialtyStudyNeed(profile,item);if(specialtyNeed)need.push(specialtyNeed);
    if (need.length) card.append(node('small', 'Требуется: ' + need.map(id => MATERIAL_BY_ID.get(id)?.title ?? id).join(', ')));
    if (item.program && profile.programs.includes(item.program)) {
      card.append(node('small', '✓ Программа освоена')); return card;
    }
    if (exam && profile.certificates.includes(item.certificate!)) {
      card.append(node('small', '✓ Сертификат получен')); return card;
    }
    if (exam) card.append(node('small', feeIncluded ? 'Аттестация включена в завершённый курс' : 'Очная проверка знаний · ' + formatRub(fee)));
    const controls = node('div', '', 'education-controls');
    const due = enrollment?.dates[enrollment.attended];
    if (course) {
      card.append(node('small', (enrollment?.attended ?? 0) + '/' + item.sessions + ' очных занятий · ' +
        formatRub(item.price)));
      const stages=item.id==='center:professional:alina-foundation-course'?['Диагностика и консультация','Выбор и согласование ухода','Контроль результата']:item.id==='center:professional:vlad-foundation-course'?['Постановка задачи','Логика и изменения','Мобильная приёмка']:COURSE_STAGES;
      for (const [i, stage] of stages.entries()) {
        const at = enrollment?.dates[i];
        card.append(node('small', (enrollment && i < enrollment.attended ? '✓ ' : '') + stage +
          (at === undefined ? '' : ' · ' + date(at))));
      }
      if (enrollment && due === undefined) {
        card.append(node('small', '✓ Курс завершён')); return card;
      }
      if(due!==undefined&&due>now)card.append(node('small','Следующее занятие: '+date(due)+' · приезжайте к началу'));
      if(due!==undefined&&now>=due&&now<due+CLASS_WINDOW)card.append(node('small','Можно начать сейчас · окно посещения до '+date(due+CLASS_WINDOW)));
      if (due !== undefined && due + CLASS_WINDOW <= now)
        card.append(node('small', 'Занятие пропущено. Выбери новое время начала.'));
      const slots = nextClassSlots(now);
      const chooser = node('select');
      chooser.setAttribute('aria-label', 'Время начала курса');
      for (const at of slots) {
        const option = node('option', date(at)); option.value = String(at); chooser.append(option);
      }
      const selected = slotSelection.get(item.id);
      if (selected !== undefined && slots.includes(selected)) chooser.value = String(selected);
      chooser.addEventListener('change', () => slotSelection.set(item.id, Number(chooser.value)));
      if(!enrollment&&level<item.min)card.append(node('small','Для записи нужен уровень '+item.min));
      if(!enrollment&&state.money<fee)card.append(node('small','Не хватает '+formatRub(fee-state.money)));
      controls.append(chooser, button(enrollment ? 'Перенести' : 'Записаться · ' + formatRub(fee), () =>
        send({ type: enrollment ? 'education_reschedule' : 'education_buy', id: item.id, slot: Number(chooser.value) }),
      level < item.min || !enrollment && state.money < fee || slots.length===0));
      if (enrollment && !enrollment.attended && due !== undefined && due > now)
        controls.append(button('Отменить с возвратом', () => send({ type: 'education_cancel', id: item.id })));
    } else if (!bought && item.price) {
      controls.append(button((exam ? 'Записаться · ' : 'Купить доступ · ') + formatRub(fee), () =>
        send({ type: 'education_buy', id: item.id }), level < item.min || state.money < fee || need.length>0));
    } else card.append(node('small', bought ? '✓ Доступ оплачен' : 'Бесплатно'));
    const correctPlace = state.world.places[role] === (course || exam ? 'education' : 'home');
    if (correctPlace && (bought || !item.price)) {
      const inWindow = !course || (due !== undefined && now >= due && now < due + CLASS_WINDOW);
      const control = button(course ? 'Начать занятие' : exam ? 'Сдать аттестацию'
        : record?.minutes ? 'Продолжить' : xp===0&&!exam?'Повторить без XP':'Начать', () => send({ type: 'study', material: item.id }),
      !inWindow || level < item.min || need.length > 0 || (item.channel === 'academy' && noInternet));
      control.dataset.study = item.id;
      controls.append(control);
    } else if (!correctPlace && bought && (exam || course && due !== undefined && now >= due && now < due + CLASS_WINDOW)) {
      controls.append(button('Поехать в «Потенциал»', () => { if (travelToCenter()) close(); }));
    } else if (!correctPlace && (bought || !item.price)) {
      card.append(node('small', course || exam ? 'Занятие проходит в центре «Потенциал»' : 'Занятие доступно дома'));
    }
    card.append(controls);
    return card;
  }
  return {
    render,
    open(view: EducationView = 'overview', room?: string, materialId?: string, skillId?:SkillId) {
      journalExpanded.clear();page = view; detail = false; feedback = ''; previous = ''; selectedRoom = room;initialized=false;careerSkill=undefined;expanded=materialId;filter=materialId?'all':'current';scope=skillId||view==='tv'||view==='book'?'general':'career';
      if(skillId){skill=skillId;initialized=true;detail=true;}
      requestedMaterial = materialId;
      const material = materialId && MATERIAL_BY_ID.get(materialId);
      if (material){skill=material.skill;scope=careerMaterialOwner(material)?'career':'general';initialized=true;}
      if (room === 'lab') skill = 'technology';
      else if (room === 'workshop') skill = 'practical';
      else if (room === 'classroom') skill = 'communication';
    },
    feedback(message: string) { feedback = message; previous = ''; },
  };
}
