import * as THREE from 'three';
import {buildFamilyCar} from './FamilyCarArt';
import {buildMiniCooper} from './MiniCooperArt';
import {privateCarPlace,type PrivateCar} from '../shared/parking132';
import type {GameState} from '../shared/protocol';
import type {PlaceId,Point} from '../shared/locations';
export type PrivateBays=Record<PrivateCar,Point>;
/** A single reusable visual per private vehicle; not a station or navigation obstacle. */
export class PrivateParking132 {
 readonly root=new THREE.Group();
 private readonly models:Partial<Record<PrivateCar,THREE.Group>>={};
 constructor(){this.root.name='Private parking 132';}
 update(scene:THREE.Scene,place:PlaceId,state:GameState,bays:PrivateBays|undefined,now=Date.now()){
  if(!bays){this.root.removeFromParent();return;}
  if(this.root.parent!==scene)scene.add(this.root);
  for(const car of ['family','mini'] as const){
   const visible=privateCarPlace(state,car,now)===place;
   let model=this.models[car];
   if(visible&&!model){model=car==='family'?buildFamilyCar():buildMiniCooper();model.name='private-parked-'+car;model.traverse(o=>{o.castShadow=false;o.receiveShadow=false;o.raycast=()=>{};});this.root.add(model);this.models[car]=model;}
   if(model){model.visible=visible;model.position.set(bays[car].x,-.12,bays[car].z);model.rotation.y=Math.PI;}
  }
 }
}
