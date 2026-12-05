/** Shared player and guest pet-care pose, in metres/radians. */
export type PetCarePoseKind='pet'|'brush'|'feed'|'treat'|'bathe';
export function petCarePose(kind:PetCarePoseKind,seconds:number){
 switch(kind){
 case 'pet':return {crouch:.60,lean:.72,gaze:.40};
 case 'brush':return {crouch:.51,lean:.60+.016*Math.sin(seconds*6.2),gaze:.29};
 case 'feed':return {crouch:.42,lean:0,gaze:0};
 case 'treat':return {crouch:.32,lean:0,gaze:0};
 case 'bathe':return {crouch:.10,lean:.34+.018*Math.sin(seconds*4.7),gaze:.38};
 }
}
/** The same sagittal two-bone solution used for the playable residents. */
export function twoBoneAngles(l1:number,l2:number,y:number,z:number,direction:number){
 const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
 const d=clamp(Math.hypot(y,z),Math.abs(l1-l2)+.003,l1+l2-.001);
 const shoulder=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
 const flex=Math.PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
 return {upper:Math.atan2(-z,-y)-direction*shoulder,lower:direction*flex};
}
