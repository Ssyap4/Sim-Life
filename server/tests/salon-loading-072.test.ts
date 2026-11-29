import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSalonLoadGate} from '../../src/game/SalonLoadGate';
const flush=()=>new Promise<void>(resolve=>setImmediate(resolve));
test('Asset retry is bounded, single flight and resets when a failed identity is left',async()=>{
 const gate=createSalonLoadGate<string,number>(()=>{});let calls=0;
 const fail=async()=>{calls++;throw Error('temporary');};
 for(let i=0;i<120;i++)gate.request('a',0,fail,()=>{});gate.request('b',0,fail,()=>{});await flush();
 assert.equal(calls,1);assert.equal(gate.status('a').attempts,1);
 gate.request('a',2,fail,()=>{});await flush();assert.equal(calls,1);
 gate.request('a',3,fail,()=>{});await flush();assert.equal(calls,2);
 gate.request('a',9,fail,()=>{});await flush();assert.equal(calls,3);assert.ok(gate.status('a').failed);
 gate.request('a',100,fail,()=>{});await flush();assert.equal(calls,3);
 gate.retain([]);let mounted=0;gate.request('a',101,async()=>42,n=>mounted=n);await flush();assert.equal(mounted,42);assert.equal(gate.status('a').attempts,0);
 gate.dispose();
});
test('Late model arriving after leaving a scene is released instead of mounted',async()=>{
 let released=0,mounted=0,resolve!:(n:number)=>void;const gate=createSalonLoadGate<string,number>(n=>released+=n);
 gate.request('x',0,()=>new Promise<number>(r=>resolve=r),n=>mounted+=n);await flush();gate.dispose();resolve(17);await flush();
 assert.equal(released,17);assert.equal(mounted,0);gate.request('y',100,async()=>8,n=>mounted+=n);await flush();assert.equal(mounted,0);
});
