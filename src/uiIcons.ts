import {residentialRecord} from './shared/residentialHomes';
// Small, self-contained two-tone SVGs. No external icon font, network or animation.
// Paths are trusted static source, never user-provided strings.
const shapes = {
 phone:'<rect class="icon-fill" x="6" y="2" width="12" height="20" rx="3"/><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 5h4M10 19h4"/><path d="M9 8h6v7H9z" opacity=".55"/>',
 chart:'<path class="icon-fill" d="M4 13h4v8H4zM10 9h4v12h-4zM16 4h4v17h-4z"/><path d="M4 21v-8h4v8m2 0V9h4v12m2 0V4h4v17M3 21h19"/><path d="m4 8 4-3 4 1 4-3"/>',
 pause:'<rect class="icon-fill" x="3" y="3" width="18" height="18" rx="6"/><path d="M9 8v8m6-8v8" stroke-width="3"/>',
 play:'<rect class="icon-fill" x="3" y="3" width="18" height="18" rx="6"/><path d="m9 7 8 5-8 5z" fill="currentColor"/>',
 map:'<path class="icon-fill" d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/><circle cx="14.5" cy="10" r="2" fill="currentColor"/>',
 paw:'<ellipse class="icon-fill" cx="6" cy="8" rx="2" ry="3"/><ellipse cx="6" cy="8" rx="2" ry="3"/><ellipse cx="11" cy="5.5" rx="2" ry="3"/><ellipse cx="16.5" cy="7" rx="2" ry="3"/><ellipse cx="20" cy="11.5" rx="1.5" ry="2.3"/><path class="icon-fill" d="M7 15c3-5 6-5 10 0s-1 7-5 5c-4 2-8-1-5-5Z"/><path d="M7 15c3-5 6-5 10 0s-1 7-5 5c-4 2-8-1-5-5Z"/>',
 bell:'<path class="icon-fill" d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4z"/><path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 21h4M12 2v2"/><path d="M3 8a9 9 0 0 1 2-4m14 0a9 9 0 0 1 2 4"/>',
 mail:'<rect class="icon-fill" x="3" y="5" width="18" height="14" rx="3"/><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6M3 18l6-6m12 6-6-6"/>',
 chat:'<path class="icon-fill" d="M3 4h18v13H10l-5 4v-4H3z"/><path d="M3 4h18v13H10l-5 4v-4H3zM7 9h10M7 13h7"/>',
 case:'<rect class="icon-fill" x="3" y="7" width="18" height="14" rx="3"/><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M3 12l9 3 9-3M10 13v3h4v-3"/>',
 book:'<path class="icon-fill" d="M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z"/><path d="M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v15M6 9h3m-3 4h3m6-4h3m-3 4h3"/>',
 bag:'<path class="icon-fill" d="M5 8h14l2 13H3z"/><path d="M5 8h14l2 13H3zM8 10V6a4 4 0 0 1 8 0v4M8 15h8"/>',
 wallet:'<rect class="icon-fill" x="3" y="5" width="18" height="15" rx="3"/><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10V6l13-3M21 11h-7v6h7M16.5 14h.1"/>',
 couch:'<path class="icon-fill" d="M5 11V7q0-2 2-2h10q2 0 2 2v4l2 1v6H3v-6z"/><path d="M5 11V7q0-2 2-2h10q2 0 2 2v4m-14 0q-3-1-3 3v4h20v-4q0-4-3-3v3H5zM5 18v3m14-3v3M12 5v8"/>',
 heart:'<path class="icon-fill" d="M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z"/><path d="M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6zM7 12h3l2-3 2 5 2-2h2"/>',
 home:'<path class="icon-fill" d="m3 11 9-8 9 8v10H3z"/><path d="m2 11 10-8 10 8M5 10v11h14V10M10 21v-6h4v6M7 11h3M14 11h3"/>',
 film:'<rect class="icon-fill" x="3" y="7" width="18" height="14" rx="2"/><path d="M3 7 20 3l1 4-18 4zM3 11v10h18V7M8 6l3 3m4-5 3 3m-8 7 5 3-5 3z"/>',
 health:'<rect class="icon-fill" x="3" y="6" width="18" height="15" rx="4"/><rect x="3" y="6" width="18" height="15" rx="4"/><path d="M8 6V3h8v3m-4 3v9m-4-4.5h8" stroke-width="2.4"/>',
 settings:'<path class="icon-fill" d="m9 3 6 0 1 3 3 1 2 4-2 3v3l-4 4H9l-4-4v-3l-2-3 2-4 3-1z"/><path d="m9 3 6 0 1 3 3 1 2 4-2 3v3l-4 4H9l-4-4v-3l-2-3 2-4 3-1z"/><circle cx="12" cy="12" r="3.5"/>',
 calendar:'<rect class="icon-fill" x="3" y="5" width="18" height="16" rx="3"/><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18M7 14h2m4 0h3m-9 4h2m4 0h3"/>',
 gift:'<rect class="icon-fill" x="4" y="10" width="16" height="11" rx="1"/><path d="M4 10v11h16V10M3 6h18v4H3zM12 6v15m0-15C4 8 4 0 8 3l4 3c8 2 8-6 4-3z"/>',
 star:'<path class="icon-fill" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/><path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1zM12 8v7m-3-4 6 0"/>',
 camera:'<rect class="icon-fill" x="3" y="7" width="18" height="14" rx="3"/><rect x="3" y="7" width="18" height="14" rx="3"/><path d="M7 7l2-4h6l2 4M17 11h1"/><circle cx="12" cy="14" r="4"/>',
 game:'<path class="icon-fill" d="M7 7h10q4 0 5 9 0 6-5 2l-3-3h-4l-3 3q-5 4-5-2 1-9 5-9z"/><path d="M7 7h10q4 0 5 9 0 6-5 2l-3-3h-4l-3 3q-5 4-5-2 1-9 5-9zM5 12h5m-2.5-2.5v5M16 11h.1m3 2h.1"/>',
 spa:'<path class="icon-fill" d="M3 16h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M3 16h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM8 12q-4-3 0-6t0-4m5 10q-4-3 0-6t0-4m5 10q-4-3 0-6t0-4"/>',
 scissors:'<circle cx="6" cy="17" r="4"/><circle cx="18" cy="17" r="4"/><path d="m9 14 9-11m-3 11L6 3m6 7 2-3"/>',
 fitness:'<path class="icon-fill" d="M3 8h4v8H3zm14 0h4v8h-4z"/><path d="M3 8h4v8H3zm14 0h4v8h-4zM7 11h10M1 10v4m22-4v4M7 6v12m10-12v12"/>',
 speaker:'<rect class="icon-fill" x="5" y="2" width="14" height="20" rx="4"/><rect x="5" y="2" width="14" height="20" rx="4"/><circle cx="12" cy="8" r="2"/><circle cx="12" cy="15.5" r="4"/>',
 tools:'<path class="icon-fill" d="m4 5 4-2 4 4-2 2 11 10-2 2L8 10 6 12 2 8z"/><path d="m4 5 4-2 4 4-2 2 11 10-2 2L8 10 6 12 2 8zM15 8l5-5 2 2-5 5M3 21l5-5"/>',
 wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-10 4a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r="1.5" fill="currentColor"/>',
 tv:'<rect class="icon-fill" x="3" y="5" width="18" height="14" rx="2"/><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 22h8m-4-3v3m-2-13 6 3-6 3z"/>',
 user:'<circle class="icon-fill" cx="12" cy="7" r="4"/><circle cx="12" cy="7" r="4"/><path class="icon-fill" d="M4 22v-3a8 8 0 0 1 16 0v3z"/><path d="M4 22v-3a8 8 0 0 1 16 0v3z"/>',
 habits:'<path class="icon-fill" d="M4 12a8 8 0 0 1 16 0 8 8 0 0 1-16 0"/><path d="M4 12a8 8 0 0 1 13-6l3-3v6h-6M20 12a8 8 0 0 1-13 6l-3 3v-6h6M9 12l2 2 4-5"/>',
 news:'<rect class="icon-fill" x="4" y="3" width="16" height="18" rx="2"/><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 7h10M7 11h4v4H7zM14 11h3m-3 4h3M7 18h10"/>',
 leaf:'<path class="icon-fill" d="M4 18C2 4 13 3 21 3c0 12-6 19-17 15"/><path d="M4 18C2 4 13 3 21 3c0 12-6 19-17 15M3 22 17 7m-8 8v-5m0 5h6"/>',
 car:'<path class="icon-fill" d="m3 10 3-6h12l3 6v8H3z"/><path d="m3 10 3-6h12l3 6v8H3zM3 10h18M5 18v3m14-3v3M6 14h2m8 0h2"/>',
 tree:'<path class="icon-fill" d="M12 2 3 16h5l-3 4h14l-3-4h5z"/><path d="M12 2 3 16h5l-3 4h14l-3-4h5zM12 20v3"/>',
 cup:'<path class="icon-fill" d="M4 8h13v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M4 8h13v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 9h2a3 3 0 0 1 0 6h-2M7 5V2m5 3V2"/>',
 food:'<path d="M5 3v7m3-7v7m3-7v7M5 10q3 5 6 0M8 13v9M18 3q-4 5-4 10h4v9"/>',
 toilet:'<path class="icon-fill" d="M5 3h7v10h9v2q0 5-6 5H8v2H5v-6z"/><path d="M5 3h7v10h9v2q0 5-6 5H8v2H5v-6zM5 7h7M12 13H5m8-3h7v3"/><path d="M8 5h1"/>',
 bubbles:'<circle class="icon-fill" cx="9" cy="15" r="6"/><circle cx="9" cy="15" r="6"/><circle cx="17.5" cy="7" r="4.5"/><circle cx="5" cy="4" r="2"/><path d="M6 14q0-2 2-2m8-6 1-1"/>',
 walk:'<circle cx="14" cy="4" r="2"/><path d="m9 9 4-2 4 5 4 1m-8-6-2 8-5 6m5-6 5 3 2 4M9 9l-3 5-3 1"/>',
 sleep:'<path class="icon-fill" d="M21 15A9 9 0 0 1 9 3a9 9 0 1 0 12 12Z"/><path d="M21 15A9 9 0 0 1 9 3a9 9 0 1 0 12 12ZM15 3h5l-5 5h5"/>',
} as const;
export type UiIcon = keyof typeof shapes;
export function iconMarkup(name:UiIcon,extra=''){return '<svg class="soh-icon '+extra+'" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>';}
const themes={green:['#e4efe1','#3d684d'],gold:['#fbefd8','#946526'],blue:['#e3edf6','#386589'],rose:['#f5e5e6','#9a5260'],violet:['#ede7f6','#715a92']} as const;
type Theme=keyof typeof themes;
export const appIcons:Record<string,[UiIcon,Theme]> = {
 gameSettings:['settings','green'],media:['film','violet'],album:['camera','blue'],messages:['chat','blue'],contacts:['user','green'],workSms:['chat','green'],workMail:['mail','violet'],weekends:['calendar','gold'],holidays:['gift','rose'],hobbies:['star','violet'],events:['star','gold'],consoles:['game','violet'],spa:['spa','blue'],barber:['scissors','gold'],health:['health','rose'],fitness:['fitness','green'],speakers:['speaker','violet'],home:['home','green'],renovation:['tools','gold'],feed:['news','blue'],audio:['speaker','blue'],finance:['wallet','gold'],subscriptions:['tv','violet'],internet:['wifi','blue'],utilities:['home','gold'],mobile:['phone','blue'],furnishing:['couch','gold'],delivery:['bag','green'],jobs:['case','gold'],calendar:['calendar','blue'],family:['heart','rose'],pets:['paw','gold'],education:['book','blue'],career:['case','green'],relationship:['heart','rose'],profiles:['user','blue'],autonomy:['habits','green'],rewards:['star','gold'],
};
export const folderIcons:Record<string,[UiIcon,Theme]>={family:['heart','rose'],home:['home','green'],work:['case','blue'],leisure:['film','violet'],health:['health','green'],settings:['settings','gold']};
export function iconElement(name:UiIcon,theme:Theme,cls:string){const span=document.createElement('span');span.className=cls;span.setAttribute('aria-hidden','true');span.style.setProperty('--icon-bg',themes[theme][0]);span.style.setProperty('--icon-color',themes[theme][1]);span.innerHTML=iconMarkup(name);return span;}

export const placeIcons:Record<import('./shared/locations').PlaceId,UiIcon>={...residentialRecord<UiIcon>(()=>'home'),'sea-breeze':'spa','snow-valley':'tree','garden-shop':'tree',resort:'spa',home:'home',district:'map',industrial:'case',venue:'game',lake:'tree',spa:'spa',grooming:'paw','dev-studio':'case',salon:'scissors',barber:'scissors',clinic:'health',fitness:'fitness',buildshop:'tools',petshop:'paw',electronics:'tv',clothing:'bag',market:'bag',cafe:'cup',coffeehouse:'cup',pub:'cup',park:'leaf',education:'book','work-it':'case','work-detail':'car','work-marketing':'news','work-clinic':'paw'};
export const needIcons:Record<import('./shared/life').VitalNeed,UiIcon>={hunger:'food',energy:'sleep',bladder:'toilet',hygiene:'bubbles',social:'heart',fun:'game',comfort:'couch'};
export const petIcons:Record<string,UiIcon>={feed:'food',loadFeeder:'food',treat:'food',fishTreat:'food',pet:'heart',brush:'paw',bathe:'bubbles',call:'bell',play:'game',fetch:'game',toy:'gift',mat:'sleep',bedTogether:'sleep',leaveBed:'sleep',perch:'couch',scratch:'paw'};
export function prependIcon(el:HTMLElement,name:UiIcon,theme:Theme='green'){el.prepend(iconElement(name,theme,'inline-game-icon'));}