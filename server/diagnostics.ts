import {appendFile,mkdir,rename,stat,rm} from 'node:fs/promises';
import {join} from 'node:path';
import type {CharacterId} from '../src/shared/protocol';
import {validDiagnosticBatch} from '../src/shared/diagnostics';
const LIMIT=256*1024;
export class DiagnosticStore {
 private readonly busy=new Set<CharacterId>();
 private readonly last=new Map<CharacterId,number>();
 private readonly saved=new Map<CharacterId,{session:number;seq:number}>();
 constructor(private readonly dataDir:string){}
 accept(role:CharacterId,value:unknown,now=Date.now(),ack:(session:number,seq:number)=>void=()=>{}):boolean{
  if(!validDiagnosticBatch(value))return false;
  const previous=this.saved.get(role);
  if(previous?.session===value.session&&previous.seq>=value.seq){ack(value.session,value.seq);return true;}
  if(this.busy.has(role)||now-(this.last.get(role)??-Infinity)<2000)return false;
  this.last.set(role,now);this.busy.add(role);
  // Reconstruct from the validated tuple data; never serialize caller extras.
  const line=JSON.stringify({received:now,role,session:value.session,seq:value.seq,events:value.events.map(e=>[...e])})+'\n';
  void this.write(role,line).then(()=>{this.saved.set(role,{session:value.session,seq:value.seq});ack(value.session,value.seq);}).catch(()=>console.warn('Diagnostic write failed')).finally(()=>this.busy.delete(role));
  return true;
 }
 private async write(role:CharacterId,line:string){
  const dir=join(this.dataDir,'device-diagnostics');await mkdir(dir,{recursive:true});
  const file=join(dir,role+'.jsonl'),old=join(dir,role+'.previous.jsonl');
  const bytes=await stat(file).then(s=>s.size,e=>{if(e.code==='ENOENT')return 0;throw e;});
  if(bytes+Buffer.byteLength(line)>LIMIT){await rm(old,{force:true});await rename(file,old);}
  await appendFile(file,line,{encoding:'utf8',mode:0o600});
 }
}