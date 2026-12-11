import {COFFEE_CUPS_PER_DAY,coffeeCupsToday} from '../src/shared/coffee';
import {coffeehouseItem,type CoffeehouseItemId} from '../src/shared/coffeehouse136';
import type {CharacterId,GameState} from '../src/shared/protocol';

/** Called only by the authoritative, once-only completion of a paid serving.
 * Does not charge, advance orders or increment revisions by itself.
 * Coffee shares the existing daily limit across home and other venues.
 */
export function applyCoffeehouseServing(state:GameState,role:CharacterId,id:CoffeehouseItemId){
 const item=coffeehouseItem(id);
 if(!item)return {energy:0,hunger:0,coffeeLimited:false};
 const c=state.characters[role],beforeEnergy=c.energy,beforeHunger=c.hunger;
 const used=coffeeCupsToday(state,role),coffeeLimited=item.group==='coffee'&&used>=COFFEE_CUPS_PER_DAY;
 if(item.group==='dessert')c.hunger=Math.min(100,c.hunger+item.hunger);
 else if(!coffeeLimited){
  c.energy=Math.min(100,c.energy+item.energy);
  if(item.group==='coffee')state.coffeeDaily[role]={day:state.clock.day,cups:used+1};
 }
 c.mood=Math.min(100,c.mood+(item.group==='dessert'?15:12));
 c.comfort=Math.min(100,c.comfort+8);
 return {energy:c.energy-beforeEnergy,hunger:c.hunger-beforeHunger,coffeeLimited};
}
