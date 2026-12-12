import {INCOMING_THREADS_138} from './incomingThreads138';
import {applyLifeStoryAnswer,type LifeStoryCommand} from './lifeStoryBook138';
import {npcStory,npcWorkStoryTopics,npcStoryContinuation} from './npcWorkStories135';
import {npcWorkRecall,npcRecallPrefix,validNpcWorkRecall,type NpcWorkRecall} from './npcWorkRecall135';
import {CONTACT_INVITATIONS,proposePlannedOuting,proposeContactInvitation,proposeTownInvitation,proposeFriendMeeting,invitationDenial,acceptContactInvitation,validContactInvitation,type ContactInvitation,type InvitationPlace} from './contactInvitations128';
import {offerContactLoan,advanceContactLoans,applyContactLoan,type ContactLoanCommand} from './closeContacts125';

import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {CLOSE_CONTACT_IDS,contactProfile,recordContactBond,isCloseContactId,type CloseContactId} from './closeContacts125';
import type {ContactChannel} from './contactPhone125';
type Branch=readonly [answer:string,reply:string];
type Prompt={text:string;branches:readonly [Branch,Branch,Branch]};
const prompt=(text:string,a:Branch,b:Branch,c:Branch):Prompt=>({text,branches:[a,b,c]});
export const INCOMING_CONTACTS:Record<CloseContactId,readonly Prompt[]>={
 kuzya:[
 prompt('Слушай, а что для тебя важнее в коопе: общий сюжет или механики?', ['Механики и взаимодействие','Вот! Когда у каждого своя роль, даже простой уровень интересный.'],['Хороший сюжет','Да, особенно когда потом вместе обсуждаешь концовку.'],['Позже обсудим','Окей, оставим на вечер.']),
 prompt('После тестов дронов задумался: сколько времени иногда экономит хороший инструмент.', ['Что именно заметил?','Сначала проверяешь маленькую гипотезу, а потом уже берёшься за большое изменение.'],['В разработке тоже так','Поэтому и люблю обсуждать технологии с вами.'],['Сейчас занят(а)','Без проблем, удачи с делами.']),
 prompt('Давно на природе не сидели. Может, когда-нибудь выберемся?', ['Хорошая идея','У озера было бы здорово. Договоримся отдельно.'],['Лучше поиграть дома','Кооп тоже отличный вариант.'],['Пока не получится','Ничего страшного, ещё выберемся.']),
 prompt("Есть идея: сравнить две механики одной игры. Как думаешь, что интереснее? ",["Свобода выбора","Согласен, если выбор реально влияет на результат."],["Хорошая физика","Да, ощущение управления очень многое решает."],["Обсудим позже","Ладно, запишу идею."]),
 prompt("Давно не было нормального кооператива. Что предпочтёшь?",["Поиграть командой","Тогда подберём игру с разными ролями."],["Обсудить разработку","Тоже интересно, можно разобрать пару механик."],["Не сегодня","Без проблем."]),
 prompt("Слушай, придумал механику, где игроки могут решать задачу совершенно по-разному. Что думаешь?",["Расскажи о вариантах","Один путь быстрый, другой требует координации. Интересно сравнить."],["Сначала проверить прототип","Да, так не придётся гадать, работает ли идея."],["Позже посмотрим","Хорошо, не отвлекаю."]),
 prompt("После работы хочется отвлечься от техники. Может, просто поговорим о жизни?",["Давай, как ты вообще?","Нормально, просто иногда хочется обсуждать что-нибудь кроме работы."],["Можно посидеть на природе","Отличная идея, только без спешки."],["В другой раз","Окей, ещё поговорим."])],
 yura:[
 prompt('У вас как день? У нас дома опять целая история с детскими игрушками.', ['Рассказывай!','Один раз убираешь, через пять минут всё снова на полу.'],['Семейная жизнь такая','Зато скучно точно не бывает.'],['Поговорим потом','Давай, семье привет.']),
 prompt('Ну что, когда-нибудь устроим честный реванш?', ['Я готов(а)','Только потом не будем ссылаться на лаги!'],['Давай лучше кооп','Можно и командой, разнообразие не помешает.'],['Не сегодня','Договорились, не горит.']),
 prompt('Слушаю старые треки. Как по-твоему, текст важнее бита?', ['Текст','Когда есть что переслушать и переосмыслить — это сильно.'],['Бит','Если качает, уже половина успеха.'],['Оба одинаково важны','Вот тогда и получается хороший трек.']),
 prompt("У меня освободился вечер. Может, устроим реванш?",["Я за соревнование","Отлично, только потом не говори, что не размялся!"],["Лучше спокойно посидим","Тоже вариант, давно не виделись."],["Сегодня занят","Договоримся в другой день."]),
 prompt("Как у вас дома дела? У меня сегодня семейный день.",["Расскажи о семье","Хорошо проводим время вместе, это главное."],["У нас всё спокойно","Отлично, пусть так и будет."],["Поговорим потом","Давай, хорошего дня."]),
 prompt("У ребёнка сегодня очередное открытие, а я думал, что меня уже ничем не удивишь.",["Что случилось?","Обычная игрушка вдруг оказалась интереснее всего остального. Вот и вся логика."],["Дети умеют удивлять","Это точно, скучно не бывает."],["Позже расскажешь","Договорились, семье привет."]),
 prompt("Есть мысли, как в следующей игре перестать повторять одну и ту же ошибку?",["Попробовать новую тактику","Вот, надо менять подход, а не только быстрее нажимать кнопки."],["Разобрать прошлый матч","Согласен, так реванш будет интереснее."],["Не до игр","Понимаю, в другой раз."])],
 vityok:[
 prompt('Эй, как насчёт посиделок? Скучно одному.', ['Можно как-нибудь собраться','Во! Потом отдельно договоримся, когда всем удобно.'],['Лучше зарубиться в кооп','Тоже тема, хоть поржём.'],['Сегодня не получится','Ладно, не напрягаю.']),
 prompt('Если как-нибудь засидимся, можно будет у вас остаться?', ['Обсудим ближе к делу','Окей, заранее спрошу у вас обоих.'],['Лучше без ночёвки','Понял, не вопрос.'],['Пока не знаю','Да не торопись, решим потом.']),
 prompt('С деньгами пока туговато. Можно будет обратиться за помощью, если прижмёт?', ['Скажи, что случилось','Пока справляюсь. Если понадобится, объясню отдельно.'],['Лучше подумать о работе','Да, надо уже что-то делать.'],['Деньги не одалживаю','Понял, без обид.']),
 prompt("Слушай, есть идея собраться без всяких дорогих планов. Как тебе?",["Посидим дома","Отлично, компания важнее места."],["Лучше устроим игру","Вот это разговор!"],["Не в этот раз","Окей, не пропадай."]),
 prompt("У меня сегодня настроение поржать. Что выбираем?",["Обменяться приколами","Приготовься, я сегодня в ударе."],["Вспомнить смешные истории","О, тут материала на целый вечер."],["Я пока занят","Понял, потом спишемся."]),
 prompt("Брат, ну почему в отношениях всё иногда настолько через одно место? Хочется выговориться.",["Рассказывай, что произошло","Да опять разговор не туда свернул, теперь сижу и думаю, как всё это понимать."],["Попробуй спокойно поговорить","Может, и правда надо без приколов объяснить, что меня бесит."],["Сейчас не могу, потом поболтаем","Ладно, брат, не грузить же тебя постоянно."]),
 prompt("У меня опять какая-то дурацкая история за день. Даже не знаю, смеяться или беситься.",["Давай рассказывай","Сначала всё выглядело нормально, а потом как обычно начался цирк."],["Посидим и поржём при встрече","Во, так даже интереснее будет рассказать."],["Потом, сейчас занят","Понял, не отвлекаю."])],
 vanya:[
 prompt('Слушай, столько всяких мемов вокруг, что уже сами разговоры как мемы.', ['Вот это точно','Одна нормальная шутка — и весь вечер смеёмся.'],['Расскажешь при встрече','Договорились, приберегу историю.'],['Я сейчас занят(а)','Окей, потом поржём.']),
 prompt('Хочется куда-нибудь выбраться компанией. Что думаешь?', ['На природу','Вот это вообще отлично, надо будет согласовать день.'],['В кафе или развлекательный центр','Главное, чтобы все смогли.'],['Пока лучше дома','Тоже вариант, без суеты.']),
 prompt('Как думаешь, что помогает реально увеличить заработок?', ['Развивать навыки','Да, особенно когда умеешь применять их на практике.'],['Лучше искать возможности','Главное не хвататься за всё одновременно.'],['Сейчас не до работы','Понимаю, отдых тоже нужен.']),
 prompt("Хочу выбраться в новое место, надоело одно и то же. Есть мысли?",["Парк или природа","Нормально, можно прогуляться и сделать фотки."],["Развлекательный зал","Вот там можно придумать что-нибудь интересное."],["Пока без планов","Хорошо, не будем спешить."]),
 prompt("Наткнулся на интересную идею для небольшого проекта.",["Расскажи подробнее","Я бы начал с проверки, кому это нужно."],["Обсудим при встрече","Договорились, подготовлю мысли."],["Сейчас не до проектов","Понимаю, отдых тоже нужен."]),
 prompt("Слушай, думаю, какие небольшие бизнесы можно начать без огромных расходов. Есть мысли?",["Услуги на заказ","Да, можно сначала найти клиентов, а оборудование докупать по мере необходимости."],["Торговля небольшими партиями","Тоже вариант, но надо учитывать доставку и возвраты."],["Пока не до бизнеса","Понял, обсудим потом."]),
 prompt("Как думаешь, что лучше для своего дела: разовые заказы или постоянные клиенты?",["Постоянные клиенты","Согласен, с ними проще планировать загрузку и расходы."],["Сначала разовые заказы","Да, это хороший способ проверить спрос и набраться опыта."],["Давай позже","Окей, идея никуда не денется."])],
 alisa:[
 prompt('Ну что, как ты? Есть что обсудить за кофе?', ['Ой, есть!','Я вся внимание, рассказывай по порядку.'],['Всё хорошо','Отлично! Надо как-нибудь поболтать просто так.'],['Потом, я занята','Без проблем, не отвлекаю.']),
 prompt('Хочется посмотреть что-нибудь и потом час обсуждать сюжет.', ['Давай сериал','Надо выбрать такой, чтобы обоим было интересно.'],['Лучше кооп','О, будем смеяться над нашими ошибками!'],['В другой раз','Договорились, никуда не денется.']),
 prompt('Если что, можешь мне всё рассказать. Как настроение?', ['Хочется выговориться','Я слушаю. Не обязательно сразу решать все проблемы.'],['Настроение хорошее','Как здорово! Расскажи потом, что порадовало.'],['Хочу отдохнуть','Отдыхай, я рядом.']),
 prompt("Как ты после рабочего дня? Может, просто поговорим без спешки?",["Хочу выговориться","Конечно, я рядом и готова слушать."],["Всё хорошо","Рада за тебя, тогда просто поболтаем."],["Хочу отдохнуть одна","Хорошего тебе отдыха!"]),
 prompt("Думаю, как устроить уютный вечер. Чай, фильм или разговор?",["Чай и разговор","Отлично, без лишней суеты."],["Выбрать фильм","Подберём что-нибудь по настроению."],["Другой раз","Конечно, когда будет удобно."]),
 prompt("Ну что, есть повод сегодня порадоваться? Даже мелочь считается!",["Есть хорошая новость","Ой, рассказывай! Такие вещи обязательно надо замечать."],["День обычный","Тогда давай найдём что-нибудь приятное в обычном дне."],["Хочу побыть одна","Конечно, не отвлекаю."]),
 prompt("Хочется нормального девичьего вечера: вкусняшки, разговоры и без суеты.",["Дома будет уютнее","Согласна, можем спокойно выбрать фильм и поболтать."],["Лучше куда-нибудь сходить","Давай потом выберем место, где можно спокойно разговаривать."],["В другой день","Хорошо, найдём время."])],
 alinaMom:[
 prompt('Как самочувствие? Как день прошёл? И как там наш Верделл?', ['Всё нормально, спасибо','Хорошо. Не забывайте отдыхать и следить за Куборем.'],['Немного устали','Поберегите себя. Если нужно, можем спокойно поговорить.'],['Позже созвонимся','Хорошо, не отвлекаю.']),
 prompt('Скучаю по Верделлу. Как он кушает и гуляет?', ['Посмотрю, как он','Передай ему, что я соскучилась. При встрече поглажу.'],['Всё хорошо','Вот и замечательно, пусть отдыхает.'],['Поговорим позже','Хорошо, обнимаю.']),
 prompt('Как-нибудь приеду, вместе что-нибудь приготовим? Заодно поболтаем.', ['Отличная идея','Выберем блюдо и проверим, какие продукты есть дома.'],['Лучше кофе и разговоры','С удовольствием, главное повидаться.'],['Пока много дел','Ничего страшного, найдём удобное время.']),
 prompt('Может, вечером обсудим какое-нибудь кулинарное шоу?', ['Адский шеф или Битва шефов','Интересно смотреть, как по-разному готовят одно блюдо.'],['Лучше Выживалити','Можно выбрать выпуск и обсудить испытания.'],['В другой раз','Хорошо, занимайтесь своими делами.']),
 prompt("Как там Верделл сегодня? Не переутомился?",["Он бодрый","Замечательно, передавайте ему привет."],["Он отдыхает","Пусть поспит, не надо его беспокоить."],["Поговорим позже","Хорошо, берегите себя."]),
 prompt("Хотела узнать, как вы планируете семейный ужин.",["Приготовим вместе","Хорошая идея, сначала проверим продукты."],["Сегодня простая еда","И правильно, не всегда нужно усложнять."],["У нас другие планы","Хорошо, тогда в другой раз."]),
 prompt("Что у вас сегодня на ужин? Можно придумать что-нибудь простое из того, что уже есть.",["Давай обсудим варианты","Сначала посмотрим запасы, потом выберем блюдо."],["Уже решили, что готовить","Вот и хорошо, главное не забывайте поесть."],["Позже поговорим","Хорошо, берегите себя."]),
 prompt("Как наш Куборь? А Симба опять нашёл себе любимое место?",["Расскажу про обоих","Люблю слушать, какие они разные. Главное, чтобы оба были довольны."],["При встрече сама увидишь","Обязательно, соскучилась по ним."],["Созвонимся позже","Хорошо, передавайте им привет."])],
 ksyusha:[
 prompt('Как дела с работой, появились новые идеи?', ['Есть планы','Расскажешь подробнее, интересно, как всё будет развиваться.'],['Пока обычные дела','Стабильность тоже хороший результат.'],['Давай лучше о другом','Легко! Можно придумать, куда выбраться.']),
 prompt('Надо как-нибудь устроить вечер с фильмом или коопом.', ['Фильм','Потом обязательно обсудим концовку.'],['Кооп','Да! Только давай не слишком сложный.'],['Пока не могу','Договоримся потом.']),
 prompt('Есть новые истории? Хочется поболтать.', ['Обсудим отношения','Давай, у каждого своя история, интересно сравнить.'],['Обсудим тренды','Ой, там всегда есть над чем посмеяться.'],['Сейчас неудобно','Ладно, не отвлекаю.']),
 prompt("Нашла интересную идею для ухода. Хочешь обсудить?",["Рассказывай","Давай сначала разберёмся, что действительно полезно."],["Лучше обсудим работу","Хорошо, интересно узнать твои планы."],["Позже","Ладно, напишу в другой раз."]),
 prompt("Как насчёт маленького дружеского соревнования?",["Звучит весело","Только правила одинаковые для всех!"],["Предпочитаю спокойную встречу","Тоже хорошо, можем поболтать."],["Не сегодня","Договорились."]),
 prompt("Хочу обсудить, как не забивать весь рабочий день до последней минуты.",["Оставлять перерывы","Да, иначе даже хорошая работа начинает выматывать."],["Заранее распределять клиентов","Согласна, так и переносы не ломают весь день."],["Поговорим потом","Хорошо, не отвлекаю."]),
 prompt("Давай как-нибудь обменяемся идеями образов из того, что уже есть в шкафу.",["Интересно попробовать","Да, иногда достаточно поменять пару привычных сочетаний."],["Лучше обсудим кино","Тоже хороший вариант, есть что вспомнить."],["Не сегодня","Окей, в другой раз."])],
 sonya:[
 prompt('Как настроение? Давно спокойно не разговаривали.', ['Нормально','Рада слышать! Можно будет посидеть за кофе.'],['Не очень','Я рядом. Можешь рассказать, когда захочешь.'],['Позже напишу','Конечно, не спеши.']),
 prompt('Хочется уютного вечера: кино, кофе, разговоры.', ['Давай как-нибудь','Отлично, выберем удобное время.'],['Лучше поиграть','Кооп тоже люблю, будет весело.'],['Пока не выйдет','Ничего страшного.']),
 prompt('Расходы иногда наваливаются разом. Можно будет спросить совета?', ['Конечно, рассказывай','Спасибо, пока попробую разобраться сама.'],['Лучше планировать расходы','Согласна, надо распределять траты заранее.'],['Не могу помочь','Понимаю, без обид.']),
 prompt("Привет! Как твоё настроение? Хочется немного спокойного общения.",["Давай поговорим","Я слушаю, можешь не спешить."],["Расскажем друг другу хорошее","Давай, приятные мелочи тоже важны."],["Хочу побыть одна","Конечно, отдыхай."]),
 prompt("Предлагаю когда-нибудь устроить вечер без спешки и телефонов.",["Чай и уют","Вот это мне нравится."],["Фильм и разговор","Подберём что-нибудь лёгкое."],["Пока не планирую","Ничего страшного, потом решим."]),
 prompt("Иногда хочется просто сказать спасибо друзьям, что они рядом. Как ты?",["Спасибо тебе тоже","Мне приятно, что можем спокойно общаться без обязательств."],["Давай поболтаем при встрече","С удовольствием, когда будет удобно."],["Сейчас хочется тишины","Конечно, хорошего отдыха."]),
 prompt("Как прошла неделя? Хочется вспомнить что-нибудь хорошее.",["Расскажу пару моментов","Я слушаю, даже маленькие радости важны."],["Лучше обсудим что-нибудь уютное","Давай, можно придумать спокойный домашний вечер."],["Напишу позже","Не торопись."])]
};
// A second conversational turn is optional; a declined or deferred reply never
// commits a visit, purchase, loan or other gameplay action.
export const CONTACT_CONTINUATIONS:Record<CloseContactId,readonly [Branch,Branch,Branch]>={
 kuzya:[['А что бы ты сделал по-другому?','Начал бы с небольшой проверки идеи, а потом улучшал по результатам.'],['Давай обсудим при встрече','Да, вживую такие разговоры интереснее.'],['На сегодня хватит','Окей, ещё поговорим.']],
 yura:[['И что дальше?','Расскажу подробности, когда спокойно созвонимся.'],['Давай как-нибудь пересечёмся','Надо будет подобрать время между семейными делами.'],['Пока давай закончим','Давай, семье привет.']],
 vityok:[['Ну ты даёшь!','Ахаха, ну а что, зато не скучно!'],['Договоримся отдельно','Ладно, напишу потом, без суеты.'],['На сегодня всё','Понял, не достаю.']],
 vanya:[['Расскажи подробнее','Надо будет обсудить всё в компании, там точно найдётся над чем посмеяться.'],['Может, позже вместе выберемся?','Я за! Только сначала согласуем время.'],['Потом продолжим','Давай, на связи.']],
 alisa:[['Есть ещё что рассказать','Ой, давай! Я слушаю, не торопись.'],['Обсудим за кофе','Вот это будет нормальный разговор, без спешки.'],['Пойду отдыхать','Отдыхай, потом поболтаем.']],
 alinaMom:[['А как у тебя самой дела?','Всё хорошо, не волнуйтесь. Лучше расскажите, как у вас всё.'],['Увидимся и поговорим','Буду рада повидаться. И Верделла обязательно поглажу.'],['Созвонимся позже','Хорошо, берегите себя.']],
 ksyusha:[['А ты что думаешь?','Давай обсудим разные варианты, интересно узнать и твоё мнение.'],['Поговорим при встрече','С удовольствием, потом выберем удобное время.'],['На сегодня хватит','Окей, ещё спишемся.']],
 sonya:[['Хочется ещё поговорить','Я рядом, можешь спокойно всё рассказать.'],['Обсудим за чашкой кофе','Будет уютно, договоримся отдельно.'],['Продолжим позже','Конечно, не спеши.']]
};
const SCENARIO_CONTINUATIONS:Partial<Record<CloseContactId,Record<number,readonly [Branch,Branch,Branch]>>>={
 kuzya:{0:[['Какие механики тебе нравятся?','Когда один игрок прикрывает второго, а задачи действительно зависят от обоих.'],['Подберём игру с кампанией','Да, главное чтобы прогресс сохранялся для обоих.'],['Ещё обсудим','Окей, при встрече.']],1:[['Как проверяете результат?','Стараемся менять по одному параметру, иначе непонятно, что сработало.'],['Обсудим идеи для разработки','Давай, интересно сравнить наши подходы.'],['Удачи с работой','Спасибо, и вам удачи!']]},
 yura:{1:[['Какой формат реванша?','Лучше серия матчей, а не один случайный результат.'],['Устроим турнир компанией','Надо будет подобрать день, когда все свободны.'],['Ещё сыграем','Обязательно, без спешки.']],2:[['А что насчёт подачи?','Хорошая подача может вытянуть даже простой текст.'],['Послушаем музыку при встрече','Да, можно сравнить любимые треки.'],['Потом обсудим','Договорились.']]},
 vityok:{5:[["А что тебя больше всего задело?","То, что вроде пытаешься объяснить, а получается совсем другое."],["Давай без спешки разберёмся","Спасибо, брат. Так уже легче."],["Увидимся и поговорим","Давай, не хочу всё в сообщениях расписывать."]],6:[["Ну и чем закончилось?","Да как всегда, потом сам над этим смеялся."],["Прибереги историю до встречи","Ладно, будет что рассказать."],["Хорошего вечера","И тебе, брат."]],1:[['Только сначала спросим Алину','Да конечно, без согласия не останусь.'],['Ночёвку решим на месте','Окей, заранее уточним, если засидимся.'],['На сегодня хватит','Понял, не напрягаю.']],2:[['Надо найти стабильный заработок','Да, пора разобраться, куда устроиться.'],['Деньги обсудим отдельно','Конечно, без разрешения ничего не решаем.'],['Удачи','Спасибо, буду стараться.']]},
 vanya:{5:[["Как проверить спрос?","Я бы предложил услугу нескольким людям и посмотрел на реальные заказы."],["Надо посчитать расходы","Да, аренда, доставка, закупки — всё влияет на прибыль."],["Вернёмся к идее позже","Договорились."]],6:[["Как найти повторных клиентов?","Сделать работу нормально и предложить понятные условия следующего заказа."],["А если попробовать разные направления?","Можно сравнить их небольшими тестами, не тратя всё сразу."],["Пока закончим","Хорошо, на связи."]],2:[['Как выбрать направление?','Я бы сначала посмотрел, что умею и за что готовы платить.'],['Обсудим развитие бизнеса','Давай, интересны разные идеи.'],['Потом поговорим','Окей, не горит.']]},
 alisa:{2:[['Хочется просто поговорить','Я тебя слушаю. Не буду давать советы, пока сама не попросишь.'],['Посидим вместе за кофе','Договоримся на удобное время, поболтаем без спешки.'],['Спасибо за поддержку','Всегда пожалуйста!']]},
 alinaMom:{1:[['Как приедешь, расчешешь его?','Конечно, если наш Куборь будет свободен и не устанет.'],['Проверим, есть ли корм и вкусняшки','Хорошо, только не перекармливайте его.'],['Передадим ему привет','Погладьте от меня нашего красавца.']],2:[['Выберем блюдо вместе','Да, посмотрим, какие продукты есть, и решим, что готовить.'],['Увидимся и поговорим','Буду рада повидаться. И Верделла обязательно поглажу.'],['Созвонимся позже','Хорошо, берегите себя.']],3:[['Обсудим, что готовили участники','Интересно, какие идеи можно потом повторить дома.'],['Посмотрим выпуск при встрече','Давай, выберем вместе, когда увидимся.'],['Потом обсудим','Хорошо, не отвлекаю.']]},
 ksyusha:{0:[['Обсудим развитие салона','Интересно, какие услуги хочется развивать дальше.'],['Поговорим об организации работы','Да, чтобы оставалось время ещё и на себя.'],['Пока сменим тему','Давай!']]},
 sonya:{2:[['Как ты справляешься с расходами?','Стараюсь сначала разобраться с обязательными платежами.'],['Обсудим отдельно','Хорошо, никаких обязательств.'],['На сегодня всё','Поняла, ещё поговорим.']]}
};
function extraThread(id:CloseContactId,scenario:number){return INCOMING_THREADS_138[id][scenario-INCOMING_CONTACTS[id].length];}
function scenarioContent(id:CloseContactId,scenario:number){return INCOMING_CONTACTS[id][scenario]??extraThread(id,scenario);}
export function canContinueIncoming(e:IncomingContact){return e.invitation?.reason===undefined&&e.status==='answered'&&e.choice!==undefined&&e.continuation===undefined&&e.choice!==(e.workStory||!extraThread(e.contact,e.scenario)?2:5)&&e.invitation?.townVisitStart===undefined;}
export function continuationContent(e:IncomingContact){return (e.workStory?npcStoryContinuation(e.contact,e.workStory):undefined)??(!e.workStory?extraThread(e.contact,e.scenario)?.followups:undefined)??SCENARIO_CONTINUATIONS[e.contact]?.[e.scenario]??CONTACT_CONTINUATIONS[e.contact];}
export function chooseIncomingScenario(id:CloseContactId,previous:readonly IncomingContact[]){
 const old=INCOMING_CONTACTS[id].length,extra=INCOMING_THREADS_138[id].length;
 const order=[0,1,2,...Array.from({length:extra},(_,i)=>old+i),...Array.from({length:old-3},(_,i)=>i+3)];
 const last=(i:number)=>{for(let k=previous.length-1;k>=0;k--)if(!previous[k].workStory&&previous[k].scenario===i)return k;return -1;};
 return order.reduce((best,i)=>last(i)<last(best)?i:best);
}

export type IncomingContact={workStory?:string;workEventAt?:number;workRecall?:NpcWorkRecall;invitation?:ContactInvitation;id:number;at:number;contact:CloseContactId;channel:ContactChannel;scenario:number;status:'new'|'read'|'answered'|'declined'|'missed';choice?:number;continuation?:number};
export type ContactInbox={nextId:number;items:Record<CharacterId,IncomingContact[]>;lastAt:Partial<Record<CharacterId,number>>};
export function initialContactInbox():ContactInbox{return {nextId:1,items:{vlad:[],alina:[]},lastAt:{}};}
export function contactInbox(s:Pick<GameState,'contactInbox'>){return s.contactInbox??initialContactInbox();}
export function activeContactInvitations(s:GameState,role:CharacterId){const at=gameMinutes(s.clock);return contactInbox(s).items[role].filter(e=>e.invitation?.status==='offered'&&at<e.invitation.expiresAt).reverse();}
export function unreadContacts(s:GameState,role:CharacterId){return contactInbox(s).items[role].filter(e=>e.status==='new'||e.status==='missed');}
export function incomingContent(e:IncomingContact){const story=e.workStory?npcStory(e.contact,e.workStory):undefined;if(!story)return scenarioContent(e.contact,e.scenario);
 const text=e.workEventAt!==undefined&&Math.floor(e.workEventAt/1440)<Math.floor(e.at/1440)?story.text.replace(/Сегодня/g,'В тот день').replace(/сегодня/g,'в тот день'):story.text;
 return {...story,text:npcRecallPrefix(e.contact,e.workRecall)+text};}
export type IncomingContactCommand={type:'contact_meet_here';contact:CloseContactId;place:import('./contactInvitations128').InvitationPlace}|LifeStoryCommand|import('./pairRide130').PairRideCommand|import('./taxi130').TaxiCommand|import('./socialPlans130').SocialPlanCommand|ContactLoanCommand|{type:'contact_invitation_answer';id:number;accept:boolean}|{type:'contact_incoming_read'|'contact_incoming_decline';id:number}|{type:'contact_incoming_reply'|'contact_incoming_continue';id:number;choice:number};
export function validContactInbox(v:unknown):v is ContactInbox{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const s=v as ContactInbox;
 if(!Number.isSafeInteger(s.nextId)||s.nextId<1||!s.items||Object.keys(s.items).sort().join(',')!=='alina,vlad'||!s.lastAt||!Object.entries(s.lastAt).every(([k,n])=>['vlad','alina'].includes(k)&&Number.isSafeInteger(n)&&n>=0))return false;
 const ids=new Set<number>();
 return (['vlad','alina'] as const).every(role=>{let prev=0;return Array.isArray(s.items[role])&&s.items[role].length<=80&&s.items[role].every(e=>{
 if(!e||!Number.isSafeInteger(e.id)||e.id<=prev||e.id>=s.nextId||ids.has(e.id)||!Number.isSafeInteger(e.at)||e.at<0||!isCloseContactId(e.contact)||!['sms','call'].includes(e.channel)||!Number.isInteger(e.scenario)||!scenarioContent(e.contact,e.scenario)||!['new','read','answered','declined','missed'].includes(e.status)||(e.status==='missed'&&e.channel!=='call')||(e.status==='answered'?!(Number.isInteger(e.choice)&&e.choice!>=0&&e.choice!<incomingContent(e).branches.length):e.choice!==undefined))return false;
 if(e.workStory!==undefined&&(!npcStory(e.contact,e.workStory)||e.invitation!==undefined||!Number.isSafeInteger(e.workEventAt)||e.workEventAt!<0||e.workEventAt!>e.at)||e.workStory===undefined&&e.workEventAt!==undefined)return false;
 if(e.workRecall!==undefined&&(e.workEventAt===undefined||!validNpcWorkRecall(e.workRecall,e.contact,e.workEventAt)))return false;
 if(!validContactInvitation(e.invitation,e.contact,e.at,role)||e.invitation?.reason!==undefined&&(e.status==='answered'||e.channel!=='sms'||e.workStory!==undefined||e.continuation!==undefined))return false;
 if(e.continuation!==undefined&&(!canContinueIncoming({...e,continuation:undefined})||!Number.isInteger(e.continuation)||e.continuation<0||e.continuation>=continuationContent(e).length))return false;
 prev=e.id;ids.add(e.id);return true;
 });});
}
// Deterministic, bounded and online-only. Never start tasks, charge money or require replies.
export function advanceContactInbox(s:GameState,online:readonly CharacterId[]){
 const at=gameMinutes(s.clock),minute=s.clock.minute,day=s.clock.day;
 if(!online.length)return;
 advanceContactLoans(s);
 const m=s.contactInbox??=initialContactInbox();
 for(const role of online){
  const list=m.items[role];
  for(const e of list){if(e.channel==='call'&&e.status==='new'&&at-e.at>=12)e.status='missed';if(e.invitation?.status==='offered'&&(at>=e.invitation.expiresAt||e.invitation.townVisitStart!==undefined&&invitationDenial(s,role,e.contact,e.invitation.place,undefined,e.invitation.townVisitStart)==='Друг уже ушёл или встреча закончилась')){e.invitation.status='expired';if(e.invitation.reason!==undefined&&e.status==='new')e.status='read';}}
  if(minute<9*60||minute>=21*60||s.characters[role].pose==='sleep'||s.characters[role].pose==='work'||s.activeShifts[role])continue;

  // One extra invitation-only slot in the afternoon/evening. Unanswered routine messages never block it.
  const dayItems=list.filter(e=>Math.floor(e.at/1440)===day-1);
  const ownOffers=dayItems.filter(e=>e.invitation);
  if(minute>=840&&minute<=1140&&(dayItems.length>0||list.filter(e=>e.status==='new'||e.status==='missed').length>=5)
    &&!dayItems.some(e=>e.invitation?.reason!==undefined)
    &&!list.some(e=>e.invitation?.status==='offered'&&at<e.invitation.expiresAt)
    &&(!s.pubPlan||at>=s.pubPlan.expiresAt)
    &&(m.lastAt[role]===undefined||at-m.lastAt[role]!>=90)){
   const candidates=CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle===role&&!ownOffers.some(e=>e.contact===id))
    .sort((a,b)=>(list.filter(e=>e.contact===a&&e.invitation).at(-1)?.at??-1)-(list.filter(e=>e.contact===b&&e.invitation).at(-1)?.at??-1));
   for(const id of candidates){
    const previous=list.filter(e=>e.contact===id&&e.invitation).map(e=>e.invitation!);
    const invitation=proposeFriendMeeting(s,role,id,previous);if(!invitation)continue;
    list.push({id:m.nextId++,at,contact:id,channel:'sms',scenario:0,status:'new',invitation});
    m.items[role]=list.slice(-80);m.lastAt[role]=at;break;
   }
   if(m.lastAt[role]===at)continue;
  }
  if(m.lastAt[role]!==undefined&&at-m.lastAt[role]!<180)continue;
  const today=list.filter(e=>Math.floor(e.at/1440)===day-1&&e.invitation?.reason===undefined);
  if(today.length>=3||list.filter(e=>e.status==='new'||e.status==='missed').length>=5)continue;
  if(minute<9*60+(role==='vlad'?20:0)+today.length*180)continue;
  const own=CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle===role),other=CLOSE_CONTACT_IDS.filter(id=>contactProfile(id).circle!==role);
  const recent=new Set(dayItems.map(e=>e.contact));
  const order=[...own,...other];
  const present=new Set(s.guestVisits?.items.filter(v=>v.phase!=='leaving').map(v=>v.contact)??[]);
  for(const id of CLOSE_CONTACT_IDS)if(Object.values(s.world.places).some(p=>p==='residence-'+id))present.add(id);
  for(const g of s.coffeehouse?.guests??[])present.add(g.contact);for(const g of s.pub?.guests??[])present.add(g.contact);if(s.guestVisits?.outing)present.add(s.guestVisits.outing.contact);if(s.guestVisits?.secondOuting)present.add(s.guestVisits.secondOuting.contact);
  const ranked=order.filter(id=>!recent.has(id)&&!present.has(id)).sort((a,b)=>{
   const score=(id:CloseContactId)=>{const p=contactProfile(id),last=list.filter(e=>e.contact===id).at(-1)?.at??-100000;return (at-last)/180+(p.circle===role?6:0)+(p.initiative==='veryHigh'?3:p.initiative==='high'?1:0)+((day+order.indexOf(id))%7)/10;};
   return score(b)-score(a);
  });
  const live=!dayItems.some(e=>e.invitation)?ranked.flatMap(id=>{const invitation=proposeTownInvitation(s,role,id);return invitation?[{id,invitation}]:[];})[0]:undefined;
  const id=live?.id??ranked[0];if(!id)continue;
  const previous=list.filter(e=>e.contact===id&&e.invitation?.reason===undefined),scenario=chooseIncomingScenario(id,previous);
  let workStory=npcWorkStoryTopics(s,id).find(t=>!previous.some(e=>e.workStory===t.id&&(e.workEventAt??e.at)===t.eventAt)&&!s.contactMailbox?.items[role].some(e=>e.contact===id&&e.topic===t.id&&(e.workEventAt??e.at)===t.eventAt));
  const channel:ContactChannel=live||workStory?.id.startsWith('npc135_trip_')?'sms':(day+today.length+order.indexOf(id))%3===0?'call':'sms';
  const messageId=m.nextId++;const reserveAfternoon=day%2===0&&s.world.places[role]==='home'&&minute<720&&id!=='alinaMom';const invitation=live?.invitation??(!reserveAfternoon&&!dayItems.some(e=>e.invitation)&&!((id==='vityok'||id==='sonya')&&scenario===2)?(proposePlannedOuting(s,role,id)??proposeContactInvitation(s,role,id)):undefined);if(invitation)workStory=undefined;const workRecall=workStory?npcWorkRecall(s,role,id,workStory.eventAt):undefined;list.push({id:messageId,at,contact:id,channel,scenario,status:'new',...(workStory?{workStory:workStory.id,workEventAt:workStory.eventAt}:{}),...(workRecall?{workRecall}:{}),...(invitation?{invitation}:{})});if(!workStory&&!live)offerContactLoan(s,id,role,messageId,scenario);m.items[role]=list.slice(-80);m.lastAt[role]=at;
 }
}
export function applyIncomingContact(source:GameState,role:CharacterId,c:Record<string,unknown>){
 if(c.type==='contact_meet_here'){if(!isCloseContactId(c.contact)||typeof c.place!=='string'||!Object.hasOwn(CONTACT_INVITATIONS[c.contact],c.place)||c.place!==source.world.places[role])return {ok:false as const,reason:'Выберите доступное место встречи'};return acceptContactInvitation(source,role,c.contact,c.place as InvitationPlace);}
 if(c.type==='contact_story_answer')return applyLifeStoryAnswer(source,role,c);
 if(c.type==='contact_loan_answer')return applyContactLoan(source,role,c);
 if(c.type==='contact_invitation_answer'){
  const old=contactInbox(source).items[role].find(e=>e.id===c.id),i=old?.invitation;
  if(!old||!i||i.status!=='offered'||gameMinutes(source.clock)>=i.expiresAt||typeof c.accept!=='boolean')return {ok:false as const,reason:'Приглашение уже недоступно'};
  const result=c.accept?acceptContactInvitation(source,role,old.contact,i.place,i.planned,i.townVisitStart):{ok:true as const,state:structuredClone(source)};
  if(!result.ok)return result;
  const s=result.state,e=s.contactInbox!.items[role].find(e=>e.id===old.id)!;e.invitation!.status=c.accept?'accepted':'declined';if(e.status==='new')e.status='read';if(!c.accept)s.revision++;return {ok:true as const,state:s};
 }
 if(!['contact_incoming_read','contact_incoming_decline','contact_incoming_reply','contact_incoming_continue'].includes(String(c.type))||!Number.isSafeInteger(c.id))return {ok:false as const,reason:'Неизвестный разговор'};
 const old=contactInbox(source).items[role].find(e=>e.id===c.id);
 if(!old)return {ok:false as const,reason:'Разговор недоступен'};
 if((old.invitation?.townVisitStart!==undefined||old.invitation?.reason!==undefined)&&(c.type==='contact_incoming_reply'||c.type==='contact_incoming_continue'))return {ok:false as const,reason:'Ответь на приглашение'};
 if(c.type==='contact_incoming_continue'){
  if(!canContinueIncoming(old)||typeof c.choice!=='number'||!Number.isInteger(c.choice)||c.choice<0||c.choice>=continuationContent(old).length)return {ok:false as const,reason:'Продолжение недоступно'};
  const s=structuredClone(source);s.contactInbox!.items[role].find(e=>e.id===old.id)!.continuation=c.choice;s.revision++;return {ok:true as const,state:s};
 }
 if(old.status==='answered'||old.status==='declined')return {ok:false as const,reason:'Разговор завершён'};
 if(c.type==='contact_incoming_read'&&old.status==='read')return {ok:true as const,state:source};
 if(c.type==='contact_incoming_reply'&&!(typeof c.choice==='number'&&Number.isInteger(c.choice)&&c.choice>=0&&c.choice<incomingContent(old).branches.length))return {ok:false as const,reason:'Выбери ответ'};
 const s=structuredClone(source),e=s.contactInbox!.items[role].find(x=>x.id===c.id)!;
 if(c.type==='contact_incoming_read')e.status='read';
 else if(c.type==='contact_incoming_decline'){e.status='declined';if(e.invitation?.status==='offered')e.invitation.status='declined';}
 else{
  e.status='answered';e.choice=c.choice as number;
  recordContactBond(s,e.contact,role,'phone');
 }
 s.revision++;return {ok:true as const,state:s};
}
