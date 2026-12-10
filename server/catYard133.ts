import type {GameState} from '../src/shared/protocol';
import {weatherAt} from '../src/shared/weather';
import {HOME_FLOOR,isOutdoorHomePoint} from '../src/shared/home';
import {placeObstacles} from '../src/shared/locations';
import {petNavigationGeometry,planPetRoute} from '../src/game/PetNavigation';
import {pointIsClear,segmentIsClear,type FloorPoint} from '../src/game/navigation';
import {guestVisualPose} from '../src/shared/guestVisits125';
import {guestRouteClear} from './petPairPlay';
import {petRouteDistance} from './petExploration';
import {homeToysFor,PET_IDS} from '../src/shared/pets';
import {toyOwned} from '../src/shared/petToys';

export type CatYardActivity='sleep'|'rest'|'roll'|'play';
export const CAT_LAWN_POINTS:readonly FloorPoint[]=[
 {x:-3.6,z:8.8},{x:-1.5,z:9.3},{x:2.7,z:8.3},{x:4.3,z:9.2},
 {x:-4.4,z:10.1},{x:3.8,z:10.4},{x:6.4,z:9.3},{x:-2.7,z:10.6},
];
export function catYardWeather(s:GameState,activity:CatYardActivity){
 const w=weatherAt(s.clock);
 return !['rain','storm','snow'].includes(w.kind)&&w.snow<.15&&w.temp>=(activity==='sleep'||activity==='rest'?10:5)&&w.temp<=(activity==='sleep'?29:32);
}
export function catFloorSpotClear(s:GameState,p:FloorPoint,now:number,activity:CatYardActivity,checkOccupants=true,outdoor=true){
 if(isOutdoorHomePoint(p)!==outdoor||outdoor&&!catYardWeather(s,activity))return false;
 const g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
 const radius=activity==='roll'?.72:.58;
 for(const [x,z] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius],[radius*.7,radius*.7],[-radius*.7,-radius*.7],[radius*.7,-radius*.7],[-radius*.7,radius*.7]]){
  const q={x:p.x+x,z:p.z+z};if(!pointIsClear(q,g.obstacles,g.floor)||!segmentIsClear(p,q,g.obstacles,g.floor))return false;
 }
 // Ground rest and rolls must not occupy a visible toy, including bought lawn props.
 if(!checkOccupants)return true;
 if(PET_IDS.some(id=>homeToysFor(id).some(toy=>(!('id' in toy)||!toy.manual&&toyOwned(s.pets[id],toy.id))&&Math.hypot(p.x-toy.x,p.z-toy.z)<radius+.16)))return false;
 if(!checkOccupants)return true;
 const dog=s.pets.verdell;
 if([dog.position,dog.routine?.goal].some(q=>q&&Math.hypot(p.x-q.x,p.z-q.z)<1.35))return false;
 if((['vlad','alina'] as const).some(id=>s.world.places[id]==='home'&&Math.hypot(p.x-s.characters[id].x,p.z-s.characters[id].z)<1.15))return false;
 return !(s.guestVisits?.items??[]).some(v=>{const q=guestVisualPose(v,now);return q&&Math.hypot(p.x-q.x,p.z-q.z)<1.15;});
}
export function catYardSpotClear(s:GameState,p:FloorPoint,now:number,activity:CatYardActivity,checkOccupants=true){
 return catFloorSpotClear(s,p,now,activity,checkOccupants,true);
}
export function chooseCatYard(s:GameState,now:number,activity:CatYardActivity,random:()=>number){
 if(!catYardWeather(s,activity))return;
 const origin=s.pets.simba.position;
 const g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
 const start=Math.min(CAT_LAWN_POINTS.length-1,Math.floor(random()*CAT_LAWN_POINTS.length));
 for(let i=0;i<CAT_LAWN_POINTS.length;i++){
  const goal=CAT_LAWN_POINTS[(i+start)%CAT_LAWN_POINTS.length];
  if(!catYardSpotClear(s,goal,now,activity))continue;
  const route=planPetRoute(origin,goal,g);
  const end=route?.path.at(-1)??route?.from;
  if(route&&end&&Math.hypot(end.x-goal.x,end.z-goal.z)<.035&&route.path.length<=60&&petRouteDistance(route)<18&&guestRouteClear(s,route,'simba',now))return {goal,route};
 }
}