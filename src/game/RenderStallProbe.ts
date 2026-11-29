import {GL_STALL_METHODS} from '../shared/diagnostics';
type Probe={enabled:boolean;event(kind:'glStall'|'glProbe',a:number,b?:number,c?:number):void};
// Per-context only. No added GPU queries, no logging raw arguments or shader text.
// Preserve receiver, return value, and exceptions; skip timing entirely when disabled.
export function attachRenderStallProbe(context:object,probe:Probe,clock=()=>performance.now()){
 const gl=context as Record<string,unknown>;
 let installed=0;
 GL_STALL_METHODS.forEach((name,index)=>{
  const original=gl[name];if(typeof original!=='function')return;
  const wrapped=function(this:unknown,...args:unknown[]){
   if(!probe.enabled)return Reflect.apply(original,this,args);
   const started=clock();
   try{return Reflect.apply(original,this,args);}
   finally{
    const elapsed=clock()-started;
    if(elapsed>=25)probe.event('glStall',elapsed,index+1,
      (name==='getProgramParameter'||name==='getShaderParameter')&&typeof args[1]==='number'?args[1]:0);
   }
  };
  try{Object.defineProperty(context,name,{configurable:true,writable:true,value:wrapped});installed++;}
  catch{/* Some browser contexts do not allow own method properties. */}
 });
 if(probe.enabled)probe.event('glProbe',installed,GL_STALL_METHODS.length);
 return installed;
}
