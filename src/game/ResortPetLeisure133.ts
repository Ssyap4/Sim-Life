import type {PetId} from '../shared/pets';
import type {PetIdleGesture} from './PetIdle';
import {pointIsClear,type FloorPoint,type FloorRect} from './navigation';

export type ResortPetLeisure={point:FloorPoint;gesture?:PetIdleGesture;groundRest?:boolean};
export const RESORT_PET_LEISURE:Record<PetId,readonly ResortPetLeisure[]>={
 verdell:[
  {point:{x:-14.8,z:-7.1},gesture:'dogNoseLick'},
  {point:{x:-10.3,z:2.6},gesture:'scentCheck'},
  {point:{x:-12.5,z:8.5},groundRest:true},
  {point:{x:-10.3,z:2.6},gesture:'dogFrontStretch'},
 ],
 simba:[
  {point:{x:-14.8,z:-6.6},gesture:'catChinRub'},
  {point:{x:-10.3,z:-3.55},gesture:'catListen'},
  {point:{x:-10.5,z:-6.9},groundRest:true},
  {point:{x:-10.3,z:-3.55},gesture:'catPawInspect'},
 ],
};
export const SNOW_PET_GESTURES:Record<PetId,readonly PetIdleGesture[]>={
 verdell:['dogNoseLick','scentCheck','dogRearStretch','shake'],
 simba:['catListen','catChinRub','catTailCheck','catPawInspect'],
};
/** Do not discard an active leisure walk or its arrival performance because
 * the clock advanced. Manual care and explicit owner actions always win. */
export function keepPetLeisure(previous:string|undefined,next:string,walking:boolean,settled:number,reaction:boolean,prefix:string,minStay=4){
 return !!previous&&previous!==next&&previous.startsWith(prefix)&&next.startsWith(prefix)&&
  (walking||reaction||settled<minStay);
}
export const OUTDOOR_DOG_CUES:readonly PetIdleGesture[]=['sniffSweep','dogNoseLick','scentCheck','dogFrontStretch','shake','dogRearStretch','dogDig'];
export function outdoorDogCue(place:'park'|'lake',seconds:number,ownerWalking:boolean,ownerGap:number,dogWalking:boolean,point:FloorPoint,blocks:readonly FloorRect[],floor:FloorRect){
 if(ownerWalking||dogWalking||ownerGap>2.2)return;
 // Keep the entire stretch/dig envelope out of furniture and water.
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  if(!pointIsClear({x:point.x+Math.cos(a)*.67,z:point.z+Math.sin(a)*.67},blocks,floor))return;
 }
 return OUTDOOR_DOG_CUES[(Math.floor(seconds/11)+(place==='lake'?2:0))%OUTDOOR_DOG_CUES.length];
}
