import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {addLedger} from './economy';
import {homeAlcoholCount} from './homeConsumables';
import {PUB_BEERS,PUB_FOOD,PUB_TABLES,PUB_HOURS,pubItem,pubSeats,isPubTable,type PubTableId,type PubItemId} from './pub129';
export type PubMenuId=PubItemId|'water';
export type PubOrder={id:number;item:PubMenuId;orderedAt:number;readyAt:number;startedAt?:number;until?:number};
export type PubSeatVisit={table:PubTableId;seat:number;since:number;orders:PubOrder[]};
export type PubState={nextId:number;seats:Partial<Record<CharacterId,PubSeatVisit>>};
export type PubCommand={type:'pub_sit';table:PubTableId;sequence:number}|{type:'pub_order';item:PubMenuId;confirmedPrice:number;sequence:number}|{type:'pub_consume';id:number;sequence:number}|{type:'pub_leave';sequence:number;confirmed?:true};
const roles=['vlad','alina'] as const;
export function pubResidentSeat(table:PubTableId,role:CharacterId){const t=PUB_TABLES[table];return pubSeats(table)[t.capacity===6?(role==='vlad'?3:5):(role==='vlad'?1:0)];}
export function pubSeated(s:GameState,role:CharacterId){const v=s.pub?.seats[role];if(!v||s.world.places[role]!=='pub'||s.characters[role].pose!=='sit')return;const a=pubResidentSeat(v.table,role).approach,c=s.characters[role];return Math.hypot(a.x-c.x,a.z-c.z)<.35?v:undefined;}
export const pubOpen=(s:GameState)=>s.clock.minute>=PUB_HOURS.open&&s.clock.minute<PUB_HOURS.close;
export const pubBeer=(id:PubMenuId)=>Object.hasOwn(PUB_BEERS,id)?PUB_BEERS[id as keyof typeof PUB_BEERS]:undefined;
const food=(id:PubMenuId)=>Object.hasOwn(PUB_FOOD,id)?PUB_FOOD[id as keyof typeof PUB_FOOD]:undefined;
const count=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const record=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function validPub(value:unknown):value is PubState{
 if(!record(value)||!count(value.nextId)||value.nextId<1||!record(value.seats)||Object.keys(value).some(k=>!['nextId','seats'].includes(k)))return false;
 const seen=new Set<number>();
 return Object.entries(value.seats).every(([role,v])=>{if(!roles.includes(role as CharacterId)||!record(v)||!isPubTable(v.table)||v.seat!==pubResidentSeat(v.table,role as CharacterId).index||!count(v.since)||!Array.isArray(v.orders)||v.orders.length>4||Object.keys(v).some(k=>!['table','seat','since','orders'].includes(k)))return false;
 let consuming=0;
 return v.orders.every((o:unknown)=>{if(!record(o)||!count(o.id)||o.id<1||o.id>=(value.nextId as number)||seen.has(o.id)||typeof o.item!=='string'||!pubItem(o.item)||!count(o.orderedAt)||o.orderedAt<(v.since as number)||!count(o.readyAt)||o.readyAt!==o.orderedAt+(food(o.item as PubMenuId)?7:3)||Object.keys(o).some(k=>!['id','item','orderedAt','readyAt','startedAt','until'].includes(k)))return false;seen.add(o.id);if(o.startedAt===undefined)return o.until===undefined;consuming++;return consuming===1&&count(o.startedAt)&&o.startedAt>=o.readyAt&&count(o.until)&&o.until===o.startedAt+pubItem(o.item)!.minutes;});
 });
}
export function pubOrderDenial(s:GameState,role:CharacterId,id:PubMenuId){const item=pubItem(id),v=pubSeated(s,role);if(!item||!v)return 'Сначала займите место за столом';if(!pubOpen(s))return 'Паб закрыт';if((food(id)?.servings??1)>1)return 'Общие блюда появятся с групповым обслуживанием';if(v.orders.length>=4)return 'Сначала закончите текущий заказ';if(s.money<item.price)return 'Недостаточно денег';const b=pubBeer(id);if(b?.abv&&homeAlcoholCount(s,role)+v.orders.filter(o=>(pubBeer(o.item)?.abv??0)>0&&o.startedAt===undefined).length>=3)return 'Дневной лимит алкогольных напитков';return undefined;}
export function clearPubSeat(s:GameState,role:CharacterId){if(s.pub)delete s.pub.seats[role];}
export function applyPub(source:GameState,role:CharacterId,c:Record<string,unknown>){
 const fail=(reason:string)=>({ok:false as const,reason});
 if(source.world.places[role]!=='pub'||source.characters[role].pose==='sleep'||source.characters[role].pose==='work'||source.activeShifts[role]||source.careers.residents[role].shift)return fail('Сначала придите в паб');
 if(c.sequence!==source.world.sequence[role])return fail('Операция уже обработана');
 const s=structuredClone(source),p=s.pub??={nextId:1,seats:{}},at=Math.floor(gameMinutes(s.clock)),v=pubSeated(s,role);let message='';
 if(c.type==='pub_sit'){
  if(!isPubTable(c.table)||!pubOpen(s))return fail('Столик недоступен');
  if(v?.orders.length)return fail('Сначала закончите заказ');
  const a=pubResidentSeat(c.table,role),actor=s.characters[role];if(Math.hypot(a.approach.x-actor.x,a.approach.z-actor.z)>.35)return fail('Подойдите к своему месту');
  p.seats[role]={table:c.table,seat:a.index,since:at,orders:[]};actor.pose='sit';message='Официант: Добро пожаловать! Выбирайте из меню.';
 }else if(c.type==='pub_leave'){if(v?.orders.length&&c.confirmed!==true)return fail('Есть незаконченный заказ. Подтвердите уход');clearPubSeat(s,role);s.characters[role].pose='idle';message='Вы вышли из-за стола';}
 else if(c.type==='pub_order'){
  if(typeof c.item!=='string'||!pubItem(c.item)||!v)return fail('Выберите блюдо за столиком');
  const id=c.item as PubMenuId,item=pubItem(id)!;if(c.confirmedPrice!==item.price)return fail('Цена изменилась');
  const denial=pubOrderDenial(s,role,id);if(denial)return fail(denial);
  if(p.nextId>=Number.MAX_SAFE_INTEGER)return fail('Не удалось создать заказ');
  s.money-=item.price;addLedger(s,role,'expense','services',item.price,'Хмель и солод · '+item.name);
  v.orders.push({id:p.nextId++,item:id,orderedAt:at,readyAt:at+(food(id)?7:3)});message='Официант принял заказ';
 }else if(c.type==='pub_consume'){
  const o=v?.orders.find(o=>o.id===c.id);if(!o||o.readyAt>at||o.startedAt!==undefined||v!.orders.some(o=>o.startedAt!==undefined))return fail('Дождитесь подачи и закончите текущую порцию');
  if(pubBeer(o.item)?.abv){const used=homeAlcoholCount(s,role);if(used>=3)return fail('Дневной лимит алкогольных напитков');(s.dailyAlcohol??={})[role]={day:s.clock.day,count:used+1};}
  o.startedAt=at;o.until=at+pubItem(o.item)!.minutes;message='Приятного аппетита';
 }else return fail('Неизвестное действие');
 s.world.sequence[role]++;s.revision++;return {ok:true as const,state:s,message};
}
export function advancePub(s:GameState,online:readonly CharacterId[]){
 if(!s.pub)return;const at=Math.floor(gameMinutes(s.clock));
 for(const role of roles){const raw=s.pub.seats[role];if(!raw)continue;const v=pubSeated(s,role);if(!v){clearPubSeat(s,role);continue;}if(!online.includes(role))continue;
  const completed=v.orders.filter(o=>o.until!==undefined&&o.until<=at);
  for(const o of completed){const c=s.characters[role],f=food(o.item),b=pubBeer(o.item);if(f)c.hunger=Math.min(100,c.hunger+f.hunger);c.comfort=Math.min(100,c.comfort+8);c.mood=Math.min(100,c.mood+(f?10:4));if(b?.abv)c.energy=Math.max(0,c.energy-5);}
  v.orders=v.orders.filter(o=>!completed.includes(o));
 }
}
