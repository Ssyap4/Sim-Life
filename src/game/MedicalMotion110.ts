import * as THREE from 'three';
import type {CharacterId} from '../shared/protocol';
import type {PetId} from '../shared/pets';
import {stationById} from '../shared/locations';
export const VET_TABLE_HEIGHT=.968;
export const VET_TRANSFER_SECONDS=1.6;
const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
// Raise clear of the tabletop before translating over it; reverse on descent.
export function vetTransfer(from:THREE.Vector3,to:THREE.Vector3,elapsed:number,up:boolean,target=new THREE.Vector3()){
 const t=Math.max(0,Math.min(1,elapsed/VET_TRANSFER_SECONDS)),top=Math.max(VET_TABLE_HEIGHT+.10,from.y,to.y);
 if(!up&&Math.hypot(from.x-to.x,from.z-to.z)<.20){target.lerpVectors(from,to,smooth(t));return {point:target,done:t===1,yaw:0};}
 const horizontal=smooth((t-.24)/.52);
 target.set(THREE.MathUtils.lerp(from.x,to.x,horizontal),0,THREE.MathUtils.lerp(from.z,to.z,horizontal));
 target.y=t<.24?THREE.MathUtils.lerp(from.y,top,smooth(t/.24)):t>.76?THREE.MathUtils.lerp(top,to.y,smooth((t-.76)/.24)):top;
 if(t===0)target.copy(from);if(t===1)target.copy(to);
 return {point:target,done:t===1,yaw:up?Math.PI/2:0};
}
export function clinicPatientAnchor(stationId:string,role:CharacterId){
 const s=stationById('clinic',stationId);if(!s)return null;
 // Supine rig extends from the feet toward negative X when yaw is PI/2.
 const x=s.center.x+s.width*.42-(role==='alina'?.04:0);
 return {point:new THREE.Vector3(x,1.055,s.center.z),yaw:Math.PI/2};
}
export type VetTableSession={pet:PetId;owner:CharacterId;phase:'approach'|'lifting'|'exam'|'lowering'|'unavailable';elapsed:number;from:THREE.Vector3;landing:THREE.Vector3;table:THREE.Vector3};
