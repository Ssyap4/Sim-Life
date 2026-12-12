import type {CharacterId} from '../shared/protocol';

const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const hold=(t:number,a:number,b:number,c:number,d:number)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));

/** Slow, bounded variations of a quiet seated pose. No pelvis, feet or world
 * coordinates are touched, and active tasks opt out entirely. */
export function homeRelaxationFrame144(seconds:number,role:CharacterId){
 const t=((Math.max(0,seconds)+(role==='alina'?8.1:0))%28);
 const shift=hold(t,3,5,10,12),straighten=hold(t,15,17,20,23);
 const side=role==='alina'?-1:1;
 return {
  lean:.036*straighten-.025*shift,
  headYaw:side*.11*shift,
  headRoll:-side*.038*shift,
  chestRoll:side*.028*shift,
  leftY:.035*(side===1?straighten:shift),
  rightY:.035*(side===1?shift:straighten),
  leftZ:-.045*shift,
  rightZ:-.045*straighten,
 };
}
