import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptSeaControl,seaControlEffect,seaControlGate} from '../../src/shared/seaControls';
import {seaMotion,seaSurface,seaCraftPoint} from '../../src/shared/seaMotion';
test('server accepts only one valid maneuver per window and only the tandem driver',()=>{
 const first=acceptSeaControl('seaSkiDouble','vlad','vlad',.24,'left',[])!;
 assert.ok(first);assert.equal(first.gate,0);
 assert.equal(acceptSeaControl('seaSkiDouble','vlad','vlad',.26,'boost',[first]),undefined);
 assert.equal(acceptSeaControl('seaSkiDouble','alina','vlad',.24,'right',[]),undefined);
 assert.equal(acceptSeaControl('seaSki','vlad','vlad',.1,'left',[]),undefined);
 assert.equal(acceptSeaControl('seaSki','vlad','vlad',.24,{},[]),undefined);
 assert.equal(acceptSeaControl('seaSurf','vlad','vlad',.55,'boost',[]),undefined);
 assert.equal(acceptSeaControl('seaYacht','vlad','vlad',.24,'left',[]),undefined);
 assert.equal(seaControlGate('seaSurf',.60),1);
});
test('bounded maneuvers change actual motion without breaking shared seats or dock return',()=>{
 const left=acceptSeaControl('seaSkiDouble','vlad','vlad',.24,'left',[])!;
 const boost=acceptSeaControl('seaSkiDouble','vlad','vlad',.42,'boost',[left])!;
 const controls=[left,boost];
 for(let i=0;i<=1000;i++){
  const p=i/1000,v=seaMotion('seaSkiDouble','vlad',p,10,75,true,'vlad',controls)!,a=seaMotion('seaSkiDouble','alina',p,10,50,true,'vlad',controls)!;
  assert.deepEqual(v.prop,a.prop);
  assert.equal(v.prop!.y,seaSurface(v.prop!.x,v.prop!.z,10));
  if(v.pose==='driver'&&p>=.13&&p<=.86){const seat=seaCraftPoint(v.prop!,0,.50,.05);assert.ok(Math.hypot(v.x-seat.x,v.y-seat.y,v.z-seat.z)<1e-8);}
  if(p>.8)assert.deepEqual(v,seaMotion('seaSkiDouble','vlad',p,10,75,true,'vlad'));
 }
 const p=.295,actual=seaMotion('seaSkiDouble','vlad',p,10,75,true,'vlad',controls)!,auto=seaMotion('seaSkiDouble','vlad',p,10,75,true,'vlad')!;
 assert.ok(Math.abs(actual.x-auto.x)>.4);assert.ok(Math.abs(actual.bank-auto.bank)>.10);
 const faster=seaMotion('seaSkiDouble','vlad',.475,10,75,true,'vlad',controls)!;
 assert.notDeepEqual(faster.prop,seaMotion('seaSkiDouble','vlad',.475,10,75,true,'vlad')!.prop);
 assert.deepEqual(seaControlEffect('seaSki',1,controls),{steer:0,boost:0});
 const balance=acceptSeaControl('seaSurf','vlad','vlad',.55,'right',[])!;
 const board=seaMotion('seaSurf','vlad',.5775,10,80,false,'vlad',[balance])!;
 assert.ok(board.x>seaMotion('seaSurf','vlad',.5775,10,80)!.x+.45);
 assert.equal(board.prop!.y,seaSurface(board.prop!.x,board.prop!.z,10)+.025);
});
