import {Quaternion} from 'three';

/** Blender hands extend along local -Y, with the curved fingers toward +Z.
 * Aim the fingers forward and slightly down, and the palm toward the desk.
 * Fix the roll explicitly: pointing the finger axis alone leaves it ambiguous.
 */
export function deskHandRotation(yaw:number,pitch:number,out:Quaternion):Quaternion{
  const a=Math.PI/4-pitch/2;
  const y=Math.cos(a),z=-Math.sin(a),s=Math.sin(yaw/2),c=Math.cos(yaw/2);
  return out.set(s*z,c*y,c*z,-s*y);
}
