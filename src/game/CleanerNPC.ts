import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createNeighborModel,paintNeighborExpression,type NeighborRig} from './NeighborModel';
import {cube,drum,finish,batchRigidParts} from './ArtKit';
import {sampleWalk} from './navigation';
import {CLEANING_SPEED,type CleaningVisit} from '../shared/cleaning';
import {GAME_MINUTES_PER_REAL_SECOND} from '../shared/life';

const asset=new URL('../assets/neighbors/neighbor-13.glb',import.meta.url).href;
const down=new THREE.Vector3(0,-1,0),up=new THREE.Vector3(0,1,0);
function solve(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Bone,target:THREE.Vector3){
 const dir=arm.parent!.worldToLocal(target.clone()).sub(arm.position),l1=elbow.position.length(),l2=wrist.position.length();
 const dist=THREE.MathUtils.clamp(dir.length(),Math.abs(l1-l2)+.0001,l1+l2-.0001);dir.normalize();
 const along=(dist*dist+l1*l1-l2*l2)/(2*dist),height=Math.sqrt(Math.max(0,l1*l1-along*along));
 const bend=down.clone().addScaledVector(dir,-down.dot(dir)).normalize();
 arm.quaternion.setFromUnitVectors(down,dir.clone().multiplyScalar(along).addScaledVector(bend,height).normalize());arm.updateMatrixWorld(true);
 elbow.quaternion.setFromUnitVectors(down,arm.worldToLocal(target.clone()).sub(elbow.position).normalize());elbow.updateMatrixWorld(true);
}
function part(root:THREE.Object3D,geom:THREE.BufferGeometry,color:number,size:number[],pos:number[]){
 const mesh=new THREE.Mesh(geom,finish(color));mesh.scale.set(size[0],size[1],size[2]);mesh.position.set(pos[0],pos[1],pos[2]);mesh.castShadow=false;mesh.raycast=()=>{};root.add(mesh);return mesh;
}
/** One authored, lazy-loaded skinned visitor. All gameplay is authoritative in cleaning.ts. */
export class CleanerNPC{
 readonly root=new THREE.Group();
 private rig?:NeighborRig;
 private mop=new THREE.Group();
 private mopHead=new THREE.Group();
 private bucket=new THREE.Group();
 private loading=false;
 private failed=false;
 private previous?:CleaningVisit;
 private stamp=0;
 private lastPose=-Infinity;
 constructor(parent:THREE.Object3D){
  this.root.name='Cleaning specialist';this.root.visible=false;parent.add(this.root);
  part(this.mop,drum,0xa4b4b1,[.022,1.22,.022],[0,.66,0]);
  part(this.mop,drum,0x3f786b,[.031,.15,.031],[0,1.18,0]);
  part(this.mopHead,cube,0x397d76,[.34,.065,.13],[0,.075,0]);
  part(this.mopHead,cube,0xd4e1d8,[.36,.035,.15],[0,.029,0]);
  batchRigidParts(this.mop,true);batchRigidParts(this.mopHead,true);this.root.add(this.mop,this.mopHead);
  part(this.bucket,drum,0x4d9587,[.16,.22,.16],[0,-.18,0]);part(this.bucket,drum,0x314d47,[.17,.035,.17],[0,-.08,0]);
  part(this.bucket,cube,0xd0d5c9,[.17,.025,.025],[0,.015,0]);batchRigidParts(this.bucket,true);
 }
 private request(){
  if(this.loading||this.failed||this.rig)return;
  this.loading=true;void new GLTFLoader().loadAsync(asset).then(g=>{
   const rig=createNeighborModel(g,12);rig.root.name='Cleaner · uniform';
   const skins=g.scene.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[];
   for(const mesh of skins){
    mesh.castShadow=false;mesh.raycast=()=>{};
    if(Array.isArray(mesh.material)||!mesh.material.name.startsWith('Neighbor cloth'))continue;
    const pos=mesh.geometry.getAttribute('position'),colors=mesh.geometry.getAttribute('color');if(!colors)continue;
    const top=new THREE.Color(0x39877f),bottom=new THREE.Color(0x3b414b),hip=rig.leftLeg.position.y;
    for(let i=0;i<colors.count;i++){const light=.2126*colors.getX(i)+.7152*colors.getY(i)+.0722*colors.getZ(i);const c=bottom.clone().lerp(top,THREE.MathUtils.smoothstep(pos.getY(i),hip-.025,hip+.15));c.multiplyScalar(THREE.MathUtils.clamp(.68+light*1.35,.68,1.22));colors.setXYZ(i,c.r,c.g,c.b);}colors.needsUpdate=true;
   }
   for(const prop of [rig.phone,rig.letter,rig.wateringCan,rig.cup,rig.marketBag,rig.tote,rig.book,rig.tongs,rig.trowel,rig.basket])prop.visible=false;
   this.root.add(rig.root,this.bucket);
   this.rig=rig;this.lastPose=-Infinity;
  }).catch(e=>{this.failed=true;console.warn('Cleaner asset unavailable',e);}).finally(()=>{this.loading=false;});
 }
 update(visit:CleaningVisit|undefined,seconds:number){
  const active=!!visit&&visit.phase!=='waiting'&&visit.phase!=='finished';
  if(!active||!visit){this.root.visible=false;this.previous=visit;return;}
  if(!this.rig){this.request();this.root.visible=false;return;}
  this.root.visible=true;
  if(this.previous!==visit){this.previous=visit;this.stamp=seconds;}
  const moving=visit.phase==='walking'||visit.phase==='leaving';
  const p=moving?sampleWalk({from:visit.position,path:visit.route},Math.min(1,Math.max(0,seconds-this.stamp)*GAME_MINUTES_PER_REAL_SECOND)*CLEANING_SPEED):{from:visit.position,path:[]};
  this.root.position.set(p.from.x,.025,p.from.z);
  const target=p.path[0],yaw=target?Math.atan2(target.x-p.from.x,target.z-p.from.z):visit.yaw;
  this.root.rotation.y=yaw;
  if(seconds-this.lastPose<.05&&seconds>=this.lastPose)return;
  this.lastPose=seconds;
  const r=this.rig,phase=seconds*6.2,step=Math.sin(phase),walk=moving?1:0,sweep=Math.sin(seconds*2.7);
  r.leftLeg.rotation.x=-step*.30*walk;r.rightLeg.rotation.x=step*.30*walk;
  r.leftKnee.rotation.x=Math.max(0,step)*.45*walk;r.rightKnee.rotation.x=Math.max(0,-step)*.45*walk;
  r.leftFoot.rotation.x=-r.leftKnee.rotation.x*.5;r.rightFoot.rotation.x=-r.rightKnee.rotation.x*.5;
  r.torso.position.y=Math.abs(step)*.012*walk;
  r.torso.rotation.set(moving?-.025:.12+.04*Math.cos(seconds*2.7),moving?0:.14*sweep,0);
  r.head.rotation.set(moving?.02:.17,.04*Math.sin(seconds),0);
  r.leftArm.rotation.set(moving?.04:-.32,0,.07);r.rightArm.rotation.set(-.35,0,-.10);
  r.leftElbow.rotation.set(moving?-.12:-.54,0,0);r.rightElbow.rotation.set(-.45,0,0);
  // Mop head remains on the floor; upper grip follows the sweep.
  const base=new THREE.Vector3(moving?.36:.20+sweep*.24,moving?.12:.008,moving?.16:.66+.12*Math.cos(seconds*2.7));
  const top=new THREE.Vector3(moving?.31:.14+sweep*.08,base.y+1.12,moving?.16:.24);
  this.mop.position.copy(base);this.mop.quaternion.setFromUnitVectors(up,top.clone().sub(base).normalize());this.mopHead.position.copy(base);this.mopHead.rotation.y=moving?0:sweep*.38;
  this.root.updateMatrixWorld(true);
  const grip=(h:number)=>this.mop.localToWorld(new THREE.Vector3(0,h,0));
  const right=r.rightArm.getObjectByName('WristR') as THREE.Bone,left=r.leftArm.getObjectByName('WristL') as THREE.Bone;
  if(right)solve(r.rightArm,r.rightElbow,right,grip(1.03));
  if(!moving&&left)solve(r.leftArm,r.leftElbow,left,grip(.78));
  if(moving&&left){if(this.bucket.parent!==left)left.add(this.bucket);this.bucket.position.set(0,-.045,.055);}else{if(this.bucket.parent!==this.root)this.root.add(this.bucket);this.bucket.position.set(-.43,.30,.15);}
  const blink=seconds%4.6;paintNeighborExpression(r.face,blink<.16?Math.sin(blink/.16*Math.PI):0,.06);
 }
}
