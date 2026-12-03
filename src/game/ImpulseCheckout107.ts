import * as THREE from 'three';
import type {Station} from '../shared/locations';
export const IMPULSE_RECEIPT_SECONDS=3.2;
export const impulseReceiptPhase=(t:number)=>t<1.12?'card':t<2.10?'receipt':'box';
export function impulseReceiptTarget(station:Station,body:{x:number;z:number},t:number,out:THREE.Vector3){
 const {x,z}=station.center;
 const phase=impulseReceiptPhase(t);
 const pocket=new THREE.Vector3(body.x-.14,.96,body.z-.08);
 const target=phase==='card'?new THREE.Vector3(x+.52,1.12,z+.22):phase==='receipt'?new THREE.Vector3(x+.05,1.08,z+.23):new THREE.Vector3(x-.24,1.23,z+.27);
 const start=phase==='card'?0:phase==='receipt'?1.12:2.10,end=phase==='card'?1.12:phase==='receipt'?2.10:3.2;
 const progress=THREE.MathUtils.clamp((t-start)/(end-start),0,1);
 return out.copy(pocket).lerp(target,Math.sin(Math.PI*progress));
}
