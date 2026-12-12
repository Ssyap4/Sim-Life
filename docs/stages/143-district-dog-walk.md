# Этап 143 · Прогулки с Верделлом по району

Рабочая ветка `feat/district-dog-walk-143` основана на `f1d761c56232c4697c5cc4107418684244a71412` из этапа 142. База включает текущий на момент начала работ `main` `3d174e0fa2e701f11245728d385f1d3015fd1a17`.

## Что проверять в игре

- В «Лапках» на витрине аксессуаров есть раздел «Поводки» и три отдельные модели. Trixie Classic стоит 690 ₽, красная рулетка Flexi New Classic — 1 490 ₽, синий Hunter Premium — 2 290 ₽. Оплата проходит через обычную корзину и кассу. Семья владеет купленными поводками совместно, каждый хозяин может выбрать свой.
- Дома открой «Питомцы → Верделл → Пойти гулять по району». Хозяин сам подходит, приседает, пристёгивает поводок и выходит через калитку. В карточке действия показаны текущая фаза, время и кнопка досрочного возвращения. После возвращения хозяин снимает поводок, Верделл снова доступен для домашних занятий.
- Прогулка проходит по трём контурам с разными направлениями и остановками. Запоминается последний маршрут. При каждой остановке Верделл подходит к точке, нюхает, поднимает одну заднюю лапу, отталкивает траву и возвращается к хозяину. Только первая завершённая остановка удовлетворяет потребность. Счастье, привязанность, энергия и чистота меняются один раз по окончании прогулки.
- Второй игрок видит пару и те же фазы в своей сцене. Хозяин и выбранная модель поводка закреплены за прогулкой до её окончания. Можно переподключиться с обоих устройств. Глобальная пауза останавливает ход прогулки, календарное ускорение её не ускоряет.

## Реализация

| Файлы | Ответственность |
| --- | --- |
| `src/shared/districtDogWalk.ts`, `src/shared/protocol.ts`, `src/shared/locations.ts` | Состояние, валидация, фазы, выбор поводка и сетевые сообщения |
| `src/shared/petShop.ts`, `server/locations.ts`, `src/locationUI.ts`, `src/petMenu.ts`, `src/main.ts` | Каталог, атомарная покупка, выбор и карточка действия |
| `server/districtDogWalk.ts`, `server/server.ts` | Маршруты, контроль доступа, действительная позиция владельца и Верделла, фазы, пауза, контрольные сохранения и эффекты |
| `src/core/network.ts`, `src/game/World.ts`, `src/game/Actor.ts`, `src/game/PetActor.ts` | Синхронизация и воспроизведение движения существующих ригов |
| `src/game/DistrictLeash.ts`, `src/game/ShopDetail061.ts` | Рукоятки, витрина, буфер натяжения, карабин, частицы |
| `server/tests/district-dog-walk-143.test.ts`, `scripts/qa-district-dog-walk-143.mjs` | Автоматические и браузерные проверки |

Сервер использует общую геометрию коллизий и планировщик проходов. Авторские ориентиры ведут по тротуарам и через публичные участки. Парные точки собаки и человека идут по одной шкале реального активного времени. При появлении пешехода пара ждёт свободного прохода и при наличии места может обойти его с текущей позиции. Состояние старого сохранения доступно без покупки, а наличие поводков и активная прогулка хранятся в необязательных полях. Профиль клиента получает компактные пакеты синхронизации, полное состояние меняется на границах фаз и при важных событиях.

Пристёгивание и снятие используют существующий присед из наполнения миски. Правая кисть привязана к рабочей точке возле ошейника, рукоятка следует за исходной костью запястья. При ходьбе используются штатная походка и сгибание ног, направление корпуса следует фактической траектории. Для собаки используются существующий скелет, походка и суставы задних лап из базовой позы туалета. Движение морды, перенос веса, чередование задних лап, виляние хвостом и короткое переступание при радости привязаны к серверной фазе. Частицы разлетаются от задней лапы после толчка. Поводок обновляет один буфер из 17 колец по 5 вершин, а 10 частиц загребания занимают один инстансированный объект. Рулетка меняет видимый отрезок соответственно дистанции. Исходные ассеты персонажей и питомца не заменялись.

## Проверки и игровые материалы

- На игровой реализации `791c290e23e1a18aab311b94796b8bf999e79457` прошли `npm run check`, `npm run build` и 129 профильных тестов. Проверены покупка, смена поводка, три маршрута и разные точки, остановки, досрочный возврат, навигация, пауза, защита от дублей, повторный вход, старые и активные сохранения, парк, озеро, курорт, касса этапа 142 и штатная походка обоих персонажей. Полную регрессию не повторяли.
- Дополнительная проверка реальных костей Верделла показала опорные точки трёх лап около 1,2–1,3 см над нулём навигации и поднятую заднюю лапу около 20,7 см. Тест выполнен для обеих сторон.
- Полный проход маршрута через дальнюю улицу до финальной полировки Верделла занял 163 секунды в живом Chromium с двумя клиентами. Все три маршрута просмотрены в игре. Досрочный возврат Алины с трёх маршрутов отыграл в браузере. На 320 × 568 проверены витрина, покупка и прогулка Алины по зелёному маршруту. На 390 × 844 отдельно пересняты финальные позы Верделла. В первой итерации камера упиралась в стену или дерево, а слушатель у калитки мог задержать пару. Удалось получить видимые кадры и проверить обход пешехода автоматическим тестом. Всё выполнялось в облаке на синтетических сохранениях.

| Сцена | Материал из игры |
| --- | --- |
| Верделл радуется перед выходом, Влад приседает как при наполнении миски | [Видео](../qa/district-dog-walk-143/verdell-ready-to-walk.mp4) · [Кадр](../qa/district-dog-walk-143/joy-verdell.jpg) |
| Походка, обнаружение, обнюхивание, поднятая лапа, загребание и продолжение | [Видео](../qa/district-dog-walk-143/verdell-sniff-mark-scratch.mp4) |
| Обнюхивание | [Кадр](../qa/district-dog-walk-143/sniff-grass.jpg) |
| Подъём лапы | [Кадр](../qa/district-dog-walk-143/mark-paw-contact.jpg) |
| Загребание | [Кадр](../qa/district-dog-walk-143/scratch-paw-contact.jpg) |
| Три модели, каталог и оплата | [Витрина](../qa/district-dog-walk-143/shop-models-320.jpg) · [Каталог](../qa/district-dog-walk-143/shop-catalog-320.jpg) · [Чек](../qa/district-dog-walk-143/shop-receipt-320.jpg) |
| Алина на маршрутах | [Улица соседей](../qa/district-dog-walk-143/alina-route-neighbors.jpg) · [Зелёный маршрут](../qa/district-dog-walk-143/alina-route-green.jpg) · [Дальняя улица](../qa/district-dog-walk-143/alina-route-far.jpg) |
| Второй клиент и возвращение | [Вид второго клиента](../qa/district-dog-walk-143/second-client.jpg) · [Снятие поводка](../qa/district-dog-walk-143/alina-unclip-far.jpg) |
| Контакты лап, положение руки и поводка по фазам | [Телеметрия](../qa/district-dog-walk-143/motion-telemetry.json) |

Браузерный сценарий `node --import tsx scripts/qa-district-dog-walk-143.mjs` запускает отдельный сервер на свободном порту. С аргументами `shop`, `full`, `routes`, `stop`, `happy` можно выбирать сцены, а `DOG_WALK_RECORD=1` записывает последние две через Chromium и FFmpeg.

## Ограничения

- В узкой калитке двигаться сквозь другого игрока нельзя. Пара ждёт освобождения прохода, если безопасного обхода нет. Такое ожидание может увеличить реальное время.
- Переход через калитку использует штатную смену сцен дома и района. В обоих клиентах действуют одинаковые серверные фазы и точки, непрерывно отрисовывать обе сцены одновременно не требуется.
- Загребание и обнюхивание используют процедурную позу существующего рига. Тонкий трос не симулируется по отдельным столкновениям с каждой частью одежды или шерсти. Проверка рассчитана на общую геометрию маршрута и контакт с костями.
- В браузере проверялись портретные размеры. Замеры на физических iPhone 11 и Android остаются для отдельного прогона.

## Independent acceptance pass
Reviewed Codex handoff b50add5d, verified stage 142 f1d761c5 is ancestor. Main remains 3d174e0f. Opened joy-verdell, mark-paw-contact, scratch-paw-contact and alina-route-green actual images: paw closeups cut off dog extremities and a lamp post obscures Alina. Improved QA framing, tightened actual follow mode only, restored natural arm swing before clipping and eased grip release, surfaced blocked passage status instead of a moving label. Added GitHub Actions acceptance workflow with relevant tests, all existing browser scenarios and normal follow-mode capture. Independent run and fresh visual review pending; no production changes.

Follow-up visual polish: added a lightweight matching collar during active tethering, external dorsal D-ring and leash outlet facing the dog rather than its body yaw; actual ring transform defines attachment. Added an actual rig test for visibility and attachment across movement. Pending fresh cloud/visual proof. Previous run 48999747235 passed check, targeted tests and build, browser still running at time of edit.

Network review: preserve elapsed/blocked passage and detour timers when the non-walking player changes their preferred leash or repeats a return command. Reset only on a genuinely changed walk plan. Extended existing two-client test to verify owner/leash/elapsed remain unchanged by peer equipment choice. Pending cloud test.

Independent run 48999747235 (1b20890a): TypeScript, build, 61/61 targeted tests passed. Browser bought all three leashes, started co-op route and captured 14 frames; then timed out waiting for short mark phase after slow screenshot I/O. Telemetry already captured actual three-paw mark in gait-2 (.012m three supports, .210m raised). Inspected contact sheet; normal follow framing is usable, diagnostic close view can be obstructed by foliage. Full unpaused QA now records authoritative phase transitions on both clients and asserts three occurrences of each stop phase, then completion. Separate visual stills use normal single-player pause/unpause to freeze an actual rendered phase, with phase assertions; this is not an accelerated/faked full walk. New collar + network fix included in next cloud run. No deployment.

Run 49000869853 at c71e605d: 62/62 tests, check/build and all browser scenarios passed. Full two-client walk: far 163 seconds planned and observed; exactly three notice/sniff/mark/scratch/resume phases on both clients; final completion. Alina early returns all routes passed (planned 143791/163146/163325 ms). Artifact 16628292187, all 24 screenshots inspected. Collar visible and properly attached in moving frames; stills during paused phases are obscured by pause modal and several diagnostic angles by actual scene geometry. Cannot accept those visual poses from these frames. Follow-up adjusts diagnostic camera angle and captures alternate angles with pause UI hidden in synthetic QA browser only; scenery and live gameplay unchanged. Reuse 62 tests and full walk evidence rather than rerunning gameplay. Main/live untouched.

## Final acceptance evidence

- 49002165163 / 8b9f2180: check/build and visual-only browser run passed. Reuse 62/62 tests and uninterrupted two-client walk from 49000869853 / c71e605d, since the only executable difference is diagnostic camera framing and QA screenshot capture.
- Downloaded artifact 16628617460 and inspected all 26 rendered frames in four contact sheets, including clip, exit, notice, sniff, mark, scratch, regroup and subsequent walking. Alternative views resolve the earlier pause modal and scene occlusion; no production scenery was hidden. Visible matching collar and ring, continuous tether, and hand grip are present. Mark telemetry: raised hind paw 20.79 cm, remaining three 1.20–1.26 cm above floor; scratch frame: one hind paw 9.95 cm, other three 1.20–1.21 cm. Particle emission was not active at the captured scratch instant, so that effect is covered by prior motion test rather than this still. Final motion videos were not rerecorded; Codex's earlier videos predate the collar.
- Route duration 143–164 seconds in normal plan; actual full far route 163 s with both clients observing all three stops. Obstructed passage can extend time. Physical iPhone/Android FPS and performance remain unmeasured.
- Ready for owner review and explicit release approval. Main and live have not been changed. Combined 142+143 candidate includes supermarket changes; separate release gates and preservation of real household are still required.
Approved combined release: 49003021890 / 84804de0 full regression 2240 total, 2238 passed, 1 intentional skip, 1 failure in shop-detail-061 (petshop 10 meshes exceeds existing limit 3). Cause: seven static leash parts in nested groups not included by shallow batching. Fix flattens their world-local transforms and colours into existing wood shelf batch; only shop display finish is unified, actual held leash models unchanged. Retain original mesh limit, strengthen catalog label assertions. Targeted cloud tests, both supermarket scenarios, petshop actual browser purchase/visuals and sealed release package follow. Full 2238 passing evidence retained; no redundant full regression. Prior local isolated save comparison 84804de0 succeeded with exact old/new and roundtrip equality, live untouched. Recheck on final SHA. No deploy yet.


Installed with combined 142+143 release 7fc7f739 on 2026-12-12. CI 49003882741 successful; exact sealed artifact delivered automatically. See docs/RELEASE_DELIVERY.md. Main/live verified, backup and state/access equality confirmed. Phone FPS not measured.
