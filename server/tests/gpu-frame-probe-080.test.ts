import test from 'node:test';
import assert from 'node:assert/strict';
import {GpuFrameProbe} from '../../src/game/GpuFrameProbe';
function setup(supported=true){
 const log:string[]=[],results:number[][]=[],support:boolean[]=[];
 let ready=false,disjoint=false;
 const gl={QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,CURRENT_QUERY:3,
  getExtension(){log.push('extension');return supported?{TIME_ELAPSED_EXT:4,GPU_DISJOINT_EXT:5}:null;},
  getQuery(){return null;},createQuery(){log.push('create');return {};},beginQuery(){log.push('begin');},
  endQuery(){log.push('end');},deleteQuery(){log.push('delete');},getParameter(){return disjoint;},
  getQueryParameter(_q:unknown,p:number){log.push(p===1?'available':'result');return p===1?ready:12000000;}
 };
 const probe=new GpuFrameProbe(gl as unknown as WebGL2RenderingContext,(...r)=>results.push(r),s=>support.push(s));
 return {probe,log,results,support,ready:(v:boolean)=>ready=v,disjoint:(v:boolean)=>disjoint=v};
}
test('GPU timer is opt-in, waits asynchronously, retains original phase and bounds sampling',()=>{
 const {probe,log,results,support,ready}=setup();
 probe.begin(0,false,4,3,200);probe.end();assert.deepEqual(log,[]);
 probe.begin(1,true,4,3,200);probe.end();assert.deepEqual(log,['extension','create','begin','end']);
 probe.begin(100,true,1,1,100);assert.equal(log.length,4);
 probe.begin(300,true,1,1,100);assert.equal(log.at(-1),'available');assert.deepEqual(results,[]);
 ready(true);probe.begin(600,true,1,1,100);assert.deepEqual(results,[[12000,4,3,200]]);assert.equal(log.at(-1),'delete');assert.deepEqual(support,[true]);
 probe.begin(2001,true,1,1,100);probe.end();assert.equal(log.filter(x=>x==='begin').length,2);
 probe.begin(2002,false,1,1,100);assert.equal(log.at(-1),'delete');
});
test('an optional timing API failure never interrupts rendering',()=>{
 const support:boolean[]=[];const gl={getExtension(){throw Error('driver unavailable');}};
 const p=new GpuFrameProbe(gl as unknown as WebGL2RenderingContext,()=>assert.fail('unexpected measurement'),v=>support.push(v));
 assert.doesNotThrow(()=>p.begin(0,true,4,3,200));assert.doesNotThrow(()=>p.end());assert.deepEqual(support,[false]);
});
test('unsupported and disjoint queries never produce fake GPU measurements',()=>{
 const a=setup(false);a.probe.begin(0,true,4,3,200);a.probe.begin(3000,true,4,3,200);assert.deepEqual(a.log,['extension']);assert.deepEqual(a.support,[false]);
 const b=setup();b.probe.begin(0,true,4,3,200);b.probe.end();b.disjoint(true);b.ready(true);b.probe.begin(300,true,4,3,200);assert.deepEqual(b.results,[]);assert.equal(b.log.at(-1),'delete');assert.ok(!b.log.includes('result'));
 b.probe.reset();b.probe.begin(301,true,4,3,200);b.probe.end();assert.equal(b.log.filter(x=>x==='extension').length,2);
});
