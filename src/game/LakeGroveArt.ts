import * as THREE from 'three';
import {drum,orb,finish,softCube} from './ArtKit';
import {grovePoints,type Mushroom} from '../shared/lakeGrove';
export function groveMushroom(kind:Mushroom,size=1){
 const g=new THREE.Group(),colors={porcini:0x815130,birch:0x99805b,chanterelle:0xe9a33b,aspen:0xb95c31};
 const stem=new THREE.Mesh(drum,finish(kind==='chanterelle'?0xdca444:0xe7d5b6,'fabric'));stem.scale.set(.034,.12,.034);stem.position.y=.06;g.add(stem);
 const cap=new THREE.Mesh(orb,finish(colors[kind],'fabric'));cap.scale.set(.089,kind==='chanterelle'?.035:.055,.089);cap.position.y=.125;g.add(cap);
 g.scale.setScalar(size);return g;
}
export function groveBasket(role:'vlad'|'alina'='vlad'){
 const g=new THREE.Group();g.name='Woven mushroom basket';
 const p=(geo:THREE.BufferGeometry,color:number,scale:number[],pos:number[])=>{const m=new THREE.Mesh(geo,finish(color,'wood'));m.scale.set(scale[0],scale[1],scale[2]);m.position.set(pos[0],pos[1],pos[2]);g.add(m);return m;};
 p(drum,0xa67945,[.14,.026,.105],[0,-.17,0]);
 for(let j=0;j<7;j++){const h=-.16+j*.021,rad=.15+j*.004;const m=p(new THREE.TorusGeometry(rad,.008,5,24),j%2?0xa57a45:0xc39b64,[1,.72,1],[0,h,0]);m.rotation.x=Math.PI/2;}
 for(let i=0;i<18;i++){const a=i*Math.PI*2/18,m=p(drum,0x956839,[.007,.145,.007],[.16*Math.cos(a),-.09,.113*Math.sin(a)]);m.rotation.z=-Math.cos(a)*.12;m.rotation.x=Math.sin(a)*.12;}
 const handle=p(new THREE.TorusGeometry(.15,.012,6,24,Math.PI),0xa77b45,[1,.78,1],[0,-.02,0]);handle.rotation.z=0;
 const fills=new THREE.Group();fills.name='Basket contents';g.add(fills);
 for(let i=0;i<8;i++){const m=groveMushroom(grovePoints(role)[i].species,.47);m.position.set(Math.cos(i*2.4)*.085,-.14+(i>=5?.045:0),Math.sin(i*2.4)*.066);m.rotation.z=.35*Math.sin(i);m.visible=false;fills.add(m);}
 return g;
}
export function groveKnife(){const g=new THREE.Group();g.name='Mushroom knife';const handle=new THREE.Mesh(softCube,finish(0x735033,'wood'));handle.scale.set(.025,.075,.025);handle.position.y=-.035;g.add(handle);const blade=new THREE.Mesh(softCube,finish(0xb9c4c6,'metal'));blade.scale.set(.018,.09,.007);blade.position.y=-.115;g.add(blade);return g;}
export function disposeGroveProp(g:THREE.Group){g.traverse(o=>{if(o instanceof THREE.Mesh&&o.geometry!==drum&&o.geometry!==orb&&o.geometry!==softCube)o.geometry.dispose();});g.removeFromParent();}
