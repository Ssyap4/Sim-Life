import {startGroupThread,chooseGroupThread,groupThreadParty} from './groupThread138';
import {dialogueLine} from './dialogueMemory138';
import {EXTRA_CONTACT_TOPICS} from './dialogueContent138';
import {townReservedSeats} from './townLife137';
import type {CharacterId,GameState} from './protocol';
import {npcSocialWorkOffer} from './npcWork135';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {contactProfile,residentialHomeOccupied,isCloseContactId,recordContactBond,recordContactMemory,type CloseContactId} from './closeContacts125';
import {groupTopic} from './contactGroup128';
import {CONTACT_TOPICS,VISIT_TOPICS} from './contactPhone125';
import {NPC_PERSONAL_TOPICS} from './npcPersonalTopics135';
import {CAFE_TALK_TOPICS} from './socialLife';
import {creditBond} from './relationshipBond';
import {placeObstacles,spawn} from './locations';
import {planWalk,sampleWalk,segmentIsClear,type WalkRoute} from '../game/navigation';
import {PUB_FLOOR,PUB_SEAT_TOP} from './pub129';
import {addLedger} from './economy';
import {homeAlcoholCount} from './homeConsumables';
import {PUB_BEERS,PUB_FOOD,PUB_TABLES,PUB_HOURS,pubItem,pubResidentMinutes,pubSeats,isPubTable,type PubTableId,type PubItemId} from './pub129';
export type PubMenuId=PubItemId|'water';
export type PubOrder={id:number;item:PubMenuId;orderedAt:number;readyAt:number;startedAt?:number;until?:number;sharedFrom?:number};
export type PubSeatVisit={table:PubTableId;seat:number;since:number;orders:PubOrder[]};
export type PubShared=PubOrder&{table:PubTableId;payer:CharacterId;remaining:number};
export type PubGuestOrder=PubOrder&{until:number};
export type PubGuest={extended?:number;order?:PubGuestOrder;beerCount?:number;snack?:{item:'wings'|'snackBoard';until:number};contact:CloseContactId;host:CharacterId;table:PubTableId;seat:number;startAt:number;arriveAt:number;endAt:number;route:WalkRoute;leaving?:true;rise?:true};
export type PubTalk={at:number;role:CharacterId;table:PubTableId;topic:string;contact?:CloseContactId;question:string;replies:{contact:CloseContactId;text:string}[]};
export type PubPairTalk={id:number;from:CharacterId;table:PubTableId;at:number;topic:string;line:number;reply?:number;closed?:'declined'|'expired'};
export type PubState={pairTalk?:PubPairTalk;nextId:number;seats:Partial<Record<CharacterId,PubSeatVisit>>;guests?:PubGuest[];talks?:PubTalk[];shared?:PubShared[]};
export type PubCommand={type:'pub_group_continue';id:string;step:number;choice:number;sequence:number}|{type:'pub_extend';contact:CloseContactId;sequence:number}|{type:'pub_pair_talk';topic:string;sequence:number}|{type:'pub_pair_answer';id:number;reply:number;sequence:number}|{type:'pub_guest_order';contact:CloseContactId;item:PubMenuId;confirmedPrice:number;sequence:number}|{type:'pub_take';id:number;contact?:CloseContactId;sequence:number}|{type:'pub_invite'|'pub_dismiss';contact:CloseContactId;sequence:number}|{type:'pub_talk';topic:string;contact?:CloseContactId;sequence:number}|{type:'pub_sit';table:PubTableId;sequence:number}|{type:'pub_order';item:PubMenuId;confirmedPrice:number;sequence:number}|{type:'pub_consume';id:number;sequence:number}|{type:'pub_leave';sequence:number;confirmed?:true};
const roles=['vlad','alina'] as const;
export function pubResidentSeat(table:PubTableId,role:CharacterId){const t=PUB_TABLES[table];return pubSeats(table)[t.capacity===6?(role==='vlad'?3:5):(role==='vlad'?1:0)];}
export function pubSeated(s:GameState,role:CharacterId){const v=s.pub?.seats[role];if(!v||s.world.places[role]!=='pub'||s.characters[role].pose!=='sit')return;const a=pubResidentSeat(v.table,role).approach,c=s.characters[role];return Math.hypot(a.x-c.x,a.z-c.z)<.35?v:undefined;}
export const pubOpen=(s:GameState)=>s.clock.minute>=PUB_HOURS.open&&s.clock.minute<PUB_HOURS.close;
export const pubBeer=(id:PubMenuId)=>Object.hasOwn(PUB_BEERS,id)?PUB_BEERS[id as keyof typeof PUB_BEERS]:undefined;
const food=(id:PubMenuId)=>Object.hasOwn(PUB_FOOD,id)?PUB_FOOD[id as keyof typeof PUB_FOOD]:undefined;
const count=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function validPub(value:unknown):value is PubState{
 if(!record(value)||!count(value.nextId)||value.nextId<1||!record(value.seats)||Object.keys(value).some(k=>!['nextId','seats','guests','talks','shared','pairTalk'].includes(k)))return false;
 if(value.pairTalk!==undefined&&!validPubPair(value.pairTalk,value.nextId))return false;
 if(value.guests!==undefined&&!validPubGuests(value.guests))return false;
 if(value.talks!==undefined&&!validPubTalks(value.talks))return false;
 const seen=new Set<number>();
 if(Array.isArray(value.guests))for(const g of value.guests as PubGuest[]){if(g.order){if(seen.has(g.order.id)||g.order.id>=value.nextId)return false;seen.add(g.order.id);}}
 if(value.shared!==undefined){if(!Array.isArray(value.shared)||value.shared.length>8)return false;const tables=new Set<string>();for(const o of value.shared){if(!record(o)||!count(o.id)||o.id<1||o.id>=value.nextId||seen.has(o.id)||!isPubTable(o.table)||!roles.includes(o.payer as CharacterId)||!isPubSharedItem(o.item)||!count(o.orderedAt)||o.readyAt!==o.orderedAt+7||!count(o.remaining)||o.remaining<1||o.remaining>PUB_FOOD[o.item].servings||tables.has(o.table+':'+o.item)||Object.keys(o).some(k=>!['id','item','table','payer','remaining','orderedAt','readyAt'].includes(k)))return false;seen.add(o.id);tables.add(o.table+':'+o.item);}}
 return Object.entries(value.seats).every(([role,v])=>{if(!roles.includes(role as CharacterId)||!record(v)||!isPubTable(v.table)||v.seat!==pubResidentSeat(v.table,role as CharacterId).index||!count(v.since)||!Array.isArray(v.orders)||v.orders.length>4||Object.keys(v).some(k=>!['table','seat','since','orders'].includes(k)))return false;
 let consuming=0;
 return v.orders.every((o:unknown)=>{if(!record(o)||!count(o.id)||o.id<1||o.id>=(value.nextId as number)||seen.has(o.id)||typeof o.item!=='string'||!pubItem(o.item)||!count(o.orderedAt)||o.orderedAt<(v.since as number)||!count(o.readyAt)||o.readyAt!==o.orderedAt+(o.sharedFrom!==undefined?0:food(o.item as PubMenuId)?7:3)||o.sharedFrom!==undefined&&(!count(o.sharedFrom)||o.sharedFrom<1||o.sharedFrom>=o.id||!isPubSharedItem(o.item)||o.startedAt===undefined)||Object.keys(o).some(k=>!['id','item','orderedAt','readyAt','startedAt','until','sharedFrom'].includes(k)))return false;seen.add(o.id);if(o.startedAt===undefined)return o.until===undefined;consuming++;return consuming===1&&count(o.startedAt)&&o.startedAt>=o.readyAt&&count(o.until)&&(o.until===o.startedAt+pubItem(o.item)!.minutes||o.until===o.startedAt+pubResidentMinutes(o.item as PubMenuId));});
 });
}
export function pubOrderDenial(s:GameState,role:CharacterId,id:PubMenuId){const item=pubItem(id),v=pubSeated(s,role);if(!item||!v)return 'Сначала займите место за столом';if(!pubOpen(s))return 'Паб закрыт';if(isPubSharedItem(id)){if(s.pub?.shared?.some(o=>o.table===v.table&&o.item===id))return 'Такое блюдо уже есть на столе';if(pubPresentGuests(s,v.table).length+(roles.every(r=>pubSeated(s,r)?.table===v.table)?2:1)<2)return 'Общие блюда доступны для компании от двух человек';}if(!isPubSharedItem(id)&&v.orders.length>=4)return 'Сначала закончите текущий заказ';if(s.money<item.price)return 'Недостаточно денег';const b=pubBeer(id);if(b?.abv&&homeAlcoholCount(s,role)+v.orders.filter(o=>(pubBeer(o.item)?.abv??0)>0&&o.startedAt===undefined).length>=3)return 'Дневной лимит алкогольных напитков';return undefined;}
export function clearPubSeat(s:GameState,role:CharacterId){if(s.pub){const old=s.pub.seats[role];delete s.pub.seats[role];const at=Math.floor(gameMinutes(s.clock));if(s.pub.guests)s.pub.guests=s.pub.guests.filter(g=>g.host!==role||g.leaving||at>=g.startAt);for(const g of s.pub.guests??[])if(g.host===role&&!g.leaving)departPubGuest(g,at);const pair=s.pub.pairTalk;if(old&&pair?.table===old.table&&pair.reply===undefined&&!pair.closed)pair.closed='expired';if(old&&s.pub.shared&&!roles.some(r=>pubSeated(s,r)?.table===old.table))s.pub.shared=s.pub.shared.filter(o=>o.table!==old.table);}}
export function applyPub(source:GameState,role:CharacterId,c:Record<string,unknown>,neighborOnline=false){
 const fail=(reason:string)=>({ok:false as const,reason});
 if(source.world.places[role]!=='pub'||source.characters[role].pose==='sleep'||source.characters[role].pose==='work'||source.activeShifts[role]||source.careers.residents[role].shift)return fail('Сначала придите в паб');
 if(c.sequence!==source.world.sequence[role])return fail('Операция уже обработана');
 const s=structuredClone(source),p=s.pub??={nextId:1,seats:{}},at=Math.floor(gameMinutes(s.clock)),v=pubSeated(s,role);let message='';
 if(c.type==='pub_extend'){const g=p.guests?.find(g=>g.contact===c.contact&&g.host===role);if(!g||pubExtendDenial(s,role,g.contact))return fail('Встречу нельзя продлить');g.endAt+=30;g.extended=(g.extended??0)+30;message='Встреча продлена на 30 минут';
 }else if(c.type==='pub_pair_talk'){const topic=pubPairTopic(c.topic);if(!v||!topic||!neighborOnline||!pubPairAt(s,v.table))return fail('Сядьте вдвоём за один стол');if(p.pairTalk&&pairPending(s,p.pairTalk))return fail('Дождитесь ответа');if(p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Не удалось начать разговор');p.pairTalk={id:p.nextId++,from:role,table:v.table,at,topic:topic.id,line:(p.nextId-1)%topic.lines.length};message='Тема предложена';
 }else if(c.type==='pub_pair_answer'){const t=p.pairTalk;if(!t||t.id!==c.id||t.from===role||!neighborOnline||!pairPending(s,t))return fail('Разговор уже завершён');const topic=pubPairTopic(t.topic)!;if(c.reply===-1){t.closed='declined';message='Поговорим в другой раз';}else{if(!count(c.reply)||c.reply>=topic.replies.length)return fail('Выберите ответ');t.reply=c.reply;creditBond(s,topic);for(const r of roles)s.characters[r].social=Math.min(100,s.characters[r].social+3);message='Поговорили вдвоём';}
 }else if(c.type==='pub_invite'){
  if(!isCloseContactId(c.contact)||!v)return fail('Сначала займите место за столом');const reason=pubInviteDenial(s,role,c.contact);if(reason)return fail(reason);
  const guests=p.guests??=[],seat=freeGuestSeat(s,v.table)!;const route=planWalk(spawn('pub',role),pubSeats(v.table)[seat].approach,placeObstacles('pub'),PUB_FLOOR);if(!route)return fail('Нет свободного маршрута');const startAt=Math.max(at+6,npcSocialWorkOffer(c.contact,at).readyAt,...guests.filter(g=>!g.leaving&&g.startAt>=at).map(g=>g.startAt+3));const arriveAt=startAt+pubTravelMinutes(route);guests.push({contact:c.contact,host:role,table:v.table,seat,startAt,arriveAt,endAt:Math.min(arriveAt+90,(Math.floor(at/1440)+1)*1440),route});message=contactProfile(c.contact).name+' идёт в паб';
 }else if(c.type==='pub_dismiss'){const g=p.guests?.find(g=>g.contact===c.contact&&g.host===role&&!g.leaving);if(!g)return fail('Это не ваш гость');if(g.order||g.snack)return fail('Сначала дождитесь окончания заказа друга');if(at<g.startAt)p.guests=p.guests!.filter(x=>x!==g);else departPubGuest(g,at);message='Встреча завершена';
 }else if(c.type==='pub_group_continue'){
  if(!v||!chooseGroupThread(s,role,groupThreadParty('pub|'+v.table+'|'+v.since,pubPresentGuests(s,v.table)),c))return fail('Разговор или состав компании изменился');
  message='Продолжили разговор за столом';
 }else if(c.type==='pub_talk'){
  if(!v)return fail('Выберите тему за столом');const guests=pubPresentGuests(s,v.table),contact=c.contact;const selected=contact===undefined?undefined:isCloseContactId(contact)?guests.find(g=>g.contact===contact):undefined;if(contact!==undefined&&!selected)return fail('Друга нет за столом');
  const topic=selected?pubFriendTopics(selected.contact).find(t=>t.id===c.topic):groupTopic(c.topic);if(!topic||!guests.length)return fail('Выберите тему разговора');
  const history=p.talks??=[];if(history.some(t=>t.role===role&&at-t.at<2&&at>=t.at))return fail('Дайте собеседникам закончить мысль');
  const replies=selected?[{contact:selected.contact,text:dialogueLine(s,role,selected.contact,pubFriendTopics(selected.contact).find(t=>t.id===topic.id)!.replies)}]:guests.map(g=>({contact:g.contact,text:dialogueLine(s,role,g.contact,groupTopic(topic.id)!.replies[g.contact])}));
  if(!selected)startGroupThread(s,role,topic.id,groupThreadParty('pub|'+v.table+'|'+v.since,guests));
  const first=!history.some(t=>t.role===role&&t.table===v.table&&t.at>=v.since&&t.topic===topic.id&&t.contact===selected?.contact);
  history.push({at,role,table:v.table,topic:topic.id,...(selected?{contact:selected.contact}:{}),question:topic.question,replies});if(history.length>24)history.shift();for(const r of replies){recordContactBond(s,r.contact,role,'meeting');recordContactMemory(s,r.contact,role,'groupTalk','Паб «Хмель и солод»');}if(first)s.characters[role].social=Math.min(100,s.characters[role].social+3);message='Разговор за столом';
 }else if(c.type==='pub_sit'){
  if(!isPubTable(c.table)||!pubOpen(s))return fail('Столик недоступен');
  if(v?.table===c.table)return fail('Вы уже за этим столом');if(pubHasOutstanding(s,role))return fail('Сначала закончите заказ');
  const a=pubResidentSeat(c.table,role),actor=s.characters[role];if(Math.hypot(a.approach.x-actor.x,a.approach.z-actor.z)>.35)return fail('Подойдите к своему месту');
  if(v&&v.table!==c.table)clearPubSeat(s,role);
  p.seats[role]={table:c.table,seat:a.index,since:at,orders:[]};actor.pose='sit';message='Официант: Добро пожаловать! Выбирайте из меню.';
 }else if(c.type==='pub_leave'){if(pubHasOutstanding(s,role)&&c.confirmed!==true)return fail('Есть незаконченный заказ. Подтвердите уход');clearPubSeat(s,role);s.characters[role].pose='idle';message='Вы вышли из-за стола';}
 else if(c.type==='pub_guest_order'){
  if(!isCloseContactId(c.contact)||typeof c.item!=='string'||!pubItem(c.item))return fail('Выберите друга и блюдо');const id=c.item as PubMenuId,item=pubItem(id)!;if(c.confirmedPrice!==item.price)return fail('Цена изменилась');const reason=pubGuestOrderDenial(s,role,c.contact,id);if(reason)return fail(reason);if(p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Не удалось создать заказ');const g=pubPresentGuests(s,v!.table).find(g=>g.contact===c.contact)!;const readyAt=at+(food(id)?7:3);g.order={id:p.nextId++,item:id,orderedAt:at,readyAt,until:readyAt+5+item.minutes};if(pubBeer(id)?.abv)g.beerCount=(g.beerCount??0)+1;s.money-=item.price;addLedger(s,role,'expense','services',item.price,'Хмель и солод · '+contactProfile(g.contact).name+' · '+item.name);message='Официант принял заказ для '+contactProfile(g.contact).name;
 }else if(c.type==='pub_order'){
  if(typeof c.item!=='string'||!pubItem(c.item)||!v)return fail('Выберите блюдо за столиком');
  const id=c.item as PubMenuId,item=pubItem(id)!;if(c.confirmedPrice!==item.price)return fail('Цена изменилась');
  const denial=pubOrderDenial(s,role,id);if(denial)return fail(denial);
  if(p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Не удалось создать заказ');
  s.money-=item.price;addLedger(s,role,'expense','services',item.price,'Хмель и солод · '+item.name);
  if(isPubSharedItem(id))(p.shared??=[]).push({id:p.nextId++,item:id,table:v.table,payer:role,remaining:PUB_FOOD[id].servings,orderedAt:at,readyAt:at+7});else v.orders.push({id:p.nextId++,item:id,orderedAt:at,readyAt:at+(food(id)?7:3)});message='Официант принял заказ';
 }else if(c.type==='pub_take'){
  const o=p.shared?.find(o=>o.id===c.id);if(!v||!o||o.table!==v.table||o.readyAt>at||!isPubSharedItem(o.item))return fail('Дождитесь подачи общего блюда');const item=o.item;if(c.contact!==undefined){if(!isCloseContactId(c.contact))return fail('Неизвестный контакт');const g=pubPresentGuests(s,v.table).find(g=>g.contact===c.contact&&g.host===role);if(!g||g.order||g.snack&&g.snack.until>at||at+PUB_FOOD[item].minutes>=g.endAt)return fail('Друг сейчас не может принять порцию');g.snack={item,until:at+PUB_FOOD[item].minutes};message='Угостили: '+contactProfile(g.contact).name;}else{if(v.orders.length>=4||v.orders.some(o=>o.startedAt!==undefined)||p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Сначала закончите текущую порцию');v.orders.push({id:p.nextId++,item,sharedFrom:o.id,orderedAt:at,readyAt:at,startedAt:at,until:at+PUB_FOOD[item].minutes});message='Приятного аппетита';}o.remaining--;if(o.remaining===0)p.shared=p.shared!.filter(x=>x!==o);
 }else if(c.type==='pub_consume'){
  const o=v?.orders.find(o=>o.id===c.id);if(!o||o.readyAt>at||o.startedAt!==undefined||v!.orders.some(o=>o.startedAt!==undefined))return fail('Дождитесь подачи и закончите текущую порцию');
  if(pubBeer(o.item)?.abv){const used=homeAlcoholCount(s,role);if(used>=3)return fail('Дневной лимит алкогольных напитков');(s.dailyAlcohol??={})[role]={day:s.clock.day,count:used+1};(s.world.pubLastAlcoholAt??={})[role]=Math.floor(gameMinutes(s.clock));}
  o.startedAt=at;o.until=at+pubResidentMinutes(o.item);message='Приятного аппетита';
 }else return fail('Неизвестное действие');
 s.world.sequence[role]++;s.revision++;return {ok:true as const,state:s,message};
}
export function advancePub(s:GameState,online:readonly CharacterId[]){
 if(!s.pub)return;const at=Math.floor(gameMinutes(s.clock));
 if(s.pub.pairTalk&&s.pub.pairTalk.reply===undefined&&!s.pub.pairTalk.closed&&(!pairPending(s,s.pub.pairTalk)||!online.includes('vlad')||!online.includes('alina')))s.pub.pairTalk.closed='expired';
 for(const g of s.pub.guests??[]){if(g.order&&at>=g.order.until){if(!g.leaving&&at<g.endAt&&pubSeated(s,g.host)?.table===g.table&&online.includes(g.host)){recordContactBond(s,g.contact,g.host,'activity');recordContactMemory(s,g.contact,g.host,'groupTalk','Паб · '+pubItem(g.order.item)!.name);}delete g.order;}if(g.snack&&at>=g.snack.until){if(!g.leaving&&at<g.endAt&&pubSeated(s,g.host)?.table===g.table&&online.includes(g.host)){recordContactBond(s,g.contact,g.host,'activity');recordContactMemory(s,g.contact,g.host,'groupTalk','Паб · '+PUB_FOOD[g.snack.item].name);}delete g.snack;}if(!g.leaving&&(!pubSeated(s,g.host)||pubSeated(s,g.host)?.table!==g.table||at>=g.endAt))departPubGuest(g,at);}
 if(s.pub.guests)s.pub.guests=s.pub.guests.filter(g=>!g.leaving||at<g.arriveAt);
 for(const role of roles){const raw=s.pub.seats[role];if(!raw)continue;const v=pubSeated(s,role);if(!v){clearPubSeat(s,role);continue;}if(!online.includes(role))continue;
  const completed=v.orders.filter(o=>o.until!==undefined&&o.until<=at);
  for(const o of completed){const c=s.characters[role],f=food(o.item),b=pubBeer(o.item);if(f)c.hunger=Math.min(100,c.hunger+f.hunger);c.comfort=Math.min(100,c.comfort+8);c.mood=Math.min(100,c.mood+(f?10:4));if(b?.abv)c.energy=Math.max(0,c.energy-5);}
  v.orders=v.orders.filter(o=>!completed.includes(o));
 }
 if(s.pub.shared)s.pub.shared=s.pub.shared.filter(o=>roles.some(r=>pubSeated(s,r)?.table===o.table));
}

const pubTravelMinutes=(r:WalkRoute)=>Math.max(1,Math.ceil(r.path.reduce((sum,p,i)=>{const a=r.path[i-1]??r.from;return sum+Math.hypot(p.x-a.x,p.z-a.z);},0)*GAME_MINUTES_PER_REAL_SECOND/1.6));
export function pubPresentGuests(s:GameState,table:PubTableId){const at=gameMinutes(s.clock);return (s.pub?.guests??[]).filter(g=>g.table===table&&pubSeated(s,g.host)?.table===table&&!g.leaving&&at>=g.arriveAt+1&&at<g.endAt);}
function freeGuestSeat(s:GameState,table:PubTableId){const used=new Set([pubResidentSeat(table,'vlad').index,pubResidentSeat(table,'alina').index,...(s.pub?.guests??[]).filter(g=>g.table===table).map(g=>g.seat)]);const reserved=townReservedSeats(s,'pub',table),eligible=pubSeats(table).filter(x=>!used.has(x.index));return (eligible.find(x=>!reserved.includes(x.index))??eligible[0])?.index;}
export function pubInviteDenial(s:GameState,role:CharacterId,id:CloseContactId){
 if(npcSocialWorkOffer(id,gameMinutes(s.clock)).kind==='away')return 'Друг в командировке';
 const v=pubSeated(s,role),at=gameMinutes(s.clock);if(!v||!pubOpen(s)||s.clock.minute>22*60+15)return 'Сначала займите столик, пока паб открыт';
 if(contactProfile(id).circle!==role)return 'Приглашает владелец контакта';
 if(s.coffeehouse?.guests.some(g=>g.contact===id))return 'Друг уже в кофейне';
 if(residentialHomeOccupied(s,id))return 'У друга сейчас гости';
 if(s.guestVisits?.items.some(g=>g.contact===id)||s.guestVisits?.outing?.contact===id||s.guestVisits?.secondOuting?.contact===id||s.pub?.guests?.some(g=>g.contact===id))return 'Друг уже на встрече или в пути';
 if(freeGuestSeat(s,v.table)===undefined)return 'Нет свободного места для друга';
 if((s.pub?.guests??[]).length>=8||at<0)return 'Нет свободных мест';
}
export function pubGuestPose(g:PubGuest,at:number){
 if(at<g.startAt||g.leaving&&at>=g.arriveAt)return null;
 const seat=pubSeats(g.table)[g.seat],walk=sampleWalk(g.route,Math.max(0,at-g.startAt-(g.rise?1:0))*1.6/GAME_MINUTES_PER_REAL_SECOND),p=walk.from,next=walk.path[0];
 const b=g.leaving?(g.rise?Math.max(0,1-(at-g.startAt)):0):Math.max(0,Math.min(1,at-g.arriveAt)),t=b*b*(3-2*b);
 return {x:p.x+(seat.x-p.x)*t,z:p.z+(seat.z-p.z)*t,yaw:t>0?seat.yaw:next?Math.atan2(next.x-p.x,next.z-p.z):seat.yaw,moving:!!next&&t===0,seated:t,seatTop:PUB_SEAT_TOP,sleeping:0};
}
function departPubGuest(g:PubGuest,at:number){
 delete g.snack;delete g.order;delete g.extended;
 const rise=at>=g.arriveAt,point=rise?pubSeats(g.table)[g.seat].approach:sampleWalk(g.route,Math.max(0,at-g.startAt)*1.6/GAME_MINUTES_PER_REAL_SECOND).from;
 const route=planWalk(point,spawn('pub',g.host),placeObstacles('pub'),PUB_FLOOR);
 g.leaving=true;g.startAt=at;g.rise=rise?true:undefined;if(route){g.route=route;g.arriveAt=at+pubTravelMinutes(route)+(rise?1:0);}else{g.arriveAt=at+1;g.route={from:point,path:[]};}g.endAt=g.arriveAt;
}
function validPubGuests(value:unknown){
 if(!Array.isArray(value)||value.length>8)return false;const ids=new Set(),seats=new Set();
 const point=(p:unknown):p is {x:number;z:number}=>record(p)&&typeof p.x==='number'&&Number.isFinite(p.x)&&typeof p.z==='number'&&Number.isFinite(p.z)&&p.x>=PUB_FLOOR.minX&&p.x<=PUB_FLOOR.maxX&&p.z>=PUB_FLOOR.minZ&&p.z<=PUB_FLOOR.maxZ;
 return value.every(g=>{if(!record(g)||!isCloseContactId(g.contact)||!roles.includes(g.host as CharacterId)||contactProfile(g.contact).circle!==g.host||!isPubTable(g.table)||!count(g.seat)||!pubSeats(g.table)[g.seat]||roles.some(r=>pubResidentSeat(g.table as PubTableId,r).index===g.seat)||ids.has(g.contact)||seats.has(g.table+':'+g.seat)||!count(g.startAt)||!count(g.arriveAt)||!count(g.endAt)||g.arriveAt<=g.startAt||g.endAt<g.arriveAt||g.endAt-g.arriveAt>90+(count(g.extended)?g.extended:0)||g.extended!==undefined&&(!count(g.extended)||![30,60,90].includes(g.extended)||g.leaving)||g.leaving!==undefined&&g.leaving!==true||g.rise!==undefined&&(g.rise!==true||!g.leaving)||!record(g.route)||!point(g.route.from)||!Array.isArray(g.route.path)||g.route.path.length>64||!g.route.path.every(point))return false;
  if(g.beerCount!==undefined&&(!count(g.beerCount)||g.beerCount>2))return false;
  if(g.order!==undefined){const o=g.order;if(!record(o)||!count(o.id)||o.id<1||typeof o.item!=='string'||!pubItem(o.item)||isPubSharedItem(o.item)||!count(o.orderedAt)||o.orderedAt<g.arriveAt+1||o.readyAt!==o.orderedAt+(food(o.item as PubMenuId)?7:3)||!count(o.until)||o.until!==(o.readyAt as number)+5+pubItem(o.item)!.minutes||o.until>=g.endAt||g.leaving||g.snack||Object.keys(o).some(k=>!['id','item','orderedAt','readyAt','until'].includes(k)))return false;}
  if(g.snack!==undefined&&(!record(g.snack)||!isPubSharedItem(g.snack.item)||!count(g.snack.until)||g.snack.until>g.endAt||g.leaving))return false;
  const r=g.route as unknown as WalkRoute,obs=placeObstacles('pub');if(!r.path.every((p,i)=>segmentIsClear(r.path[i-1]??r.from,p,obs,PUB_FLOOR)))return false;const end=r.path.at(-1)??r.from,target=g.leaving?spawn('pub',g.host as CharacterId):pubSeats(g.table)[g.seat].approach;if(Math.hypot(end.x-target.x,end.z-target.z)>.04)return false;
  ids.add(g.contact);seats.add(g.table+':'+g.seat);return true;});
}
function validPubTalks(value:unknown){return Array.isArray(value)&&value.length<=24&&value.every(t=>{
 if(!record(t)||!count(t.at)||!roles.includes(t.role as CharacterId)||!isPubTable(t.table)||!Array.isArray(t.replies)||!t.replies.length||t.replies.length>4||new Set(t.replies.map(r=>r?.contact)).size!==t.replies.length)return false;
 if(t.contact!==undefined){if(!isCloseContactId(t.contact))return false;const topic=pubFriendTopics(t.contact).find(q=>q.id===t.topic);return !!topic&&t.question===topic.question&&t.replies.length===1&&t.replies[0]?.contact===t.contact&&topic.replies.includes(t.replies[0]?.text);}
 const topic=groupTopic(t.topic);return !!topic&&t.question===topic.question&&t.replies.every(r=>record(r)&&isCloseContactId(r.contact)&&topic.replies[r.contact].some(text=>text===r.text));
 });}


export function isPubSharedItem(id:unknown):id is 'wings'|'snackBoard'{return id==='wings'||id==='snackBoard';}

export function pubHasOutstanding(s:GameState,role:CharacterId){
 const v=s.pub?.seats[role];if(!v)return false;
 return !!(v.orders.length||s.pub?.guests?.some(g=>g.host===role&&g.table===v.table&&(g.order||g.snack))||s.pub?.shared?.some(o=>o.table===v.table)&&!roles.some(r=>r!==role&&pubSeated(s,r)?.table===v.table));
}
export function pubGuestOrderDenial(s:GameState,role:CharacterId,id:CloseContactId,item:PubMenuId){
 const v=pubSeated(s,role),d=pubItem(item),at=gameMinutes(s.clock);
 if(!v||!d||isPubSharedItem(item)||!pubOpen(s))return 'Выберите индивидуальный заказ за столом';
 const g=pubPresentGuests(s,v.table).find(g=>g.contact===id&&g.host===role);if(!g)return 'Друг пока недоступен';
 if(g.order||g.snack)return 'Друг ещё не закончил предыдущую порцию';
 if(pubBeer(item)?.abv&&(g.beerCount??0)>=2)return 'Лимит напитков за встречу';
 if(at+(food(item)?7:3)+5+d.minutes>=g.endAt)return 'До конца встречи не хватит времени';
 if(s.money<d.price)return 'Недостаточно денег';
}

export function pubFriendTopics(id:CloseContactId){return [...CONTACT_TOPICS[id].map(t=>({...t,id:'phone:'+t.id})),...VISIT_TOPICS[id].filter(t=>t.id!=='welcome').map(t=>({...t,id:'visit:'+t.id})),...[...NPC_PERSONAL_TOPICS[id],...EXTRA_CONTACT_TOPICS[id]].map(t=>({...t,id:'visit:'+t.id}))];}
export function pubExtendDenial(s:GameState,role:CharacterId,id:CloseContactId){const v=pubSeated(s,role),g=s.pub?.guests?.find(g=>g.contact===id&&g.host===role),at=gameMinutes(s.clock);if(!v||!g||g.table!==v.table||g.leaving||at<g.arriveAt+1||at>=g.endAt)return 'Друг пока не за столом';if((g.extended??0)>=90)return 'Встреча уже продлена на 90 минут';if(g.endAt+30>(Math.floor(at/1440)+1)*1440)return 'Скоро закрытие';}
export const pubPairTopic=(id:unknown)=>CAFE_TALK_TOPICS.find(t=>t.id===id);
export function pubPairAt(s:GameState,table:PubTableId){return roles.every(r=>pubSeated(s,r)?.table===table);}
export function pairPending(s:GameState,t:PubPairTalk){const at=gameMinutes(s.clock);return t.reply===undefined&&!t.closed&&at>=t.at&&at<t.at+10&&pubPairAt(s,t.table)&&roles.every(r=>pubSeated(s,r)!.since<=t.at);}
function validPubPair(x:unknown,nextId:number){if(!record(x)||!count(x.id)||x.id<1||x.id>=nextId||!roles.includes(x.from as CharacterId)||!isPubTable(x.table)||!count(x.at))return false;const t=pubPairTopic(x.topic);return !!t&&count(x.line)&&x.line<t.lines.length&&(x.reply===undefined||count(x.reply)&&x.reply<t.replies.length&&x.closed===undefined)&&(x.closed===undefined||x.closed==='declined'||x.closed==='expired')&&Object.keys(x).every(k=>['id','from','table','at','topic','line','reply','closed'].includes(k));}
