import type {CharacterId} from './protocol';

export const PREVIEW_LOOKS = {
 alina:[
  ['signature','Исходный комплект'],
  ['home','Розовая футболка · домашние шорты'],
  ['summer','Молочная футболка оверсайз · джинсовые шорты'],
  ['pink','Малиновый топ · светлые короткие шорты'],
  ['sportshort','Голубое худи на молнии · спортивные шорты'],
  ['denim','Молочная футболка · голубые джинсы'],
  ['city','Зелёная футболка · бежевые брюки'],
  ['cozy','Сиреневое худи · домашние штаны'],
  ['street','Бежевое худи · джинсы'],
  ['wide','Приталенная футболка · широкие брюки'],
  ['highrise','Синий топ · светлые джинсы'],
  ['lounge','Сиренево-серый костюм на молнии'],
  ['pajamaRose','Розовая пижама · короткие шорты · мягкие тапочки'],
  ['pajamaMint','Мятная пижама с кантом · шорты · тапочки'],
  ['pajamaCream','Молочная домашняя футболка · персиковые шорты · тапочки'],
  ['silkBerry','Ягодный атласный топ · короткие шорты'],
  ['silkMidnight','Тёмно-синий атласный комплект · светлые тапочки'],
  ['datePearl','Жемчужный приталенный топ · бордовые брюки · кеды'],
  ["lavenderCity","Лавандовое худи · графитовые широкие брюки"],
  ["sageLounge","Шалфейная кофта на молнии · мягкие брюки"],
  ["roseSport","Пыльно-розовое худи на молнии · тёмные джинсы"],
  ["creamEvening","Кремовый приталенный топ · кофейные брюки"],
 ],
 vlad:[
  ['signature','Исходный комплект'],
  ['home','Зелёная футболка · длинные шорты'],
  ['denim','Терракотовая футболка оверсайз · широкие тёмные джинсы'],
  ['city','Чёрная футболка · бежевые брюки'],
  ['cozy','Синее худи · спортивные штаны'],
  ['street','Серое худи · тёмные джинсы'],
  ['track','Тёмный спортивный костюм · три полоски'],
  ['polo','Синее поло · светлые брюки'],
  ['cargo','Песочная футболка · брюки карго'],
  ['graphic','Графитовая футболка с принтом · джинсы'],
  ['athletic','Коричневое худи на молнии · джоггеры'],
  ['weekend','Голубое поло · длинные светлые шорты'],
  ['trackNavy','Синяя олимпийка · белая футболка · светлые кеды'],
  ['trackForest','Зелёная олимпийка · графитовая футболка · высокие кеды'],
  ['teeRetro','Молочная футболка с принтом · джинсы · красные кеды'],
  ['teeBlack','Чёрная футболка · светлые брюки · массивные кроссовки'],
  ['robeNavy','Тёмно-синий домашний халат · тапочки'],
  ['robeGrey','Серый домашний халат с поясом · мягкие тапочки'],
  ["urbanGraphite","Графитовое худи · тёмные карго"],
  ["sandCasual","Песочное поло · серые брюки"],
  ["sportBurgundy","Бордовая олимпийка · графитовые джоггеры"],
  ["oceanHoodie","Морское синее худи · широкие джинсы"],
 ],
} as const;

export const WARDROBE_SLOTS = ['upper','lower','footwear'] as const;
export type WardrobeSlot = typeof WARDROBE_SLOTS[number];
export type WardrobePieces = Record<WardrobeSlot,string>;
export interface SavedWardrobeLook {id:string;name:string;pieces:WardrobePieces}

export const WARDROBE_GROUPS = ['all','everyday','sport','home','smart'] as const;
export type WardrobeGroup = typeof WARDROBE_GROUPS[number];
export const WARDROBE_GROUP_LABELS:Record<WardrobeGroup,string> = {
 all:'Все',everyday:'Повседневное',sport:'Спорт',home:'Дом',smart:'На выход',
};
const LOOK_GROUPS:Record<CharacterId,Record<Exclude<WardrobeGroup,'all'>,readonly string[]>> = {
 alina:{
  everyday:["lavenderCity",'summer','denim','city','street','wide','highrise'],
  sport:["roseSport",'sportshort'],
  home:["sageLounge",'home','cozy','lounge','pajamaRose','pajamaMint','pajamaCream','silkBerry','silkMidnight'],
  smart:["creamEvening",'pink','datePearl'],
 },
 vlad:{
  everyday:["urbanGraphite","oceanHoodie",'denim','city','street','cargo','graphic','teeRetro','teeBlack'],
  sport:["sportBurgundy",'track','athletic','trackNavy','trackForest'],
  home:['home','cozy','robeNavy','robeGrey'],
  smart:["sandCasual",'polo','weekend'],
 },
};
export function wardrobeGroupForLook(role:CharacterId,look:string):WardrobeGroup{
 for(const group of ['everyday','sport','home','smart'] as const)if(LOOK_GROUPS[role][group].includes(look))return group;
 return 'all';
}

export function isPreviewLook(role:CharacterId,look:string):boolean{
 return PREVIEW_LOOKS[role].some(([id])=>id===look);
}
export const LONG_SLEEVE_LOOKS = ["lavenderCity","sageLounge","roseSport","urbanGraphite","sportBurgundy","oceanHoodie",'cozy','street','sportshort','lounge','track','athletic','trackNavy','trackForest','robeNavy','robeGrey'] as const;
export function previewLongSleeves(look:string):boolean{
 return LONG_SLEEVE_LOOKS.some(id=>id===look);
}

export const OUTFIT_CONTEXTS=['home','sleep','outdoor','work','sport','spa','date'] as const;
export type OutfitContext=typeof OUTFIT_CONTEXTS[number];
export const OUTFIT_LABELS:Record<OutfitContext,string>={
 home:'Дома',sleep:'Сон',outdoor:'Прогулки и поездки',work:'Работа',
 sport:'Спортзал',spa:'SPA и отдых',date:'Кафе и свидания',
};
export type PersonalWardrobe={
 owned:string[];
 worn:string;
 auto?:boolean;
 contexts?:Partial<Record<OutfitContext,string>>;
 equipped?:Partial<Record<WardrobeSlot,string>>;
 saved?:SavedWardrobeLook[];
};
export type OwnedWardrobe=Record<CharacterId,PersonalWardrobe>;

const WORK_PLACES=new Set(['industrial','work-it','work-detail','work-marketing','work-clinic','dev-studio','salon','barber','grooming','clinic']);
export function outfitContext(s:Pick<import('./protocol').GameState,'world'>&Partial<Pick<import('./protocol').GameState,'characters'>>,role:CharacterId):OutfitContext{
 const place=s.world.places[role];
 if(place==='home')return s.characters?.[role].sleepingOn||s.characters?.[role].pose==='sleep'?'sleep':'home';
 if(place==='fitness')return 'sport';
 if(place==='spa'||place==='resort')return 'spa';
 if(place==='cafe'||place==='venue')return 'date';
 if(WORK_PLACES.has(place))return 'work';
 return 'outdoor';
}
export function contextualLook(s:Pick<import('./protocol').GameState,'world'>&Partial<Pick<import('./protocol').GameState,'characters'>>,role:CharacterId){
 const p=s.world.wardrobe?.[role];if(!p)return 'signature';
 const look=p.auto?p.contexts?.[outfitContext(s,role)]:undefined;
 return look&&p.owned.includes(look)?look:p.worn;
}
export function wardrobePiecesForLook(role:CharacterId,look:string):WardrobePieces{
 return {
  upper:role+'-'+look+'-upper',
  lower:role+'-'+look+'-lower',
  footwear:role+'-'+look+'-footwear',
 };
}
export function wardrobePieceLook(role:CharacterId,slot:WardrobeSlot,id:string):string|undefined{
 const prefix=role+'-',suffix='-'+slot;
 if(!id.startsWith(prefix)||!id.endsWith(suffix))return undefined;
 const look=id.slice(prefix.length,-suffix.length);
 return isPreviewLook(role,look)?look:undefined;
}
export function isOwnedWardrobePiece(role:CharacterId,owned:readonly string[],slot:WardrobeSlot,id:string):boolean{
 const look=wardrobePieceLook(role,slot,id);
 return !!look&&owned.includes(look);
}
export function contextualOutfitChoices(s:Pick<import('./protocol').GameState,'world'>&Partial<Pick<import('./protocol').GameState,'characters'>>,role:CharacterId):readonly string[]{
 const p=s.world.wardrobe?.[role];if(!p)return [];
 const contextLook=p.auto?p.contexts?.[outfitContext(s,role)]:undefined;
 if(contextLook&&p.owned.includes(contextLook))return outfitChoices(contextLook);
 if(p.equipped){
  const fallback=wardrobePiecesForLook(role,p.worn);
  return WARDROBE_SLOTS.map(slot=>p.equipped?.[slot]??fallback[slot]);
 }
 return outfitChoices(p.worn);
}
export function currentWardrobePieces(s:Pick<import('./protocol').GameState,'world'>&Partial<Pick<import('./protocol').GameState,'characters'>>,role:CharacterId):WardrobePieces{
 const result=wardrobePiecesForLook(role,'signature');
 for(const id of contextualOutfitChoices(s,role)){
  for(const slot of WARDROBE_SLOTS)if(wardrobePieceLook(role,slot,id)){result[slot]=id;break;}
 }
 return result;
}
const LOWER_LABELS:Record<CharacterId,Record<string,string>>={
 alina:{
  lavenderCity:"Широкие брюки",sageLounge:"Мягкие брюки",roseSport:"Тёмные джинсы",creamEvening:"Кофейные брюки",
  home:'Домашние шорты',summer:'Джинсовые шорты',pink:'Светлые короткие шорты',
  sportshort:'Спортивные шорты',denim:'Голубые джинсы',city:'Бежевые брюки',
  cozy:'Домашние штаны',street:'Джинсы',wide:'Широкие брюки',highrise:'Светлые джинсы',
  lounge:'Брюки костюма',pajamaRose:'Пижамные шорты',pajamaMint:'Пижамные шорты',
  pajamaCream:'Персиковые шорты',silkBerry:'Атласные шорты',silkMidnight:'Атласные шорты',
  datePearl:'Бордовые брюки',
 },
 vlad:{
  urbanGraphite:"Тёмные карго",sandCasual:"Серые брюки",sportBurgundy:"Графитовые джоггеры",oceanHoodie:"Широкие джинсы",
  home:'Длинные шорты',denim:'Широкие тёмные джинсы',city:'Бежевые брюки',
  cozy:'Спортивные штаны',street:'Тёмные джинсы',track:'Спортивные штаны',
  polo:'Светлые брюки',cargo:'Брюки карго',graphic:'Джинсы',athletic:'Джоггеры',
  weekend:'Длинные светлые шорты',trackNavy:'Спортивные брюки',trackForest:'Спортивные брюки',
  teeRetro:'Джинсы',teeBlack:'Светлые брюки',robeNavy:'Нижняя часть халата',robeGrey:'Нижняя часть халата',
 },
};
const SLIPPER_LOOKS=new Set(['pajamaRose','pajamaMint','pajamaCream','silkBerry','silkMidnight','robeNavy','robeGrey']);
export function wardrobePieceLabel(role:CharacterId,look:string,slot:WardrobeSlot):string{
 if(look==='signature')return slot==='upper'?'Исходный верх':slot==='lower'?'Исходный низ':'Исходная обувь';
 const description=PREVIEW_LOOKS[role].find(([id])=>id===look)?.[1]??'Комплект';
 if(slot==='upper'){
  if(look==='lounge')return role==='alina'?'Сиренево-серая кофта':'Кофта на молнии';
  if(look==='silkMidnight')return 'Тёмно-синий атласный топ';
  if(look==='robeNavy')return 'Тёмно-синий домашний халат';
  if(look==='robeGrey')return 'Серый домашний халат';
  return description.split(' · ')[0];
 }
 if(slot==='lower')return LOWER_LABELS[role][look]??description.split(' · ')[1]??'Низ комплекта';
 if(SLIPPER_LOOKS.has(look))return 'Мягкие домашние тапочки';
 return role==='vlad'?'Кроссовки':'Кеды';
}
export function defaultWardrobe():OwnedWardrobe {
 return {vlad:{owned:['signature'],worn:'signature'},alina:{owned:['signature'],worn:'signature'}};
}
export const outfitPrice=(look:string):number=>({signature:0,lavenderCity:3890,sageLounge:3290,roseSport:3690,creamEvening:3590,urbanGraphite:3990,sandCasual:3290,sportBurgundy:4590,oceanHoodie:3790,home:1290,summer:2490,pink:1890,sportshort:3290,denim:2990,city:2790,cozy:3290,street:3890,wide:3590,highrise:3190,lounge:4290,track:4990,polo:3290,cargo:3690,graphic:2990,athletic:4490,weekend:2690,pajamaRose:1890,pajamaMint:1990,pajamaCream:1590,silkBerry:2790,silkMidnight:2990,datePearl:3490,trackNavy:4490,trackForest:4590,teeRetro:2990,teeBlack:3190,robeNavy:3290,robeGrey:3490} as Record<string,number>)[look]??0;

export function validWardrobe(value:unknown):value is OwnedWardrobe{
 if(!value||typeof value!=='object'||Array.isArray(value))return false;
 const w=value as OwnedWardrobe;
 return (['vlad','alina'] as const).every(role=>{
  const r=w[role];
  if(!r||!Array.isArray(r.owned)||!r.owned.includes('signature')||r.owned.length!==new Set(r.owned).size||
   !r.owned.every(id=>typeof id==='string'&&isPreviewLook(role,id))||!r.owned.includes(r.worn)||
   (r.auto!==undefined&&typeof r.auto!=='boolean'))return false;
  if(r.contexts!==undefined&&(!r.contexts||typeof r.contexts!=='object'||Array.isArray(r.contexts)||
   !Object.entries(r.contexts).every(([k,v])=>(OUTFIT_CONTEXTS as readonly string[]).includes(k)&&typeof v==='string'&&r.owned.includes(v))))return false;
  const validPieces=(pieces:unknown,partial:boolean)=>{
   if(!pieces||typeof pieces!=='object'||Array.isArray(pieces))return false;
   const entries=Object.entries(pieces);
   return entries.length>0&&entries.every(([slot,id])=>(WARDROBE_SLOTS as readonly string[]).includes(slot)&&typeof id==='string'&&isOwnedWardrobePiece(role,r.owned,slot as WardrobeSlot,id))&&
    (partial||WARDROBE_SLOTS.every(slot=>Object.hasOwn(pieces,slot)));
  };
  if(r.equipped!==undefined&&!validPieces(r.equipped,true))return false;
  if(r.saved!==undefined&&(!Array.isArray(r.saved)||r.saved.length>8||
   new Set(r.saved.map(item=>item?.id)).size!==r.saved.length||
   !r.saved.every(item=>!!item&&typeof item.id==='string'&&/^saved-[1-9][0-9]*$/.test(item.id)&&
    typeof item.name==='string'&&item.name===item.name.trim()&&item.name.length>0&&item.name.length<=24&&
    validPieces(item.pieces,false))))return false;
  return true;
 });
}

/** Pure outfit selection, shared by the UI and the deferred 3D renderer. */
export function outfitChoices(look:string):readonly string[] {
 if(look==='signature')return [];
 return (['alina','vlad'] as const).filter(id=>isPreviewLook(id,look)).flatMap(id=>[
  id+'-'+look+'-upper',id+'-'+look+'-lower',id+'-'+look+'-footwear'
 ]);
}
