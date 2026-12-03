import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createNeighborModel,paintNeighborExpression,type NeighborRig} from './NeighborModel';
import {cube,drum,finish,batchRigidParts} from './ArtKit';
import {sampleWalk} from './navigation';
import {CLEANING_SPEED,type CleaningVisit} from '../shared/cleaning';

const asset=new URL('../assets/neighbors/neighbor-13.glb',import.meta.url).href;
const down=new THREE.Vector3(0,-1,0),up=new THREE.Vector3(0,1,0);
function solve(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Bone,target:THREE.Vector3){
 const dir=arm.parent!.worldToLocal(target.clone()).sub(arm.position),l1=elbow.position.length(),l2=wrist.position.length();
 const dist=THREE.MathUtils.clamp(dir.length(),Math.abs(l1-l2)+.0001,l1+l2-.0001);dir.normalize();
 const along=(dist*dist+l1*l1-l2*l2)/(2*dist),height=Math.sqrt(Math.max(0,l1*l1-along*along));
 const pole=new THREE.Vector3(arm.position.x<0?-.65:.65,-1,-.25);
 const bend=pole.addScaledVector(dir,-pole.dot(dir));if(bend.lengthSq()<1e-8)bend.set(0,0,1).addScaledVector(dir,-dir.z);bend.normalize();
 arm.quaternion.setFromUnitVectors(down,dir.clone().multiplyScalar(along).addScaledVector(bend,height).normalize());arm.updateMatrixWorld(true);
 elbow.quaternion.setFromUnitVectors(down,arm.worldToLocal(target.clone()).sub(elbow.position).normalize());elbow.updateMatrixWorld(true);
 const palmDirection=arm.parent!.localToWorld(new THREE.Vector3(0,1,0)).sub(arm.parent!.getWorldPosition(new THREE.Vector3())).normalize();
 wrist.quaternion.setFromUnitVectors(down,wrist.parent!.worldToLocal(target.clone().addScaledVector(palmDirection,-.08)).sub(wrist.position).normalize());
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
 private lastPose=-Infinity;
 private gait=0;
 private workBlend=0;
 private walkBlend=0;
 private lastFrame=-1;
 private lastPosition=new THREE.Vector3();
 private chestPivot=new THREE.Vector3(0,.84,0);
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
 update(visit:CleaningVisit|undefined,seconds:number,predictMinutes:number){
  const active=!!visit&&visit.phase!=='waiting'&&visit.phase!=='finished';
  if(!active||!visit){this.root.visible=false;this.lastFrame=-1;this.workBlend=0;this.walkBlend=0;if(visit?.phase==='waiting')this.request();return;}
  if(!this.rig){this.request();this.root.visible=false;return;}
  this.root.visible=true;
  const moving=visit.phase==='walking'||visit.phase==='leaving';
  const p=moving?sampleWalk({from:visit.position,path:visit.route},Math.min(2.2,Math.max(0,predictMinutes))*CLEANING_SPEED):{from:visit.position,path:[]};
  const dt=this.lastFrame<0?0:Math.min(.1,Math.max(0,seconds-this.lastFrame));this.lastFrame=seconds;
 const pos=new THREE.Vector3(p.from.x,.005,p.from.z);
 const distance=dt>0?Math.min(.35,pos.distanceTo(this.lastPosition)):0;
 if(dt>0)this.gait+=distance*8.8;
 this.walkBlend=THREE.MathUtils.damp(this.walkBlend,moving?Math.min(1,distance/Math.max(.001,dt)/.8):0,8,dt);
 this.lastPosition.copy(pos);this.root.position.copy(pos);
 this.workBlend=THREE.MathUtils.damp(this.workBlend,moving?0:1,7,dt);
  const target=p.path[0],yaw=target?Math.atan2(target.x-p.from.x,target.z-p.from.z):visit.yaw;
  const delta=THREE.MathUtils.euclideanModulo(yaw-this.root.rotation.y+Math.PI,Math.PI*2)-Math.PI;
 this.root.rotation.y+=dt>0?delta*(1-Math.exp(-dt*12)):delta;
  if(seconds-this.lastPose<.05&&seconds>=this.lastPose)return;
  this.lastPose=seconds;
  const r=this.rig,work=this.workBlend,walk=this.walkBlend*(1-work),step=Math.sin(this.gait);
  const cycle=seconds*2.7,wide=.5+.5*Math.sin(seconds*.60),sweep=Math.sin(cycle),scrub=Math.sin(cycle*2);
  // Feet stay planted during cleaning; the knees and chest carry the weight shift.
  r.leftLeg.rotation.set(-step*.30*walk-.10*work,0,-.045*work);
  r.rightLeg.rotation.set(step*.30*walk+.035*work,0,.045*work);
  r.leftKnee.rotation.x=Math.max(0,step)*.45*walk+.13*work;
  r.rightKnee.rotation.x=Math.max(0,-step)*.45*walk+.07*work;
  r.leftFoot.rotation.x=-r.leftLeg.rotation.x-r.leftKnee.rotation.x;
  r.rightFoot.rotation.x=-r.rightLeg.rotation.x-r.rightKnee.rotation.x;
  r.torso.rotation.set(-.025*(1-work)+(.13+.06*Math.cos(cycle))*work,.10*sweep*work,-.035*sweep*work);
  // Chest is authored at the floor origin, not at the hips: compensate its pivot.
  r.torso.position.copy(this.chestPivot).sub(this.chestPivot.clone().applyQuaternion(r.torso.quaternion));
  r.torso.position.y+=Math.abs(step)*.012*walk-.018*work;
  r.head.rotation.set(.02+.14*work,.06*sweep*work,-.025*sweep*work);
  r.leftArm.rotation.set(.04-.28*work,0,.07);r.rightArm.rotation.set(-.35,0,-.10);
  r.leftElbow.rotation.set(-.12-.40*work,0,0);r.rightElbow.rotation.set(-.45,0,0);
  // Alternate broad figure-eight strokes with tighter push/pull scrubbing.
  const reach=visit.reach??.55,forward=.27+(reach-.30)*(.5+.5*Math.cos(cycle+wide*.7));
  const lateral=.20*(wide*sweep+(1-wide)*scrub*.48);
  const base=new THREE.Vector3(THREE.MathUtils.lerp(.34,lateral,work),THREE.MathUtils.lerp(.15,.004,work),THREE.MathUtils.lerp(.12,forward,work));
  const top=new THREE.Vector3(THREE.MathUtils.lerp(.30,.10+lateral*.28,work),base.y+1.12,THREE.MathUtils.lerp(.12,.22,work));
  this.mop.position.copy(base);this.mop.quaternion.setFromUnitVectors(up,top.clone().sub(base).normalize());
  this.mopHead.position.copy(base);this.mopHead.rotation.y=work*sweep*.30;
  this.root.updateMatrixWorld(true);
  const grip=(h:number)=>this.mop.localToWorld(new THREE.Vector3(0,h,0));
 const wristTarget=(h:number,side:number)=>grip(h).add(new THREE.Vector3(side*.025,.055,-.035).applyQuaternion(this.root.quaternion));
  const right=r.rightArm.getObjectByName('WristR') as THREE.Bone,left=r.leftArm.getObjectByName('WristL') as THREE.Bone;
  if(right)solve(r.rightArm,r.rightElbow,right,wristTarget(1.05,1));
  if(!moving&&left)solve(r.leftArm,r.leftElbow,left,wristTarget(.85,-1));
  if(moving&&left){if(this.bucket.parent!==left)left.add(this.bucket);this.bucket.position.set(0,-.045,.055);}else{if(this.bucket.parent!==this.root)this.root.add(this.bucket);this.bucket.position.set(-.43,.30,.15);}
  const blink=seconds%4.6;paintNeighborExpression(r.face,blink<.16?Math.sin(blink/.16*Math.PI):0,.06);
 }
}
