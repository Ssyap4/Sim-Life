import type {Contract} from './flagship';
export const EXPANDED_CONTRACTS:Contract[]=[
 {
  "id": "portfolio-web",
  "owner": "vlad",
  "client": "Ателье «Нить»",
  "title": "Портфолио ателье",
  "brief": "Галерея работ, цены и понятная запись с телефона.",
  "pay": 7200,
  "days": 2,
  "unlock": 0,
  "stages": [
   {
    "title": "Структура каталога",
    "job": "vibeSite"
   },
   {
    "title": "Мобильная галерея",
    "job": "vibeSite"
   }
  ]
 },
 {
  "id": "delivery-bot",
  "owner": "vlad",
  "client": "Пекарня «Тепло»",
  "title": "Бот предзаказов",
  "brief": "Бронирование выпечки, уведомление об остатках и выдаче.",
  "pay": 8400,
  "days": 2,
  "unlock": 1,
  "stages": [
   {
    "title": "Сценарии заказа",
    "job": "vibeBot"
   },
   {
    "title": "Проверка отмен и остатков",
    "job": "automation"
   }
  ]
 },
 {
  "id": "mobile-audit",
  "owner": "vlad",
  "client": "Клуб «Пульс»",
  "title": "Мобильная оптимизация",
  "brief": "Устранить медленную загрузку и неудобные кнопки.",
  "pay": 10800,
  "days": 3,
  "unlock": 1,
  "stages": [
   {
    "title": "Анализ проблем",
    "job": "gameFix"
   },
   {
    "title": "Исправления интерфейса",
    "job": "vibeSite"
   },
   {
    "title": "Проверка производительности",
    "job": "automation"
   }
  ]
 },
 {
  "id": "budget-app",
  "owner": "vlad",
  "client": "Команда «Баланс»",
  "title": "Семейный бюджет",
  "brief": "Категории расходов, накопления, экспорт отчёта.",
  "pay": 14800,
  "days": 3,
  "unlock": 2,
  "stages": [
   {
    "title": "Прототип бюджета",
    "job": "vibeSite"
   },
   {
    "title": "Расчёт и хранение",
    "job": "automation"
   },
   {
    "title": "Проверка операций",
    "job": "gameFix"
   }
  ]
 },
 {
  "id": "pet-game",
  "owner": "vlad",
  "client": "Команда «Хвостик»",
  "title": "Игра про питомцев",
  "brief": "Игровая петля ухода, реакции питомцев и сохранения.",
  "pay": 17600,
  "days": 4,
  "unlock": 3,
  "stages": [
   {
    "title": "Игровая петля",
    "job": "gameFix"
   },
   {
    "title": "Поведение питомцев",
    "job": "gameFix"
   },
   {
    "title": "Сохранения",
    "job": "automation"
   },
   {
    "title": "Мобильное тестирование",
    "job": "gameFix"
   }
  ]
 },
 {
  "id": "crm-service",
  "owner": "vlad",
  "client": "Сервис «Мастер»",
  "title": "CRM для мастерской",
  "brief": "Клиенты, статусы заказов, расписание и история.",
  "pay": 20500,
  "days": 4,
  "unlock": 4,
  "stages": [
   {
    "title": "Проектирование карточек",
    "job": "vibeSite"
   },
   {
    "title": "Обработка заказов",
    "job": "automation"
   },
   {
    "title": "Уведомления",
    "job": "vibeBot"
   },
   {
    "title": "Сдача и тесты",
    "job": "gameFix"
   }
  ]
 },
 {
  "id": "coop-game",
  "owner": "vlad",
  "client": "Студия «Дуэт»",
  "title": "Кооперативный прототип",
  "brief": "Два игрока, общая сессия и устойчивое состояние.",
  "pay": 24500,
  "days": 5,
  "unlock": 5,
  "stages": [
   {
    "title": "Схема общей сессии",
    "job": "automation"
   },
   {
    "title": "Прототип взаимодействий",
    "job": "gameFix"
   },
   {
    "title": "Проверка переподключения",
    "job": "gameFix"
   },
   {
    "title": "Приёмочная сборка",
    "job": "gameFix"
   }
  ]
 },
 {
  "id": "release-support",
  "owner": "vlad",
  "client": "Команда «Горизонт»",
  "title": "Подготовка игрового релиза",
  "brief": "Приёмочные тесты, исправления, инструкции и стабильная сборка.",
  "pay": 28000,
  "days": 5,
  "unlock": 6,
  "stages": [
   {
    "title": "Список рисков",
    "job": "automation"
   },
   {
    "title": "Исправление блокеров",
    "job": "gameFix"
   },
   {
    "title": "Тестирование телефонов",
    "job": "gameFix"
   },
   {
    "title": "Документация релиза",
    "job": "vibeSite"
   }
  ]
 },
 {
  "id": "care-budget",
  "owner": "alina",
  "client": "Дарья",
  "title": "Консультация с ограниченным бюджетом",
  "brief": "Обсудить приоритеты, ожидания и доступный домашний косметический уход.",
  "pay": 6900,
  "days": 2,
  "unlock": 0,
  "stages": [
   {
    "title": "Анкета клиента",
    "job": "hairConsult"
   },
   {
    "title": "Памятка по приоритетам",
    "job": "hairConsult"
   }
  ]
 },
 {
  "id": "care-curly",
  "owner": "alina",
  "client": "Виктория",
  "title": "Консультация для волнистых волос",
  "brief": "Обсудить желаемый внешний вид, привычки и комфорт ухода.",
  "pay": 8100,
  "days": 2,
  "unlock": 1,
  "stages": [
   {
    "title": "Цели и история ухода",
    "job": "hairConsult"
   },
   {
    "title": "Персональная памятка",
    "job": "hairConsult"
   }
  ]
 },
 {
  "id": "care-bridal",
  "owner": "alina",
  "client": "София",
  "title": "Подготовка образа к событию",
  "brief": "Согласовать ожидания и время консультации без рискованных обещаний.",
  "pay": 10600,
  "days": 3,
  "unlock": 1,
  "stages": [
   {
    "title": "Обсуждение образа",
    "job": "hairConsult"
   },
   {
    "title": "План консультаций",
    "job": "hairConsult"
   },
   {
    "title": "Финальное согласование",
    "job": "hairConsult"
   }
  ]
 },
 {
  "id": "care-repeat",
  "owner": "alina",
  "client": "Елена",
  "title": "Повторная консультация",
  "brief": "Сравнить заметки клиента, удовлетворённость и удобство ухода.",
  "pay": 14100,
  "days": 3,
  "unlock": 2,
  "stages": [
   {
    "title": "Сбор обратной связи",
    "job": "hairConsult"
   },
   {
    "title": "Обновление памятки",
    "job": "hairConsult"
   },
   {
    "title": "Контрольная встреча",
    "job": "hairConsult"
   }
  ]
 },
 {
  "id": "care-workshop",
  "owner": "alina",
  "client": "Школа «Контур»",
  "title": "Практикум для начинающих",
  "brief": "Игровые кейсы общения, ожиданий и профессионального сервиса.",
  "pay": 17300,
  "days": 4,
  "unlock": 3,
  "stages": [
   {
    "title": "Учебные цели",
    "job": "hairLesson"
   },
   {
    "title": "Карточки ситуаций",
    "job": "hairLesson"
   },
   {
    "title": "Разбор вопросов",
    "job": "hairConsult"
   },
   {
    "title": "Проверка понимания",
    "job": "hairLesson"
   }
  ]
 },
 {
  "id": "care-salon-quality",
  "owner": "alina",
  "client": "Студия «Лён»",
  "title": "Стандарт клиентского сервиса",
  "brief": "Анкеты, история визитов, информирование и обработка обратной связи.",
  "pay": 19800,
  "days": 4,
  "unlock": 4,
  "stages": [
   {
    "title": "Аудит клиентских карточек",
    "job": "hairConsult"
   },
   {
    "title": "Стандарт консультации",
    "job": "hairLesson"
   },
   {
    "title": "Учебные ситуации",
    "job": "hairLesson"
   },
   {
    "title": "Итоговый разбор",
    "job": "hairConsult"
   }
  ]
 },
 {
  "id": "care-mentoring",
  "owner": "alina",
  "client": "Мастер Полина",
  "title": "Индивидуальное наставничество",
  "brief": "Подготовить учебные кейсы, наблюдение и последовательную обратную связь.",
  "pay": 23500,
  "days": 5,
  "unlock": 5,
  "stages": [
   {
    "title": "Цели обучения",
    "job": "hairConsult"
   },
   {
    "title": "Учебные кейсы",
    "job": "hairLesson"
   },
   {
    "title": "Обратная связь",
    "job": "hairConsult"
   },
   {
    "title": "Финальная работа",
    "job": "hairLesson"
   }
  ]
 },
 {
  "id": "care-academy",
  "owner": "alina",
  "client": "Академия «Аура»",
  "title": "Расширенная авторская программа",
  "brief": "Серия занятий, методические материалы и контроль качества общения с клиентом.",
  "pay": 27000,
  "days": 5,
  "unlock": 6,
  "stages": [
   {
    "title": "Учебный план",
    "job": "hairLesson"
   },
   {
    "title": "Материалы курса",
    "job": "hairLesson"
   },
   {
    "title": "Клиентские ситуации",
    "job": "hairConsult"
   },
   {
    "title": "Итоговая обратная связь",
    "job": "hairLesson"
   }
  ]
 }
];
export type IncidentChoice={label:string;quality:number;cost:number;extraMinutes:number;extraHours:number;payPercent:number;feedback:string};
export type Incident={prompt:string;choices:IncidentChoice[]};
export const INCIDENTS:Record<string,Incident>={
 "portfolio-web": {
  "prompt": "Фотографии пришли огромными файлами.",
  "choices": [
   {
    "label": "Уменьшить изображения и сохранить качество",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Уменьшить изображения и сохранить качество.",
    "extraHours": 0
   },
   {
    "label": "Оставить исходники для премиальной галереи",
    "quality": -4,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Оставить исходники для премиальной галереи.",
    "extraHours": 0
   },
   {
    "label": "Согласовать отдельный архив с заказчиком",
    "quality": 2,
    "cost": 150,
    "extraMinutes": 180,
    "payPercent": 4,
    "feedback": "Заказчик согласовал: Согласовать отдельный архив с заказчиком.",
    "extraHours": 0
   }
  ]
 },
 "delivery-bot": {
  "prompt": "Клиент хочет добавить оплату в бот до запуска.",
  "choices": [
   {
    "label": "Оставить оплату при получении",
    "quality": 1,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Оставить оплату при получении.",
    "extraHours": 0
   },
   {
    "label": "Сделать дополнительный оплачиваемый модуль",
    "quality": 6,
    "cost": 900,
    "extraMinutes": 1440,
    "payPercent": 14,
    "feedback": "Заказчик согласовал: Сделать дополнительный оплачиваемый модуль.",
    "extraHours": 1
   },
   {
    "label": "Согласовать ручное подтверждение заказа",
    "quality": 2,
    "cost": 0,
    "extraMinutes": 240,
    "payPercent": 2,
    "feedback": "Заказчик согласовал: Согласовать ручное подтверждение заказа.",
    "extraHours": 0
   }
  ]
 },
 "mobile-audit": {
  "prompt": "На старом телефоне тормозит новый экран.",
  "choices": [
   {
    "label": "Сократить декоративные элементы",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": -2,
    "feedback": "Заказчик согласовал: Сократить декоративные элементы.",
    "extraHours": 0
   },
   {
    "label": "Дополнительно протестировать разные устройства",
    "quality": 8,
    "cost": 500,
    "extraMinutes": 360,
    "payPercent": 3,
    "feedback": "Заказчик согласовал: Дополнительно протестировать разные устройства.",
    "extraHours": 1
   },
   {
    "label": "Сделать лёгкий режим по умолчанию",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Сделать лёгкий режим по умолчанию.",
    "extraHours": 0
   }
  ]
 },
 "budget-app": {
  "prompt": "Заказчик просит совместный доступ для двух пользователей.",
  "choices": [
   {
    "label": "Оставить один профиль в первой версии",
    "quality": 0,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Оставить один профиль в первой версии.",
    "extraHours": 0
   },
   {
    "label": "Добавить совместный доступ отдельным модулем",
    "quality": 7,
    "cost": 1200,
    "extraMinutes": 1440,
    "payPercent": 15,
    "feedback": "Заказчик согласовал: Добавить совместный доступ отдельным модулем.",
    "extraHours": 1
   },
   {
    "label": "Согласовать совместный экспорт без онлайн-доступа",
    "quality": 3,
    "cost": 0,
    "extraMinutes": 360,
    "payPercent": 2,
    "feedback": "Заказчик согласовал: Согласовать совместный экспорт без онлайн-доступа.",
    "extraHours": 0
   }
  ]
 },
 "pet-game": {
  "prompt": "Тестировщики просят больше реакций питомцев.",
  "choices": [
   {
    "label": "Отложить новые реакции до обновления",
    "quality": 0,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Отложить новые реакции до обновления.",
    "extraHours": 0
   },
   {
    "label": "Добавить набор реакций с отдельной проверкой",
    "quality": 7,
    "cost": 850,
    "extraMinutes": 720,
    "payPercent": 8,
    "feedback": "Заказчик согласовал: Добавить набор реакций с отдельной проверкой.",
    "extraHours": 1
   },
   {
    "label": "Улучшить самые заметные реакции",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 180,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Улучшить самые заметные реакции.",
    "extraHours": 0
   }
  ]
 },
 "crm-service": {
  "prompt": "Сотрудники ведут старую таблицу и боятся потерять записи.",
  "choices": [
   {
    "label": "Оставить старый архив доступным",
    "quality": 2,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Оставить старый архив доступным.",
    "extraHours": 0
   },
   {
    "label": "Добавить проверяемый импорт",
    "quality": 8,
    "cost": 1100,
    "extraMinutes": 720,
    "payPercent": 10,
    "feedback": "Заказчик согласовал: Добавить проверяемый импорт.",
    "extraHours": 1
   },
   {
    "label": "Согласовать перенос только активных заказов",
    "quality": 3,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": -4,
    "feedback": "Заказчик согласовал: Согласовать перенос только активных заказов.",
    "extraHours": 0
   }
  ]
 },
 "coop-game": {
  "prompt": "Два игрока одновременно забирают один предмет.",
  "choices": [
   {
    "label": "Временно ограничить спорное действие",
    "quality": -3,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": -5,
    "feedback": "Заказчик согласовал: Временно ограничить спорное действие.",
    "extraHours": 0
   },
   {
    "label": "Добавить серверную проверку и регрессию",
    "quality": 9,
    "cost": 700,
    "extraMinutes": 720,
    "payPercent": 5,
    "feedback": "Заказчик согласовал: Добавить серверную проверку и регрессию.",
    "extraHours": 1
   },
   {
    "label": "Переработать подтверждение взаимодействия",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 360,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Переработать подтверждение взаимодействия.",
    "extraHours": 1
   }
  ]
 },
 "release-support": {
  "prompt": "Накануне релиза предложили новую механику.",
  "choices": [
   {
    "label": "Сохранить согласованный объём",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Сохранить согласованный объём.",
    "extraHours": 0
   },
   {
    "label": "Перенести дату и отдельно протестировать механику",
    "quality": 1,
    "cost": 950,
    "extraMinutes": 1440,
    "payPercent": 10,
    "feedback": "Заказчик согласовал: Перенести дату и отдельно протестировать механику.",
    "extraHours": 1
   },
   {
    "label": "Выпустить её позднее отдельным обновлением",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Выпустить её позднее отдельным обновлением.",
    "extraHours": 0
   }
  ]
 },
 "care-budget": {
  "prompt": "Дарья просит дорогую программу, хотя бюджет ограничен.",
  "choices": [
   {
    "label": "Сохранить бюджет и выбрать приоритет",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Сохранить бюджет и выбрать приоритет.",
    "extraHours": 0
   },
   {
    "label": "Подготовить дополнительное сравнение вариантов",
    "quality": 3,
    "cost": 200,
    "extraMinutes": 180,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Подготовить дополнительное сравнение вариантов.",
    "extraHours": 1
   },
   {
    "label": "Согласовать поэтапный план без лишних покупок",
    "quality": 6,
    "cost": 0,
    "extraMinutes": 360,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Согласовать поэтапный план без лишних покупок.",
    "extraHours": 0
   }
  ]
 },
 "care-curly": {
  "prompt": "Виктория меняет цель: хочет сохранить естественную волну.",
  "choices": [
   {
    "label": "Уточнить цель и оставить исходную памятку как архив",
    "quality": 0,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Уточнить цель и оставить исходную памятку как архив.",
    "extraHours": 0
   },
   {
    "label": "Подготовить новую индивидуальную памятку",
    "quality": 7,
    "cost": 250,
    "extraMinutes": 360,
    "payPercent": 4,
    "feedback": "Заказчик согласовал: Подготовить новую индивидуальную памятку.",
    "extraHours": 1
   },
   {
    "label": "Предложить два варианта для обсуждения",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 180,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Предложить два варианта для обсуждения.",
    "extraHours": 0
   }
  ]
 },
 "care-bridal": {
  "prompt": "Дата события внезапно стала ближе.",
  "choices": [
   {
    "label": "Ограничиться согласованной консультацией",
    "quality": 0,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Ограничиться согласованной консультацией.",
    "extraHours": 0
   },
   {
    "label": "Подготовить дополнительную встречу",
    "quality": 6,
    "cost": 300,
    "extraMinutes": 0,
    "payPercent": 5,
    "feedback": "Заказчик согласовал: Подготовить дополнительную встречу.",
    "extraHours": 1
   },
   {
    "label": "Согласовать короткий план с реалистичными ожиданиями",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": -3,
    "feedback": "Заказчик согласовал: Согласовать короткий план с реалистичными ожиданиями.",
    "extraHours": 0
   }
  ]
 },
 "care-repeat": {
  "prompt": "Клиентка не смогла придерживаться прежней памятки.",
  "choices": [
   {
    "label": "Упростить рекомендации",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Упростить рекомендации.",
    "extraHours": 0
   },
   {
    "label": "Подготовить подробную индивидуальную памятку",
    "quality": 3,
    "cost": 300,
    "extraMinutes": 360,
    "payPercent": 3,
    "feedback": "Заказчик согласовал: Подготовить подробную индивидуальную памятку.",
    "extraHours": 1
   },
   {
    "label": "Выбрать вместе один приоритет",
    "quality": 6,
    "cost": 0,
    "extraMinutes": 180,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Выбрать вместе один приоритет.",
    "extraHours": 0
   }
  ]
 },
 "care-workshop": {
  "prompt": "Группа оказалась разного уровня подготовки.",
  "choices": [
   {
    "label": "Оставить базовую программу",
    "quality": 0,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Оставить базовую программу.",
    "extraHours": 0
   },
   {
    "label": "Подготовить отдельный продвинутый блок",
    "quality": 6,
    "cost": 500,
    "extraMinutes": 720,
    "payPercent": 8,
    "feedback": "Заказчик согласовал: Подготовить отдельный продвинутый блок.",
    "extraHours": 1
   },
   {
    "label": "Разделить примеры по сложности",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 360,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Разделить примеры по сложности.",
    "extraHours": 1
   }
  ]
 },
 "care-salon-quality": {
  "prompt": "Мастера считают новые анкеты слишком длинными.",
  "choices": [
   {
    "label": "Сократить анкету до обязательного минимума",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Сократить анкету до обязательного минимума.",
    "extraHours": 0
   },
   {
    "label": "Провести дополнительный разбор с командой",
    "quality": 7,
    "cost": 450,
    "extraMinutes": 720,
    "payPercent": 4,
    "feedback": "Заказчик согласовал: Провести дополнительный разбор с командой.",
    "extraHours": 1
   },
   {
    "label": "Разделить анкету на первичную и повторную",
    "quality": 6,
    "cost": 0,
    "extraMinutes": 360,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Разделить анкету на первичную и повторную.",
    "extraHours": 0
   }
  ]
 },
 "care-mentoring": {
  "prompt": "Ученица просит перейти к сложным кейсам раньше.",
  "choices": [
   {
    "label": "Сохранить учебную последовательность",
    "quality": 5,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Сохранить учебную последовательность.",
    "extraHours": 0
   },
   {
    "label": "Добавить проверяемый дополнительный модуль",
    "quality": 7,
    "cost": 500,
    "extraMinutes": 720,
    "payPercent": 6,
    "feedback": "Заказчик согласовал: Добавить проверяемый дополнительный модуль.",
    "extraHours": 1
   },
   {
    "label": "Предложить отдельный ознакомительный кейс",
    "quality": 4,
    "cost": 0,
    "extraMinutes": 180,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Предложить отдельный ознакомительный кейс.",
    "extraHours": 0
   }
  ]
 },
 "care-academy": {
  "prompt": "Академия просит дополнительные материалы для выпускников.",
  "choices": [
   {
    "label": "Оставить первоначальный пакет",
    "quality": 0,
    "cost": 0,
    "extraMinutes": 0,
    "payPercent": 0,
    "feedback": "Заказчик согласовал: Оставить первоначальный пакет.",
    "extraHours": 0
   },
   {
    "label": "Подготовить оплачиваемое дополнение",
    "quality": 7,
    "cost": 650,
    "extraMinutes": 720,
    "payPercent": 10,
    "feedback": "Заказчик согласовал: Подготовить оплачиваемое дополнение.",
    "extraHours": 1
   },
   {
    "label": "Согласовать краткий дополнительный материал",
    "quality": 3,
    "cost": 0,
    "extraMinutes": 360,
    "payPercent": 2,
    "feedback": "Заказчик согласовал: Согласовать краткий дополнительный материал.",
    "extraHours": 0
   }
  ]
 }
};
