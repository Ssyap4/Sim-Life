# Этап 134 · Жилая улица

Рабочая ветка `feat/residential-homes-134` основана на `b97fb432f742a9d9d8da81aca364c7e886377e5a` из `feat/pet-life-133`. Версия приложения 1.0.1. Этап представлен для проверки в отдельной ветке.

## Планировка

Улицу продлили на запад и восток от четырёх существующих участков. Общий тротуар, карманы парковки, дорожки из плит, адресные таблички, калитки, почтовые ящики и свет у входа связывают фасады. Старые дворы с грилями, посадками и скамьями сохранили свои привязки для фоновых жителей. Два места Соснового парка остались на восточной стороне дороги. Их площадка смещена к въезду в парк, чтобы припаркованные машины не перекрывали новый тротуар. Жилая улица соединяется с существующим районом пешком. Карманы у новых домов служат оформлением улицы и располагаются рядом с подъездной полосой.

| № | Владелец и идентификатор сцены | Архитектура и индивидуальные комнаты | Двор |
| --- | --- | --- | --- |
| 2 | Витёк · `residence-vityok` | Асимметричная двускатная крыша, компактная кухня, оливковый текстиль, комната со снаряжением и удочками | Мангал и простой уголок отдыха |
| 4 | Ксюша · `residence-ksyusha` | Крыша-бабочка, лавандовый фасад, гардеробная с одеждой, большое зеркало и столик для макияжа | Терраса с рейками и зеленью |
| 6 | Кузя · `residence-kuzya` | Односкатная крыша, графит и тёмное дерево, стол с двумя мониторами, инструменты и отдельный пост дронов | Пергола, диванчик и кальян |
| 8 | Юра · `residence-yura` | Пересечение двух скатов, семейная столовая на четверых, детская с кроваткой и игрушками, консоль и акустика | Семейный двор с барбекю |
| 10 | Мама Алины · `residence-alinaMom` | Вальмовая крыша, просторная кухня с двумя рабочими подходами, стол на четверых, чайная и место Верделла | Цветы, посадки и место для гриля |
| 12 | Соня · `residence-sonya` | Высокие скаты и дымоход, терракотовый текстиль, библиотека, кофемашина и свет для чтения | Терраса для чтения и кофе |
| 14 | Алиса · `residence-alisa` | Ломаная крыша, пудровая отделка, открытая кухня-гостиная, кофе, плед и туалетный столик | Цветники и столик на террасе |
| 16 | Ваня · `residence-vanya` | Плоская крыша, панорамное остекление, большой ТВ, открытая гостиная на компанию, кабинет с ноутбуком и спортивный инвентарь | Деревянный настил, пергола и парковочный карман |

В каждом доме есть прихожая, гостиная, кухня и столовая, спальня, санузел, индивидуальная комната и двор. Ширина, длина, входная ось, положение внутреннего простенка и ориентация комнат заданы отдельно. У Юры открыта сторона кухни, у Вани, Алисы, мамы Алины и Сони кухня-гостиная открыта с обеих сторон. Стулья ориентированы по стороне столешницы. То же направление используют точки посадки. Вместимость диванов от двух до трёх мест. Два места на террасе принадлежат отдельным точкам. Обеденные столы Юры, Вани и мамы Алины рассчитаны на четверых, остальные на двоих.

## Как зайти и подключить следующий этап

Доступ для осмотра использует существующий сервер без кодов и тестовую копию состояния. В карте района откройте «Тестовый осмотр жилых домов» и выберите дом. Можно также нажать на его калитку. Игрок проходит маршрут до точки подхода, затем сервер проверяет идентификатор двери, направление и расстояние. Для обратного пути доступны калитка и пункт «Выйти на жилую улицу». Если рядом Верделл на поводке, сначала отпустите его домой. Дома видны в обычной игре. Разработческий маршрут доступен на изолированном тестовом сервере.

```bash
git switch feat/residential-homes-134
npm ci
npm run build
residential_preview_data="$(mktemp -d)"
HOST=127.0.0.1 PORT=3179 SIM_LIFE_TEST_NO_CODES=1 SIM_LIFE_DATA_DIR="$residential_preview_data" npm start
```

Команды запуска предназначены для облачной машины. Клиент подключается к порту 3179. Новый тестовый дом получает 100 000 ₽. Для второго игрока откройте отдельный профиль браузера и выберите другую роль.

- `src/shared/residentialHomes.ts` использует постоянные `CloseContactId` и сопоставляет им адрес, стиль, навигацию и `ResidentialPlace`. Сервера и клиенты пользуются одними размерами стен, проёмов и мебели. `residentialPlan(place)` возвращает и архитектуру, и функциональные точки.
- `plan.sockets` содержит стабильные ID, комнату, предмет, высоту реальной поверхности, направление корпуса, подход и `reservationKey`. Отдельные места есть у диванов, столов, террас и кроватей. Также размечены ожидание у калитки, встреча у двери, выход, техника, готовка, три сантехнических предмета, гриль, кальян и место Верделла там, где они предусмотрены.
- Чтобы добавить посещения, используйте существующее присутствие конкретного игрока в `world.places`. Подключите реальное разрешение визита к проверке входа в `applyWorld`, сохранив проверку двери. Отдельная сессия может выбрать доступные точки по `action`, зарезервировать `reservationKey` в существующем механизме задач и построить маршрут до `approach`. При отмене, выходе или отключении освобождайте бронь. Значение `available` описывает геометрию, занятость определяет будущий сеанс.
- Для расписаний хозяев используйте существующие постоянные идентификаторы контактов и разрешайте появление через `NeighborPeople` в видимой игроку локации. Для приглашений, ухода и занятий используйте действующие проверки `guestVisits125`, серверные задачи и ограничения гостей. Интерьеры уже адресуют места по ID, поэтому социальным механикам достаточно выбирать точки и добавлять к ним фазу или анимацию.

## Отрисовка и владение ресурсами

- `NeighborhoodArt.ts` заменяет прежнюю сборку фасадов. Модели крыши, остекление и участки изготовлены процедурно из оригинальной геометрии, цветного стекла и фактур проекта. Упрощённые силуэты сохраняют форму крыши. Предметы двора и детальные фасады скрываются за существующим LOD. Старая система дверей видит те же имена петель.
- `ResidentialInterior.ts` строит выбранный дом в отдельной сцене. Он использует общие геометрии и отделки `ArtKit`, объединяет неподвижные детали, а контактные тени выводит одним инстансным мешем. Древесина и плитка получают небольшие процедурные текстуры. Для этапа не потребовались новые внешние GLB или текстуры для скачивания.
- Два тёплых светильника без карт теней включаются в сумерках. При верхней камере потолочные плафоны и рейки перголы отсекаются вместе с ближней геометрией. Остальные лампы, полосы подсветки и уличный свет используют светящиеся поверхности. Часы и глобальный свет остаются общими. Камера скрывает ближние стены, низкие контуры сохраняют читаемость плана.
- `LocationScene.ts` создаёт интерьер при переходе и освобождает его геометрию, карты, материалы и инстансные буферы при выходе. Общие примитивы остаются доступны следующим сценам. Наружная улица использует существующий кэш района. `World.ts` переносит утверждённые риги между сценами, обновляет свет и камеру. Каждый клиент отображает место своего игрока.
- `district.ts`, `locations.ts` и `Townscape131.ts` связывают участки с тротуаром и действующими улицами. `server/locations.ts`, `server/server.ts`, `server/storage.ts`, протокол, сеть, карта и иконки интегрируют доступ, возврат, проверку занятости входа и чтение сохранения без нового формата.
- `server/tests/residential-134.test.ts` проверяет комнаты, проходы, сохранение, совместное присутствие и освобождение ресурсов. `scripts/qa-residential-134.mjs` выполняет игровые переходы через интерфейс в облачном Chromium и сохраняет кадры и счётчики.

## Проверки и артефакты

- Облачные TypeScript и Vite пройдены. Профильный набор из 57 проверок прошёл после исправления стульев. Дополнительный набор из 25 проверок прошёл после исправления парковки парка. В них проверены маршрут из района к каждому дому для обеих ролей, дверь и коллизии, каждый подход, сохранение, две независимые локации и освобождение ресурсов.
- Первый полный прогон из 2094 проверок дал 2092 успешных, один ожидаемый пропуск по приватному саундтреку и один дефект парковочных мест парка. Площадка исправлена, проверены разделение двух машин и проходимость жилой улицы. Полного повтора после этой правки не было.
- Chromium с программным WebGL2. Восемь входов и возвращений через карту, отдельная сессия второго игрока и три дополнительных цикла посещения дома Кузи. После прогрева во всех трёх циклах показатели совпали. В районе 588 геометрий и 80 текстур, в доме 603 и 83. Счётчики включают кэш существующего дома и улицы. Первые прогоны входа иногда прерывались ожиданием стабильного элемента. Завершённые сцены пересняты с ожиданием готового кадра.
- В кадре жилой улицы при 390 × 844 получено 321 вызов отрисовки и 214 792 треугольников, при горизонтальном обзоре с восемью фасадами 394 и 215 780. Планы домов на мобильном экране дали 35–36 вызовов, 94 944–99 406 треугольников, 21 активный материал, два дневных источника света и до четырёх источников ночью. Подготовка интерьера заняла 113–283 мс в измеренных запусках. Это единичные кадры, загрузка первого района и пиковая GPU-память отличаются от интерьера.
- Материалы интерьера создают три карты 256 × 256, 128 × 128 и 64 × 64. В RGBA8 это около 336 КиБ без mip-уровней. Суммарная память GPU и FPS физического iPhone 11 или Android не измерялись.
- Исходные изменения `bfc71718`, уточнение отсечения и проходов `e3abe2c9`, исправление вальмовой крыши `e30a725b`, ориентация стульев `403a1092`, исправление подхода к парковке `8eac71b1`. В отчёте браузера отдельным полем указан код сборки каждого кадра. Кадры отдельных помещений сняты на нескольких проверенных итерациях ветки.

[Панорама района](../qa/residential-homes-134/screenshots/street-wide.jpg) · [Все игровые кадры](../qa/residential-homes-134/screenshots/) · [Счётчики и переходы по домам](../qa/residential-homes-134/browser-metrics.json)

| Дом | Фасад | План | Индивидуальная комната | Обеденные стулья |
| --- | --- | --- | --- | --- |
| Кузя | [День](../qa/residential-homes-134/screenshots/kuzya-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/kuzya-plan.jpg) | [Мастерская](../qa/residential-homes-134/screenshots/kuzya-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/kuzya-dining.jpg) |
| Юра | [День](../qa/residential-homes-134/screenshots/yura-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/yura-plan.jpg) | [Детская](../qa/residential-homes-134/screenshots/yura-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/yura-dining.jpg) |
| Витёк | [День](../qa/residential-homes-134/screenshots/vityok-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/vityok-plan.jpg) | [Снаряжение](../qa/residential-homes-134/screenshots/vityok-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/vityok-dining.jpg) |
| Ваня | [День](../qa/residential-homes-134/screenshots/vanya-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/vanya-plan.jpg) | [Кабинет](../qa/residential-homes-134/screenshots/vanya-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/vanya-dining.jpg) |
| Алиса | [День](../qa/residential-homes-134/screenshots/alisa-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/alisa-plan.jpg) | [Туалетный столик](../qa/residential-homes-134/screenshots/alisa-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/alisa-dining.jpg) |
| Мама Алины | [День](../qa/residential-homes-134/screenshots/alinaMom-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/alinaMom-plan.jpg) | [Чайная](../qa/residential-homes-134/screenshots/alinaMom-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/alinaMom-dining.jpg) |
| Ксюша | [День](../qa/residential-homes-134/screenshots/ksyusha-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/ksyusha-plan.jpg) | [Гардеробная](../qa/residential-homes-134/screenshots/ksyusha-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/ksyusha-dining.jpg) |
| Соня | [День](../qa/residential-homes-134/screenshots/sonya-exterior.jpg) | [План](../qa/residential-homes-134/screenshots/sonya-plan.jpg) | [Библиотека](../qa/residential-homes-134/screenshots/sonya-studio.jpg) | [Стол](../qa/residential-homes-134/screenshots/sonya-dining.jpg) |

## Для следующего этапа

Подключить разрешение визита и расписание хозяина, расстановку гостей по существующим местам, точные контакты и анимации действий. Активировать парковочные карманы для игровой парковки только при отдельном требовании. На физическом iPhone 11 и Android остаются проверка FPS, первый вход в район и удобство свободной камеры в маленьких помещениях.

## Assistant continuation — interior and yard differentiation (2026-12-11)
- Owner approved continuing stage 134 after Codex delivery, not promotion to production. Reused the clean D:/SimOurHome-Dev checkout; no new worktree or local computation.
- 8c79b7f4: per-contact flooring/tile palette, rug patterns, chair and sofa profiles, kitchen finishes, dining settings and deck finishes. Cloud matrix 48648171998: focused job green; opened 24 actual frames (six homes, plan/living/studio/yard) in assistant cloud. Decorative similarities and sparse yards remained.
- 488a274e: independent front/rear room division on each side, all eight layout profiles, attached wall sconces instead of unsupported ceiling fixtures, wall art and Kuzya tool board. Added wall span and independent-depth checks, captured dining views. Cloud matrix 48648714752: 9/9 jobs green. Opened 32 actual captures (all eight homes, plan/studio/bedroom/dining). No floating ceiling discs in sampled rooms. Plans still share a corridor topology; some rooms and furniture remain visually sparse. Four-place dining settings are compact; actual sitting/contact still pending. Plan frame metrics: 47–56 draw calls, 97,968–103,026 triangles, 28–31 active materials, 56.5–101.8 ms scene switch in cloud browser. No page errors in all eight reports. These are not physical-phone FPS.
- 060d6536: eight individual yard features (sandbox, firewood rack, equipment cabinets, flower/herb beds), real footprints and overlap checks, broader yard framing and close-up QA. Cloud run 48649329168: focused job green at checkpoint, browser matrix pending. Inspect latest actual frames before accepting. No functional new social behavior or visit permissions yet.
- Next: verify current cloud visual artifacts; improve sparse individual rooms and seating capacity/contacts, then attach owner schedules/visit permissions and social activities. Full regression at final gate. Main/live untouched at 52f6d513. Physical iPhone 11 FPS unmeasured.
## Furniture and seating capacity continuation
- Owner requested visibly distinct furniture and enough seats for everyone. Assumption: four-person company is the baseline; six dining seats in the three larger homes as reserve, not a change to guest-limit or visit rules.
- abf9e361: eight authored furniture profiles, different dining table forms and dimensions, sofa backs/arms/base, media units, coffee tables, four dining seats and four living seats (three-seat sofa plus armchair, or two-seat sofa plus two armchairs). Cloud 48651302653 initially failed Kuzya dining-3 route; opened 16 real living/dining screenshots from all eight houses. Corrected the blocked approach in 5789dd95; 48651749154 then found Sonya sofa-2 route. No suppression of obstacles.
- c97e2a2b: moved Sonya coffee table 0.16m, made terrace benches four-place with matching cushion/socket positions, smaller mugs. Cloud 48652520948 focused green. Source-projected cloud route diagnostic checked both player spawns to all sockets/rooms before push.
- 0aa7453a: distinct seating patterns (compact closed kitchens; opposing side pairs; cross-shaped round/oval tables; six-person tables for Yura, Vanya and Alina's mother); table settings derived from actual chair positions. Four living and four terrace seats per home, 4 or 6 dining seats, 102 seats total. New checks for chair/other furniture footprint overlap, seat separation and capacity. Cloud 48652905576 focused green; visual jobs pending at checkpoint. Actual sitting animations and occupied multi-person route/contact still pending (social integration not implemented).
- Completed prior yard art visual audit: opened all 16 real yard/close-up frames from 060d6536/48649329168 in assistant cloud. No release acceptance; yards remain relatively sparse. No local compute, main/live untouched. Continue after current browser artifacts with visual inspection and furniture/room polish; final full regression and device FPS pending.
## Bedroom, kitchen and workspace continuation
- Previous seating candidate 0aa7453a / cloud 48652905576 completed 9/9 green. Visually inspected 16 actual dining/yard captures covering all eight homes; four/six dining seats and four terrace cushions present. Occupied multi-person seating still not implemented.
- f47b5a5b: distinct kitchen doors, countertop materials, oven fronts, upper storage, range hoods, fridge variants, bed frames/headboards/storage, wardrobes, bathroom vanities, desk structures, Kuzya tools, Alisa/Ksyusha cosmetics and lights. Kept principal furniture footprints. Cloud 48654868204 completed 9/9 green. Inspected 32 actual captures (kitchen, bedroom, studio, bath for each home). Found off-centre studio chairs and mirror appearing freestanding in cutaway; some rooms remain sparse.
- 2f8f97f3: centered all non-nursery studio chairs, authored reachable seat approaches, moved basins .27m onto solid wall segment, mounted mirrors into wall cutaway groups, varied side tables and storage shelves. Added tests for centered seats and solid backing wall. Cloud 48655913254 focused green at checkpoint, browser jobs pending. Need inspect updated captures; don't claim final visual acceptance. No local builds/tests, no main/live changes. Social mechanics, real seat/bed animation contact, full regression, physical iPhone FPS still pending.
## Vityok — second-hand furniture and weathering
- Owner explicitly requested an unkempt home with old used furniture for Vityok rather than the neat default style. Chose ordinary second-hand wear, not extreme dirt or hazards.
- 887fd669: worn upholstery/patches, mismatched armchair and dining chair colors, old thick-bezel TV, scratches on furniture, aged cabinets/fridge and bed linen, faded floor/rug and tile marks. No changed room footprints or seating capacity. Cloud 48657100089 failed TypeScript on unused carpet binding.
- e3c1cb88: Vityok exterior scuffs, irregular weathered fence and less tended plants, tabletop clutter and bedside objects. 57bcda3e removed unused binding; cloud 48657398275 started. Need latest actual screenshot review before acceptance. Prior room alignment candidate 2f8f97f3 / 48655913254 completed 9/9 green. No production changes or local computation.