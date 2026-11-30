import test from 'node:test';
import assert from 'node:assert/strict';
import {AdaptiveGraphics,worldPixelRatio,type GraphicsQuality} from '../../src/game/GraphicsCompatibility';
const normal={safe:false,full:false};
function feed(controller:AdaptiveGraphics,quality:GraphicsQuality,ms:number,n:number,scope='home'){
 for(let i=0;i<n;i++)quality=controller.update(ms,normal,quality,scope);
 return quality;
}
test('sustained 30 FPS drops tier in about one second instead of eight',()=>{
 const c=new AdaptiveGraphics();
 assert.equal(feed(c,'high',33,35),'low');
});
test('isolated hitch and short gesture do not churn render targets',()=>{
 const c=new AdaptiveGraphics();
 let q=feed(c,'high',16.7,30);
 q=feed(c,q,100,1);q=feed(c,q,16.7,90);
 assert.equal(q,'high');
 q=feed(c,q,33,12);q=feed(c,q,16.7,90);
 assert.equal(q,'high');
});
test('recovery is staged and requires eight seconds of headroom per tier',()=>{
 const c=new AdaptiveGraphics();
 let q=feed(c,'low',16,450);assert.equal(q,'low');
 q=feed(c,q,16,90);assert.equal(q,'standard');
 q=feed(c,q,16,550);assert.equal(q,'high');
});
test('paused, suspended, and other scenes cannot carry over overload samples',()=>{
 const c=new AdaptiveGraphics();
 let q=feed(c,'standard',33,20);assert.equal(q,'standard');
 q=c.update(null,normal,q,'home');
 q=feed(c,q,33,20);assert.equal(q,'standard');
 q=feed(c,q,33,20,'park');assert.equal(q,'standard');
});
test('manual safe and full profiles remain authoritative; pixel tiers unchanged',()=>{
 const c=new AdaptiveGraphics();
 assert.equal(c.update(12,{safe:true,full:false},'high','home'),'low');
 assert.equal(c.update(50,{safe:false,full:true},'low','home'),'high');
 assert.equal(worldPixelRatio(true,2,1.2,true,'high',{full:false,maxPixelRatio:1.5}),1.26);
 assert.equal(worldPixelRatio(true,2,1.2,true,'low',{full:false,maxPixelRatio:1.5}),.88);
});

test('repeated failed home promotions back off without delaying a first recovery',()=>{
 const c=new AdaptiveGraphics();let q=feed(c,'standard',16.5,540);
 assert.equal(q,'high');q=feed(c,q,23,60);assert.equal(q,'standard');
 q=feed(c,q,16.5,600);assert.equal(q,'standard');
 q=feed(c,q,16.5,1300);assert.equal(q,'high');
 q=feed(c,q,23,60);assert.equal(q,'standard');
 q=feed(c,q,16.5,2200);assert.equal(q,'standard');
 q=feed(c,q,16.5,1500);assert.equal(q,'high');
});
