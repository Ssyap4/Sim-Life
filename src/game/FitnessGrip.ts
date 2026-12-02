import * as THREE from 'three';
import type {Station} from '../shared/locations';
/** World-space grip points are derived from the exact authored equipment geometry. */
export function fitnessGripFrame(facility:string,t:number,active=true){
 const phase=active?t:0;
 if(facility==='bike'||facility==='elliptical'||facility==='stepper')return {x:.29,y:1.12,z:-.22};
 if(facility==='crossover'){const q=active?(.5+.5*Math.sin(phase*2.6)):0;return {x:.44-.25*q,y:1.12-.10*q,z:.36+.19*q};}
 if(facility==='latpull'){const q=active?(.5+.5*Math.sin(phase*2.6)):0;return {x:.34,y:1.55-.29*q,z:-.07};}
 if(facility==='chestpress'||facility==='seatedrow'){const q=active?(.5+.5*Math.sin(phase*(facility==='chestpress'?2.8:3))):0;return {x:.29,y:1.03,z:.05-.27*q};}
 return undefined;
}
export function fitnessGripPoints(station:Station,t:number){
 const f=station.action.kind==='fitness'?fitnessGripFrame(station.action.facility,t):undefined;
 if(!f)return undefined;
 return [new THREE.Vector3(station.center.x+f.x,f.y,station.center.z+f.z),new THREE.Vector3(station.center.x-f.x,f.y,station.center.z+f.z)] as const;
}
export function animateFitnessGrip(group:THREE.Group,facility:string,t:number,active:boolean){
 const cross=group.userData.fitnessCross as {handle:THREE.Group;cable:THREE.Mesh;top:THREE.Vector3;side:number}[]|undefined;
 if(facility==='crossover'&&cross){const f=fitnessGripFrame(facility,t,active)!;for(const {handle,cable,top,side} of cross){handle.position.set(side*f.x,f.y,f.z);cable.position.copy(top).add(handle.position).multiplyScalar(.5);const delta=top.clone().sub(handle.position);cable.scale.y=delta.length();cable.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,delta.normalize());}return;}
 const g=group.userData.fitnessGrip as THREE.Group|undefined;if(!g)return;const f=fitnessGripFrame(facility,t,active);
 if(f){g.position.set(0,f.y,f.z);const cable=group.userData.fitnessCable as THREE.Mesh|undefined,top=group.userData.fitnessCableTop as THREE.Vector3|undefined;if(cable&&top){cable.position.copy(top).add(g.position).multiplyScalar(.5);const delta=top.clone().sub(g.position);cable.scale.y=delta.length();cable.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,delta.normalize());}}
}
