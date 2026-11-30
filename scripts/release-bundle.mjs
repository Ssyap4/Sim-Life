import {createHash} from 'node:crypto';
import {constants,existsSync,lstatSync,readdirSync,readFileSync,writeFileSync,mkdirSync,copyFileSync,realpathSync} from 'node:fs';
import {join,resolve,relative,dirname,sep} from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const manifestName='release-manifest.json';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const commitValid=sha=>/^[a-f0-9]{40}$/.test(sha);
const safePath=p=>typeof p==='string'&&p.length>0&&p.split('/').every(s=>/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(s)&&!s.endsWith('.'));
const forbidden=p=>/(?:^|\/)household\.generation$|(?:^|\/)household-checkpoints(?:\/|$)/i.test(p)||/(?:^|\/)(?:access|trusted-devices|household(?:[.-][^/]*)?)\.json$|(?:^|\/)(?:server-data|game-data)(?:\/|$)|\.(?:mp3|mp4|apk|jks|keystore|pem|key|pfx|p12|env|zip|log)(?:\.(?:br|gz))?$/i.test(p);
function walk(root,dir=root){
 const files=[];
 for(const entry of readdirSync(dir,{withFileTypes:true})){
  const file=join(dir,entry.name),p=relative(root,file).split(sep).join('/');
  assert.ok(safePath(p),'Unsafe bundle path: '+p);
  assert.ok(!forbidden(p),'Private file in release: '+p);
  const stat=lstatSync(file);
  assert.ok(!stat.isSymbolicLink(),'Symlink in release: '+p);
  if(stat.isDirectory())files.push(...walk(root,file));
  else{assert.ok(stat.isFile(),'Not a regular file: '+p);files.push(p);}
 }
 return files.sort();
}
function required(root,sha){
 assert.ok(commitValid(sha),'Expected a full Git commit SHA');
 assert.equal(readFileSync(join(root,'build-commit.txt'),'utf8').trim(),sha,'Build commit mismatch');
 const html=readFileSync(join(root,'index.html'),'utf8');
 for(const p of ['app.webmanifest','mobile-shell.js','simourhome.svg','audio/soundtrack/manifest.json'])assert.ok(lstatSync(join(root,p)).isFile(),'Missing '+p);
 const refs=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m=>m[1].slice(1));
 assert.ok(refs.some(p=>p.endsWith('.js'))&&refs.some(p=>p.endsWith('.css')),'Missing entry JS or CSS');
 for(const p of refs)assert.ok(safePath(p)&&existsSync(join(root,p)),'Missing entry resource '+p);
}
export function createReleaseManifest(root,sha){
 root=resolve(root);assert.ok(!existsSync(join(root,manifestName)),'Manifest already exists');
 required(root,sha);
 const entries=walk(root).map(path=>{const bytes=readFileSync(join(root,path));return {path,bytes:bytes.length,sha256:digest(bytes)};});
 const manifest={schema:1,commit:sha,files:entries};
 writeFileSync(join(root,manifestName),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 return manifest;
}
export function verifyReleaseManifest(root,sha){
 root=resolve(root);
 const files=walk(root).filter(p=>p!==manifestName);
 const m=JSON.parse(readFileSync(join(root,manifestName),'utf8'));
 assert.equal(m.schema,1);assert.equal(m.commit,sha);required(root,sha);
 assert.ok(Array.isArray(m.files)&&m.files.length===files.length,'File count mismatch');
 for(const [i,p] of files.entries()){
  const entry=m.files[i];assert.equal(entry.path,p,'Unexpected file path');
  const bytes=readFileSync(join(root,p));assert.equal(bytes.length,entry.bytes,'File size mismatch: '+p);
  assert.equal(digest(bytes),entry.sha256,'File SHA256 mismatch: '+p);
 }
 return m;
}
// Only copy the previously installed, explicitly declared media and signed APK.
// Neither the save directory nor admission files are inputs to this function.
export function stagePrivateFiles(root,installed,sha,audioCache){
 root=realpathSync(root);installed=realpathSync(installed);
 const rel=relative(installed,root),back=relative(root,installed);
 assert.ok(rel&&rel.startsWith('..'+sep)&&back.startsWith('..'+sep),'Staging and live roots must be separate');
 const manifest=verifyReleaseManifest(root,sha);
 if(audioCache){audioCache=realpathSync(audioCache);assert.ok(audioCache!==root&&audioCache!==installed&&!audioCache.startsWith(root+sep)&&!audioCache.startsWith(installed+sep),'Audio cache must be separate');}
 const tracks=JSON.parse(readFileSync(join(root,'audio/soundtrack/manifest.json'),'utf8'));
 const clips=JSON.parse(readFileSync(join(installed,'media/ufc-private/manifest.json'),'utf8'));
 assert.ok(Array.isArray(tracks)&&tracks.length>0&&Array.isArray(clips)&&clips.length>0,'Missing media declarations');
 const paths=tracks.map(t=>{assert.ok(/^[a-z0-9-]+\.mp3$/.test(t.file),'Invalid audio declaration');return 'audio/soundtrack/'+t.file;});
 for(const name of clips){assert.ok(/^[a-z0-9-]+\.mp4$/.test(name),'Invalid video declaration');paths.push('media/ufc-private/'+name);}
 paths.push('media/ufc-private/manifest.json');
 const apks=readdirSync(join(installed,'downloads')).filter(p=>/^SimOurHome-[0-9.]+(?:-preview)?\.apk$/.test(p));
 assert.equal(apks.length,1,'Expected exactly one installed signed APK');
 paths.push('downloads/'+apks[0]);
 assert.equal(new Set(paths).size,paths.length,'Duplicate media declaration');
 const plan=paths.map(p=>{
  const existing=join(installed,p),target=join(root,p);
  const fromCache=Boolean(audioCache&&p.startsWith('audio/soundtrack/')&&!existsSync(existing));
  const source=fromCache?join(audioCache,p.split('/').at(-1)):existing;
  assert.ok(lstatSync(source).isFile()&&!lstatSync(source).isSymbolicLink(),'Missing regular private file: '+p);
  assert.ok(realpathSync(source).startsWith((fromCache?audioCache:installed)+sep),'Source escaped media root');
  assert.ok(!existsSync(target),'Private target already exists: '+p);
  const bytes=readFileSync(source);
  assert.ok(bytes.length>0,'Empty private file: '+p);
  if(fromCache)assert.ok(bytes.length>500000&&(bytes.toString('ascii',0,3)==='ID3'||bytes[0]===255&&(bytes[1]&224)===224),'Invalid cached MP3');
  if(p.endsWith('.mp4'))assert.equal(bytes.toString('ascii',4,8),'ftyp','Invalid MP4');
  if(p.endsWith('.apk'))assert.equal(bytes.toString('hex',0,4),'504b0304','Invalid APK ZIP header');
  return {source,target,sha256:digest(bytes)};
 });
 for(const {source,target,sha256} of plan){
  mkdirSync(dirname(target),{recursive:true});copyFileSync(source,target,constants.COPYFILE_EXCL);
  assert.equal(digest(readFileSync(target)),sha256,'Private copy hash mismatch');
 }
 return {commit:manifest.commit,publicFiles:manifest.files.length,tracks:tracks.length,clips:clips.length,apks:apks.length};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [mode,root,sha,installed,audioCache]=process.argv.slice(2);
 if(!root||!commitValid(sha??''))throw Error('Usage: release-bundle.mjs create|verify|stage <dist> <full-commit> [installed-dist] [private-audio-cache]');
 const result=mode==='create'?createReleaseManifest(root,sha):mode==='verify'?verifyReleaseManifest(root,sha):mode==='stage'&&installed?stagePrivateFiles(root,installed,sha,audioCache):null;
 if(!result)throw Error('Unknown mode or missing installed dist');
 console.log('RELEASE_BUNDLE_OK '+JSON.stringify(mode==='stage'?result:{commit:result.commit,files:result.files.length}));
}
