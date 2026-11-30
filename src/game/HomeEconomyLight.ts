import * as THREE from 'three';
const center=new THREE.Vector3(1.2,2.65,-2);
const bedroomColor=new THREE.Color(0xffc48c),roomColor=new THREE.Color(0xffd5a5);
const warmSky=new THREE.Color(0xffddbd),warmGround=new THREE.Color(0x9b8270);
/** One stable point-light slot. All decorative light masks, fixture emissive
 * surfaces and purchased-lamp states remain independent of this GPU budget. */
export function economyHomeFill(ambient:THREE.HemisphereLight,level:number){
 const amount=THREE.MathUtils.clamp(level,0,1);
 ambient.intensity+=.19*amount;
 ambient.color.lerp(warmSky,.24*amount);
 ambient.groundColor.lerp(warmGround,.26*amount);
}
export function economyHomePoint(room:THREE.PointLight,bedroom:THREE.PointLight|undefined,owned:THREE.PointLight,level:number,target:THREE.Vector3){
 const amount=level>.04?THREE.MathUtils.clamp(level,0,1):0;
 room.visible=true;room.position.copy(center);room.color.copy(roomColor);room.distance=14;room.intensity=amount*9.5;
 if(bedroom){
  const distance=Math.hypot(target.x-bedroom.position.x,target.z-bedroom.position.z);
  const weight=bedroom.intensity>0?1-THREE.MathUtils.smoothstep(distance,2.2,6.8):0;
  room.position.lerp(bedroom.position,weight);room.color.lerp(bedroomColor,weight);
  room.distance=THREE.MathUtils.lerp(14,11,weight);room.intensity=THREE.MathUtils.lerp(room.intensity,bedroom.intensity*.9,weight);
  bedroom.visible=false;
 }
 // Nearest active owned lamp or renovation preview retains actual local light.
 if(owned.intensity>0){
  room.position.copy(owned.position);room.color.copy(owned.color);room.distance=owned.distance;room.intensity=owned.intensity;
 }
 owned.visible=false;
}
