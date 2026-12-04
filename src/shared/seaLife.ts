import type {PetId} from './pets';
import {SEA_PETS} from './seaBreeze';

export type SeaPetStop={x:number;z:number;kind:'wander'|'sleep';bed?:boolean;gesture?:'sniffSweep'|'shake'|'headTilt'|'catListen'|'catLoaf'|'slowBlink'|'faceWash'|'playBow'};
export const SEA_PET_STOPS:Record<PetId,readonly SeaPetStop[]>={
 verdell:[
  {...SEA_PETS.verdell.bed,kind:'sleep',bed:true},
  {x:-23.8,z:8.2,kind:'wander',gesture:'sniffSweep'},
  {x:-17.1,z:5.25,kind:'wander',gesture:'shake'},
  {x:-6.8,z:6.25,kind:'wander',gesture:'playBow'},
  {x:-9.8,z:12.4,kind:'wander',gesture:'headTilt'},
  {x:-17.8,z:12.5,kind:'wander',gesture:'sniffSweep'},
 ],
 simba:[
  {...SEA_PETS.simba.bed,kind:'sleep',bed:true},
  {x:-20.5,z:12.0,kind:'wander',gesture:'catListen'},
  {x:-23.8,z:12.7,kind:'wander',gesture:'slowBlink'},
  {x:-18.5,z:11.0,kind:'wander',gesture:'faceWash'},
  {x:-15.2,z:10.1,kind:'wander',gesture:'catLoaf'},
  {x:-19.7,z:7.0,kind:'wander',gesture:'catListen'},
 ],
};
export function seaPetStop(id:PetId,minute:number){
 const stops=SEA_PET_STOPS[id];
 return stops[((Math.floor(minute/18)+(id==='simba'?2:0))%stops.length+stops.length)%stops.length];
}
export type SeaGuestMotion='walk'|'look'|'phone'|'read'|'drink'|'wave';
export type SeaGuestPoint={x:number;z:number;yaw:number;gait:number;motion:SeaGuestMotion};
type Stop={x:number;z:number;motion:Exclude<SeaGuestMotion,'walk'>;yaw:number;wait:number};
// Routes intentionally stay on open beach strips, outside activity lanes and rental furniture.
export const SEA_GUEST_STOPS:readonly (readonly Stop[])[]=[
 [{x:-10.4,z:5.25,motion:'look',yaw:Math.PI,wait:8},{x:-9.0,z:5.25,motion:'phone',yaw:Math.PI,wait:7},{x:-7.9,z:5.25,motion:'wave',yaw:Math.PI,wait:6}],
 [{x:2.9,z:6.5,motion:'look',yaw:Math.PI,wait:8},{x:5.1,z:6.5,motion:'phone',yaw:Math.PI,wait:9},{x:8.7,z:6.5,motion:'look',yaw:Math.PI,wait:5}],
 [{x:-1.6,z:17.4,motion:'phone',yaw:0,wait:10},{x:3.0,z:17.4,motion:'drink',yaw:Math.PI,wait:10},{x:5.2,z:17.4,motion:'look',yaw:Math.PI,wait:6}],
];
export function seaGuestPoint(index:number,seconds:number):SeaGuestPoint{
 const route=SEA_GUEST_STOPS[index%SEA_GUEST_STOPS.length],speed=.82+(index%3)*.10;
 const lengths=route.map((p,i)=>{const q=route[(i+1)%route.length];return Math.hypot(q.x-p.x,q.z-p.z)/speed;});
 const cycle=route.reduce((n,p,i)=>n+p.wait+lengths[i],0);
 let t=((seconds+index*11.7)%cycle+cycle)%cycle;
 for(let i=0;i<route.length;i++){
  const p=route[i],q=route[(i+1)%route.length];
  if(t<p.wait)return {x:p.x,z:p.z,yaw:p.yaw,gait:0,motion:p.motion};
  t-=p.wait;
  if(t<lengths[i]){
   const u=t/lengths[i],ease=u*u*(3-2*u);
   return {x:p.x+(q.x-p.x)*ease,z:p.z+(q.z-p.z)*ease,yaw:Math.atan2(q.x-p.x,q.z-p.z),gait:Math.min(1,6*u*(1-u)),motion:'walk'};
  }
  t-=lengths[i];
 }
 return {...route[0],gait:0};
}

/** Match the server's stored castle variant, showing construction in three steps. */
export function sandCastleStage(saved?:number,seed?:number,progress?:number){
 if(seed===undefined||progress===undefined)return {variant:Math.max(0,Math.min(2,(saved??1)-1)),stage:saved?3:0};
 return {variant:((seed%3)+3)%3,stage:progress<.18?0:progress<.43?1:progress<.76?2:3};
}
