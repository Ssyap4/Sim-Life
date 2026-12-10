import * as THREE from 'three';
/** The cue is held against the palm (-Y along fingers, +Z palm surface).
 * Rear hand supports the shaft; front hand provides a bridge along it. */
export const POOL_PALM=new THREE.Vector3(0,-.055,.024);
export function cueHandRotation(fingers:THREE.Vector3,palmFace:THREE.Vector3){const y=fingers.clone().normalize().negate(),z=palmFace.clone().addScaledVector(y,-palmFace.dot(y)).normalize(),x=y.clone().cross(z).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));}
export function cueBridgePose(palm:THREE.Vector3,ball:THREE.Vector3,stroke:number,bridgeBack?:number){
 const axis=ball.clone().sub(palm),distance=axis.length();if(distance<.001)axis.set(0,0,1);else axis.divideScalar(distance);
 const advance=bridgeBack===undefined?Math.max(.08,Math.min(.43,distance-.12)):Math.max(.08,Math.min(distance-.06,distance-bridgeBack));
 const bridge=palm.clone().addScaledVector(axis,advance);
 const fingerAxis=new THREE.Vector3(axis.x,-.06,axis.z).normalize();
 // Fingers lead toward the cue ball, with the bridge palm below the shaft.
 const bridgePalm=bridge.clone().add(new THREE.Vector3(0,-.028,0));
 const tip=ball.clone().addScaledVector(axis,-(.051+Math.max(0,stroke)));
 return {axis,bridgePalm,fingerAxis,tip,distance};
}
export function alignHeldCue(prop:THREE.Object3D,wrist:THREE.Object3D,palm:THREE.Vector3,axis:THREE.Vector3,tip:THREE.Vector3){
 // The model's original tip is at .8225 in local Z. Translate along the
 // shaft, as a player sliding their grip would, instead of scaling the cue.
 const inv=wrist.getWorldQuaternion(new THREE.Quaternion()).invert();
 prop.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),axis.clone().applyQuaternion(inv));
 prop.scale.z=1.35;prop.position.copy(wrist.worldToLocal(tip.clone().addScaledVector(axis,-.8225*prop.scale.z)));
 // Prevent the shaft from sliding entirely out of the hand on close shots.
 const slide=prop.position.clone().sub(wrist.worldToLocal(palm.clone())).dot(axis.clone().applyQuaternion(inv));
 if(slide< -1.05||slide>.26)prop.position.copy(wrist.worldToLocal(palm.clone())).addScaledVector(axis.clone().applyQuaternion(inv),THREE.MathUtils.clamp(slide,-1.05,.26));
 prop.updateWorldMatrix(true,true);
}

export function heldCueMetrics(prop:THREE.Object3D,right:THREE.Object3D,left:THREE.Object3D,ball:THREE.Vector3){const tip=prop.localToWorld(new THREE.Vector3(0,0,.8225)),back=prop.localToWorld(new THREE.Vector3(0,0,-.22)),shaft=new THREE.Line3(back,tip),palm=right.localToWorld(POOL_PALM.clone()),bridge=left.localToWorld(POOL_PALM.clone()),palmDown=new THREE.Vector3(0,0,1).applyQuaternion(left.getWorldQuaternion(new THREE.Quaternion())).y;return {palmDown,grip:shaft.closestPointToPoint(palm,true,new THREE.Vector3()).distanceTo(palm),bridge:shaft.closestPointToPoint(bridge,true,new THREE.Vector3()).distanceTo(bridge),tip:tip.distanceTo(ball),bridgeHeight:bridge.y,bridgePosition:bridge.toArray()};}
