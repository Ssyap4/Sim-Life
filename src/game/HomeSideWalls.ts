import * as THREE from 'three';
import {freezeLocalTransforms} from './StaticTransforms';
import {HOUSE,HOUSE_WING} from '../shared/home';
import {batchRigidParts,cube,finish,colors as C} from './ArtKit';
import {timberWall} from './CottageArt';
import {addHomeWindow} from './HomeWindows';
import {bedroomLandscape} from './HomeFinish';

export const HOME_WALL_HEIGHT=3.16;
export const SIDE_CUT_HEIGHT=.43;
export type SideWall='west'|'east';
const edge=(side:SideWall)=>side==='west'?HOUSE.minX:HOUSE_WING.maxX;
/** When the viewer is outside a side looking inward, keep the low cutaway.
 * The far side and a front/top view retain the full timber envelope. */
export function sideWallCutaway(side:SideWall,eyeX:number,targetX:number):boolean{
 const sign=side==='west'?-1:1;
 return sign*(eyeX-edge(side))>.12&&sign*(eyeX-targetX)>.01;
}
function trim(group:THREE.Group,x:number,y:number,z:number,span:number,color:number,h:number){
 const m=new THREE.Mesh(cube,finish(color,'wood'));
 m.scale.set(.30,h,span);m.position.set(x,y,z);m.receiveShadow=true;group.add(m);
}
export function buildHomeSideWalls(scene:THREE.Scene){
 const walls=(['west','east'] as const).map(side=>{
  const x=edge(side),start=HOUSE.minZ+.12,end=HOUSE.maxZ,span=end-start,z=(start+end)/2;
  const root=new THREE.Group();root.name='Timber side '+side;
  const low=new THREE.Group(),upper=new THREE.Group(),cutCap=new THREE.Group();
  low.name='Side base '+side;upper.name='Side upper '+side;cutCap.name='Side cut cap '+side;
  timberWall(low,[.24,SIDE_CUT_HEIGHT,span],[x,SIDE_CUT_HEIGHT/2,z]);
  trim(low,x,.05,z,span,C.walnut,.10);
  const apertures=side==='west'?[{z:.25,w:1.55,bottom:1.30,top:2.78}]:[{z:-1.36,w:2.75,bottom:1.15,top:2.78},{z:2.95,w:1.35,bottom:1.30,top:2.78}];
  let edgeZ=start;
  for(const w of apertures){
   const left=w.z-w.w/2,right=w.z+w.w/2;
   timberWall(upper,[.24,HOME_WALL_HEIGHT-SIDE_CUT_HEIGHT,left-edgeZ],[x,(HOME_WALL_HEIGHT+SIDE_CUT_HEIGHT)/2,(edgeZ+left)/2]);
   timberWall(upper,[.24,w.bottom-SIDE_CUT_HEIGHT,w.w],[x,(w.bottom+SIDE_CUT_HEIGHT)/2,w.z]);
   timberWall(upper,[.24,HOME_WALL_HEIGHT-w.top,w.w],[x,(HOME_WALL_HEIGHT+w.top)/2,w.z]);
   const holder=new THREE.Group();holder.position.set(x,0,w.z);holder.rotation.y=side==='west'?Math.PI/2:-Math.PI/2;upper.add(holder);
   addHomeWindow(holder,0,0,w.w,w.bottom,w.top,side+'-118-'+w.z);
   edgeZ=right;
  }
  timberWall(upper,[.24,HOME_WALL_HEIGHT-SIDE_CUT_HEIGHT,end-edgeZ],[x,(HOME_WALL_HEIGHT+SIDE_CUT_HEIGHT)/2,(edgeZ+end)/2]);
  if(side==='west'){
   const art=bedroomLandscape(upper);art.position.set(x+.16,2.1,-5.7);art.rotation.y=Math.PI/2;
  }
  trim(upper,x,HOME_WALL_HEIGHT,z,span,C.paper,.10);
  trim(cutCap,x,SIDE_CUT_HEIGHT,z,span,C.walnut,.054);
  batchRigidParts(low,true);batchRigidParts(upper,true);
  root.add(low,upper,cutCap);freezeLocalTransforms(root);scene.add(root);cutCap.visible=false;
  return {side,root,upper,cutCap};
 });
 return {
  walls,
  update(eyeX:number,targetX:number){
   for(const w of walls){const cut=sideWallCutaway(w.side,eyeX,targetX);w.upper.visible=!cut;w.cutCap.visible=cut;}
  },
 };
}