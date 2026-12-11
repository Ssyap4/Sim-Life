import type {CharacterId} from './protocol';
const smooth=(x:number,a:number,b:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/** Short lift, sip and lower, then a long relaxed pause. Stagger the partners. */
export function venueSipFrame(seconds:number,role:CharacterId):number{
 const cycle=role==='vlad'?20:23,offset=role==='vlad'?0:7;
 const phase=(Math.max(0,seconds)+offset)%cycle;
 return smooth(phase,1.3,2.7)*(1-smooth(phase,3.8,5.25));
}
