import {CAREER_MATERIALS,CAREER_QUESTIONS,careerMaterialOwner} from './careerCurriculum';
import { SKILL_IDS, SKILLS, type KnowledgeRequirement, type LearningChannel, type SkillId, type StudyMaterial } from './education';
import {SPECIALTY_MATERIALS,SPECIALTY_QUESTIONS,SPECIALIZATIONS,isSpecialty,specialtyPrepared} from './professionalSpecialties';
import {educationalXP,type EducationProfile} from './education';
import type {CharacterId} from './protocol';
import {PROFESSIONAL_MATERIALS,PROFESSIONAL_QUESTIONS} from './professionalEducation';
import { CHALLENGES } from './educationChallenges';

type Topic = [name: string, description: string, prompt: string, choices: [string, string, string]];
export const TOPICS: Record<SkillId, Topic[]> = {
  logic: [
    ['Признаки и выводы', 'Разбираем, какие выводы действительно следуют из условий задачи.', 'Все квадраты — прямоугольники. Что следует из этого?', ['Любой квадрат — прямоугольник', 'Любой прямоугольник — квадрат', 'Фигуры равны по площади']],
    ['Сетки и исключения', 'Работаем с таблицами условий и исключаем несовместимые варианты.', 'В списке А, Б, В. А исключено, Б несовместимо с условием. Что осталось?', ['Б', 'В', 'А и В']],
    ['Вероятность в быту', 'Различаем независимые испытания и зависимые события.', 'Монету подбросили дважды. Первый раз выпал орёл. Вероятность орла во второй раз?', ['1/4', 'Всегда орёл', '1/2']],
    ['Проверка гипотез', 'Подбираем наблюдения, которые способны опровергнуть гипотезу.', 'Как проверить утверждение «все упаковки одинаковы»?', ['Найти хотя бы одну отличающуюся', 'Посчитать только первую', 'Спросить автора']],
    ['Модели решений', 'Проверяем, устойчиво ли решение к изменению исходных допущений.', 'Цена ресурса неточна. Как проверить устойчивость плана?', ['Убрать цену из плана', 'Сравнить исходы при нескольких ценах', 'Увеличить число строк']],
  ],
  creativity: [
    ['Цвет и форма', 'Делаем заметную композицию с одним ясным акцентом.', 'Как выделить важный элемент плаката?', ['Контрастом', 'Одинаковым цветом всего', 'Спрятать его в угол']],
    ['Эскизы и варианты', 'Переводим идеи в черновики и сравниваем их до детализации.', 'Зачем делать несколько быстрых эскизов?', ['Чтобы увеличить размер файла', 'Чтобы сравнить разные решения', 'Чтобы обойти проверку']],
    ['Визуальный ритм', 'Строим ритм повторением элементов и осмысленными паузами.', 'Что создаёт читаемый ритм?', ['Случайный шум', 'Сплошной блок без разрывов', 'Повторение с продуманными вариациями']],
    ['Серия и стиль', 'Собираем серию материалов с общей палитрой и правилами.', 'Что связывает работы в одну серию?', ['Повторяемые визуальные правила', 'Одинаковое имя автора без общих решений', 'Разные форматы файлов']],
    ['Редактура проекта', 'Проверяем дизайн на аудитории и уточняем смысл по обратной связи.', 'Что улучшит учебную схему после теста на читателях?', ['Добавить украшения без обратной связи', 'Переработать места, где читатели путаются', 'Убрать пояснения к трудным шагам']],
  ],
  communication: [
    ['Слушание', 'Учимся уточнять намерения и пересказывать договорённость.', 'Как проверить, что ты понял собеседника?', ['Кратко повторить смысл и уточнить', 'Повторить свой аргумент', 'Закончить разговор']],
    ['Ясный запрос', 'Отделяем желаемый результат, сроки и ограничения.', 'Какой запрос легче выполнить?', ['Сделай всё как-нибудь', 'Пришли список из трёх вариантов к пятнице', 'Ты всё понял']],
    ['Обратная связь', 'Привязываем замечания к наблюдаемым фактам.', 'Что делает обратную связь полезной?', ['Оценка личности', 'Молчание о проблеме', 'Конкретное наблюдение и следующий шаг']],
    ['Переговоры', 'Ищем интересы сторон и формулируем проверяемые договорённости.', 'С чего начать, когда два плана конфликтуют?', ['Уточнить приоритеты обеих сторон', 'Пообещать выполнить оба без проверки', 'Сразу обвинить другую сторону']],
    ['Фасилитация', 'Помогаем группе сравнить предложения и закончить встречу решением.', 'Что фиксируют в конце рабочей встречи?', ['Только имена присутствующих', 'Решение, ответственного и срок', 'Все реплики дословно']],
  ],
  technology: [
    ['Файлы и данные', 'Упорядочиваем файлы и проверяем, что копия открывается.', 'Чем проверяется резервная копия?', ['Восстановлением тестового файла', 'Размером ярлыка', 'Цветом папки']],
    ['Формулы и таблицы', 'Практикуем относительные и абсолютные ссылки.', 'Какая ссылка не меняется при копировании формулы?', ['A1', '$A$1', 'A:A без фиксации']],
    ['Отладка по шагам', 'Изолируем причину ошибки и проверяем изменяемую часть отдельно.', 'Ошибка появляется только на пустом поле. Что проверить сначала?', ['Всех пользователей', 'Размер окна', 'Обработку пустого значения']],
    ['Обмен данными', 'Согласуем формат, поля и проверку входных записей.', 'Что делает импорт таблицы надёжнее?', ['Проверка полей и понятные сообщения об ошибках', 'Удаление заголовков', 'Заполнение случайными значениями']],
    ['Надёжность проекта', 'Собираем план проверки отказов и восстановления.', 'Что проверить перед выпуском изменения формата сохранений?', ['Цвет кнопки сохранения', 'Миграцию старых данных и откат', 'Только новый пустой файл']],
  ],
  organization: [
    ['Список и приоритет', 'Выделяем ближайшее важное действие и его срок.', 'Что поставить первым в плане?', ['Важную задачу с близким сроком', 'Случайную задачу', 'Самую длинную при любом сроке']],
    ['Привычки и календарь', 'Размещаем задачи в реальных окнах с запасом времени.', 'Как оставить запас между делами?', ['Планировать их на одну минуту', 'Вписать буфер в расписание', 'Убрать длительности']],
    ['Зависимости', 'Отделяем параллельные задачи от тех, что обязаны идти по порядку.', 'Черновик нужен для редакторской проверки. Что раньше?', ['Проверка', 'Оба этапа завершаются одновременно', 'Черновик']],
    ['Ресурсы проекта', 'Проверяем, кто и когда доступен, прежде чем обещать срок.', 'У двух задач один исполнитель. Что пересмотреть?', ['Нагрузку и очередность', 'Название календаря', 'Цвет заметок']],
    ['План при сбоях', 'Готовим меры на случай задержек и понятные условия пересмотра.', 'Как подготовиться к возможной задержке поставки?', ['Считать её невозможной', 'Подготовить запасной сценарий и точку проверки', 'Обещать более ранний срок']],
  ],
  attention: [
    ['Наблюдения', 'Отделяем то, что заметили, от догадки об увиденном.', 'Какая запись описывает наблюдение?', ['Дверь была открыта', 'Её наверняка открыли нарочно', 'Так всегда бывает']],
    ['Сверка списков', 'Сравниваем записи по уникальным признакам и находим повторы.', 'Каким полем лучше сверять заказы с одинаковой суммой?', ['Цвет строки', 'Уникальный номер заказа', 'Позиция на экране']],
    ['Контрольные признаки', 'Выбираем несколько независимых способов подтвердить запись.', 'Два похожих имени. Как убедиться, что найдена нужная карточка?', ['Взять первую', 'Сравнить длину имени', 'Сверить дополнительный идентификатор']],
    ['Источники улик', 'Проверяем независимость и происхождение наблюдений.', 'Две копии одного письма — это сколько независимых источников?', ['Один', 'Два', 'Три']],
    ['Аудит деталей', 'Создаём понятный порядок проверки сложного документа.', 'Как системно найти ошибку в отчёте?', ['Просмотреть только заголовок', 'Идти по контрольному списку и перепроверять исключения', 'Отключить сортировку']],
  ],
  cooking: [
    ['Подготовка кухни', 'Выбираем чистые инструменты и готовим продукты до работы.', 'Что сделать после разделки сырой курицы?', ['Вымыть руки, доску и нож', 'Той же доской нарезать готовый салат', 'Просто вытереть нож']],
    ['Температура и время', 'Сравниваем способы нагрева и признаки готовности.', 'Как надёжно проверить готовность мяса?', ['По цвету тарелки', 'Термометром для пищи', 'По количеству специй']],
    ['Баланс вкуса', 'Проверяем вкус небольшими порциями и планируем подачу.', 'Как исправить блюдо, прежде чем добавлять больше приправ?', ['Добавить всё сразу', 'Не пробовать вообще', 'Попробовать небольшую порцию']],
    ['Меню на компанию', 'Рассчитываем порции, очередность и время подачи.', 'С чего начать подготовку нескольких блюд к одной подаче?', ['Составить порядок по времени приготовления', 'Открыть все упаковки сразу', 'Начать только с украшений']],
    ['Кухонный процесс', 'Планируем повторяемость, запасы и контроль качества.', 'Что улучшает повторяемость рецепта?', ['Менять единицы измерения каждый раз', 'Записывать вес продуктов, температуру и время', 'Записывать только название']],
  ],
  fitness: [
    ['Разминка и движение', 'Планируем плавное начало тренировки и регулярные перерывы.', 'С чего разумно начать занятие?', ['С лёгкой разминки', 'С максимальной нагрузки', 'Пропустить подготовку']],
    ['Координация', 'Практикуем контролируемые движения и постепенное усложнение.', 'Как осваивать новое движение?', ['Максимально быстро сразу', 'Сначала медленно и с контролем', 'Делать только тяжёлый вариант']],
    ['Последовательность', 'Разделяем тренировку на подготовку, основную часть и отдых.', 'Когда стоит сделать паузу в упражнении?', ['Только после таймера', 'Никогда', 'Когда заметно теряется контроль движения']],
    ['Журнал тренировок', 'Проверяем, какая нагрузка помогает постепенно развивать навык.', 'Какие записи полезны для сравнения занятий?', ['Длительность, нагрузка и самочувствие', 'Только цвет обуви', 'Только название упражнения']],
    ['Программа подготовки', 'Сочетаем нагрузку, повторение и восстановление на длинном отрезке.', 'Чем полезен постепенный рост нагрузки?', ['Всегда исключает отдых', 'Позволяет сохранять качество движения', 'Убирает необходимость в плане']],
  ],
  practical: [
    ['Измерения и крепёж', 'Подбираем инструмент и сверяем длину до нарезки.', 'Когда перепроверяют размер детали?', ['До реза', 'После выбрасывания детали', 'Только при покраске']],
    ['Порядок сборки', 'Читаем схему и собираем узлы до окончательной затяжки.', 'Зачем сначала наживить все крепления?', ['Чтобы выкинуть лишние', 'Чтобы выровнять детали перед затяжкой', 'Чтобы не читать схему']],
    ['Причины поломки', 'Изолируем узел и проверяем его без случайной замены деталей.', 'Как найти источник люфта?', ['Заменить всё подряд', 'Игнорировать нагрузку', 'Проверять крепления по одному']],
    ['Допуски и образцы', 'Сверяем зазоры и проверяем предварительный образец.', 'Что проверить перед изготовлением серии?', ['Посадку тестовой детали', 'Только количество коробок', 'Лишь цвет инструкции']],
    ['Приёмка работы', 'Проверяем изделие по заранее определённым условиям.', 'Что показывает успешную приёмку стеллажа?', ['Новый ярлык на упаковке', 'Соответствие размерам и устойчивость при расчётной нагрузке', 'Количество инструментов']],
  ],
};

const series = ['Загадки разума', 'Мастерская идей', 'Искусство диалога', 'Мир технологий', 'Время под контролем',
  'Заметь детали', 'Готовим правильно', 'Движение с умом', 'Мастер на все руки'];
const authors = ['Ирина Лаврова', 'Нина Белова', 'Ольга Романова', 'Евгений Лисин', 'Мария Ветрова',
  'Андрей Косов', 'Вера Сомова', 'Эльвира Орлова', 'Антон Полев'];
const xp = [69, 158, 285, 480, 750];
// Study time is measured in GAME minutes (one game minute lasts two real seconds).
// Keep a long-term 20-level journey without hard daily XP limits: paid content is
// substantially more efficient, while independent free paths remain available.
const pacedMinutes = (channel: LearningChannel, base: number, price: number) =>
  Math.round(base * (channel === 'center' ? 2.5 : channel === 'exam' ? 2 : price ? 8 : 12));
// Hidden legacy entries remain loadable so older purchases and bookmarks survive.
const materials: StudyMaterial[] = [];
const archivedMaterials: StudyMaterial[] = [];

for (const [index, skill] of SKILL_IDS.entries()) {
  for (const [tier, [topic, description]] of TOPICS[skill].entries()) {
    const min = tier * 4, max = min + 4;
    const base = { skill, min, max, description };
    const question = skill + ':' + tier;
    const entry = (channel: LearningChannel, title: string, minutes: number, points: number, price = 0,
      details: Partial<StudyMaterial> = {}, retired = false) => (retired ? archivedMaterials : materials).push({
      ...base, channel, title, minutes: pacedMinutes(channel, minutes, price), xp: Math.round(points * xp[tier]), price,
      ...(retired ? { retired: true } : {}),
      id: channel + ':' + question + (price && channel !== 'center' ? ':plus' : ''), ...details,
    });
    entry('tv', series[index] + ' · ' + topic, 8 + tier * 2, .78, 0, { series: series[index] });
    entry('tv', series[index] + ' · Разбор «' + topic + '»', 8 + tier, 1.22, 420 + tier * 660, { series: series[index] });
    entry('book', topic + ' · Самоучитель', 15 + tier * 4, 1.13, 0, { author: authors[index] }, tier >= 2);
    entry('book', topic + ' · Сборник разборов', 15 + tier * 3, 1.63, 560 + tier * 920, { author: authors[index] }, tier < 2);
    entry('academy', 'Урок · ' + topic, 9 + tier * 2, 1.05, 0, { question });
    entry('academy', 'Проект · ' + topic, 9 + tier * 2, 1.63, 950 + tier * 1550, { question });
    entry('practice', 'Практикум · ' + topic, 9 + tier * 2, .86, 0, { question }, true);
    entry('practice', 'Тренировка решения · ' + topic, 14 + tier * 2, 1.18, 0,
      { id: 'practice:' + question + ':drill', question, description: 'Разбери задачу и проверь решение по шагам. ' + description }, true);
    entry('practice', 'Самостоятельный проект · ' + topic, 20 + tier * 3, 1.45, 0,
      { id: 'practice:' + question + ':project', question, description: 'Примени тему к самостоятельной работе и сверь ключевой результат. ' + description });
    entry('center', 'Потенциал · ' + topic, 14 + tier * 3, 1.90, [5200, 8500, 15500, 33000, 54000][tier],
      { sessions: 3, question, station: (['technology', 'logic', 'attention'].includes(skill) ? 'lab'
        : ['practical', 'cooking', 'fitness'].includes(skill) ? 'workshop' : 'classroom') });
  }
  materials.push({
    id: 'exam:' + skill, title: 'Аттестация · ' + SKILLS[skill][1], description: 'Реши учебный кейс и подтверди владение основами.',
    channel: 'exam', skill, min: 8, max: 20, minutes: pacedMinutes('exam', 12, 1150), xp: 0, price: 1150,
    station: 'classroom', question: skill + ':2', certificate: skill,
  });
}

export const PROGRAMS: Record<string, { name: string; description: string; requirement: KnowledgeRequirement }> = {
  tablica: { name: 'ТаблицаПро', description: 'Проверяемые таблицы, ссылки и формулы.',
    requirement: { skills: { technology: 4, logic: 2 }, modules: ['academy:technology:0'] } },
  design: { name: 'ДизайнДеск', description: 'Цифровая композиция и подготовка серии материалов.',
    requirement: { skills: { creativity: 4, technology: 2 }, modules: ['academy:creativity:0'] } },
  plan: { name: 'ПланМастер', description: 'Планирование задач и зависимостей проекта.',
    requirement: { skills: { organization: 4, communication: 2 }, modules: ['academy:organization:0'] } },
  audit: { name: 'Сверка', description: 'Контроль записей и работа с дубликатами.',
    requirement: { skills: { attention: 4, technology: 2 }, modules: ['academy:attention:0'] } },
};
for (const [program, spec] of Object.entries(PROGRAMS)) {
  const skill = Object.keys(spec.requirement.skills!)[0] as SkillId;
  materials.push({ id: 'program:' + program, title: spec.name, description: spec.description,
    channel: 'academy', skill, min: 4, max: 8, minutes: pacedMinutes('academy', 16, 0), xp: 110, price: 0, question: skill + ':1', program });
  materials.push({ id: 'program:' + program + ':guided', title: spec.name + ' · практикум с примерами',
    description: spec.description + ' Разбор готового примера помогает быстрее пройти итоговое упражнение.',
    channel: 'academy', skill, min: 4, max: 8, minutes: pacedMinutes('academy', 11, 2700), xp: 150, price: 2700, question: skill + ':1', program });
}
materials.push(...PROFESSIONAL_MATERIALS,...SPECIALTY_MATERIALS,...CAREER_MATERIALS);
export const MATERIALS: readonly StudyMaterial[] = materials;
export const MATERIAL_BY_ID: ReadonlyMap<string, StudyMaterial> =
  new Map([...archivedMaterials, ...materials].map(item => [item.id, item]));
export function examIncluded(profile:EducationProfile,item:StudyMaterial){
 if(item.channel!=='exam')return false;
 if(isSpecialty(item.certificate)){const row=profile.enrollments[SPECIALIZATIONS[item.certificate].course];return !!row&&row.attended===row.dates.length;}
 return Object.entries(profile.enrollments).some(([id,row])=>{const other=MATERIAL_BY_ID.get(id);return other?.channel==='center'&&other.skill===item.skill&&other.min>=item.min&&!id.startsWith('center:professional:')&&row.attended===row.dates.length;});
}
export function specialtyStudyNeed(profile:EducationProfile,item:StudyMaterial){
 return isSpecialty(item.certificate)&&!specialtyPrepared(profile,item.certificate)?'Изучи бесплатную профильную теорию, заверши профильный курс или получи общий сертификат навыка':undefined;
}
export const ACTIVE_MATERIAL_COUNT = materials.length;
export const ARCHIVED_MATERIAL_COUNT = archivedMaterials.length;
export const EDUCATION_GOALS = ['first-book', 'skill-5', 'first-program', 'first-course', 'first-certificate', 'three-skills', 'expert'] as const;
export const SKILL_GOAL_LEVELS = [5, 10, 15, 20] as const;
export const SKILL_GOALS = new Map(SKILL_IDS.flatMap(skill => SKILL_GOAL_LEVELS.map(level =>
  [skill + '-' + level, { skill, level }] as const)));
export const GOAL_NAMES: Record<string, string> = {
  'first-book': 'Изучить первый учебник', 'skill-5': 'Развить навык до уровня 5',
  'first-program': 'Освоить программу', 'first-course': 'Завершить очный курс', 'first-certificate': 'Получить сертификат',
  'three-skills': 'Развить три навыка до уровня 5', expert: 'Достичь уровня эксперта',
  ...Object.fromEntries([...SKILL_GOALS].map(([id, { skill, level }]) => [id, SKILLS[skill][1] + ' · достичь ' + level + ' уровня'])),
};
// Each skill has five themes and four different checks per theme.
const originalAnswers = [0, 1, 2, 0, 1] as const;
export function studyQuestion(id: string) {
  if(Object.hasOwn(CAREER_QUESTIONS,id))return CAREER_QUESTIONS[id];
  if(id.startsWith('professional:'))return Object.hasOwn(PROFESSIONAL_QUESTIONS,id)?PROFESSIONAL_QUESTIONS[id]:Object.hasOwn(SPECIALTY_QUESTIONS,id)?SPECIALTY_QUESTIONS[id]:undefined;
  const [skill, tierRaw, variantRaw = '0'] = id.split(':');
  const tier = Number(tierRaw), variant = Number(variantRaw);
  if (!SKILL_IDS.includes(skill as SkillId) || !Number.isInteger(tier) || tier < 0 || tier >= 5 ||
      !Number.isInteger(variant) || variant < 0 || variant > 3) return undefined;
  const row = TOPICS[skill as SkillId][tier];
  if (variant === 0) return { prompt: row[2], choices: row[3], answer: originalAnswers[tier],
    explanation: row[1] };
  const caseStudy = CHALLENGES[skill as SkillId]?.[tier]?.[variant - 1];
  return caseStudy ? { prompt: caseStudy[0], choices: caseStudy[1],
    answer: caseStudy[2], explanation: caseStudy[3] } : undefined;
}
export const studyAnswer = (id: string) => studyQuestion(id)?.answer;
export const COURSE_STAGES = ['Теория и вводный случай', 'Практика под руководством', 'Итоговая работа'] as const;
export function studyQuestions(item: StudyMaterial, lesson = 0): string[] {
  if (!item.question) return [];
  const key = item.question;
  if(key.startsWith('professional:')&&item.channel==='practice')return Array.from({length:3},(_,i)=>key+':'+((i+lesson)%3));
  if(key.startsWith('professional:'))return item.channel==='exam'?[key+':0',key+':1',key+':2']:item.channel==='center'?[key+':'+lesson*2,key+':'+(lesson*2+1)]:[key+':0',key+':1'];
  if (item.channel === 'exam') return [`${item.skill}:2:1`, `${item.skill}:3:2`, `${item.skill}:4:3`];
  if (item.channel === 'center') {
    if (lesson === 0) return [key + ':0', key + ':1'];
    if (lesson === 1) return [key + ':1', key + ':2'];
    return [key + ':2', key + ':3'];
  }
  if (item.channel === 'practice')
    return Array.from({ length: 3 }, (_, index) => key + ':' + ((lesson + index + 1) % 4));
  if (item.channel === 'academy')
    return item.price ? [key + ':2', key + ':3'] : [key + ':0', key + ':1'];
  return [];
}

/** Career links must never send a salon owner to a software lesson (or vice versa). */
export function careerStudyRecommendation(role:CharacterId,profile:EducationProfile,skill:SkillId,practiceOnly=false){
 const eligible=MATERIALS.filter(m=>m.skill===skill&&!m.price&&(practiceOnly?m.channel==='practice':['academy','practice'].includes(m.channel))&&educationalXP(m,role,profile)>0);
 return eligible.filter(m=>careerMaterialOwner(m)===role).sort((a,b)=>Number(!!profile.studied[b.id]?.minutes)-Number(!!profile.studied[a.id]?.minutes)||Number(!!profile.studied[a.id]?.completions)-Number(!!profile.studied[b.id]?.completions)||Number(b.channel==='academy')-Number(a.channel==='academy'))[0]??eligible.find(m=>!careerMaterialOwner(m));
}
