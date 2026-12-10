import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {POOL_PALM,cueBridgePose,cueHandRotation,alignHeldCue} from '../../src/game/PoolGrip132';
test('cue is aligned from actual palm through bridge toward ball, including rotated wrists',()=>{
 for(const yaw of [0,.5,Math.PI,-Math.PI/2]){
  const root=new THREE.Group(),wrist=new THREE.Group(),cue=new THREE.Group();
  root.position.set(3,0,-4);root.rotation.y=yaw;root.add(wrist);wrist.position.set(.13,1.04,.02);wrist.rotation.x=.15;wrist.add(cue);
  root.updateMatrixWorld(true);const palm=wrist.localToWorld(POOL_PALM.clone()),ball=palm.clone().add(new THREE.Vector3(.26,-.04,.91).applyAxisAngle(new THREE.Vector3(0,1,0),yaw));
  const pose=cueBridgePose(palm,ball,.03);alignHeldCue(cue,wrist,palm,pose.axis,pose.tip);
  const tip=cue.localToWorld(new THREE.Vector3(0,0,.8225)),back=cue.localToWorld(new THREE.Vector3(0,0,-.22));
  assert.ok(tip.distanceTo(pose.tip)<1e-8);
  assert.ok(new THREE.Line3(back,tip).closestPointToPoint(palm,true,new THREE.Vector3()).distanceTo(palm)<1e-8);
  assert.ok(new THREE.Line3(back,tip).closestPointToPoint(pose.bridgePalm,true,new THREE.Vector3()).distanceTo(pose.bridgePalm)<.029);
  assert.ok(pose.fingerAxis.y<0);assert.ok(Math.abs(tip.distanceTo(ball)-.081)<1e-8);
 }
});
test('close or far cue target keeps the shaft in the rear palm',()=>{
 const wrist=new THREE.Group(),cue=new THREE.Group();wrist.add(cue);wrist.updateMatrixWorld(true);const palm=wrist.localToWorld(POOL_PALM.clone());
 for(const z of [.06,.22,.5,1.2,2.1]){const ball=palm.clone().add(new THREE.Vector3(0,0,z)),pose=cueBridgePose(palm,ball,0);alignHeldCue(cue,wrist,palm,pose.axis,pose.tip);
 const line=new THREE.Line3(cue.localToWorld(new THREE.Vector3(0,0,-.22)),cue.localToWorld(new THREE.Vector3(0,0,.8225)));
 assert.ok(line.closestPointToPoint(palm,true,new THREE.Vector3()).distanceTo(palm)<1e-8);}
});

test('bridge palm normal points downward for all shot headings',()=>{for(const yaw of [0,.5,Math.PI,-Math.PI/2]){const fingers=new THREE.Vector3(Math.sin(yaw),-.06,Math.cos(yaw)).normalize(),q=cueHandRotation(fingers,new THREE.Vector3(0,-1,0));assert.ok(new THREE.Vector3(0,-1,0).applyQuaternion(q).distanceTo(fingers)<1e-8);assert.ok(new THREE.Vector3(0,0,1).applyQuaternion(q).y<-.99);}});
