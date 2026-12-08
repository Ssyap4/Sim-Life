import type {GameState} from './protocol';
import type {PetId,PetRoutine} from './pets';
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
 if(!v||v.phase!=='visiting'||at<v.arriveAt+1||at>=v.endAt||guestAwayFromSeat(v,at)||guestEating(v,at)||guestDrinking(v,at)||guestDiceActive(v,at)||v.media||v.hookah)return;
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
