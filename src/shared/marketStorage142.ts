import type {GameState} from './protocol';
import {marketProduct, basketPrice, marketCarrierCapacity, MARKET_ORDER_MAX_QUANTITY, type BasketLine, type MarketCarrier} from './market';
import {storageUsage,storageCanFit} from './storageSpace';
import {addReadyFood,reconcileReadyFood,expireReadyFood} from './readyFood';
import {isGift,giftCount,pendingGifts,GIFT_LIMIT} from './gifts';
import {HOLIDAY_GOODS,isHolidayGood,holidayOwned,pendingHoliday} from './holidayDecor124';

/** Predict the same pantry/fridge grant that a physical checkout performs.
 * Only food-related fields are copied; frequent catalogue rendering never clones the world. */
export function marketStoragePreview(state:GameState,lines:readonly BasketLine[],carrier:MarketCarrier|null){
 const base={clock:state.clock,pantry:{...state.pantry},meals:{...state.meals},takeout:{...state.takeout},readyFood:state.readyFood.map(b=>({...b}))};
 reconcileReadyFood(base);expireReadyFood(base);
 const next={...base,pantry:{...base.pantry},takeout:{...base.takeout},readyFood:base.readyFood.map(b=>({...b}))};
 const units=lines.reduce((n,l)=>n+l.quantity,0),before=storageUsage(state);
 let reason='';
 if(!carrier)reason='Сначала возьми корзину или тележку у входа';
 else if(units>marketCarrierCapacity(carrier))reason='Не помещается: '+units+'/'+marketCarrierCapacity(carrier)+' уп.';
 if(basketPrice([...lines])>500000)reason||='Слишком большой заказ';
 const seen=new Set<string>();
 for(const line of lines){
  const p=marketProduct(line.id);
  if(!p||seen.has(line.id)||!Number.isSafeInteger(line.quantity)||line.quantity<1||line.quantity>MARKET_ORDER_MAX_QUANTITY){reason||='Проверь количество товаров';continue;}
  seen.add(line.id);
  const delta=p.quantity*line.quantity;
  if(p.kind==='grocery'){
   const key=p.stockKey as keyof GameState['pantry'];next.pantry[key]+=delta;
   if(next.pantry[key]>99)reason||='Слишком большой запас: '+p.name;
  }else if(p.kind==='takeout'){
   const key=p.stockKey as keyof GameState['takeout'];next.takeout[key]+=delta;
   if(next.takeout[key]>40){reason||='Слишком много готовой еды: '+p.name;continue;}
   addReadyFood(next,'takeout',key,delta,'fridge');
  }else if(p.kind==='holiday'&&isHolidayGood(p.stockKey)){
   if(holidayOwned(state,p.stockKey)+pendingHoliday(state,p.stockKey)+delta>HOLIDAY_GOODS[p.stockKey].limit)reason||='Запас праздничных товаров заполнен';
  }else if(p.kind==='gift'&&isGift(p.stockKey)){
   if(giftCount(state,p.stockKey)+pendingGifts(state,p.stockKey)+delta>GIFT_LIMIT)reason||='Запас подарков заполнен';
  }else reason||='Этот товар продаётся в другом магазине';
 }
 const fit=storageCanFit(state,next);if(!fit.ok)reason||=fit.reason;
 return {ok:!reason,reason,units,before,after:storageUsage(next)};
}