import type {CharacterId} from './protocol';
/** Fictional light-pulse arcade targets, normalized screen coordinates only. */
export const GALLERY_ROUNDS=12,GALLERY_COOLDOWN=10;
export type GalleryTarget={x:number;y:number;r:number;kind:'ring'|'star'|'decoy'};
export type GalleryHit={role:CharacterId;x:number;y:number;points:number;target:number;tick:number};
export function galleryTargets(tick:number,sequence:number):GalleryTarget[]{
 const t=tick*.052+sequence*.73;
 return [
 {x:-.60+.13*Math.sin(t),y:-.20+.22*Math.cos(t*.8),r:.18,kind:'ring'},
 {x:.60+.13*Math.cos(t*.92),y:.20+.22*Math.sin(t*1.1),r:.18,kind:'ring'},
 {x:.11*Math.sin(t*.74),y:-.49+.12*Math.cos(t*1.3),r:.125,kind:'star'},
 {x:.11*Math.cos(t*1.3),y:.49+.12*Math.sin(t),r:.15,kind:'decoy'}
 ];
}
export function galleryContact(x:number,y:number,tick:number,sequence:number){
 const targets=galleryTargets(tick,sequence);
 const target=targets.findIndex(p=>Math.hypot(x-p.x,y-p.y)<=p.r);
 if(target<0)return {target,points:0};
 const p=targets[target],center=Math.hypot(x-p.x,y-p.y)<=p.r*.4;
 return {target,points:p.kind==='decoy'?0:p.kind==='star'?30:center?20:10};
}
