import assert from 'node:assert/strict';
import test from 'node:test';
import {Quaternion,Vector3} from 'three';
import {deskHandRotation} from '../../src/game/DeskHandPose';

test('desk hand rotation points the curved palm down and fingers towards the keys at every yaw',()=>{
  const up=new Vector3(0,1,0);
  const target=new Quaternion();
  for(const yaw of [0,.5,Math.PI/2,Math.PI,-Math.PI/3])for(const pitch of [0,.15,.3]){
    assert.equal(deskHandRotation(yaw,pitch,target),target);
    assert.ok(Math.abs(target.length()-1)<1e-10);
    const fingers=new Vector3(0,-1,0).applyQuaternion(target);
    const palm=new Vector3(0,0,1).applyQuaternion(target);
    const direction=new Vector3(0,-Math.sin(pitch),Math.cos(pitch)).applyAxisAngle(up,yaw);
    assert.ok(fingers.distanceTo(direction)<1e-10);
    assert.ok(Math.abs(palm.y+Math.cos(pitch))<1e-10);
    assert.ok(Math.abs(palm.dot(fingers))<1e-10);
  }
});
