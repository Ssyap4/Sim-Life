import * as THREE from 'three';
const center=new THREE.Vector3(1.2,2.65,-2);
const roomColor=new THREE.Color(0xffd5a5);
/** Stable ranking for the single owned-light slot; never use camera position. */
export function economyLampDistance(x:number,z:number){return Math.hypot(x-center.x,z-center.z);}
const warmSky=new THREE.Color(0xffddbd),warmGround=new THREE.Color(0x9b8270);
/** One stable point-light slot. All decorative light masks, fixture emissive
 * surfaces and purchased-lamp states remain independent of this GPU budget. */
export function economyHomeFill(ambient:THREE.HemisphereLight,level:number){
 const amount=THREE.MathUtils.clamp(level,0,1);
 ambient.intensity+=.19*amount;
 ambient.color.lerp(warmSky,.24*amount);
 ambient.groundColor.lerp(warmGround,.26*amount);
}
export function economyHomePoint(room:THREE.PointLight,bedroom:THREE.PointLight|undefined,owned:THREE.PointLight,level:number){
 const amount=level>.04?THREE.MathUtils.clamp(level,0,1):0;
 room.visible=true;room.position.copy(center);room.color.copy(roomColor);room.distance=14;room.intensity=amount*9.5;
 if(bedroom)bedroom.visible=false;
 // A deterministic, world-anchored owned lamp (or explicit renovation
 // preview) may use the slot. Camera movement must never move any light.
 if(owned.intensity>0){
  room.position.copy(owned.position);room.color.copy(owned.color);room.distance=owned.distance;room.intensity=owned.intensity;
 }
 owned.visible=false;
}
