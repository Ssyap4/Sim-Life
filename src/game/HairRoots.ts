import * as THREE from 'three';
import {StaticSurfaceRay} from './StaticSurfaceRay';
import {eachRoot,rootDirection,rootDistance,rootSurfaceKey,ROOT_SIDES,ROOT_RINGS} from './HairRootSamples';
import bakedRoots from './hair-root-distances-078.json';
import {diagnostics} from '../core/diagnostics';

const alinaRoots=new WeakMap<THREE.BufferGeometry,THREE.BufferGeometry>();
function attachRoots(g:THREE.BufferGeometry,hair:THREE.SkinnedMesh,head:THREE.Bone){
  const roots=new THREE.Mesh(g,hair.material);roots.name='Fitted hair roots';roots.receiveShadow=true;roots.castShadow=false;head.add(roots);return roots;
}

// The remake GLB exports its original 24 x 70 front scalp before the eight
// individual locks and the rear curtain. Only that authored surface has an
// inverted root gradient (blond tips on the crown). Preserve all long locks.
export function recolorAlinaScalp(hair:THREE.SkinnedMesh){
  const g=hair.geometry,uv=g.getAttribute('uv'),p=g.getAttribute('position');
  if(!hair.morphTargetDictionary?.hasOwnProperty('DailyStyle')||p.count!==11802||uv.count!==11802)return;
  const count=1680;
  // Guard the exact exported component layout before touching its UVs.
  if(Math.abs(uv.getY(0)-.84)>.002||Math.abs(uv.getY(count-1)-.11)>.002)return;
  for(let i=0;i<count;i++){const t=THREE.MathUtils.clamp((.84-uv.getY(i))/.73,0,1);uv.setY(i,.84+.04*t);}
  uv.needsUpdate=true;
}

// A thin root layer fitted to the actual authored head surface. Long locks
// and their morphs remain untouched. Attach to Head so no animated strand can
// pull the underlying scalp away during care or movement.
export function fitHairRoots(face:THREE.SkinnedMesh,hair:THREE.SkinnedMesh,head:THREE.Bone,kind:'alina'|'qa'){
  const cached=kind==='alina'?alinaRoots.get(face.geometry):undefined;
  if(cached)return attachRoots(cached,hair,head);
  const started=diagnostics.start();
  const key=kind==='alina'?rootSurfaceKey(face.geometry):undefined;
  const baked=key?bakedRoots.find(b=>b.key===key&&Math.abs(b.y-head.position.y)<1e-10):undefined;
  let surface:StaticSurfaceRay|undefined,rootIndex=0;
  const center=new THREE.Vector3(0,head.position.y+.025,-.02);
  const position:number[]=[],uv:number[]=[],indices:number[]=[],colors:number[]=[];
  const sides=ROOT_SIDES,rings=ROOT_RINGS,dir=new THREE.Vector3(),p=new THREE.Vector3();
  const pigment=hair.geometry.getAttribute('color'),tint=new THREE.Color(0,0,0);
  if(pigment){for(let i=0;i<Math.min(pigment.count,704);i++){tint.r+=pigment.getX(i);tint.g+=pigment.getY(i);tint.b+=pigment.getZ(i);}const n=Math.min(pigment.count,704);tint.setRGB(tint.r/n,tint.g/n,tint.b/n);}
  face.updateWorldMatrix(true,false);head.updateWorldMatrix(true,false);
  function point(a:number,t:number){
    const theta=rootDirection(a,t,kind,dir);
    const distance=baked?baked.distances[rootIndex++]:rootDistance(a,theta,dir,center,ray=>(surface??=new StaticSurfaceRay(face.geometry)).farthest(ray));
    if(distance===undefined)throw new Error('Missing authored head surface at hair root '+kind+' '+a.toFixed(3)+' '+theta.toFixed(3));
    // Keep the secondary skin-hugging surface under the original curtain.
    const clearance=kind==='alina'?.0026+.0012*(1-t):.0045+.003*(1-t);
    p.copy(center).addScaledVector(dir,distance+clearance);
    head.worldToLocal(face.localToWorld(p));position.push(p.x,p.y,p.z);
    // Exported GLB flips the authored atlas V: .8-.9 is the dark root
    // pigment, while .18-.34 is the light tip (visible as a blond patch).
    const sweep=a+.22*Math.sin(t*Math.PI)*Math.sin(a);
    const v=kind==='alina'? .84-.055*Math.max(0,-Math.cos(a))*t+.04*(1-t):.78+.12*t;
    uv.push((sweep+Math.PI)/(2*Math.PI),v);
    if(pigment){const shade=.96+.045*Math.cos(a*14+t*9+.7*Math.sin(a*3));colors.push(tint.r*shade,tint.g*shade,tint.b*shade);}
  }
  eachRoot(point);
  for(let i=0;i<sides;i++)indices.push(0,1+i,1+(i+1)%sides);
  for(let r=0;r<rings-1;r++)for(let i=0;i<sides;i++){
    const a=1+r*sides+i,b=1+r*sides+(i+1)%sides,c=a+sides,d=b+sides;
    indices.push(a,c,b,b,c,d);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if(pigment)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
  if(kind==='alina')alinaRoots.set(face.geometry,g);
  if(started!==null)diagnostics.event('hairFit',performance.now()-started,baked?1:0);
  return attachRoots(g,hair,head);
}
