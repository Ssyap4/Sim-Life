import * as THREE from 'three';
import {batchRigidParts,cube,finish} from './ArtKit';

const ivory=0xf0eee7, edge=0x9ca6a4, gasket=0x485452, stone=0xd4c9b9;
const glassMaterial=new THREE.MeshBasicMaterial({color:0xc2e1e6,transparent:true,opacity:.085,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});
function box(root:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,color:number){
 const m=new THREE.Mesh(cube,finish(color,'wood'));
 m.scale.set(w,h,d);m.position.set(x,y,z);m.receiveShadow=true;root.add(m);return m;
}
function border(root:THREE.Group,w:number,h:number,t:number,d:number,z:number,color:number){
 for(const side of [-1,1]){
  box(root,t,h,d,side*(w-t)/2,0,z,color);
  box(root,w-2*t,t,d,0,side*(h-t)/2,z,color);
 }
}
function pane(root:THREE.Group,w:number,h:number,x:number,z:number){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glassMaterial);
 m.name='Clear window glazing';m.position.set(x,0,z);m.raycast=()=>{};root.add(m);
}
function glazingLeaf(root:THREE.Group,w:number,h:number,x:number,handle:boolean){
 const leaf=new THREE.Group();leaf.position.x=x;root.add(leaf);
 border(leaf,w,h,.055,.086,0,ivory);
 border(leaf,w-.104,h-.104,.012,.025,.004,gasket);
 pane(leaf,w-.13,h-.13,0,0);
 if(handle){
  box(leaf,.045,.12,.028,-w/2+.065,-.035,.058,edge);
  box(leaf,.025,.115,.045,-w/2+.065,.005,.083,0xe3e4df);
  for(const y of [-h*.32,h*.32])box(leaf,.055,.11,.027,w/2-.025,y,.060,edge);
 }
 batchRigidParts(leaf,true);return leaf;
}
/** Real open wall aperture, with both faces finished. No background image. */
export function addHomeWindow(parent:THREE.Group,x:number,z:number,w:number,bottom:number,top:number,id:string,opening=false){
 const h=top-bottom,root=new THREE.Group();root.name='Home window '+id;root.position.set(x,(bottom+top)/2,z);
 parent.add(root);
 border(root,w+.12,h+.12,.105,.27,0,ivory);
 border(root,w-.075,h-.075,.024,.10,.01,edge);
 box(root,.072,h-.14,.13,0,0,.01,ivory);
 box(root,w+.23,.075,.39,0,-h/2-.038,.12,stone);
 box(root,w+.18,.052,.25,0,-h/2-.060,-.15,edge);
 const leafW=(w-.20)/2,leafH=h-.19;
 glazingLeaf(root,leafW,leafH,-w/4, false);
 let sash:THREE.Group|undefined;
 if(opening){
  sash=new THREE.Group();sash.name='WindowSash';sash.position.set(x+w/2-.09,(bottom+top)/2,z+.015);
  const moving=glazingLeaf(sash,leafW,leafH,-leafW/2+.015,true);
  for(const part of [...moving.children]){part.position.x+=moving.position.x;sash.add(part);}
  sash.remove(moving);
 }else glazingLeaf(root,leafW,leafH,w/4,false);
 batchRigidParts(root,true);return {root,sash};
}
