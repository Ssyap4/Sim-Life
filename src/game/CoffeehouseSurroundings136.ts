import * as THREE from 'three';
import {DISTRICT_POND,DISTRICT_TREES,DISTRICT_BEDS,DISTRICT_PATHS,districtSite} from '../shared/district';
import {buildDistrictPond} from './DistrictPond';
import {districtTrailGeometry} from './DistrictTrail';
import {buildDistrictFacade,buildRoofBillboard} from './DistrictBuildings';
import {cube,orb} from './ArtKit';
import type {LocationResources} from './LocationArt';
import {seasonalMaterial} from './SeasonalPalette';

// The district uses compressed building footprints; use a larger surrounding
// scale here to match the separately authored interior. Preserve the relative
// direction, distance and shape of the real pond and nearby shops.
export const COFFEEHOUSE_CONTEXT_SCALE=2.25;
export function coffeehouseContextPoint(x:number,z:number){
 const site=districtSite('coffeehouse')!;
 return {x:(z-site.z)*COFFEEHOUSE_CONTEXT_SCALE,z:-(x-site.x)*COFFEEHOUSE_CONTEXT_SCALE};
}
export function buildCoffeehouseSurroundings(resources:LocationResources){
 const root=new THREE.Group();root.name='Townscape 131 · decorative context';
 root.userData.style='coffeehouse-pond';root.userData.neighbors=['buildshop','petshop','electronics'];
 const garden=new THREE.Group();garden.name='Coffeehouse district garden';root.add(garden);
 // The pond lies on the window side, not beneath the active floor.
 garden.rotation.y=Math.PI/2;garden.scale.set(COFFEEHOUSE_CONTEXT_SCALE,1,COFFEEHOUSE_CONTEXT_SCALE);
 const site=districtSite('coffeehouse')!;
 garden.position.set(-site.z*COFFEEHOUSE_CONTEXT_SCALE,-.14,site.x*COFFEEHOUSE_CONTEXT_SCALE);
 const active={minX:-5.15,maxX:5.15,minZ:-4.65,maxZ:4.65};
 const outside=(x:number,z:number,padding:number)=>{const p=coffeehouseContextPoint(x,z);return p.x+padding<active.minX||p.x-padding>active.maxX||p.z+padding<active.minZ||p.z-padding>active.maxZ;};
 const land=seasonalMaterial(new THREE.MeshStandardMaterial({color:0x91a67a,roughness:.96}),'lawn');resources.materials.push(land);
 const lawn=new THREE.Mesh(cube,land);lawn.scale.set(65,.18,60);lawn.position.set(-12,-.32,-3);root.add(lawn);
 const trailMat=new THREE.MeshStandardMaterial({color:0xe1cdb1,vertexColors:true,roughness:1});resources.materials.push(trailMat);
 const trail=new THREE.Mesh(districtTrailGeometry(),trailMat);trail.name='District pond walking loop';garden.add(trail);
 const pond=buildDistrictPond(garden,resources);
 const soil=new THREE.MeshStandardMaterial({color:0x8e795d,roughness:1}),paving=new THREE.MeshStandardMaterial({color:0xc9c1ae,roughness:.96});
 const bark=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95});
 const plants=seasonalMaterial(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}),'plants');
 const glow=new THREE.MeshStandardMaterial({color:0xffe6c6,emissive:0xffcd8d,emissiveIntensity:0});resources.materials.push(soil,paving,bark,plants,glow);
 const solids:{x:number;y:number;z:number;w:number;h:number;d:number;color:number}[]=[],crowns:typeof solids=[];
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>solids.push({x,y,z,w,h,d,color});
 const pbox=(x:number,z:number,w:number,d:number)=>{const m=new THREE.Mesh(cube,paving);m.position.set(x,-.025,z);m.scale.set(w,.06,d);garden.add(m);};
 for(const p of DISTRICT_PATHS){if(p.x<12||p.z<8||!outside(p.x,p.z,Math.max(p.w,p.d)*COFFEEHOUSE_CONTEXT_SCALE/2))continue;pbox(p.x,p.z,p.w,p.d);}
 // Actual front apron and connection to the park path, outside the room.
 const apron=new THREE.Mesh(cube,paving);apron.name='Coffeehouse entrance paving';apron.scale.set(5.5,.10,2.1);apron.position.set(0,-.10,5.55);root.add(apron);
 const link=new THREE.Mesh(cube,paving);link.scale.set(11,.10,1.55);link.position.set(-5.4,-.115,6.15);root.add(link);
 for(const [x,z,kind,size] of DISTRICT_TREES){if(x<12||z<8||!outside(x,z,2.35*size))continue;
  const h=3.0*size;box(x,h*.34,z,.15,h*.68,.15,0x806950);
  for(let i=0;i<4;i++){const a=i*2.39;crowns.push({x:x+Math.sin(a)*.23,y:h*(.64+i*.10),z:z+Math.cos(a)*.22,w:(1.02-i*.14)*size,h:.75*size,d:(.90-i*.12)*size,color:kind==='birch'?0x8ca577:0x729265});}
 }
 for(const b of DISTRICT_BEDS){if(b.x<12||b.z<8||!outside(b.x,b.z,Math.max(b.w,b.d)*COFFEEHOUSE_CONTEXT_SCALE/2))continue;
  const m=new THREE.Mesh(cube,soil);m.position.set(b.x,.02,b.z);m.scale.set(b.w,.10,b.d);garden.add(m);
  for(let i=0;i<8;i++){const dx=(i%4-1.5)*b.w*.21,dz=(Math.floor(i/4)-.5)*b.d*.46;crowns.push({x:b.x+dx,y:.20,z:b.z+dz,w:.16,h:.22,d:.15,color:[0x93aa79,0xd3a8b1,0xe4cfa0][i%3]});}
 }
 for(const [x,z] of [[17.6,23.1],[24.7,23.9],[19.1,27.2]])if(outside(x,z,1.25)){
  box(x,.42,z,1.3,.12,.43,0xa58361);box(x,.73,z-.19,1.3,.35,.08,0xa58361);
  for(const dx of [-.47,.47])box(x+dx,.20,z,.07,.40,.34,0x635c50);
 }
 for(const [parts,geo,mat] of [[solids,cube,bark],[crowns,orb,plants]] as const){if(!parts.length)continue;const mesh=new THREE.InstancedMesh(geo,mat,parts.length),dummy=new THREE.Object3D();parts.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new THREE.Color(p.color));});mesh.computeBoundingSphere();garden.add(mesh);}
 for(const key of ['buildshop','petshop','electronics'] as const){const s=districtSite(key)!;if(!outside(s.x,s.z,Math.max(s.w,s.d)*COFFEEHOUSE_CONTEXT_SCALE/2))continue;
  const facade=buildDistrictFacade(s,resources,glow),billboard=buildRoofBillboard(s,resources);facade.add(billboard);garden.add(facade);
 }
 const pondAt=coffeehouseContextPoint(DISTRICT_POND.x,DISTRICT_POND.z);
 root.userData.pond={...pondAt,radiusX:DISTRICT_POND.radiusZ*COFFEEHOUSE_CONTEXT_SCALE,radiusZ:DISTRICT_POND.radiusX*COFFEEHOUSE_CONTEXT_SCALE};
 // Decorative parking on the opposite side, away from the pond and entrance.
 const lot=new THREE.Mesh(cube,paving);lot.name='Coffeehouse parking';lot.position.set(11,-.115,8.2);lot.scale.set(6.6,.08,5.4);root.add(lot);
 const stripe=new THREE.MeshStandardMaterial({color:0xf5ebd7,roughness:.8});resources.materials.push(stripe);
 for(const x of [7.95,11,14.05]){const m=new THREE.Mesh(cube,stripe);m.position.set(x,-.064,8.2);m.scale.set(.045,.012,4.7);root.add(m);}
 root.userData.privateBays={family:{x:9.5,z:8.2},mini:{x:12.5,z:8.2}};
 root.userData.streetWalk={x:-7.4,z:6.15,length:6,axis:'x'};
 // No surrounding object is a gameplay target or obstacle.
 root.traverse(o=>{if(o instanceof THREE.Mesh){o.raycast=()=>{};o.castShadow=false;o.receiveShadow=false;}});
 return {root,setNight:(night:boolean)=>{glow.emissiveIntensity=night?.38:0;pond.setNight(night);},animate:pond.animate};
}
