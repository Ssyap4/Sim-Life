import {writeFileSync} from 'node:fs';
import * as THREE from 'three';
import {headSurface} from './read-head-surface-078';
import {StaticSurfaceRay} from '../src/game/StaticSurfaceRay';
import {eachRoot,rootDirection,rootDistance,rootSurfaceKey} from '../src/game/HairRootSamples';
const result=[];
for(const file of ['src/assets/characters/remake/alina.glb','src/assets/characters/alina.glb']){
 const {g,y}=headSurface(file),surface=new StaticSurfaceRay(g),dir=new THREE.Vector3(),center=new THREE.Vector3(0,y+.025,-.02);
 const distances:number[]=[];
 eachRoot((a,t)=>{const theta=rootDirection(a,t,'alina',dir),distance=rootDistance(a,theta,dir,center,r=>surface.farthest(r));
 if(distance===undefined)throw Error('Missing root '+a+' '+t);distances.push(distance);});
 result.push({key:rootSurfaceKey(g),y,distances});g.dispose();
}
writeFileSync('src/game/hair-root-distances-078.json',JSON.stringify(result)+'\n');
console.log('BAKED_ROOTS',result.map(r=>({key:r.key,count:r.distances.length})));
