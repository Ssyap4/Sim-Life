// Runs only the two remaining acceptance cases; never launches a release
// or accesses live household data. Keep evidence even if one case fails.
import {spawnSync} from 'node:child_process';
import {cpSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const out=join(tmpdir(),'simourhome-functional-final-100');mkdirSync(out,{recursive:true});
const cases=[
 {script:'qa-functional-furniture-100.mjs',artifact:'simourhome-functional-furniture-100',name:'furniture'},
 {script:'qa-dev-studio-072.mjs',artifact:'simourhome-072-dev-studio',name:'studio'}
];
const results=[];
for(const c of cases){
 console.log('FINAL_QA_BEGIN',c.name);
 const started=Date.now();
 const result=spawnSync(process.execPath,['--import','tsx',join('scripts',c.script)],{stdio:'inherit'});
 const src=join(tmpdir(),c.artifact);
 if(existsSync(src))cpSync(src,join(out,c.name),{recursive:true});
 results.push({name:c.name,status:result.status,signal:result.signal,error:result.error?.message,elapsedMs:Date.now()-started});
 writeFileSync(join(out,'summary.json'),JSON.stringify(results,null,2));
 console.log('FINAL_QA_END',JSON.stringify(results.at(-1)));
}
if(results.some(r=>r.status!==0))process.exitCode=1;
