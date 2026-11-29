import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync,statSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
const root='dist',assets=join(root,'assets');
const files=new Map();
for(const name of readdirSync(assets)){
 if(!/\.(?:js|css|glb)$/.test(name))continue;
 const path=join(assets,name),bytes=readFileSync(path);
 const gzip=existsSync(path+'.gz')?statSync(path+'.gz').size:bytes.length;
 const br=existsSync(path+'.br')?statSync(path+'.br').size:gzip;
 if(existsSync(path+'.gz'))assert.deepEqual(gunzipSync(readFileSync(path+'.gz')),bytes,name+' gzip');
 if(existsSync(path+'.br')){
  assert.ok(br<gzip&&br<bytes.length,name+' Brotli must save bytes');
  assert.deepEqual(brotliDecompressSync(readFileSync(path+'.br')),bytes,name+' Brotli');
 }
 files.set('assets/'+name,{raw:bytes.length,gzip,br});
}
const manifest=JSON.parse(readFileSync(join(root,'.vite','manifest.json'),'utf8'));
function measure(roots){
 const seen=new Set(),paths=new Set();
 function visit(key){
  if(seen.has(key))return;
  seen.add(key);const e=manifest[key];assert.ok(e,'Missing manifest entry '+key);
  paths.add(e.file);for(const css of e.css??[])paths.add(css);
  for(const dep of e.imports??[])visit(dep);
 }
 roots.forEach(visit);
 return {files:[...paths].filter(p=>files.has(p)),...sum([...paths])};
}
function sum(paths){
 let raw=0,gzip=0,br=0;
 for(const p of paths){const f=files.get(p);if(!f)continue;raw+=f.raw;gzip+=f.gzip;br+=f.br;}
 return {raw,gzip,br,saved:gzip-br,percent:gzip?Math.round((1-br/gzip)*10000)/100:0};
}
const ui=measure(['index.html','src/main.ts']);
const full=measure(['index.html','src/main.ts','src/game/World.ts','src/game/BlenderCharacter.ts','src/game/SimbaRig.ts']);
assert.ok(!ui.files.some(f=>/\/(?:ArtKit|BufferGeometryUtils|Wardrobe|GLTFLoader|FurnitureModels|World)-/.test(f)),'3D dependency leaked into initial interface');
const models=[...files.keys()].filter(f=>/\/(?:vlad|alina|simba)-.*\.glb$/.test(f));
const report={ui,full,models:models.map(path=>({path,...files.get(path)})),all:sum([...files.keys()]),historicBudget:{uiGzip400k:ui.gzip<=400000,fullGzip850k:full.gzip<=850000}};
assert.ok(report.all.saved>0,'Expected at least one smaller representation');
mkdirSync('/tmp/simourhome-075-transfer',{recursive:true});
writeFileSync('/tmp/simourhome-075-transfer/bundle-report.json',JSON.stringify(report,null,2));
console.log('TRANSFER_075 '+JSON.stringify(report));
