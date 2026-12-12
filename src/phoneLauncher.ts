import {appIcons,folderIcons,iconElement} from './uiIcons';
import type {BillingApp} from './billingUI';
export type App = 'rewards' | 'gameSettings' | 'renovation' | 'media' | 'album' | 'messages' | 'contacts' | 'workSms' | 'workMail' | 'holidays' | 'hobbies' | 'events' | 'weekends' | 'spa' | 'barber' | 'consoles' | 'health' | 'fitness' | 'speakers' | 'home' | 'audio' | 'feed' | 'furnishing' | 'delivery' | 'jobs' | 'calendar' | 'family' | 'pets' | 'education' | 'career' | 'relationship' | 'profiles' | 'autonomy' | BillingApp;
export const apps: Record<App,[string,string]> = {
  gameSettings:['⚙','Настройки игры'],
  media:['🎬','Медиатека'],
  album:['📷','Фотоальбом'],
  contacts:['👥','Контакты'],messages:['💬','Переписка'], workSms:['💬','Рабочие СМС'], workMail:['✉','Рабочая почта'],
  weekends:['📅','Наши планы'],
  holidays:['🎉','Праздники'],hobbies:['🎨','Хобби'],events:['✨','События'],
  consoles:['🎮','Игровые консоли'],
  spa:['♨️','SPA Лагуна'],
  barber:['💈','BRO'],
  health:['🏥','Добрый доктор'],
  fitness:['🏋️','PULSE Fitness'],
  speakers:['🔊','Умные колонки'],
  home:['🏠','Чистота дома'],renovation:['🛠️','Ремонт'],
  feed:['📲','Лента'],
  audio:['🔊','Звук'],
  finance:['💳','Финансы'], subscriptions:['📺','Подписки'], internet:['🌐','Интернет'],
  utilities:['🏠','ЖКХ'], mobile:['📱','Мобильная связь'],
  furnishing:['🛋️','Мебель и дом'],delivery:['🛍️','Доставка'],jobs:['🧰','Подработки'],calendar:['📅','Календарь'],
  family:['❤️','Семья'],pets:['🐾','Питомцы'],education:['🎓','Обучение и курсы'],
  career:['💼','Работа и карьера'],relationship:['♥','Мы вместе'],
  profiles:['👤','Профили'],
  autonomy:['🧠','Жизнь и привычки'],rewards:['✨','Награды за желания'],
};

export const PHONE_QUICK:readonly App[]=['contacts','messages','career','delivery','weekends','calendar','education','pets','finance'];
export type PhoneHomeCard={app:App;title:string;detail:string};
export const PHONE_FOLDERS=[
 {id:'family',icon:'❤️',title:'Семья',hint:'Близкие, питомцы, привычки',ids:['family','messages','contacts','relationship','profiles','pets','album','autonomy','rewards']},
 {id:'home',icon:'🏠',title:'Дом и покупки',hint:'Доставка, мебель, ремонт',ids:['delivery','furnishing','renovation','home','speakers']},
 {id:'work',icon:'💼',title:'Работа и учёба',hint:'Карьера, курсы, подработки',ids:['workSms','workMail','career','education','jobs']},
 {id:'leisure',icon:'🎬',title:'Досуг и планы',hint:'Календарь, кино, игры',ids:['weekends','calendar','holidays','events','hobbies','media','consoles','feed']},
 {id:'health',icon:'🌿',title:'Здоровье и уход',hint:'Врач, спорт, SPA, BRO',ids:['health','fitness','spa','barber']},
 {id:'settings',icon:'⚙️',title:'Счета и настройки',hint:'Бюджет, связь, звук',ids:['finance','utilities','internet','mobile','subscriptions','audio','gameSettings']},
] as const satisfies readonly {id:string;icon:string;title:string;hint:string;ids:readonly App[]}[];
export type FolderId=typeof PHONE_FOLDERS[number]['id']|'all';
const short:Partial<Record<App,string>>={gameSettings:'Настройки игры',career:'Карьера',education:'Обучение',furnishing:'Мебель',delivery:'Доставка еды',relationship:'Отношения',rewards:'Награды',autonomy:'Привычки',family:'Семья дома',pets:'Питомцы',home:'Чистота',consoles:'Консоли',feed:'Лента новостей',barber:'Парикмахерская BRO',health:'Врач',fitness:'Фитнес',spa:'SPA',mobile:'Связь',finance:'Финансы',weekends:'Наши планы'};
const aliases:Partial<Record<App,string>>={delivery:'еда продукты заказать пицца роллы магазин покупки курьер',finance:'деньги бюджет расходы доходы банк счета',utilities:'счета оплата коммуналка свет вода',internet:'счета оплата вайфай wifi',mobile:'счета оплата телефон тариф',subscriptions:'счета оплата netflix youtube подписка',education:'курсы навыки учеба обучение экзамен практика сертификат реконструкция кодинг',career:'работа зарплата бизнес салон студия разработка',jobs:'заработок такси склад курьер работа',furnishing:'покупки кровать диван лесенка склад расстановка интерьер',renovation:'обои пол стены лампы ванна ремонт строительство',home:'уборка пыль робот пылесос клининг уборщица',speakers:'музыка колонка будильник',audio:'музыка громкость звук',gameSettings:'настройки сброс читы диагностика fps',pets:'собака кот верделл симба корм',family:'статус потребности семья',messages:'чат сообщение написать партнеру',contacts:'друзья мама близкие смс звонок позвонить контакты кузя юра витек ваня алиса ксюша соня встреча встречи приглашения паб кафе кофейня компания',workSms:'смс чат клиент заказчик переписка сообщение',workMail:'почта письмо email клиент заказчик сообщение',relationship:'отношения вместе любовь совместные действия',profiles:'персонаж навыки коллекции вкусы',rewards:'награды счастье очки желания бонус магазин активировать',autonomy:'автономия режим привычки мысли',calendar:'дата день расписание урок смена',weekends:'поездка отдых планы свидание',holidays:'праздник день рождения новый год',events:'события история',hobbies:'увлечения хобби',media:'фильм сериал кино телевизор ютуб netflix',consoles:'игра ps5 nintendo приставка',health:'врач больница клиника питомцы здоровье',fitness:'спорт зал тренировки',spa:'бассейн сауна массаж',barber:'стрижка волосы уход',album:'фотографии снимки фото',feed:'новости лента'};
export function phoneSearch(query:string):App[]{const norm=(s:string)=>s.toLowerCase().replace(/ё/g,'е').trim();const terms=norm(query).split(/\s+/).filter(Boolean);return PHONE_FOLDERS.flatMap(g=>g.ids).filter(id=>{const hay=norm([apps[id][1],short[id],aliases[id]].filter(Boolean).join(' '));return terms.every(t=>hay.includes(t));});}
export function phoneFolderFor(id:App){return PHONE_FOLDERS.find(g=>(g.ids as readonly App[]).includes(id))?.id;}
export function createPhoneLauncher(root:HTMLElement,open:(id:App)=>void,changed:()=>void){
 let folder:FolderId|null=null,unread=0,contactUnread=0,smsUnread=0,mailUnread=0,homeCards:readonly PhoneHomeCard[]=[];
 root.classList.add('phone-launcher');
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',label='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=label;return n;};
 const searchRow=el('div','phone-search-row'),search=el('input');search.type='search';search.placeholder='Найти приложение';search.setAttribute('aria-label','Поиск приложений');search.dataset.phoneSearch='';search.autocomplete='off';search.enterKeyHint='search';
 const clear=el('button','phone-search-clear','×');clear.type='button';clear.setAttribute('aria-label','Очистить поиск');clear.hidden=true;searchRow.append(search,clear);
 const content=el('div','phone-launch-content');root.replaceChildren(searchRow,content);
 const label=(title:string)=>el('h3','phone-group-title',title);
 function badge(kind:'chatUnread'|'contactUnread'|'phoneFolderUnread'|'workSmsUnread'|'workMailUnread'|'workFolderUnread'){const count=kind==='contactUnread'?contactUnread:kind==='phoneFolderUnread'?unread+contactUnread:kind==='workSmsUnread'?smsUnread:kind==='workMailUnread'?mailUnread:kind==='workFolderUnread'?smsUnread+mailUnread:unread;const b=el('b','chat-unread');b.dataset[kind]='';b.hidden=!count;b.textContent=String(count);b.setAttribute('aria-label','Непрочитанных сообщений: '+count);return b;}
 function tile(id:App,quick=false){const b=el('button','phone-app-tile');b.type='button';b.dataset.phoneApp=id;b.setAttribute('aria-label',apps[id][1]);b.append(iconElement(...appIcons[id],'phone-app-icon'),el('strong','phone-app-label',quick?(short[id]??apps[id][1]):apps[id][1]));if(id==='messages')b.append(badge('chatUnread'));if(id==='contacts')b.append(badge('contactUnread'));if(id==='workSms')b.append(badge('workSmsUnread'));if(id==='workMail')b.append(badge('workMailUnread'));b.onclick=()=>{search.blur();open(id);};return b;}
 function renderHomeCards(){const section=content.querySelector<HTMLElement>('[data-phone-today]');if(!section)return;section.replaceChildren();section.hidden=!homeCards.length;if(!homeCards.length)return;section.append(label('Сейчас в игре'));for(const item of homeCards){const b=el('button','phone-today-card');b.type='button';b.dataset.phoneTodayApp=item.app;b.append(iconElement(...appIcons[item.app],'phone-today-icon'));const words=el('div','phone-today-copy');words.append(el('strong','',item.title),el('small','',item.detail));b.append(words);b.onclick=()=>open(item.app);section.append(b);}}
 function updateContactBadges(){for(const [attr,count] of [['data-chat-unread',unread],['data-contact-unread',contactUnread],['data-phone-folder-unread',unread+contactUnread]] as const)for(const b of root.querySelectorAll<HTMLElement>('['+attr+']')){b.hidden=!count;b.textContent=String(count);b.setAttribute('aria-label','Непрочитанных сообщений и событий: '+count);}}
 function render(resetScroll=false){
  const q=search.value.trim();clear.hidden=!search.value;content.replaceChildren();
  if(q||folder){const group=PHONE_FOLDERS.find(g=>g.id===folder);const ids=q?phoneSearch(q):group?[...group.ids]:phoneSearch('');content.append(label(q?'Найдено: '+ids.length:group?.title??'Все приложения'));const list=el('div','phone-app-list');for(const id of ids)list.append(tile(id));content.append(list);if(!ids.length)content.append(el('p','phone-empty','Ничего не найдено. Попробуй другое слово.'));}
  else{const top=el('div','phone-launch-heading');top.append(label('Быстрый доступ'));const all=el('button','phone-all-apps','Все '+phoneSearch('').length);all.type='button';all.dataset.phoneFolder='all';all.onclick=()=>{folder='all';render(true);changed();};const rewards=el('button','phone-all-apps phone-reward-shortcut','Награды');rewards.prepend(iconElement('star','gold','phone-reward-icon'));rewards.type='button';rewards.dataset.phoneRewards='';rewards.onclick=()=>open('rewards');top.append(rewards,all);const quick=el('div','phone-quick-grid');for(const id of PHONE_QUICK.slice(0,6))quick.append(tile(id,true));const today=el('section','phone-today');today.dataset.phoneToday='';const more=el('div','phone-quick-grid');for(const id of PHONE_QUICK.slice(6))more.append(tile(id,true));content.append(top,quick,today,more,label('Разделы'));renderHomeCards();const folders=el('div','phone-folder-grid');for(const g of PHONE_FOLDERS){const b=el('button','phone-folder');b.type='button';b.dataset.phoneFolder=g.id;b.append(iconElement(...folderIcons[g.id],'phone-folder-icon'),el('strong','phone-folder-title',g.title),el('small','phone-folder-hint',g.hint),el('small','phone-folder-count',g.ids.length+' прил.'));if(g.id==='family')b.append(badge('phoneFolderUnread'));if(g.id==='work')b.append(badge('workFolderUnread'));b.onclick=()=>{folder=g.id;render(true);changed();};folders.append(b);}content.append(folders);}
  if(resetScroll)root.scrollTop=0;
 }
 search.addEventListener('input',()=>{render(true);changed();});search.addEventListener('search',()=>{render(true);changed();});clear.onclick=()=>{search.value='';render(true);changed();search.focus();};
 render();
 return {reset(){folder=null;search.value='';render(true);},back(){if(search.value){search.value='';render(true);return true;}if(folder){folder=null;render(true);return true;}return false;},hasContext:()=>!!folder||!!search.value,title:()=>search.value.trim()?'Поиск':PHONE_FOLDERS.find(g=>g.id===folder)?.title??(folder==='all'?'Все приложения':''),setUnread(count:number){if(unread===count)return;unread=count;updateContactBadges();},setContactUnread(count:number){if(contactUnread===count)return;contactUnread=count;updateContactBadges();},setHomeCards(cards:readonly PhoneHomeCard[]){if(JSON.stringify(cards)===JSON.stringify(homeCards))return;homeCards=cards;renderHomeCards();},setWorkUnread(sms:number,mail:number){if(smsUnread===sms&&mailUnread===mail)return;smsUnread=sms;mailUnread=mail;for(const [attr,count] of [['data-work-sms-unread',sms],['data-work-mail-unread',mail],['data-work-folder-unread',sms+mail]] as const)for(const b of root.querySelectorAll<HTMLElement>('['+attr+']')){b.hidden=!count;b.textContent=String(count);b.setAttribute('aria-label','Непрочитанных сообщений: '+count);}},resume(){search.blur();}};
}
