import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:http';
import {brotliCompressSync,brotliDecompressSync,gzipSync,gunzipSync} from 'node:zlib';
import {chooseStaticEncoding,type StaticEncoding} from '../staticEncoding';
import {startServer} from '../server';
const all=new Set<StaticEncoding>(['identity','gzip','br']);
test('075 static negotiation respects support, explicit exclusions and quality',()=>{
 for(const [header,expected] of [
  [undefined,'identity'],['br, gzip','br'],['gzip','gzip'],['gzip;q=1, br;q=0.5','gzip'],
  ['BR ; q=0, gzip','gzip'],['br;q=0,*;q=1','gzip'],['br;q=0,gzip;q=0','identity'],
  ['br;q=1.5,gzip;q=0.7','gzip'],['br;q=0.5,identity;q=1','identity'],
  ['identity;q=0,*;q=0',null],['*;q=0',null],['zstd','identity']
 ] as const)assert.equal(chooseStaticEncoding(header,all),expected,String(header));
 assert.equal(chooseStaticEncoding('br,gzip',new Set(['identity','gzip'])),'gzip');
 assert.equal(chooseStaticEncoding('br,identity;q=0',new Set(['identity'])),null);
});
function raw(port:number,path:string,encoding:string,method='GET'){
 return new Promise<{status:number|undefined;headers:Record<string,unknown>;body:Buffer}>((resolve,reject)=>{
  const req=request({hostname:'127.0.0.1',port,path,method,headers:{'accept-encoding':encoding}},res=>{
   const chunks:Buffer[]=[];res.on('data',chunk=>chunks.push(chunk));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));
  });req.on('error',reject);req.end();
 });
}
test('075 real HTTP serves exact JS/GLB bytes across br, gzip and identity',async()=>{
 const root=mkdtempSync(join(tmpdir(),'sim075-encoding-')),dist=join(root,'dist');
 mkdirSync(join(dist,'assets'),{recursive:true});
 const source=Buffer.from('SimOurHome exact binary payload '.repeat(400));
 const br=brotliCompressSync(source),gz=gzipSync(source);
 for(const name of ['main-AbCd1234.js','vlad-AbCd1234.glb']){
  const file=join(dist,'assets',name);writeFileSync(file,source);writeFileSync(file+'.br',br);writeFileSync(file+'.gz',gz);
 }
 writeFileSync(join(dist,'index.html'),'<!doctype html>');
 const server=await startServer({port:0,host:'127.0.0.1',dataDir:join(root,'data'),distDir:dist});
 try{
  for(const name of ['main-AbCd1234.js','vlad-AbCd1234.glb']){
   const path='/assets/'+name;
   const b=await raw(server.port,path,'br, gzip');assert.equal(b.status,200);assert.equal(b.headers['content-encoding'],'br');assert.equal(b.headers.vary,'Accept-Encoding');assert.deepEqual(brotliDecompressSync(b.body),source);assert.equal(Number(b.headers['content-length']),br.length);
   const g=await raw(server.port,path,'gzip');assert.equal(g.headers['content-encoding'],'gzip');assert.deepEqual(gunzipSync(g.body),source);
   const i=await raw(server.port,path,'identity');assert.equal(i.headers['content-encoding'],undefined);assert.deepEqual(i.body,source);
   const h=await raw(server.port,path,'br','HEAD');assert.equal(h.body.length,0);assert.equal(Number(h.headers['content-length']),br.length);
   const denied=await raw(server.port,path,'*;q=0');assert.equal(denied.status,406);assert.equal(denied.headers.vary,'Accept-Encoding');
  }
  const html=await raw(server.port,'/','br,gzip');assert.equal(html.headers['cache-control'],'no-store');assert.equal(html.headers['content-encoding'],undefined);
 }finally{await server.close();rmSync(root,{recursive:true,force:true});}
});
