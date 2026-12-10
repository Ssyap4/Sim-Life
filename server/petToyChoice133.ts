import type {GameState} from '../src/shared/protocol';
import {homeToysFor,homeToyApproach,PET_SPEED,type PetId} from '../src/shared/pets';
import {isOutdoorHomePoint,HOME_FLOOR} from '../src/shared/home';
import {placeObstacles} from '../src/shared/locations';
import {toyOwned} from '../src/shared/petToys';
import {weatherAt} from '../src/shared/weather';
import {petNavigationGeometry,planPetRoute} from '../src/game/PetNavigation';
import {pointIsClear,segmentIsClear,type WalkRoute} from '../src/game/navigation';
import {guestRouteClear} from './petPairPlay';
import {petRouteDistance} from './petExploration';

export function autonomousToyWeather(s:GameState,index:number,id:PetId){
 const toy=homeToysFor(id)[index];
 if(!toy)return false;
 return !isOutdoorHomePoint(toy)||!['rain','storm','snow'].includes(weatherAt(s.clock).kind);
}
export function chooseAutonomousToy(s:GameState,id:PetId,now:number,random:()=>number,live:boolean){
 const pet=s.pets[id],other=s.pets[id==='simba'?'verdell':'simba'],toys=homeToysFor(id);
 const g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
 const choices=toys.map((toy,index)=>({toy,index})).filter(({toy,index})=>
  (!('id' in toy)||!toy.manual&&toyOwned(pet,toy.id))&&(!live||autonomousToyWeather(s,index,id)));
 if(!choices.length)return;
 const start=Math.min(choices.length-1,Math.floor(random()*choices.length));
 const ordered=choices.map((_,i)=>choices[(i+start)%choices.length]);
 const favorites=random()<(id==='simba'?.64:.68);
 const value=(c:typeof choices[number])=>'id' in c.toy?pet.toyPreferences?.[c.toy.id]??2:1;
 if(favorites)ordered.sort((a,b)=>value(b)-value(a));
 const result:{index:number;goal:ReturnType<typeof homeToyApproach>;route:WalkRoute;score:number}[]=[];
 for(const c of ordered){
  const goal=homeToyApproach(id,c.index),toy=c.toy;
  if(!pointIsClear(toy,g.obstacles,g.floor)||!pointIsClear(goal,g.obstacles,g.floor)||!segmentIsClear(goal,toy,g.obstacles,g.floor))continue;
  if(live&&[other.position,other.routine?.goal].some(p=>p&&Math.hypot(p.x-goal.x,p.z-goal.z)<1))continue;
  if(live&&(['vlad','alina'] as const).some(role=>s.world.places[role]==='home'&&Math.hypot(s.characters[role].x-goal.x,s.characters[role].z-goal.z)<.8))continue;
  const route=planPetRoute(pet.position,goal,g),end=route?.path.at(-1)??route?.from;
  if(!route||!end||Math.hypot(end.x-goal.x,end.z-goal.z)>.035||route.path.length>60)continue;
  const distance=petRouteDistance(route);
  if(live&&(distance>22||!guestRouteClear(s,route,id,now,distance/PET_SPEED[id]+5)))continue;
  const score=(favorites?value(c)*5:0)-(live?distance*.28:0)+(live&&isOutdoorHomePoint(pet.position)===isOutdoorHomePoint(toy)?2:0);
  result.push({index:c.index,goal,route,score});
  if(!live||result.length>=4)break;
 }
 return result.sort((a,b)=>b.score-a.score)[0];
}