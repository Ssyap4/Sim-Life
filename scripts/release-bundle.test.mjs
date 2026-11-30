import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,existsSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createReleaseManifest,verifyReleaseManifest,stagePrivateFiles} from './release-bundle.mjs';
const sha='a'.repeat(40);
function fixture(fn){
 const dir=mkdtempSync(join(tmpdir(),'sim-release-')),stage=join(dir,'stage'),live=join(dir,'live');
 const put=(root,path,bytes)=>{const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,bytes);};
 for(const [p,b] of Object.entries({'index.html':'<link href="/assets/main.css"><script src="/assets/main.js"></script>','assets/main.js':'game','assets/main.css':'css','app.webmanifest':'{}','mobile-shell.js':'shell','simourhome.svg':'svg','audio/soundtrack/manifest.json':'[{"file":"track.mp3"}]','build-commit.txt':sha}))put(stage,p,b);
 put(live,'audio/soundtrack/track.mp3','synthetic audio');
 put(live,'media/ufc-private/manifest.json','["clip.mp4"]');put(live,'media/ufc-private/clip.mp4','0000ftypmock');
 put(live,'downloads/SimOurHome-0.74.0-preview.apk',Buffer.from([80,75,3,4,0]));
 try{fn({stage,live,put});}finally{rmSync(dir,{recursive:true,force:true});}
}
test('release verifies exact bytes and rejects a different commit',()=>fixture(({stage,put})=>{
 const m=createReleaseManifest(stage,sha);assert.equal(m.files.length,8);assert.deepEqual(verifyReleaseManifest(stage,sha),m);
 assert.throws(()=>verifyReleaseManifest(stage,'b'.repeat(40)));
 put(stage,'assets/main.js','evil');assert.throws(()=>verifyReleaseManifest(stage,sha),/SHA256/);
}));
test('release rejects undeclared, missing and private files',()=>fixture(({stage,put})=>{
 createReleaseManifest(stage,sha);put(stage,'extra.js','x');assert.throws(()=>verifyReleaseManifest(stage,sha),/count/);
 rmSync(join(stage,'extra.js'));rmSync(join(stage,'assets/main.css'));assert.throws(()=>verifyReleaseManifest(stage,sha));
 put(stage,'assets/main.css','css');put(stage,'household.json','{}');assert.throws(()=>verifyReleaseManifest(stage,sha),/Private file/);
}));
test('private staging copies only declared files, not saves or extra downloads',()=>fixture(({stage,live,put})=>{
 put(live,'household.json','not a source');put(live,'audio/soundtrack/extra.mp3','not declared');createReleaseManifest(stage,sha);
 const result=stagePrivateFiles(stage,live,sha);assert.deepEqual(result,{commit:sha,publicFiles:8,tracks:1,clips:1,apks:1});
 assert.deepEqual(readFileSync(join(stage,'audio/soundtrack/track.mp3')),readFileSync(join(live,'audio/soundtrack/track.mp3')));
 assert.ok(!existsSync(join(stage,'household.json'))&&!existsSync(join(stage,'audio/soundtrack/extra.mp3')));
 assert.equal(readFileSync(join(live,'household.json'),'utf8'),'not a source');
}));
test('missing private source aborts before copying any file',()=>fixture(({stage,live})=>{
 createReleaseManifest(stage,sha);rmSync(join(live,'media/ufc-private/clip.mp4'));
 assert.throws(()=>stagePrivateFiles(stage,live,sha));
 assert.deepEqual(readdirSync(join(stage,'audio/soundtrack')),['manifest.json']);
 assert.ok(!existsSync(join(stage,'downloads')));
}));
test('rejects invalid manifest path and overlapping roots',()=>fixture(({stage,live,put})=>{
 put(live,'media/ufc-private/manifest.json','["../bad.mp4"]');createReleaseManifest(stage,sha);
 assert.throws(()=>stagePrivateFiles(stage,live,sha),/Invalid video/);
 assert.throws(()=>stagePrivateFiles(stage,stage,sha),/separate/);
}));

test('new soundtrack can be staged from an explicit private cache, without touching live',()=>fixture(({stage,live,put})=>{
 const cache=join(dirname(stage),'cache'),audio=Buffer.alloc(600000);audio.write('ID3');
 put(stage,'audio/soundtrack/manifest.json','[{"file":"track.mp3"},{"file":"new.mp3"}]');
 put(cache,'new.mp3',audio);createReleaseManifest(stage,sha);
 assert.throws(()=>stagePrivateFiles(stage,live,sha));
 assert.ok(!existsSync(join(stage,'audio/soundtrack/track.mp3')));
 assert.equal(stagePrivateFiles(stage,live,sha,cache).tracks,2);
 assert.deepEqual(readFileSync(join(stage,'audio/soundtrack/new.mp3')),audio);
 assert.ok(!existsSync(join(live,'audio/soundtrack/new.mp3')));
}));
