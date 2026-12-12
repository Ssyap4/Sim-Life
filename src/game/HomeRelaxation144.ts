import type {CharacterId} from '../shared/protocol';

const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const hold=(t:number,a:number,b:number,c:number,d:number)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));

export const WAKE_STRETCH_SECONDS144=3.8;
/** One non-blocking stretch at the bed approach; movement can interrupt it. */
export function wakeStretchFrame144(seconds:number,role:CharacterId){
 const t=Math.max(0,seconds),raise=hold(t,.20,1.10,2.1,3.55),release=hold(t,2.0,2.5,2.8,3.65),side=role==='vlad'?1:-1;
 return {weight:raise,leftY:.32*raise,rightY:.30*raise,leftZ:.13*raise,rightZ:.13*raise,spread:.24*raise,lean:-.07*raise,headRoll:.055*side*release,headPitch:-.09*raise};
}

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
