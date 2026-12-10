import {FURNITURE_BY_ID,type FurnishingState} from './furniture';
import {isPetBed,isPetScratcher} from './petFurniture';
import type {PetId,PetState} from './pets';
import type {CatPerch} from './CatPerches';
export type FurniturePreference=0|1|2|3;
export const FURNITURE_REACTIONS=['Не нравится','Нормально','Уютно','Любимое место'] as const;
export const furniturePreference=(p:PetState,key:string)=>p.furniturePreferences?.[key]??2;
export function discoverFurniture(p:PetState,key:string,random=Math.random):FurniturePreference{
 const known=p.furniturePreferences?.[key];if(known!==undefined)return known;
 const r=random(),value=r<.15?0:r<.45?1:r<.8?2:3;
 (p.furniturePreferences??={})[key]=value;return value;
}
export function housePreferenceKey(f:FurnishingState,site:CatPerch){
 if(!site.entry)return undefined;
 const item=f.placed.find(i=>i.id===Number(site.key.split(':')[1]));
 return item?.sku.startsWith('pet-house-')?item.sku+':'+site.entry:undefined;
}
export function validFurniturePreferences(p:PetState,id:PetId){
 const prefs=p.furniturePreferences;if(prefs===undefined)return true;
 return !!prefs&&typeof prefs==='object'&&!Array.isArray(prefs)&&Object.entries(prefs).every(([key,v])=>{
  const [sku,entry,extra]=key.split(':');if(extra||!FURNITURE_BY_ID.has(sku)||![0,1,2,3].includes(v))return false;
  return entry===undefined?(isPetBed(sku,id)||id==='simba'&&isPetScratcher(sku)):id==='simba'&&sku.startsWith('pet-house-')&&['inside','jump'].includes(entry);
 });
}
export const PET_EVENTS=['welcome','sniff','groom','blink','watchCook','invitePlay','visitFriend','yardSniff','houseSurvey','pairPlay','pairPlayReturn','pairTease','pairChase','pairRest','quietRest','parcelLook','bagLook','seeOff','wakeUp','pairMeet','yardRoll','catYardRoll','catFloorRoll','catYardPlay','guestGreet','guestWatch'] as const;
export type PetEvent=typeof PET_EVENTS[number];
export const EVENT_TEXT:Record<PetEvent,{title:string;message:string;advice:string}>={
 guestGreet:{title:'Знакомство с гостем',message:'Питомец подошёл к знакомому гостю.',advice:'Можно спокойно наблюдать.'},
 guestWatch:{title:'Наблюдает за гостем',message:'Питомец присматривается к гостю с удобного расстояния.',advice:'Не нужно торопить питомца.'},
 pairMeet:{title:'Собираются играть',message:'Симба и Верделл идут навстречу друг другу во двор.',advice:'Скоро начнут играть.'},
 catFloorRoll:{title:'\u0412\u0430\u043b\u044f\u0435\u0442\u0441\u044f \u0434\u043e\u043c\u0430',message:'\u0421\u0438\u043c\u0431\u0430 \u043f\u0435\u0440\u0435\u043a\u0430\u0442\u044b\u0432\u0430\u0435\u0442\u0441\u044f \u043d\u0430 \u0431\u043e\u043a.',advice:'\u041c\u043e\u0436\u043d\u043e \u043d\u0430\u0431\u043b\u044e\u0434\u0430\u0442\u044c.'},
 catYardRoll:{title:'\u0412\u0430\u043b\u044f\u0435\u0442\u0441\u044f \u043d\u0430 \u0442\u0440\u0430\u0432\u0435',message:'\u0421\u0438\u043c\u0431\u0430 \u043f\u0435\u0440\u0435\u043a\u0430\u0442\u044b\u0432\u0430\u0435\u0442\u0441\u044f \u043d\u0430 \u0431\u043e\u043a.',advice:'\u041c\u043e\u0436\u043d\u043e \u043d\u0430\u0431\u043b\u044e\u0434\u0430\u0442\u044c.'},
 catYardPlay:{title:'\u0418\u0433\u0440\u0430\u0435\u0442 \u043d\u0430 \u0442\u0440\u0430\u0432\u0435',message:'\u0421\u0438\u043c\u0431\u0430 \u043b\u043e\u0432\u0438\u0442 \u0442\u0440\u0430\u0432\u0438\u043d\u043a\u0438 \u0438 \u043f\u0440\u044b\u0433\u0430\u0435\u0442.',advice:'\u041f\u0443\u0441\u0442\u044c \u043f\u043e\u0438\u0433\u0440\u0430\u0435\u0442.'},
 yardRoll:{title:'Валяется на травке',message:'Верделл радостно перекатывается на спину и бока.',advice:'Пусть немного порезвится.'},
 wakeUp:{title:'Проснулся',message:'Питомец проснулся, потягивается и осматривается.',advice:'Скоро он сам займётся своими делами.'},
 parcelLook:{title:'Что в коробке?',message:'Питомец исследует доставленный заказ у двери.',advice:'Можно спокойно разобрать покупки.'},
 bagLook:{title:'Любопытство к покупкам',message:'Питомец заметил пакет с покупками у хозяина.',advice:'Он ничего из пакета не съест.'},
 seeOff:{title:'Провожает хозяина',message:'Верделл заметил, что хозяин направляется к выходу или машине.',advice:'Можно идти по своим делам.'},
 pairPlay:{title:'Играют вдвоём',message:'Верделл и Симба сами затеяли игру во дворе.',advice:'Можно наблюдать, не отвлекая их.'},
 pairPlayReturn:{title:'Играют вдвоём',message:'Верделл и Симба продолжают игру и бегут обратно по двору.',advice:'Можно наблюдать, не отвлекая их.'},
 pairTease:{title:'\u0417\u043e\u0432\u0443\u0442 \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430 \u0438\u0433\u0440\u0430\u0442\u044c',message:'\u0421\u0438\u043c\u0431\u0430 \u0438 \u0412\u0435\u0440\u0434\u0435\u043b\u043b \u0433\u043e\u0442\u043e\u0432\u044f\u0442\u0441\u044f \u043a \u0438\u0433\u0440\u0435.',advice:'\u041c\u043e\u0436\u043d\u043e \u043d\u0430\u0431\u043b\u044e\u0434\u0430\u0442\u044c.'},
 pairChase:{title:'\u0414\u043e\u0433\u043e\u043d\u044f\u043b\u043a\u0438',message:'\u0412\u0435\u0440\u0434\u0435\u043b\u043b \u0438 \u0421\u0438\u043c\u0431\u0430 \u0431\u0435\u0433\u0430\u044e\u0442 \u0434\u0440\u0443\u0433 \u0437\u0430 \u0434\u0440\u0443\u0433\u043e\u043c.',advice:'\u041d\u0435 \u043c\u0435\u0448\u0430\u0439\u0442\u0435 \u0438\u0445 \u0438\u0433\u0440\u0435.'},
 pairRest:{title:'\u041e\u0442\u0434\u044b\u0445\u0430\u044e\u0442 \u0432\u043c\u0435\u0441\u0442\u0435',message:'\u0412\u0435\u0440\u0434\u0435\u043b\u043b \u0438 \u0421\u0438\u043c\u0431\u0430 \u0443\u0441\u0442\u0440\u043e\u0438\u043b\u0438\u0441\u044c \u0440\u044f\u0434\u043e\u043c.',advice:'\u041f\u0443\u0441\u0442\u044c \u043e\u0442\u0434\u043e\u0445\u043d\u0443\u0442.'},
 quietRest:{title:'Небольшой отдых',message:'Питомец устроился отдохнуть и осмотреться.',advice:'Не обязательно будить или звать.'},
 visitFriend:{title:'Проверить друга',message:'Питомец сам подошёл к другому питомцу и интересуется им.',advice:'Можно оставить их общаться.'},
 yardSniff:{title:'Исследует двор',message:'Верделл остановился проверить интересный запах во дворе.',advice:'Пусть спокойно обследует участок.'},
 houseSurvey:{title:'Обследует дом',message:'Симба прислушивается и осматривает новое место.',advice:'Кот исследует территорию самостоятельно.'},
 watchCook:{title:'Любопытный Симба',message:'Симба подошёл понаблюдать за готовкой.',advice:'Можно дать коту спокойно посмотреть.'},
 invitePlay:{title:'Верделл зовёт играть',message:'Верделл сам подошёл к хозяину и приглашает поиграть.',advice:'Можно поиграть с любимой игрушкой.'},
 welcome:{title:'🐾 Рад встрече',message:'Верделл сам подошёл поздороваться и радуется хозяину.',advice:'Можно погладить Верделла'},
 sniff:{title:'🐕 Что-то учуял',message:'Верделл заинтересовался запахом и обнюхивает пол.',advice:'Пусть спокойно исследует дом'},
 groom:{title:'🐈 Наводит красоту',message:'Симба устроил себе короткий сеанс умывания.',advice:'Не нужно купать кота'},
 blink:{title:'🐈 Кошачье приветствие',message:'Симба подошёл к хозяину и медленно моргает.',advice:'Можно ответить лаской'},
};
export const validEvent=(event:unknown,id:PetId)=>event==='guestGreet'||event==='guestWatch'||event==='pairMeet'||event==='pairPlay'||event==='pairPlayReturn'||event==='pairTease'||event==='pairChase'||event==='pairRest'||event==='quietRest'||event==='parcelLook'||event==='bagLook'||event==='wakeUp'||(id==='verdell'?event==='yardRoll'||event==='welcome'||event==='sniff'||event==='invitePlay'||event==='visitFriend'||event==='yardSniff'||event==='seeOff':event==='catYardRoll'||event==='catFloorRoll'||event==='catYardPlay'||event==='groom'||event==='blink'||event==='watchCook'||event==='visitFriend'||event==='houseSurvey');
export const eventTargetsOwner=(event:PetEvent|undefined)=>event==='welcome'||event==='blink'||event==='watchCook'||event==='invitePlay';
