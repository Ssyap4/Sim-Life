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
  if(!on){this.event('stop');this.flush();this.enabled=false;this.events=[];const url=new URL(location.href);if(url.searchParams.has('diagnostics')){url.searchParams.delete('diagnostics');history.replaceState(null,'',url.toString());}window.clearInterval(this.timer);this.timer=undefined;this.indicator?.remove();this.indicator=undefined;this.resetFrames();return;}
  this.enabled=true;this.started=performance.now();this.session=Date.now();this.seq=0;this.events=[];this.resetFrames();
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
 visibilityChanged(){if(!this.enabled)return;this.lastTick=0;this.resetFrames();}
 start():number|null{return this.enabled?performance.now():null;}
 duration(kind:DiagnosticKind,start:number|null,threshold=25){
  if(start===null||!this.enabled)return;const ms=performance.now()-start;if(ms>=threshold)this.event(kind,ms);
 }
 event(kind:DiagnosticKind,a=0,b=0,c=0,d=0){
  if(!this.enabled)return;
  const n=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(100000000,Math.round(v))):0;
  if(this.events.length>=MAX_EVENTS){
   const i=this.events.findIndex(e=>!['gap','contextLost','error','timerLag','bootAssets','bootWorld'].includes(e[1]));
   this.events.splice(i<0?0:i,1);
  }
  this.events.push([Math.min(3600000,n(performance.now()-this.started)),kind,n(a),n(b),n(c),n(d)]);
 }
 frame(now:number,calls:number,triangles:number,scope:string){
  if(!this.enabled)return;
  if(document.hidden){this.resetFrames();return;}
  if(scope!==this.scope){this.resetFrames();this.scope=scope;this.event('scope',scopes.indexOf(scope)+1);}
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
 flush(){
  if(!this.enabled||!this.events.length||!this.sender||document.hidden)return false;
  const batch:DiagnosticBatch={type:'diagnostic_batch',session:this.session,seq:this.seq,events:this.events.slice(0,48)};
  if(!this.sender(batch))return false;
  this.seq++;this.events.splice(0,batch.events.length);return true;
 }
}
export const diagnostics=new DiagnosticSession();