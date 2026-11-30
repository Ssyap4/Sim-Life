export const DIAGNOSTIC_KINDS=['start','frame','gap','frameWork','draw','sync','packet','parse','walk','approach','action','camera','ready','disconnect','error','rejection','contextLost','contextRestored','scope','stop','connecting','offline','timerLag','bootAssets','bootWorld','quality','route','visibility','bufferDrop','firstReadyFrame','hairFit','homeBuild','actorBuild','rendererInit','pick','inspectRay','sceneBuild','carDraw','glStall','glProbe','bufferResize','worldFields','texturePaint','batchBuild','homeStage','pickStage','homeLight','gpuFrame','gpuProbe','lightingMode','residentDetail','staticBatch'] as const;
export type DiagnosticKind=typeof DIAGNOSTIC_KINDS[number];
// Only fixed categories and bounded numeric counters. No texts, URLs, credentials,
// packet bodies, exact taps, photos, user agent strings or saved household data.
export type DiagnosticEvent=[elapsed:number,kind:DiagnosticKind,a:number,b:number,c:number,d:number];
export type DiagnosticBatch={type:'diagnostic_batch';session:number;seq:number;events:DiagnosticEvent[]};
export function validDiagnosticBatch(value:unknown):value is DiagnosticBatch{
 if(!value||typeof value!=='object')return false;
 const b=value as DiagnosticBatch;
 const int=(v:unknown,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=max;
 if(b.type!=='diagnostic_batch'||!int(b.session,9999999999999)||!int(b.seq,100000)||!Array.isArray(b.events)||!b.events.length||b.events.length>48)return false;
 return b.events.every(e=>Array.isArray(e)&&e.length===6&&int(e[0],3600000)&&DIAGNOSTIC_KINDS.includes(e[1])&&e.slice(2).every(v=>int(v,100000000)));
}
export const GL_STALL_METHODS=['compileShader','linkProgram','getProgramInfoLog','getShaderInfoLog','getProgramParameter','getShaderParameter','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation','texImage2D','texSubImage2D','texStorage2D','bufferData','readPixels'] as const;
