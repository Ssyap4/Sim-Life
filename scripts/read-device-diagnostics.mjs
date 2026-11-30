import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
const [root,role='vlad']=process.argv.slice(2);
if(!root||!['vlad','alina'].includes(role))throw Error('Usage: node scripts/read-device-diagnostics.mjs <game-data> [vlad|alina]');
const dir=join(root,'device-diagnostics');
const rows=[];
for(const name of [role+'.previous.jsonl',role+'.jsonl']){
 const p=join(dir,name);if(!existsSync(p))continue;
 for(const line of readFileSync(p,'utf8').split(/\r?\n/)){try{rows.push(JSON.parse(line));}catch{}}
}
if(!rows.length){console.log('NO_DIAGNOSTICS');process.exit(0);}
const session=rows.at(-1).session;
const received=rows.filter(r=>r.session===session);const latest=[...new Map(received.map(r=>[r.seq,r])).values()].sort((a,b)=>a.seq-b.seq);const seen=new Set(latest.map(r=>r.seq));const missing=[];for(let i=0;i<latest.at(-1).seq;i++)if(!seen.has(i))missing.push(i);
const events=latest.flatMap(r=>r.events).sort((a,b)=>a[0]-b[0]);
const frames=events.filter(e=>e[1]==='frame');
const slow=events.filter(e=>['gap','timerLag','frameWork','draw','sync','packet','parse','route','pick','inspectRay','carDraw','sceneBuild','hairFit','homeBuild','actorBuild','rendererInit','worldFields','glStall','bufferResize','texturePaint','batchBuild','homeStage','pickStage'].includes(e[1])).sort((a,b)=>b[2]-a[2]).slice(0,40);
const pickStages=['visible-targets','skin-cache','exact-ray','touch-fallback','interaction-dispatch'];
const homeStages=['shell','walls-lights-renovation','yard','cars','personal-furniture','main-furniture','electronics-stations','pet-bowls-parcels'];
const counts=Object.fromEntries([...new Set(events.map(e=>e[1]))].map(k=>[k,events.filter(e=>e[1]===k).length]));
console.log(JSON.stringify({role,session,firstReceived:new Date(latest[0].received).toISOString(),lastReceived:new Date(latest.at(-1).received).toISOString(),batches:latest.length,missingSeq:missing,duplicates:received.length-latest.length,events:events.length,counts,staticBatches:events.filter(e=>e[1]==='staticBatch').map(e=>({atMs:e[0],savedCalls:e[2],active:e[3],sourceMeshes:e[4],batches:e[5]})),residentDetail:events.filter(e=>e[1]==='residentDetail').map(e=>({atMs:e[0],role:e[2]===1?'vlad':'alina',far:!!e[3],full:e[4],current:e[5]})),lightingMode:events.filter(e=>e[1]==='lightingMode').map(e=>({atMs:e[0],mode:['baseline','stable','guarded','range','economy'][e[2]-1]})),gpuSupport:events.filter(e=>e[1]==='gpuProbe').map(e=>({atMs:e[0],available:e[2]===1})),gpuFrames:events.filter(e=>e[1]==='gpuFrame').map(e=>({atMs:e[0],gpuMs:e[2]/1000,phase:['night','morning','day','evening'][e[3]-1],quality:['low','standard','high'][e[4]-1],bufferPixels:e[5]})),homeLighting:events.filter(e=>e[1]==='homeLight').map(e=>({atMs:e[0],phase:['night','morning','day','evening'][e[2]-1],lampPercent:e[3],bufferPixels:e[4],quality:['low','standard','high'][e[5]-1]})),pickStages:events.filter(e=>e[1]==='pickStage').map(e=>({atMs:e[0],ms:e[2],stage:pickStages[e[3]-1]??e[3],targets:e[4],rays:e[5]})),homeStages:events.filter(e=>e[1]==='homeStage').map(e=>({atMs:e[0],ms:e[2],stage:homeStages[e[3]-1]??e[3]})),boot:events.filter(e=>['start','bootAssets','bootWorld','ready','hairFit','homeBuild','actorBuild','rendererInit','worldFields','glStall','bufferResize','texturePaint','batchBuild','homeStage'].includes(e[1])),frames:frames.map(e=>({atMs:e[0],fps:e[2]/10,worstMs:e[3],calls:e[4],triangles:e[5]})),slow,markers:events.filter(e=>['contextLost','contextRestored','scope','quality','disconnect','error','rejection','glProbe'].includes(e[1]))},null,2));
