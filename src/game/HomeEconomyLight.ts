import * as THREE from 'three';
const center=new THREE.Vector3(1.2,2.65,-2);
const roomColor=new THREE.Color(0xffd5a5);
/** Stable ranking for the single owned-light slot; never use camera position. */
export function economyLampDistance(x:number,z:number){return Math.hypot(x-center.x,z-center.z);}
const warmSky=new THREE.Color(0xffddbd),warmGround=new THREE.Color(0x9b8270);
/** Decorative-only home lighting. No per-fragment point lights at any phase. */
export function economyHomeFill(ambient:THREE.HemisphereLight,level:number){
 const amount=THREE.MathUtils.clamp(level,0,1);
 ambient.intensity+=.42*amount;
 ambient.color.lerp(warmSky,.24*amount);
 ambient.groundColor.lerp(warmGround,.26*amount);
}
export function economyHomePoint(room:THREE.PointLight,bedroom:THREE.PointLight|undefined,owned:THREE.PointLight,_level:number){
 room.visible=false;room.intensity=0;room.position.copy(center);room.color.copy(roomColor);room.distance=14;
 if(bedroom)bedroom.visible=false;
 owned.visible=false;
}
