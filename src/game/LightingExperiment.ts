import * as THREE from 'three';
export type LightingExperiment='baseline'|'stable'|'guarded'|'range'|'economy';
// Mobile/default uses decorative-only home lighting. Explicit full graphics and
// existing camera QA keep the original three-light reference; diagnostic links
// permit controlled A/B. Experimental shader chunks remain explicit opt-ins.
const original=THREE.ShaderChunk.lights_fragment_begin;
const originalPars=THREE.ShaderChunk.lights_pars_begin;
export function guardPointLightChunk(chunk:string):string{
 const start=chunk.indexOf('#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )');
 const end=chunk.indexOf('#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )',start);
 const call='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
 if(start<0||end<=start)throw Error('Three point light chunk changed');
 const block=chunk.slice(start,end);
 if(block.indexOf(call)<0||block.indexOf(call)!==block.lastIndexOf(call))throw Error('Three point light call changed');
 return chunk.slice(0,start)+block.replace(call,'if ( directLight.visible ) { '+call+' }')+chunk.slice(end);
}
// The ordinary attenuation is exactly zero at/after the finite cutoff.
// Keep the original direction and attenuation for every contributing light.
export function rangePointLightChunk(chunk:string):string{
 const start=chunk.indexOf('void getPointLightInfo('),end=chunk.indexOf('#endif',start);
 if(start<0||end<=start)throw Error('Three point light parameters changed');
 const block=chunk.slice(start,end);
 const anchor='light.direction = normalize( lVector );';
 const distance='float lightDistance = length( lVector );';
 if(!block.includes(anchor)||!block.includes(distance))throw Error('Three point light distance changed');
 return chunk.slice(0,start)+block.replace(anchor,'').replace(distance,distance+'\n if ( pointLight.color == vec3( 0.0 ) || ( pointLight.distance > 0.0 && lightDistance >= pointLight.distance ) ) { light.direction = vec3( 0.0, 0.0, 1.0 ); light.color = vec3( 0.0 ); light.visible = false; return; }\n '+anchor)+chunk.slice(end);
}
export function configureLightingExperiment(perfQA:boolean,search:string):LightingExperiment{
 const params=new URLSearchParams(search);
 const diagnostic=perfQA||params.get('diagnostics')==='1';
 const mode=diagnostic?params.get('lightingExperiment'):null;
 THREE.ShaderChunk.lights_fragment_begin=original;THREE.ShaderChunk.lights_pars_begin=originalPars;
 if(mode==='baseline'||mode==='stable'||mode==='economy')return mode;
 if(mode==='guarded'||mode==='range'){THREE.ShaderChunk.lights_fragment_begin=guardPointLightChunk(original);if(mode==='range')THREE.ShaderChunk.lights_pars_begin=rangePointLightChunk(originalPars);return mode;}
 return perfQA||params.get('cameraQA')==='1'||params.get('gfx')==='full'?'stable':'economy';
}
