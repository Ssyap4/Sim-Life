import {startGroupThread,chooseGroupThread,groupThreadParty} from './groupThread138';
import {dialogueLine} from './dialogueMemory138';
import {townReservedSeats} from './townLife137';
import type {CharacterId,GameState} from './protocol';
import {coffeehouseItem,coffeehouseResidentMinutes,isCoffeehouseItem,coffeehouseOpen,isCoffeehouseBean,COFFEEHOUSE_BEANS,type CoffeehouseBeanId,type CoffeehouseItemId} from './coffeehouse136';
import {COFFEEHOUSE_SEAT_TOP,COFFEEHOUSE_TABLES,COFFEEHOUSE_FLOOR,COFFEEHOUSE_OBSTACLES,coffeehouseSpawn,coffeehouseSeats,isCoffeehouseTable,type CoffeehouseTableId} from './coffeehouseLayout136';
import {gameMinutes,GAME_MINUTES_PER_REAL_SECOND} from './life';
import {addLedger} from './economy';
import {COFFEE_CUPS_PER_DAY,coffeeCupsToday} from './coffee';
import {contactProfile,isCloseContactId,residentialHomeOccupied,recordContactBond,recordContactMemory,type CloseContactId} from './closeContacts125';
import {npcSocialWorkOffer} from './npcWork135';
import {coffeehouseStaffPlan} from './coffeehouseStaff136';
import {creditBond} from './relationshipBond';
import {coffeehousePairTopic,coffeehouseTopic} from './coffeehouseTopics136';
import {pubFriendTopics} from './pubService129';
import {groupTopic} from './contactGroup128';
import {planWalk,sampleWalk,type WalkRoute} from '../game/navigation';
export type CoffeehouseOrder={id:number;item:CoffeehouseItemId;bean?:CoffeehouseBeanId;prepAt:number;readyAt:number;startedAt?:number;until?:number};
export type CoffeehouseVisit={table:CoffeehouseTableId;seat:number;since?:number;orders:CoffeehouseOrder[]};
export type CoffeehouseGuest={contact:CloseContactId;host:CharacterId;table:CoffeehouseTableId;seat:number;startAt:number;arriveAt:number;endAt:number;route:WalkRoute;order?:CoffeehouseOrder;leaving?:true;rise?:true};
export type CoffeehousePairTalk={id:number;from:CharacterId;table:CoffeehouseTableId;at:number;topic:string;line:number;reply?:number;closed?:'declined'|'expired'};
export type CoffeehouseState={pairTalk?:CoffeehousePairTalk;nextId:number;seats:Partial<Record<CharacterId,CoffeehouseVisit>>;guests:CoffeehouseGuest[];lastTalk?:{at:number;table:CoffeehouseTableId;question:string;replies:{contact:CloseContactId;text:string}[]}};
export type CoffeehouseCommand={type:'coffeehouse_group_continue';id:string;step:number;choice:number;sequence:number}|{type:'coffeehouse_sit';table:CoffeehouseTableId;sequence:number}|{type:'coffeehouse_order';item:CoffeehouseItemId;confirmedPrice:number;sequence:number;contact?:CloseContactId;bean?:CoffeehouseBeanId}|{type:'coffeehouse_consume';id:number;sequence:number}|{type:'coffeehouse_leave';sequence:number;confirmed?:true}|{type:'coffeehouse_invite'|'coffeehouse_dismiss'|'coffeehouse_extend';contact:CloseContactId;sequence:number}|{type:'coffeehouse_talk'|'coffeehouse_pair_talk';topic:string;sequence:number;contact?:CloseContactId}|{type:'coffeehouse_pair_answer';id:number;reply:number;sequence:number};
export const coffeehouseRoles=['vlad','alina'] as const;
export function coffeehouseResidentSeat(table:CoffeehouseTableId,role:CharacterId){const seats=coffeehouseSeats(table);return seats[role==='vlad'?Math.floor(seats.length/2):0];}
export function coffeehouseSeated(s:GameState,role:CharacterId){
 const v=s.coffeehouse?.seats[role],c=s.characters[role];if(!v||s.world.places[role]!=='coffeehouse'||c.pose!=='sit')return;
 const a=coffeehouseResidentSeat(v.table,role).approach;return Math.hypot(a.x-c.x,a.z-c.z)<=.36?v:undefined;
}
export function coffeehousePairPending(s:GameState,t:CoffeehousePairTalk){const at=gameMinutes(s.clock);return t.reply===undefined&&!t.closed&&at>=t.at&&at<t.at+10&&coffeehouseRoles.every(r=>{const v=coffeehouseSeated(s,r);return v?.table===t.table&&(v.since??0)<=t.at;});}
export function coffeehouseOrders(s:GameState){return [...coffeehouseRoles.flatMap(role=>{const v=coffeehouseSeated(s,role);return v?v.orders.map(order=>({role,table:v.table,order})):[];}),...(s.coffeehouse?.guests??[]).flatMap(g=>g.order?[{role:g.host,table:g.table,order:g.order}]:[])];}
export const coffeehouseOutstanding=(s:GameState,role:CharacterId)=>!!s.coffeehouse?.seats[role]?.orders.length||!!s.coffeehouse?.guests.some(g=>g.host===role&&g.order);
const atTime=(s:GameState)=>Math.floor(gameMinutes(s.clock));
const other=(r:CharacterId)=>r==='vlad'?'alina':'vlad';
const fail=(reason:string)=>({ok:false as const,reason});
const endOfDay=(at:number)=>Math.floor(at/1440)*1440+22*60;
export function coffeehouseGuestPose(g:CoffeehouseGuest,at:number){if(at<g.startAt||g.leaving&&at>=g.arriveAt)return null;const seat=coffeehouseSeats(g.table)[g.seat],walk=sampleWalk(g.route,Math.max(0,at-g.startAt-(g.rise?1:0))*1.6/GAME_MINUTES_PER_REAL_SECOND),p=walk.from,next=walk.path[0],b=g.leaving?(g.rise?Math.max(0,1-(at-g.startAt)):0):Math.max(0,Math.min(1,at-g.arriveAt)),t=b*b*(3-2*b);return {x:p.x+(seat.x-p.x)*t,z:p.z+(seat.z-p.z)*t,yaw:t>0?seat.yaw:next?Math.atan2(next.x-p.x,next.z-p.z):seat.yaw,moving:!!next&&t===0,seated:t,seatTop:COFFEEHOUSE_SEAT_TOP,sleeping:0};}
export function coffeehousePresent(s:GameState,table:CoffeehouseTableId){const at=atTime(s);return (s.coffeehouse?.guests??[]).filter(g=>g.table===table&&!g.leaving&&at>=g.arriveAt&&at<g.endAt);}
function freeGuestSeat(s:GameState,table:CoffeehouseTableId){
 const reserved=new Set(coffeehouseRoles.map(r=>coffeehouseResidentSeat(table,r).index));
 for(const g of s.coffeehouse?.guests??[])if(g.table===table)reserved.add(g.seat);
 const background=townReservedSeats(s,'coffeehouse',table);
 const eligible=coffeehouseSeats(table).filter(seat=>!reserved.has(seat.index));
 return eligible.find(seat=>!background.includes(seat.index))??eligible[0];
}
export function coffeehouseInviteDenial(s:GameState,role:CharacterId,id:CloseContactId){
 const v=coffeehouseSeated(s,role),at=atTime(s);
 if(!v||!coffeehouseOpen(s.clock.minute))return 'Сначала займите свободный столик';
 if(contactProfile(id).circle!==role)return 'Это не ваш контакт';
 if(residentialHomeOccupied(s,id)||s.guestVisits?.items.some(g=>g.contact===id)||s.guestVisits?.outing?.contact===id||s.guestVisits?.secondOuting?.contact===id||s.pub?.guests?.some(g=>g.contact===id)||s.coffeehouse?.guests.some(g=>g.contact===id))return 'Друг уже на встрече';
 const offer=npcSocialWorkOffer(id,at);if(offer.kind==='away')return 'Друг в командировке';
 if((s.coffeehouse?.guests.length??0)>=4||!freeGuestSeat(s,v.table))return 'Нет свободного места для друга';
 if(Math.max(at+6,offer.readyAt)+20>=endOfDay(at))return 'Слишком поздно для встречи';
}
export function coffeehouseOrderDenial(s:GameState,role:CharacterId,id:CoffeehouseItemId,contact?:CloseContactId){
 const item=coffeehouseItem(id),v=coffeehouseSeated(s,role);if(!item||!v)return 'Сначала займите место за столиком';
 if(!coffeehouseOpen(s.clock.minute))return 'Кофейня закрыта';
 const guest=contact===undefined?undefined:coffeehousePresent(s,v.table).find(g=>g.contact===contact&&g.host===role);
 if(contact!==undefined&&(!guest||guest.order))return 'Друг ещё не пришёл или уже заказал';
 if(contact===undefined&&v.orders.length>=4)return 'Сначала закончите заказ';
 if(s.money<item.price)return 'Недостаточно денег';
 const plan=coffeehouseStaffPlan(id,v.table);if(!plan)return 'Нет маршрута обслуживания';
 const now=atTime(s),start=Math.max(now,...coffeehouseOrders(s).map(j=>j.order.prepAt+(coffeehouseStaffPlan(j.order.item,j.table)?.duration??0)));
 if(start+plan.ready+item.minutes>Math.min(endOfDay(now),guest?.endAt??Infinity))return 'Не хватит времени до завершения встречи';
}
function departCoffeehouseGuest(g:CoffeehouseGuest,at:number){
 if(g.leaving)return;
 delete g.order;
 const rise=at>=g.arriveAt,point=rise?coffeehouseSeats(g.table)[g.seat].approach:sampleWalk(g.route,Math.max(0,at-g.startAt)*1.6/GAME_MINUTES_PER_REAL_SECOND).from;
 const route=planWalk(point,coffeehouseSpawn(g.host),COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR);
 g.leaving=true;if(rise)g.rise=true;g.startAt=at;g.route=route??{from:point,path:[]};
 g.arriveAt=at+Math.max(1,Math.ceil(g.route.path.reduce((sum,b,i)=>{const a=g.route.path[i-1]??g.route.from;return sum+Math.hypot(a.x-b.x,a.z-b.z);},0)*GAME_MINUTES_PER_REAL_SECOND/1.6))+(rise?1:0);
 g.endAt=g.arriveAt;
}
export function clearCoffeehouseSeat(s:GameState,role:CharacterId){if(s.coffeehouse){const old=s.coffeehouse.seats[role],pair=s.coffeehouse.pairTalk;if(old&&pair?.table===old.table&&pair.reply===undefined&&!pair.closed)pair.closed='expired';delete s.coffeehouse.seats[role];const at=atTime(s);s.coffeehouse.guests=s.coffeehouse.guests.filter(g=>g.host!==role||g.leaving||at>=g.startAt);for(const g of s.coffeehouse.guests)if(g.host===role&&!g.leaving)departCoffeehouseGuest(g,at);}}
export function applyCoffeehouse(source:GameState,role:CharacterId,c:Record<string,unknown>,neighborOnline=false){
 if(source.world.places[role]!=='coffeehouse'||source.activeShifts[role]||source.careers.residents[role].shift||source.characters[role].pose==='sleep'||source.characters[role].pose==='work')return fail('Сначала придите в кофейню');
 if(c.sequence!==source.world.sequence[role])return fail('Операция уже обработана');
 const s=structuredClone(source),p=s.coffeehouse??={nextId:1,seats:{},guests:[]},at=atTime(s),v=coffeehouseSeated(s,role);let message='';
 if(c.type==='coffeehouse_sit'){
  if(!isCoffeehouseTable(c.table)||!coffeehouseOpen(s.clock.minute))return fail('Столик недоступен');
  if(v?.table===c.table||coffeehouseOutstanding(s,role))return fail('Сначала завершите текущую посадку или заказ');
  const seat=coffeehouseResidentSeat(c.table,role),actor=s.characters[role],partner=coffeehouseSeated(s,other(role));
  if(partner?.table===c.table&&partner.seat===seat.index)return fail('Место уже занято');
  if(Math.hypot(actor.x-seat.approach.x,actor.z-seat.approach.z)>.35)return fail('Подойдите к своему месту');
  clearCoffeehouseSeat(s,role);p.seats[role]={table:c.table,seat:seat.index,since:at,orders:[]};actor.pose='sit';message='Бариста: Добро пожаловать! Выбирайте из меню.';
 }else if(c.type==='coffeehouse_invite'){
  if(!v||!isCloseContactId(c.contact))return fail('Выберите друга за столом');const reason=coffeehouseInviteDenial(s,role,c.contact);if(reason)return fail(reason);
  const seat=freeGuestSeat(s,v.table)!,route=planWalk(coffeehouseSpawn(role),seat.approach,COFFEEHOUSE_OBSTACLES,COFFEEHOUSE_FLOOR);if(!route)return fail('Нет маршрута к столику');
  const startAt=Math.max(at+6,npcSocialWorkOffer(c.contact,at).readyAt,...p.guests.filter(g=>!g.leaving&&g.startAt>=at).map(g=>g.startAt+3)),arriveAt=startAt+Math.max(1,Math.ceil(route.path.reduce((sum,b,i)=>{const a=route.path[i-1]??route.from;return sum+Math.hypot(a.x-b.x,a.z-b.z);},0)*GAME_MINUTES_PER_REAL_SECOND/1.6));
  if(arriveAt+15>=endOfDay(at))return fail('Кофейня скоро закроется');
  p.guests.push({contact:c.contact,host:role,table:v.table,seat:seat.index,startAt,arriveAt,endAt:Math.min(arriveAt+90,endOfDay(at)),route});message=contactProfile(c.contact).name+' идёт в кофейню';
 }else if(c.type==='coffeehouse_extend'||c.type==='coffeehouse_dismiss'){
  const g=p.guests.find(g=>g.contact===c.contact&&g.host===role&&!g.leaving);if(!v||!g)return fail('Нет такой встречи');
  if(c.type==='coffeehouse_extend'){if(at<g.arriveAt||g.endAt+30>endOfDay(at)||g.endAt-at>120)return fail('Встречу нельзя продлить');g.endAt+=30;message='Останемся ещё на полчаса';}
  else{if(g.order)return fail('Сначала закончите заказ друга');if(at<g.startAt)p.guests=p.guests.filter(x=>x!==g);else departCoffeehouseGuest(g,at);message='Встреча завершена';}
 }else if(c.type==='coffeehouse_pair_talk'){
  const topic=coffeehousePairTopic(c.topic);if(!v||!topic||!neighborOnline||coffeehouseSeated(s,other(role))?.table!==v.table)return fail('Сядьте вдвоём за один стол');
  if(p.pairTalk&&coffeehousePairPending(s,p.pairTalk))return fail('Дождитесь ответа');
  if(p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Не удалось начать разговор');
  p.pairTalk={id:p.nextId++,from:role,table:v.table,at,topic:topic.id,line:(p.nextId-1)%topic.lines.length};message='Тема предложена';
 }else if(c.type==='coffeehouse_pair_answer'){
  const t=p.pairTalk;if(!t||t.id!==c.id||t.from===role||!neighborOnline||!coffeehousePairPending(s,t))return fail('Разговор уже завершён');
  const topic=coffeehousePairTopic(t.topic)!;
  if(c.reply===-1){t.closed='declined';message='Поговорим в другой раз';}
  else{if(typeof c.reply!=='number'||!Number.isSafeInteger(c.reply)||c.reply<0||c.reply>=topic.replies.length)return fail('Выберите ответ');t.reply=c.reply;creditBond(s,topic);for(const r of coffeehouseRoles)s.characters[r].social=Math.min(100,s.characters[r].social+3);message='Поговорили вдвоём';}
 }else if(c.type==='coffeehouse_group_continue'){
  if(!v||!chooseGroupThread(s,role,groupThreadParty('coffeehouse|'+v.table+'|'+(v.since??0),coffeehousePresent(s,v.table)),c))return fail('Разговор или состав компании изменился');
  message='Продолжили разговор за кофе';
 }else if(c.type==='coffeehouse_talk'){
  const guests=v?coffeehousePresent(s,v.table):[],selected=isCloseContactId(c.contact)?guests.find(g=>g.contact===c.contact):undefined;
  if(c.contact!==undefined&&!selected)return fail('Друга нет за столом');
  const personal=selected?pubFriendTopics(selected.contact).find(t=>t.id===c.topic):undefined;
  const topic=coffeehouseTopic(c.topic)??groupTopic(c.topic),people=selected?[selected]:guests;
  if(!v||(!topic&&!personal)||!people.length)return fail('Выберите тему разговора с друзьями');
  if(p.lastTalk&&at-p.lastTalk.at<2)return fail('Дайте собеседникам закончить мысль');
  const question=personal?.question??topic!.question;
  const replies=people.map(g=>({contact:g.contact,text:dialogueLine(s,role,g.contact,personal?.replies??topic!.replies[g.contact])}));p.lastTalk={at,table:v.table,question,replies};
  if(!selected&&topic)startGroupThread(s,role,topic.id,groupThreadParty('coffeehouse|'+v.table+'|'+(v.since??0),guests));
  for(const g of people){recordContactBond(s,g.contact,role,'meeting');recordContactMemory(s,g.contact,role,'groupTalk','Кофейня · '+question);}
  s.characters[role].social=Math.min(100,s.characters[role].social+2);message='Поговорили за кофе';
 }else if(c.type==='coffeehouse_order'){
  if(!v||!isCoffeehouseItem(c.item)||c.contact!==undefined&&!isCloseContactId(c.contact))return fail('Выберите заказ');
  const item=coffeehouseItem(c.item)!;if(c.bean!==undefined&&(item.group!=='coffee'||!isCoffeehouseBean(c.bean)))return fail('Выберите сорт зерна');if(c.confirmedPrice!==item.price)return fail('Подтвердите стоимость');
  const contact=c.contact as CloseContactId|undefined,denial=coffeehouseOrderDenial(s,role,c.item,contact);if(denial)return fail(denial);
  if(p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Не удалось создать заказ');
  const plan=coffeehouseStaffPlan(c.item,v.table)!;
  const prepAt=Math.max(at,...coffeehouseOrders(s).map(j=>j.order.prepAt+(coffeehouseStaffPlan(j.order.item,j.table)?.duration??0))),order:CoffeehouseOrder={id:p.nextId++,item:c.item,...(item.group==='coffee'?{bean:isCoffeehouseBean(c.bean)?c.bean:'brazil'} as const:{}),prepAt,readyAt:prepAt+plan.ready};
  if(contact){const g=p.guests.find(g=>g.contact===contact)!;g.order={...order,startedAt:order.readyAt,until:order.readyAt+item.minutes};}else v.orders.push(order);
  s.money-=item.price;addLedger(s,role,'expense','services',item.price,'Зёрна и уют · '+item.name+(order.bean?' · '+COFFEEHOUSE_BEANS[order.bean].name:''));message='Бариста принял заказ';
 }else if(c.type==='coffeehouse_consume'){
  const o=v?.orders.find(o=>o.id===c.id);if(!v||!o||o.readyAt>at||o.startedAt!==undefined||v.orders.some(o=>o.startedAt!==undefined))return fail('Дождитесь подачи и закончите текущий заказ');
  o.startedAt=at;o.until=at+coffeehouseResidentMinutes(o.item);message='Приятного аппетита!';
 }else if(c.type==='coffeehouse_leave'){
  if(coffeehouseOutstanding(s,role)&&c.confirmed!==true)return fail('Подтвердите уход без возврата оплаты');
  clearCoffeehouseSeat(s,role);s.characters[role].pose='idle';message='Вы вышли из-за столика';
 }else return fail('Неизвестное действие');
 s.world.sequence[role]++;s.revision++;return {ok:true as const,state:s,message};
}
export function applyCoffeehouseServing(state:GameState,role:CharacterId,id:CoffeehouseItemId){
 const item=coffeehouseItem(id);if(!item)return {energy:0,hunger:0,coffeeLimited:false};
 const c=state.characters[role],beforeEnergy=c.energy,beforeHunger=c.hunger,used=coffeeCupsToday(state,role),coffeeLimited=item.group==='coffee'&&used>=COFFEE_CUPS_PER_DAY;
 if(item.group==='dessert')c.hunger=Math.min(100,c.hunger+item.hunger);
 else if(!coffeeLimited){c.energy=Math.min(100,c.energy+item.energy);if(item.group==='coffee')state.coffeeDaily[role]={day:state.clock.day,cups:used+1};}
 c.mood=Math.min(100,c.mood+(item.group==='dessert'?15:12));c.comfort=Math.min(100,c.comfort+8);
 return {energy:c.energy-beforeEnergy,hunger:c.hunger-beforeHunger,coffeeLimited};
}
export function advanceCoffeehouse(s:GameState,online:readonly CharacterId[]){
 const p=s.coffeehouse;if(!p)return;const at=atTime(s);
 if(p.pairTalk&&p.pairTalk.reply===undefined&&!p.pairTalk.closed&&(!coffeehousePairPending(s,p.pairTalk)||!coffeehouseRoles.every(r=>online.includes(r))))p.pairTalk.closed='expired';
 for(const role of coffeehouseRoles){if(!coffeehouseSeated(s,role)){clearCoffeehouseSeat(s,role);continue;}if(!online.includes(role))continue;
  const v=p.seats[role]!;for(const o of v.orders)if(o.until!==undefined&&o.until<=at)applyCoffeehouseServing(s,role,o.item);
  v.orders=v.orders.filter(o=>o.until===undefined||o.until>at);
 }
 for(const g of p.guests){if(g.order?.until!==undefined&&g.order.until<=at){if(!g.leaving&&at<g.endAt&&online.includes(g.host)&&coffeehouseSeated(s,g.host)?.table===g.table){recordContactBond(s,g.contact,g.host,'activity');recordContactMemory(s,g.contact,g.host,'groupTalk','Кофейня · '+coffeehouseItem(g.order.item)!.name);}delete g.order;}}
 for(const g of p.guests)if(!g.leaving&&(at>=g.endAt||coffeehouseSeated(s,g.host)?.table!==g.table))departCoffeehouseGuest(g,at);
 p.guests=p.guests.filter(g=>!g.leaving||at<g.arriveAt);
}
const obj=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
const integer=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
export function validCoffeehouse(value:unknown):value is CoffeehouseState{
 if(!obj(value)||!integer(value.nextId)||value.nextId<1||!obj(value.seats)||!Array.isArray(value.guests)||value.guests.length>4)return false;
 const seen=new Set<number>(),seats=new Set<string>(),contacts=new Set<string>();
 const validOrder=(o:unknown,table:CoffeehouseTableId,resident=false)=>{if(!obj(o)||!integer(o.id)||o.id<1||o.id>=(value.nextId as number)||seen.has(o.id)||!isCoffeehouseItem(o.item)||o.bean!==undefined&&(!isCoffeehouseBean(o.bean)||coffeehouseItem(o.item)?.group!=='coffee')||!integer(o.prepAt)||o.readyAt!==o.prepAt+(coffeehouseStaffPlan(o.item,table)?.ready??-1))return false;seen.add(o.id);return o.startedAt===undefined?o.until===undefined:integer(o.startedAt)&&o.startedAt>=(o.readyAt as number)&&(o.until===o.startedAt+coffeehouseItem(o.item)!.minutes||resident&&o.until===o.startedAt+coffeehouseResidentMinutes(o.item));};
 for(const [role,v] of Object.entries(value.seats)){if(!coffeehouseRoles.includes(role as CharacterId)||!obj(v)||!isCoffeehouseTable(v.table)||v.seat!==coffeehouseResidentSeat(v.table,role as CharacterId).index||v.since!==undefined&&!integer(v.since)||!Array.isArray(v.orders)||v.orders.length>4||!v.orders.every(o=>validOrder(o,v.table as CoffeehouseTableId,true))||v.orders.filter(o=>o.startedAt!==undefined).length>1)return false;const key=v.table+':'+v.seat;if(seats.has(key))return false;seats.add(key);}
 for(const g of value.guests){if(!obj(g)||!isCloseContactId(g.contact)||contacts.has(g.contact)||!coffeehouseRoles.includes(g.host as CharacterId)||contactProfile(g.contact).circle!==g.host||!isCoffeehouseTable(g.table)||!integer(g.seat)||g.seat>=COFFEEHOUSE_TABLES[g.table].capacity||!integer(g.startAt)||!integer(g.arriveAt)||g.arriveAt<g.startAt||!integer(g.endAt)||(g.leaving===true?g.endAt!==g.arriveAt||g.order!==undefined:g.endAt<=g.arriveAt)||g.leaving!==undefined&&g.leaving!==true||g.rise!==undefined&&(g.rise!==true||!g.leaving)||!obj(g.route)||!Array.isArray(g.route.path)||!obj(g.route.from)||g.route.path.length>128||![g.route.from,...g.route.path].every(p=>obj(p)&&typeof p.x==='number'&&Number.isFinite(p.x)&&typeof p.z==='number'&&Number.isFinite(p.z))||g.order!==undefined&&!validOrder(g.order,g.table as CoffeehouseTableId))return false;const key=g.table+':'+g.seat;if(seats.has(key))return false;seats.add(key);contacts.add(g.contact);}
 if(value.pairTalk!==undefined){const t=value.pairTalk;if(!obj(t)||!integer(t.id)||t.id<1||t.id>=(value.nextId as number)||seen.has(t.id)||!coffeehouseRoles.includes(t.from as CharacterId)||!isCoffeehouseTable(t.table)||!integer(t.at))return false;const topic=coffeehousePairTopic(t.topic);if(!topic||!integer(t.line)||t.line>=topic.lines.length||t.reply!==undefined&&(!integer(t.reply)||t.reply>=topic.replies.length||t.closed!==undefined)||t.closed!==undefined&&t.closed!=='declined'&&t.closed!=='expired')return false;}
 if(value.lastTalk!==undefined){const t=value.lastTalk;if(!obj(t)||!integer(t.at)||!isCoffeehouseTable(t.table)||typeof t.question!=='string'||t.question.length>300||!Array.isArray(t.replies)||t.replies.length>4||!t.replies.every(r=>obj(r)&&isCloseContactId(r.contact)&&typeof r.text==='string'&&r.text.length<=500))return false;}
 return true;
}
