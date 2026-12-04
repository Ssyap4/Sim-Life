import test from 'node:test';
import assert from 'node:assert/strict';
import {SEA_CLIFF,seaCliffRocks,seaCliffStairs,seaMotion,seaFloor} from '../../src/shared/seaMotion';
test('cliff staircase and launch have an open corridor, and swim returns outside rock footprint',()=>{
 const c=SEA_CLIFF,steps=seaCliffStairs();
 assert.equal(steps[0].y,0);assert.equal(steps.at(-1)!.y,c.top);
 for(let i=1;i<steps.length;i++){assert.ok(steps[i-1].z-steps[i].z<.43);assert.ok(steps[i].y-steps[i-1].y<.20);}
 for(const r of seaCliffRocks()){
  const radius=Math.hypot(r.sx,r.sz);
  assert.ok(Math.abs(r.x-c.x)-radius>.50);
  assert.ok(r.z-radius>c.edge+.45);
  assert.ok(r.x+radius<c.returnX-.5);
 }
 for(const action of ['seaJumpTuck','seaJumpDive','seaJumpFlip','seaJumpRun'] as const)for(const role of ['vlad','alina'] as const){
  for(let i=0;i<=1000;i++){
   const f=seaMotion(action,role,i/1000,10,75)!;
   if(f.pose==='jump')assert.ok(f.z<=c.edge+1e-8);
   if(f.pose==='jumpRecover')assert.ok(f.z<c.edge-3&&seaFloor(f.x,f.z)<f.y-.5);
   if(f.pose==='breast'&&f.z>c.edge)assert.ok(f.x>=c.returnX-.001);
  }
 }
});
