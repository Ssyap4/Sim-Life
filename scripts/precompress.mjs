import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
// Build-time only, never touch private media or compress on requests.
const report=[];
for(const name of readdirSync('dist/assets')){
  if(!/\.(js|css|glb)$/.test(name))continue;
  const file=join('dist/assets',name),raw=readFileSync(file),gzip=gzipSync(raw,{level:6});
  const br=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:7,[constants.BROTLI_PARAM_SIZE_HINT]:raw.length}});
  if(gzip.length<raw.length)writeFileSync(file+'.gz',gzip);
  // Never prefer Brotli if the existing gzip representation is smaller.
  if(br.length<Math.min(raw.length,gzip.length))writeFileSync(file+'.br',br);
  report.push({name,raw:raw.length,gzip:Math.min(raw.length,gzip.length),br:Math.min(raw.length,gzip.length,br.length)});
}
const total=report.reduce((r,f)=>({raw:r.raw+f.raw,gzip:r.gzip+f.gzip,br:r.br+f.br}),{raw:0,gzip:0,br:0});
console.log('PRECOMPRESS_075 '+JSON.stringify({total,files:report}));
