import * as THREE from 'three';
import {MINI_PARKING} from '../shared/locations';
import {batchRigidParts,softCube,cube,drum,finish} from './ArtKit';

type P=[number,number,number];
// Compact three-door hatchback: rounded nose, contrast roof, upright cabin,
// oval lights and black wheel arches. Built at its own real parking dimensions.
export function buildMiniCooper(animateWheels=false):THREE.Group{
 const root=new THREE.Group();root.name='Mini Cooper';root.position.set(MINI_PARKING.x,0,MINI_PARKING.z);root.rotation.y=Math.PI;
 const paint=0x9cb8ad,roof=0xf5eee1,black=0x202327,glass=0x465b68,chrome=0xc6ced0;
 const sphere=new THREE.SphereGeometry(1,20,12);
 const part=(w:number,h:number,d:number,x:number,y:number,z:number,c:number,g:THREE.BufferGeometry=softCube,surface:'metal'|'screen'|'fabric'='metal')=>{const m=new THREE.Mesh(g,finish(c,surface));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;};
 const loft=(rings:P[][],color:number)=>{const n=rings[0].length,ix:number[]=[];for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}for(let j=1;j<n-1;j++){ix.push(0,j,j+1);const k=(rings.length-1)*n;ix.push(k,k+j+1,k+j);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rings.flat(2),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(rings.flat().flatMap(()=>[0,0]),2));g.setIndex(ix);g.computeVertexNormals();return part(1,1,1,0,0,0,color,g);};
 const wheels=[-1.22,1.19],wheelY=.31,rad=.31,arch=.40;
 const sections=[-1.91,-1.83,-1.64,-1.52,-.80,0,.79,1.53,1.68,1.83,1.92];for(const z of wheels)for(let i=0;i<=12;i++)sections.push(z+arch*Math.cos(i*Math.PI/12));
 const ringZ=[...new Set(sections)].sort((a,b)=>a-b);
 function lower(z:number){let y=.33;for(const a of wheels){const d=Math.abs(z-a);if(d<arch)y=Math.max(y,wheelY+Math.sqrt(arch**2-d**2));}return y;}
 part(1.18,.19,3.54,0,.34,0,black);
 loft(ringZ.map(z=>{const taper=Math.max(0,(Math.abs(z)-1.48)/.44),w=.84-.10*taper,top=z>.72?1.00-.12*Math.max(0,(z-.72)/1.2):1.01,y=lower(z);return [[-w+.10,y,z],[-w,y+.04,z],[-w,top-.12,z],[-w+.12,top,z],[w-.12,top,z],[w,top-.12,z],[w,y+.04,z],[w-.10,y,z]];}),paint);
 const cabin=(z:number,topZ:number,w:number):P[]=>[[-w,.99,z],[-.65,1.47,topZ],[-.56,1.55,topZ+.025],[.56,1.55,topZ+.025],[.65,1.47,topZ],[w,.99,z]];
 loft([cabin(-1.72,-1.43,.77),cabin(-1.43,-1.35,.80),cabin(.30,.30,.80),cabin(.78,.32,.78)],glass);
 part(1.37,.085,1.89,0,1.55,-.56,roof);
 for(const side of [-1,1]){
  // A/B/C pillars and one long front door, small rear quarter window.
  for(const [z,y,h] of [[-.43,1.23,.48],[-1.40,1.22,.47],[.53,1.22,.48]]){const pillar=part(.055,h,.085,side*.73,y,z,black);if(z>.3)pillar.rotation.x=-.58;else if(z<-1)pillar.rotation.x=.45;}
  part(.025,.037,2.38,side*.816,1.00,-.44,chrome,cube);
  part(.020,.45,.012,side*.842,.76,-.55,black,cube);
  part(.025,.045,.18,side*.852,.90,-.43,chrome);
  part(.18,.13,.22,side*.88,1.14,.55,black);
  part(.20,.13,.24,side*.94,1.17,.54,roof);
  for(const z of wheels){
   const points:P[]=[],ix:number[]=[];for(let i=0;i<=16;i++){const a=i*Math.PI/16;for(const r of [arch-.016,arch+.04])points.push([side*.851,wheelY+Math.sin(a)*r,z+Math.cos(a)*r]);if(i<16){const j=i*2;ix.push(...(side>0?[j,j+2,j+1,j+1,j+2,j+3]:[j,j+1,j+2,j+1,j+3,j+2]));}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(points.flatMap(()=>[0,0]),2));g.setIndex(ix);g.computeVertexNormals();part(1,1,1,0,0,0,black,g);
   const start=root.children.length;
   const tyre=part(rad,.22,rad,side*.756,wheelY,z,0x242526,drum,'fabric');tyre.rotation.z=Math.PI/2;
   const rim=part(.205,.021,.205,side*.874,wheelY,z,chrome,drum);rim.rotation.z=Math.PI/2;
   const inset=part(.165,.023,.165,side*.886,wheelY,z,0x40464b,drum);inset.rotation.z=Math.PI/2;
   for(let i=0;i<6;i++){const a=i*Math.PI/3,spoke=part(.018,.138,.041,side*.901,wheelY+Math.cos(a)*.10,z+Math.sin(a)*.10,chrome,cube);spoke.rotation.x=a;}
   const hub=part(.051,.025,.051,side*.906,wheelY,z,chrome,drum);hub.rotation.z=Math.PI/2;
   if(animateWheels){const pieces=root.children.slice(start),pivot=new THREE.Group();pivot.position.set(side*.78,wheelY,z);pivot.name='travel-wheel';root.add(pivot);for(const m of pieces){m.position.sub(pivot.position);pivot.add(m);}batchRigidParts(pivot,true);}
  }
  const lamp=part(.225,.247,.12,side*.56,.87,1.73,chrome,sphere);lamp.rotation.x=-.32;
  const lens=part(.180,.203,.115,side*.56,.88,1.79,0xe6edf0,sphere);lens.rotation.x=-.32;
  part(.10,.10,.045,side*.55,.49,1.89,0xf5f2d9,sphere);
  part(.135,.205,.065,side*.66,.82,-1.83,chrome,sphere);
  part(.105,.168,.070,side*.66,.82,-1.87,0xb32c3f,sphere);
 }
 part(.98,.30,.12,0,.73,1.85,chrome);
 part(.89,.22,.13,0,.73,1.89,black);
 for(let i=0;i<4;i++)part(.82,.012,.02,0,.65+i*.05,1.965,chrome,cube);
 part(1.61,.13,.16,0,.41,1.81,black);part(1.60,.15,.15,0,.42,-1.83,black);
 part(.42,.10,.025,0,.47,1.92,0xece9df,cube);part(.42,.10,.025,0,.57,-1.92,0xece9df,cube);
 part(.10,.025,.09,0,1.02,1.47,chrome);
 part(.065,.065,.19,.53,.29,-1.91,chrome);
 batchRigidParts(root,true);return root;
}
