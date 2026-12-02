/** Stylized RPG minigame coordinates, not real-world ballistics. */
export const ARCHERY_ROUNDS=8,ARCHERY_FLIGHT_TICKS=14,ARCHERY_DRAW_TICKS=22;
export function archeryCharge(ticks:number){return Math.max(0,Math.min(1,ticks/ARCHERY_DRAW_TICKS));}
export function archeryTarget(tick:number,round:number){return {x:.15*Math.sin(tick*.035+round*.8),y:.09*Math.cos(tick*.028+round*.65)};}
export function archeryFlight(x:number,y:number,charge:number,tick:number,round:number){
 const wobble=.035+.08*(1-charge),end={x:x+wobble*Math.sin(tick*.17+round),y:y+.42*(1-charge)+wobble*Math.cos(tick*.13+round)};
 return {end,arc:.16+.12*charge};
}
export function archeryPath(start:{x:number;y:number},end:{x:number;y:number},arc:number,p:number){
 return {x:start.x+(end.x-start.x)*p,y:start.y+(end.y-start.y)*p-arc*4*p*(1-p)};
}
export function archeryPoints(x:number,y:number,target:{x:number;y:number}){const r=Math.hypot(x-target.x,y-target.y);return r>.43?0:Math.max(1,10-Math.floor(r/.043));}
