import type {DiagnosticBatch,DiagnosticEvent,DiagnosticKind} from '../shared/diagnostics';
import {PLACES} from '../shared/locations';
const scopes=[...Object.keys(PLACES),'fitting','car-ride'];
const MAX_EVENTS=48;
export class DiagnosticSession {
 enabled=false;
 private started=0;
 private session=0;
 private seq=0;
 private events:DiagnosticEvent[]=[];
 private pending:DiagnosticBatch|undefined;
 private dropped=0;
 private readyFrame=false;
 private lastFrame:number|null=null;
 private scope='';
 private windowStart=0;
 private frames=0;
 private worst=0;
 private timer:number|undefined;
 private lastTick=0;
 private sender:((batch:DiagnosticBatch)=>boolean)|undefined;
 private indicator:HTMLElement|undefined;
 configure(send:(batch:DiagnosticBatch)=>boolean){this.sender=send;}
 setEnabled(on:boolean){
  if(on===this.enabled)return;
  if(!on){this.event('stop');this.flush();this.enabled=false;this.events=[];this.pending=undefined;const url=new URL(location.href);if(url.searchParams.has('diagnostics')){url.searchParams.delete('diagnostics');history.replaceState(null,'',url.toString());}window.clearInterval(this.timer);this.timer=undefined;this.indicator?.remove();this.indicator=undefined;this.resetFrames();return;}
  this.enabled=true;this.started=performance.now();this.session=Date.now();this.seq=0;this.events=[];this.pending=undefined;this.dropped=0;this.readyFrame=false;this.resetFrames();
  this.event('start',Math.round(window.devicePixelRatio*100),window.innerWidth,window.innerHeight,/iPhone|iPad/i.test(navigator.userAgent)?1:/Android/i.test(navigator.userAgent)?2:0);
  this.indicator=document.createElement('span');this.indicator.className='diagnostic-indicator';this.indicator.textContent='DIAG ON';document.body.append(this.indicator);
    this.lastTick=performance.now();
  this.timer=window.setInterval(()=>{
   const now=performance.now();
   if(now-this.started>30*60*1000){this.setEnabled(false);return;}
   if(!document.hidden&&this.lastTick&&now-this.lastTick>5250)this.event('timerLag',now-this.lastTick-5000);
   this.lastTick=now;this.flush();
  },5000);
 }
 resetFrames(){this.lastFrame=null;this.frames=0;this.worst=0;this.scope='';}
 visibilityChanged(){if(!this.enabled)return;this.event('visibility',document.hidden?0:1);this.lastTick=0;this.resetFrames();}
 start():number|null{return this.enabled?performance.now():null;}
 duration(kind:DiagnosticKind,start:number|null,threshold=25){
  if(start===null||!this.enabled)return;const ms=performance.now()-start;if(ms>=threshold)this.event(kind,ms);
 }
 event(kind:DiagnosticKind,a=0,b=0,c=0,d=0){
  if(!this.enabled)return;
  const n=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(100000000,Math.round(v))):0;
  if(this.events.length>=MAX_EVENTS){
   const i=this.events.findIndex(e=>!['gap','contextLost','error','timerLag','bootAssets','bootWorld','hairFit','homeBuild','actorBuild','rendererInit','pick','sceneBuild','worldFields','glProbe','homeStage','pickStage'].includes(e[1])&&!(e[1]==='glStall'&&e[2]>=250));
   this.events.splice(i<0?0:i,1);this.dropped++;
  }
  if(kind==='ready')this.readyFrame=true;
  this.events.push([Math.min(3600000,n(performance.now()-this.started)),kind,n(a),n(b),n(c),n(d)]);
 }
 frame(now:number,calls:number,triangles:number,scope:string){
  if(!this.enabled)return;
  if(document.hidden){this.resetFrames();return;}
  if(this.readyFrame){this.readyFrame=false;this.event('firstReadyFrame',calls,triangles);}
  if(scope!==this.scope){
   if(this.lastFrame!==null&&now-this.lastFrame>=250)this.event('gap',now-this.lastFrame,calls,triangles,scopes.indexOf(scope)+1);
   this.resetFrames();this.scope=scope;this.event('scope',scopes.indexOf(scope)+1);
  }
  if(this.lastFrame===null){this.lastFrame=now;this.windowStart=now;return;}
  const ms=now-this.lastFrame;this.lastFrame=now;
  if(ms<=0||!Number.isFinite(ms))return;
  this.frames++;this.worst=Math.max(this.worst,ms);
  // Long gaps are retained, unlike the display FPS meter.
  if(ms>=250)this.event('gap',ms,calls,triangles,scopes.indexOf(scope)+1);
  const elapsed=now-this.windowStart;
  if(elapsed>=3000){
   this.event('frame',this.frames*10000/elapsed,this.worst,calls,triangles);
   this.frames=0;this.worst=0;this.windowStart=now;
  }
 }
 ack(session:number,seq:number){
  if(this.pending?.session===session&&this.pending.seq===seq)this.pending=undefined;
 }
 flush(){
  if(!this.enabled||!this.sender||document.hidden)return false;
  if(!this.pending){
   if(this.dropped){const dropped=this.dropped;this.dropped=0;this.event('bufferDrop',dropped);}
   if(!this.events.length)return false;
   this.pending={type:'diagnostic_batch',session:this.session,seq:this.seq++,events:this.events.splice(0,48)};
  }
  return this.sender(this.pending);
 }
}
export const diagnostics=new DiagnosticSession();