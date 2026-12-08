import type {GameState} from './protocol';
import type {PlaceId} from './locations';
import {activeCarRide} from './carRide';
export type PrivateCar='family'|'mini';
/** The explicit parking reservation takes precedence over the driver's current position. */
export function privateCarPlace(state:GameState,car:PrivateCar,now=Date.now()):PlaceId|undefined{
 const w=state.world,driver=car==='family'?w.carDriver:w.miniDriver,parked=car==='family'?w.carParkedAt:w.miniParkedAt;
 if(parked)return parked;
 if(!driver)return 'home';
 const ride=activeCarRide(state,driver,now);
 if(ride&&ride.vehicle!=='taxi')return;
 return w.places[driver];
}
