import * as THREE from 'three';
export type LightingExperiment='baseline'|'stable'|'guarded';
// QA only: compare stable point-light counts with/without skipping exactly
// zero contributions. No change to release shaders until measured on phones.
const original=THREE.ShaderChunk.lights_fragment_begin;
export function guardPointLightChunk(chunk:string):string{
 const start=chunk.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )');
 const end=chunk.indexOf('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )',start);
 const call='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
 if(start<0||end<=start)throw Error('Three point light chunk changed');
 const block=chunk.slice(start,end);
 if(block.indexOf(call)<0||block.indexOf(call)!==block.lastIndexOf(call))throw Error('Three point light call changed');
 return chunk.slice(0,start)+block.replace(call,'if ( directLight.visible ) { '+call+' }')+chunk.slice(end);
}
export function configureLightingExperiment(perfQA:boolean,search:string):LightingExperiment{
 if(!perfQA)return 'baseline';
 const mode=new URLSearchParams(search).get('lightingExperiment');
 if(mode==='stable')return mode;
 if(mode==='guarded'){THREE.ShaderChunk.lights_fragment_begin=guardPointLightChunk(original);return mode;}
 return 'baseline';
}
