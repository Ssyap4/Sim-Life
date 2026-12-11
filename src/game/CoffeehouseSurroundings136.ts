import * as THREE from 'three';
import {DISTRICT_POND,DISTRICT_TREES,DISTRICT_BEDS,DISTRICT_PATHS,districtSite} from '../shared/district';
import {buildDistrictPond} from './DistrictPond';
import {districtTrailGeometry} from './DistrictTrail';
import {buildDistrictFacade,buildRoofBillboard} from './DistrictBuildings';
import {cube} from './ArtKit';
import {PlantBatch,growTree,growFlowers,growShrub,landscapeRandom,addTufts,grassMaterial,type GrassTuft} from './LandscapePlants';
import {besideTrail} from './DistrictTrail';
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
 const plants=new PlantBatch();
 const glow=new THREE.MeshStandardMaterial({color:0xffe6c6,emissive:0xffcd8d,emissiveIntensity:0});resources.materials.push(soil,paving,bark,glow);
 const solids:{x:number;y:number;z:number;w:number;h:number;d:number;color:number}[]=[];
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>solids.push({x,y,z,w,h,d,color});
 const pathRect=(x:number,z:number,w:number,d:number)=>{if(w<=.03||d<=.03)return;const m=new THREE.Mesh(cube,paving);m.position.set(x,-.16,z);m.scale.set(w,.06,d);root.add(m);};
 // Clip the projected paving against the room, preserving the real walking connections.
 for(const p of DISTRICT_PATHS){if(p.x<12||p.z<8)continue;const q=coffeehouseContextPoint(p.x,p.z),w=p.d*COFFEEHOUSE_CONTEXT_SCALE,d=p.w*COFFEEHOUSE_CONTEXT_SCALE;
 const l=q.x-w/2,r=q.x+w/2,b=q.z-d/2,t=q.z+d/2;const rect=(a:number,c:number,e:number,f:number)=>pathRect((a+c)/2,(e+f)/2,c-a,f-e);
 rect(l,Math.min(r,active.minX),b,t);rect(Math.max(l,active.maxX),r,b,t);const a=Math.max(l,active.minX),c=Math.min(r,active.maxX);if(c>a){rect(a,c,b,Math.min(t,active.minZ));rect(a,c,Math.max(b,active.maxZ),t);}}

 // Actual front apron and connection to the park path, outside the room.
 const apron=new THREE.Mesh(cube,paving);apron.name='Coffeehouse entrance paving';apron.scale.set(5.5,.10,2.1);apron.position.set(0,-.10,5.55);root.add(apron);
 const link=new THREE.Mesh(cube,paving);link.scale.set(11,.10,1.55);link.position.set(-5.4,-.115,6.15);root.add(link);
 for(const [x,z,kind,size] of DISTRICT_TREES){if(x<12||z<8||!outside(x,z,2.35*size))continue;
  growTree(plants,x,z,kind,size*.83,Math.round(x*193+z*79));
 }
 for(const b of DISTRICT_BEDS){if(b.x<12||b.z<8||!outside(b.x,b.z,Math.max(b.w,b.d)*COFFEEHOUSE_CONTEXT_SCALE/2))continue;
  const m=new THREE.Mesh(cube,soil);m.position.set(b.x,.02,b.z);m.scale.set(b.w,.10,b.d);garden.add(m);
  growFlowers(plants,b.x,.10,b.z,b.w*.91,b.d*.89,b.scheme,Math.ceil(b.w*b.d*10),Math.round(b.x*313+b.z*23));
 }
 for(const [x,z] of [[17.6,23.1],[24.7,23.9],[19.1,27.2]])if(outside(x,z,1.25)){
  box(x,.42,z,1.3,.12,.43,0xa58361);box(x,.73,z-.19,1.3,.35,.08,0xa58361);
  for(const dx of [-.47,.47])box(x+dx,.20,z,.07,.40,.34,0x635c50);
 }
 for(const [parts,geo,mat] of [[solids,cube,bark]] as const){if(!parts.length)continue;const mesh=new THREE.InstancedMesh(geo,mat,parts.length),dummy=new THREE.Object3D();parts.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new THREE.Color(p.color));});mesh.computeBoundingSphere();garden.add(mesh);}
 for(const key of ['buildshop','petshop','electronics'] as const){const s=districtSite(key)!;if(!outside(s.x,s.z,Math.max(s.w,s.d)*COFFEEHOUSE_CONTEXT_SCALE/2))continue;
  const facade=buildDistrictFacade(s,resources,glow),billboard=buildRoofBillboard(s,resources);facade.add(billboard);garden.add(facade);
 }
 // Low real flowers and shrubs around the pond and entrance instead of round placeholders.
 for(const [x,z,k] of [[18.92,22.04,0],[19.5,19.26,2],[22.13,19.05,0],[24.22,21.44,3],[21.83,24.89,2],[16.03,23.89,2],[23.51,17.55,3]])if(outside(x,z,1.9)&&!besideTrail(x,z,.35)){growFlowers(plants,x,.03,z,1.10,.65,k,13,Math.round(x*131+z*97),false,(a,b)=>!besideTrail(a,b,.12));}
 for(const [x,z,k] of [[17.4,29.0,1],[17.7,27.5,2],[23.6,25.9,0],[25.6,20.5,2],[15.4,20.2,1]])if(outside(x,z,1.9)&&!besideTrail(x,z,.5))growShrub(plants,x,0,z,.8,.58,.7,k,Math.round(x*97+z*43));
 plants.attach(garden,'Coffeehouse botanical detail');
 const rng=landscapeRandom(13671),tufts:GrassTuft[]=[];for(let i=0;i<480;i++){const x=13+rng()*14,z=15+rng()*17;if(!outside(x,z,.65)||besideTrail(x,z,.25)||DISTRICT_PATHS.some(p=>Math.abs(x-p.x)<p.w/2+.24&&Math.abs(z-p.z)<p.d/2+.24)||((x-DISTRICT_POND.x)/2.45)**2+((z-DISTRICT_POND.z)/1.8)**2<1||(['buildshop','petshop','electronics','coffeehouse'] as const).some(k=>{const s=districtSite(k)!;return Math.abs(x-s.x)<3.3&&Math.abs(z-s.z)<3.5;}))continue;tufts.push({x,z,size:.5+rng()*.55,yaw:rng()*6.28,color:rng()>.5?0x879b6f:0x748e62});}
 const grass=grassMaterial();resources.materials.push(grass.material);addTufts(garden,tufts,grass.material);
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
 return {root,setNight:(night:boolean)=>{glow.emissiveIntensity=night?.38:0;pond.setNight(night);},animate:(seconds:number)=>{grass.wind.value=seconds;pond.animate(seconds);}};
}
