import {fetchModelBytes} from '../core/startup';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CAT_REST_POSES, type CatRestPoseId } from '../shared/CatRestPoses';
import type {PetPerformance} from './PetPerformance';
import {samplePetStride} from './PetMotion';

function joint(model: THREE.Object3D, name: string): THREE.Bone {
  const bone = model.getObjectByName(name);
  if (!(bone instanceof THREE.Bone)) throw new Error('Missing Simba joint ' + name);
  return bone;
}

type Leg = ReturnType<typeof leg>;

function leg(model: THREE.Object3D, name: string, front: boolean, offset: number) {
  const hip = joint(model,name), knee = joint(model,name+'Knee'), paw = joint(model,name+'Paw');
  const upper = Math.hypot(knee.position.y,knee.position.z);
  const lower = Math.hypot(paw.position.y,paw.position.z);
  const upperRest = Math.atan2(-knee.position.z,-knee.position.y);
  const lowerRest = Math.atan2(-paw.position.z,-paw.position.y);
  const height = knee.position.y+paw.position.y;
  const depth = knee.position.z+paw.position.z;
  return {hip,knee,paw,upper,lower,upperRest,lowerRest,height,depth,front,offset};
}

function plantPaw(limb: Leg, y: number, z: number, pawTilt: number) {
  const {upper,lower} = limb;
  const distance = Math.min(upper+lower-.001,Math.hypot(y,z));
  const bend = Math.acos(THREE.MathUtils.clamp((distance*distance-upper*upper-lower*lower)/(2*upper*lower),-1,1))
    * (limb.front ? -1 : 1);
  const hip = Math.atan2(-z,-y)-Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend));
  limb.hip.rotation.x = hip-limb.upperRest;
  limb.knee.rotation.x = bend-limb.lowerRest+limb.upperRest;
  limb.paw.rotation.x = pawTilt-(hip+bend-limb.lowerRest);
}

export class SimbaRig {
  private readonly head: THREE.Bone;
  private readonly neck: THREE.Bone;
  private readonly chest: THREE.Bone;
  private readonly spine: THREE.Bone;
  private readonly jaw: THREE.Bone;
  private readonly ears: THREE.Bone[];
  private readonly eyes: THREE.Bone[];
  private readonly lids: { weights: number[]; index: number }[][] = [[], []];
  private readonly tail: THREE.Bone[];
  private readonly feet: Leg[];
  private readonly scratchTarget = new THREE.Vector3();
  private readonly contactProbe = new THREE.Vector3();
  private readonly strideProbe={y:0,z:0,swing:0};
  private readonly headRest: THREE.Vector3;

  constructor(readonly model: THREE.Group) {
    this.head = joint(model,'Head');
    this.headRest = this.head.position.clone();
    this.neck = joint(model,'Neck');
    this.chest = joint(model,'Chest');
    this.spine = joint(model,'Spine');
    this.jaw = joint(model,'Jaw');
    this.ears = ['L','R'].map(side=>joint(model,'Ear'+side));
    this.eyes = ['L','R'].map(side=>joint(model,'Eye'+side));
    this.tail = Array.from({length:6},(_,index)=>joint(model,'Tail'+index));
    this.feet = [leg(model,'ForeL',true,0),leg(model,'HindL',false,.72),
      leg(model,'ForeR',true,.5),leg(model,'HindR',false,.22)];
    model.traverse(object=>{
      if (object instanceof THREE.SkinnedMesh) {
        // The bounding sphere includes the extended tail and crouched limbs.
        object.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.42,-.27),1.4);
        const weights=object.morphTargetInfluences;
        if(!weights)return;
        for(const [side,name] of ['BlinkL','BlinkR'].entries()){
          const index=object.morphTargetDictionary?.[name];
          if(index!==undefined)this.lids[side].push({weights,index});
        }
      }
    });
  }

  pose(time:number,distance:number,motion:number,crouch:number,reach:number,groom:number,eating:number,
    tailSwing:number,tailFold:number,head:THREE.Euler,ears:readonly THREE.Group[],eyes:readonly THREE.Group[],
    jump:number,rest:number,scratchContact?:THREE.Vector3,loaf=0,coil=0,
    restPose?:CatRestPoseId,restWeight=0,toyContact?:THREE.Vector3,toyReach=0,singlePaw=false,performance?:PetPerformance) {
    const breath = Math.sin(time*2.4);
    const pose=restPose?CAT_REST_POSES[restPose]:undefined;
    const settle=pose?THREE.MathUtils.clamp(restWeight,0,1):0;
    // A cat resting on a cushion lowers its head and folds the muzzle back
    // toward its chest. Bone targets are rebuilt each frame, never accumulated.
    this.head.position.y=this.headRest.y-.036*loaf-(pose?.headDrop??0)*settle-(performance?.headDrop??0);
    this.head.position.z=this.headRest.z-.055*coil-.022*settle;
    this.head.rotation.set(head.x*.76+.12*loaf+(pose?.headPitch??0)*settle,
      head.y*.74+.10*coil+(pose?.headTurn??0)*settle,head.z*.74);
    this.neck.rotation.set(head.x*.24+.11*loaf+.045*settle,head.y*.26,head.z*.18);
    this.neck.position.y=.02-.095*eating-.05*rest-.035*loaf-.012*settle+((restPose==='floor_watch'||restPose==='grass_sleep')?.045*settle:0);
    this.jaw.rotation.x=.12*eating*(.5+.5*Math.sin(time*12))+(performance?.jaw??0);
    this.spine.rotation.y=.050*motion*Math.sin(distance*12)+rest*.12+
      (pose?.spineYaw??0)*settle;
    this.spine.rotation.x=.085*loaf+(pose?.spinePitch??0)*settle+(performance?.spine??0)+.025*motion*Math.sin(distance*12);
    this.chest.rotation.x=(.014*breath-.07*reach)*(1-.6*rest)+.045*loaf+.04*settle+.008*rest*Math.sin(time*1.4);
    for(let i=0;i<this.tail.length;i++){
      const joint = this.tail[i];
      // Curl the long tail around the hip instead of leaving a rigid rod
      // hanging off a sofa or soft pet mat.
      joint.rotation.y=tailSwing*.25+Math.sin(time*2-i*.55)*.036+
        tailFold*(i<5?.42:.21)+coil*(i<3?.10:-.085)+
        (pose?.tailCurl??0)*settle*(i<3?.13:.20);
      joint.rotation.x=.095*jump-rest*.12+Math.sin(time*2.2-i*.32)*.026-
        coil*(i>3?.10:.018)-((restPose==='floor_watch'||restPose==='grass_sleep')&&i<2?.11*settle:0)-(restPose==='grass_roll'?(i<2?.20:.045)*settle:0);
    }
    for(let i=0;i<2;i++){
      this.ears[i].rotation.copy(ears[i].rotation);
      const aperture=THREE.MathUtils.clamp(eyes[i].scale.y*(1-.42*loaf),.05,1);
      const lids=this.lids[i];
      if(lids.length){
        // The socket keeps its size. The upper and lower skin rolls follow
        // the closing aperture, and the iris retreats with the same morph.
        for(const {weights,index} of lids)weights[index]=(1-aperture)/.95;
      }else this.eyes[i].scale.y=aperture;
    }
    for(const [index,limb] of this.feet.entries()){
      const gait=samplePetStride(distance,.49,.64,limb.offset,.074,this.strideProbe);
      const gaitWeight=THREE.MathUtils.smoothstep(motion,.035,.55)*(1-.98*loaf);
      const lift=gait.y*gaitWeight;
      const stride=gait.z*gaitWeight;
      const wash=index===0?groom:0;
      const stroke=Math.sin(time*13+index*Math.PI/2);
      let pawY=limb.height+crouch+lift+jump*.13+wash*.26;
      // The forepaws tuck under the breast and hind paws fold toward the
      // belly; knees are solved with the same two-bone IK as during walking.
      let pawZ=limb.depth+stride+(limb.front?-.10:.045)*rest+
        (limb.front?-.105:.12)*loaf+wash*.16;
      if(pose && settle>0){
        // Unlike the old generic crouch, these are four fixed anatomical
        // target points: forelegs tuck below the chest, hind legs beside the
        // belly. Keep knee/ankle IK alive for natural folding, not straight
        // walking legs floating above the upholstery.
        pawY=THREE.MathUtils.lerp(pawY,limb.front?pose.forePawY:pose.hindPawY,settle);
        pawZ=THREE.MathUtils.lerp(pawZ,limb.front?pose.forePawZ:pose.hindPawZ,settle);
      }
      if(limb.front&&scratchContact){
        this.scratchTarget.copy(scratchContact);
        // The downward stroke follows the world-vertical column through
        // the reared body's local plane.
        this.scratchTarget.y+=stroke*.065;
        this.scratchTarget.z+=stroke*.050;
        this.model.localToWorld(this.scratchTarget);
        limb.hip.parent!.worldToLocal(this.scratchTarget).sub(limb.hip.position);
        pawY=THREE.MathUtils.lerp(pawY,this.scratchTarget.y,reach);
        pawZ=THREE.MathUtils.lerp(pawZ,this.scratchTarget.z,reach);
      }
      if(limb.front&&toyContact&&(!singlePaw||index===0)){
        this.scratchTarget.copy(toyContact);this.model.localToWorld(this.scratchTarget);limb.hip.parent!.worldToLocal(this.scratchTarget).sub(limb.hip.position);
        const hit=THREE.MathUtils.clamp(toyReach,0,1);pawY=THREE.MathUtils.lerp(pawY,this.scratchTarget.y,hit);pawZ=THREE.MathUtils.lerp(pawZ,this.scratchTarget.z,hit);
      }
      // The skeletal cat uses actual IK targets for every new gesture.
      pawY+=(performance?.pawY[index]??0)-(performance?.y??0)+(performance?.flight??0);
      pawZ+=performance?.pawZ[index]??0;
      // Follow the moving cheek in bone space, not a fixed arbitrary lift.
      if(performance&&(index===0&&performance.groomContact>0||index===2&&performance.groomContact<0)){
        this.head.localToWorld(this.scratchTarget.set(index===0?-.075:.075,-.075,.095));
        limb.hip.parent!.worldToLocal(this.scratchTarget).sub(limb.hip.position);
        pawY=THREE.MathUtils.lerp(pawY,this.scratchTarget.y,Math.abs(performance.groomContact));
        pawZ=THREE.MathUtils.lerp(pawZ,this.scratchTarget.z,Math.abs(performance.groomContact));
      }
      plantPaw(limb,pawY,pawZ,
        (lift*.8-wash*.52-(limb.front?.60*reach:0))*(1-settle)+(performance?.pawPitch[index]??0)*.35);
      // Opposite fore/knee folds create a recognizable cat loaf silhouette.
      // Small enough not to twist paw meshes outside the cushion.
      const side=index<2?-1:1;
      limb.hip.rotation.z=side*(limb.front?-.09:.07)*settle;
      limb.knee.rotation.z=side*(limb.front?.05:-.04)*settle;
    }
  }

  muzzleContact(target:THREE.Vector3):THREE.Vector3{
    return this.head.localToWorld(target.set(0,-.045,.16));
  }
  /** Rear ankle contact in world coordinates; used only when climbing the
   * scratching post to keep the hind paws planted on the real floor. */
  groomingPaw(target:THREE.Vector3){return this.feet[2].paw.getWorldPosition(target);}
  hindContactHeight(): number {
    this.model.updateWorldMatrix(true,true);
    return Math.min(this.feet[1].paw.getWorldPosition(this.contactProbe).y,
      this.feet[3].paw.getWorldPosition(this.contactProbe).y);
  }
}

export async function loadSimbaRig(): Promise<SimbaRig> {
  const gltf = await new GLTFLoader().parseAsync(await fetchModelBytes(new URL('../assets/pets/simba.glb',import.meta.url).href),'');
  return new SimbaRig(gltf.scene);
}
