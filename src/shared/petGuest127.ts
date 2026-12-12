import type {GameState} from './protocol';
import {homeToysFor,homeToyApproach,type PetId,type PetRoutine} from './pets';
import {toyOwned} from './petToys';
import {isOutdoorHomePoint,HOME_FLOOR} from './home';
import {placeObstacles} from './locations';
import {petNavigationGeometry} from '../game/PetNavigation';
import {pointIsClear,segmentIsClear} from '../game/navigation';
import type {CloseContactId} from './closeContacts125';
import {guestSeat,guestStation,guestAwayFromSeat,guestEating,guestDrinking,guestDiceActive} from './guestVisits125';

export const GUEST_PET_STYLE:Record<CloseContactId,{dog:'greet'|'watch';cat:'near'|'watch'}>={
 kuzya:{dog:'greet',cat:'watch'},yura:{dog:'watch',cat:'watch'},
 vityok:{dog:'greet',cat:'watch'},vanya:{dog:'greet',cat:'near'},
 alisa:{dog:'greet',cat:'near'},alinaMom:{dog:'greet',cat:'near'},
 ksyusha:{dog:'watch',cat:'watch'},sonya:{dog:'greet',cat:'watch'}
};
export const isGuestPetEvent=(event:unknown)=>event==='guestGreet'||event==='guestWatch';
export function petGuestTarget(s:GameState,ref:NonNullable<PetRoutine['guestInterest']>,at:number){
 const v=s.guestVisits?.items.find(v=>v.contact===ref.contact&&(v.firstArrival??v.arriveAt)===ref.arrival);
 if(!v||guestStation(v)==='table'||v.phase!=='visiting'||at<v.arriveAt+1||at>=v.endAt||guestAwayFromSeat(v,at)||guestEating(v,at)||guestDrinking(v,at)||guestDiceActive(v,at)||v.media||v.hookah)return;
 if(s.world.places.vlad!=='home'&&s.world.places.alina!=='home')return;
 const seat=guestSeat(v.slot,guestStation(v));
 return {x:seat.position.x,z:seat.position.z,yaw:seat.yaw,endAt:v.endAt};
}
export function guestPetStyle(id:PetId,contact:CloseContactId){
 const style=GUEST_PET_STYLE[contact];
 return id==='verdell'?style.dog==='greet'?'guestGreet':'guestWatch':style.cat==='near'?'guestGreet':'guestWatch';
}

export function guestCatCallReady(s:GameState,contact:CloseContactId,at:number){
 const cat=s.pets.simba,v=s.guestVisits?.items.find(v=>v.contact===contact);
 if(!v||!petGuestTarget(s,{contact,arrival:v.firstArrival??v.arriveAt},at))return false;
 return cat.satiety>=55&&cat.energy>=65&&cat.bladder>=70&&at-(cat.lastEventAt??-180)>=90&&(!cat.routine||cat.routine.kind==='wander')&&!cat.furnitureYield;
}

export function guestCatPetReady(s:GameState,contact:CloseContactId,at:number){
 const cat=s.pets.simba,v=s.guestVisits?.items.find(v=>v.contact===contact),r=cat.routine;
 return !!v&&!v.catPetted&&guestStation(v)!=='sofa'&&GUEST_PET_STYLE[contact].cat==='near'&&!!r?.goal&&r.event==='guestGreet'&&r.guestInterest?.contact===contact&&Math.hypot(cat.position.x-r.goal.x,cat.position.z-r.goal.z)<.10&&r.until>at&&cat.satiety>=55&&cat.energy>=65&&cat.bladder>=70&&!!petGuestTarget(s,r.guestInterest,at)&&!s.guestVisits?.items.some(g=>g.catPet&&at<g.catPet.endAt||g.dogMeet&&at<g.dogMeet.endAt||g.dogBath?.status==='pending'||g.dogFeed?.status==='pending');
}

/** A seated guest encourages a pet to play with a real, nearby owned toy.
 * No imaginary inventory or remotely operated owner-only wand. */
export function guestToyChoices(s:GameState,contact:CloseContactId,id:PetId,at:number){
 const v=s.guestVisits?.items.find(v=>v.contact===contact),p=s.pets[id];
 const target=v&&petGuestTarget(s,{contact,arrival:v.firstArrival??v.arriveAt},at);
 if(!v||!target||v.guestPlayed?.[id]||p.satiety<55||p.energy<65||p.bladder<70||p.furnitureYield||
  (p.routine&&p.routine.kind!=='wander'&&!(p.routine.kind==='event'&&p.routine.guestInterest?.contact===contact))||
  Object.values(s.pets).some(p=>!!p.routine?.guestToy))return [];
 const g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,s.garden?.installed),HOME_FLOOR);
 return homeToysFor(id).map((toy,index)=>({toy,index,goal:homeToyApproach(id,index)})).filter(({toy,goal})=>
  (!('id' in toy)||toyOwned(p,toy.id))&&(!('manual' in toy)||!toy.manual)&&
  isOutdoorHomePoint(goal)===isOutdoorHomePoint(target)&&Math.hypot(goal.x-target.x,goal.z-target.z)>=.95&&Math.hypot(goal.x-target.x,goal.z-target.z)<=4.5&&
  pointIsClear(toy,g.obstacles,g.floor)&&pointIsClear(goal,g.obstacles,g.floor)&&segmentIsClear(goal,toy,g.obstacles,g.floor)
 ).sort((a,b)=>Math.hypot(a.goal.x-target.x,a.goal.z-target.z)-Math.hypot(b.goal.x-target.x,b.goal.z-target.z));
}
