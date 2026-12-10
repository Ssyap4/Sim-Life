import {MathUtils} from 'three';
const smooth=(t:number,a:number,b:number)=>MathUtils.smoothstep(t,a,b);
const pulse=(t:number,a:number,b:number,c:number,d:number)=>smooth(t,a,b)*(1-smooth(t,c,d));
/** Shared clock for the pet and the object it plays with. No physics or rewards. */
export function toyPhrase(time:number,kind:string,autonomous=false){
 const cycle=Math.floor(Math.max(0,time)/4.8)%4;
 const local=((time%4.8)+4.8)%4.8;
 const t=autonomous&&cycle===1?local+.32*Math.sin(Math.PI*local/4.8):local;
 const activity=!autonomous?1:cycle===2?0:cycle===1?1-smooth(local,4.35,4.8):cycle===3?smooth(local,0,.45):1;
 const variety=autonomous&&cycle===1?1.35:1;
 const pickup=kind==='rope'||kind==='bone'||kind==='ring'||kind==='marfa';
 const lower=pickup?Math.max(pulse(t,0,.55,.95,1.35),pulse(t,3.0,3.55,4.0,4.6)):0;
 const grip=pickup?pulse(t,.65,1.15,3.55,4.15):0;
 const strike=pulse(t,.55,1.0,1.25,1.6);
 const displaced=pulse(t,1.0,1.5,2.1,3.5);
  const inspect=autonomous&&cycle===2?pulse(local,.35,.85,2.4,3.8):0;
 const second=autonomous&&cycle===1;
 const paw=second?pulse(t,2.5,2.85,3.08,3.45):0;
 const hit=Math.max(strike,kind==='ball'||kind==='mouse'||kind==='spring'?paw:0);
 const move=Math.max(displaced,kind==='ball'||kind==='mouse'||kind==='spring'?pulse(t,2.85,3.1,3.4,4.35)*paw:0);
 return {lower,grip,strike:Math.min(1,hit*variety),displaced:move,shake:grip*Math.sin(t*9*variety),activity,inspect,paw,second};
}