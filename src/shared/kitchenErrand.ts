import type {CharacterId,GameState} from './protocol';
import {findRoute,nearestClearPoint,type FloorPoint} from '../game/navigation';
import {placeObstacles,stationById,floorFor} from './locations';
import {homeSeat,KITCHEN_WORK} from './home';
import {reachableDishPickupPoint} from './diningSurface';

export const KITCHEN_ERRANDS=['kitchenDishes','kitchenServe','kitchenLeftovers'] as const;
export type KitchenErrand=(typeof KITCHEN_ERRANDS)[number];
export function isKitchenErrand(value:unknown):value is KitchenErrand{
  return KITCHEN_ERRANDS.includes(value as KitchenErrand);
}
/** Resolve the same actual stops on both sides. A blocked tabletop must not
 * silently become a trip to the sink. Exact destination, not a snapped point. */
export function kitchenErrandPlan(state:GameState,role:CharacterId,action:KitchenErrand){
  if(state.world.places[role]!=='home')return null;
  const needsTable=action!=='kitchenDishes'||state.dirtyDishes.table>0;
  const table=needsTable?reachableDishPickupPoint(state,role):null;
  if(needsTable&&!table)return null;
  const fridge=stationById('home','fridge')!.approach;
  const stops:FloorPoint[]=action==='kitchenServe'?[fridge,table!]:
    action==='kitchenLeftovers'?[table!,fridge]:[
      ...(table?[table]:[]),
      ...(state.dirtyDishes.yardTable>0?[homeSeat('yardTable',role).approach]:[]),
      KITCHEN_WORK.dishes.position
    ];
  const floor=floorFor('home'),obstacles=placeObstacles('home',state.furnishing,undefined,state.garden?.installed);
  let from=nearestClearPoint(state.characters[role],obstacles,floor),distance=0;
  if(!from)return null;
  for(const stop of stops){
    const path=findRoute(from,stop,obstacles,floor);
    if(!path)return null;
    for(const point of path){distance+=Math.hypot(point.x-from.x,point.z-from.z);from=point;}
  }
  return {stops,distance};
}
