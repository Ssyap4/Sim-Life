import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,cpSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {runInNewContext} from 'node:vm';
import {startServer} from '../server';
const manifest=JSON.parse(readFileSync('public/app.webmanifest','utf8'));
test('074 install manifest and all launcher icons are real, same-origin and standalone',()=>{
 assert.equal(manifest.id,'/');assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');
 assert.equal(manifest.display,'standalone');assert.equal(manifest.orientation,'portrait');
 assert.equal(manifest.name,'SimOurHome');
 assert.deepEqual(manifest.icons.map((i:{sizes:string,purpose:string})=>[i.sizes,i.purpose]),[['192x192','any'],['512x512','any'],['512x512','maskable']]);
 for(const icon of [...manifest.icons,{src:'/icons/home-180.png',sizes:'180x180'}]){
  assert.match(icon.src,/^\/icons\/[a-z0-9-]+\.png$/);
  const bytes=readFileSync('public'+icon.src),size=Number(icon.sizes.split('x')[0]);
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);
 }
 const html=readFileSync('index.html','utf8');
 assert.match(html,/rel="manifest" href="\/app\.webmanifest"/);assert.match(html,/rel="apple-touch-icon"[^>]+home-180\.png/);
 assert.match(html,/name="apple-mobile-web-app-capable" content="yes"/);
});
test('074 offline shell is network-only, never intercepts data and returns a stateless fallback',async()=>{
 const handlers=new Map<string,(event:any)=>void>();let failed=false,requests=0;
 const source=readFileSync('public/mobile-shell.js','utf8');
 runInNewContext(source,{URL,Response,fetch:async()=>{requests++;if(failed)throw Error('offline');return new Response('fresh server HTML');},self:{location:{origin:'https://home.example'},clients:{claim:async()=>{}},addEventListener:(name:string,handler:(event:any)=>void)=>handlers.set(name,handler)}});
 const dispatch=(path:string,mode='navigate',method='GET')=>{
  let result:Promise<Response>|undefined;
  handlers.get('fetch')!({request:{url:new URL(path,'https://home.example').href,mode,method},respondWith:(p:Promise<Response>)=>result=p});
  return result;
 };
 assert.equal(await (await dispatch('/')!)!.text(),'fresh server HTML');
 failed=true;
 const offline=await dispatch('/')!;assert.equal(offline.status,503);assert.equal(offline.headers.get('cache-control'),'no-store');assert.match(await offline.text(),/Дом пока вне сети/);
 assert.equal((await dispatch('/index.html')!).status,503);
 for(const [path,mode,method] of [['/health','cors','GET'],['/sync','cors','GET'],['/assets/main.js','no-cors','GET'],['/','cors','GET'],['/','navigate','POST'],['https://other.example/','navigate','GET'],['/media/video.mp4','navigate','GET']])assert.equal(dispatch(path,mode,method),undefined);
 assert.equal(requests,3);
 failed=false;assert.equal(await (await dispatch('/')!)!.text(),'fresh server HTML');
});
test('074 actual server serves manifest and worker with correct MIME and no stale install metadata',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'sim-mobile-074-'));
 const dist=join(dir,'dist');cpSync(resolve('public'),dist,{recursive:true,filter:src=>!/[.](mp3|mp4)$/i.test(src)});
 let server:Awaited<ReturnType<typeof startServer>>|undefined;
 try{
  server=await startServer({port:0,host:'127.0.0.1',dataDir:join(dir,'data'),distDir:dist,testNoCodes:true,previewStartMoney:100000});
  const base='http://127.0.0.1:'+server.port;
  for(const [path,mime] of [['/app.webmanifest','application/manifest+json'],['/mobile-shell.js','text/javascript']]){
   const res=await fetch(base+path);assert.equal(res.status,200);assert.ok(res.headers.get('content-type')?.startsWith(mime));assert.equal(res.headers.get('cache-control'),'no-store');
  }
  const image=await fetch(base+'/icons/home-180.png');assert.equal(image.status,200);assert.equal(image.headers.get('content-type'),'image/png');
 }finally{await server?.close();rmSync(dir,{recursive:true,force:true});}
});
