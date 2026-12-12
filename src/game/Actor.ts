import {POOL_PALM,cueBridgePose,cueHandRotation,alignHeldCue,heldCueMetrics} from './PoolGrip132';
import {petCarePose,twoBoneAngles} from './PetCarePose';
import {ceramicPlate,selectIndoorDish,type ServedDish} from './MealArt';
import {groveFrame} from '../shared/lakeGrove';
import {groveBasket,groveKnife,groveMushroom,disposeGroveProp} from './LakeGroveArt';
import {softCube} from './ArtKit';
import {poseSeaResident} from './SeaRig';
import type {SeaFrame} from '../shared/seaMotion';
import type {CafeItem} from '../shared/locations';
import {snowBallFrame} from '../shared/snowValley';
import { buildGardenProp, disposeGardenInstances, GARDEN_SOIL_Y } from './GardenArt';
import type { CropId, GardenWork } from '../shared/garden';
import {venueSipFrame} from '../shared/venueDrink136';
import {advanceActiveVisualClock,type ActiveVisualClock} from './FrameTiming';
import {deskHandRotation} from './DeskHandPose';
import {buildDrinkware,disposeDrinkware,glassKind,type GlassKind} from './Drinkware';
import {RESORT_PEDAL,RESORT_SAUNA_SEAT,resortPedalTarget,type ResortDrink} from '../shared/resort';
import {salonFrame,salonPose} from './SalonMotion';
import type {SalonStep} from '../shared/salon';
import {careFrame,usesCareContact} from './CareMotion';
import {seatTransfer,taskCadence,chewPulse,phoneStroke} from './MotionPolish';
import {homeRelaxationFrame144,wakeStretchFrame144,WAKE_STRETCH_SECONDS144} from './HomeRelaxation144';
import {FishingProp,buildLakeFish,disposeLakeFish} from './LakeFishingArt';
import type {LakeRod,FishCatch} from '../shared/lake';
import {venueHandFrame,type VenueGame} from '../shared/venue';
import type {ConsoleMatch} from '../shared/consoleCatalog';
import {buildGamepad,CONTROLLER_GRIP} from './GamepadArt';
import {CONSOLE_GAMES,type ConsoleGameId} from '../shared/consoleCatalog';
import { HOME_JOBS } from "../shared/jobs";
import * as THREE from 'three';
import {sleepPosture} from './SleepPosture';
import {BathPrivacy} from './BathPrivacy';
import type { CharacterId, SocialKind } from '../shared/protocol';
import type { PairMotion } from '../shared/socialLife';
import type { PetAction } from '../shared/pets';
import {HOME_DRINK_COLORS,isHomeDrink,type RecipeId,type TakeoutId} from '../shared/food';
import { kitchenMove, grillMove, helperChop, mealUtensil } from './CookingChoreography';
import { buildCharacterArt, type CharacterModel, type CharacterRig } from './CharacterArt';
import { HOME_WALK_SPEED, HOME_PLACEMENTS } from '../shared/home';
import {LoungeHose} from './LoungeHose';
import {LoungeSmoke,hookahPhase} from './LoungeSmoke';
import { activityProps } from './ActivityProps';
import { drum, finish, orb, batchRigidParts } from './ArtKit';
import type { FloorPoint } from './navigation';
import { walkStrideLength, walkPelvisDrop, walkFootTarget, walkMotionTarget } from './WalkingGait';
import { mealGesture } from './MealGesture';
import { stableElbowPlane, conversationEyeLead, conversationExpression } from './ContactMotion';
import type {VenueReaction} from '../shared/venueReactions132';
import { NEED_REACTION_DURATION, needReactionWeight, pickNeedReaction, reactionAllowed,
  type NeedReaction, type ReactionNeeds } from './NeedReactions';
import { expressiveDemeanor } from './CharacterDemeanor';
import type { EmotionId } from '../shared/emotions';
import { RESIDENT_IDLE_SECONDS, chooseResidentIdle, residentIdleAllowed, residentIdleWeight,
  residentIdleEase, residentIdleTouchWeight,
  type ResidentIdleContext, type ResidentIdleGesture } from './ResidentIdle';

type Pose = 'idle' | 'sit' | 'work' | 'sleep';
type Arrival = () => void;
type HandTargets = readonly [left: THREE.Vector3, right: THREE.Vector3, mouse?: THREE.Vector3];
type Steering = (from: FloorPoint, target: FloorPoint) => FloorPoint;
export type DomesticMotion = 'lakeGather' | 'snowTubRest'|'snowTube'|'snowSkate'|'snowAngel'|'snowPack'|'snowToss'|'garden' | 'resortSauna'|'resortSup'|'resortCatamaran'| 'salonWork'|'modeling'|'fishing' | 'venueCue'|'venueBowl'|'venueHockey'|'venueCards'|'venueJenga'| 'spaMassage' | 'spaRecline' | 'spaSwim' | 'vanity' | 'consolePlay' | import('../shared/fitness').FitnessMotion | 'dishes' | 'wash' | 'tidy' | 'tea' | 'read' | 'phone' | 'scrollPhone' | 'bedPhone144' | 'stretch' | 'music' | 'journal' | 'games' | 'chess' | 'darts' | 'pingPong' | 'badminton' | 'billiards' | 'reach' | 'chat' | 'shower' | 'bath' | 'toilet' | 'teeth' | 'watch' | 'grill' | 'washHands' | 'coffee' | 'prep';
const COUNTER_ACTIONS: ReadonlySet<DomesticMotion> = new Set([
  'dishes', 'wash', 'washHands', 'grill', 'tidy', 'coffee', 'tea', 'prep',
]);
const handAxis = new THREE.Vector3(0, -1, 0);
const forwardAxis = new THREE.Vector3(0, 0, 1);
const up = THREE.Object3D.DEFAULT_UP;
function heartShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.10);
  shape.bezierCurveTo(-0.19, 0.02, -0.24, 0.15, -0.11, 0.18);
  shape.bezierCurveTo(-0.04, 0.21, 0, 0.14, 0, 0.12);
  shape.bezierCurveTo(0, 0.14, 0.04, 0.21, 0.11, 0.18);
  shape.bezierCurveTo(0.24, 0.15, 0.19, 0.02, 0, -0.10);
  return shape;
}
const heartGeometry = new THREE.ShapeGeometry(heartShape());

export class Actor {
  readonly root = new THREE.Group();
  private readonly figure = new THREE.Group();
  private readonly leftLeg: THREE.Object3D;
  private readonly rightLeg: THREE.Object3D;
  private readonly leftArm: THREE.Object3D;
  private readonly rightArm: THREE.Object3D;
  private readonly rig: CharacterRig;
  private readonly bathPrivacy:BathPrivacy;
  bathPrivacyQA(){return this.bathPrivacy.qa();}
  suspendBathPrivacy(){this.bathPrivacy.set(false);}
  syncBathPrivacy(){const look=this.root.userData.wornLook;const bath=this.activity==='bath'||this.activity==='shower';this.bathPrivacy.set(bath||look==='sea-swim'||look==='sea-vest',bath?'bath':look==='sea-vest'?'vest':'swim');}
  private readonly figureBase = new THREE.Vector3();
  private bedPhoneAnchor144?:THREE.Vector3;
  playBedPhone144(anchor:THREE.Vector3,yaw:number){
    this.setFurniturePose('idle',anchor,yaw);this.snapFurnitureOffset();
    this.bedPhoneAnchor144=anchor.clone();this.playDomesticActivity('bedPhone144');
  }
  bedPhoneQA144(){
    if(this.activity!=='bedPhone144'||!this.bedPhoneAnchor144)return null;
    return {anchor:this.bedPhoneAnchor144.toArray(),body:this.figure.getWorldPosition(new THREE.Vector3()).toArray(),pitch:this.figure.rotation.x,head:this.rig.head.getWorldPosition(new THREE.Vector3()).toArray(),phone:this.props.phone.getWorldPosition(new THREE.Vector3()).toArray(),visible:this.props.phone.visible};
  }
  private catToyGrip?:THREE.Group;
  private catToyLine?:THREE.Line;
  private readonly catToyPalm=new THREE.Vector3();
  private readonly catToyAim=new THREE.Vector3();
  private readonly catToyTip=new THREE.Vector3();
  private readonly catToyAxis=new THREE.Vector3(0,0,1);
  private catToyKind?:import('../shared/petToys').ManualCatToy;
  manualCatToy(kind?:import('../shared/petToys').ManualCatToy,target?:THREE.Vector3,lineClear=false){
    const busy=this.isWalking()||this.pose!=='idle'||!!this.activity||!!this.gesture||!!this.partnerGesture;
    if(!kind||!target||busy){if(this.catToyGrip)this.catToyGrip.visible=false;if(this.catToyLine)this.catToyLine.visible=false;return;}
    this.faceTowards(target);
    this.root.localToWorld(this.catToyAim.set(.24,1.02,.37));this.reach(1,this.catToyAim,1,.65);
    this.handDirection.subVectors(target,this.catToyAim).normalize();this.aimHand(1,this.handDirection,1);
    if(!this.catToyGrip){const g=this.catToyGrip=new THREE.Group();g.name='Manual cat toy grip';this.root.add(g);
      for(const [name,r,length,color] of [['handle',.026,.13,0x405e60],['rod',.008,.43,0xc3a17d],['laser',.022,.115,0x495663],['reel',.036,.075,0xb48b62]] as const){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,10),finish(color,'metal'));m.name=name;m.rotation.x=Math.PI/2;m.position.z=name==='rod'?.26:0;g.add(m);}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));this.catToyLine=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xbba885}));this.catToyLine.frustumCulled=false;this.root.add(this.catToyLine);
    }
    this.catToyKind=kind;const g=this.catToyGrip,line=this.catToyLine!;
    this.rig.wrists[1].localToWorld(this.catToyPalm.set(0,-.055,0));g.position.copy(this.root.worldToLocal(this.catToyPalm));
    this.catToyAim.copy(target);this.root.worldToLocal(this.catToyAim);this.catToyAim.sub(g.position).normalize();g.quaternion.setFromUnitVectors(this.catToyAxis,this.catToyAim);
    g.visible=kind!=='bell';for(const part of g.children)part.visible=kind==='wand'?(part.name==='rod'||part.name==='handle'):kind==='laser'?part.name==='laser':part.name==='reel';
    line.visible=lineClear&&(kind==='wand'||kind==='string');if(line.visible){g.localToWorld(this.catToyTip.set(0,0,kind==='wand'?.475:.045));this.root.worldToLocal(this.catToyTip);const end=this.root.worldToLocal(this.catToyAim.copy(target));const attr=line.geometry.getAttribute('position') as THREE.BufferAttribute;attr.setXYZ(0,this.catToyTip.x,this.catToyTip.y,this.catToyTip.z);attr.setXYZ(1,(this.catToyTip.x+end.x)/2,Math.max(.04,(this.catToyTip.y+end.y)/2-.12),(this.catToyTip.z+end.z)/2);attr.setXYZ(2,end.x,end.y,end.z);attr.needsUpdate=true;}
  }
  catToyQA(){return {kind:this.catToyGrip?.visible?this.catToyKind:undefined,held:!!this.catToyGrip?.visible,line:!!this.catToyLine?.visible};}
  private clock = 0;
  private gait = 0;
  private gaitBlend = 0;
  private crouchBlend = 0;
  private readonly spoon = new THREE.Group();
  private readonly mealBite=new THREE.Mesh(orb,finish(0xc69b61,'ceramic'));
  private resortDrinkTint:number|undefined;
  private drinkware?:ReturnType<typeof buildDrinkware>;
  private heldClock?:ActiveVisualClock;
  /** A slow rendered frame must not stretch a sip/exhale beyond the server task. */
  syncHeldMotion(now:number,paused:boolean,dt=0){
    if(this.heldClock)this.activityTime=Math.max(0,advanceActiveVisualClock(this.heldClock,now,paused)-dt);
  }
  private startHeldMotion(){this.heldClock={elapsed:0,last:performance.now()};}
  hasHeldMotion(){return this.smoking||!!this.drinkware;}
  heldInspectionReady(){
    return this.hasHeldMotion()&&this.activityTime>=1&&
      (this.pose!=='sit'||this.seatBlend>.98&&this.figureBase.distanceToSquared(this.poseOffset)<.000625);
  }
  heldInspectionBounds(){
    const head=this.rig.head.getWorldPosition(new THREE.Vector3());
    // Frame the face, forearms and held prop instead of the full standing figure.
    return new THREE.Box3(head.clone().add(new THREE.Vector3(-.39,-.72,-.39)),head.clone().add(new THREE.Vector3(.39,.32,.39)));
  }
  private venueDrinkTime:number|undefined;
  private venueTableTop:number|undefined;
  private venueBaseHeight:number|undefined;
  setVenueDrinkElapsed(seconds:number,tableTop:number){this.venueDrinkTime=Math.max(0,seconds);this.venueTableTop=tableTop;}
  private glassSip=0;
  private cupSip=0;
  private glassGap=0;
  private cigaretteGap=0;
  private readonly heldPalm=new THREE.Vector3();
  private readonly heldWrist=new THREE.Vector3();
  private readonly heldQuat=new THREE.Quaternion();
  private readonly heldYaw=new THREE.Quaternion();
  private readonly heldRotation=new THREE.Quaternion();
  private readonly heldInverse=new THREE.Quaternion();
  private readonly heldGoal=new THREE.Vector3();
  private readonly heldOffset=new THREE.Vector3();
  private readonly heldMouth=new THREE.Vector3();
  private readonly heldPoint=new THREE.Vector3();
  private clearDrinkware(){if(this.drinkware){disposeDrinkware(this.drinkware);this.drinkware=undefined;}this.glassSip=0;this.glassGap=0;this.heldClock=undefined;this.venueDrinkTime=undefined;this.venueTableTop=undefined;this.venueBaseHeight=undefined;}
  private resortRestDrink=false;
  private campServing?:THREE.Group;
  playPubTableMeal(plate:THREE.Vector3,dish?:RecipeId|TakeoutId){this.playActivity('eat',plate,dish,true);this.resortRestDrink=true;}
  playResortTableMeal(plate:THREE.Vector3,dish:RecipeId){this.playActivity('eat',plate,dish,true);this.resortRestDrink=true;}
  playCampMeal(dish:ServedDish,animation:RecipeId|TakeoutId){this.playActivity('eat',new THREE.Vector3(),animation,true);this.resortRestDrink=true;const bowl=new THREE.Group();bowl.name='Held camp serving';if(dish!=='lakeSoup'&&dish!=='mushroomSoup')bowl.add(ceramicPlate());const food=new THREE.Group();food.position.y=.016;selectIndoorDish(food,dish);bowl.add(food);bowl.scale.setScalar(.78);this.rig.wrists[0].add(bowl);this.campServing=bowl;this.startHeldMotion();}
  private holdCampServing(){const g=this.campServing;if(!g||!this.pan)return;const yaw=this.root.rotation.y;const goal=this.bodyPosition(new THREE.Vector3()).add(new THREE.Vector3(-.14,.72,.37).applyAxisAngle(up,yaw));this.reach(0,goal,1,.48);this.aimHand(0,new THREE.Vector3(.05,.03,1).applyAxisAngle(up,yaw),1);this.rig.wrists[0].getWorldQuaternion(this.heldInverse).invert();g.quaternion.copy(this.heldInverse).multiply(this.heldYaw.setFromAxisAngle(up,yaw));g.position.copy(new THREE.Vector3(0,.035,.075).applyQuaternion(g.quaternion));g.updateWorldMatrix(true,false);this.pan.copy(g.localToWorld(new THREE.Vector3(0,.15,0)));}
  campServingQA(){return this.campServing?{held:true,position:this.campServing.getWorldPosition(new THREE.Vector3()).toArray(),handGap:this.campServing.getWorldPosition(new THREE.Vector3()).distanceTo(this.rig.wrists[0].getWorldPosition(new THREE.Vector3()))}:null;}
  playCampCoffee(){this.playActivity('eat',undefined,'blackTeaCup',true);this.drinkware=buildDrinkware('campMug',0x51341e);this.rig.wrists[1].add(this.drinkware.group);this.resortRestDrink=true;this.startHeldMotion();}
  playPubDrink(color:number,kind:GlassKind,foamColor?:number){this.playActivity('eat',undefined,'mintLemonade',true);this.resortDrinkTint=color;this.drinkware=buildDrinkware(kind,color,foamColor);this.rig.wrists[1].add(this.drinkware.group);this.resortRestDrink=true;this.startHeldMotion();}
  playHomeTableDrink144(recipe:RecipeId,tableTop:number){
    this.playActivity('eat',undefined,recipe,true);
    const cold=['bananaShake','berrySmoothie','orangeJuice','mintLemonade'].includes(recipe);
    const color=HOME_DRINK_COLORS[recipe]??0x9b6332;
    this.drinkware=buildDrinkware(cold?'highball':'ceramicMug',color);
    this.rig.wrists[1].add(this.drinkware.group);this.venueTableTop=tableTop;
    this.startHeldMotion();
  }
  playVenueHotDrink(color:number){this.playActivity('eat',undefined,'blackTeaCup',true);this.resortDrinkTint=color;this.drinkware=buildDrinkware('ceramicMug',color);this.rig.wrists[1].add(this.drinkware.group);this.resortRestDrink=true;this.startHeldMotion();}
  playRestDrink(color:number,hot:boolean,drink:ResortDrink){this.playResortDrink(color,hot,drink);this.resortRestDrink=true;}
  playResidentialDrink(color:number,drink:ResortDrink){
    const hot=drink==='tea'||drink==='coffee';this.playActivity('eat',undefined,hot?'blackTeaCup':'mintLemonade',true);
    this.drinkware=buildDrinkware(hot?'ceramicMug':'highball',color);this.rig.wrists[1].add(this.drinkware.group);this.resortRestDrink=true;this.startHeldMotion();
  }
  finishRestDrink(){if(this.resortRestDrink)this.finishActivity();}
  playResortDrink(color:number,hot:boolean,drink?:ResortDrink){
    this.playActivity('eat',undefined,hot?'blackTeaCup':'mintLemonade',true);this.resortDrinkTint=color;
    if(!hot&&drink){this.drinkware=buildDrinkware(glassKind(drink),color);this.rig.wrists[1].add(this.drinkware.group);this.startHeldMotion();}
  }
  /** Solve the wrist from the actual prop grip and desired mouth contact. */
  private gripHeld(group:THREE.Group,center:THREE.Vector3,rotation:THREE.Quaternion,grip:THREE.Vector3,palm:THREE.Vector3,hand:THREE.Vector3){
    this.heldYaw.setFromAxisAngle(up,this.root.rotation.y);
    this.heldQuat.setFromUnitVectors(handAxis,hand.normalize()).premultiply(this.heldYaw);
    this.heldWrist.copy(center).add(this.heldOffset.copy(grip).applyQuaternion(rotation)).sub(this.heldOffset.copy(palm).applyQuaternion(this.heldQuat));
    this.reach(1,this.heldWrist,1,.48);
    this.rig.elbows[1].getWorldQuaternion(this.heldInverse).invert();
    this.rig.wrists[1].quaternion.copy(this.heldInverse).multiply(this.heldQuat);
    this.rig.wrists[1].getWorldQuaternion(this.heldInverse).invert();
    group.quaternion.copy(this.heldInverse).multiply(rotation);
    group.position.copy(palm).sub(this.heldOffset.copy(grip).applyQuaternion(group.quaternion));
    group.updateWorldMatrix(true,false);
  }
  private animateGlass(time:number){
    const glass=this.drinkware;if(!glass)return;
    const phase=time%7.5,sip=this.venueDrinkTime!==undefined?venueSipFrame(this.venueDrinkTime,this.id):THREE.MathUtils.smoothstep(phase,1.3,2.7)*(1-THREE.MathUtils.smoothstep(phase,3.8,5.25));this.glassSip=sip;
    this.heldYaw.setFromAxisAngle(up,this.root.rotation.y);
    const venue=this.venueTableTop!==undefined;
    if(venue){
      // Match the near rim to the actual head orientation as it turns toward the partner.
      this.heldPoint.set(0,0,1).applyQuaternion(this.rig.head.getWorldQuaternion(this.heldQuat));
      const headYaw=Math.atan2(this.heldPoint.x,this.heldPoint.z),bodyYaw=this.root.rotation.y;
      const delta=Math.atan2(Math.sin(headYaw-bodyYaw),Math.cos(headYaw-bodyYaw));
      this.heldRotation.setFromAxisAngle(this.heldPoint.set(1,0,0),-.43*sip).premultiply(this.heldInverse.setFromAxisAngle(up,bodyYaw+delta*sip));
    }else this.heldRotation.setFromAxisAngle(this.heldPoint.set(1,0,0),-.47*sip).premultiply(this.heldYaw);
    this.rig.head.localToWorld(this.heldMouth.set(.012,-.132,.158));
    this.heldGoal.copy(this.heldMouth).sub(this.heldOffset.copy(glass.rim).applyQuaternion(this.heldRotation));
    this.bodyPosition(this.cupCenter).add(this.heldOffset.set(.23,.83,.31).applyQuaternion(this.heldYaw));
    if(this.venueTableTop!==undefined){
      // Seat offsets move the entire figure down: use world tabletop height, not standing body height.
      this.bodyPosition(this.cupCenter).add(this.heldOffset.set(.19,0,.47).applyQuaternion(this.heldYaw));
      this.cupCenter.y=this.venueTableTop+.025;
    }
    this.cupCenter.lerp(this.heldGoal,sip);
    this.gripHeld(glass.group,this.cupCenter,this.heldRotation,glass.grip,this.heldPalm.set(0,-.055,.027),this.handDirection.set(.10,-.8+.43*sip,.5+.18*sip));
    glass.group.visible=true;this.glassGap=glass.group.localToWorld(this.heldPoint.copy(glass.rim)).distanceTo(this.heldMouth);
    if(venue)this.venueBaseHeight=glass.group.getWorldPosition(this.heldPoint).y;
  }
  private readonly teaCup = new THREE.Group();
  private readonly cupCenter = new THREE.Vector3();
  private readonly cupHandleOffset = new THREE.Vector3();
  private readonly cupGripDirection = new THREE.Vector3();
  private readonly cupYaw = new THREE.Quaternion();

  /** The ceramic handle, not the cup center, belongs in the palm.
   * Keep the liquid horizontal and the handle facing the resident's right. */
  private gripCup(center: THREE.Vector3, alpha: number): void {
    this.cupYaw.setFromAxisAngle(up,this.root.rotation.y);
    const cold=['bananaShake','berrySmoothie','orangeJuice','mintLemonade'].includes(this.carriedDrink??(this.activity==='eat'?this.diningDish??'':''));
    this.cupHandleOffset.set(cold?.050:.051,0,0).applyQuaternion(this.cupYaw);
    this.cupGripDirection.set(0,-.5,.6).normalize().applyQuaternion(this.cupYaw);
    this.target.copy(center).add(this.cupHandleOffset).addScaledVector(this.cupGripDirection,-.055);
    this.reach(1,this.target,alpha,.42);
    this.aimHand(1,this.handDirection.copy(this.cupGripDirection),alpha);
    this.rig.wrists[1].getWorldQuaternion(this.parentRotation).invert();
    this.teaCup.quaternion.copy(this.parentRotation).multiply(this.cupYaw);
    this.teaCup.position.copy(this.cupHandleOffset).applyQuaternion(this.parentRotation).negate();
    this.teaCup.position.y-=.055;if(cold)this.teaCup.position.z+=.014;
  }
  private workCoffeeCarrying=false;
  private carriedDrink?:RecipeId;
  private workCoffeeTarget?:THREE.Vector3;
  private readonly cigarette=new THREE.Group();
  private smoking=false;
  playCigarette(){this.finishActivity();this.activityTime=0;this.smoking=true;this.startHeldMotion();}
  cigaretteQA(){return {active:this.smoking,visible:this.cigarette.visible,puffs:this.smoking?this.loungeSmoke.activePuffs:0,pose:this.pose,raise:this.smoking?hookahPhase(this.activityTime,true).raise:0,filterGap:this.smoking?this.cigaretteGap:null,elapsed:this.smoking?this.activityTime:0};}
  private readonly loungeMouthpiece=new THREE.Group();
  private readonly loungeHose=new LoungeHose();
  private readonly loungeSmoke=new LoungeSmoke();
  private readonly loungeMouth=new THREE.Vector3();
  private readonly loungeForward=new THREE.Vector3();
  private readonly loungeGrip=new THREE.Vector3();
  private readonly loungeAxis=new THREE.Vector3();
  private readonly loungeRotation=new THREE.Quaternion();
  hookahQA(){const visible=this.loungeMouthpiece.visible,phase=this.partnerGesture?.motion==='yardHookah'?hookahPhase(this.partnerGesture.time,this.partnerGesture.leads):null;return {visible,puffs:this.loungeSmoke.activePuffs,raise:phase?.raise??0,tipGap:visible?this.loungeMouthpiece.localToWorld(new THREE.Vector3(0,0,.1395)).distanceTo(this.loungeMouth):null};}
  private readonly hoseLowA=new THREE.Vector3();
  private readonly hoseLowB=new THREE.Vector3();
  private readonly hoseStart=new THREE.Vector3();
  private readonly hoseEnd=new THREE.Vector3();
  private readonly dirtyPlate: THREE.Mesh;
  private readonly foodContainer = new THREE.Group();
  private readonly selectionRing: THREE.Mesh;
  private readonly heart: THREE.Mesh;
  private waypoints: THREE.Vector3[] = [];
  private pathSpeed=HOME_WALK_SPEED;
  private callback: Arrival | null = null;
  private pose: Pose = 'idle';
  private restTime=0;
  private homeRelaxation144=false;
  private homeRelaxationSeconds144=0;
  private wakeStretch144:number|null=null;
  beginWakeStretch144(){if(this.pose==='idle'&&!this.activity&&!this.waypoints.length&&!this.partnerGesture&&!this.gesture){this.wakeStretch144=0;this.idleGesture=null;this.idleCooldown=6;}}
  wakeStretchQA144(){return this.wakeStretch144;}
  setHomeRelaxation144(active:boolean){this.homeRelaxation144=active;}
  private gesture: SocialKind | null = null;
  private gestureTime = 0;
  private arenaTargetPose?:{kind:'darts'|'gallery'|'archery';active:boolean;draw:number;pulse:number};
  beginArenaTarget(kind:'darts'|'gallery'|'archery',anchor:THREE.Vector3){this.setFurniturePose('idle',anchor,Math.PI);this.snapFurnitureOffset();this.arenaTargetPose={kind,active:false,draw:0,pulse:0};const g=new THREE.Group();g.name='arena-held-'+kind;const part=(size:[number,number,number],pos:[number,number,number],color:number,ball=false)=>{const m=new THREE.Mesh(ball?orb:drum,finish(color,'fabric'));m.scale.set(...size);m.position.set(...pos);g.add(m);return m;};if(kind==='archery'){for(let i=0;i<8;i++){const a=(i/8-.5)*Math.PI,b=((i+1)/8-.5)*Math.PI,from=new THREE.Vector3(0,.39*Math.sin(a),.16*Math.cos(a)),to=new THREE.Vector3(0,.39*Math.sin(b),.16*Math.cos(b));const m=part([.024,from.distanceTo(to),.024],[0,0,0],0xc99a58);m.position.copy(from.clone().add(to).multiplyScalar(.5));m.quaternion.setFromUnitVectors(up,to.sub(from).normalize());}for(const n of ['upper','lower'])part([.006,1,.006],[0,0,0],0xf1dfb6).name=n;}else if(kind==='darts'){const shaft=part([.018,.16,.018],[0,0,.08],0xd4c9a6);shaft.rotation.x=Math.PI/2;part([.041,.055,.041],[0,0,.025],0x64b7d2);}else{part([.085,.15,.085],[0,-.045,0],0x34596d);const head=part([.075,.16,.075],[0,.02,.055],0x67c7c7);head.rotation.x=Math.PI/2;part([.055,.055,.055],[0,.02,.145],0xe8c479,true);}g.visible=false;this.figure.add(g);this.venueProp=g;}
  syncArenaTarget(active:boolean,draw:number,release:boolean){const p=this.arenaTargetPose;if(!p)return;p.active=active;p.draw=THREE.MathUtils.clamp(draw,0,1);if(release)p.pulse=.42;}
  private gladPose?:{anchor:THREE.Vector3;side:number;balance:number;move:import('../shared/arenaGladiator').ArenaMove|null;fallen:boolean};
  beginArenaGladiator(anchor:THREE.Vector3){const side=this.id==='vlad'?-1:1;this.setFurniturePose('idle',anchor,-side*Math.PI/2);this.snapFurnitureOffset();this.gladPose={anchor:anchor.clone(),side,balance:100,move:null,fallen:false};const g=new THREE.Group(),color=this.id==='vlad'?0x71b9e0:0xe697a5;const grip=new THREE.Mesh(drum,finish(0x435361,'fabric'));grip.scale.set(.055,.24,.055);g.add(grip);const pad=new THREE.Mesh(drum,finish(color,'fabric'));pad.scale.set(.15,.43,.15);pad.position.y=.30;g.add(pad);const cap=new THREE.Mesh(orb,finish(color,'fabric'));cap.scale.set(.15,.15,.15);cap.position.y=.52;g.add(cap);g.rotation.x=Math.PI/2;g.position.set(0,-.045,.04);this.rig.wrists[1].add(g);this.venueProp=g;}
  syncArenaGladiator(balance:number,move:import('../shared/arenaGladiator').ArenaMove|null,fallen:boolean){const p=this.gladPose;if(!p)return;p.balance=balance;p.move=move;p.fallen=fallen;const anchor=p.anchor.clone();if(fallen){anchor.x+=p.side*.93;anchor.y=.35;}this.poseOffset.copy(anchor.sub(this.root.position).applyAxisAngle(up,-this.root.rotation.y));if(this.venueProp){this.venueProp.visible=!fallen;this.venueProp.rotation.x=move==='bump'?Math.PI*.82:move==='guard'?Math.PI*.32:Math.PI/2;}}
  private arenaDancePulse:{lane:number;time:number}|null=null;
  private arenaDanceMode=false;
  playArenaDanceStep(lane:number){if(!Number.isInteger(lane)||lane<0||lane>3)return;this.arenaDanceMode=true;this.arenaDancePulse={lane,time:0};this.playPartnerGesture('dance',true);}
  private partnerGesture: { motion:PairMotion; leads:boolean; target?:THREE.Vector3; partner?:Actor; time:number }|null=null;
  private activity: 'cook' | 'eat' | Exclude<PetAction, 'buyFood'> | DomesticMotion | null = null;
  private activityTime = 0;
  private venueFrame?:{reaction?:VenueReaction;game:VenueGame;center:FloorPoint;t:number;match:ConsoleMatch;guest?:boolean;groupHand?:{x:number;y:number;z:number;reach:boolean;aim?:{x:number;z:number};stroke?:number;bridgeBack?:number;table?:boolean;body?:{x:number;z:number;yaw:number;moving:boolean}}};
  private venueProp?:THREE.Group;
  private fishing?:FishingProp;
  private resortPaddle?:THREE.Group;
  private clearResortPaddle(){if(this.resortPaddle){this.resortPaddle.removeFromParent();this.resortPaddle=undefined;}}
  private resortPedalTime=0;
  resortCraftStage(walking:boolean,pedalTime=0){this.resortPedalTime=pedalTime;if(this.activity==='resortCatamaran')this.pose=walking?'idle':'sit';if(this.resortPaddle)this.resortPaddle.visible=!walking;}
  resortContactQA(){return {paddleTip:this.resortPaddle?.visible?this.resortPaddle.localToWorld(new THREE.Vector3(0,-1.255,0)).toArray():null,whisk:this.activity==='resortSauna'&&this.venueProp?.visible===true,ankles:this.rig.ankles.map(a=>a.getWorldPosition(new THREE.Vector3()).toArray())};}
  private snowSkating=false;
  private snowDogPlaying=false;
  private snowPlayClock?:{elapsed:number;paired:boolean};
  snowPlayTime(elapsed:number,paired:boolean){this.snowPlayClock={elapsed,paired};}
  private tubeSpill=0;
  snowTubeSpill(value:number){this.tubeSpill=value;}
  snowTubeStage(seated:boolean){this.pose=seated?'sit':'idle';}
  snowSkateStage(active:boolean){this.snowSkating=active;}
  private seaGear?:THREE.Group[];
  private seaTank?:THREE.Group;
  private seaSnorkel?:THREE.Object3D;
  private seaRegulator?:THREE.Group;
  private tanMaterials?:Map<THREE.MeshStandardMaterial,THREE.Color>;
  private tanAmount=-1;
  setSeaTan(amount:number){
    const value=Math.round(amount);
    if(value===this.tanAmount)return;
    const previous=this.tanAmount;
    this.tanAmount=value;
    if(value<=0&&previous<0)return;
    if(!this.tanMaterials){
      this.tanMaterials=new Map();
      const colors=this.tanMaterials;
      this.figure.traverse(o=>{
        if(!(o instanceof THREE.Mesh)||Array.isArray(o.material)||!(o.material instanceof THREE.MeshStandardMaterial)||
          !/^(Complexion|Skin and trim)/.test(o.material.name))return;
        const material=o.material.clone();o.material=material;colors.set(material,material.color.clone());
      });
    }
    const tone=new THREE.Color(0xbf885e);
    for(const [material,base] of this.tanMaterials)material.color.copy(base).lerp(tone,value*.0047);
  }
  setSeaEquipment(enabled:boolean,scuba=false){
    if(enabled&&!this.seaGear){
      const mask=new THREE.Group(),strap=new THREE.Mesh(softCube,finish(0x28555e));
      strap.scale.set(.232,.058,.143);strap.position.set(0,.042,.101);mask.add(strap);
      const lens=new THREE.Mesh(softCube,finish(0x80b6bc,'ceramic'));
      lens.scale.set(.168,.050,.036);lens.position.set(0,.044,.182);mask.add(lens);
      const tube=new THREE.Mesh(drum,finish(0xd88456,'ceramic'));
      tube.scale.set(.018,.285,.019);tube.position.set(.13,.135,.105);tube.rotation.z=-.16;mask.add(tube);this.seaSnorkel=tube;
      this.rig.head.add(mask);
      const fins=this.rig.ankles.map(ankle=>{
        const g=new THREE.Group(),sole=new THREE.Mesh(softCube,finish(0x397d82,'ceramic'));
        sole.scale.set(.153,.038,.391);sole.position.set(0,-.038,.171);g.add(sole);ankle.add(g);return g;
      });
      this.seaGear=[mask,...fins];
      const tank=new THREE.Group(),upper=this.rig.head.position.y-.36,center=upper-.26;
      const add=(g:THREE.Object3D,geom:THREE.BufferGeometry,col:number,at:number[],scale:number[])=>{const m=new THREE.Mesh(geom,finish(col,'ceramic'));m.position.set(at[0],at[1],at[2]);m.scale.set(scale[0],scale[1],scale[2]);g.add(m);return m;};
      add(tank,drum,0xaab8b7,[0,center,-.195],[.10,.43,.10]);
      add(tank,orb,0xc3cfcc,[0,center+.215,-.195],[.10,.075,.10]);
      add(tank,orb,0x35474a,[0,center-.215,-.195],[.10,.045,.10]);
      add(tank,softCube,0x2d464c,[0,center-.06,-.13],[.28,.085,.24]);
      add(tank,softCube,0x2d464c,[0,center+.12,-.13],[.28,.065,.24]);
      for(const side of [-1,1]){add(tank,softCube,0x2d464c,[side*.125,upper-.14,.09],[.056,.29,.034]);add(tank,softCube,0x2d464c,[side*.125,upper+.01,-.025],[.055,.055,.23]);}
      add(tank,drum,0x37484e,[0,center+.30,-.195],[.028,.09,.028]);
      this.rig.chest.add(tank);this.seaTank=tank;
      const reg=new THREE.Group();add(reg,softCube,0x30454a,[0,-.045,.154],[.090,.054,.072]);add(reg,drum,0xa5b5b3,[0,-.045,.194],[.031,.02,.031]).rotation.x=Math.PI/2;
      this.rig.head.add(reg);this.seaRegulator=reg;
    }
    for(const item of this.seaGear??[])item.visible=enabled;
    if(this.seaTank)this.seaTank.visible=enabled&&scuba;
    if(this.seaRegulator)this.seaRegulator.visible=enabled&&scuba;
    if(this.seaSnorkel)this.seaSnorkel.visible=enabled&&!scuba;
  }
  poseSea(frame:SeaFrame,seconds:number,style?:number){
    poseSeaResident(this.figure,this.rig,{leftArm:this.leftArm,rightArm:this.rightArm,leftLeg:this.leftLeg,rightLeg:this.rightLeg},frame,seconds,style);
    this.bathPrivacy.update();
  }
  seaSip(seconds:number){this.figure.updateMatrixWorld(true);this.animateGlass(seconds);}
  seaBoardSupport(point:THREE.Vector3,amount:number){
    this.figure.updateMatrixWorld(true);
    const feet=this.rig.ankles.map(a=>a.getWorldPosition(new THREE.Vector3()));
    const center=feet[0].add(feet[1]).multiplyScalar(.5);
    const correction=this.root.worldToLocal(point.clone()).sub(this.root.worldToLocal(center));
    this.figure.position.addScaledVector(correction.clampLength(0,.72),amount);
    this.figure.updateMatrixWorld(true);
  }
  snowLinkHand(hand:0|1,contact:THREE.Vector3){this.reachPartnerPalm(hand,contact,1,0);}
  snowPalm(hand:0|1,target:THREE.Vector3){return this.rig.wrists[hand].localToWorld(target.set(0,-.055,0));}
  snowShoulder(hand:0|1,target:THREE.Vector3){return (hand===0?this.leftArm:this.rightArm).getWorldPosition(target);}
  skiAnkle(index:number,target:THREE.Vector3){return this.rig.ankles[index].getWorldPosition(target);}
  /** The visible support blade, not the navigation root, defines skate height.
   * Correct only the visible figure after its normal IK update. */
  snowIceSupport(ankleHeight:number){
    const y=Math.min(this.rig.ankles[0].getWorldPosition(this.toolTip).y,this.rig.ankles[1].getWorldPosition(this.toolSurface).y);
    this.figure.position.y+=THREE.MathUtils.clamp(ankleHeight-y,-.18,.18);
    this.figure.updateMatrixWorld(true);
  }
  resortSeatOffset(top:number){return top-(this.rig.waistY-.035);}
  private catchProp?:THREE.Group;
  private catchKey='';
  showLakeCatch(fish?:FishCatch){const key=fish?fish.species+':'+fish.grams:'';if(key===this.catchKey)return;this.catchKey=key;if(this.catchProp){disposeLakeFish(this.catchProp);this.catchProp=undefined;}if(fish){const g=buildLakeFish(fish.species);g.scale.setScalar(Math.min(1.7,.74+Math.sqrt(fish.grams/1000)*.24));g.rotation.z=Math.PI/2;g.position.set(.03,-.12,.025);this.rig.wrists[1].add(g);this.catchProp=g;}}
  playFishing(kind:LakeRod){this.playDomesticActivity('fishing');this.fishing=new FishingProp(kind);this.root.add(this.fishing.group);}
  private clearFishing(){this.fishing?.dispose();this.fishing=undefined;}
  private groveProps?:{basket:THREE.Group;knife:THREE.Group;mushroom:THREE.Group;species:string};
  private clearGroveProps(){if(this.groveProps){for(const p of [this.groveProps.basket,this.groveProps.knife,this.groveProps.mushroom])disposeGroveProp(p);this.groveProps=undefined;}}
  playLakeGather(){this.playDomesticActivity('lakeGather');const basket=groveBasket(this.id),knife=groveKnife(),mushroom=groveMushroom('porcini',.65);basket.name='Held mushroom basket';mushroom.visible=false;this.rig.wrists[0].add(basket);this.rig.wrists[1].add(knife,mushroom);knife.position.set(.01,-.05,.035);mushroom.position.set(.01,-.065,.04);this.groveProps={basket,knife,mushroom,species:'porcini'};this.startHeldMotion();}
  poseLakeGather(){const props=this.groveProps;if(!props||this.activity!=='lakeGather')return;const f=groveFrame(this.id,this.activityTime);
    if(f.crouch>.01){this.figure.updateMatrixWorld(true);this.reach(1,new THREE.Vector3(f.x,.14+.43*(1-f.reach),f.z-.31),f.reach,.35);}
    this.figure.updateMatrixWorld(true);const body=this.bodyPosition(new THREE.Vector3()),yaw=this.root.rotation.y;const basketGoal=new THREE.Vector3(-.25,.78-.28*f.crouch,.20).applyAxisAngle(up,yaw).add(body);this.reach(0,basketGoal,1,.48);this.aimHand(0,new THREE.Vector3(0,-1,.12).applyAxisAngle(up,yaw),1);
    this.rig.wrists[0].getWorldQuaternion(this.heldInverse).invert();props.basket.quaternion.copy(this.heldInverse).multiply(this.heldYaw.setFromAxisAngle(up,yaw));props.basket.position.set(0,-.05,0);
    if(f.deposit>.02){const goal=props.basket.localToWorld(new THREE.Vector3(0,.01,0));this.reach(1,goal,f.deposit,.44);}
    const contents=props.basket.getObjectByName('Basket contents')!;contents.children.forEach((m,i)=>m.visible=i<f.found);
    if(props.species!==f.species){disposeGroveProp(props.mushroom);props.mushroom=groveMushroom(f.species,.65);props.mushroom.position.set(.01,-.065,.04);this.rig.wrists[1].add(props.mushroom);props.species=f.species;}
    props.mushroom.visible=f.cut&&f.found===f.index;props.knife.visible=!props.mushroom.visible;
  }
  private clearVenueProp(){this.campServing?.removeFromParent();this.campServing=undefined;this.clearGroveProps();this.clearResortPaddle();this.clearFishing();this.venueFrame=undefined;if(this.venueProp){this.venueProp.traverse(o=>{if(o instanceof THREE.Mesh&&o.geometry!==orb&&o.geometry!==drum)o.geometry.dispose();});this.venueProp.removeFromParent();this.venueProp=undefined;}}
  setVenueFrame(game:VenueGame,center:FloorPoint,t:number,match:ConsoleMatch,guest=false,groupHand?:{x:number;y:number;z:number;reach:boolean;aim?:{x:number;z:number};stroke?:number;bridgeBack?:number;table?:boolean;body?:{x:number;z:number;yaw:number;moving:boolean}},reaction?:VenueReaction){this.venueFrame={game,center,t,match,guest,groupHand,reaction};if(game==='venueBilliards'&&groupHand?.body){const b=groupHand.body;this.updateWaterAnchor(new THREE.Vector3(center.x+b.x,0,center.z+b.z),b.yaw,b.moving);}if(groupHand&&game==='venueBowling')this.poseOffset.set(center.x+groupHand.x-this.root.position.x,-this.root.position.y,center.z+4.22-this.root.position.z).applyAxisAngle(up,-this.root.rotation.y);if(guest&&game==='venueHockey'){const p=venueHandFrame(game,this.id,t,match);this.poseOffset.set(center.x+p.x*.75-this.root.position.x,-this.root.position.y,center.z+(this.id==='vlad'?-1:1)*1.51-this.root.position.z).applyAxisAngle(up,-this.root.rotation.y);}}
  private gymDumbbells?:THREE.Group[];
  private gamepads?:Record<string,THREE.Group>;
  private activePad?:THREE.Group;
  private activeConsoleGame?:ConsoleGameId;
  private homeBeauty?:{head:THREE.Vector3;kind:import('../shared/homeBeauty140').HomeBeautyKind;yaw:number};
  private salonStep?:SalonStep;
  private salonContactError:number|null=null;
  salonQA(){return {step:this.salonStep,error:this.salonContactError,tool:this.homeBeauty?.kind==='makeup'?'brush':this.salonStep?salonFrame(this.salonStep,this.activityTime).tool:undefined,held:!!this.vanityProp?.visible};}
  playSalon(step:SalonStep,elapsed=0,home?:{anchor:THREE.Vector3;yaw:number;head:THREE.Vector3;kind:import('../shared/homeBeauty140').HomeBeautyKind}){
    const p=salonPose(step==='salonWash');this.setFurniturePose('idle',home?.anchor??new THREE.Vector3(p.stylist.x,p.stylist.y,p.stylist.z),home?.yaw??p.yaw);this.snapFurnitureOffset();this.playDomesticActivity('salonWork');this.salonStep=step;this.activityTime=Math.max(0,elapsed);if(home)this.homeBeauty={head:home.head.clone(),kind:home.kind,yaw:home.yaw};
    const g=new THREE.Group();g.name='Held salon tools';const tool=(name:string)=>{const a=new THREE.Group();a.name=name;g.add(a);return a;};const brush=tool('brush'),dryer=tool('dryer');
    const box=(parent:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),finish(color,'wood'));m.position.set(x,y,z);parent.add(m);};
    box(brush,.022,.085,.023,0,-.025,0,0x765d51);box(brush,.057,.065,.024,0,-.098,0,0xb99885);for(let i=0;i<5;i++)box(brush,.005,.033,.016,(i-2)*.010,-.139,0,0x56504b);
    box(dryer,.045,.093,.047,0,-.035,0,0xb392a0);box(dryer,.055,.077,.050,0,-.101,0,0x9b758b);box(dryer,.040,.035,.038,0,-.155,0,0x5c505b);box(dryer,.028,.05,.024,.038,-.100,0,0x6d5965);
    if(home?.kind==='makeup'){for(const c of [...brush.children]){if(c instanceof THREE.Mesh)c.geometry.dispose();c.removeFromParent();}box(brush,.014,.105,.014,0,-.045,0,0x76505c);box(brush,.022,.035,.022,0,-.115,0,0xb6a18b);box(brush,.034,.025,.025,0,-.145,0,0x98756c);}
    brush.visible=dryer.visible=false;g.visible=false;this.rig.wrists[1].add(g);this.vanityProp=g;
  }
  syncHomeBeauty(head:THREE.Vector3,seconds:number){if(!this.homeBeauty)return;this.homeBeauty.head.copy(head);this.activityTime=Math.max(0,seconds);this.animateSalon();}
  syncSalonElapsed(seconds:number){if(this.salonStep&&Number.isFinite(seconds))this.activityTime=Math.max(0,seconds);}
  private animateSalon(){
    if(!this.salonStep)return;const f=salonFrame(this.salonStep,this.activityTime),prop=this.vanityProp,home=this.homeBeauty;this.salonContactError=0;if(home?.kind==='makeup')f.tool='brush';
    if(prop){prop.visible=f.tool!=='hands';for(const c of prop.children)c.visible=c.name===f.tool;}
    const wash=this.salonStep==='salonWash';
    for(const hand of [0,1] as const){const p=hand===0?f.left:f.right,bare=hand===0||f.tool==='hands',offset=bare?.055:f.tool==='brush'?.155:.173;
      this.careGoal.set(p.x,p.y,p.z);
      if(home){const ref=salonPose(false).head;this.careGoal.sub(this.target.set(ref.x,ref.y,ref.z)).applyAxisAngle(up,home.yaw).add(home.head);if(home.kind==='makeup'){this.careGoal.copy(home.head).add(this.target.set(hand===0?.025:-.092,hand===0?-.09:-.045+.023*Math.sin(this.activityTime*3),hand===0?-.09:-.067));}}
      if(bare){
        // Palm surface follows the hair; the fingers stroke down the back
        // of the head rather than stabbing straight into the scalp.
        this.toolAxis.set(hand===0?.12:-.12,wash?-.32:-.72,wash?1:.70).normalize();if(home)this.toolAxis.applyAxisAngle(up,home.yaw);
        this.careDirection.copy(this.toolAxis).negate();
        this.basisZ.set(0,wash?-1:0,wash?0:1);if(home)this.basisZ.applyAxisAngle(up,home.yaw);
        this.basisZ.addScaledVector(this.careDirection,-this.basisZ.dot(this.careDirection)).normalize();
        this.basisX.crossVectors(this.careDirection,this.basisZ).normalize();
        this.toolHandRotation.setFromRotationMatrix(this.rotationBasis.makeBasis(this.basisX,this.careDirection,this.basisZ));
        this.target.copy(this.careGoal).sub(this.toolOffset.set(0,-offset,.018).applyQuaternion(this.toolHandRotation));
        this.reach(hand,this.target,1,.48);
        this.rig.elbows[hand].getWorldQuaternion(this.parentRotation).invert();
        this.rig.wrists[hand].quaternion.copy(this.parentRotation).multiply(this.toolHandRotation);
      }else{
        this.toolAxis.set(-.12,-.17,1).normalize();if(home)this.toolAxis.applyAxisAngle(up,home.yaw);this.target.copy(this.careGoal).addScaledVector(this.toolAxis,-offset);
        this.reach(hand,this.target,1,.48);this.aimHand(hand,this.handDirection.copy(this.toolAxis),1);
      }
      this.rig.wrists[hand].updateWorldMatrix(true,false);
      this.salonContactError=Math.max(this.salonContactError,this.rig.wrists[hand].localToWorld(this.toolTip.set(0,-offset,bare?.018:0)).distanceTo(this.careGoal));
    }
  }
  private vanityKind?:import('../shared/vanity').CareId;
  private vanityProp?:THREE.Group;
  private hairTreatmentFoam?:THREE.InstancedMesh;
  private careContactError:number|null=null;
  private readonly careGoal=new THREE.Vector3();
  private readonly careDirection=new THREE.Vector3();
  drinkQA(){return {glass:this.drinkware?.kind??null,sip:this.drinkware?this.glassSip:this.cupSip,rimGap:this.drinkware?this.glassGap:null,tableGap:this.venueBaseHeight!==undefined&&this.venueTableTop!==undefined?this.venueBaseHeight-this.venueTableTop:null,glassVisible:this.drinkware?.group.visible??false,visible:this.teaCup.visible||!!this.drinkware?.group.visible,cold:this.teaCup.getObjectByName('Cold glass')?.visible??false,liquid:this.drinkware?.fluid.material.color.getHex()??(this.teaCup.getObjectByName('Drink liquid') as THREE.Mesh<THREE.CircleGeometry,THREE.MeshStandardMaterial>)?.material.color.getHex()};}
  careQA(){return {gift:this.vanityProp?.name.startsWith('Gift ')?{id:this.vanityProp.name.slice(5),visible:this.vanityProp.visible,elapsed:this.partnerGesture?.time??0}:null,id:this.vanityKind??null,phase:this.vanityKind?careFrame(this.vanityKind,this.activityTime).phase:null,elapsed:this.activityTime,prop:this.vanityProp?.visible??false,children:this.vanityProp?.visible?this.vanityProp.children.filter(c=>c.visible).map(c=>c.name):[],error:this.careContactError,blend:this.vanityKind?careFrame(this.vanityKind,this.activityTime).blend:0};}
  syncGiftElapsed(seconds:number){if(this.partnerGesture&&['gift','holidayCelebrate','holidayDecorate'].includes(this.partnerGesture.motion)&&Number.isFinite(seconds))this.partnerGesture.time=Math.max(0,seconds);}
  syncSanitaryElapsed(seconds:number){if((this.activity==='washHands'||this.activity==='wash'||this.activity==='teeth')&&Number.isFinite(seconds))this.activityTime=Math.max(this.activityTime,seconds,0);}
  syncCareElapsed(seconds:number){if(this.vanityKind&&Number.isFinite(seconds))this.activityTime=Math.max(0,seconds);}
  bathBombSample(point:THREE.Vector3):number|null{
    if(this.activity!=='bath'||!this.vanityKind?.startsWith('bath')||this.vanityKind.startsWith('bathHair')||!this.vanityProp)return null;
    this.vanityProp.getWorldPosition(point);return this.activityTime;
  }
  playBathCare(id:import('../shared/vanity').CareId){
    this.playDomesticActivity('bath');this.vanityKind=id;
    const g=new THREE.Group();g.name='Held bath care';const bomb=new THREE.Mesh(new THREE.IcosahedronGeometry(.042,1),finish(id==='bathLavender'?0xc2a5ed:id==='bathRose'?0xe8a3c2:0xf0dfc3,'wood'));
    bomb.name='bomb';if(id.startsWith('bathHair')){bomb.geometry.dispose();const bottle=new THREE.Mesh(new THREE.CylinderGeometry(.026,.028,.09,12),finish(0xb6d4c6,'ceramic'));bottle.name='shampoo';bottle.position.y=-.02;g.add(bottle);
      const foam=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),finish(id==='bathHairWash'?0xf7f6ef:0xf0dfcf,'ceramic'),14),dummy=new THREE.Object3D();foam.name='Hair treatment foam';for(let i=0;i<14;i++){const angle=i*2.39996;dummy.position.set(Math.sin(angle)*(.08+(i%3)*.035),.104+(i%4)*.027,-.035+Math.cos(angle)*.10);const r=.014+(i%4)*.004;dummy.scale.set(r,r*.68,r);dummy.updateMatrix();foam.setMatrixAt(i,dummy.matrix);}foam.visible=false;this.rig.head.add(foam);this.hairTreatmentFoam=foam;}else g.add(bomb);
    if(id==='bathShave'||id==='bathRitual'){const razor=new THREE.Group();razor.name='razor';const handle=new THREE.Mesh(new THREE.BoxGeometry(.018,.083,.019),finish(0xd590b4,'wood'));handle.position.y=-.03;razor.add(handle);const head=new THREE.Mesh(new THREE.BoxGeometry(.05,.016,.026),finish(0xc9d2d7,'wood'));head.position.y=-.077;razor.add(head);razor.visible=false;g.add(razor);}
    if(id==='bathMilk'||id==='bathRitual'){const cream=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,.06,12),finish(0xf1dfcb,'wood'));cream.name='cream';cream.visible=false;g.add(cream);}
    g.position.set(0,-.025,.018);this.rig.wrists[1].add(g);this.vanityProp=g;
  }
  playVanity(id:import('../shared/vanity').CareId){
    this.playDomesticActivity('vanity');this.vanityKind=id;
    const g=new THREE.Group();g.name='Held vanity care';const add=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),finish(color,'wood'));m.position.set(x,y,z);g.add(m);};
    if(['brush','style','fancy','vladStyle'].includes(id)){add(.025,.105,.025,0,-.025,0,0x855845);add(.06,.075,.035,0,-.105,0,0xc89087);for(let i=0;i<4;i++)add(.008,.035,.009,(i-1.5)*.014,-.105,.024,0x6e4b40);}
    else if(id==='hairDry'){add(.083,.030,.037,.026,-.019,0,0x80617e);add(.052,.105,.054,0,-.053,0,0xad83a8);add(.033,.035,.036,0,-.115,0,0x4c414c);}
    else if(id==='hairStraight'){for(const x of [-.013,.013]){add(.021,.15,.025,x,-.07,0,0x3e3745);add(.009,.09,.024,x*.45,-.099,0,0xd4bac0);}}
    else if(id==='hairCurl'){add(.034,.085,.033,0,-.025,0,0x8e627e);add(.024,.135,.024,0,-.128,0,0xb7b5b4);add(.028,.017,.028,0,-.203,0,0x514552);}
    else if(id==='vladShave'){add(.022,.105,.026,0,-.035,0,0x34404b);add(.052,.02,.027,0,-.094,0,0xb9c6cf);}
    else if(id==='perfume'||id==='vladPerfume'){add(.065,.085,.042,0,-.035,0,0xd9a8b4);add(.028,.026,.025,0,.02,0,0xc5a36c);}
    else if(id==='serum'){add(.036,.077,.035,0,-.03,0,0x94b3aa);add(.02,.035,.02,0,.026,0,0xe8e0d1);}
    else if(id==='lipCare'){add(.019,.065,.019,0,-.027,0,0xd18d9f);add(.015,.019,.015,0,-.068,0,0xe4b3b0);}
    else if(id==='handCream'){add(.035,.09,.024,0,-.03,0,0xd6e8df);add(.027,.018,.021,0,-.079,0,0xeff4e9);}
    else if(['skin','hydrate','faceMask'].includes(id)){add(.055,.047,.055,0,-.03,0,0xf5e6d9);add(.06,.017,.06,0,.001,0,0xbc997a);}
    else{add(.018,.09,.018,0,-.03,0,0x825561);add(.043,.045,.035,0,-.095,0,0xd9b3a4);}
    g.position.set(0,-.025,.018);this.rig.wrists[1].add(g);this.vanityProp=g;
  }
  playGift(id:string,leads:boolean,target:THREE.Vector3){
    this.clearVanity();this.playPartnerGesture('gift',leads,target);const g=new THREE.Group();g.name='Gift '+id;
    const part=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),finish(color,'wood'));m.position.set(x,y,z);g.add(m);};
    const round=(rx:number,ry:number,rz:number,x:number,y:number,z:number,color:number)=>{const m=new THREE.Mesh(orb.clone(),finish(color,'fabric'));m.scale.set(rx,ry,rz);m.position.set(x,y,z);g.add(m);};
    if(['giftFlowers','giftRoses','giftTulips'].includes(id)){
      const color=id==='giftRoses'?0xb92f48:id==='giftTulips'?0xf1ba59:0xd56d8c;
      part(.10,.19,.09,0,-.055,0,0xd7bd9d);
      for(let i=0;i<5;i++){const x=(i-2)*.037;part(.012,.16,.012,x,.03,0,0x527b47);round(.036,.039,.034,x,.12+Math.abs(i-2)*.012,0,color);if(id==='giftRoses')round(.019,.023,.019,x,.146+Math.abs(i-2)*.012,.003,0xe36f79);}
    }else if(id==='giftBear'){
      round(.085,.10,.055,0,-.045,0,0xb9855c);round(.065,.059,.055,0,.083,0,0xc79970);
      for(const side of [-1,1]){round(.027,.027,.02,side*.052,.13,0,0xb9855c);round(.032,.056,.03,side*.082,-.022,0,0xb9855c);round(.04,.04,.04,side*.044,-.12,.025,0xb9855c);round(.007,.009,.006,side*.023,.09,.05,0x302722);}
      round(.029,.02,.018,0,.064,.05,0xe9c5a0);round(.009,.007,.006,0,.071,.066,0x493326);
    }else if(id==='giftCard'){
      part(.13,.006,.095,0,-.043,.025,0xf2e5d4);part(.09,.008,.062,0,-.035,.025,0xd49b9d);
    }else if(id==='giftPerfume'){
      part(.085,.115,.065,0,-.015,0,0xb78d9e);part(.046,.032,.045,0,.058,0,0xd7bd85);part(.045,.043,.005,0,-.013,.035,0xf4e5cf);
    }else if(id==='giftBracelet'){
      part(.104,.047,.093,0,-.05,0,0x485d62);part(.109,.015,.096,0,-.017,0,0x77969a);part(.02,.017,.098,0,-.015,0,0xe7d2a4);
    }else{
      const color=id==='giftCare'?0x9aa99a:id==='giftDesserts'?0xe1bcb1:0x954a42;
      part(.16,.085,.13,0,-.055,0,color);part(.025,.089,.136,0,-.055,0,0xe8c37c);part(.164,.089,.025,0,-.055,0,0xe8c37c);
    }
    g.visible=leads;g.position.set(0,-.045,.025);this.rig.wrists[this.id==='vlad'?1:0].add(g);this.vanityProp=g;
  }
  holidayPropQA(){const g=this.vanityProp;return g?.name.startsWith('Holiday ')?{id:g.name.slice(8),elapsed:this.partnerGesture?.time??0,particles:g.children.filter(c=>c.name==='holiday-particle'&&c.visible).length}:null;}
  playHolidayProp(id:string,leads:boolean){
    this.clearVanity();
    const celebrate=id==='holiday:poppers'||id==='holiday:sparklers',spark=id==='holiday:sparklers';
    this.playPartnerGesture(celebrate?'holidayCelebrate':'holidayDecorate',leads);
    const g=new THREE.Group();g.name='Holiday '+id;
    const add=(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number)=>{
      const mesh=new THREE.Mesh<THREE.BufferGeometry,THREE.Material>(geo,finish(color,'metal'));mesh.position.set(x,y,z);g.add(mesh);return mesh;
    };
    if(celebrate){
      add(new THREE.CylinderGeometry(spark?.004:.025,spark?.004:.022,spark?.25:.14,8),spark?0x777777:0xbb4664,0,.065,.025);
      if(!spark)for(let i=0;i<3;i++)add(new THREE.CylinderGeometry(.026,.026,.008,8),0xeac16d,0,.02+i*.045,.025);
      for(let i=0;i<12;i++){
                const p=add(new THREE.BoxGeometry(spark?.018:.036,spark?.018:.020,spark?.012:.009),spark?(i%2?0xffd685:0xfff6d4):[0xe16e8a,0xe6b953,0x77ae9f,0x93a4dc][i%4],0,0,0);
        if(spark){p.material=new THREE.MeshBasicMaterial({color:i%2?0xffcb70:0xfff0b0});p.userData.holidayMaterial=true;}
        p.name='holiday-particle';p.visible=false;
      }
    }else{
      const wire=id.includes('Lights');
      if(wire){
        for(let i=0;i<5;i++){const a=i*Math.PI*2/5;add(new THREE.SphereGeometry(.025,8,6),[0xe6c274,0xda687d,0x85ae96][i%3],Math.cos(a)*.045,Math.sin(a)*.045,.025);}
      }else if(id.includes('ornaments'))add(new THREE.SphereGeometry(.047,12,8),0xc94b66,0,-.015,.035);
      else if(id.includes('decorations'))add(new THREE.BoxGeometry(.11,.065,.013),0xe1b875,0,0,.035);
      else {add(new THREE.ConeGeometry(.055,.20,9),id.includes('whiteTree')?0xf0f0ed:0x32684a,0,.045,.02);add(new THREE.CylinderGeometry(.009,.009,.08,6),0x926b46,0,-.055,.02);}
    }
    g.position.set(0,-.025,.04);this.rig.wrists[1].add(g);this.vanityProp=g;
  }
  private clearVanity(){this.homeBeauty=undefined;this.salonStep=undefined;this.salonContactError=null;if(this.hairTreatmentFoam){this.hairTreatmentFoam.removeFromParent();this.hairTreatmentFoam.geometry.dispose();this.hairTreatmentFoam.dispose();this.hairTreatmentFoam=undefined;}if(this.vanityProp){this.vanityProp.removeFromParent();this.vanityProp.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(o.userData.holidayMaterial&&o.material instanceof THREE.Material)o.material.dispose();}});this.vanityProp=undefined;}this.vanityKind=undefined;this.careContactError=null;}
  playConsole(game:ConsoleGameId){this.playDomesticActivity('consolePlay');const sku=CONSOLE_GAMES[game].console;this.gamepads??={};let pad=this.gamepads[sku];if(!pad){pad=buildGamepad(sku);this.figure.add(pad);this.gamepads[sku]=pad;}for(const p of Object.values(this.gamepads))p.visible=p===pad;this.activePad=pad;this.activeConsoleGame=game;}
  private hideGamepad(){if(this.activePad)this.activePad.visible=false;this.activePad=undefined;this.activeConsoleGame=undefined;}
  handheldQA(){
    const phone=this.props.phone,book=this.props.heldBook,page=this.props.bookPage;
    return {phone:phone.visible,book:book.visible,page:page.visible&&book.visible,
      pageAngle:page.rotation.z,elapsed:this.activityTime};
  }
  tableGripQA(){const f=this.venueFrame,h=f?.groupHand;if(!h?.table||!h.reach||!f)return null;return this.rig.wrists[1].localToWorld(POOL_PALM.clone()).distanceTo(new THREE.Vector3(f.center.x+h.x,h.y,f.center.z+h.z));}
  poolGripQA(){const f=this.venueFrame;if(!this.venueProp?.visible||this.activity!=='venueCue'||!f?.groupHand?.aim)return null;return heldCueMetrics(this.venueProp,this.rig.wrists[1],this.rig.wrists[0],new THREE.Vector3(f.center.x+f.groupHand.aim.x,.944,f.center.z+f.groupHand.aim.z));}
  gamepadGripError(){if(!this.activePad)return null;const pad=this.activePad;return ([0,1] as const).map(i=>this.rig.wrists[i].getWorldPosition(new THREE.Vector3()).distanceTo(pad.localToWorld(new THREE.Vector3(i===0?-CONTROLLER_GRIP:CONTROLLER_GRIP,-.01,-.069))));}
  private mealSlow=false;
  private parkChatUntil=0;
  private swingHinge:THREE.Vector3|null=null;
  private swingAngle=0;
  parkSwing(angle:number):void{this.swingAngle=angle;}
  markParkSwing(hinge:THREE.Vector3,seatTop:number):void{
    this.swingHinge=this.root.worldToLocal(hinge.clone());
    this.poseOffset.y=seatTop-(this.rig.waistY-.035);
    this.swingAngle=0;this.snapFurnitureOffset();
  }
  isParkSwing():boolean{return this.swingHinge!==null&&this.pose==='sit';}
  parkConversation():void{this.parkChatUntil=this.clock+9;}
  private readonly racket=new THREE.Group();
  private readonly paddle=new THREE.Group();
  private tennisTarget:THREE.Vector3|null=null;
  private tennisHit=0;
  setTennisFrame(x:number,z:number,hit:number,target?:THREE.Vector3):void{
    if(this.activity!=='pingPong')return;
    const p=new THREE.Vector3(x-this.root.position.x,0,z-this.root.position.z).applyAxisAngle(up,-this.root.rotation.y);
    this.badmintonTravel=Math.hypot(p.x-this.poseOffset.x,p.z-this.poseOffset.z);this.poseOffset.copy(p);this.tennisHit=hit;this.tennisTarget=target??null;
  }
  private badmintonFrame:{hit:number;height:number;aim:number}|null=null;
  private badmintonTravel=0;
  setBadmintonFrame(x:number,z:number,hit:number,height:number,aim:number):void{
    if(this.activity!=='badminton')return;
    const p=new THREE.Vector3(x-this.root.position.x,0,z-this.root.position.z).applyAxisAngle(up,-this.root.rotation.y);
    this.badmintonTravel=Math.hypot(p.x-this.poseOffset.x,p.z-this.poseOffset.z);
    this.poseOffset.copy(p);this.badmintonFrame={hit,height,aim};
  }
  private cookingRecipe: RecipeId | undefined;
  private diningDish: RecipeId | TakeoutId | CafeItem | undefined;
  private readonly props: ReturnType<typeof activityProps>;
  private carryingBook = false;
  private closingBook = 0;
  private reaction = 0;
  private needs: ReactionNeeds | null = null;
  private needReaction: NeedReaction | null = null;
  private needReactionTime = 0;
  private needReactionCooldown: number;
  private needReactionTurn = 0;
  private readonly idleContext: ResidentIdleContext = { petYaw: null, partnerYaw: null };
  private idleGesture: ResidentIdleGesture | null = null;
  private idleGestureTime = 0;
  private idleCooldown: number;
  private idleTurn = 0;
  private arrivalUntil = -1;
  private greeting = false;
  private nextGreeting = 0;
  private petArrivalUntil = -1;
  private nextPetNotice = 0;

  /** Latest server-authoritative needs, used only to animate idle body language. */
  private emotion:EmotionId|null=null;
  private conversationYaw:number|null=null;
  private conversationSpeaking=false;
  private conversationBeat=0;
  setConversation(yaw:number|null,speaking:boolean):void{
    if(yaw===null||this.conversationYaw===null||speaking!==this.conversationSpeaking)this.conversationBeat=0;
    this.conversationYaw=yaw;this.conversationSpeaking=speaking;
  }
  setCareAppearance(hair:string,makeup:string){this.rig.setCareAppearance?.(hair,makeup);}
  setNeeds(needs: ReactionNeeds,emotion:EmotionId|null=null): void { this.needs = needs; this.emotion=emotion; }
  /** Local visual awareness only: no game state or social actions are changed. */
  setIdleSurroundings(petYaw: number | null, partnerYaw: number | null): void {
    // An approaching partner gets one friendly acknowledgement after a
    // genuine gap in proximity, never an automatic social task or kiss.
    if (partnerYaw !== null && this.idleContext.partnerYaw === null)
      this.noticePartnerArrival();
    if (petYaw !== null && this.idleContext.petYaw === null)
      this.noticePetArrival();
    this.idleContext.petYaw = petYaw;
    this.idleContext.partnerYaw = partnerYaw;
  }
  currentIdleGesture(): ResidentIdleGesture | null { return this.idleGesture; }
  needReactionQA(){return {kind:this.needReaction,time:this.needReactionTime};}
  noticePartnerArrival():void {
    if(this.clock<this.nextGreeting)return;
    // A meeting may supersede an existing purely decorative hair/idle gesture,
    // otherwise its next 8-second cooldown can swallow the entire hello.
    // Never interrupt a real action, route, need warning, or paired animation.
    this.arrivalUntil=this.clock+6;
    if(this.pose==='idle' && !this.activity && !this.waypoints.length &&
      !this.gesture && !this.partnerGesture && !this.needReaction &&
      !this.carryingBook && this.closingBook<=0){
      this.idleGesture=null;
      this.idleGestureTime=0;
      this.idleCooldown=0;
    }
  }
  private noticePetArrival():void {
    if(this.clock<this.nextPetNotice || this.greeting ||
      this.clock<=this.arrivalUntil || this.idleGesture==='noticePartner')return;
    this.petArrivalUntil=this.clock+4.5;
    // Never interrupt work, travel, contact or a real need reaction.
    if(this.pose==='idle' && !this.activity && !this.waypoints.length &&
      !this.gesture && !this.partnerGesture && !this.needReaction &&
      !this.carryingBook && this.closingBook<=0){
      this.idleGesture=null;
      this.idleGestureTime=0;
      this.idleCooldown=0;
    }
  }
  setPhoneModel(id:import('../shared/electronics').ElectronicsId){this.props.setPhone(id);}
  carryBook(color: string): void { this.carryingBook = true; this.props.color(color); }
  workCoffeeQA(){
    const visible=this.teaCup.visible&&this.workCoffeeCarrying;
    const position=visible?this.teaCup.getWorldPosition(new THREE.Vector3()):null;
    const handleError=visible?this.teaCup.localToWorld(new THREE.Vector3(.051,0,0))
      .distanceTo(this.rig.wrists[1].localToWorld(new THREE.Vector3(0,-.055,0))):null;
    const dropError=position&&this.workCoffeeTarget?position.distanceTo(this.workCoffeeTarget.clone().add(new THREE.Vector3(0,.0415,0))):null;
    return {visible,offering:!!this.workCoffeeTarget,settled:!!this.workCoffeeTarget&&this.activityTime>1.05,position:position?.toArray()??null,handleError,dropError};
  }
  workCoffeeModel(){const cup=this.teaCup.clone();cup.visible=true;cup.quaternion.identity();cup.getObjectByName('Cold glass')!.visible=false;cup.getObjectByName('Drink handle')!.visible=true;cup.getObjectByName('Drink vessel')!.visible=true;const liquid=cup.getObjectByName('Drink liquid') as THREE.Mesh<THREE.CircleGeometry,THREE.MeshStandardMaterial>;liquid.material=liquid.material.clone();liquid.material.color.setHex(0x9b6332);liquid.position.y=.0415;return cup;}
  carryWorkCoffee(target?:THREE.Vector3):void{this.workCoffeeCarrying=true;this.workCoffeeTarget=target?.clone();}
  carryHomeDrink(recipe:RecipeId,target?:THREE.Vector3){this.carryWorkCoffee(target);this.carriedDrink=recipe;}
  private clearWorkCoffee():void{this.carriedDrink=undefined;this.workCoffeeCarrying=false;this.workCoffeeTarget=undefined;this.teaCup.visible=false;}
  carryDirtyPlate(): void { this.dirtyPlate.visible = true; }
  carryFoodContainer(): void { this.foodContainer.visible = true; }
  hideFoodContainer(): void { this.foodContainer.visible = false; }
  hasFoodContainer(): boolean { return this.foodContainer.visible; }
  hasDirtyPlate(): boolean { return this.dirtyPlate.visible; }
  clearProps(): void {
    this.clearVanity();
    this.clearWorkCoffee();
    this.loungeMouthpiece.visible=this.loungeHose.visible=this.loungeSmoke.visible=false;
    this.carryingBook = false;
    this.closingBook = 0;
    this.props.hideBook();
    this.props.phone.visible=false;
    this.mealBite.visible=false;this.spoon.visible=false;
    this.dirtyPlate.visible = false;
    this.foodContainer.visible = false;
    this.props.brush.visible = this.props.tongs.visible = this.props.groomingBrush.visible = this.props.knife.visible = this.props.spatula.visible = this.props.fork.visible = false;
    this.cookingRecipe = undefined;
    this.diningDish = undefined;
    this.petContact = undefined;
  }
  watch(reaction: number): void { this.reaction = reaction; this.playDomesticActivity('watch'); }

  private readonly poseOffset = new THREE.Vector3();
  private seatBlend = 0;
  private residentialFloorSeat=false;
  residentialSeatQA(){return {active:this.residentialFloorSeat,ankles:this.rig.ankles.map(a=>a.getWorldPosition(new THREE.Vector3()).y),offset:this.figureBase.y,blend:this.seatBlend};}
  private keys: HandTargets | undefined;
  private pan: THREE.Vector3 | undefined;
  private gestureTarget: THREE.Vector3 | undefined;
  private petContact: THREE.Vector3 | ((target:THREE.Vector3,stroke?:number)=>THREE.Vector3) | undefined;
  private readonly target = new THREE.Vector3();
  private readonly direction = new THREE.Vector3();
  private readonly elbowAxis = new THREE.Vector3();
  private readonly upperAxis = new THREE.Vector3();
  private readonly basisX = new THREE.Vector3();
  private readonly basisZ = new THREE.Vector3();
  private readonly handDirection = new THREE.Vector3();
  private readonly rotationBasis = new THREE.Matrix4();
  private readonly aimRotation = new THREE.Quaternion();
  private readonly parentRotation = new THREE.Quaternion();
  private readonly walkStep = new THREE.Vector3();
  bodyPosition(target: THREE.Vector3): THREE.Vector3 { return this.figure.getWorldPosition(target); }
  sanitaryQA(){return {privacy:this.bathPrivacyQA(),body:this.bodyPosition(new THREE.Vector3()).toArray(),root:this.root.position.toArray(),hands:this.rig.wrists.map(w=>w.getWorldPosition(new THREE.Vector3()).toArray()),head:this.rig.head.getWorldPosition(new THREE.Vector3()).toArray(),activity:this.activity,time:this.activityTime};}

  constructor(readonly id: CharacterId, start: [number, number], model?: CharacterModel) {
    this.root.position.set(start[0], 0, start[1]);
    this.needReactionCooldown = id === 'vlad' ? 5.5 : 8.0;
    this.idleCooldown = id === 'vlad' ? 4.8 : 6.3;
    this.root.add(this.figure);
    const vlad = id === 'vlad';
    const asset = model?.(this.figure);
    this.leftLeg = asset?.joints.leftLeg ?? new THREE.Group();
    this.rightLeg = asset?.joints.rightLeg ?? new THREE.Group();
    this.leftArm = asset?.joints.leftArm ?? new THREE.Group();
    this.rightArm = asset?.joints.rightArm ?? new THREE.Group();
    this.rig = asset?.rig ?? buildCharacterArt(this.figure, id, {
      leftLeg: this.leftLeg, rightLeg: this.rightLeg,
      leftArm: this.leftArm, rightArm: this.rightArm,
    });

    this.bathPrivacy=new BathPrivacy(this.figure,this.rig,{leftArm:this.leftArm,rightArm:this.rightArm,leftLeg:this.leftLeg,rightLeg:this.rightLeg},id,!!asset);
    this.props = activityProps(this.figure,this.rig.wrists);
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.047,.036,.083,12),finish(id==='vlad'?0x87a79a:0xe2b7a4,'ceramic'));
    const liquid=new THREE.Mesh(new THREE.CircleGeometry(.039,12),finish(0x9b6332,'ceramic').clone());liquid.name='Drink liquid';liquid.rotation.x=-Math.PI/2;liquid.position.y=.0415;
    const cupHandle=new THREE.Mesh(new THREE.TorusGeometry(.026,.006,6,12),finish(id==='vlad'?0x87a79a:0xe2b7a4,'ceramic'));cupHandle.position.x=.051;
    cup.name='Drink vessel';cupHandle.name='Drink handle';const coldGlass=new THREE.Mesh(new THREE.CylinderGeometry(.041,.032,.124,16),finish(0xcfe3e6,'ceramic'));coldGlass.name='Cold glass';coldGlass.visible=false;this.teaCup.add(cup,liquid,cupHandle,coldGlass);this.teaCup.visible=false;this.rig.wrists[1].add(this.teaCup);
    const hoseHandle=(r:number,length:number,z:number,color:number)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,10),finish(color,'metal'));m.rotation.x=Math.PI/2;m.position.z=z;this.loungeMouthpiece.add(m);};
    hoseHandle(.015,.115,0,0x29383c);hoseHandle(.009,.065,.09,0x849396);hoseHandle(.012,.021,.129,0x344c50);hoseHandle(.014,.032,-.070,0x465b60);
    this.loungeMouthpiece.position.set(0,-.050,.024);this.loungeMouthpiece.visible=false;this.rig.wrists[1].add(this.loungeMouthpiece);this.root.add(this.loungeSmoke);
    const cigarettePart=(length:number,z:number,color:number)=>{const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,length,8),finish(color));mesh.rotation.x=Math.PI/2;mesh.position.z=z;this.cigarette.add(mesh);};
    cigarettePart(.021,.012,0xcba16f);cigarettePart(.057,.051,0xeee9dc);cigarettePart(.003,.081,0x8e5141);
    this.cigarette.position.set(0,-.025,.027);this.cigarette.visible=false;this.rig.wrists[1].add(this.cigarette);
    this.loungeHose.frustumCulled=false;this.loungeHose.visible=false;this.root.add(this.loungeHose);
    const frameMat=finish(id==='vlad'?0x31495e:0x8b425e,'metal'),gripMat=finish(0x25282b,'fabric'),stringMat=finish(0xe8e7db,'fabric');
    const rod=(radius:number,length:number,z:number,mat:THREE.Material)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,10),mat);m.rotation.x=Math.PI/2;m.position.z=z;this.racket.add(m);};
    rod(.017,.155,0,gripMat);rod(.019,.012,-.079,frameMat);rod(.0065,.255,.205,frameMat);
    const frame=new THREE.Mesh(new THREE.TorusGeometry(.103,.009,8,44),frameMat);frame.rotation.x=Math.PI/2;frame.scale.y=1.30;frame.position.z=.455;this.racket.add(frame);
    for(let i=-5;i<=5;i++){const f=i/6;const a=new THREE.Mesh(new THREE.BoxGeometry(.0018,.0018,.25*Math.sqrt(1-f*f)),stringMat);a.position.set(f*.096,0,.455);this.racket.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(.192*Math.sqrt(1-f*f),.0018,.0018),stringMat);b.position.set(0,0,.455+f*.125);this.racket.add(b);}
    batchRigidParts(this.racket);this.racket.position.set(0,-.049,.021);
    this.racket.visible=false;this.rig.wrists[1].add(this.racket);
    const paddlePart=(g:THREE.BufferGeometry,m:THREE.Material,p:THREE.Vector3)=>{const part=new THREE.Mesh(g,m);part.position.copy(p);this.paddle.add(part);return part;};
    paddlePart(new THREE.BoxGeometry(.030,.023,.105),finish(0xb88955,'wood'),new THREE.Vector3(0,0,.008));
    const core=paddlePart(new THREE.CylinderGeometry(.077,.077,.008,32),finish(0xc4a373,'wood'),new THREE.Vector3(0,0,.133));core.scale.z=1.12;
    for(const side of [-1,1]){const rubber=paddlePart(new THREE.CylinderGeometry(.075,.075,.003,32),finish(side===1?0xb33237:0x282a2a,'fabric'),new THREE.Vector3(0,side*.0055,.133));rubber.scale.z=1.12;}
    batchRigidParts(this.paddle);this.paddle.position.set(0,-.049,.021);this.paddle.visible=false;this.rig.wrists[1].add(this.paddle);
    const utensil = finish(0xb68354, 'wood');
    const handle = new THREE.Mesh(orb, utensil);
    handle.scale.set(0.011, 0.014, 0.122);
    handle.position.z = 0.085;
    const bowl = new THREE.Mesh(orb, utensil);
    bowl.scale.set(0.032, 0.011, 0.067);
    bowl.position.z = 0.203;
    this.spoon.add(handle, bowl);
    this.spoon.position.set(-0.012, -0.044, 0.024);
    this.spoon.rotation.x = 0.31;
    this.spoon.visible = false;
    this.teaCup.visible = false;
    this.spoon.name='Held spoon';
    this.rig.wrists[1].add(this.spoon);
    this.mealBite.name='Meal mouthful';this.mealBite.scale.set(.026,.015,.025);this.mealBite.visible=false;this.figure.add(this.mealBite);
    this.dirtyPlate = new THREE.Mesh(drum, finish(0xeee2ce, 'ceramic'));
    this.dirtyPlate.scale.set(.12, .013, .12);
    this.dirtyPlate.position.set(0, -.055, .02);
    this.dirtyPlate.visible = false;
    this.rig.wrists[1].add(this.dirtyPlate);
    // Small covered box, only displayed when a real leftover transfer runs.
    const tray=new THREE.Mesh(drum,finish(0xece5d9,'ceramic'));
    tray.scale.set(.13,.020,.098);
    const food=new THREE.Mesh(orb,finish(0xbd8051,'ceramic'));
    food.scale.set(.085,.023,.063);food.position.y=.023;
    const lid=new THREE.Mesh(drum,finish(0xc3d6d0,'ceramic'));
    lid.scale.set(.133,.012,.103);lid.position.y=.054;
    this.foodContainer.add(tray,food,lid);
    this.foodContainer.position.set(0,-.056,.020);
    this.foodContainer.visible=false;
    this.rig.wrists[1].add(this.foodContainer);

    const ringMat = new THREE.MeshBasicMaterial({
      color: vlad ? 0x6da38c : 0xe2a188, transparent: true, opacity: 0.78, side: THREE.DoubleSide,
    });
    this.selectionRing = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.46, 28), ringMat);
    this.selectionRing.rotation.x = -Math.PI / 2;
    this.selectionRing.position.y = 0.012;
    this.root.add(this.selectionRing);
    this.selectionRing.visible = false;

    this.heart = new THREE.Mesh(heartGeometry, new THREE.MeshBasicMaterial({
      color: vlad ? 0xefaa9c : 0xd88d8a, side: THREE.DoubleSide, depthWrite: false,
    }));
    this.heart.position.set(0, 2.17, 0.10);
    this.root.add(this.heart);
    this.heart.visible = false;this.racket.visible=false;
  }

  select(value: boolean): void { this.selectionRing.visible = value; }

  walkPath(points: readonly THREE.Vector3[], onArrive: Arrival,speed=HOME_WALK_SPEED): void {
    const carryingDishes = this.dirtyPlate.visible;
    const carryingFood = this.foodContainer.visible;
    // Keep a short vertical rise from a low seat, but never carry the
    // horizontal furniture offset onto the collision-aware walking route.
    const riseY=this.seatBlend>.15&&Math.abs(this.figure.rotation.x)<.2&&!this.authoredWaterAnchor?
      Math.min(0,this.figureBase.y):0;
    this.setPose('idle');
    if (carryingDishes) this.dirtyPlate.visible = true;
    if (carryingFood) this.foodContainer.visible = true;
    // Furniture poses offset only the rendered body from its navigation root.
    // If that offset eases away *during* a new walk, the visible person can
    // pass straight through a neighbor although their navigation roots don't.
    // Reattach the body to the collision-aware root before taking a step.
    this.figureBase.set(0,riseY,0);
    this.figure.position.set(0,riseY,0);
    this.pathSpeed=THREE.MathUtils.clamp(speed,.8,HOME_WALK_SPEED);
    this.waypoints = points.map((point) => point.clone());
    this.callback = onArrive;
  }

  /** The server has confirmed the route is finished. Recover a delayed visual client once, without replaying the arrival callback. */
  reconcileTimedArrival(goal:THREE.Vector3,arrive:Arrival):void {
    this.setPose('idle');this.root.position.copy(goal);arrive();
  }

  private homeWorkStyle:import("../shared/jobs").JobId|undefined;
  setHomeWorkStyle(style:import("../shared/jobs").JobId){this.homeWorkStyle=style;}
  setPose(pose: Pose): void {
    this.bedPhoneAnchor144=undefined;
    this.wakeStretch144=null;
    this.clearGardenWork();
    this.resortRestDrink=false;
    this.smoking=false;this.cigarette.visible=false;this.clearDrinkware();
    this.clearWorkCoffee();
    this.clearVanity();
    this.hideGamepad();
    this.homeWorkStyle=undefined;
    this.waypoints = [];this.pathSpeed=HOME_WALK_SPEED;
    this.callback = null;
    if(this.pose!==pose)this.restTime=0;
    this.authoredWaterAnchor=false;this.poolStepTravel=0;this.snowPlayClock=undefined;this.snowSkating=false;this.snowDogPlaying=false;this.tubeSpill=0;
    this.residentialFloorSeat=false;
    this.pose = pose;this.swingHinge=null;this.swingAngle=0;this.badmintonFrame=null;this.badmintonTravel=0;this.racket.visible=false;this.paddle.visible=false;this.tennisTarget=null;this.tennisHit=0;
    this.gesture = null;
    this.partnerGesture = null;this.arenaDancePulse=null;this.arenaDanceMode=false;this.gladPose=undefined;this.arenaTargetPose=undefined;
    this.loungeSmoke.visible=this.loungeMouthpiece.visible=this.loungeHose.visible=false;
    this.activity = null;
    this.bathPrivacy.set(false);
    this.clearVenueProp();
    if(this.gymDumbbells)for(const g of this.gymDumbbells)g.visible=false;
    this.cookingRecipe = undefined;
    this.diningDish = undefined;
    this.idleGesture = null;
    this.idleGestureTime = 0;
    this.idleCooldown = Math.max(this.idleCooldown, 4);
    this.keys = this.pan = this.gestureTarget = this.petContact = undefined;
    this.poseOffset.set(0, pose === 'sit' || pose === 'work' ? -0.26 : 0, 0);
    this.heart.visible = false;
    this.spoon.visible = false;
    this.mealBite.visible=false;
    this.teaCup.visible = false;
    this.dirtyPlate.visible = false;
    this.foodContainer.visible = false;
    this.props.brush.visible = false;
    this.props.groomingBrush.visible = false;
    this.props.tongs.visible = false;
    this.props.knife.visible = this.props.spatula.visible = false;
    this.props.fork.visible = false;
    this.props.phone.visible = false;
  }

  /** Pose the visible character on the furniture while the navigation root
   * stays in its safe, server-saved approach location. */
  setFurniturePose(pose: Pose, worldAnchor: THREE.Vector3, yaw: number, keys?: HandTargets): void {
    // Preserve the previous world-space body position when turning onto a
    // furniture anchor. Otherwise a nonzero offset swings around the root.
    this.target.copy(this.figureBase).applyAxisAngle(up,this.root.rotation.y);
    this.setPose(pose);
    this.root.rotation.y = yaw;
    this.figureBase.copy(this.target).applyAxisAngle(up,-yaw);
    const local = worldAnchor.clone().sub(this.root.position);
    local.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -yaw);
    this.poseOffset.copy(local);
    // Newly purchased desks do not supply explicit keyboard anchors. Generate
    // them from the actual chair and its yaw, rather than typing in mid-air.
    // The keyboard is at absolute desk height; the chair's negative Y is only
    // a visual sitting offset and must not be added to the key positions.
    if (pose === 'work' && !keys) {
      const keyAt = (x: number) => new THREE.Vector3(x, .80, .47)
        .applyAxisAngle(up, yaw)
        .add(new THREE.Vector3(worldAnchor.x, 0, worldAnchor.z));
      this.keys = [keyAt(-.15), keyAt(.15)];
    } else this.keys = keys;
  }

  /** Submerged seat uses the actual rig pelvis height, not the standing offset. */
  setSpaSeat(x:number,z:number,seatTop:number,yaw:number){this.setFurniturePose("sit",new THREE.Vector3(x,seatTop-(this.rig.waistY-.035),z),yaw);}
  setResidentialSeat(x:number,z:number,seatTop:number,yaw:number){this.setSpaSeat(x,z,seatTop,yaw);this.residentialFloorSeat=true;}
  private authoredWaterAnchor=false;
  private poolStepTravel=0;
  updateWaterAnchor(worldAnchor:THREE.Vector3,yaw:number,stepping=false):void{
    if(stepping){this.target.copy(this.figureBase).applyAxisAngle(up,this.root.rotation.y).add(this.root.position);this.poolStepTravel=Math.hypot(worldAnchor.x-this.target.x,worldAnchor.z-this.target.z);}
    else this.poolStepTravel=0;
    this.authoredWaterAnchor=true;this.root.rotation.y=yaw;this.poseOffset.copy(worldAnchor).sub(this.root.position).applyAxisAngle(up,-yaw);
    this.figureBase.copy(this.poseOffset);
  }
  snapFurnitureOffset():void { this.figureBase.copy(this.poseOffset); this.figure.position.copy(this.poseOffset); }
  private leashReachWeight(progress:number):number {
    return THREE.MathUtils.smoothstep(progress,.04,.39)*(1-THREE.MathUtils.smoothstep(progress,.64,.99));
  }
  private districtGesture?:{phase:import('../shared/districtDogWalk').DogWalkPhase;progress:number;time:number};
  setDistrictGesture(phase?:import('../shared/districtDogWalk').DogWalkPhase,progress=0,time=0){
    this.districtGesture=phase?{phase,progress,time}:undefined;
  }
  private districtStepDt=0;
  districtWalkStep(point:FloorPoint,yaw:number,dt:number){
    const dx=point.x-this.root.position.x,dz=point.z-this.root.position.z;
    const moved=Math.hypot(dx,dz);
    const traveling=moved>.006&&moved<.55;
    this.poolStepTravel=traveling?moved:0;
    this.districtStepDt=traveling?dt:0;
    this.root.position.set(point.x,0,point.z);
    const facing=traveling?Math.atan2(dx,dz):yaw;
    const turn=Math.atan2(Math.sin(facing-this.root.rotation.y),Math.cos(facing-this.root.rotation.y));
    const remaining=turn*Math.exp(-dt*(traveling?16:6));
    this.root.rotation.y+=turn-(traveling?THREE.MathUtils.clamp(remaining,-.39,.39):remaining);
  }
  districtLeashPalm(target:THREE.Vector3,collar:THREE.Vector3,phase:import('../shared/districtDogWalk').DogWalkPhase,progress:number){
    if(phase==='approach')return this.snowPalm(1,target);
    const attaching=phase==='clip'||phase==='unclip';
    const bend=attaching?this.leashReachWeight(progress):0;
    const dx=collar.x-this.root.position.x,dz=collar.z-this.root.position.z;
    const gap=Math.max(.35,Math.hypot(dx,dz));
    const yaw=this.root.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw);
    this.root.updateWorldMatrix(true,true);
    const right=.33+.03*THREE.MathUtils.clamp((dx*c-dz*s)/gap,-1,1);
    const forward=.20+.05*THREE.MathUtils.clamp((dx*s+dz*c)/gap,-1,1);
    target.set(this.root.position.x+c*right+s*forward,
      this.id==='alina'?.99:1.04,
      this.root.position.z-s*right+c*forward);
    target.lerp(collar,bend*.93);
    const grip=phase==='clip'?THREE.MathUtils.smoothstep(progress,0,.24):
      phase==='unclip'?1-THREE.MathUtils.smoothstep(progress,.70,1):1;
    this.reachPartnerPalm(1,target,grip,0);
    return this.snowPalm(1,target);
  }
  isSleeping(): boolean { return this.pose==='sleep'; }
  audioMotion(){return {activity:this.activity,pose:this.pose,walking:this.gaitBlend>.18,activityTime:this.activityTime,gesture:this.gesture,gestureTime:this.gestureTime,partner:this.partnerGesture?{motion:this.partnerGesture.motion,leads:this.partnerGesture.leads,time:this.partnerGesture.time}:null};}
  isWalking(): boolean { return this.waypoints.length > 0; }
  isCompanionWalking():boolean{return this.isWalking()&&this.pathSpeed<HOME_WALK_SPEED;}
  walkingTarget(): Readonly<THREE.Vector3>|undefined { return this.waypoints[0]; }
  walkingDestination():Readonly<THREE.Vector3>|undefined{return this.waypoints.at(-1);}
  /** Emergency arrival for the current route phase; preserve carried props and invoke its callback once. */
  recoverWalk():boolean{
    const goal=this.waypoints.at(-1),arrive=this.callback;
    if(!goal||!arrive)return false;
    this.root.position.copy(goal);this.waypoints=[];this.callback=null;arrive();return true;
  }
  eatingElapsed(): number | null { return this.activity === 'eat' ? this.activityTime : null; }

  playActivity(kind: 'cook' | 'eat', pan?: THREE.Vector3, recipe?: RecipeId|TakeoutId|CafeItem, slow=false): void {
    // World has already placed the actor at the visual station.
    this.clearVenueProp();this.clearVanity();this.hideGamepad();
    this.carryingBook=false;this.closingBook=0;this.props.hideBook();
    this.props.phone.visible=false;
    this.clearDrinkware();this.resortDrinkTint=undefined;this.activity = kind;this.bathPrivacy.set(false);this.mealSlow=slow;
    this.pan = pan?.clone();
    this.cookingRecipe = kind === 'cook' ? recipe as RecipeId : undefined;
    this.diningDish = kind === 'eat' ? recipe : undefined;
    this.activityTime = 0;
  }

  /** Paper exercises use the approved open-book grip and page animation. */
  playStudyWorkbook():void {
    this.carryBook('#6985a2');
    this.playDomesticActivity('read');
  }

  updateMarketReach(target:THREE.Vector3){if(this.activity==='reach')this.pan?.copy(target);}

  playDomesticActivity(kind: DomesticMotion, target?: THREE.Vector3, recipe?: RecipeId): void {
    this.clearVanity();
    if(kind!=='consolePlay')this.hideGamepad();
    if(kind==='read')this.carryingBook=true;
    else {this.carryingBook=false;this.closingBook=0;this.props.hideBook();}
    this.clearVenueProp();
    this.props.phone.visible=false;
    this.activity = kind;
    this.syncBathPrivacy();
    if(kind==='venueBowl'||kind==='venueCards'){const g=new THREE.Group(),prop=new THREE.Mesh(kind==='venueBowl'?orb:new THREE.BoxGeometry(1,1,1),finish(kind==='venueBowl'?(this.id==='vlad'?0x386f9c:0xc55354):0xd74c47));prop.scale.set(...(kind==='venueBowl'?[.12,.12,.12]:[.105,.014,.16]) as [number,number,number]);prop.position.set(0,-.045,.025);g.add(prop);g.visible=false;this.rig.wrists[1].add(g);this.venueProp=g;}
    if(kind==='resortSauna'){
      const g=new THREE.Group();g.name='Held birch whisk';g.position.set(0,-.045,.025);
      const piece=(geo:THREE.BufferGeometry,color:number,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{const m=new THREE.Mesh(geo,finish(color,'wood'));m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;};
      const handle=piece(drum,0x92734c,0,0,.085,.014,.19,.014);handle.rotation.x=Math.PI/2;
      for(let i=0;i<7;i++){const fan=(i-3)*.10;const stem=piece(drum,0x92734c,fan*.1,0,.245,.007,.28,.007);stem.rotation.set(Math.PI/2,0,-fan);for(let j=0;j<3;j++){const leaf=piece(orb,i%2?0x607a42:0x829852,fan*(.21+j*.12),.018+j*.008,.22+j*.065,.055,.018,.065);leaf.rotation.y=fan;}}
      g.visible=false;this.rig.wrists[1].add(g);this.venueProp=g;
    }
    if(kind==='resortSup'){
      const g=new THREE.Group();g.name='Carbon SUP paddle';
      const shaft=new THREE.Mesh(drum,finish(0x273b40,'metal'));shaft.scale.set(.026,1.60,.026);shaft.position.y=-.26;g.add(shaft);
      const blade=new THREE.Mesh(orb,finish(0x489c9e,'wood'));blade.scale.set(.105,.205,.018);blade.position.y=-1.05;g.add(blade);
      const cap=new THREE.Mesh(drum,finish(0x222e30,'metal'));cap.scale.set(.022,.095,.022);cap.rotation.z=Math.PI/2;cap.position.y=.54;g.add(cap);
      this.figure.add(g);this.resortPaddle=g;
    }
    if(kind==='modeling'){
      const g=new THREE.Group();g.name='Assembly piece';
      {const piece=new THREE.Mesh(new THREE.BoxGeometry(.045,.035,.065),finish(0xe4c49b,'wood'));piece.position.set(0,-.018,.04);g.add(piece);}
      this.rig.wrists[1].add(g);this.venueProp=g;
    }
    if(kind==='venueCue'){const g=new THREE.Group();const cue=new THREE.Mesh(drum,finish(0xb78b50,'wood'));cue.scale.set(.012,1.02,.012);cue.rotation.x=Math.PI/2;cue.position.z=.29;g.add(cue);const tip=new THREE.Mesh(drum,finish(0x385d82,'fabric'));tip.scale.set(.012,.035,.012);tip.rotation.x=Math.PI/2;tip.position.z=.805;g.add(tip);this.rig.wrists[1].add(g);this.venueProp=g;}
    if(kind==='gymCurl'&&!this.gymDumbbells){this.gymDumbbells=this.rig.wrists.map(wrist=>{const g=new THREE.Group();for(const [x,r,l] of [[0,.018,.17],[-.105,.052,.045],[.105,.052,.045]]){const m=new THREE.Mesh(drum,finish(x===0?0xb9c0c3:0x263139,'metal'));m.scale.set(r*2,l,r*2);m.rotation.z=Math.PI/2;m.position.x=x;g.add(m);}g.position.set(0,-.045,.02);wrist.add(g);return g;});}
    if(this.gymDumbbells)for(const g of this.gymDumbbells)g.visible=kind==='gymCurl';
    this.pan = target?.clone();
    this.cookingRecipe = kind === 'grill' || kind === 'prep' ? recipe : undefined;
    this.diningDish = undefined;
    this.activityTime = 0;
  }

  private garden?:{action:GardenWork['action'];target:THREE.Vector3;prop:ReturnType<typeof buildGardenProp>;hose:boolean};
  private readonly gardenAim=new THREE.Vector3();
  private readonly gardenPalm=new THREE.Vector3();
  private readonly gardenGround=new THREE.Vector3();

  playGardenWork(action:GardenWork['action'], point:{x:number;y?:number;z:number},crop?:CropId,hose=false){
    this.finishActivity();
    this.setPose('idle');
    this.playDomesticActivity('garden');
    this.root.rotation.y=Math.atan2(point.x-this.root.position.x,point.z-this.root.position.z);
    const prop=buildGardenProp(action,crop,hose);
    this.root.add(prop.root);
    const height=point.y??GARDEN_SOIL_Y+.012;
    this.garden={action,target:new THREE.Vector3(point.x,height,point.z),prop,hose};
  }

  private animateGarden(a:number,amount:number){
    const g=this.garden;
    if(!g)return;
    const phase=Math.sin(a*2.9),cycle=.5-.5*Math.cos(a*3.1);
    const water=g.action==='water',harvest=g.action==='harvest'||g.action==='remove';
    const target=this.gardenAim.copy(g.target);
    if(harvest){
      // Hold the basket in front of the hip, align its handle to the left palm,
      // and use its actual rim as the receiving target for the picking hand.
      this.root.localToWorld(this.gardenPalm.set(-.09,.84,.30));
      this.reach(0,this.gardenPalm,amount,.68);
      this.aimHand(0,this.handDirection.set(.2,-.68,.7).applyAxisAngle(up,this.root.rotation.y),amount);
      this.rig.wrists[0].localToWorld(this.gardenPalm.set(0,-.055,0));
      g.prop.root.position.copy(this.root.worldToLocal(this.gardenPalm));
      g.prop.root.position.y-=.107;
      g.prop.root.rotation.set(-.04,0,-.10);
    }
    if(water){
      // A low, deliberate sweep over the bed edge; the nozzle stays in the grip.
      this.root.localToWorld(target.set(.11+.12*phase,.93+.05*cycle,.29));
    }else{
      // Sweep across the bed in the resident's own lateral direction.
      target.x+=Math.cos(this.root.rotation.y)*(harvest?.024:.06)*phase;
      target.z-=Math.sin(this.root.rotation.y)*(harvest?.024:.06)*phase;
      target.y+=harvest?.018*phase:.04*cycle;
      if(harvest){
        g.prop.root.localToWorld(this.gardenPalm.set(.10,.015,.045));
        target.lerp(this.gardenPalm,THREE.MathUtils.smoothstep(cycle,.48,.96));
      }
    }
    this.handDirection.set(0,water?-.32:-.76,water?.94:.65).applyAxisAngle(up,this.root.rotation.y).normalize();
    this.target.copy(target).addScaledVector(this.handDirection,-.064);
    this.reach(1,this.target,amount,.69);
    this.aimHand(1,this.handDirection,amount);
    if(water||g.action==='plant'){
      if(water)this.root.localToWorld(this.gardenPalm.set(-.094,.91+.045*cycle,.335));
      else this.root.localToWorld(this.gardenPalm.set(-.13,.62,.40));
      this.reach(0,this.gardenPalm,amount,.68);
      this.aimHand(0,this.handDirection.set(.2,-.68,.7).applyAxisAngle(up,this.root.rotation.y),amount);
    }
    // Plant with the free right hand while the left holds the seed packet.
    if(!harvest){
      const grip=g.action==='plant'?0:1;
      this.rig.wrists[grip].localToWorld(this.gardenPalm.set(0,-.055,0));
      g.prop.root.position.copy(this.root.worldToLocal(this.gardenPalm));
      g.prop.root.rotation.set(water?(g.hose?.13:.26)+.10*cycle:g.action==='fertilize'?.63+.25*cycle:.28,water?.16*phase:0,.08);
    }
    g.prop.water.visible=water&&a>1.0&&a<(g.hose?5.4:8.7);
    if(g.prop.water.visible){
      this.gardenGround.copy(g.target);
      this.gardenGround.y=GARDEN_SOIL_Y+.008;
      this.gardenGround.x+=Math.cos(this.root.rotation.y)*.10*phase;
      this.gardenGround.z-=Math.sin(this.root.rotation.y)*.10*phase;
      g.prop.aimWater(this.gardenGround);
    }
  }

  private clearGardenWork(){
    if(!this.garden)return;
    const {root}=this.garden.prop;
    disposeGardenInstances(root);
    root.removeFromParent();
    this.garden=undefined;
  }
  finishActivity(): void {
    this.clearGardenWork();

    this.resortRestDrink=false;
    this.smoking=false;this.cigarette.visible=false;this.clearDrinkware();
    this.clearWorkCoffee();
    this.clearVenueProp();
    this.clearVanity();
    this.hideGamepad();
    this.props.phone.visible=false;
    if(this.partnerGesture?.motion==='bedRest'||this.activity==='bedPhone144')this.setPose('idle');
    this.partnerGesture=null;this.arenaDancePulse=null;this.arenaDanceMode=false;this.gladPose=undefined;this.arenaTargetPose=undefined;
    this.loungeHose.visible=this.loungeMouthpiece.visible=this.loungeSmoke.visible=false;
    this.gesture=null;
    if(this.activity?.startsWith('gym'))this.setPose('idle');
    if(this.activity==='badminton'||this.activity==='pingPong'){this.poseOffset.set(0,0,0);this.badmintonFrame=null;this.badmintonTravel=0;this.racket.visible=false;this.paddle.visible=false;this.tennisTarget=null;this.tennisHit=0;}
    this.heart.visible=false;
    this.closingBook = this.activity === 'read' && this.carryingBook ? .36 : 0;
    this.carryingBook = false;
    this.props.brush.visible = false;
    this.props.groomingBrush.visible = false;
    this.props.tongs.visible = false;
    this.props.knife.visible = this.props.spatula.visible = false;
    this.props.fork.visible = false;
    this.cookingRecipe = undefined;
    this.diningDish = undefined;
    this.petContact = undefined;
    if (this.activity === 'cook' || this.activity === 'bath' || this.activity === 'toilet') this.setPose('idle');
    else this.activity = null;
    this.syncBathPrivacy();
    this.spoon.visible = false;
    this.mealBite.visible=false;
    this.teaCup.visible = false;
    this.dirtyPlate.visible = false;
    this.foodContainer.visible = false;
  }

  playPetActivity(kind: Exclude<PetAction, 'buyFood'>, petContact?: THREE.Vector3 | ((target:THREE.Vector3,stroke?:number)=>THREE.Vector3),snowPlay=false): void {
    this.setPose('idle');
    this.activity = kind;
    this.snowDogPlaying=snowPlay;
    this.syncBathPrivacy();
    this.petContact = petContact instanceof THREE.Vector3 ? petContact.clone() : petContact;
    this.activityTime = 0;
  }

  faceTowards(point: THREE.Vector3): void {
    const dx = point.x - this.root.position.x;
    const dz = point.z - this.root.position.z;
    if(Math.hypot(dx,dz)>.001)this.root.rotation.y = Math.atan2(dx, dz);
  }

  playGesture(kind: SocialKind, target?: THREE.Vector3): void {
    this.setPose('idle');
    this.gesture = kind;
    this.gestureTarget = target;
    this.gestureTime = 0;
    this.heart.visible = kind === 'hug';
  }

  playPartnerGesture(motion:PairMotion,leads:boolean,target?:THREE.Vector3,partner?:Actor):void {
    this.partnerGesture={motion,leads,target,partner,time:0};
    this.idleGesture=null;
  }

  private advance(dt: number, steer?: Steering): number {
    let budget = dt * this.pathSpeed;
    let traveled = 0;
    let heading = this.root.rotation.y;
    while (budget > 0 && this.waypoints.length) {
      const target = this.waypoints[0];
      const dx = target.x - this.root.position.x, dz = target.z - this.root.position.z;
      const distance = Math.hypot(dx, dz);
      const travel = Math.min(distance, budget);
      if (distance > .001) heading = Math.atan2(dx, dz);
      budget -= travel;
      const intended = travel === distance ? target : this.walkStep.copy(this.root.position).lerp(target, travel / distance);
      const next = steer ? steer(this.root.position, intended) : intended;
      if (next !== intended) {
        const sidestepX = next.x - this.root.position.x, sidestepZ = next.z - this.root.position.z;
        const sidestep = Math.hypot(sidestepX, sidestepZ);
        traveled += sidestep;
        if (sidestep > .001) heading = Math.atan2(sidestepX, sidestepZ);
        this.root.position.set(next.x, 0, next.z);
        break;
      }
      traveled += travel;
      this.root.position.copy(intended);
      if (travel < distance) break;
      this.waypoints.shift();
    }
    if (traveled > 0) {
      const turn = THREE.MathUtils.euclideanModulo(heading - this.root.rotation.y + Math.PI, 2 * Math.PI) - Math.PI;
      this.root.rotation.y += THREE.MathUtils.clamp(turn, -dt * 8, dt * 8);
    }
    if (!this.waypoints.length && this.callback) {
      const arrive = this.callback;
      this.callback = null;
      arrive();
    }
    return traveled;
  }

  private bend(upper: THREE.Object3D, lower: THREE.Object3D, l1: number, l2: number,
    y: number, z: number, direction: number, alpha: number): void {
    const angles=twoBoneAngles(l1,l2,y,z,direction);
    upper.rotation.x=THREE.MathUtils.lerp(upper.rotation.x,angles.upper,alpha);
    lower.rotation.x=THREE.MathUtils.lerp(lower.rotation.x,angles.lower,alpha);
  }

  /** Solve the shoulder and elbow in the plane through the wrist target.
   * The elbow points down and gently out, so it clears the torso and worktop. */
  private reach(index: 0 | 1, goal: THREE.Vector3, alpha: number, lateralElbow = .44): void {
    const arm = index === 0 ? this.leftArm : this.rightArm;
    const { chest, elbows, upperArm, lowerArm } = this.rig;
    const offset = chest.worldToLocal(this.direction.copy(goal)).sub(arm.position);
    const extent = offset.length();
    if (extent < 0.001) return;
    const distance = THREE.MathUtils.clamp(extent, Math.abs(upperArm - lowerArm) + 0.003, upperArm + lowerArm - 0.002);
    const direction = offset.divideScalar(extent);
    const bend = this.elbowAxis.set(index === 0 ? -lateralElbow : lateralElbow, -1, -0.16);
    stableElbowPlane(bend,direction);
    const along = (upperArm * upperArm + distance * distance - lowerArm * lowerArm) / (2 * distance);
    const lift = Math.sqrt(Math.max(0, upperArm * upperArm - along * along));
    const joint = this.upperAxis.copy(direction).multiplyScalar(along).addScaledVector(bend, lift);
    const z = this.basisZ.copy(direction).multiplyScalar(distance).sub(joint);
    const y = joint.normalize().negate();
    z.addScaledVector(y, -z.dot(y)).normalize();
    this.basisX.crossVectors(y, z).normalize();
    this.rotationBasis.makeBasis(this.basisX, y, z);
    arm.quaternion.slerp(this.aimRotation.setFromRotationMatrix(this.rotationBasis), alpha);
    const flex = Math.PI - Math.acos(THREE.MathUtils.clamp(
      (upperArm * upperArm + lowerArm * lowerArm - distance * distance) / (2 * upperArm * lowerArm), -1, 1));
    elbows[index].rotation.x = THREE.MathUtils.lerp(elbows[index].rotation.x, -flex, alpha);
  }

  private aimHand(index: 0 | 1, direction: THREE.Vector3, alpha: number): void {
    const { elbows, wrists } = this.rig;
    elbows[index].getWorldQuaternion(this.parentRotation).invert();
    if(direction.lengthSq()<1e-10)return;
    direction.applyQuaternion(this.parentRotation).normalize();
    wrists[index].quaternion.slerp(this.aimRotation.setFromUnitVectors(handAxis, direction), alpha);
  }

  // A social contact is authored at the palm, not the wrist joint.
  // Leave the two palms a small clearance so both hand meshes remain visible.
  syncFitnessGrip(points:readonly [THREE.Vector3,THREE.Vector3]):void{
    if(!this.activity?.startsWith('gym'))return;
    for(const i of [0,1] as const)this.reachPartnerPalm(i,points[i],1,0);
  }
  /** Visual-only platonic greeting; does not invoke family gestures or hearts. */
  poseFriendGreetingLean(weight:number){
    const d=this.rig,lean=.055*weight;
    d.chest.rotation.set(lean,0,0);d.chest.position.set(0,(1-Math.cos(lean))*d.waistY,-Math.sin(lean)*d.waistY);
    d.head.rotation.set(-.035*weight,.14*weight,0);
    this.root.updateWorldMatrix(true,true);
  }
  poseFriendGreetingPalm(contact:THREE.Vector3,amount:number,hand:0|1=1):THREE.Vector3{
    this.reachPartnerPalm(hand,contact.clone(),amount,0);
    this.root.updateWorldMatrix(true,true);
    return this.snowPalm(hand,new THREE.Vector3());
  }
  private reachPartnerPalm(hand:0|1,contact:THREE.Vector3,amount:number,clearance=.012):void{
    const shoulder=hand===0?this.leftArm:this.rightArm;
    shoulder.getWorldPosition(this.handDirection);
    this.handDirection.subVectors(contact,this.handDirection).normalize();
    contact.addScaledVector(this.handDirection,-(.055+clearance));
    this.reach(hand,contact,amount,.72);
    this.aimHand(hand,this.handDirection,amount);
  }

  private animateCareContact(a:number,alpha:number){
    const id=this.vanityKind!,d=this.rig,prop=this.vanityProp,f=careFrame(id,a);
    const blend=Math.min(1,f.blend*alpha*8),stroke=f.stroke;
    this.careContactError=null;
    if(prop&&id.startsWith('bathHair')){prop.visible=f.phase==='hold';if(this.hairTreatmentFoam)this.hairTreatmentFoam.visible=f.phase==='shampoo'||f.phase==='hairMask'||(id!=='bathHairWash'&&f.phase==='relax'&&a>=38);}else if(prop){prop.visible=f.phase!=='relax'&&f.phase!=='apply'&&(f.phase!=='bodyCream'||a<38);if(this.activity==='bath')for(const c of prop.children)c.visible=c.name===(f.phase==='bomb'&&a<3.15?'bomb':f.phase==='shave'?'razor':f.phase==='bodyCream'?'cream':'');}
    if(blend<.002)return;
    const touch=(hand:0|1,point:THREE.Vector3,axis:THREE.Vector3,offset=.055)=>{
      this.careGoal.copy(point);this.careDirection.copy(axis).normalize();
      this.target.copy(this.careGoal).addScaledVector(this.careDirection,-offset);
      this.reach(hand,this.target,blend,.70);
      this.aimHand(hand,this.handDirection.copy(this.careDirection),blend);
      const error=d.wrists[hand].localToWorld(this.toolTip.set(0,-offset,0)).distanceTo(this.careGoal);
      this.careContactError=Math.max(this.careContactError??0,error);
    };
    if(['shampoo','hairMask','rinse'].includes(f.phase)){
      for(const hand of [0,1] as const){const side=hand===0?-1:1;d.head.localToWorld(this.toolSurface.set(side*(.174+.014*stroke),.075+.05*stroke,.03+.035*Math.cos(a*2)));touch(hand,this.toolSurface,this.toolAxis.set(-side*.65,.70,-.16).applyAxisAngle(up,this.root.rotation.y));}
    }else if(f.phase==='dry'||f.phase==='straighten'||f.phase==='curl'){
      const p=.5+.5*stroke;d.head.localToWorld(this.toolSurface.set(.215+(f.phase==='dry'?.10:.02),.055-.17*p,.035+.025*Math.cos(a*2)));
      touch(1,this.toolSurface,this.toolAxis.set(-.35,.86,-.18).applyAxisAngle(up,this.root.rotation.y),f.phase==='dry'?.157:.145);
      if(prop&&f.blend>.75)this.careContactError=prop.localToWorld(this.toolTip.set(0,f.phase==='dry'?-.132:-.12,0)).distanceTo(this.careGoal);
      d.head.localToWorld(this.toolSurface.set(-.181,-.03-.09*p,.09));touch(0,this.toolSurface,this.toolAxis.set(.65,.60,-.24).applyAxisAngle(up,this.root.rotation.y));
    }else if(f.phase==='bomb'){
      d.chest.localToWorld(this.target.set(.13,this.rightArm.position.y-.28,.32+.11*f.stroke));
      this.reach(1,this.target,blend,.65);this.aimHand(1,this.handDirection.set(0,-.72,.60).applyAxisAngle(up,this.root.rotation.y),blend);
    }else if(f.phase==='shave'){
      // Follow the moving knee and thigh, not a fixed spot in the bathroom.
      const leg=this.rightLeg;
      leg.localToWorld(this.toolSurface.set(.015,-d.thighLength*(.68+.12*stroke),.09));
      const axis=this.toolAxis.set(0,-.86,.50).applyAxisAngle(up,this.root.rotation.y);
      touch(1,this.toolSurface,axis,.105);
      if(prop&&f.blend>.75)this.careContactError=prop.localToWorld(this.toolTip.set(0,-.085,0)).distanceTo(this.careGoal);
    }else if(f.phase==='lip'){
      d.head.localToWorld(this.toolSurface.set(.016+.020*stroke,-.134,.175));
      // Balm points towards the lip, not through the face.
      touch(1,this.toolSurface,this.toolAxis.set(-.10,.50,-.86).applyAxisAngle(up,this.root.rotation.y),.103);
      if(prop&&f.blend>.75)this.careContactError=prop.localToWorld(this.toolTip.set(0,-.0775,0)).distanceTo(this.careGoal);
    }else if(f.phase==='hold'){
      d.chest.localToWorld(this.target.set(.12,this.rightArm.position.y-.25,.31));
      this.reach(1,this.target,blend,.65);this.aimHand(1,this.handDirection.set(0,-.82,.38).applyAxisAngle(up,this.root.rotation.y),blend);
    }else if(f.phase==='dispense'||id==='handCream'||f.phase==='bodyCream'){
      d.chest.localToWorld(this.target.set(-.095,this.leftArm.position.y-.29,.33));
      this.reach(0,this.target,blend,.62);this.aimHand(0,this.handDirection.set(.42,.12,.90).applyAxisAngle(up,this.root.rotation.y),blend);
      d.wrists[0].localToWorld(this.toolSurface.set(0,-.052,.035));
      this.toolSurface.y+=.028+.014*stroke;
      touch(1,this.toolSurface,this.toolAxis.set(-.65,-.45,.38).applyAxisAngle(up,this.root.rotation.y),f.phase==='apply'||(f.phase==='bodyCream'&&a>=38)?.055:.07);
    }else if(f.phase==='apply'){
      // Container stays away from the face. Both bare palms follow cheek
      // targets relative to the live head, with a small surface clearance.
      for(const hand of [0,1] as const){
        const side=hand===0?-1:1;
        d.head.localToWorld(this.toolSurface.set(side*(.125+.018*stroke),-.095+.035*stroke,.166));
        touch(hand,this.toolSurface,this.toolAxis.set(-side*.28,.63,-.72).applyAxisAngle(up,this.root.rotation.y));
      }
    }
  }

  private readonly toolAxis=new THREE.Vector3();
  private readonly toolGoal=new THREE.Vector3();
  private readonly toolOffset=new THREE.Vector3();
  private readonly toolRotation=new THREE.Quaternion();
  private readonly toolHandRotation=new THREE.Quaternion();
  private readonly toolTip=new THREE.Vector3();
  private readonly toolSurface=new THREE.Vector3();
  private toolError:number|null=null;

  // Solve the wrist from the actual working end, not just point a utensil
  // toward a target after the wrist has been animated independently.
  private toolContact(tool:THREE.Object3D,point:THREE.Vector3,tipZ:number,tipY:number,yaw:number,pitch:number,bristlesDown=false):void{
    this.toolGoal.copy(point);
    this.toolAxis.set(Math.sin(yaw),pitch,Math.cos(yaw)).normalize().applyAxisAngle(up,this.root.rotation.y);
    this.basisX.crossVectors(up,this.toolAxis).normalize();
    this.basisZ.crossVectors(this.toolAxis,this.basisX).normalize();
    if(bristlesDown){this.basisX.negate();this.basisZ.negate();}
    this.toolRotation.setFromRotationMatrix(this.rotationBasis.makeBasis(this.basisX,this.basisZ,this.toolAxis));
    this.toolHandRotation.setFromUnitVectors(handAxis,this.toolAxis);
    // Handle center is 4.5 cm from the origin; keep it in the palm.
    this.toolOffset.set(0,tipY,tipZ-.045).applyQuaternion(this.toolRotation);
    this.target.copy(this.toolGoal).sub(this.toolOffset).addScaledVector(this.toolAxis,-.055);
    this.reach(1,this.target,1,.65);
    this.rig.elbows[1].getWorldQuaternion(this.parentRotation).invert();
    this.rig.wrists[1].quaternion.copy(this.parentRotation).multiply(this.toolHandRotation);
    this.rig.wrists[1].getWorldQuaternion(this.parentRotation).invert();
    tool.quaternion.copy(this.parentRotation).multiply(this.toolRotation);
    tool.position.set(0,0,.045).applyQuaternion(tool.quaternion).negate();
    tool.position.y-=.055;
    this.toolTip.copy(tool.localToWorld(this.target.set(0,tipY,tipZ)));
    this.toolError=this.toolTip.distanceTo(this.toolGoal);
  }
  kitchenQA(){return {tool:this.spoon.visible?'spoon':this.props.fork.visible?'fork':this.props.knife.visible?'knife':this.props.spatula.visible?'spatula':this.props.tongs.visible?'tongs':null,
    error:this.toolError,portion:this.mealBite.visible,elapsed:this.activityTime};}

  /** World-space station target with offsets in the actor's facing direction.
   * Reusing the scratch vectors avoids per-frame garbage on mobile. */
  private stationTarget(surface: THREE.Vector3, sideways: number, height: number, forward: number): THREE.Vector3 {
    return this.target.copy(surface).add(
      this.handDirection.set(sideways, height, forward).applyAxisAngle(up, this.root.rotation.y));
  }

  update(dt: number, steer?: Steering, pathDt = dt): void {
    this.clock += dt;
    this.syncBathPrivacy();
    this.gestureTime += dt;
    this.activityTime += dt;

    if(this.partnerGesture)this.partnerGesture.time+=dt;
    if(this.arenaTargetPose)this.arenaTargetPose.pulse=Math.max(0,this.arenaTargetPose.pulse-dt);
    if(this.arenaDancePulse){this.arenaDancePulse.time+=dt;if(this.arenaDancePulse.time>.42)this.arenaDancePulse=null;}
    const poolStep=this.poolStepTravel;this.poolStepTravel=0;
    const districtStepDt=this.districtStepDt;this.districtStepDt=0;
    // Timed coffee delivery must keep up with the authoritative route clock.
    // Substep movement only, retaining the existing steering/obstacle checks.
    const firstStep=Math.min(pathDt,.20);
    let walked=this.advance(firstStep,steer);
    for(let remaining=pathDt-firstStep;remaining>1e-6&&this.isWalking();){
      const step=Math.min(remaining,.20);
      walked+=this.advance(step,steer);remaining-=step;
    }
    const traveled = walked+poolStep+(this.activity==='badminton'||this.activity==='pingPong'?this.badmintonTravel:0);this.badmintonTravel=0;
    const sport=this.activity==='badminton'||this.activity==='pingPong';
    const finishingStep=walked>.001&&this.pose==='idle'&&!this.activity&&!this.gesture&&!this.partnerGesture;
    const walking = (this.waypoints.length > 0 || sport || poolStep>0 || finishingStep) && traveled > .001;
    const alpha = 1 - Math.exp(-dt * 11);
    const targetMotion=walking?(sport?1:walkMotionTarget(traveled,districtStepDt||(poolStep>0?dt:pathDt),HOME_WALK_SPEED)):0;
    this.gaitBlend = THREE.MathUtils.lerp(this.gaitBlend,targetMotion,
      1-Math.exp(-dt*(targetMotion<this.gaitBlend?14:11)));
    const strideLength = walkStrideLength(this.id);
    this.gait = (this.gait + traveled / strideLength) % 1;
    const t = this.clock + (this.id === 'vlad' ? 0 : 1.9);
    const seated = this.pose === 'sit' || this.pose === 'work';
    const asleep = this.pose === 'sleep';
    const reclining=this.partnerGesture?.motion==='bedRest'||this.activity==='bedPhone144'||this.activity==='spaRecline'||this.activity==='spaMassage';
    const resting=asleep||reclining;
    this.restTime=resting?this.restTime+dt:0;
    const rest=resting?sleepPosture(this.id,this.restTime,reclining):null;
    if(rest&&this.activity==='bedPhone144'){
      rest.roll=0;rest.lift=.045;rest.headYaw=0;rest.headRoll=0;rest.headPitch=.18;rest.chestPitch=.035;
      for(const leg of rest.legs)Object.assign(leg,{x:-.045,y:0,z:0,bend:.10,end:0});
      for(const arm of rest.arms)Object.assign(arm,{x:-.20,y:0,z:0,bend:-.70,end:0});
    }
    if(rest&&(this.activity==='spaMassage'||this.activity==='spaRecline')){rest.roll=0;rest.lift=0;rest.headYaw=this.activity==='spaMassage'?.34:.08;rest.headRoll=0;rest.headPitch=0;rest.chestPitch=0;for(const arm of rest.arms)Object.assign(arm,{x:-.10,y:0,z:0,bend:-.20,end:0});for(const leg of rest.legs)Object.assign(leg,{x:0,y:0,z:0,bend:.06,end:0});}
    this.seatBlend = THREE.MathUtils.lerp(this.seatBlend,seated?1:0,1-Math.exp(-dt*(walking?18:9)));
    const weightTransfer = this.seatBlend*(1-this.seatBlend)*4;
    const transfer=seatTransfer(this.seatBlend,seated);
    const care = this.activity === 'pet' || this.activity === 'brush' || this.activity === 'feed'||this.activity==='treat'||this.activity==='bathe'||this.activity==='bedTogether';
    const breath = Math.sin(t * (asleep ? 1.35 : 1.85));
    let lean = this.pose === 'work' ? 0.26 : this.activity === 'cook' ? 0.14 : care ? 0.48 : 0;
    if (this.pose === 'sit' && !this.activity) lean = -0.08;
    let gaze = asleep ? 0.04 : this.pose === 'work' ? 0.16 : this.activity === 'cook' ? 0.22 : care ? 0.33 : 0;
    const stridePhase = this.gait * Math.PI * 2;
    const motion = resting?0:this.gaitBlend*(1-this.seatBlend);
    // Idle-only, cosmetic reactions. Never steal control, stop a route or move
    // the navigation root. Reset immediately for every gameplay animation.
    const canReact = this.pose === 'idle' && !this.smoking && !this.activity && !this.gesture && !this.partnerGesture &&
      !this.carryingBook && !this.workCoffeeCarrying && !this.catchProp && this.conversationYaw===null && this.closingBook <= 0 && !this.waypoints.length &&
      traveled < 0.0001 && motion < 0.08;
    if (!canReact) {
      this.needReaction = null;
      this.needReactionTime = 0;
      this.needReactionCooldown = Math.max(this.needReactionCooldown, 4);
    } else if (this.needReaction && !reactionAllowed(this.needs, this.needReaction)) {
      this.needReaction = null;
      this.needReactionTime = 0;
      this.needReactionCooldown = 2.5;
    } else if (this.needReaction) {
      this.needReactionTime += dt;
      if (this.needReactionTime >= NEED_REACTION_DURATION) {
        this.needReaction = null;
        this.needReactionCooldown = 15 + (this.needReactionTurn % 3) * 3.5 +
          (this.id === 'alina' ? 2.5 : 0);
      }
    } else {
      this.needReactionCooldown -= dt;
      if (this.needReactionCooldown <= 0) {
        this.needReaction = pickNeedReaction(this.needs, this.needReactionTurn++);
        this.needReactionTime = 0;
        if (!this.needReaction) this.needReactionCooldown = 2.5;
      }
    }
    // Natural habits fill quiet moments, but real need warnings take
    // precedence. In particular a yawn/urgent bladder gesture never gets
    // replaced by a cheery cosmetic action. Nothing here moves the root.
    const canIdle = canReact && this.wakeStretch144===null && !!this.needs && !this.needReaction &&
      !pickNeedReaction(this.needs, 0);
    if (!canIdle || (this.idleGesture && !residentIdleAllowed(this.idleGesture, this.idleContext))) {
      this.idleGesture = null;
      this.greeting=false;
      this.idleGestureTime = 0;
      this.idleCooldown = Math.max(this.idleCooldown, canReact ? 3 : 4);
    } else if (this.idleGesture) {
      this.idleGestureTime += dt;
      if (this.idleGestureTime >= RESIDENT_IDLE_SECONDS) {
        this.idleGesture = null;
        this.greeting=false;
        this.idleGestureTime = 0;
        this.idleCooldown = 6.8 + ((this.idleTurn * 7) % 5) * 1.45 +
          (this.id === 'alina' ? 1.3 : 0);
      }
    } else {
      this.idleCooldown -= dt;
      if(this.clock<=this.arrivalUntil&&residentIdleAllowed('noticePartner',this.idleContext)&&
        expressiveDemeanor(this.needs,'idle',this.emotion).friendly){
        this.idleGesture='noticePartner';
        this.idleGestureTime=0;
        this.greeting=true;
        this.arrivalUntil=-1;
        this.nextGreeting=this.clock+80;
      }else if(this.clock<=this.petArrivalUntil &&
        residentIdleAllowed('noticePet',this.idleContext) &&
        this.needs!.mood>=35 && this.needs!.energy>=24 && this.needs!.hunger>=20){
        this.idleGesture='noticePet';
        this.idleGestureTime=0;
        this.petArrivalUntil=-1;
        this.nextPetNotice=this.clock+70;
      }else if (this.idleCooldown <= 0) {
        this.idleGesture = chooseResidentIdle(this.id, this.idleContext, this.idleTurn++);
        this.idleGestureTime = 0;
      }
    }
    const next = this.waypoints[0];
    const turn = next ? THREE.MathUtils.euclideanModulo(
      Math.atan2(next.x - this.root.position.x, next.z - this.root.position.z) - this.root.rotation.y + Math.PI,
      2 * Math.PI,
    ) - Math.PI : 0;
    const lead = THREE.MathUtils.clamp(turn * 0.42, -0.19, 0.19) * motion;
    // Settle the arm swing near arrival without changing the stride or route.
    const settling = this.waypoints.length === 1 && next
      ? THREE.MathUtils.smoothstep(this.root.position.distanceTo(next), 0.02, 0.45) : 1;
    // Upright walking: very small, soft pelvis displacement instead of a
    // permanent 12 cm squat. Knee reach is solved with shorter foot arcs.
    const stanceDrop = walkPelvisDrop(this.gait, motion);
    const data = this.rig;
    const armA = this.leftArm, armB = this.rightArm;
    let leftY = -data.upperArm - data.lowerArm + 0.018;
    let rightY = leftY;
    const emotionMode=asleep?'sleep':this.activity||this.gesture||this.partnerGesture||seated||this.carryingBook||this.closingBook>0||this.foodContainer.visible?'busy':motion>.08?'walking':'idle';
    const demeanor=expressiveDemeanor(this.needs,emotionMode,this.emotion);
    let leftZ = -0.22 * demeanor.swing * Math.cos(stridePhase - 0.18) * motion * (0.38 + 0.62 * settling);
    let rightZ = -leftZ;
    let armSpread = -0.074 - motion * 0.009 * Math.sin(stridePhase);
    if (this.carryingBook && this.activity !== 'read') {
      rightY = -.38;
      rightZ = .23;
    }
    if (this.foodContainer.visible) {
      rightY = -.32;
      rightZ = .30;
    }
    let expression = asleep ? 0.07 : 0.055 + 0.055 * Math.max(0, Math.sin(t * 0.39)) ** 5;
    if (asleep||reclining) {
      // Relax the arms beside the torso. The old bent-chest pose rotated the
      // hands straight up into the air when the whole rig reclined in bed.
      leftY = -data.upperArm - data.lowerArm + 0.11;
      rightY = -data.upperArm - data.lowerArm + 0.13;
      leftZ = 0.04;
      rightZ = 0.06;
      armSpread = -0.11;
    }
    if (seated) {
      leftY = rightY = -0.44;
      leftZ = rightZ = 0.29;
    }
    if (this.pose === 'work') {
      // Existing keyboard placement is untouched. Add believable cycles:
      // bursts of typing, a short pause to check the monitor, then typing.
      const variant=this.homeWorkStyle?HOME_JOBS[this.homeWorkStyle as keyof typeof HOME_JOBS]?.animation??0:0;
      const cycle=(t*(1+variant*.035) + (this.id==='vlad'?0:2.8))%11.6;
      const pause=THREE.MathUtils.smoothstep(cycle,4.8,5.5) *
        (1-THREE.MathUtils.smoothstep(cycle,6.6,7.15));
      gaze += 0.032*Math.sin(t*1.18) - .10*pause;
      lean+=.035*pause+(this.homeWorkStyle?Math.sin(t*.36+variant)*(.012+variant*.003):0);
      if(this.homeWorkStyle)gaze+=Math.sin(t*.75+variant)*(.02+variant*.004);
      const beats=1-pause;
      const leftTap = beats * Math.max(0, Math.sin(t * 9.0)) ** 2;
      const rightTap = beats * Math.max(0, Math.sin(t * 11.4 + 1.3)) ** 2;
      leftY = 0.097 - leftTap * 0.022;
      rightY = 0.100 - rightTap * 0.022;
      leftZ = 0.48 + leftTap * 0.025;
      rightZ = 0.51 + rightTap * 0.027;
    }

    let crouch = 0;
    let bite = 0;
    const a = this.activityTime;
    const activityEase = this.activity ? THREE.MathUtils.smoothstep(a,.02,.42) : 0;
    const kitchenStep = this.activity === 'cook' ? kitchenMove(this.cookingRecipe,a) : undefined;
    const barbecueStep = this.activity === 'grill' ? grillMove(this.cookingRecipe,a) : undefined;
    if (this.activity) {
      switch (this.activity) {
        case 'lakeGather': {const f=groveFrame(this.id,a);crouch=.40*f.crouch;lean=.54*f.crouch;gaze=.45*f.crouch+.12*Math.sin(a*.7);break;}
        case 'garden': {
          const steady=THREE.MathUtils.smoothstep(a,.12,.87);
          const water=this.garden?.action==='water',harvest=this.garden?.action==='harvest';
          const highHarvest=harvest&&this.garden!.target.y>.9;
          crouch=steady*(water?.04:highHarvest?.07:harvest?.18:.26);
          lean=steady*(water?.12:highHarvest?.27:harvest?.36:.52);
          gaze=steady*(water?.25:.54);
          break;
        }
        case 'cook':
          leftY = -.24;
          rightY = -.218 + Math.sin(a * (kitchenStep==='chop'?7:4.2))*.032;
          leftZ = .36;
          rightZ = .43 + Math.cos(a*4.2)*.053;
          lean = kitchenStep==='knead'?.17:.13;
          gaze = .20;
          break;
        case 'prep':
          leftY = -.24;
          rightY = -.19 + Math.sin(a*6.0)*.045;
          leftZ=.33; rightZ=.41;
          lean=.14; gaze=.20;
          break;
        case 'eat': {
          // Pick up a portion, bring it to the mouth, chew and rest between bites.
          // Each resident eats at a slightly different rhythm.
          if(this.venueDrinkTime!==undefined){
            // A long drink is not an endless meal animation: relax the free hand and look ahead.
            const sip=venueSipFrame(this.venueDrinkTime,this.id);
            bite=sip;rightY=-.32;rightZ=.30;leftY=-.40;leftZ=.30;
            gaze=.025+.075*sip;lean=.018+.024*sip;expression=.035;break;
          }
          const meal = mealGesture(this.mealSlow?a/2.8:a, this.id);
          if(isHomeDrink(this.diningDish)){meal.chew=0;meal.loaded=0;}
          bite = meal.lift;
          rightY = THREE.MathUtils.lerp(-0.40, 0.145, bite);
          rightZ = THREE.MathUtils.lerp(0.36, 0.12, bite);
          leftY = -0.43 + meal.settle * 0.025;
          leftZ = 0.30 + meal.settle * 0.018;
          gaze = .15 + .11 * bite - .035 * meal.chew + meal.glance;
          lean = .045 + .013 * meal.chew;
          expression = .065 + chewPulse(this.mealSlow?a/2.8:a,meal.chew,this.id) * .095;
          if(this.mealSlow&&this.parkChatUntil>this.clock&&bite<.15){leftY+=.11*Math.sin(a*2.8);leftZ+=.16;expression=.18+.10*Math.sin(a*5);gaze=.015;}
          break;
        }
        case 'dishes':
          // Both hands rinse the carried plate over the sink.
          leftY = -.11 + .04 * Math.sin(a * 4);
          rightY = -.09 - .04 * Math.sin(a * 4);
          leftZ = rightZ = .35;
          lean = .15;
          gaze = .22;
          break;
        case 'wash':
          leftY = -0.07 + 0.048 * Math.sin(a * 4.3);
          rightY = -0.08 - 0.048 * Math.sin(a * 4.3);
          leftZ = rightZ = 0.29;
          gaze = 0.10;
          break;
        case 'vanity': {
          const id=this.vanityKind,cycle=Math.sin(a*2.6),lift=.5+.5*Math.sin(a*1.7);
          if(id==='brush'||id==='style'||id==='fancy'||id==='vladStyle'){rightY=.19+.15*cycle;rightZ=.10+.045*Math.cos(a*2.6);leftY=-.22+.13*lift;leftZ=.22;armSpread=.22;gaze=.04;}
          else if(id==='perfume'||id==='vladPerfume'){rightY=-.02+.13*lift;rightZ=.26;leftY=-.23;gaze=.06;}
          else if(id==='vladShave'){rightY=.065+.07*cycle;rightZ=.18+.015*Math.cos(a*3);leftY=-.28;gaze=.04;}
          else if(id==='handCream'){rightY=-.12+.05*cycle;leftY=-.12-.05*cycle;leftZ=rightZ=.29;gaze=.16;}
          else if(id==='lipCare'){rightY=.055+.025*cycle;rightZ=.19;leftY=-.24;gaze=.05;}
          else if(id==='skin'||id==='hydrate'||id==='serum'||id==='faceMask'){rightY=.07+.08*cycle;rightZ=.18;leftY=.04-.08*cycle;leftZ=.18;gaze=.04;}
          else {rightY=.10+.055*cycle;rightZ=.17+.015*Math.cos(a*3.4);leftY=-.24;gaze=.02;}
          lean=.02;break;
        }
        case 'teeth': {
          // Keep the brush near the mouth, not above the eye/temple. Tiny
          // strokes are enough; the head should not intersect the forearm.
          const stroke = Math.sin(a*8.0);
          rightY = .075 + stroke*.018;
          rightZ = .19 + stroke*.020;
          leftY = -.31;
          gaze = .07;
          this.props.brush.visible = true;
          break;
        }
        case 'washHands':
          lean = .24;
          crouch = .08;
          gaze = .28;
          break;
        case 'fishing':
          lean=.04;gaze=.10;leftY=-.12;rightY=-.12;leftZ=.30;rightZ=.30;break;
        case 'grill':
          lean = .16;
          gaze = .18;
          break;
        case 'watch': {
          // Keep the established sofa pose. React with small gestures to the
          // genre, without popping up or resetting another character's seat.
          const beat=Math.max(0,Math.sin(a*.93));
          const laugh=this.reaction>0?beat*beat:0;
          const tense=this.reaction<0?Math.max(0,Math.sin(a*2.4)):0;
          const relax=.5+.5*Math.sin(a*.46+(this.id==='vlad'?0:1.4));
          gaze=-.05+Math.sin(a*1.22)*.047+.16*tense-.035*laugh;
          lean=-.07 + tense*.048 - laugh*.038;
          leftY=-.43 + laugh*.09 - tense*.04;
          rightY=-.40 + laugh*.19 - tense*.06;
          leftZ=.26 + laugh*.035;rightZ=.26 + laugh*.11;
          armSpread=-.06+relax*.025;
          expression=this.reaction>0?.15+laugh*.5:this.reaction<0?.035:.08;
          break;
        }
        case 'shower':
          leftY = .20 + Math.sin(a * 4) * .13;
          rightY = .23 - Math.sin(a * 4) * .14;
          leftZ = rightZ = .24;
          armSpread = .15;
          gaze = .10 + Math.sin(a * 2.1) * .08;
          break;
        case 'snowTube':
          if(seated){lean=.27+.055*Math.sin(a*.66)-.42*this.tubeSpill;leftY=rightY=-.42+.37*this.tubeSpill;leftZ=rightZ=.19+.12*this.tubeSpill;armSpread=.36+.23*this.tubeSpill;gaze=.025+.18*this.tubeSpill;}
          break;
        case 'snowSkate': {
          if(!this.snowSkating)break;
          const stroke=Math.sin(a*3.65);
          lean=.18;gaze=.025;crouch=.065+.025*Math.abs(stroke);armSpread=.29;
          leftY=-.23+.085*stroke;rightY=-.23-.085*stroke;leftZ=.17;rightZ=.17;
          break;
        }
        case 'snowPack': {
          const reach=(1+Math.sin(a*2.35))*.5;
          crouch=.15+.20*reach;lean=.24+.21*reach;gaze=.25;
          leftY=-.17-.12*reach;rightY=-.17-.12*reach;leftZ=rightZ=.25+.11*reach;
          break;
        }
        case 'snowToss': {
          const clock=this.snowPlayClock;
          const frame=snowBallFrame(this.id,clock?.elapsed??a,clock?.paired??false);
          const t=frame.phase,throwing=Math.sin(Math.min(1,Math.max(0,(t-.38)/.83))*Math.PI);
          lean=.16*throwing;rightY=-.13+.41*throwing;rightZ=.18+.23*throwing;
          leftY=-.21;leftZ=.24;crouch=frame.reacting?.18:t>2&&t<3.6?.12*Math.sin((t-2)*1.96):.045;gaze=.14;
          if(frame.reacting){leftY=rightY=.14;leftZ=rightZ=.25;gaze=.24;}
          break;
        }
        case 'snowAngel': {
          const sweep=.5+.5*Math.sin(a*2.8);
          leftY=rightY=-.18+.30*sweep;armSpread=.18+.65*sweep;leftZ=rightZ=.15;
          break;
        }
        case 'resortSauna':{lean=.045+.025*Math.sin(a*.65);gaze=.035;leftY=-.32;leftZ=.16;rightY=-.25;rightZ=.26;break;}
        case 'resortSup':{const phase=Math.sin(a*2.6);lean=.12+.08*phase;gaze=.10;leftY=.05;rightY=-.15;leftZ=.3;rightZ=.30;break;}
        case 'resortCatamaran':{lean=.08+.025*Math.sin(a*4);gaze=.025;leftY=rightY=-.32;leftZ=rightZ=.20;break;}
        case 'spaSwim': {
 const stroke=Math.sin(a*2.7);leftY=.05+.26*stroke;rightY=.05-.26*stroke;leftZ=.30+.12*stroke;rightZ=.30-.12*stroke;armSpread=.33;lean=.08;gaze=.04;break;
 }
        case 'snowTubRest':
          lean=-.105;leftY=rightY=-.34;leftZ=.18;rightZ=.23;
          armSpread=.13;gaze=.035*Math.sin(a*.84);
          break;
        case 'bath':
          leftY = rightY = -.37;
          leftZ = .19;
          rightZ = .26;
          gaze = -.04 + Math.sin(a * 1.3) * .06;
          lean = -.13;
          if(this.vanityKind){const f=careFrame(this.vanityKind,a);lean=-.25;if(f.phase==='bomb'){rightY=-.12;rightZ=.30;leftY=-.22;gaze=.10;}else if(f.phase==='shave'){lean=.18*f.blend-.25*(1-f.blend);gaze=.27*f.blend;leftY=-.18;rightY=-.29;}else if(f.phase==='bodyCream'){lean=.04;gaze=.13;leftY=-.16;rightY=-.15;}}
          break;
        case 'toilet':
          leftY = rightY = -.43;
          leftZ = rightZ = .24;
          gaze = .12;
          lean = .08;
          break;
        case 'tidy':
          leftY = -0.27 + 0.11 * Math.sin(a * 3);
          rightY = -0.21 - 0.11 * Math.sin(a * 3);
          leftZ = 0.36; rightZ = 0.43;
          crouch = 0.055;
          lean = 0.15;
          break;
        case 'coffee':
          leftY = -.32 + .045 * Math.sin(a * 2.8);
          rightY = -.15 + .085 * Math.sin(a * 3.4);
          leftZ = .31;
          rightZ = .29 + .045 * Math.cos(a * 3.4);
          gaze = .18;
          lean = .10;
          break;
        case 'tea':
          leftY = -0.34;
          rightY = -0.10 + 0.11 * Math.sin(a * 2.8);
          leftZ = 0.27; rightZ = 0.21;
          gaze = 0.16;
          break;
        case 'reach': {
          const reach = Math.sin(Math.PI * Math.min(1, a / 1.45));
          rightY = -.52 + .46 * reach;
          rightZ = .16 + .38 * reach;
          lean = .14 * reach;
          gaze = .17;
          break;
        }
        case 'chat': {
          const speaking = Math.sin(a * 1.52 + (this.id === 'alina' ? Math.PI : 0));
          const gesture = Math.max(0, speaking) * (.72 + .28 * Math.sin(a * 5));
          leftY = -.49 + .25 * gesture;
          rightY = -.48 + .34 * gesture;
          rightZ = .26 + .15 * gesture;
          gaze = .07 - .08 * Math.sin(a * 3.1);
          expression = .14 + .37 * gesture;
          break;
        }
        case 'gymRun': {
          const beat=Math.sin(a*8);leftY=rightY=-.27;leftZ=.23+beat*.18;rightZ=.23-beat*.18;lean=.10;crouch=.025*(1+Math.cos(a*16));break;
        }
        case 'gymCycle':case 'gymStep': {
          leftY=rightY=-.20;leftZ=rightZ=.39;lean=this.activity==='gymCycle'?.18:.06;crouch=this.activity==='gymStep'?.025*(1+Math.sin(a*8)):0;break;
        }
        case 'gymRow': {
          const pull=(1+Math.cos(a*3))/2;leftY=rightY=-.22+.12*pull;leftZ=rightZ=.52-.30*pull;lean=.23-.29*pull;break;
        }
        case 'gymPress': {
          const push=(1+Math.sin(a*2.8))/2;leftY=rightY=-.12+.09*push;leftZ=rightZ=.24+.30*push;armSpread=.13;break;
        }
        case 'gymPull': {
          const pull=(1+Math.sin(a*2.6))/2;leftY=rightY=.42-.62*pull;leftZ=rightZ=.22;armSpread=.33;lean=.07;break;
        }
        case 'gymSquat': {
          const down=(1+Math.sin(a*2.7))/2;leftY=rightY=.13;leftZ=rightZ=.12;armSpread=.37;crouch=.19*down;lean=.15*down;break;
        }
        case 'gymCurl': {
          const curl=(1+Math.sin(a*3))/2;leftY=rightY=-.51+.55*curl;leftZ=rightZ=.11+.13*curl;armSpread=.08;break;
        }
        case 'gymWarmup': {
          const cycle=a%8;
          if(cycle<4){const swing=Math.sin(a*2.7);leftY=-.32+.25*swing;rightY=-.32-.25*swing;leftZ=.30+.12*swing;rightZ=.30-.12*swing;armSpread=.22;lean=.025;crouch=.025*(1+Math.cos(a*5.4));}
          else{const roll=.5+.5*Math.sin(a*1.6);leftY=rightY=-.34+.55*roll;leftZ=rightZ=.14+.10*roll;armSpread=.35+.26*roll;lean=.05;}
          break;
        }
        case 'gymCooldown': {
          const hold=Math.sin(a*.72);leftY=.02+.32*Math.max(0,hold);rightY=.02+.32*Math.max(0,-hold);leftZ=rightZ=.10;armSpread=.45;lean=.15+.055*Math.cos(a*.72);gaze=.06;
          break;
        }
        case 'gymStretch': {
          const wave=Math.sin(a*.85);leftY=rightY=.28+.12*wave;leftZ=rightZ=.12;armSpread=.38;lean=.10+.10*wave;break;
        }
        case 'gymLeg': {
          leftY=rightY=-.35;leftZ=rightZ=.15;lean=-.08;break;
        }
        case 'stretch':
          leftY = rightY = 0.28 + 0.06 * Math.sin(a * 2);
          leftZ = rightZ = 0.11;
          armSpread = 0.28;
          expression = 0.15;
          break;
        case 'read':
          leftY = -.23;
          rightY = -.23 + .079*Math.sin(Math.PI*THREE.MathUtils.smoothstep(a%10.5,8.15,9.10));
          leftZ = rightZ = .36;
          armSpread = .31;
          gaze = .26+.034*Math.sin(a*1.3);
          break;
        case 'scrollPhone':
          rightY=-.25+.027*Math.sin(a*3.3);rightZ=.36;
          leftY=-.26+.034*Math.sin(a*4.1);leftZ=.31;
          armSpread=.24;gaze=.29;lean=.05;expression=.07;break;
        case 'phone':
          rightY = 0.075 + 0.016 * Math.sin(a * 2.3);
          rightZ = 0.11;
          gaze = 0.04;
          expression = 0.16;
          break;
        case 'music':
          leftY = -0.36 + 0.045 * Math.sin(a * 2.5);
          rightY = -0.36 - 0.045 * Math.sin(a * 2.5);
          gaze = 0.065 * Math.sin(a * 1.4);
          expression = 0.12;
          break;
        case 'modeling':gaze=.30;lean=.14;rightY=-.31;rightZ=.44;leftY=-.33;leftZ=.40;break;
        case 'journal':
          leftY = -0.33;
          rightY = -0.31 + 0.025 * Math.sin(a * 7);
          leftZ = 0.35; rightZ = 0.37;
          gaze = 0.23;
          break;
        case 'venueBowl':{
          const cycle=(a+(this.id==='alina'?7:0))%14,p=cycle%7,active=cycle<7;
          if(this.venueFrame?.groupHand&&!this.venueFrame.groupHand.reach){leftY=rightY=-.56;leftZ=rightZ=.025;lean=.025;gaze=.10;break;}
          const swing=this.venueFrame?.groupHand?Number(this.venueFrame.groupHand.reach):active?Math.sin(Math.PI*Math.max(0,Math.min(1,(p-.3)/2.4))):0;
          rightY=-.48+.38*swing;rightZ=.15+.42*swing;leftY=-.42;leftZ=.18;if(this.venueFrame?.groupHand){lean=.58;crouch=.24;break;}lean=this.venueFrame?.guest&&(this.venueFrame.groupHand??venueHandFrame('venueBowling',this.id,this.venueFrame.t,this.venueFrame.match)).reach?.70:.10+.24*swing;crouch=this.venueFrame?.guest&&(this.venueFrame.groupHand??venueHandFrame('venueBowling',this.id,this.venueFrame.t,this.venueFrame.match)).reach?.32:.045*swing;break;
        }
        case 'venueHockey':{
          const beat=Math.sin(a*3.3+(this.id==='alina'?Math.PI:0));lean=this.venueFrame?.guest?.54:.22;rightY=-.38;rightZ=.42+.10*beat;leftY=-.43;leftZ=.29;gaze=.30;break;
        }
        case 'venueCards':case 'venueJenga':{
          const cycle=(a+(this.id==='alina'?4.5:0))%9,p=cycle%4.5,reach=this.venueFrame?.groupHand?.table?Number(this.venueFrame.groupHand.reach):cycle<4.5?Math.sin(Math.PI*Math.min(1,p/2.2)):0;
          lean=.12+(this.venueFrame?.groupHand?.table?.43:.22)*reach;rightY=-.39+.22*reach;rightZ=.26+.26*reach;leftY=-.35;leftZ=.25;gaze=.32;expression=.15;break;
        }
        case 'darts': {
          const aim=(Math.sin(a*2.2)+1)/2;rightY=-.12+.28*aim;rightZ=.24+.35*aim;gaze=.04;expression=.20;break;
        }
        case 'badminton': {
          const hit=this.badmintonFrame?.hit??0;lean=.12+.12*hit;rightY=-.20+.32*hit;rightZ=.25;leftY=-.22;leftZ=.24+.08*hit;gaze=-.08;expression=.20;break;
        }
        case 'pingPong': {
          const hit=this.tennisTarget?this.tennisHit:Math.max(0,Math.sin(a*3));lean=.18+.08*hit;rightY=-.32+.13*hit;rightZ=.35+.13*hit;leftY=-.30;leftZ=.26;gaze=.18;break;
        }
        case 'venueCue':
        case 'billiards': {
          if(this.venueFrame?.groupHand&&!this.venueFrame.groupHand.reach){lean=.025;gaze=.14;leftY=rightY=-.56;leftZ=rightZ=.025;break;}lean=this.venueFrame?.groupHand?.aim?.80:.38+.10*Math.sin(a*1.5);if(this.venueFrame?.groupHand?.aim)crouch=.075;gaze=.28;leftY=-.39;leftZ=.53;rightY=-.42+.08*Math.sin(a*3);rightZ=.30;break;
        }
        case 'chess': {
          const reach=Math.max(0,Math.sin(a*1.4));
          lean=.13+.13*reach;gaze=.28;leftY=-.42;leftZ=.26;
          rightY=-.36+.13*reach;rightZ=.28+.24*reach;expression=.14;break;
        }
        case 'salonWork': {
          const wash=this.salonStep==='salonWash';
          crouch=wash?.105:.025;
          lean=wash?.32:.12;
          gaze=wash?.30:.12;
          leftY=rightY=-.28;leftZ=rightZ=.30;expression=.12;
          break;
        }
        case 'consolePlay':lean=.13+.035*Math.sin(a*1.7);gaze=.015;expression=.24+.12*Math.sin(a*2.2);break;
        case 'games':
          // The existing reusable keyboard IK animates both hands.
          expression = 0.20;
          break;
        case 'bathe': {
          const stroke=Math.sin(a*4.7);({crouch,lean,gaze}=petCarePose('bathe',a));leftY=-.24;rightY=-.20+.045*stroke;leftZ=.40;rightZ=.45;expression=.17;break;
        }
        case 'brush': {
          // Short, repeatable strokes, with the body leaning toward the pet.
          // No navigation or physics movement: only bones and a held prop.
          const stroke = Math.sin(a * 6.2);
          ({crouch,lean,gaze}=petCarePose('brush',a));
          leftY = -.31;
          leftZ = .31;
          rightY = -.19 + .045 * stroke;
          rightZ = .40 + .055 * stroke;
          expression = .17;
          break;
        }
        case 'bedTogether':
          crouch=.55*(1-THREE.MathUtils.smoothstep(a,.5,2.4));lean=.55*(1-THREE.MathUtils.smoothstep(a,1,3.8));gaze=.35;expression=.25;leftY=rightY=-.55;leftZ=rightZ=.37;break;
        case 'play':
          expression = 0.42;
          leftY = -0.29 + Math.sin(a * 5) * 0.11;
          rightY = -0.29 - Math.sin(a * 5) * 0.11;
          leftZ = rightZ = 0.42;
          crouch = 0.14;
          gaze = 0.24;
          if(this.snowDogPlaying){
            const beat=.5+.5*Math.sin(a*Math.PI*2/3);
            crouch=.19+.32*beat;lean=.21+.38*beat;
            gaze=.30+.18*beat;leftY=-.38+.12*beat;rightY=-.30+.24*beat;
            leftZ=.27+.16*beat;rightZ=.30+.19*beat;
          }
          break;
        default:
          crouch=petCarePose(this.activity==='feed'?'feed':this.activity==='pet'?'pet':'treat',a).crouch;
          if(this.activity==='pet'){({lean,gaze}=petCarePose('pet',a));expression=.28;}
          leftY = -0.49;
          rightY = -0.455 + Math.sin(a * 4) * 0.034;
          leftZ = 0.20;
          rightZ = 0.40 + Math.sin(a * 4 + 1) * 0.07;
          break;
      }
    }
    let embrace = 0;
    let highFive = 0;
    const g = this.gestureTime;
    if (this.gesture) {
      // A high-five must remain visible long enough for both people to meet palms.
      // The earlier 1.4s envelope ended before much of the 5s co-op action.
      const duration = 5; // matched to the full cooperative server action
      // The high-five reaches full palm contact in the first half second,
      // then holds it for the joint action; normalizing across five seconds
      // used to delay the touch until after the other arm had already passed.
      const reach = this.gesture === 'hug'
        ? THREE.MathUtils.smoothstep(g,.12,.65) * (1-THREE.MathUtils.smoothstep(g,3.35,4.35))
        : THREE.MathUtils.smoothstep(g,.07,.28) * (1-THREE.MathUtils.smoothstep(g,4.05,4.75));
      if (this.gesture === 'hug') {
        expression = 0.11 + 0.72 * reach;
        gaze = 0.030 * reach;
        armSpread = -0.28 * (1 - reach) + 0.25 * reach;
        leftY = rightY = THREE.MathUtils.lerp(-0.56, -0.06, reach);
        leftZ = rightZ = reach * 0.44;
        embrace = reach * 0.14;
        lean = 0.20 * reach;
        this.heart.scale.setScalar(0.69 + reach * 0.26);
      } else {
        highFive = reach;
        expression = 0.10 + 0.56 * reach;
        // Both face each other. Their raised hands meet on the same side of
        // the shared center line by using opposite shoulders.
        if (this.id === 'vlad') { rightY = -0.56 + 0.76 * reach; rightZ = 0.36 * reach; }
        else { leftY = -0.56 + 0.76 * reach; leftZ = 0.36 * reach; }
        lean = 0.07 * reach;
      }
      if (g >= duration + .05) this.setPose('idle');
    }

    const pair=this.partnerGesture;
    let intimateContact=0;
    let partnerRoll=0, partnerHead=0, partnerReach=0, partnerForward=0,partnerYaw=0,partnerSide=0,partnerChestYaw=0;
    if(pair){
      const sec=pair.time;
      const rise=THREE.MathUtils.smoothstep(sec,.12,.78);
      // Contact is sustained for the server action's real duration (5 / 8 /
      // 13 seconds), then released gradually instead of freezing halfway.
      const longDance = pair.motion==='slowDance'||pair.motion==='dance';
      const shortContact = pair.motion==='hug'||pair.motion==='closeHug'||
        pair.motion==='kiss'||pair.motion==='cheek'||pair.motion==='highFive';
      const duration = pair.motion==='gift'?20:pair.motion==='sofaMassage'?40:pair.motion==='bedRest'?35:pair.motion==='sofaLean'||pair.motion==='sofaHug'?20:pair.motion==='sofaHands'?18:pair.motion==='cuddle'?15:longDance ? 13 : shortContact ? 5 : 8;
      const contact=rise*(1-THREE.MathUtils.smoothstep(sec,duration-1.45,duration-.40));
      switch(pair.motion){
        case 'hug':case 'closeHug': {
          const weight=contact;
          leftY=rightY=-.54+.47*weight; leftZ=rightZ=.39*weight;
          armSpread+=.32*weight; embrace=weight*.091; lean=.14*weight;
          partnerForward=(pair.motion==='closeHug'?.083:.071)*weight;
          partnerReach=weight;
          partnerRoll=.018*Math.sin(sec*1.65)*weight;
          expression=.13+.45*weight; partnerHead=(pair.leads?-.11:.14)*weight;
          break;
        }
        case 'kiss':case 'cheek':
          lean+=(pair.motion==='kiss'?.19:pair.leads?.17:.035)*contact;
          partnerForward=(pair.motion==='kiss'?.151:pair.leads?.146:.048)*contact;
          partnerHead=(pair.motion==='cheek'?.21:.22)*(pair.leads?-1:1)*contact;
          partnerRoll=(pair.leads?-.041:.028)*contact;
          crouch+=(this.id==='vlad'?.047:0)*contact;
          gaze+=(pair.leads?-.075:.055)*contact;
          intimateContact=contact;
          expression+=.13*rise-.08*contact;
          leftY+=.07*contact; rightY+=.11*contact;
          break;
        case 'holidayDecorate':case 'holidayCelebrate':{
          const celebrate=pair.motion==='holidayCelebrate',id=this.vanityProp?.name??'',spark=id.endsWith('sparklers');
          const duration=celebrate?(spark?20:12):18;
          const weight=rise*(1-THREE.MathUtils.smoothstep(sec,duration-1.6,duration-.2));
          rightY+=.65*weight;rightZ+=.36*weight;leftY+=.22*weight;
          if(!celebrate){rightY+=.23*Math.sin(sec*2.7)*weight;lean+=.055*Math.sin(sec*1.35)*weight;}
          else {rightZ+=.12*Math.sin(sec*2.1)*weight;expression+=.42*weight;}
          if(this.vanityProp&&celebrate){
            const particles=this.vanityProp.children.filter(c=>c.name==='holiday-particle');
            for(let i=0;i<particles.length;i++){
              const p=particles[i],age=spark?(sec*2.4+i*.137)%1:sec-2.1-i*.23,a=i*2.399;
              p.visible=sec>1.3&&age>=0&&age<(spark?1:3.5);
              if(p.visible){const radius=spark?.045+age*.23:Math.min(.72,age*.26);p.position.set(Math.cos(a)*radius,.19+(spark?age*.22:.55*age-.15*age*age),.025+Math.sin(a)*radius);p.rotation.set(age*4+i,age*3,a);}
            }
          }
          break;
        }
        case 'gift':
          partnerReach=contact;rightY+=.15*contact;leftY+=.15*contact;expression+=.30*rise;
          if(this.vanityProp)this.vanityProp.visible=pair.leads?sec<10:sec>=10;break;
        case 'sofaMassage':{
          const side=pair.partner?Math.sign(this.root.worldToLocal(pair.partner.bodyPosition(new THREE.Vector3())).x-this.figure.position.x):1;
          if(pair.leads){partnerReach=contact;partnerYaw=(side||1)*.30*contact;partnerRoll=-(side||1)*.12*contact;if(side>0)rightY+=.25*contact;else leftY+=.25*contact;}
          else {gaze+=.10*contact;partnerHead=.045*Math.sin(sec*1.8)*contact;}expression+=.23*rise;break;
        }
        case 'hands':case 'slowDance':
          partnerReach=contact; rightY+=.18*contact; leftY+=.12*contact; expression+=.24*contact;
          partnerRoll=pair.motion==='slowDance'?Math.sin(sec*1.6)*.095*contact:.03*contact; gaze-=.025*contact;
          break;
        case 'hair':case 'shoulder':
          partnerReach=pair.leads?contact:0;
          if(pair.leads) { rightY+=.43*contact; rightZ+=.22*contact; lean+=.06*contact; }
          else partnerHead=.10*contact;
          expression+=.20*rise; break;
        case 'cuddle':case 'sofaLean':case 'sofaHands':case 'sofaKiss':case 'sofaHug':{
          // Seats face the same direction. Derive the inward side from the actual
          // partner body anchor, including rotated purchased sofas.
          const side=pair.partner?Math.sign(this.root.worldToLocal(pair.partner.bodyPosition(new THREE.Vector3())).x-this.figure.position.x):this.id==='vlad'?-1:1;
          const inward=side||1;
          const strength=pair.motion==='sofaLean'?(pair.leads?1:.10):pair.motion==='sofaKiss'?.77:pair.motion==='sofaHands'?.20:.72;
          partnerRoll=-inward*.32*contact*strength;
          partnerHead=-inward*.18*contact*strength;
          partnerSide=inward*.045*contact*strength;
          partnerYaw=inward*(pair.motion==='sofaKiss'?.86:.24)*contact;
          partnerChestYaw+=inward*(pair.motion==='sofaKiss'?.56:pair.motion==='sofaHug'?.18:.06)*contact;
          if(pair.motion==='sofaHands'||pair.motion==='sofaHug'&&pair.leads)partnerReach=contact;
          if(inward>0)rightY+=.13*contact;else leftY+=.13*contact;
          if(pair.motion==='sofaKiss'){intimateContact=contact;expression+=.12*contact;}
          else expression+=.30*contact;
          break;
        }
        case 'teaTogether':{
          const speaking=Math.floor(sec/3)%2===(pair.leads?0:1);
          expression+=(speaking?.28:.12)*rise;gaze+=.035*Math.sin(sec*(speaking?3:1.5));
          if(pair.partner){const other=pair.partner.bodyPosition(new THREE.Vector3());const self=this.bodyPosition(new THREE.Vector3());const yaw=Math.atan2(other.x-self.x,other.z-self.z)-this.root.rotation.y;partnerYaw=THREE.MathUtils.clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-.48,.48)*rise;}
          break;
        }
        case 'musicTogether':
          expression+=.16*rise;partnerHead=.035*Math.sin(sec*2);gaze+=.035*Math.sin(sec*1.6);break;
        case 'bedRest':
          expression+=.16*rise;
          partnerYaw=(this.id==='vlad'?.18:-.18)*contact;
          gaze+=.025*Math.sin(sec*1.6);break;
        case 'dance':
          if(this.arenaDancePulse){const p=this.arenaDancePulse,k=Math.sin(Math.PI*Math.min(1,p.time/.42)),side=p.lane===0?-1:p.lane===3?1:0;partnerRoll=side*.16*k;partnerSide=side*.045*k;crouch+=.035*k;leftY+=.30*k*(side<=0?1:.4);rightY+=.30*k*(side>=0?1:.4);leftZ+=.13*k;rightZ+=.13*k;expression+=.35*k;break;}
          if(this.arenaDanceMode)break;
          partnerRoll=Math.sin(sec*3.6)*.16*contact; crouch+=.055*(1+Math.cos(sec*4.2))*contact;
          leftY+=.36*(.60+.4*Math.sin(sec*3.6))*contact; rightY+=.36*(.60-.4*Math.sin(sec*3.6))*contact;
          leftZ+=.20*contact;rightZ+=.22*contact;expression+=.45*contact;break;
        case 'laugh':
          lean+=.11*Math.max(0,Math.sin(sec*5))*contact; partnerRoll=.06*Math.sin(sec*4)*contact;
          rightY+=.20*contact; expression+=.64*contact; break;
        default: {
          const speaking=pair.leads?sec%8<3.4:sec%8>=3.4;
          const breadth=pair.motion==='explain'?.28:pair.motion==='listen'?.10:.18;
          if(speaking){
            rightY+=breadth*(.55+.45*Math.sin(sec*3.4))*contact;
            rightZ+=breadth*contact;leftY+=breadth*.48*Math.sin(sec*2.47)*contact;
          }else gaze+=.07*Math.max(0,Math.sin(sec*2.4))*contact;
          partnerHead=.048*Math.sin(sec*1.72)*contact;expression+=.17*contact;
        }
      }
    }

    if(this.gladPose){const p=this.gladPose;const sway=(100-p.balance)/100;partnerRoll=Math.sin(t*4)*.13*sway;lean=-.10*sway;crouch+=p.fallen?0:.045;leftY+=.22;rightY+=p.move==='guard'?.39:.24;rightZ+=p.move==='bump'?.38:.20;leftZ+=.12;expression+=p.fallen?.28:.12;}
    // Additive company emotions, never a new activity or a contact pose.
    const vr=this.venueFrame?.reaction, vh=this.venueFrame?.groupHand;
    const venueReaction=vr&&vh&&!vh.reach&&!vh.body?.moving&&motion<.08&&this.activity&&['venueBowl','venueCue','venueCards','venueJenga'].includes(this.activity)?vr:undefined;
    this.root.userData.venueReaction132=venueReaction?.kind??null;
    if(venueReaction){
      gaze+=venueReaction.nod;partnerHead+=venueReaction.tilt;
      expression=THREE.MathUtils.clamp(expression+venueReaction.smile,0,.78);
      rightY+=.22*venueReaction.right;leftY+=.22*venueReaction.left;
      rightZ+=.12*venueReaction.right;leftZ+=.12*venueReaction.left;
    }
    // Continuous, small expressions across ordinary idle and walking.
    // Active cooking, seats, hugs and sleep keep their original authored poses.
    const moodWeight=this.needReaction?0:this.idleGesture?.35:1;
    lean+=demeanor.shoulders*moodWeight;
    gaze+=demeanor.gaze*moodWeight;
    expression=THREE.MathUtils.clamp(expression+demeanor.smile*moodWeight,0,.78);

    // Reuse the exact same lightweight articulated rig used by cooking and
    // talking: a few soft arm/head targets, no new meshes or animation files.
    const needWeight = this.needReaction ? needReactionWeight(this.needReactionTime) : 0;
    let restlessSway = 0;
    if (needWeight > 0) {
      const w = needWeight;
      switch (this.needReaction) {
        case 'yawn': {
          // Vlad covers a yawn with his right hand; Alina with her left.
          if (this.id === 'vlad') {
            rightY = THREE.MathUtils.lerp(rightY, 0.24, w);
            rightZ = THREE.MathUtils.lerp(rightZ, 0.18, w);
          } else {
            leftY = THREE.MathUtils.lerp(leftY, 0.22, w);
            leftZ = THREE.MathUtils.lerp(leftZ, 0.19, w);
          }
          gaze = THREE.MathUtils.lerp(gaze, -0.11, w);
          lean -= 0.045 * w;
          expression = THREE.MathUtils.lerp(expression, 0.025, w);
          break;
        }
        case 'tired': {
          const phase=this.needReactionTime;
          restlessSway=.085*Math.sin(phase*3.1)*w;
          lean+=.105*w;
          gaze+=.22*w;
          expression=THREE.MathUtils.lerp(expression,.01,w);
          break;
        }
        case 'hunger':
          // One hand on the stomach, a brief forward glance.
          rightY = THREE.MathUtils.lerp(rightY, -0.47, w);
          rightZ = THREE.MathUtils.lerp(rightZ, 0.21, w);
          leftY = THREE.MathUtils.lerp(leftY, -0.55, w);
          gaze += 0.14 * w;
          lean += (0.095 + .022*Math.sin(this.needReactionTime*3.4)) * w;
          expression = THREE.MathUtils.lerp(expression, 0.018, w);
          break;
        case 'bladder':
          // Restless weight shifts, without crouching or shifting navigation.
          restlessSway = 0.034 * Math.sin(this.needReactionTime * 5.2) * w;
          leftY = THREE.MathUtils.lerp(leftY, -0.43, w);
          rightY = THREE.MathUtils.lerp(rightY, -0.40, w);
          leftZ = THREE.MathUtils.lerp(leftZ, 0.16, w);
          rightZ = THREE.MathUtils.lerp(rightZ, 0.19, w);
          gaze += 0.09 * w;
          break;
        case 'hygiene':
          // Brush an imaginary speck from a shoulder or sleeve.
          leftY = THREE.MathUtils.lerp(leftY, -0.06, w);
          leftZ = THREE.MathUtils.lerp(leftZ, 0.27, w);
          gaze += 0.12 * w;
          break;
        case 'lowMood':
          // Quiet sigh and drooping head; no gameplay penalties.
          gaze += 0.17 * w;
          lean += 0.065 * w;
          expression = THREE.MathUtils.lerp(expression, 0.01, w);
          break;
      }
    }

    // Every habit is a short choreographed sequence, not a frozen hand angle.
    // All rotations are additive to the existing articulated rig and leave
    // the foot contacts, navigation root, and server entirely untouched.
    const idleWeight = this.idleGesture ? residentIdleWeight(this.idleGestureTime) : 0;
    const idleTouch = this.idleGesture ? residentIdleTouchWeight(this.idleGestureTime) : 0;
    let idleHeadYaw = 0, idleHeadRoll = 0, idleChestRoll = 0;
    let idleChestYaw = 0, idleEyeYaw = 0, idleEyePitch = 0;
    const quietHomeSeat=this.homeRelaxation144&&this.pose==='sit'&&this.seatBlend>.98&&!this.activity&&!this.gesture&&(!this.partnerGesture||this.partnerGesture.motion==='sitTalk')&&!this.smoking&&!this.carryingBook&&!this.foodContainer.visible&&this.conversationYaw===null&&!this.waypoints.length;
    this.homeRelaxationSeconds144=quietHomeSeat?this.homeRelaxationSeconds144+dt:0;
    if(quietHomeSeat){
      const f=homeRelaxationFrame144(this.homeRelaxationSeconds144,this.id);
      lean+=f.lean;idleHeadYaw+=f.headYaw;idleHeadRoll+=f.headRoll;idleChestRoll+=f.chestRoll;
      leftY+=f.leftY;rightY+=f.rightY;leftZ+=f.leftZ;rightZ+=f.rightZ;
    }
    if(this.wakeStretch144!==null){
      if(!canReact||this.needReaction)this.wakeStretch144=null;
      else{
        this.wakeStretch144+=dt;
        const f=wakeStretchFrame144(this.wakeStretch144,this.id);
        leftY=THREE.MathUtils.lerp(leftY,f.leftY,f.weight);rightY=THREE.MathUtils.lerp(rightY,f.rightY,f.weight);
        leftZ=THREE.MathUtils.lerp(leftZ,.12,f.weight);rightZ=THREE.MathUtils.lerp(rightZ,.12,f.weight);
        armSpread=THREE.MathUtils.lerp(armSpread,f.spread,f.weight);lean+=f.lean;idleHeadRoll+=f.headRoll;gaze+=f.headPitch;
        if(this.wakeStretch144>=WAKE_STRETCH_SECONDS144)this.wakeStretch144=null;
      }
    }
    if (idleWeight > 0) {
      const w = idleWeight;
      const phase = this.idleGestureTime;
      switch (this.idleGesture) {
        case 'think': {
          // Vlad studies something for a beat. The right hand rests on the
          // chin through a real wrist target; left hand relaxes near the waist.
          const thought = residentIdleEase(phase, 0.7, 1.55);
          leftY = THREE.MathUtils.lerp(leftY, -0.41, w);
          leftZ = THREE.MathUtils.lerp(leftZ, 0.16, w);
          rightY = THREE.MathUtils.lerp(rightY, 0.05, w);
          rightZ = THREE.MathUtils.lerp(rightZ, 0.20, w);
          gaze += (0.07 + 0.065 * thought) * w;
          idleHeadYaw = 0.07 * w;
          idleHeadRoll = 0.035 * w;
          idleChestYaw = -0.028 * w;
          lean += 0.024 * w;
          idleEyePitch += 0.055 * w;
          expression = THREE.MathUtils.lerp(expression, 0.025, w);
          break;
        }
        case 'fixHair': {
          // Alina brushes the side strands back from her temple. Separate
          // reaching and sweeping phases are handled by wrist IK below.
          const sweep = residentIdleEase(phase, 1.08, 2.68);
          leftY = THREE.MathUtils.lerp(leftY, 0.09 + 0.12 * sweep, w);
          leftZ = THREE.MathUtils.lerp(leftZ, 0.13, w);
          rightY = THREE.MathUtils.lerp(rightY, -0.50, w * .32);
          idleHeadRoll = -0.065 * w;
          idleHeadYaw = (-0.055 - 0.035 * sweep) * w;
          idleChestYaw = 0.029 * w;
          gaze -= 0.025 * w;
          expression += 0.065 * w;
          break;
        }
        case 'lookAround': {
          // Eyes lead, then head and shoulders follow. A genuine left-right
          // scan with two held glances rather than an endless sine loop.
          const scan = 0.39 * residentIdleEase(phase, 0.42, 1.35)
            - 0.71 * residentIdleEase(phase, 1.46, 2.57)
            + 0.32 * residentIdleEase(phase, 2.70, 3.44);
          const eyes = 0.43 * residentIdleEase(phase, 0.22, 1.09)
            - 0.76 * residentIdleEase(phase, 1.29, 2.32)
            + 0.33 * residentIdleEase(phase, 2.52, 3.26);
          idleHeadYaw = scan * w;
          idleEyeYaw = eyes * w * 0.32;
          idleChestYaw = scan * w * 0.22;
          idleHeadRoll = 0.035 * scan * w;
          gaze -= 0.018 * w;
          break;
        }
        case 'adjustSleeve': {
          // One forearm is lifted into view; the other reaches the actual
          // opposite sleeve for two small tugs. No large, waving motion.
          const tug = Math.sin(Math.PI * 2 * residentIdleEase(phase, 1.20, 2.68)) ** 2;
          leftY = THREE.MathUtils.lerp(leftY, -0.23, w);
          leftZ = THREE.MathUtils.lerp(leftZ, 0.37, w);
          rightY = THREE.MathUtils.lerp(rightY, -0.15 + 0.021 * tug, w);
          rightZ = THREE.MathUtils.lerp(rightZ, 0.33 + 0.018 * tug, w);
          armSpread = THREE.MathUtils.lerp(armSpread, 0.06, w);
          idleHeadYaw = -0.17 * w;
          gaze += 0.13 * w;
          idleEyePitch += 0.055 * w;
          idleChestYaw = -0.042 * w;
          break;
        }
        case 'shiftWeight': {
          // Feet remain planted. A relaxed hip/shoulder counterbalance makes
          // a living silhouette without the old squatting gait.
          const shift = Math.sin(Math.PI * residentIdleEase(phase, 0.35, 3.35));
          const side = this.id === 'vlad' ? 1 : -1;
          idleChestRoll = side * 0.072 * shift * w;
          idleHeadRoll = -idleChestRoll * 0.64;
          idleChestYaw = side * 0.041 * shift * w;
          idleHeadYaw = -side * 0.045 * shift * w;
          rightY = THREE.MathUtils.lerp(rightY, -0.45, w * .57);
          rightZ = THREE.MathUtils.lerp(rightZ, 0.14, w * .57);
          leftY = THREE.MathUtils.lerp(leftY, -0.50, w * .45);
          lean -= 0.013 * shift * w;
          break;
        }
        case 'stretchNeck': {
          // Slow neck release from one shoulder to the other. Open chest,
          // small shoulder movement, and a gentle exhale.
          const release = 0.17 * residentIdleEase(phase, 0.55, 1.34)
            - 0.34 * residentIdleEase(phase, 1.47, 2.48)
            + 0.17 * residentIdleEase(phase, 2.72, 3.45);
          idleHeadRoll = release * w;
          idleHeadYaw = release * w * 0.22;
          idleChestRoll = -release * w * 0.28;
          leftY = THREE.MathUtils.lerp(leftY, -0.42, w);
          rightY = THREE.MathUtils.lerp(rightY, -0.42, w);
          armSpread = THREE.MathUtils.lerp(armSpread, 0.068, w);
          gaze -= 0.075 * w;
          lean -= 0.045 * w;
          expression = THREE.MathUtils.lerp(expression, 0.12, w);
          break;
        }
        case 'studyPalm': {
          const examine=residentIdleEase(phase,.67,1.5)*(1-residentIdleEase(phase,2.5,3.42));
          rightY=THREE.MathUtils.lerp(rightY,-.10,w);
          rightZ=THREE.MathUtils.lerp(rightZ,.26,w);
          leftY=THREE.MathUtils.lerp(leftY,-.37,w*.6);
          idleHeadYaw=.10*w;
          gaze+=.18*w;
          idleEyePitch+=.08*examine;
          expression+=.025*w;
          break;
        }
        case 'rubShoulder': {
          const press=residentIdleEase(phase,.54,1.14)*(1-residentIdleEase(phase,2.85,3.45));
          rightY=THREE.MathUtils.lerp(rightY,-.01,w);
          rightZ=THREE.MathUtils.lerp(rightZ,.23,w);
          idleHeadRoll=.055*w;
          idleHeadYaw=-.07*w;
          idleChestRoll=-.025*press;
          gaze+=.05*press;
          break;
        }
        case 'easeWrists': {
          const movement=Math.sin(phase*4.1)*w;
          leftY=THREE.MathUtils.lerp(leftY,-.18,w);
          rightY=THREE.MathUtils.lerp(rightY,-.19+.024*movement,w);
          leftZ=THREE.MathUtils.lerp(leftZ,.32,w);
          rightZ=THREE.MathUtils.lerp(rightZ,.34,w);
          idleHeadYaw=-.12*w;
          gaze+=.12*w;
          expression+=.042*w;
          break;
        }
        case 'steadyBreath': {
          const inhale=Math.sin(Math.PI*residentIdleEase(phase,.45,3.2))*w;
          idleChestRoll=(this.id==='vlad'?.035:-.035)*inhale;
          idleHeadRoll=-idleChestRoll*.55;
          idleChestYaw=.016*inhale;
          lean-=.052*inhale;
          leftY=THREE.MathUtils.lerp(leftY,-.45,w*.45);
          rightY=THREE.MathUtils.lerp(rightY,-.45,w*.45);
          armSpread=THREE.MathUtils.lerp(armSpread,.065,w);
          expression=THREE.MathUtils.lerp(expression,.17,w);
          break;
        }
        case 'noticePet': {
          // A real pet nearby catches the gaze. Mild head/chest rotation and
          // a fond downward glance, never a fake petting/feed action.
          const yaw = THREE.MathUtils.clamp(this.idleContext.petYaw ?? 0, -0.68, 0.68);
          idleHeadYaw = yaw * 0.79 * w;
          idleChestYaw = yaw * 0.21 * w;
          idleEyeYaw = yaw * 0.21 * w;
          idleEyePitch += 0.085 * w;
          gaze += 0.18 * w;
          lean += 0.026 * w;
          idleHeadRoll = (yaw >= 0 ? 1 : -1) * 0.027 * w;
          expression += 0.14 * w;
          break;
        }
        case 'noticePartner': {
          // A restrained friendly acknowledgement: eyes, half-smile and
          // slight hand movement. This is not a server social interaction.
          const yaw = THREE.MathUtils.clamp(this.idleContext.partnerYaw ?? 0, -0.65, 0.65);
          idleHeadYaw = yaw * 0.76 * w;
          idleChestYaw = yaw * 0.23 * w;
          idleEyeYaw = yaw * 0.22 * w;
          idleHeadRoll = -0.032 * w;
          expression += 0.21 * w;
          const nod = Math.sin(Math.PI * residentIdleEase(phase, 1.15, 2.52));
          gaze += 0.038 * nod * w;
          rightY = THREE.MathUtils.lerp(rightY, -0.43, w * 0.42);
          rightZ = THREE.MathUtils.lerp(rightZ, 0.18 + .017 * nod, w * 0.52);
          if(this.greeting){
            // A single calm hello, readable even at a normal phone camera
            // distance. Arm rises beside the shoulder, then settles.
            // No extra social action, root displacement or forced embrace.
            const wave=residentIdleEase(phase,.32,.86)*
              (1-residentIdleEase(phase,2.12,2.96));
            // The raised hand is solved at the wrist below, not by a
            // shoulder-only twist (which could flip the arm behind the body).
            idleChestYaw+=yaw*.18*wave;
            idleHeadYaw+=yaw*.08*wave;
            expression+=.10*wave;
          }
          break;
        }
      }
    }

    if(this.conversationYaw!==null&&this.conversationSpeaking&&!asleep&&(!this.activity||this.venueDrinkTime!==undefined&&venueSipFrame(this.venueDrinkTime,this.id)<.12)&&!this.gesture&&!this.partnerGesture&&!this.carryingBook&&!this.idleGesture&&!this.needReaction&&motion<.08&&this.pose!=='work'){
      const wave=Math.max(0,Math.sin(t*2.8))*.09;
      leftY+=wave;leftZ+=wave*.6;
    }
    if(!this.activity&&!this.gesture&&!this.partnerGesture&&!resting&&!this.carryingBook&&!this.workCoffeeCarrying&&this.pose!=='work'){
      leftZ+=transfer.hands;rightZ+=transfer.hands;
    }
    const eatingWith = mealUtensil(this.diningDish);
    this.spoon.visible = (this.activity === 'cook' &&
      (kitchenStep === 'whisk' || kitchenStep === 'stir')) ||
      (this.activity === 'eat' && eatingWith === 'spoon');
    this.props.phone.visible=this.activity==='scrollPhone'||this.activity==='phone'||this.activity==='bedPhone144';
    this.props.fork.visible = this.activity === 'eat' && eatingWith === 'fork';
    this.props.knife.visible = (this.activity === 'cook' && kitchenStep === 'chop') ||
      (this.activity === 'prep' && helperChop(a));
    this.props.spatula.visible=this.activity==='cook'&&(kitchenStep==='flip'||kitchenStep==='plate');
    this.props.groomingBrush.visible = this.activity === 'brush';
    this.props.tongs.visible = this.activity === 'grill';
    if (this.props.tongs.visible) this.props.grip(a);
    this.toolError=null;this.mealBite.visible=false;
    if(this.districtGesture){
      const {phase,progress,time}=this.districtGesture;
      if(phase==='clip'||phase==='unclip'){
        const weight=this.leashReachWeight(progress);
        const feeding=petCarePose('feed',time/1000);
        crouch+=feeding.crouch*weight;
        lean+=feeding.lean*weight;
        gaze+=feeding.gaze*weight;
        leftY=THREE.MathUtils.lerp(leftY,-.49,weight);
        leftZ=THREE.MathUtils.lerp(leftZ,.20,weight);
      }else if(phase==='sniff'||phase==='mark'||phase==='scratch'){
        const weight=THREE.MathUtils.smoothstep(progress,0,.24);
        gaze+=.16*weight;
        idleHeadYaw+=.14*Math.sin(time*.0015)*weight;
        idleChestRoll+=.035*Math.sin(time*.0018)*weight;
        partnerSide+=.014*Math.sin(time*.0018)*weight;
      }
    }
    this.crouchBlend = THREE.MathUtils.lerp(this.crouchBlend, crouch, alpha);
    const armZ = this.activity === 'cook' ? -0.11 + Math.sin(a * 5) * 0.15 : armSpread;
    // Keep keyboard IK in the base work pose (including remote career rigs),
    // but do not type while explicitly reading or writing a paper journal.
    const typing = this.pose === 'work' && (this.activity === 'games' || this.activity === null) && this.keys;
    const stirring = this.activity === 'cook' && this.pan;
    // Face-level actions (teeth, phone, reach) must not be mistaken for
    // two-handed counter work just because World supplied a focus point.
    const counter = this.pan && this.activity && COUNTER_ACTIONS.has(this.activity as DomesticMotion)
      ? this.pan : undefined;
    const drinking=this.activity==='eat'&&isHomeDrink(this.diningDish);
    const cupHeld=drinking||this.workCoffeeCarrying||pair?.motion==='teaTogether';
    if (!rest && !typing && !stirring && !counter) {
      this.bend(armA, data.elbows[0], data.upperArm, data.lowerArm, leftY, leftZ, -1, alpha);
      armA.rotation.y = THREE.MathUtils.lerp(armA.rotation.y, 0, alpha);
      armA.rotation.z = THREE.MathUtils.lerp(armA.rotation.z, armSpread, alpha);
      if(!cupHeld){
        this.bend(armB, data.elbows[1], data.upperArm, data.lowerArm, rightY, rightZ, -1, alpha);
        armB.rotation.y = THREE.MathUtils.lerp(armB.rotation.y, 0, alpha);
        armB.rotation.z = THREE.MathUtils.lerp(armB.rotation.z, -armZ, alpha);
      }
    }
    if(rest){
      // Direct authored local joint angles supersede the standing two-bone
      // targets: elbows fold toward the body, not through the mattress.
      for(const i of [0,1] as const){
        const arm=i===0?armA:armB,p=rest.arms[i];
        arm.rotation.x=THREE.MathUtils.lerp(arm.rotation.x,p.x,alpha);
        arm.rotation.y=THREE.MathUtils.lerp(arm.rotation.y,p.y,alpha);
        arm.rotation.z=THREE.MathUtils.lerp(arm.rotation.z,p.z,alpha);
        data.elbows[i].rotation.x=THREE.MathUtils.lerp(data.elbows[i].rotation.x,p.bend,alpha);
      }
    }
    if (!typing && !stirring && !counter) for (const wrist of data.wrists) {
      if(cupHeld&&wrist===data.wrists[1])continue;
      wrist.rotation.x = THREE.MathUtils.lerp(wrist.rotation.x, rest?rest.arms[data.wrists.indexOf(wrist)].end:this.activity === 'eat' ? 0.12 : 0, alpha);
      wrist.rotation.y = THREE.MathUtils.lerp(wrist.rotation.y, 0, alpha);
      wrist.rotation.z = THREE.MathUtils.lerp(wrist.rotation.z, 0, alpha);
    }

    this.figureBase.lerp(this.poseOffset, 1 - Math.exp(-dt * 8));
    for (let i = 0; i < 2; i++) {
      const upper = i === 0 ? this.leftLeg : this.rightLeg;
      const knee = data.knees[i];
      const legLength=data.thighLength+data.shinLength;
      const foot=walkFootTarget(this.gait,i as 0 | 1,legLength,strideLength,motion,stanceDrop,this.crouchBlend);
      const legBlend=1-Math.exp(-dt*(12+15*motion));
      // Compensate the vertical rise even after the seat blend has ended,
      // so feet do not sink as the first walking step begins.
      if(this.seatBlend>.001||(!resting&&this.figureBase.y<-.001)){
        foot.y-=this.figureBase.y;
      }
      if(this.seatBlend>.001){
        const seatForward=data.thighLength*.84-i*.027;
        foot.z+=this.seatBlend*seatForward-weightTransfer*.036;
        // A very tall seat cannot support ground contact with a bent knee.
        // Let the shins hang naturally instead of extending both legs rigidly.
        const highSeat=this.residentialFloorSeat?0:THREE.MathUtils.smoothstep(this.figureBase.y,-.13,.025)*this.seatBlend;
        foot.y=THREE.MathUtils.lerp(foot.y,Math.max(foot.y,-data.shinLength-.09),highSeat);
        foot.toePitch*=1-this.seatBlend;
      }
      if(this.activity==='snowSkate'&&this.snowSkating){
        const glide=Math.sin(a*3.65+i*Math.PI),recovery=Math.max(0,-glide);
        foot.z+=.145*glide;foot.y+=.042*recovery;foot.toePitch=.045*recovery;
      }else if(this.activity==='snowTube'&&seated){
        // The global hill elevation is not the height of a chair. Use
        // pelvis-relative targets so feet stay tucked into the moving tube.
        foot.y=-.065+.055*this.tubeSpill;foot.z=data.thighLength*(.91+.48*this.tubeSpill)+i*.018;foot.toePitch=-.12-.12*this.tubeSpill;
      }else if(this.activity==='snowAngel'){
        foot.z+=.07*Math.sin(a*2.8+i*Math.PI);
      }
      if(this.activity==='spaSwim'){foot.z+=Math.sin(a*4.8+i*Math.PI)*.11;foot.y+=.04*Math.sin(a*4.8+i*Math.PI);}
      else if(this.activity==='resortSauna'&&seated){const s=RESORT_SAUNA_SEAT;foot.y=THREE.MathUtils.lerp(foot.y,s.footTop+.05-s.top-.035,this.seatBlend);foot.z=THREE.MathUtils.lerp(foot.z,s.footZ,this.seatBlend);foot.toePitch=0;}
      else if(this.activity==='resortCatamaran'&&seated){const target=resortPedalTarget(this.resortPedalTime,i as 0|1);foot.y=THREE.MathUtils.lerp(foot.y,target.y-RESORT_PEDAL.seatTop-.035+stanceDrop+this.crouchBlend,this.seatBlend);foot.z=THREE.MathUtils.lerp(foot.z,target.z,this.seatBlend);foot.toePitch=0;}
      else if(this.activity==='gymRun'||this.activity==='gymStep'||this.activity==='gymCycle'){
        const phase=a*(this.activity==='gymRun'?8:5)+i*Math.PI;
        const cycling=this.activity==='gymCycle';
        foot.y+=Math.max(0,Math.sin(phase))*(cycling?.13:.17);
        foot.z+=Math.cos(phase)*(cycling?.13:this.activity==='gymRun'?.24:.10);
      }else if(this.activity==='gymWarmup'&&a%8<4){
        const phase=a*5.4+i*Math.PI;foot.y+=.10*Math.max(0,Math.sin(phase));foot.z+=.08*Math.cos(phase);
      }else if(this.activity==='gymLeg'){
        const extension=(1+Math.sin(a*2.7))/2;
        foot.y+=.18*extension;foot.z+=.24*extension;
      }else if(this.activity==='gymRow'){
        foot.z+=.09*(1+Math.cos(a*3));
      }
      if(this.arenaDancePulse&&!rest){const p=this.arenaDancePulse,k=Math.sin(Math.PI*Math.min(1,p.time/.42)),active=p.lane===0?i===0:p.lane===3?i===1:p.lane===1?i===1:i===0;if(active){foot.y+=.10*k;foot.z+=(p.lane===1?-.10:p.lane===2?.18:.02)*k;}}
      if(rest){
        const p=rest.legs[i];
        upper.rotation.x=THREE.MathUtils.lerp(upper.rotation.x,p.x,legBlend);
        upper.rotation.y=THREE.MathUtils.lerp(upper.rotation.y,p.y,legBlend);
        upper.rotation.z=THREE.MathUtils.lerp(upper.rotation.z,p.z,legBlend);
        knee.rotation.x=THREE.MathUtils.lerp(knee.rotation.x,p.bend,legBlend);
      }else{
        this.bend(upper,knee,data.thighLength,data.shinLength,foot.y,foot.z,1,legBlend);
        upper.rotation.y=THREE.MathUtils.lerp(upper.rotation.y,0,legBlend);
        upper.rotation.z=THREE.MathUtils.lerp(upper.rotation.z,this.activity==='snowSkate'&&this.snowSkating?(i===0?1:-1)*(.065+.10*Math.max(0,Math.sin(a*3.65+i*Math.PI))):this.activity==='snowAngel'?(i===0?1:-1)*(.12+.18*Math.sin(a*2.8)):this.arenaDancePulse&&((this.arenaDancePulse.lane===0&&i===0)||(this.arenaDancePulse.lane===3&&i===1))?(i===0?1:-1)*.23*Math.sin(Math.PI*Math.min(1,this.arenaDancePulse.time/.42)):0,legBlend);
      }
      const ankle = data.ankles[i];
      ankle.rotation.x = THREE.MathUtils.lerp(ankle.rotation.x,
        rest?rest.legs[i].end:foot.toePitch - upper.rotation.x - knee.rotation.x,legBlend);
    }

    // Speech overlay only on the face/head: preserve utensils, hands, legs, route and furniture pose.
    const chatActive=(!resting||this.activity==='spaRecline')&&this.activity!=='spaSwim'&&this.conversationYaw!==null&&(!this.partnerGesture||['teaTogether','sitTalk','yardHookah','musicTogether','listen','talk'].includes(this.partnerGesture.motion));
    this.conversationBeat=chatActive?this.conversationBeat+dt:0;
    const chat=conversationExpression(this.conversationBeat,this.conversationSpeaking,!!this.activity||this.pose==='work',this.id==='alina');
    if(this.venueDrinkTime!==undefined){const relax=1-venueSipFrame(this.venueDrinkTime,this.id);chat.nod*=relax;chat.smile*=relax;chat.tilt*=relax;}
    const chatYaw=chatActive?THREE.MathUtils.clamp(this.conversationYaw!,-.55,.55)*(this.pose==='sit'?.95:this.activity||this.pose==='work'?.48:.85)*chat.focus:0;
    const chatNod=chatActive?chat.nod:0;
    if(chatActive)expression=Math.max(expression,chat.smile);
    const idleLook = seated || resting || this.activity || this.gesture || this.idleGesture || pair ? 0 : Math.sin(t * 0.53) ** 7;
    if (data.animateFace) {
      const chatEye=conversationEyeLead(chatYaw,!!this.activity||this.pose==='work');
      const eyeYaw = resting ? 0 : this.pose === 'work' ? 0.046 * Math.sin(t * 1.53)+chatEye :
        (0.10 * idleLook + lead * 0.44) * (1 - 0.4 * motion) + idleEyeYaw+chatEye;
      const eyePitch = resting ? 0 : this.activity === 'cook' ? 0.07 :
        this.pose === 'work' ? 0.030 + 0.046 * Math.sin(t * 1.18) :
        0.025 * Math.sin(t * 0.67) + idleEyePitch;
      data.animateFace(dt, asleep || intimateContact>.72 || ((this.needReaction === 'yawn'||this.needReaction==='tired') && needWeight > 0.60),
        expression, eyeYaw, eyePitch, demeanor.lids*moodWeight);
    } else {
      const blinkTime = t % (this.id === 'vlad' ? 6.3 : 7.15);
      const blink = asleep || intimateContact>.72 ? 0.13 : blinkTime < 0.17 ? 1 - 0.89 * Math.sin(blinkTime / 0.17 * Math.PI) : 1;
      for (const eye of data.eyes) eye.scale.y = THREE.MathUtils.lerp(eye.scale.y, blink*(1-demeanor.lids*moodWeight), alpha);
    }
    const look = rest?rest.headYaw+(reclining?partnerYaw:0)+chatYaw:0.20 * idleLook + lead + idleHeadYaw + chatYaw + partnerYaw;
    data.head.rotation.y = THREE.MathUtils.lerp(data.head.rotation.y, look - motion * 0.061 * Math.sin(stridePhase), alpha);
    data.head.rotation.x = THREE.MathUtils.lerp(data.head.rotation.x, (rest?rest.headPitch:gaze + 0.022 * breath - lean * 0.55 + chatNod + transfer.gaze), alpha);
    data.head.rotation.z = THREE.MathUtils.lerp(data.head.rotation.z,
      rest?rest.headRoll:0.018 * Math.sin(t * 0.73) - restlessSway * 0.4 + idleHeadRoll + partnerHead + (chatActive?chat.tilt:0) + demeanor.tilt*moodWeight, alpha);
    data.hair.rotation.y = -data.head.rotation.y * 0.16 + motion * Math.cos(stridePhase - 0.6) * 0.031 +
      (this.idleGesture === 'fixHair' ? 0.025 * idleTouch * Math.sin(this.idleGestureTime * 1.4) : 0);
    data.hair.rotation.x = -data.head.rotation.x * 0.05 + motion * Math.sin(stridePhase) * 0.031;

    const taskRhythm=Math.sin(taskCadence(a,this.id,2.3))*.012*activityEase;
    data.chest.rotation.x = THREE.MathUtils.lerp(data.chest.rotation.x,
      rest?rest.chestPitch+.011*breath:lean + motion * .025 + transfer.lean + taskRhythm,alpha);
    data.chest.rotation.y = THREE.MathUtils.lerp(data.chest.rotation.y,
      motion * 0.055 * Math.cos(stridePhase) + idleChestYaw + partnerChestYaw, alpha);
    data.chest.rotation.z = THREE.MathUtils.lerp(data.chest.rotation.z,
      .016*Math.sin(t*.71)+motion*.027*Math.sin(stridePhase)+restlessSway+idleChestRoll+partnerRoll+taskRhythm*.65,alpha);
    data.chest.position.z = -Math.sin(data.chest.rotation.x) * data.waistY;
    data.chest.position.y = (1 - Math.cos(data.chest.rotation.x)) * data.waistY + 0.006 * breath;

    this.figure.position.copy(this.figureBase);
    // Close the visual gap during a hug while the path endpoints stay fixed.
    this.figure.position.z += embrace;
    this.figure.position.y -= this.activity==='spaMassage'||this.activity==='spaRecline'?0:stanceDrop + this.crouchBlend;
    this.figure.position.x += motion * 0.011 * Math.sin(stridePhase) + restlessSway * 0.15 + partnerSide;
    this.figure.position.z += partnerForward;
    if(this.activity==='spaSwim'){this.figure.position.y+=.045*Math.sin(a*2.7);if(!this.authoredWaterAnchor)this.figure.position.z+=.36*Math.sin(a*.42);}
    this.figure.rotation.x = THREE.MathUtils.lerp(this.figure.rotation.x, this.gladPose?.fallen?-1.40:this.activity==='spaMassage'?Math.PI/2:this.activity==='snowAngel'?Math.PI/2:resting||this.activity==='spaSwim' ? -Math.PI / 2 : 0, alpha);
    this.figure.rotation.y = THREE.MathUtils.lerp(this.figure.rotation.y,rest?.roll??0,alpha);
    if(rest)this.figure.position.y+=rest.lift+.004*breath;
    if(this.activity==='bedPhone144'&&this.bedPhoneAnchor144){
      // A reclining resident must remain on the authored mattress anchor,
      // independent of a late route reconciliation or previous crouch offset.
      this.figure.position.copy(this.root.worldToLocal(this.target.copy(this.bedPhoneAnchor144)));
      this.figure.position.y+=.045+.004*breath;
    }
    if(this.activity==='consolePlay'&&this.activePad){
      const pad=this.activePad,shoulderY=(this.leftArm.position.y+this.rightArm.position.y)/2;
      const fight=this.activeConsoleGame==='ufc6',phase=a+(this.id==='alina'?1.1:0);
      const burst=fight?Math.max(0,Math.sin(phase*3.5))**4:0;
      const center=data.chest.localToWorld(this.target.set(0,shoulderY-.35+.013*Math.sin(a*3.1)+burst*.028,.31+.018*Math.sin(a*2.0)+burst*.018));
      pad.position.copy(this.figure.worldToLocal(center));pad.rotation.set(-.10+.07*Math.sin(a*2.8)-burst*.08,.035*Math.sin(a*1.9)+burst*.055,.055*Math.sin(a*3.2));pad.updateWorldMatrix(true,false);
      const l=pad.getObjectByName('stick-left'),r=pad.getObjectByName('stick-right');
      if(l)l.position.set(-.038+.0035*Math.sin(phase*4.1),.034,-.005+.0035*Math.cos(phase*3.7));
      if(r)r.position.set(.038+.003*Math.sin(phase*5.7),.034,-.005+.003*Math.cos(phase*5.1));
      for(const i of [0,1] as const){
        const side=i===0?-1:1;
        this.reach(i,pad.localToWorld(this.target.set(side*CONTROLLER_GRIP,-.01,-.069)),1,.63);
        pad.getWorldQuaternion(this.parentRotation);
        this.aimHand(i,this.handDirection.set(-side*.30,-.12,1).applyQuaternion(this.parentRotation),1);
      }
    } else if(this.arenaTargetPose&&this.venueProp){
      const p=this.arenaTargetPose,g=this.venueProp,live=p.active||p.pulse>0,k=p.pulse>0?Math.sin(Math.PI*p.pulse/.42):0;g.visible=live;
      if(live){const bow=p.kind==='archery';const grip=this.figure.localToWorld(this.target.set(bow?-.24:.23,bow?1.32:p.kind==='darts'?1.39-.08*k:1.26,bow?.42:p.kind==='darts'?.23+.23*k:.35+.08*k));this.reach(bow?0:1,grip,1,.65);this.aimHand(bow?0:1,this.handDirection.set(0,-.15,1).applyAxisAngle(up,this.root.rotation.y),1);
        const hand=this.rig.wrists[bow?0:1].getWorldPosition(new THREE.Vector3());g.position.copy(this.figure.worldToLocal(hand));g.rotation.set(0,0,0);
        if(bow){const pull=new THREE.Vector3(.10,0,-.035-.21*p.draw);this.reach(1,g.localToWorld(pull.clone()),1,.65);for(const [name,y] of [['upper',.39],['lower',-.39]] as const){const s=g.getObjectByName(name)!;const end=new THREE.Vector3(0,y,0),axis=pull.clone().sub(end);s.position.copy(end.add(pull).multiplyScalar(.5));s.scale.y=axis.length();s.quaternion.setFromUnitVectors(up,axis.normalize());}}
      }
    } else if(this.activity==='resortSauna'&&this.venueProp){
      // Rest, then gently fan the front of the body. The whisk stays attached to the wrist.
      const phase=(a+(this.id==='alina'?3.4:0))%12,raise=THREE.MathUtils.smoothstep(phase,1.2,2.4)*(1-THREE.MathUtils.smoothstep(phase,7.6,9.0));
      const stroke=Math.sin(a*4.4),h=.89+raise*(.24+.12*stroke);
      this.venueProp.visible=true;
      this.reach(1,this.figure.localToWorld(this.target.set(.28+.035*raise,h,.27+.13*raise)),1,.65);
      this.aimHand(1,this.handDirection.set(-.25*raise,.14+.35*raise,1).applyAxisAngle(up,this.root.rotation.y),1);
    } else if(this.activity==='resortSup'&&this.resortPaddle?.visible){
      const phase=a*2.6,stroke=Math.sin(phase),lift=Math.max(0,Math.cos(phase));
      const lower=this.figure.localToWorld(new THREE.Vector3(.47,.78+.19*lift,.41+.18*stroke));
      const upper=this.figure.localToWorld(new THREE.Vector3(.24,1.38+.12*lift,.37+.12*stroke));
      this.reach(1,lower,1,.65);this.reach(0,upper,1,.65);
      const p1=this.figure.worldToLocal(this.rig.wrists[1].getWorldPosition(new THREE.Vector3()));
      const p2=this.figure.worldToLocal(this.rig.wrists[0].getWorldPosition(new THREE.Vector3()));
      const axis=p2.clone().sub(p1).normalize();this.resortPaddle.position.copy(p2).addScaledVector(axis,-.54);
      this.resortPaddle.quaternion.setFromUnitVectors(up,axis);
      for(const i of [0,1] as const)this.aimHand(i,this.handDirection.set(i===0?.12:-.14,-.4,1).applyAxisAngle(up,this.root.rotation.y),1);
    } else if(this.activity==='fishing'&&this.fishing){
      const p=this.fishing,cast=Math.sin(Math.PI*Math.min(1,a/2.1)),y=.99+cast*.23+.045*Math.sin(a*1.1);
      const grip=this.root.localToWorld(new THREE.Vector3(.13,y,.39+cast*.06));
      this.reach(1,grip,1,.65);this.aimHand(1,this.handDirection.set(0,-.2,1).applyAxisAngle(up,this.root.rotation.y),1);
      this.reach(0,this.root.localToWorld(new THREE.Vector3(-.075,y-.06,.45)),1,.65);
      this.rig.wrists[1].getWorldPosition(grip);p.frame(a,this.root,grip);
    } else if(this.catchProp&&!this.activity&&!this.isWalking()){this.reach(1,this.root.localToWorld(new THREE.Vector3(.26,1.02,.37)),1,.65);this.aimHand(1,this.handDirection.set(0,-.2,1).applyAxisAngle(up,this.root.rotation.y),1);
    } else if(this.venueFrame&&this.activity&&['venueCue','venueHockey','venueCards','venueJenga','venueBowl'].includes(this.activity)){
      const f=this.venueFrame,frame=f.groupHand??venueHandFrame(f.game,this.id,f.t,f.match);
      const target=new THREE.Vector3(f.center.x+frame.x,frame.y,f.center.z+frame.z);
      if(frame.reach&&!f.groupHand?.aim){const k=f.guest?1:alpha;if(f.groupHand?.table){const forward=new THREE.Vector3(0,-.16,1).applyAxisAngle(up,this.root.rotation.y).normalize(),q=cueHandRotation(forward,new THREE.Vector3(0,-1,0));this.reach(1,target.clone().sub(POOL_PALM.clone().applyQuaternion(q)),k,.28);this.rig.wrists[1].quaternion.copy(this.rig.elbows[1].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));this.rig.wrists[1].updateWorldMatrix(false,true);}else{this.reach(1,target,k);this.aimHand(1,this.handDirection.set(0,-.22,1).applyAxisAngle(up,this.root.rotation.y),k);}}
      if(this.venueProp&&(this.activity==='venueCards'||this.activity==='venueBowl'))this.venueProp.visible=frame.reach&&!f.groupHand?.table;
      if(this.activity==='venueCue'&&this.venueProp&&f.groupHand?.aim){this.venueProp.visible=frame.reach;if(frame.reach){
        const ball=new THREE.Vector3(f.center.x+f.groupHand.aim.x,.944,f.center.z+f.groupHand.aim.z),wrist=this.rig.wrists[1];
        // Rear hand fingers curl downward across the shaft. The prop is
        // placed at the actual palm, not the wrist bone's origin.
        const forward=ball.clone().sub(target);forward.y=0;forward.normalize();
        const rearQ=cueHandRotation(new THREE.Vector3(0,-1,0),new THREE.Vector3(-forward.z,0,forward.x));
        this.reach(1,target.clone().sub(POOL_PALM.clone().applyQuaternion(rearQ)),1,.60);
        this.rig.wrists[1].quaternion.copy(this.rig.elbows[1].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rearQ));
        wrist.updateWorldMatrix(true,true);
        const palm=wrist.localToWorld(POOL_PALM.clone()),grip=cueBridgePose(palm,ball,f.groupHand.stroke??0,f.groupHand.bridgeBack);
        const frontQ=cueHandRotation(grip.fingerAxis,new THREE.Vector3(0,-1,0));
        this.reach(0,grip.bridgePalm.clone().sub(POOL_PALM.clone().applyQuaternion(frontQ)),1,.35);
        this.rig.wrists[0].quaternion.copy(this.rig.elbows[0].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(frontQ));
        this.root.updateWorldMatrix(true,true);
        alignHeldCue(this.venueProp,wrist,palm,grip.axis,grip.tip);
      }}else if(this.activity==='venueCue'&&this.venueProp){this.venueProp.visible=frame.reach;const aim=f.groupHand?.aim,toward=new THREE.Vector3(f.center.x+(aim?.x??0),.944,f.center.z+(aim?.z??0)).sub(aim?this.rig.wrists[1].getWorldPosition(new THREE.Vector3()):target).normalize();this.rig.wrists[1].getWorldQuaternion(this.parentRotation).invert();this.venueProp.quaternion.setFromUnitVectors(forwardAxis,toward.applyQuaternion(this.parentRotation));}
    } else if (typing) {
      const spec=this.homeWorkStyle?HOME_JOBS[this.homeWorkStyle as keyof typeof HOME_JOBS]:undefined;
      const variant=spec?.animation??0;
      const period=spec?14+variant*1.2:11.6;
      const cycle=(t + (this.id==='vlad'?0:2.8))%period;
      const phase=cycle/period;
      const pause=THREE.MathUtils.smoothstep(phase,.38,.48) * (1-THREE.MathUtils.smoothstep(phase,.60,.73));
      const beats = (0.52 + 0.48 * Math.max(0, Math.sin(t * (spec?.style==="code"?1.3:.85))))*(1-pause);
      for (const i of [0, 1] as const) {
        const tap = beats * Math.max(0, Math.sin(t * ((i === 0 ? 8.5 : 10.2)+variant*.22) + i * 1.3)) ** 2;
        this.target.copy(typing[i]);
        const pointerStyle=!!spec&&["video","design","trade","notes"].includes(spec.style);
        const mouseBlend=i===1&&typing[2]?(pointerStyle?
          THREE.MathUtils.smoothstep(phase,.12,.19)*(1-THREE.MathUtils.smoothstep(phase,.80,.91)):
          pause):0;
        if(mouseBlend&&typing[2])this.target.lerp(typing[2],mouseBlend);
        const teaching=spec?.style==="hair"&&pause>.05;
        const listening=spec?.style==="mail"&&i===1&&!mouseBlend;
        const keyTap=tap*(1-mouseBlend);
        this.target.y += .028-.018*keyTap + (teaching?pause*(.14+.07*Math.sin(t*2.4+i)):0)+(listening?pause*.20:0);
        this.target.add(this.handDirection.set(mouseBlend*.008*Math.sin(t*1.5)+(teaching?pause*(i===0?-.10:.10):0), 0,
          (1-mouseBlend)*(.014*Math.sin(t*1.82+i)-.008*keyTap)-mouseBlend*.035-(listening?pause*.12:0))
          .applyAxisAngle(up, this.root.rotation.y));
        this.reach(i, this.target, alpha);
        // Fingers point toward the input surface, not back toward the body.
        if(teaching||listening)this.aimHand(i,this.handDirection.set(0,-.27,1).applyAxisAngle(up,this.root.rotation.y),alpha);
        else{
          this.rig.elbows[i].getWorldQuaternion(this.parentRotation).invert();
          deskHandRotation(this.root.rotation.y,.15,this.aimRotation).premultiply(this.parentRotation);
          this.rig.wrists[i].quaternion.slerp(this.aimRotation,alpha);
        }
      }
    } else if (stirring) {
      // Alternate preparation, pan work and plating by recipe rather than
      // endlessly stirring. Motions use the same two-bone IK and light props.
      const phase = taskCadence(a,this.id,kitchenStep==='chop'?7.4:kitchenStep==='whisk'?7:3.6);
      if (kitchenStep==='chop') {
        this.reach(0,this.stationTarget(stirring,.20,.115,-.09),alpha);
        this.reach(1,this.stationTarget(stirring,
          .23,.15+.045*(1+Math.sin(phase)),-.08+.020*Math.cos(phase)),alpha);
      } else if(kitchenStep==='knead') {
        this.reach(0,this.stationTarget(stirring,-.085+.055*Math.sin(phase),.13,-.11+.038*Math.cos(phase)),alpha);
        this.reach(1,this.stationTarget(stirring,.085-.055*Math.sin(phase),.13,-.11-.038*Math.cos(phase)),alpha);
      } else if(kitchenStep==='flip') {
        const lift=Math.max(0,Math.sin(phase*1.8));
        this.reach(0,this.stationTarget(stirring,-.18,.12,-.11),alpha);
        this.reach(1,this.stationTarget(stirring,.035+.048*Math.sin(phase),.16+.11*lift,-.13+.055*Math.cos(phase)),alpha);
      } else if(kitchenStep==='plate') {
        const serve=Math.sin(Math.min(1,Math.max(0,(a-9.6)/2.4))*Math.PI);
        this.reach(0,this.stationTarget(stirring,-.17,.13,-.12),alpha);
        this.reach(1,this.stationTarget(stirring,.17+.14*serve,.14+.07*serve,-.1),alpha);
      } else {
        this.reach(0,this.stationTarget(stirring,-.19,.105,-.13),alpha);
        this.reach(1,this.stationTarget(stirring,
          .055*Math.cos(phase),.135+.013*Math.sin(phase*2),-.12+.045*Math.sin(phase)),alpha);
      }
      for(const i of [0,1] as const)
        this.aimHand(i,this.handDirection.set(0,-.48,-1)
          .applyAxisAngle(up,this.root.rotation.y),alpha);
    } else if (bite > 0 && !this.pan) {
      data.head.localToWorld(this.target.set(0.022, -0.133, 0.151));
      this.handDirection.set(0.066, -0.114, 0.175).applyAxisAngle(up, this.root.rotation.y);
      this.target.add(this.handDirection);
      this.reach(1, this.target, bite);
      this.aimHand(1, this.handDirection.set(0, -0.21, 1).applyAxisAngle(up, this.root.rotation.y), bite);
    } else if (this.activity==='eat' && this.pan) {
      // Between mouthfuls, the right hand actually collects the next bite
      // from the resident's own plate; the left hand rests near its rim.
      this.reach(0,this.stationTarget(this.pan,-.11,.09,-.035),alpha);
      this.reach(1,this.stationTarget(this.pan,
        .015+.035*Math.sin(a*2.5),.10+.012*Math.sin(a*5.2),-.03),alpha);
      this.aimHand(1,this.handDirection.set(0,-.5,-1)
        .applyAxisAngle(up,this.root.rotation.y),alpha);
    } else if(this.petContact&&this.activity==='bedTogether'){
      if(typeof this.petContact==='function')this.petContact(this.target);else this.target.copy(this.petContact);
      const blend=Math.min(1,alpha*3)*(1-THREE.MathUtils.smoothstep(a,1.65,2.1));
      for(const hand of [0,1] as const){
        this.toolSurface.copy(this.target);this.toolSurface.x+=(hand===0?-.13:.13)*Math.cos(this.root.rotation.y);this.toolSurface.z-=(hand===0?-.13:.13)*Math.sin(this.root.rotation.y);this.toolSurface.y-=.11;
        this.reach(hand,this.toolSurface,blend,.5);this.aimHand(hand,this.handDirection.set(0,-.28,1).applyAxisAngle(up,this.root.rotation.y),blend);
      }
    } else if (this.petContact && (this.activity === 'brush' || this.activity === 'pet' || this.activity === 'feed' || this.activity === 'play'||this.activity==='treat'||this.activity==='bathe')) {
      // Follow the actual animal's saved position; strokes travel across the
      // coat rather than moving a hand in place beside the standing resident.
      const bathing=this.activity==='bathe';
      const brushing = this.activity === 'brush'||bathing;
      const stroke = Math.sin(taskCadence(a,this.id,brushing?6.2:3.7));
      const lateral = brushing ? .065 : .023;
      const coat=this.activity==='pet'||this.activity==='brush';
      if(typeof this.petContact==='function')this.petContact(this.target,coat?stroke:0);
      else{
        this.target.copy(this.petContact);
        // Static contact anchors (legacy caller / fallback) still need a
        // repeated stroke. Live coat callbacks already include pet-local motion.
        if(coat){
          this.target.x+=.10*stroke*Math.sin(this.root.rotation.y);
          this.target.z+=.10*stroke*Math.cos(this.root.rotation.y);
        }
      }
      if(coat){
        // Use the animated coat in the animal's local coordinate system.
        // Palm clearance is explicit; a grooming brush contacts with bristles.
        this.toolSurface.copy(this.target);
        if(this.activity==='brush'){
          this.toolContact(this.props.groomingBrush,this.toolSurface,.153,.048,0,-.12,true);
        }else{
          this.handDirection.set(0,-.55,1).normalize().applyAxisAngle(up,this.root.rotation.y);
          this.target.addScaledVector(this.handDirection,-.055);
          this.reach(1,this.target,Math.min(1,alpha*3),.65);
          this.aimHand(1,this.handDirection,Math.min(1,alpha*3));
        }
      }else{
      this.target.x += lateral * stroke * Math.cos(this.root.rotation.y);
      this.target.z -= lateral * stroke * Math.sin(this.root.rotation.y);
      if(brushing||this.activity==='pet'){
        this.target.x += stroke*.08*Math.sin(this.root.rotation.y);
        this.target.z += stroke*.08*Math.cos(this.root.rotation.y);
      }
      this.target.y += .043 + .019 * Math.sin(a * (brushing ? 4.3 : 2.9))
        + (this.activity==='play'?.11*(.5+.5*Math.sin(a*4)):0);
      if(bathing){this.target.y+=.04;this.target.x+=.05*Math.sin(a*4);this.reach(0,this.target.clone().add(new THREE.Vector3(0,.01,-.18)),Math.min(1,alpha*3));}
      this.reach(1,this.target,Math.min(1,alpha * 2.8));
      this.aimHand(1,this.handDirection.set(0,-1,-.25).applyAxisAngle(up,this.root.rotation.y),alpha);
      }
    } else if (this.gestureTarget && highFive > 0) {
      const hand = this.id === 'vlad' ? 1 : 0;
      this.target.copy(this.gestureTarget).addScaledVector(up, -0.069);
      this.reach(hand, this.target, highFive);
      this.aimHand(hand, this.handDirection.copy(up), highFive);
    } else if(pair?.partner&&partnerReach>0.002&&(pair.motion==='hug'||pair.motion==='closeHug')) {
      // Opposite shoulders face each other. Place each wrist at the side
      // of the partner's upper arm and keep the elbow outside both torsos.
      const partner=pair.partner;
      const blend=Math.min(1,alpha*4*partnerReach);
      for(const hand of [0,1] as const){
        const shoulder=hand===0?partner.rightArm:partner.leftArm;
        this.target.copy(shoulder.position);
        this.target.x+=(hand===0?.085:-.085);
        this.target.y-=hand===0?.14:.23;
        this.target.z-=.052;
        partner.rig.chest.localToWorld(this.target);
        // Place the palm on the partner's upper-arm surface, keeping
        // the wrist back from it and the elbow outside the torso.
        this.handDirection.set(hand===0?.8:-.8,-.33,.40)
          .applyAxisAngle(up,this.root.rotation.y).normalize();
        this.target.addScaledVector(this.handDirection,-.055);
        this.reach(hand,this.target,blend,1.1);
        this.aimHand(hand,this.handDirection,blend);
      }
    } else if(pair?.partner&&partnerReach>0.002&&pair.motion==='sofaMassage'&&pair.leads){
      const other=pair.partner,own=this.bodyPosition(new THREE.Vector3()),local=this.root.worldToLocal(other.bodyPosition(new THREE.Vector3()));
      const hand=local.x-this.figure.position.x>0?1:0;
      const shoulder=other.root.worldToLocal(own.clone()).x-other.figure.position.x>0?other.rightArm:other.leftArm;
      this.target.copy(shoulder.position);this.target.y+=.015+.025*Math.sin(pair.time*5);this.target.z+=.025;other.rig.chest.localToWorld(this.target);
      const blend=Math.min(1,alpha*3*partnerReach);
      // Reach the shoulder with the palm and vary pressure, rather than
      // burying the wrist and hand in the recipient's upper arm.
      this.handDirection.set(0,-1,.2).applyAxisAngle(up,this.root.rotation.y).normalize();
      this.target.addScaledVector(this.handDirection,-.055);
      this.reach(hand,this.target,blend,.70);
      this.aimHand(hand,this.handDirection,blend);
    } else if(pair?.partner&&partnerReach>0.002&&(pair.motion==='sofaHands'||pair.motion==='sofaHug')){
      const other=pair.partner;
      const own=this.bodyPosition(new THREE.Vector3()),theirs=other.bodyPosition(new THREE.Vector3());
      const local=this.root.worldToLocal(theirs.clone());
      const hand=local.x-this.figure.position.x>0?1:0;
      const blend=Math.min(1,alpha*3*partnerReach);
      if(pair.motion==='sofaHands'){
        this.target.copy(own).lerp(theirs,.5).add(new THREE.Vector3(0,.80,.24).applyAxisAngle(up,this.root.rotation.y));
      }else{
        const far=other.root.worldToLocal(own.clone()).x-other.figure.position.x>0?other.leftArm:other.rightArm;
        this.target.copy(far.position);
        this.target.y-=.07;
        this.target.z-=.015;
        other.rig.chest.localToWorld(this.target);
      }
      if(pair.motion==='sofaHands')this.reachPartnerPalm(hand,this.target,blend);
      else {
        this.reach(hand,this.target,blend);
        this.aimHand(hand,this.handDirection.set(0,-.8,.2).applyAxisAngle(up,this.root.rotation.y),blend);
      }
    } else if(pair?.target&&partnerReach>0.002) {
      const hand=pair.motion==='gift'||pair.motion==='hands'||pair.motion==='slowDance'?(this.id==='vlad'?1:0):1;
      const blend=Math.min(1,alpha*4*partnerReach);
      this.target.copy(pair.target);
      if(pair.motion==='hands'||pair.motion==='slowDance'){
        this.reachPartnerPalm(hand,this.target,blend);
      }else{
        this.reach(hand,this.target,blend);
        this.aimHand(hand,this.handDirection.set(0,-.55,-.3)
          .applyAxisAngle(up,this.root.rotation.y),alpha*partnerReach);
      }
    }
    if(this.vanityKind&&usesCareContact(this.vanityKind)&&(this.activity==='vanity'||this.activity==='bath'))this.animateCareContact(a,alpha);
    // The old idle gestures only raised an elbow toward the face. Use
    // the existing two-bone IK solver to put the wrist at a meaningful
    // contact point, following the animated head/chest and their real scale.
    // The same code works with lightweight fallback and Blender skin rigs.
    if (needWeight > .002 && (this.needReaction==='hunger'||this.needReaction==='tired')) {
      const phase=this.needReactionTime;
      const touch=residentIdleEase(phase,.25,.93)*(1-residentIdleEase(phase,2.65,3.55));
      const hand:0|1=this.id==='vlad'?1:0;
      const side=hand===1?1:-1;
      if(touch>.002){
        if(this.needReaction==='hunger'){
          // Wrist beside the abdomen; fingers cross the front of the shirt.
          data.chest.localToWorld(this.target.set(side*(.145+.018*Math.sin(phase*3.7)),
            data.waistY+.18+.015*Math.sin(phase*3.7),.192));
          this.reach(hand,this.target,Math.min(1,touch*alpha*8),.64);
          this.aimHand(hand,this.handDirection.set(-side*.91,-.12,-.38)
            .applyAxisAngle(up,this.root.rotation.y),Math.min(1,touch*alpha*6));
        }else{
          // Hand beside the temple follows the moving head rather than floating.
          data.head.localToWorld(this.target.set(side*.195,.015,.145));
          this.reach(hand,this.target,Math.min(1,touch*alpha*8),.76);
          this.aimHand(hand,this.handDirection.set(-side*.22,.95,-.22)
            .applyAxisAngle(up,this.root.rotation.y),Math.min(1,touch*alpha*6));
        }
      }
    }
    if (idleTouch > 0.002 && this.idleGesture) {
      const reachBlend = Math.min(1, idleTouch * alpha * 7.4);
      const handBlend = Math.min(1, idleTouch * alpha * 4.3);
      let contactHand: 0 | 1 | null = null;
      if (this.idleGesture === 'think') {
        // Right fingertips near chin, safely in front of the face.
        data.head.localToWorld(this.target.set(0.108, -0.151, 0.180));
        contactHand = 1;
      } else if (this.idleGesture === 'fixHair') {
        // Left fingertips travel from cheek-side hair to the temple/crown.
        const sweep = residentIdleEase(this.idleGestureTime, 1.1, 2.73);
        data.head.localToWorld(this.target.set(-0.184 + 0.028 * sweep,
          0.019 + 0.124 * sweep, 0.144 - 0.031 * sweep));
        contactHand = 0;
      } else if (this.idleGesture === 'studyPalm') {
        data.chest.localToWorld(this.target.set(0.17,1.22,0.37));
        contactHand=1;
      } else if (this.idleGesture === 'rubShoulder') {
        data.chest.localToWorld(this.target.set(-0.19,1.40,0.21));
        contactHand=1;
      } else if (this.idleGesture === 'easeWrists') {
        data.chest.localToWorld(this.target.set(-0.07,1.20,0.37));
        this.reach(0,this.target,reachBlend);
        data.chest.localToWorld(this.target.set(-0.045,1.205,0.39));
        contactHand=1;
      } else if (this.idleGesture === 'adjustSleeve') {
        // Present the left cuff in front of the chest, then briefly tug it
        // with the other hand. Both targets are within reachable distance
        // of the shoulders on both Blender and fallback models.
        const tug = Math.sin(this.idleGestureTime * 8.3) ** 2;
        data.chest.localToWorld(this.target.set(-0.13, 1.21, 0.29));
        this.reach(0, this.target, reachBlend);
        this.aimHand(0, this.handDirection.set(0, 0.20, -1)
          .applyAxisAngle(up, this.root.rotation.y), handBlend);
        data.chest.localToWorld(this.target.set(-0.085, 1.225 + .017 * tug, 0.337));
        this.reach(1, this.target, reachBlend);
        this.aimHand(1, this.handDirection.set(-0.15, 0.0, -1)
          .applyAxisAngle(up, this.root.rotation.y), handBlend);
      }
      if (contactHand !== null) {
        this.reach(contactHand, this.target, reachBlend);
        this.aimHand(contactHand,
          this.handDirection.set(contactHand === 0 ? -0.18 : 0.11,
            -0.18, -1).applyAxisAngle(up, this.root.rotation.y),
          handBlend);
      }
    }
    // A readable little hello needs the *hand* beside the face, with an
    // elbow that bends correctly. Shoulder angles alone once sent the whole
    // arm behind Vlad on actual 390x844 WebGL frames. Reuse the existing
    // two-bone IK and hand orientation; no extra bone, mesh or server action.
    if (this.idleGesture === 'noticePartner' && this.greeting) {
      const phase = this.idleGestureTime;
      const wave = residentIdleEase(phase, .32, .91) *
        (1 - residentIdleEase(phase, 2.13, 3.07));
      if (wave > .004) {
        const flutter = Math.sin(phase * 8.6);
        data.head.localToWorld(this.target.set(
          .28 + .024 * flutter, -.016 + .024 * Math.sin(phase * 8.6), .205));
        this.reach(1, this.target, Math.min(1, wave * alpha * 8.0));
        this.aimHand(1, this.handDirection.set(.13, .90, .22)
          .applyAxisAngle(up, this.root.rotation.y), Math.min(1, wave * alpha * 6.1));
      }
    }
    if (this.activity === 'reach' && this.pan && !this.workCoffeeCarrying) {
      // Taking an item from a shelf uses one hand; the other stays at rest.
      // Previously any supplied target forced BOTH hands into the furniture.
      this.reach(1, this.target.copy(this.pan), alpha);
      this.aimHand(1, this.handDirection.set(0, -.25, -1)
        .applyAxisAngle(up, this.root.rotation.y), alpha);
    }
    if (counter) {
      for (const i of [0, 1] as const) {
        const side = i === 0 ? -1 : 1;
        let x = side * .12, y = .13, z = -.13;
        switch (this.activity) {
          case 'dishes':
            x = side * .095 + .025 * Math.sin(a * 4.3 + i * Math.PI);
            y = .115 + .016 * Math.sin(a * 3.9 + i * Math.PI);
            z = -.12 + .021 * Math.cos(a * 3.4);
            break;
          case 'wash':
          case 'washHands':
            x = side * .05 + .020 * Math.sin(a * 6 + i * Math.PI);
            y = .14 + .012 * Math.cos(a * 6 + i * Math.PI);
            z = -.12 + .018 * Math.sin(a * 4);
            break;
          case 'grill': {
            const turn = barbecueStep==='turn';
            const toss = barbecueStep==='toss';
            const assembling = barbecueStep==='assemble';
            const plating = barbecueStep==='plate';
            const swing = a*(turn?2.7:toss?3.8:2.3);
            x = i ? (assembling?.04:plating?.26:.08)+
              (turn?.07:toss?.13:.09)*Math.sin(swing) : -.18;
            y = i ? .14+(plating?.09:assembling?.04:.075)*Math.max(0,Math.sin(swing*1.5)) : .11;
            z = i ? -.09+(turn?.08:.025)*Math.cos(swing) : -.18;
            break;
          }
          case 'prep': {
            const chop=helperChop(a);
            x=i?.13+.028*Math.sin(a*4):-.11;
            y=i?(chop?.135+.05*(1+Math.sin(a*7)):.13):.115;
            z=i?-.09+.016*Math.cos(a*4):-.10;
            break;
          }
          case 'coffee':
            x = i ? .04 + .034 * Math.sin(a * 3.1) : -.18;
            y = i ? .11 + .035 * Math.max(0, Math.sin(a * 3.1)) : .16;
            z = i ? -.10 : -.21;
            break;
          case 'tea':
            x = i ? .055 + .040 * Math.sin(a * 2.6) : -.17;
            y = i ? .12 + .022 * Math.sin(a * 2.6) : .15;
            z = i ? -.11 : -.20;
            break;
          default: // tidying a worktop: two staggered, short wiping strokes
            x = side * .13 + .060 * Math.sin(a * 3.5 + i * Math.PI);
            y = .095 + .010 * Math.sin(a * 3.5 + i);
            z = -.12 + .044 * Math.cos(a * 3.5 + i * Math.PI);
        }
        this.reach(i, this.stationTarget(counter, x, y, z), alpha);
        this.aimHand(i, this.handDirection.set(0, -.72, -.4)
          .applyAxisAngle(up, this.root.rotation.y), alpha);
      }
    }

    const hookah=pair?.motion==='yardHookah'&&!!pair.target;
    this.loungeMouthpiece.visible=this.loungeHose.visible=hookah;
    if(hookah&&pair?.target){
      const {raise,exhale}=hookahPhase(pair.time,pair.leads);
      // Mouth anchor follows the actual head including nods and yaw.
      this.rig.head.localToWorld(this.loungeMouth.set(0,-.132,.155));
      this.rig.head.localToWorld(this.loungeForward.set(0,-.132,1.155));
      this.loungeForward.sub(this.loungeMouth).normalize();
      const rest=this.bodyPosition(this.hoseStart).add(this.handDirection.set(.22,.80,.25).applyAxisAngle(up,this.root.rotation.y));
      const wristGoal=this.loungeGrip.copy(this.loungeMouth).addScaledVector(this.loungeForward,.145);wristGoal.y-=.036;
      this.reach(1,rest.lerp(wristGoal,raise),alpha,.35);
      this.aimHand(1,this.handDirection.set(.08,-.78+.48*raise,.65-.5*raise).applyAxisAngle(up,this.root.rotation.y),alpha);
      this.root.updateMatrixWorld(true);
      this.loungeMouthpiece.getWorldPosition(this.loungeGrip);
      this.loungeAxis.copy(this.loungeForward).multiplyScalar(-1);this.loungeAxis.y+=.36;this.loungeAxis.normalize();
      this.loungeAxis.lerp(this.hoseEnd.copy(this.loungeMouth).sub(this.loungeGrip).normalize(),raise).normalize();
      this.rig.wrists[1].getWorldQuaternion(this.loungeRotation).invert();
      this.loungeAxis.applyQuaternion(this.loungeRotation);
      this.loungeMouthpiece.quaternion.setFromUnitVectors(forwardAxis,this.loungeAxis);
      this.loungeMouthpiece.updateWorldMatrix(true,false);
      this.loungeSmoke.updateExhale(exhale,this.loungeMouth,this.loungeForward);
      const side=this.id==='vlad'?-1:1;
      this.hoseStart.copy(pair.target);this.hoseStart.x+=side*.08;
      this.loungeMouthpiece.localToWorld(this.hoseEnd.set(0,0,-.086));
      this.hoseLowA.set(pair.target.x+.20,.06,HOME_PLACEMENTS.yardTable.z+.58);
      this.hoseLowB.set(this.hoseEnd.x,.08,HOME_PLACEMENTS.yardTable.z+.64+side*.06);
      this.loungeHose.updatePath(this.root.worldToLocal(this.hoseStart),this.root.worldToLocal(this.hoseLowA),this.root.worldToLocal(this.hoseLowB),this.root.worldToLocal(this.hoseEnd));
    }
    this.cigarette.visible=this.smoking;
    if(this.smoking){
      const {raise,exhale}=hookahPhase(a,true);
      this.rig.head.localToWorld(this.loungeMouth.set(.008,-.132,.158));
      this.rig.head.localToWorld(this.loungeForward.set(.008,-.132,1.158));this.loungeForward.sub(this.loungeMouth).normalize();
      this.heldYaw.setFromAxisAngle(up,this.root.rotation.y);
      this.loungeAxis.set(.38,.48,.78).applyQuaternion(this.heldYaw).lerp(this.loungeForward,raise).normalize();
      this.heldRotation.setFromUnitVectors(forwardAxis,this.loungeAxis);
      this.bodyPosition(this.hoseStart).add(this.heldOffset.set(.25,this.pose==='sit'?.73:.88,.24).applyQuaternion(this.heldYaw));
      this.heldGoal.copy(this.loungeMouth).addScaledVector(this.loungeForward,.003);
      this.hoseStart.lerp(this.heldGoal,raise);
      this.gripHeld(this.cigarette,this.hoseStart,this.heldRotation,this.heldPoint.set(0,0,.033),this.heldPalm.set(.010,-.078,.020),this.handDirection.set(.18,-.9+raise*.55,.36+raise*.45));
      this.cigaretteGap=this.cigarette.localToWorld(this.heldPoint.set(0,0,0)).distanceTo(this.loungeMouth);
      this.loungeSmoke.updateExhale(exhale,this.loungeMouth,this.loungeForward,.68);
    }else if(!hookah)this.loungeSmoke.visible=false;
    this.teaCup.visible=drinking&&!this.drinkware||pair?.motion==='teaTogether'||this.workCoffeeCarrying;
    if(this.teaCup.visible){const liquid=this.teaCup.getObjectByName('Drink liquid') as THREE.Mesh<THREE.CircleGeometry,THREE.MeshStandardMaterial>;const recipe=this.carriedDrink??(drinking?this.diningDish as RecipeId:undefined),cold=['bananaShake','berrySmoothie','orangeJuice','mintLemonade'].includes(recipe??'');this.teaCup.getObjectByName('Cold glass')!.visible=cold;this.teaCup.getObjectByName('Drink handle')!.visible=!cold;this.teaCup.getObjectByName('Drink vessel')!.visible=!cold;liquid.position.y=cold?.062:.0415;liquid.material.color.setHex(drinking&&this.resortDrinkTint!==undefined?this.resortDrinkTint:recipe?HOME_DRINK_COLORS[recipe]??0x9b6332:0x9b6332);}
    if(drinking&&this.drinkware)this.animateGlass(a);
    this.cupSip=0;
    if(drinking&&!this.drinkware){const phase=a%7,sip=this.venueDrinkTime!==undefined?venueSipFrame(this.venueDrinkTime,this.id):THREE.MathUtils.smoothstep(phase,1.3,2.4)*(1-THREE.MathUtils.smoothstep(phase,3.8,5));this.cupSip=sip;this.bodyPosition(this.cupCenter).add(this.cupHandleOffset.set(.15,.80,.29).applyAxisAngle(up,this.root.rotation.y));const mouth=this.rig.head.localToWorld(this.cupGripDirection.set(.025,-.18,.19));this.gripCup(this.cupCenter.lerp(mouth,sip),1);}
    if(this.teaCup.visible&&pair){
      const phase=(pair.time+(pair.leads?0:2.4))%8;
      const sip=THREE.MathUtils.smoothstep(phase,2,3.2)*(1-THREE.MathUtils.smoothstep(phase,4.2,5.5));
      this.bodyPosition(this.cupCenter).add(this.cupHandleOffset.set(.15,.80,.29).applyAxisAngle(up,this.root.rotation.y));
      const mouth=this.rig.head.getWorldPosition(this.cupGripDirection)
        .add(this.cupHandleOffset.set(.025,-.18,.19).applyAxisAngle(up,this.root.rotation.y));
      this.gripCup(this.cupCenter.lerp(mouth,sip),alpha*.9);
    }
    if(this.workCoffeeCarrying&&!pair){
      const target=this.workCoffeeTarget;
      this.bodyPosition(this.cupCenter).add(this.cupHandleOffset.set(.19,1.12,.30).applyAxisAngle(up,this.root.rotation.y));
      if(target){
        const place=THREE.MathUtils.smoothstep(a,.08,1.05);
        this.cupCenter.lerp(this.cupGripDirection.copy(target).add(this.cupHandleOffset.set(0,this.carriedDrink&&['bananaShake','berrySmoothie','orangeJuice','mintLemonade'].includes(this.carriedDrink)?.062:.0415,0)),place);
      }
      this.gripCup(this.cupCenter,alpha*.92);
    }
    this.racket.visible=this.activity==='badminton';
    if(this.racket.visible){
      const f=this.badmintonFrame,hit=f?.hit??0,height=f?.height??1.65;
      const axis=new THREE.Vector3(.28+.22*hit,.82-.16*hit,.32+.22*hit).normalize().applyAxisAngle(up,this.root.rotation.y);
      const wristGoal=new THREE.Vector3(.29+.025*hit,THREE.MathUtils.lerp(1.10,height-.30,hit),.18+.08*hit).applyAxisAngle(up,this.root.rotation.y).add(this.bodyPosition(new THREE.Vector3()));
      this.reach(1,wristGoal,alpha);
      const y=new THREE.Vector3(0,1,0);y.addScaledVector(axis,-y.dot(axis)).normalize();
      const x=new THREE.Vector3().crossVectors(y,axis).normalize();y.crossVectors(axis,x).normalize();
      const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,axis));
      this.rig.elbows[1].getWorldQuaternion(this.parentRotation).invert();
      this.rig.wrists[1].quaternion.slerp(q.premultiply(this.parentRotation),alpha);
    }
    this.paddle.visible=this.activity==='pingPong';
    if(this.paddle.visible){
      const hit=this.tennisTarget?this.tennisHit:Math.max(0,Math.sin(a*3));
      const forward=new THREE.Vector3(.12,.10,1).normalize().applyAxisAngle(up,this.root.rotation.y);
      const wristGoal=new THREE.Vector3(.24,1.02,.30).applyAxisAngle(up,this.root.rotation.y).add(this.bodyPosition(new THREE.Vector3()));
      if(this.tennisTarget)wristGoal.lerp(this.tennisTarget.clone().addScaledVector(forward,-.15),hit);
      this.reach(1,wristGoal,alpha);
      const normal=new THREE.Vector3(0,1,-.30).applyAxisAngle(up,this.root.rotation.y);normal.addScaledVector(forward,-normal.dot(forward)).normalize();
      const across=new THREE.Vector3().crossVectors(normal,forward).normalize();normal.crossVectors(forward,across).normalize();
      const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,normal,forward));this.rig.elbows[1].getWorldQuaternion(this.parentRotation).invert();this.rig.wrists[1].quaternion.slerp(q.premultiply(this.parentRotation),alpha);
    }
    if(this.isParkSwing()&&this.swingHinge){
      this.figure.position.sub(this.swingHinge).applyAxisAngle(new THREE.Vector3(1,0,0),this.swingAngle).add(this.swingHinge);
      this.figure.rotation.x=this.swingAngle;
    }
    this.bathPrivacy.update();
    this.selectionRing.position.x = this.figure.position.x;
    this.selectionRing.position.z = this.figure.position.z;
    if(this.garden)this.animateGarden(a,Math.min(1,activityEase*alpha*8));
    // Resolve utensils after all body offsets and generic pose transforms.
    if(this.pan&&this.venueProp&&this.activity==='modeling'){
      const t=a*2.7;
      {this.reach(1,this.stationTarget(this.pan,.12*Math.sin(t*.55),.055+.065*Math.max(0,Math.sin(t)),0),alpha);this.reach(0,this.stationTarget(this.pan,-.13,.04,0),alpha);}
    }else if(this.pan&&this.activity==='cook'){
      const phase=taskCadence(a,this.id,kitchenStep==='chop'?7.4:kitchenStep==='whisk'?7:3.6);
      if(this.spoon.visible){
        this.toolContact(this.spoon,this.stationTarget(this.pan,.068*Math.cos(phase),.058,.057*Math.sin(phase)),.203,0,0,-.60);
      }else if(this.props.spatula.visible){
        const lift=.085*Math.max(0,Math.sin(phase));
        this.toolContact(this.props.spatula,this.stationTarget(this.pan,.075*Math.cos(phase),.048+lift,.045*Math.sin(phase)),.209,-.008,0,-.30+lift*3);
      }else if(this.props.knife.visible){
        // Board is to the cook's right when facing the stove (world -X).
        this.toolSurface.copy(this.pan);this.toolSurface.x-=.23;this.toolSurface.z+=.10;this.toolSurface.y=1.124;
        this.toolContact(this.props.knife,this.stationTarget(this.toolSurface,.035*Math.sin(phase*.5),.05*(.5+.5*Math.sin(phase)),0),.15,-.015,0,-.22);
        this.reach(0,this.stationTarget(this.toolSurface,-.12,.08,-.09),1,.7);
      }else if(kitchenStep==='knead'){
        this.toolSurface.copy(this.pan);this.toolSurface.x-=.23;this.toolSurface.z+=.10;this.toolSurface.y=1.124;
        for(const i of [0,1] as const){
          const side=i===0?-1:1;
          this.reach(i,this.stationTarget(this.toolSurface,side*.075+.025*Math.sin(phase+i*Math.PI),.065+.025*Math.cos(phase+i*Math.PI),-.035+.025*Math.cos(phase)),1,.65);
          this.aimHand(i,this.handDirection.set(0,-.75,.65).applyAxisAngle(up,this.root.rotation.y),1);
        }
      }
    }else if(this.pan&&this.activity==='prep'&&this.props.knife.visible){
      this.toolContact(this.props.knife,this.stationTarget(this.pan,.07,.025+.047*(.5+.5*Math.sin(a*7)),0),.15,-.015,0,-.22);
    }else if(this.pan&&this.activity==='grill'&&this.props.tongs.visible){
      const swing=taskCadence(a,this.id,3.1);
      this.toolContact(this.props.tongs,this.stationTarget(this.pan,.085*Math.sin(swing),.035+.08*Math.max(0,Math.sin(swing)),.055*Math.cos(swing)),.173,0,0,-.50);
    }else if(this.pan&&this.activity==='eat'&&!drinking){
      this.holdCampServing();
      const mealTime=this.mealSlow?a/2.8:a;
      const meal=mealGesture(mealTime,this.id);
      // The portion is collected from the actual personal plate, then
      // follows one continuous path to the mouth and returns empty.
      this.toolSurface.copy(this.pan);
      this.toolSurface.x+=.025*Math.cos(mealTime*2.7);this.toolSurface.y-=.035;
      data.head.localToWorld(this.toolGoal.set(0,-.134,.158));
      this.toolSurface.lerp(this.toolGoal,bite);
      this.toolSurface.y+=.045*Math.sin(Math.PI*bite);
      if(this.spoon.visible||this.props.fork.visible){
        const tool=this.spoon.visible?this.spoon:this.props.fork;
        this.toolContact(tool,this.toolSurface,this.spoon.visible?.203:.2565,0,-Math.PI*bite,-.46+.56*bite);
      }else{
        this.toolAxis.set(.12,-.20,1).normalize().applyAxisAngle(up,this.root.rotation.y);
        this.target.copy(this.toolSurface).addScaledVector(this.toolAxis,-.07);
        this.reach(1,this.target,1,.65);this.aimHand(1,this.handDirection.copy(this.toolAxis),1);
        this.rig.wrists[1].localToWorld(this.toolTip.set(0,-.07,0));
      }
      if(meal.loaded>0&&bite>.035){
        this.mealBite.visible=true;this.mealBite.position.copy(this.figure.worldToLocal(this.target.copy(this.toolTip)));
        this.mealBite.position.y+=.008;this.mealBite.scale.set(.026*(.8+.2*meal.loaded),.015*(.8+.2*meal.loaded),.025*(.8+.2*meal.loaded));
      }
    }
    // Resolve handheld objects after all body offsets and pose transforms.
    // The props are authoritative targets; IK keeps the hands on their edges.
    if(this.props.phone.visible){
      const phone=this.props.phone,call=this.activity==='phone';
      const shoulderY=this.rightArm.position.y;
      phone.position.copy(this.figure.worldToLocal(data.chest.localToWorld(this.target.set(.085,shoulderY-.29,.36))));
      phone.rotation.set(-.76,.08,.04);
      if(this.activity==='bedPhone144'){
        phone.position.copy(this.figure.worldToLocal(data.chest.localToWorld(this.target.set(.025,shoulderY-.12,.36+.014*Math.sin(a*.8)))));
        phone.rotation.set(-.35,.03,.025*Math.sin(a*.9));
      }
      if(call){
        const lift=THREE.MathUtils.smoothstep(a,0,.65);
        const ear=data.head.localToWorld(this.target.set(.183,-.075,.008));
        phone.position.lerp(this.figure.worldToLocal(ear),lift);
        data.head.getWorldQuaternion(this.aimRotation);
        this.rotationBasis.makeBasis(this.basisX.set(0,0,-1),this.elbowAxis.set(-1,0,0),this.basisZ.set(0,1,0));
        this.parentRotation.setFromRotationMatrix(this.rotationBasis);
        this.aimRotation.multiply(this.parentRotation);
        this.figure.getWorldQuaternion(this.parentRotation).invert();
        phone.quaternion.slerp(this.parentRotation.multiply(this.aimRotation),lift);
      }
      phone.updateWorldMatrix(true,false);
      this.reach(1,phone.localToWorld(this.target.set(.012,-.018,-.095)),1,.65);
      this.aimHand(1,this.handDirection.set(0,0,1).applyQuaternion(phone.getWorldQuaternion(this.parentRotation)),1);
      if(!call){
        const {contact:swipe,z}=phoneStroke(a,this.id);
        // The animated palm travels along the glass during a swipe, then
        // hovers above it. No independent finger joints on the shipped rig.
        phone.getWorldQuaternion(this.parentRotation);
        this.handDirection.set(.65,-.30,.72).normalize().applyQuaternion(this.parentRotation);
        this.target.set(-.012,.025+.026*(1-swipe),z);
        phone.localToWorld(this.target).addScaledVector(this.handDirection,-.085);
        this.reach(0,this.target,1,.66);
        this.aimHand(0,this.handDirection,1);
      }
    }
    if (this.carryingBook || this.closingBook > 0) {
      const reading=this.activity==='read',closing=this.closingBook/.36;
      this.props.book(this.activityTime,reading,closing);
      if(reading||closing>0){
        const book=this.props.heldBook,page=this.props.bookPage,shoulderY=(this.leftArm.position.y+this.rightArm.position.y)*.5;
        book.position.copy(this.figure.worldToLocal(data.chest.localToWorld(this.target.set(0,shoulderY-.31,.36))));
        book.rotation.set(-.47,0,0);book.updateWorldMatrix(true,true);
        const phase=this.activityTime%10.5,turn=reading?Math.sin(Math.PI*THREE.MathUtils.smoothstep(phase,7.85,9.40)):0;
        for(const i of [0,1] as const){
          const side=i===0?-1:1;
          const leaf=this.props.bookLeaves[i];
          this.handDirection.set(-side*.28,.16,1).normalize().applyQuaternion(book.getWorldQuaternion(this.parentRotation));
          const goal=leaf.localToWorld(this.target.set(side*.105,-.017,-.052));
          if(i===1&&turn>0){const edge=page.localToWorld(this.basisX.set(.11,.022,-.025));goal.lerp(edge,turn);}
          goal.addScaledVector(this.handDirection,-.055);
          this.reach(i,goal,1,.65);
          this.aimHand(i,this.handDirection,1);
        }
      }
      this.closingBook = Math.max(0,this.closingBook-dt);
    } else this.props.hideBook();
    if(this.activity==='salonWork')this.animateSalon();
  }
}
