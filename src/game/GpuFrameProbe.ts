type TimerExtension={TIME_ELAPSED_EXT:number;GPU_DISJOINT_EXT:number};
type Sample={phase:number;quality:number;pixels:number};
type Report=(micros:number,phase:number,quality:number,pixels:number)=>void;
/** Opt-in, at most one asynchronous GPU query, no finish/readPixels.
 * Unsupported or disjoint timers are never substituted with CPU timings. */
export class GpuFrameProbe{
 private extension:TimerExtension|null|undefined;
 private pending?:WebGLQuery;
 private active=false;
 private sample?:Sample;
 private next=0;
 private pollAt=0;
 constructor(private gl:WebGL2RenderingContext,private report:Report,private support:(available:boolean)=>void){}
 reset(){this.pending=undefined;this.active=false;this.sample=undefined;this.extension=undefined;this.next=0;this.pollAt=0;}
 private clear(){if(this.pending)this.gl.deleteQuery(this.pending);this.pending=undefined;this.sample=undefined;}
 begin(now:number,enabled:boolean,phase:number,quality:number,pixels:number){
  try{this.sampleFrame(now,enabled,phase,quality,pixels);}catch{this.disable();}
 }
 private disable(){try{if(this.active&&this.extension)this.gl.endQuery(this.extension.TIME_ELAPSED_EXT);this.clear();}catch{}this.active=false;this.pending=undefined;this.sample=undefined;this.extension=null;this.support(false);}
 private sampleFrame(now:number,enabled:boolean,phase:number,quality:number,pixels:number){
  if(!enabled){if(this.pending&&!this.active)this.clear();return;}
  if(this.extension===undefined){this.extension=this.gl.getExtension('EXT_disjoint_timer_query_webgl2') as TimerExtension|null;this.support(!!this.extension);}
  const ext=this.extension;if(!ext)return;
  if(this.pending){
   if(now<this.pollAt)return;this.pollAt=now+250;
   if(this.gl.getParameter(ext.GPU_DISJOINT_EXT)){this.clear();return;}
   if(!this.gl.getQueryParameter(this.pending,this.gl.QUERY_RESULT_AVAILABLE))return;
   const ns=Number(this.gl.getQueryParameter(this.pending,this.gl.QUERY_RESULT)),s=this.sample!;
   this.clear();if(Number.isFinite(ns)&&ns>0)this.report(ns/1000,s.phase,s.quality,s.pixels);
  }
  if(!phase||now<this.next)return;
  this.next=now+2000;
  if(this.gl.getQuery(ext.TIME_ELAPSED_EXT,this.gl.CURRENT_QUERY))return;
  const query=this.gl.createQuery();if(!query)return;
  this.pending=query;this.sample={phase,quality,pixels};this.pollAt=now+250;
  this.gl.beginQuery(ext.TIME_ELAPSED_EXT,query);this.active=true;
 }
 end(){if(this.active&&this.extension){try{this.gl.endQuery(this.extension.TIME_ELAPSED_EXT);this.active=false;}catch{this.disable();}}}
}
