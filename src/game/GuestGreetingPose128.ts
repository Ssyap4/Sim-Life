import * as THREE from 'three';
import type {Actor} from './Actor';
import type {NeighborRig} from './NeighborModel';
import {guestGreetingFrame,type GuestGreetingPlan} from '../shared/guestGreeting128';

// The same shared timeline drives both rigs. Hands use their real shoulder,
// elbow and wrist lengths, including the individual GLB proportions.
function guestPalm(rig:NeighborRig,hand:0|1,contact:THREE.Vector3,amount:number){
 const arm=hand===0?rig.leftArm:rig.rightArm,elbow=hand===0?rig.leftElbow:rig.rightElbow;
 const wrist=hand===0?elbow.children.find(c=>c.name==='WristL')!:rig.rightWrist;
 rig.root.updateWorldMatrix(true,true);
 const forward=contact.clone().sub(arm.getWorldPosition(new THREE.Vector3())).normalize();
 const goal=contact.clone().addScaledVector(forward,-.055);
 const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
 if(extent<.001)return wrist.localToWorld(new THREE.Vector3(0,-.055,0));
 const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
 const dir=local.normalize(),pole=new THREE.Vector3(hand===0?-.72:.72,-1,-.16);
 pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(1,0,0).addScaledVector(dir,-dir.x);pole.normalize();
 const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
 const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
 const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
 const x=y.clone().cross(z).normalize();
 arm.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)),amount);
 elbow.rotation.x=THREE.MathUtils.lerp(elbow.rotation.x,-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),amount);
 elbow.rotation.y=elbow.rotation.z=0;
 arm.updateWorldMatrix(true,true);
 const q=elbow.getWorldQuaternion(new THREE.Quaternion()).invert();
 wrist.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),forward.applyQuaternion(q)),amount);
 wrist.updateWorldMatrix(true,true);
 return wrist.localToWorld(new THREE.Vector3(0,-.055,0));
}
export function poseGuestGreeting(actor:Actor,rig:NeighborRig,plan:GuestGreetingPlan,elapsed:number){
 const frame=guestGreetingFrame(plan,elapsed),weight=frame.weight;
 if(weight<=0)return null;
 actor.root.updateWorldMatrix(true,true);rig.root.updateWorldMatrix(true,true);
 const direction=new THREE.Vector3(plan.guest.x-plan.host.x,0,plan.guest.z-plan.host.z).normalize();
 let hostTarget:THREE.Vector3,guestTarget:THREE.Vector3,leftHostGap=0,leftGuestGap=0;
 if(plan.kind==='handshake'){
  const middle=new THREE.Vector3(frame.grip.x,frame.grip.y,frame.grip.z);
  // Distinct palm centres prevent the two hands occupying the same point.
  const side=new THREE.Vector3(direction.z,0,-direction.x);
  hostTarget=middle.clone().addScaledVector(side,.014);
  guestTarget=middle.clone().addScaledVector(side,-.014);
 }else{
  // Brief two-arm embrace: contact the outside/back of the shoulders,
  // not the front of the chest. Stagger the two hands vertically.
  actor.poseFriendGreetingLean(weight);
  const waist=new THREE.Vector3(0,rig.leftLeg.position.y-.061,0);
  rig.torso.rotation.set(.055*weight,0,0);rig.torso.position.copy(waist).sub(waist.clone().applyQuaternion(rig.torso.quaternion));
  rig.head.rotation.set(-.035*weight,.14*weight,0);rig.root.updateWorldMatrix(true,true);
  const side=new THREE.Vector3(direction.z,0,-direction.x);
  hostTarget=rig.leftArm.getWorldPosition(new THREE.Vector3()).addScaledVector(direction,.075).addScaledVector(side,.045);
  hostTarget.y-=.08;
  guestTarget=actor.snowShoulder(0,new THREE.Vector3()).addScaledVector(direction,-.075).addScaledVector(side,-.045);
  guestTarget.y-=.08;
  const hostLeft=rig.rightArm.getWorldPosition(new THREE.Vector3()).addScaledVector(direction,.065).addScaledVector(side,-.045);hostLeft.y-=.19;
  const guestLeft=actor.snowShoulder(1,new THREE.Vector3()).addScaledVector(direction,-.065).addScaledVector(side,.045);guestLeft.y-=.19;
  leftHostGap=actor.poseFriendGreetingPalm(hostLeft,weight,0).distanceTo(hostLeft);leftGuestGap=guestPalm(rig,0,guestLeft,weight).distanceTo(guestLeft);
 }
 const hostPalm=actor.poseFriendGreetingPalm(hostTarget,weight);
 const otherPalm=guestPalm(rig,1,guestTarget,weight);
 return {weight,hostPalm,guestPalm:otherPalm,hostTarget,guestTarget,hostGap:hostPalm.distanceTo(hostTarget),guestGap:otherPalm.distanceTo(guestTarget),leftHostGap,leftGuestGap};
}
