import type {CharacterId,GameState} from './protocol';
import {HOME_STATIONS} from './locations';
import type {PetEvent} from './petPreferences';
import type {FloorPoint} from '../game/navigation';

export const parcelObservationPoint=()=>HOME_STATIONS.find(s=>s.id==='parcel')!.center;
export function petHouseholdTarget(s:GameState,event:PetEvent|undefined,role:CharacterId,departing?:ReadonlyMap<CharacterId,FloorPoint>):FloorPoint|undefined{
 if(event==='parcelLook')return s.world.deliveries.some(d=>d.handedAt!==undefined)?parcelObservationPoint():undefined;
 if(s.world.places[role]!=='home')return;
 if(event==='bagLook')return s.world.bags[role]>0?s.characters[role]:undefined;
 if(event==='seeOff')return departing?.get(role);
}
export const isHouseholdPetEvent=(e:PetEvent|undefined)=>e==='parcelLook'||e==='bagLook'||e==='seeOff';
