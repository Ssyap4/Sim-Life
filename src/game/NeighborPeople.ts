import {residentialLot} from '../shared/residentialHomes';
import {PARK_BENCH_TOP} from '../shared/park';
import {districtPoint} from '../shared/district';
import {coffeehousePastry} from './CoffeehouseCounter136';
import {COFFEEHOUSE_DESSERTS} from '../shared/coffeehouse136';
import {POOL_PALM,cueBridgePose,cueHandRotation,alignHeldCue,heldCueMetrics} from './PoolGrip132';
import {poseGuestGreeting} from './GuestGreetingPose128';
import {beautyActive,beautyStylist,BEAUTY_HOST_APPROACH,type HomeBeautyRun} from '../shared/homeBeauty140';
import type {Actor} from './Actor';
import type {GuestGreetingRun} from '../shared/guestGreeting128';
import type {badmintonPlayer} from '../shared/badminton';
import {CAFE_MENU,type CafeItem} from '../shared/locations';
import {ceramicPlate,selectIndoorDish,type ServedDish} from './MealArt';
import {buildDrinkware,disposeDrinkware} from './Drinkware';
import {HOME_DRINK_COLORS,type RecipeId} from '../shared/food';
import type {DomesticPrepMode} from '../shared/npcDomestic135';
import {LoungeHose} from './LoungeHose';
import {LoungeSmoke,hookahPhase} from './LoungeSmoke';
import {DINING_TOP,KITCHEN_WORK,LOUNGE_HOOKAH,HOME_PLACEMENTS} from '../shared/home';
import {softCube,drum,orb,finish,batchRigidParts} from './ArtKit';
import {buildGamepad,CONTROLLER_GRIP} from './GamepadArt';
import {CONSOLE_GAMES,type ConsoleSku} from '../shared/consoleCatalog';
import {createGuestDiceArt,poseGuestDiceArt} from './GuestDiceArt';
import {guestDiceActive,guestDiceRolling,guestStation} from '../shared/guestVisits125';
import {petCarePose,twoBoneAngles} from './PetCarePose';
import {walkFootTarget} from './WalkingGait';
import { COURIER_INDEX, type CourierVisit } from '../shared/courier';
import { DISTRICT_OFFSET_Z } from '../shared/district';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { NEIGHBORS, neighborDoorOpen, neighborPose, parkNeighborPose } from '../shared/neighbors';
import { NEIGHBOR_BENCH_TOP, NEIGHBOR_HOMES } from '../shared/neighborHomes';
import { GAME_MINUTES_PER_REAL_SECOND } from '../shared/life';
import type { NeighborAction } from '../shared/neighbors';
import { createNeighborModel, paintNeighborExpression, type NeighborRig } from './NeighborModel';
import type { TrafficBody } from './ResidentFlow';
import {guestVisualPose,guestDrinking,guestEating,guestDogBathWashing,type GuestVisit} from '../shared/guestVisits125';
import {contactProfile,type CloseContactId} from '../shared/closeContacts125';
// Keep the owner's approved coral-clothed, eyewear-free bob model unchanged.
export const APPROVED_MOM_RIG=0;
// Motion profiles only; close contacts have independent model assets.
export const GUEST_RIGS:Record<CloseContactId,number>={kuzya:1,yura:3,vityok:5,vanya:11,alisa:8,alinaMom:APPROVED_MOM_RIG,ksyusha:4,sonya:10};

export function neighborAsset(index:number):string {
  const file=String(index+1).padStart(2,'0');
  return new URL(`../assets/neighbors/neighbor-${file}.glb`,import.meta.url).href;
}

export function guestAsset(id:CloseContactId):string {
  return id==='alinaMom'?neighborAsset(APPROVED_MOM_RIG):new URL(`../assets/close-contacts/${id}.glb`,import.meta.url).href;
}

interface Entry {diningDrink144?:ReturnType<typeof buildDrinkware>;diningPlate144?:THREE.Group;venueHeld?:THREE.Group;cue?:THREE.Group;racket?:THREE.Group;hookah?:{handle:THREE.Group;hose:LoungeHose;smoke:LoungeSmoke};prep?:{root:THREE.Group;spoon:THREE.Group;food:THREE.Mesh;board:THREE.Group;pan:THREE.Group;knife:THREE.Group;turner:THREE.Group;plate:THREE.Group;beverage:THREE.Group;kettle:THREE.Group};pads?:Partial<Record<ConsoleSku,THREE.Group>>;dice?:ReturnType<typeof createGuestDiceArt>;model:NeighborRig|null; mounted:THREE.Group; loading:boolean; failed:boolean; stamp:number; seen:number}

function setFade(rig:NeighborRig,alpha:number):void {
  const transparent=alpha<.995;
  for(const material of rig.materials) {
    if(material.transparent!==transparent) {
      material.transparent=transparent;
      material.depthWrite=!transparent;
      material.needsUpdate=true;
    }
    material.opacity=alpha;
  }
}

/** The schedule is shared with the server. GPU artwork only loads on a visit. */
export class NeighborPeople {
  readonly group=new THREE.Group();
  private readonly loader=new GLTFLoader();
  private readonly entries:Entry[]=NEIGHBORS.map(profile=>{
    const mounted=new THREE.Group();mounted.name=profile.name;
    return {mounted,model:null,loading:false,failed:false,stamp:-Infinity,seen:-Infinity};
  });
  private readonly guestEntries=new Map<CloseContactId,Entry>();
  private doors:THREE.Group[]=[];
  private townDoors=new Map<CloseContactId,THREE.Object3D>();
  private pending=0;

  constructor(private readonly offset=DISTRICT_OFFSET_Z) {
    this.group.position.z=this.offset;
    this.group.name='Прогуливающиеся соседи';
    this.group.add(...this.entries.map(entry=>entry.mounted));
    this.group.visible=false;
  }

  bindDoors(scene:THREE.Object3D):void {
    this.townDoors.clear();
    for(const id of Object.keys(GUEST_RIGS) as CloseContactId[]){
      const lot=residentialLot(id),door=scene.getObjectByName('neighbor-door-'+(lot.old!==undefined?NEIGHBOR_HOMES[lot.old].id:id));
      if(door)this.townDoors.set(id,door);
    }
    this.doors=NEIGHBOR_HOMES.map(home=>{
      const door=scene.getObjectByName('neighbor-door-'+home.id);
      if(!(door instanceof THREE.Group))throw new Error('Missing neighbor door '+home.id);
      return door;
    });
  }

  swingTownDoors(poses:ReadonlyMap<CloseContactId,{x:number;z:number}>):void{
    for(const [id,door] of this.townDoors){
      const pose=poses.get(id),lot=residentialLot(id),entry=districtPoint({x:lot.x,z:lot.front+.24});
      const weight=pose?1-THREE.MathUtils.smoothstep(Math.hypot(pose.x-entry.x,pose.z-entry.z),.65,2.1):0;
      door.rotation.y=-1.08*weight;
    }
  }

  private request(index:number,entry:Entry):void {
    if(typeof window==='undefined'||this.pending>=2||entry.loading||entry.failed)return;
    entry.loading=true;
    this.pending++;
    void this.loader.loadAsync(neighborAsset(index)).then(asset=>this.mount(index,asset)).catch(error=>{
      entry.failed=true;
      console.warn('Neighbor model failed to load', NEIGHBORS[index].name,error);
    }).finally(()=>{
      entry.loading=false;this.pending--;
    });
  }

  mount(index:number,asset:GLTF):void {
    const entry=this.entries[index];
    if(entry.model)this.dispose(entry);
    const model=createNeighborModel(asset,index);
    model.root.visible=false;
    entry.mounted.add(model.root);
    entry.model=model;
  }

  /** Historical rig and animation regression fixtures only. Never called by live scenes. */
  updateLegacyPreview(gameMinute:number,camera?:THREE.Camera,excluded=-1,delivery?:CourierVisit):TrafficBody[] {
    this.hideGuests();this.group.visible=true;
    this.group.position.z=this.offset;
    const seconds=gameMinute/GAME_MINUTES_PER_REAL_SECOND;
    const traffic:TrafficBody[]=[];
    for(const [i,entry] of this.entries.entries()) {
      if(i===excluded&&delivery?.place!=='district'){entry.mounted.visible=false;continue;}
      const pose=i===COURIER_INDEX&&delivery?.place==='district'?
        {x:delivery.x,z:delivery.z-this.offset,yaw:delivery.yaw,visible:true,opacity:1,action:'walk' as const,gestureBlend:0,gait:1,carrying:delivery.carrying,seat:0,lookYaw:0}:
        neighborPose(i,gameMinute);
      entry.mounted.visible=pose.visible;
      if(!pose.visible)continue;
      entry.seen=seconds;
      entry.mounted.position.set(pose.x,0,pose.z);
      entry.mounted.rotation.y=pose.yaw;
      if(pose.opacity>.35)traffic.push({position:{x:pose.x,z:pose.z+this.offset},
        clearance:.76,person:true,moving:pose.action==='walk'});
      const rig=entry.model;
      const distance=camera?Math.hypot(camera.position.x-pose.x,camera.position.z-pose.z-this.offset,camera.position.y*.40):0;
      if(!rig){if(distance<72)this.request(i,entry);continue;}
      rig.root.visible=true;
      const far=distance>29;
      if(far&&seconds-entry.stamp<.10&&seconds>=entry.stamp)continue;
      entry.stamp=seconds;
      setFade(rig,pose.opacity);
      this.animateRig(rig,pose.action,pose.gestureBlend,seconds,i,pose.gait??0,!!pose.carrying,pose.seat,pose.lookYaw);
    }
    const loaded=this.entries.filter(entry=>entry.model);
    if(camera&&loaded.length>10) {
      loaded.sort((a,b)=>a.seen-b.seen);
      for(const entry of loaded.slice(0,loaded.length-10))if(!entry.mounted.visible)this.dispose(entry);
    }
    for(const [i,door] of this.doors.entries())door.rotation.y=-1.08*neighborDoorOpen(i,gameMinute,NEIGHBORS.length);
    return traffic;
  }

  /** Historical park animation fixture only. No ambient walkers in live gameplay. */
  updateLegacyParkPreview(gameMinute:number,camera?:THREE.Camera,excluded=-1):TrafficBody[] {
    this.hideGuests();this.group.visible=true;
    const seconds=gameMinute/GAME_MINUTES_PER_REAL_SECOND;
    const traffic:TrafficBody[]=[];
    this.group.position.z=0;
    for(const [i,entry] of this.entries.entries()){
      if(i===excluded){entry.mounted.visible=false;continue;}
      const pose=parkNeighborPose(i,gameMinute);
      entry.mounted.visible=pose.visible;
      if(!pose.visible)continue;
      entry.seen=seconds;
      entry.mounted.position.set(pose.x,0,pose.z);
      entry.mounted.rotation.y=pose.yaw;
      if(pose.opacity>.35)traffic.push({position:{x:pose.x,z:pose.z},
        clearance:.76,person:true,moving:pose.action==='walk'});
      const rig=entry.model;
      if(!rig){
        const d=camera?Math.hypot(camera.position.x-pose.x,camera.position.z-pose.z,camera.position.y*.35):0;
        if(d<42)this.request(i,entry);
        continue;
      }
      rig.root.visible=true;
      setFade(rig,pose.opacity);
      this.animateRig(rig,pose.action,pose.gestureBlend,seconds,i,pose.gait??0);
    }
    return traffic;
  }

  /** Only a real delivery may activate the service rig; coordinates are already world-relative. */
  updateCourier(gameMinute:number,visit:CourierVisit|null,place:'home'|'district'='home'):TrafficBody[]{
    this.hideGuests();this.group.visible=visit?.place===place;this.group.position.z=0;
    for(const [i,entry] of this.entries.entries())entry.mounted.visible=visit?.place===place&&i===COURIER_INDEX;
    if(!visit||visit.place!==place)return [];
    const entry=this.entries[COURIER_INDEX],seconds=gameMinute/GAME_MINUTES_PER_REAL_SECOND;
    entry.mounted.position.set(visit.x,0,visit.z);entry.mounted.rotation.y=visit.yaw;
    if(!entry.model)this.request(COURIER_INDEX,entry);
    else{
      const rig=entry.model;rig.root.visible=true;rig.root.rotation.z=0;rig.root.position.x=0;setFade(rig,1);
      this.animateRig(rig,visit.walking?'walk':'look',visit.waiting?.5:0,seconds,COURIER_INDEX,visit.walking?1:0,visit.carrying);
    }
    return [{position:{x:visit.x,z:visit.z},clearance:.68,person:true,moving:visit.walking}];
  }

  legacyVisibleIndices():number[]{return this.entries.flatMap((entry,i)=>entry.mounted.visible&&entry.model?.root.visible?[i]:[]);}

  private hideGuests(){for(const entry of this.guestEntries.values())entry.mounted.visible=false;}

  private guestEntry(id:CloseContactId):Entry{
    let entry=this.guestEntries.get(id);
    if(!entry){const mounted=new THREE.Group();mounted.name=contactProfile(id).name;mounted.visible=false;entry={mounted,model:null,loading:false,failed:false,stamp:-Infinity,seen:-Infinity};this.guestEntries.set(id,entry);this.group.add(mounted);}
    return entry;
  }

  mountGuest(id:CloseContactId,asset:GLTF):void{
    const model=createNeighborModel(asset,GUEST_RIGS[id],id),entry=this.guestEntry(id);
    if(entry.model)this.dispose(entry);
    model.root.visible=false;entry.mounted.add(model.root);entry.model=model;
  }

  private requestGuest(id:CloseContactId,entry:Entry):void{
    if(typeof window==='undefined'||this.pending>=2||entry.loading||entry.failed)return;
    entry.loading=true;this.pending++;
    void this.loader.loadAsync(guestAsset(id)).then(asset=>this.mountGuest(id,asset)).catch(error=>{entry.failed=true;console.warn('Close contact model failed to load',id,error);}).finally(()=>{entry.loading=false;this.pending--;});
  }

  updateGuests(gameMinute:number,visits:readonly GuestVisit[],contacts?:{play?:{contact:CloseContactId;point:THREE.Vector3};catCoat?:THREE.Vector3;catContact?:CloseContactId;coat?:THREE.Vector3;muzzle?:THREE.Vector3;bath?:THREE.Vector3;bowl?:THREE.Vector3;bathLeft?:THREE.Vector3},poseFor=guestVisualPose,cafeOrder?:{contact:CloseContactId;item:CafeItem;readyAt:number;until:number},swing?:{angle:number;hinge:THREE.Vector3},badminton?:ReturnType<typeof badmintonPlayer>,hockey?:THREE.Vector3,billiards?:{goal:THREE.Vector3;center:THREE.Vector3;reach:boolean;group?:boolean;stroke?:number;bridgeBack?:number},arena?:{game:'venueBowling'|'venueJenga'|'venueUno'|'venueUfc';goal:THREE.Vector3;reach:boolean;time:number;group?:boolean;table?:boolean},activityContact?:CloseContactId,reactionFor?:(id:CloseContactId)=>import('../shared/venueReactions132').VenueReaction|undefined,domestic?:{contact:CloseContactId;prepTarget?:THREE.Vector3;dish?:ServedDish;prepMode?:DomesticPrepMode;beverage?:'tea'|'coffee';carrying?:'cup'|'meal';carryDish?:ServedDish}):TrafficBody[]{
    const traffic:TrafficBody[]=[];
    const active=new Set(visits.map(v=>v.contact));
    for(const [id,entry] of this.guestEntries){if(!active.has(id)&&!entry.loading){this.dispose(entry);entry.mounted.removeFromParent();this.guestEntries.delete(id);}}
    for(const visit of visits){
      const pose=poseFor(visit,gameMinute);if(!pose)continue;
      const active=!activityContact||activityContact===visit.contact;
      const i=GUEST_RIGS[visit.contact],entry=this.guestEntry(visit.contact);
      this.group.visible=true;this.group.position.z=0;
      entry.mounted.visible=true;entry.mounted.position.set(pose.x,0,pose.z);entry.mounted.rotation.set(0,pose.yaw,0);if(active&&swing&&pose.seated>.99){entry.mounted.position.sub(swing.hinge).applyAxisAngle(new THREE.Vector3(1,0,0),swing.angle).add(swing.hinge);entry.mounted.rotation.x=swing.angle;}entry.mounted.userData.guestSwing=active&&!!swing&&pose.seated>.99;
      entry.mounted.userData.guestContact=visit.contact;
      if(!entry.model)this.requestGuest(visit.contact,entry);
      else{
        const rig=entry.model;rig.root.visible=true;rig.root.rotation.z=0;rig.root.position.x=0;setFade(rig,1);rig.rightWrist.quaternion.identity();rig.leftElbow.children.find(c=>c.name==='WristL')?.quaternion.identity();
        const cafeItem=pose.seated>.99&&cafeOrder?.contact===visit.contact&&gameMinute>=cafeOrder.readyAt&&gameMinute<cafeOrder.until?cafeOrder.item:undefined;
        const drinking=pose.seated>.99&&(guestDrinking(visit,gameMinute)||!!cafeItem&&CAFE_MENU[cafeItem].group==='drinks');
        const homeDish=domestic?.contact===visit.contact?domestic.dish:undefined;
        const eating=pose.seated>.99&&(guestEating(visit,gameMinute)||!!homeDish||!!cafeItem&&CAFE_MENU[cafeItem].group!=='drinks');
        const treating=visit.dogTreat?.status==='pending'&&gameMinute>=visit.dogTreat.startAt&&gameMinute<visit.dogTreat.until;
        const care=(['pet','brush'] as const).find(a=>{const task=visit.dogCare?.[a];return task?.status==='pending'&&gameMinute>=task.startAt&&gameMinute<task.until;});
        const calling=!pose.moving&&visit.dogCalledAt!==undefined&&gameMinute>=visit.dogCalledAt&&gameMinute<visit.dogCalledAt+4;
        this.animateRig(rig,eating?'sitEat':drinking?'sitSip':treating?'sitDogTreat':calling?'wave':pose.seated>.01?(visit.media||beautyActive(visit,gameMinute)?'sitRest':'sitChat'):pose.moving?'walk':'look',pose.moving?0:.85,gameMinute/GAME_MINUTES_PER_REAL_SECOND,i,pose.moving?1:0,false,pose.seated,0,pose.seatTop);
        if(contacts?.play?.contact===visit.contact&&pose.seated>.99&&!pose.moving&&!drinking&&!eating){const t=gameMinute/GAME_MINUTES_PER_REAL_SECOND,point=contacts.play.point;const yaw=Math.atan2(point.x-pose.x,point.z-pose.z)-pose.yaw;rig.head.rotation.y=THREE.MathUtils.clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-.8,.8);rig.head.rotation.x=.22+.06*Math.sin(t*1.6);rig.rightArm.rotation.x=-.48-.24*Math.sin(t*2.7);rig.rightElbow.rotation.x=-.35-.20*Math.sin(t*2.7);rig.torso.rotation.x=.10;}
        if(entry.racket)entry.racket.visible=false;let racketGap:number|undefined;if(active&&badminton){if(!entry.racket){entry.racket=this.makeGuestRacket();rig.rightWrist.add(entry.racket);}entry.racket.visible=true;racketGap=this.poseGuestRacket(rig,badminton);}entry.mounted.userData.guestRacket=active&&!!badminton;entry.mounted.userData.guestRacketHit=badminton?.hit;entry.mounted.userData.guestRacketGap=racketGap;
        let hockeyGap:number|undefined;if(active&&hockey)hockeyGap=this.poseGuestHockey(rig,hockey);entry.mounted.userData.guestHockey=active&&!!hockey;entry.mounted.userData.guestHockeyGap=hockeyGap;
        let cueGap:number|undefined;if(entry.cue)entry.cue.visible=false;if(active&&billiards){if(!entry.cue){entry.cue=this.makeGuestCue();rig.rightWrist.add(entry.cue);}entry.cue.visible=billiards.reach;if(billiards.reach)cueGap=this.poseGuestHockey(rig,billiards.goal,billiards.center,billiards.group?.80:.54,billiards.group?.075:0,billiards.group?{prop:entry.cue,stroke:billiards.stroke??0,bridgeBack:billiards.bridgeBack}:undefined);}entry.mounted.userData.guestCue=entry.cue?.visible===true;entry.mounted.userData.guestCueGap=cueGap;
        let arenaGap:number|undefined;if(entry.venueHeld)entry.venueHeld.visible=false;if(active&&arena&&arena.game!=='venueUfc'&&arena.reach){if(arena.game!=='venueJenga'&&!arena.table){if(!entry.venueHeld||entry.venueHeld.userData.game!==arena.game){entry.venueHeld?.removeFromParent();entry.venueHeld=new THREE.Group();entry.venueHeld.userData.game=arena.game;const bowl=arena.game==='venueBowling',prop=new THREE.Mesh(bowl?orb:softCube,finish(bowl?0x386f9c:0xd74c47));prop.scale.set(...(bowl?[.12,.12,.12]:[.105,.014,.16]) as [number,number,number]);prop.position.set(0,-.045,.025);entry.venueHeld.add(prop);rig.rightWrist.add(entry.venueHeld);}entry.venueHeld.visible=true;}arenaGap=this.poseGuestHockey(rig,arena.goal,undefined,arena.game==='venueBowling'?(arena.group?.58:.70):arena.table?.55:arena.game==='venueJenga'?.36:.32,arena.game==='venueBowling'?(arena.group?.24:.32):0,undefined,arena.table);}entry.mounted.userData.guestArena=arena?.game;entry.mounted.userData.guestArenaGap=arenaGap;entry.mounted.userData.guestArenaReach=active&&!!arena&&arena.reach;
        const vr=!pose.moving&&!(active&&(billiards?.reach||arena?.reach))?reactionFor?.(visit.contact):undefined;
        entry.mounted.userData.venueReaction132=vr?.kind??null;
        if(vr){
          rig.head.rotation.x+=vr.nod;rig.head.rotation.z+=vr.tilt;
          rig.rightArm.rotation.x-=.34*vr.right;rig.leftArm.rotation.x-=.34*vr.left;
          rig.rightElbow.rotation.x-=.28*vr.right;rig.leftElbow.rotation.x-=.28*vr.left;
          paintNeighborExpression(rig.face,0,THREE.MathUtils.clamp(.18+vr.smile,0,.78));
        }
        const carriedMeal=domestic?.contact===visit.contact&&domestic.carrying==='meal'&&pose.moving;const servedDish=homeDish??(carriedMeal?domestic?.carryDish:undefined)??cafeItem??(guestEating(visit,gameMinute)?visit.meal!.item as ServedDish:undefined)??('meal' in pose?pose.meal as ServedDish|undefined:undefined);entry.mounted.userData.guestDish=eating&&servedDish?servedDish:null;if((eating||carriedMeal)&&servedDish){let dish=rig.guestPlate.getObjectByName('cafeGuestDish') as THREE.Group|undefined;if(!dish){dish=new THREE.Group();dish.name='cafeGuestDish';dish.position.y=.035;rig.guestPlate.add(dish);}for(const child of rig.guestPlate.children)child.visible=child===dish||child===rig.guestPlate.children[0];if(dish.userData.item!==servedDish){selectIndoorDish(dish,servedDish);dish.userData.item=servedDish;}dish.scale.setScalar(homeDish||carriedMeal ? .82 : .52);}else for(const child of rig.guestPlate.children)child.visible=child.name!=='cafeGuestDish';
        // At the household dining table the serving is on the tabletop,
        // never balanced on a wrist below the furniture. Other venues retain
        // their existing held plate animation and props.
        const tableDish=guestStation(visit)==='table'&&eating&&guestEating(visit,gameMinute)?servedDish:undefined;
        if(entry.diningPlate144)entry.diningPlate144.visible=false;
        if(tableDish){
          let serving=entry.diningPlate144;
          if(!serving){serving=new THREE.Group();serving.name='Guest dining serving 144';const ceramic=ceramicPlate();ceramic.scale.setScalar(.76);serving.add(ceramic);const contents=new THREE.Group();contents.name='Guest dining contents';contents.scale.setScalar(.76);serving.add(contents);entry.mounted.add(serving);entry.diningPlate144=serving;}
          serving.position.set(0,DINING_TOP+.014,.49);serving.rotation.set(0,0,0);serving.visible=true;
          const contents=serving.getObjectByName('Guest dining contents') as THREE.Group;
          if(contents.userData.item!==tableDish){selectIndoorDish(contents,tableDish);contents.userData.item=tableDish;}
          rig.guestPlate.visible=false;
          const bite=THREE.MathUtils.smoothstep(.5+.5*Math.sin(gameMinute/GAME_MINUTES_PER_REAL_SECOND*.85+i),.25,.85);
          const goal=serving.localToWorld(new THREE.Vector3(.11,.14,-.045));
          const mouth=rig.head.localToWorld(new THREE.Vector3(.04,-.11,.16));goal.lerp(mouth,bite);
          this.poseGuestHockey(rig,goal,undefined,.10);
        }
        if('basket' in pose&&pose.basket===true)rig.basket.visible=true;
        const pastry='pastry' in pose?pose.pastry:undefined;
        let pastryProp=rig.guestPlate.getObjectByName('townCoffeehousePastry');
        if(eating&&pastry){
          if(!pastryProp){pastryProp=new THREE.Group();pastryProp.name='townCoffeehousePastry';
            coffeehousePastry(pastryProp as THREE.Group,0,.026,0,Object.keys(COFFEEHOUSE_DESSERTS).indexOf(String(pastry)));
            pastryProp.scale.setScalar(.68);rig.guestPlate.add(pastryProp);}
          for(const part of rig.guestPlate.children)part.visible=part===pastryProp||part===rig.guestPlate.children[0];
        }else if(pastryProp)pastryProp.visible=false;
        const watching=pose.seated>.99&&!!visit.media&&guestStation(visit)==='sofa';if(watching){rig.head.rotation.y=0;rig.head.rotation.x=-.06;rig.torso.rotation.x=-.035;paintNeighborExpression(rig.face,0,.24+.14*Math.sin(gameMinute*.13+i));}entry.mounted.userData.guestWatching=watching;
        const playing=watching&&visit.media?.guest===visit.contact&&!!visit.media.game&&!drinking&&!eating;
        if(entry.pads)for(const p of Object.values(entry.pads))p.visible=false;
        let padGap:number|undefined;if(playing&&visit.media?.game||active&&arena?.game==='venueUfc'){const sku=arena?.game==='venueUfc'?'console-ps5':CONSOLE_GAMES[visit.media!.game!].console;entry.pads??={};let pad=entry.pads[sku];if(!pad){pad=buildGamepad(sku);entry.pads[sku]=pad;rig.root.add(pad);}pad.visible=true;padGap=this.holdGuestPad(rig,pad,gameMinute/GAME_MINUTES_PER_REAL_SECOND);}
        entry.mounted.userData.guestPlaying=playing||active&&arena?.game==='venueUfc';entry.mounted.userData.guestPadGap=padGap;
        const sleeping=pose.sleeping??0;
        if(sleeping>0){rig.root.rotation.z=Math.PI/2*sleeping;rig.root.position.y=1.04*sleeping;rig.root.position.z=0;for(const arm of [rig.leftArm,rig.rightArm])arm.rotation.set(-.08,0,0);for(const elbow of [rig.leftElbow,rig.rightElbow])elbow.rotation.set(-.18,0,0);rig.head.rotation.set(0,0,0);paintNeighborExpression(rig.face,sleeping,.02);}
        entry.mounted.userData.guestSleeping=sleeping;
        const k=visit.kitchen,prepTarget=domestic?.contact===visit.contact?domestic.prepTarget:undefined,preparing=!pose.moving&&pose.seated<.01&&(!!prepTarget||!!k?.task&&gameMinute>=k.arriveAt&&gameMinute<k.returnAt);
        if(entry.prep){entry.prep.root.visible=false;entry.prep.spoon.visible=false;}
        let prepGap:number|undefined;if(preparing){if(!entry.prep)entry.prep=this.makeGuestPrep(entry.mounted);entry.prep.root.visible=true;entry.prep.spoon.visible=true;prepGap=this.poseGuestPrep(rig,entry.prep,gameMinute/GAME_MINUTES_PER_REAL_SECOND,prepTarget,domestic?.contact===visit.contact?domestic.prepMode:undefined,domestic?.contact===visit.contact?domestic.beverage:undefined);}
        entry.mounted.userData.guestPreparing=preparing;entry.mounted.userData.guestPrepGap=prepGap;entry.mounted.userData.guestPrepMode=preparing?(domestic?.prepMode??'mix'):undefined;
        const smoking=!!visit.hookah&&pose.seated>.99&&guestStation(visit)==='yardTable'&&!eating&&!drinking;let hookahGap:number|undefined;if(entry.hookah){entry.hookah.handle.visible=entry.hookah.hose.visible=entry.hookah.smoke.visible=false;}if(smoking&&visit.hookah){if(!entry.hookah)entry.hookah=this.makeGuestHookah(entry.mounted);hookahGap=this.poseGuestHookah(rig,entry.hookah,(gameMinute-visit.hookah.startedAt)/GAME_MINUTES_PER_REAL_SECOND,visit.slot);}
        entry.mounted.userData.guestHookah=smoking;entry.mounted.userData.guestHookahGap=hookahGap;
        const dice=visit.dice,round=dice?.rounds.at(-1),rolling=guestDiceRolling(visit,gameMinute);
        const diceVisible=(guestStation(visit)==='pergola'||guestStation(visit)==='yardTable')&&pose.seated>.99&&!!round&&(guestDiceActive(visit,gameMinute)||dice?.status==='done'&&gameMinute<(dice.finishedAt??0)+3);
        if(diceVisible&&round){
          if(!entry.dice){entry.dice=createGuestDiceArt();entry.mounted.add(entry.dice.root);}
          poseGuestDiceArt(entry.dice,round,gameMinute,visit.slot,guestStation(visit)==='yardTable'?'yardTable':'pergola');
          const reaction=rolling?.5+.5*Math.sin((gameMinute-round.startAt)*4):0;
          rig.rightArm.rotation.x=-.42-.30*reaction;rig.rightElbow.rotation.x=-.68+.20*reaction;
          rig.rightArm.rotation.z=-.12;rig.head.rotation.x=.16+.04*reaction;
          if(!rolling){const won=round.guest>round.player;paintNeighborExpression(rig.face,0,won?.65:.25);rig.head.rotation.z=won?.03:-.06;}
        }else if(entry.dice)entry.dice.root.visible=false;
        entry.mounted.userData.guestDiceRolling=rolling;
        const bathing=!!contacts?.bath&&guestDogBathWashing(visit,gameMinute);
        const feeding=visit.dogFeed?.status==='pending'&&gameMinute>=visit.dogFeed.arriveAt&&gameMinute<visit.dogFeed.arriveAt+3;
        const catPet=visit.catPet,catting=contacts?.catContact===visit.contact&&catPet?.status==="pending"&&gameMinute>=catPet.petAt&&gameMinute<catPet.petAt+5;
        const careKind=treating?'treat':care;
        let handGap:number|undefined;
        const activeTask=treating?visit.dogTreat:care?visit.dogCare?.[care]:feeding?{startAt:visit.dogFeed!.arriveAt,until:visit.dogFeed!.arriveAt+3}:bathing?{startAt:visit.dogBath!.washAt,until:visit.dogBath!.returnAt-2}:undefined;
        const weight=activeTask?THREE.MathUtils.smoothstep(Math.min(gameMinute-activeTask.startAt,activeTask.until-gameMinute),0,.45):0;
        const live=careKind==='treat'?contacts?.muzzle:contacts?.coat;
        if(careKind&&live&&visit.dogMeet&&pose.seated<.01&&!pose.moving)handGap=this.crouchForDog(rig,live,careKind,gameMinute/GAME_MINUTES_PER_REAL_SECOND,weight);
        if(catting&&contacts?.catCoat&&pose.seated<.01&&!pose.moving)handGap=this.crouchForDog(rig,contacts.catCoat,"pet",gameMinute/GAME_MINUTES_PER_REAL_SECOND,THREE.MathUtils.smoothstep(Math.min(gameMinute-catPet!.petAt,catPet!.petAt+5-gameMinute),0,.45));
        if(feeding&&contacts?.bowl&&pose.seated<.01&&!pose.moving)handGap=this.crouchForDog(rig,contacts.bowl,'feed',gameMinute/GAME_MINUTES_PER_REAL_SECOND,weight);
        if(bathing&&contacts?.bath&&pose.seated<.01&&!pose.moving)handGap=this.crouchForDog(rig,contacts.bath,'bath',gameMinute/GAME_MINUTES_PER_REAL_SECOND,weight,contacts.bathLeft);
        entry.mounted.userData.guestBathing=bathing;
        rig.guestBrush.visible=care==='brush'&&handGap!==undefined;rig.guestFeedScoop.visible=!!feeding&&handGap!==undefined;entry.mounted.userData.guestFeeding=!!feeding;
        entry.mounted.userData.guestCare=care;entry.mounted.userData.guestHandGap=handGap;entry.mounted.userData.careWeight=weight;
        rig.cup.quaternion.identity();rig.guestPlate.quaternion.identity();
        if(domestic?.contact===visit.contact&&domestic.carrying&&pose.moving){const meal=domestic.carrying==='meal',arm=meal?rig.leftArm:rig.rightArm,elbow=meal?rig.leftElbow:rig.rightElbow,prop=meal?rig.guestPlate:rig.cup;arm.rotation.set(-.42,0,meal?.12:-.12);elbow.rotation.set(-1.05,0,0);if(meal){rig.rightArm.rotation.set(-.28,0,-.12);rig.rightElbow.rotation.set(-.85,0,0);}rig.cup.visible=!meal;rig.guestPlate.visible=meal;prop.parent?.updateWorldMatrix(true,false);if(prop.parent){const upright=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),pose.yaw);prop.quaternion.copy(prop.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(upright));}}
        const drinkId=drinking&&guestDrinking(visit,gameMinute)?visit.drink?.item:undefined;
        const liquid=drinkId?HOME_DRINK_COLORS[drinkId as RecipeId]:undefined;
        const cold=!!drinkId&&['bananaShake','berrySmoothie','orangeJuice','mintLemonade'].includes(drinkId);
        if(drinking&&(cold||visit.drink?.alcohol||'pubDrink' in pose&&pose.pubDrink)){rig.cup.visible=false;rig.guestGlass.visible=true;}
        const surface=rig.guestGlass.getObjectByName('Guest drink liquid') as THREE.Mesh|undefined;
        if(surface){const color=cold&&liquid!==undefined?liquid:0xad7550;if(surface.userData.liquid144!==color){surface.material=finish(color,'ceramic');surface.userData.liquid144=color;}}
        const tea=rig.cup.getObjectByName('Guest cup liquid') as THREE.Mesh|undefined;
        if(tea){const color=liquid??0x65402b;if(tea.userData.liquid144!==color){tea.material=finish(color,'ceramic');tea.userData.liquid144=color;}}
        // Keep drinks above the household tabletop, just like the residents' glasses.
        if(entry.diningDrink144)entry.diningDrink144.group.visible=false;
        if(drinkId&&guestStation(visit)==='table'&&pose.seated>.99){
          const kind=cold||visit.drink?.alcohol?'highball':'ceramicMug';
          let serving=entry.diningDrink144;
          if(!serving||serving.group.userData.item!==drinkId){
            if(serving)disposeDrinkware(serving);
            serving=buildDrinkware(kind,liquid??(visit.drink?.alcohol?0xad7550:0x65402b));
            serving.group.userData.item=drinkId;entry.mounted.add(serving.group);entry.diningDrink144=serving;
          }
          const phase=(gameMinute/GAME_MINUTES_PER_REAL_SECOND+i*2.1)%7.5;
          const sip=THREE.MathUtils.smoothstep(phase,1.3,2.7)*(1-THREE.MathUtils.smoothstep(phase,3.8,5.25));
          const g=serving.group;g.rotation.set(-.42*sip,0,0);
          const mouth=entry.mounted.worldToLocal(rig.head.localToWorld(new THREE.Vector3(.025,-.11,.16)));
          mouth.sub(serving.rim.clone().applyEuler(g.rotation));
          g.position.set(.22,DINING_TOP+.018,.49).lerp(mouth,sip);g.position.y=Math.max(DINING_TOP+.018,g.position.y);
          g.visible=true;g.updateWorldMatrix(true,false);
          this.poseGuestHockey(rig,g.localToWorld(serving.grip.clone()),undefined,.10,0,undefined,true);
          rig.cup.visible=rig.guestGlass.visible=false;
        }
        entry.mounted.userData.guestDrinkItem=drinkId??null;
        entry.mounted.userData.guestSeated=pose.seated;
        entry.mounted.userData.guestDrinking=drinking;entry.mounted.userData.guestEating=eating;entry.mounted.userData.guestCallingDog=calling;entry.mounted.userData.guestDogTreat=treating;
        traffic.push({position:{x:pose.x,z:pose.z},clearance:.65,person:true,moving:pose.moving});
      }
    }
    return traffic;
  }

  beautyWithResident(actor:Actor,b:HomeBeautyRun,at:number){const entry=this.guestEntries.get(b.plan.contact);if(!entry?.model||!entry.mounted.visible||b.cancelled||at<b.arriveAt+1||at>=b.returnAt-1||actor.isWalking()||Math.hypot(actor.root.position.x-BEAUTY_HOST_APPROACH.x,actor.root.position.z-BEAUTY_HOST_APPROACH.z)>.15)return null;const rig=entry.model,t=(at-b.arriveAt-1)/GAME_MINUTES_PER_REAL_SECOND;rig.head.rotation.set(.025*Math.sin(t*.8),0,.015*Math.sin(t));rig.root.updateWorldMatrix(true,true);const head=rig.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.12,0));const a=beautyStylist(b.plan.care);if(actor.audioMotion().activity!=='salonWork'){actor.playSalon(b.plan.care==='style'?'salonFinish':'salonRepair',t,{anchor:new THREE.Vector3(a.x,0,a.z),yaw:a.yaw,head,kind:b.plan.care});}actor.syncHomeBeauty(head,t);return {contact:b.plan.contact,care:b.plan.care,seated:entry.mounted.userData.guestSeated,head:head.toArray(),...actor.salonQA()};}
  greetWithResident(actor:Actor,g:GuestGreetingRun,at:number){const entry=this.guestEntries.get(g.plan.contact);if(!entry?.model||!entry.mounted.visible||g.cancelled||at<g.arriveAt||at>=g.returnAt||actor.isWalking()||Math.hypot(actor.root.position.x-g.plan.host.x,actor.root.position.z-g.plan.host.z)>.12)return null;return poseGuestGreeting(actor,entry.model,g.plan,(at-g.arriveAt)/GAME_MINUTES_PER_REAL_SECOND);}
  /** QA portrait camera, only used in the explicit cameraQA scene. */
  guestPortraitQA(id:CloseContactId,angle:number){
    const e=this.guestEntries.get(id);if(!e?.model||!e.mounted.visible)return undefined;
    const head=e.model.head;head.updateWorldMatrix(true,false);
    const target=head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.13,0));
    const direction=new THREE.Vector3(Math.sin(angle),0,Math.cos(angle)).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()));
    const eye=target.clone().addScaledVector(direction,.94);eye.y+=.035;
    return {target,eye};
  }
  guestTelemetry(visits:readonly GuestVisit[]){
    return visits.map(v=>{const e=this.guestEntries.get(v.contact);return {contact:v.contact,venueReaction:e?.mounted.userData.venueReaction132??null,racket:e?.mounted.userData.guestRacket===true,racketGap:e?.mounted.userData.guestRacketGap,racketHit:e?.mounted.userData.guestRacketHit,hockey:e?.mounted.userData.guestHockey===true,hockeyGap:e?.mounted.userData.guestHockeyGap,cue:e?.mounted.userData.guestCue===true,cueGap:e?.mounted.userData.guestCueGap,cueGrip:e?.cue?.visible?e.cue.userData.gripQA:undefined,arena:e?.mounted.userData.guestArena,arenaGap:e?.mounted.userData.guestArenaGap,arenaReach:e?.mounted.userData.guestArenaReach===true,swing:e?.mounted.userData.guestSwing===true,swingAngle:e?.mounted.rotation.x??0,asset:v.contact==='alinaMom'?'approved-mom':'individual',hookah:e?.mounted.userData.guestHookah===true,hookahGap:e?.mounted.userData.guestHookahGap,preparing:e?.mounted.userData.guestPreparing===true,prepMode:e?.mounted.userData.guestPrepMode,prepGap:e?.mounted.userData.guestPrepGap,watching:e?.mounted.userData.guestWatching===true,playing:e?.mounted.userData.guestPlaying===true,padGap:e?.mounted.userData.guestPadGap,sleeping:e?.mounted.userData.guestSleeping??0,diceVisible:e?.dice?.root.visible===true,diceRolling:e?.mounted.userData.guestDiceRolling===true,callingDog:e?.mounted.userData.guestCallingDog===true,treatingDog:e?.mounted.userData.guestDogTreat===true,dogCare:e?.mounted.userData.guestCare,handGap:e?.mounted.userData.guestHandGap,careWeight:e?.mounted.userData.careWeight,lean:e?.model?.torso.rotation.x,pelvisDrop:e?.model?-e.model.root.position.y:undefined,elbowFlex:e?.model?[Math.abs(e.model.leftElbow.rotation.x),Math.abs(e.model.rightElbow.rotation.x)]:undefined,footHeights:e?.model?[e.model.leftFoot.getWorldPosition(new THREE.Vector3()).y,e.model.rightFoot.getWorldPosition(new THREE.Vector3()).y]:undefined,brushVisible:e?.model?.guestBrush.visible===true,bathingDog:e?.mounted.userData.guestBathing===true,feedingDog:e?.mounted.userData.guestFeeding===true,scoopVisible:e?.model?.guestFeedScoop.visible===true,phase:v.phase,loaded:!!e?.model,visible:!!e?.model&&e.mounted.visible&&this.group.visible&&!!this.group.parent,position:e?.mounted.position.toArray()??[0,0,0],seated:e?.mounted.userData.guestSeated??0,drinking:e?.mounted.userData.guestDrinking===true,cupVisible:e?.model?.cup.visible===true||e?.diningDrink144?.group.visible===true&&e.diningDrink144.kind==='ceramicMug',glassVisible:e?.model?.guestGlass.visible===true||e?.diningDrink144?.group.visible===true&&e.diningDrink144.kind==='highball',tableDrinkY:e?.diningDrink144?.group.visible?e.diningDrink144.group.getWorldPosition(new THREE.Vector3()).y:null,eating:e?.mounted.userData.guestEating===true,dish:e?.diningPlate144?.visible?e.diningPlate144.getObjectByName('Guest dining contents')?.userData.item??null:e?.model?.guestPlate.visible&&e.model.guestPlate.getObjectByName('cafeGuestDish')?.visible?e.model.guestPlate.getObjectByName('cafeGuestDish')?.userData.item??null:null,tablePlateY:e?.diningPlate144?.visible?e.diningPlate144.getWorldPosition(new THREE.Vector3()).y:null,drinkItem:e?.mounted.userData.guestDrinkItem??null,plateVisible:e?.model?.guestPlate.visible===true||e?.diningPlate144?.visible===true,hip:e?.model?e.model.leftLeg.getWorldPosition(new THREE.Vector3()).toArray():null};});
  }

  /** Tap targets use the live animated rig, not its scheduled destination. */
  contactPickPoints(){const points:{contact:CloseContactId;center:THREE.Vector3;radius:number}[]=[];if(!this.group.visible||!this.group.parent)return points;
   for(const [contact,e] of this.guestEntries){const rig=e.model;if(!e.mounted.visible||!rig?.root.visible)continue;
    const head=rig.head.getWorldPosition(new THREE.Vector3()),hip=rig.leftLeg.getWorldPosition(new THREE.Vector3());
    // Head + chest + lower torso. Smaller than a full-body sphere so nearby furniture remains tappable.
    points.push({contact,center:head.clone().add(new THREE.Vector3(0,.12,0)),radius:.20},{contact,center:head.clone().lerp(hip,.45),radius:.27},{contact,center:head.clone().lerp(hip,.82),radius:.25});
   }return points;
  }
  courierMeshes():THREE.Object3D[]{
    if(!this.group.visible)return [];
    const entry=this.entries[COURIER_INDEX];const meshes:THREE.Object3D[]=[];
    if(entry.mounted.visible)entry.model?.root.traverse(part=>{
      if(part instanceof THREE.Mesh){part.userData.station='courier-handoff';meshes.push(part);}
    });
    return meshes;
  }

  private dispose(entry:Entry):void {
    const model=entry.model;
    entry.diningPlate144?.removeFromParent();entry.diningPlate144=undefined;
    if(entry.diningDrink144){disposeDrinkware(entry.diningDrink144);entry.diningDrink144=undefined;}
    // Only dispose per-guest allocations; ArtKit geometry and cached finishes are shared.
    if(entry.racket){entry.racket.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});entry.racket.removeFromParent();entry.racket=undefined;}
    if(entry.hookah){const {handle,hose,smoke}=entry.hookah;handle.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});hose.geometry.dispose();hose.material.dispose();smoke.traverse(o=>{if(o instanceof THREE.Sprite)o.material.dispose();});handle.removeFromParent();hose.removeFromParent();smoke.removeFromParent();entry.hookah=undefined;}
    if(entry.dice){entry.dice.root.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});entry.dice.root.removeFromParent();entry.dice=undefined;}
    if(entry.prep){entry.prep.root.removeFromParent();entry.prep.spoon.removeFromParent();entry.prep=undefined;}
    entry.cue?.removeFromParent();entry.cue=undefined;entry.venueHeld?.removeFromParent();entry.venueHeld=undefined;
    if(!model)return;
    const skins=model.root.getObjectsByProperty('isSkinnedMesh',true) as THREE.SkinnedMesh[];
    skins[0]?.skeleton.dispose();
    for(const mesh of skins)mesh.geometry.dispose();
    for(const material of model.materials)material.dispose();
    model.root.removeFromParent();entry.model=null;entry.pads=undefined;
  }

  /** The approved resident skeleton has a floor-origin Chest bone. Rotate it
   * around the pelvis instead, and solve the actual palm/tool tip, not wrist. */
  private crouchForDog(rig:NeighborRig,point:THREE.Vector3,kind:'treat'|'pet'|'brush'|'feed'|'bath',t:number,weight=1,leftContact?:THREE.Vector3){
    const target=point.clone(),root=rig.root,hip=rig.leftLeg.position.y;
    const thigh=rig.leftKnee.position.length(),shin=rig.leftFoot.position.length();
    const parent=root.parent!,yaw=parent.rotation.y;
    const ahead=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const forward=target.clone().sub(parent.getWorldPosition(new THREE.Vector3()));forward.y=0;
    if(forward.lengthSq()<.001)forward.copy(ahead);else forward.normalize();
    // Hand -Y is the finger direction, +Z is the palm/tool-facing side.
    const handFrame=(direction:THREE.Vector3,pitch:number)=>{const handDir=direction.clone();handDir.y=pitch;handDir.normalize();
      const by=handDir.clone().negate(),bz=new THREE.Vector3(0,-1,0);bz.addScaledVector(by,-bz.dot(by)).normalize();
      const bx=by.clone().cross(bz).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(bx,by,bz));};
    const handWorld=handFrame(forward,kind==='feed'?-.48:kind==='bath'?-.60:kind==='treat'?-.12:-.24);
    const left=rig.leftElbow.children.find(c=>c.name==='WristL');
    const leftDirection=leftContact?.clone().sub(parent.getWorldPosition(new THREE.Vector3()));if(leftDirection)leftDirection.y=0;
    const leftWorld=handFrame(leftDirection&&leftDirection.lengthSq()>.001?leftDirection.normalize():forward,-.60);
    const brushTip=new THREE.Vector3(.012,-.168,.0645);
    const palmTip=new THREE.Vector3(0,-.071,.024);
    const scoop=rig.guestFeedScoop;
    const scoopWorld=new THREE.Quaternion().setFromEuler(new THREE.Euler(.62+.16*Math.sin(t*2.4),yaw,0,'YXZ'));
    const scoopLocalTip=new THREE.Vector3(0,.002,.058);
    const scoopGrip=new THREE.Vector3(0,-.044,.07);
    let offset=palmTip.clone().applyQuaternion(handWorld);
    if(kind==='brush')offset=brushTip.clone().applyQuaternion(handWorld);
    if(kind==='feed')offset=new THREE.Vector3(0,-.065,0).applyQuaternion(handWorld).add(scoopLocalTip.clone().sub(scoopGrip).applyQuaternion(scoopWorld));
    if(kind==='treat')target.y+=.015;
    else if(kind==='pet'||kind==='bath')target.y+=.015;
    const wristTarget=target.clone().sub(offset);
    // Retarget the exact player stance to the mother's existing compatible rig.
    // The leg lengths and waist pivot come from her own skeleton, not Alina's mesh.
    const pose=petCarePose(kind==='bath'?'bathe':kind,t);
    const waist=hip-.061;
    const pivot=new THREE.Vector3(0,waist,0);
    const legLength=thigh+shin;
    // Same player animation, with less compression for the mother's proportions.
    const base=(kind==='pet'?pose.crouch-.12:pose.crouch)*legLength/.767;
    const idealLean=kind==='pet'?Math.min(.70,pose.lean):pose.lean;
    const leftGoal=kind==='bath'&&left&&leftContact?leftContact.clone().add(new THREE.Vector3(0,.015,0)):undefined;
    const leftWristTarget=leftGoal?.clone().sub(palmTip.clone().applyQuaternion(leftWorld));
    const leftLocal=leftWristTarget?parent.worldToLocal(leftWristTarget.clone()):undefined;
    const leftLength=rig.leftElbow.position.length()+(left?.position.length()??0);
    const length=rig.rightElbow.position.length()+rig.rightWrist.position.length();
    const targetLocal=parent.worldToLocal(wristTarget.clone());
    // Correct only the unavoidable reach difference caused by the guest's
    // individual proportions and the location of the actual dog/bowl.
    let best={drop:base,lean:idealLean,score:Infinity};
    for(const drop of [base,base+.04,base-.04,base+.08,base-.08,base+.12,base-.12,base+.18,base-.18]){
      if(drop<0||drop>legLength-.10)continue;
      for(const lean of [idealLean,idealLean+.10,idealLean+.20,idealLean+.30,idealLean-.10,idealLean-.20,idealLean+.40,idealLean+.55]){
        if(lean<0||lean>.90)continue;
        const shoulderAt=(p:THREE.Vector3)=>p.clone().sub(pivot).applyAxisAngle(new THREE.Vector3(1,0,0),lean).add(pivot).add(new THREE.Vector3(0,-drop,-drop*.08));
        const gap=shoulderAt(rig.rightArm.position).distanceTo(targetLocal);
        let score=Math.max(0,gap-length+.003)*120+Math.max(0,(kind==='bath'?length*.85:.12)-gap)*(kind==='bath'?24:8)+Math.abs(drop-base)*9+Math.abs(lean-idealLean)*3;
        if(leftLocal){const leftGap=shoulderAt(rig.leftArm.position).distanceTo(leftLocal);score+=Math.max(0,leftGap-leftLength+.003)*120+Math.max(0,leftLength*.85-leftGap)*24;}
        if(score<best.score)best={drop,lean,score};
      }
    }
    const drop=best.drop*weight;
    root.position.y=-drop;root.position.z=-drop*.08;
    for(const [i,leg,knee,ankle] of [[0,rig.leftLeg,rig.leftKnee,rig.leftFoot],[1,rig.rightLeg,rig.rightKnee,rig.rightFoot]] as const){
      const foot=walkFootTarget(0,i,legLength,1.31,0,0,drop);
      const angles=twoBoneAngles(thigh,shin,foot.y,foot.z,1);
      leg.rotation.set(angles.upper,0,0);knee.rotation.set(angles.lower,0,0);
      ankle.rotation.set(-angles.upper-angles.lower,0,0);
    }
    rig.torso.rotation.set(best.lean*weight,0,0);
    rig.torso.position.copy(pivot).sub(pivot.clone().applyQuaternion(rig.torso.quaternion));
    rig.head.rotation.set((pose.gaze-best.lean*.55)*weight,0,0);
    const idleRight=[rig.rightArm.quaternion.clone(),rig.rightElbow.quaternion.clone(),rig.rightWrist.quaternion.clone()];
    const idleLeft=[rig.leftArm.quaternion.clone(),rig.leftElbow.quaternion.clone(),left?.quaternion.clone()];
    root.updateWorldMatrix(true,true);
    const solve=(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Object3D,goal:THREE.Vector3,world:THREE.Quaternion,side:number)=>{
      const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
      const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
      const dir=local.normalize(),pole=new THREE.Vector3(side*.65,-1,-.28);
      pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(side,0,0).addScaledVector(dir,-side*dir.x);pole.normalize();
      const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
      const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
      const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
      const x=y.clone().cross(z).normalize();
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      elbow.rotation.set(-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),0,0);
      arm.updateWorldMatrix(true,true);
      wrist.quaternion.copy(elbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
      wrist.updateWorldMatrix(false,true);
    };
    solve(rig.rightArm,rig.rightElbow,rig.rightWrist,wristTarget,handWorld,1);
    let actual=rig.rightWrist.localToWorld((kind==='brush'?brushTip:palmTip).clone());
    if(kind==='feed'){
      scoop.quaternion.copy(rig.rightWrist.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(scoopWorld));
      scoop.position.copy(new THREE.Vector3(0,-.065,0)).sub(scoopGrip.clone().applyQuaternion(scoop.quaternion));
      actual=scoop.localToWorld(scoopLocalTip.clone());
    }
    let error=actual.distanceTo(target);
    if(kind==='bath'&&left&&leftGoal&&leftWristTarget){
      solve(rig.leftArm,rig.leftElbow,left,leftWristTarget,leftWorld,-1);error=Math.max(error,left.localToWorld(palmTip.clone()).distanceTo(leftGoal));
    }else if(left){
      // Rest the free hand on the near thigh instead of leaving it hanging in the air.
      const knee=rig.leftKnee.getWorldPosition(new THREE.Vector3());
      const support=knee.add(new THREE.Vector3(0,.065,0)).addScaledVector(ahead,-.055);
      const supportWorld=handFrame(ahead,-.38);
      solve(rig.leftArm,rig.leftElbow,left,support.sub(palmTip.clone().applyQuaternion(supportWorld)),supportWorld,-1);
    }
    // Blend the whole arm chain during descent and recovery, not just the legs.
    if(weight<1){[rig.rightArm,rig.rightElbow,rig.rightWrist].forEach((b,i)=>b.quaternion.copy(idleRight[i].slerp(b.quaternion,weight)));
      [rig.leftArm,rig.leftElbow,left].forEach((b,i)=>{const q=idleLeft[i];if(b&&q)b.quaternion.copy(q.slerp(b.quaternion,weight));});}
    return error;
  }

  private makeGuestCue(){const g=new THREE.Group(),rod=new THREE.Mesh(drum,finish(0xb78b50,'wood'));rod.scale.set(.012,1.02,.012);rod.rotation.x=Math.PI/2;rod.position.z=.29;g.add(rod);const tip=new THREE.Mesh(drum,finish(0x385d82,'fabric'));tip.scale.set(.012,.035,.012);tip.rotation.x=Math.PI/2;tip.position.z=.805;g.add(tip);return g;}
  private poseGuestHockey(rig:NeighborRig,goal:THREE.Vector3,cueCenter?:THREE.Vector3,lean=.54,drop=0,groupCue?:{prop:THREE.Object3D;stroke:number;bridgeBack?:number},tableContact=false){
    const waist=new THREE.Vector3(0,rig.leftLeg.position.y-.061,0);if(drop){const thigh=rig.leftKnee.position.length(),shin=rig.leftFoot.position.length(),legLength=thigh+shin;rig.root.position.y=-drop;rig.root.position.z=-drop*.08;for(const [i,leg,knee,ankle] of [[0,rig.leftLeg,rig.leftKnee,rig.leftFoot],[1,rig.rightLeg,rig.rightKnee,rig.rightFoot]] as const){const foot=walkFootTarget(0,i,legLength,1.31,0,0,drop),angles=twoBoneAngles(thigh,shin,foot.y,foot.z,1);leg.rotation.set(angles.upper,0,0);knee.rotation.set(angles.lower,0,0);ankle.rotation.set(-angles.upper-angles.lower,0,0);}}rig.torso.rotation.set(lean,0,0);rig.torso.position.copy(waist).sub(waist.clone().applyQuaternion(rig.torso.quaternion));rig.head.rotation.set(.18,0,0);rig.root.updateWorldMatrix(true,true);
    const forward=new THREE.Vector3(0,-.22,1).normalize().applyQuaternion(rig.root.getWorldQuaternion(new THREE.Quaternion()));
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),forward);
    const solve=(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Object3D,goal:THREE.Vector3,world:THREE.Quaternion,side:number)=>{
      const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
      const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
      const dir=local.normalize(),pole=new THREE.Vector3(side*.65,-1,-.28);
      pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(side,0,0).addScaledVector(dir,-side*dir.x);pole.normalize();
      const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
      const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
      const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
      const x=y.clone().cross(z).normalize();
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      elbow.rotation.set(-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),0,0);
      arm.updateWorldMatrix(true,true);
      wrist.quaternion.copy(elbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
      wrist.updateWorldMatrix(false,true);
    };
    if(tableContact){const q=cueHandRotation(forward,new THREE.Vector3(0,-1,0));solve(rig.rightArm,rig.rightElbow,rig.rightWrist,goal.clone().sub(POOL_PALM.clone().applyQuaternion(q)),q,1);return rig.rightWrist.localToWorld(POOL_PALM.clone()).distanceTo(goal);}
    if(cueCenter&&groupCue){const forward=cueCenter.clone().sub(goal);forward.y=0;forward.normalize();const rearQ=cueHandRotation(new THREE.Vector3(0,-1,0),new THREE.Vector3(-forward.z,0,forward.x));solve(rig.rightArm,rig.rightElbow,rig.rightWrist,goal.clone().sub(POOL_PALM.clone().applyQuaternion(rearQ)),rearQ,1);const palm=rig.rightWrist.localToWorld(POOL_PALM.clone()),grip=cueBridgePose(palm,cueCenter,groupCue.stroke,groupCue.bridgeBack),left=rig.leftElbow.children.find(c=>c.name==='WristL');if(left){const lq=cueHandRotation(grip.fingerAxis,new THREE.Vector3(0,-1,0));solve(rig.leftArm,rig.leftElbow,left,grip.bridgePalm.clone().sub(POOL_PALM.clone().applyQuaternion(lq)),lq,-1);}alignHeldCue(groupCue.prop,rig.rightWrist,palm,grip.axis,grip.tip);if(left)groupCue.prop.userData.gripQA=heldCueMetrics(groupCue.prop,rig.rightWrist,left,cueCenter);return rig.rightWrist.getWorldPosition(new THREE.Vector3()).distanceTo(goal);}
    if(cueCenter){const dir=cueCenter.clone().sub(goal).normalize();q.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);const left=rig.leftElbow.children.find(c=>c.name==='WristL');if(left)solve(rig.leftArm,rig.leftElbow,left,goal.clone().addScaledVector(dir,.23).add(new THREE.Vector3(-.12,.01,0)),q,-1);}solve(rig.rightArm,rig.rightElbow,rig.rightWrist,goal,q,1);
    if(cueCenter){const dir=cueCenter.clone().sub(rig.rightWrist.getWorldPosition(new THREE.Vector3())).normalize();rig.rightWrist.quaternion.copy(rig.rightElbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q.setFromUnitVectors(new THREE.Vector3(0,0,1),dir)));rig.rightWrist.updateWorldMatrix(false,true);}
    return rig.rightWrist.getWorldPosition(new THREE.Vector3()).distanceTo(goal);
  }
  private makeGuestRacket(){
    const root=new THREE.Group(),frameMat=finish(0x31495e,'metal'),gripMat=finish(0x25282b,'fabric'),stringMat=finish(0xe8e7db,'fabric');
    const rod=(r:number,l:number,z:number,mat:THREE.Material)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,10),mat);m.rotation.x=Math.PI/2;m.position.z=z;root.add(m);};
    rod(.017,.155,0,gripMat);rod(.019,.012,-.079,frameMat);rod(.0065,.255,.205,frameMat);
    const frame=new THREE.Mesh(new THREE.TorusGeometry(.103,.009,8,32),frameMat);frame.rotation.x=Math.PI/2;frame.scale.y=1.30;frame.position.z=.455;root.add(frame);
    for(let i=-5;i<=5;i++){const f=i/6;const a=new THREE.Mesh(new THREE.BoxGeometry(.0018,.0018,.25*Math.sqrt(1-f*f)),stringMat);a.position.set(f*.096,0,.455);root.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(.192*Math.sqrt(1-f*f),.0018,.0018),stringMat);b.position.set(0,0,.455+f*.125);root.add(b);}
    const originals=root.children.filter((o):o is THREE.Mesh=>o instanceof THREE.Mesh);batchRigidParts(root);for(const mesh of originals)if(mesh.parent!==root)mesh.geometry.dispose();root.position.set(0,-.049,.021);return root;
  }
  private poseGuestRacket(rig:NeighborRig,f:ReturnType<typeof badmintonPlayer>){
    rig.root.updateWorldMatrix(true,true);
    const hit=f.hit,axis=new THREE.Vector3(.28+.22*hit,.82-.16*hit,.32+.22*hit).normalize().applyQuaternion(rig.root.getWorldQuaternion(new THREE.Quaternion()));
    const goal=rig.root.localToWorld(new THREE.Vector3(.29+.025*hit,THREE.MathUtils.lerp(1.10,f.height-.30,hit),.18+.08*hit));
    const shoulder=rig.rightArm.getWorldPosition(new THREE.Vector3()),d=goal.clone().sub(shoulder),limit=rig.rightElbow.position.length()+rig.rightWrist.position.length()-.008;
    if(d.length()>limit)goal.copy(shoulder).add(d.setLength(limit));
    const y=new THREE.Vector3(0,1,0).addScaledVector(axis,-axis.y).normalize(),x=y.clone().cross(axis).normalize();y.crossVectors(axis,x).normalize();
    const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,axis));
    const solve=(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Object3D,goal:THREE.Vector3,world:THREE.Quaternion,side:number)=>{
      const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
      const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
      const dir=local.normalize(),pole=new THREE.Vector3(side*.65,-1,-.28);
      pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(side,0,0).addScaledVector(dir,-side*dir.x);pole.normalize();
      const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
      const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
      const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
      const x=y.clone().cross(z).normalize();
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      elbow.rotation.set(-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),0,0);
      arm.updateWorldMatrix(true,true);
      wrist.quaternion.copy(elbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
      wrist.updateWorldMatrix(false,true);
    };
    solve(rig.rightArm,rig.rightElbow,rig.rightWrist,goal,q,1);
    return rig.rightWrist.getWorldPosition(new THREE.Vector3()).distanceTo(goal);
  }
  private holdGuestPad(rig:NeighborRig,pad:THREE.Group,t:number):number{
    const shoulderY=(rig.leftArm.position.y+rig.rightArm.position.y)/2;
    rig.root.updateWorldMatrix(true,true);
    const center=rig.torso.localToWorld(new THREE.Vector3(0,shoulderY-.35+.014*Math.sin(t*3.1),.31+.018*Math.sin(t*2)));
    pad.position.copy(rig.root.worldToLocal(center));pad.rotation.set(-.10+.07*Math.sin(t*2.8),.035*Math.sin(t*1.9),.055*Math.sin(t*3.2));pad.updateWorldMatrix(true,false);
    const l=pad.getObjectByName('stick-left'),r=pad.getObjectByName('stick-right');
    if(l)l.position.set(-.038+.0035*Math.sin(t*4.1),.034,-.005+.0035*Math.cos(t*3.7));
    if(r)r.position.set(.038+.003*Math.sin(t*5.7),.034,-.005+.003*Math.cos(t*5.1));
    const solve=(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Object3D,goal:THREE.Vector3,world:THREE.Quaternion,side:number)=>{
      const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
      const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
      const dir=local.normalize(),pole=new THREE.Vector3(side*.65,-1,-.28);
      pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(side,0,0).addScaledVector(dir,-side*dir.x);pole.normalize();
      const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
      const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
      const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
      const x=y.clone().cross(z).normalize();
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      elbow.rotation.set(-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),0,0);
      arm.updateWorldMatrix(true,true);
      wrist.quaternion.copy(elbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
      wrist.updateWorldMatrix(false,true);
    };

    let gap=0;
    const left=rig.leftElbow.children.find(c=>c.name==='WristL');
    for(const [side,arm,elbow,wrist] of [[-1,rig.leftArm,rig.leftElbow,left],[1,rig.rightArm,rig.rightElbow,rig.rightWrist]] as const){
      if(!wrist)continue;
      const goal=pad.localToWorld(new THREE.Vector3(side*CONTROLLER_GRIP,-.01,-.069));
      const q=pad.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3(-side*.30,-.12,1).normalize()));
      solve(arm,elbow,wrist,goal,q,side);gap=Math.max(gap,wrist.getWorldPosition(new THREE.Vector3()).distanceTo(goal));
    }
    return gap;
  }

  private makeGuestHookah(parent:THREE.Group){
    const handle=new THREE.Group(),hose=new LoungeHose(),smoke=new LoungeSmoke();parent.add(handle,hose,smoke);
    for(const [r,len,z,color] of [[.015,.115,0,0x29383c],[.009,.065,.09,0x849396],[.012,.021,.129,0x344c50],[.014,.032,-.070,0x465b60]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),finish(color,'metal'));m.rotation.x=Math.PI/2;m.position.z=z;handle.add(m);}
    return {handle,hose,smoke};
  }
  private poseGuestHookah(rig:NeighborRig,art:NonNullable<Entry['hookah']>,t:number,slot:0|1){
    const parent=rig.root.parent!,{raise,exhale}=hookahPhase(t,false);
    rig.root.updateWorldMatrix(true,true);
    const mouth=rig.head.localToWorld(new THREE.Vector3(0,-.132,.155)),forward=rig.head.localToWorld(new THREE.Vector3(0,-.132,1.155)).sub(mouth).normalize();
    const rest=rig.torso.localToWorld(new THREE.Vector3(.16,rig.rightArm.position.y-.35,.27)),axis=forward.clone().negate();axis.y+=.22*(1-raise);axis.normalize();
    const center=rest.lerp(mouth.clone().addScaledVector(axis,-.1395),raise);
    const worldQ=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),axis);
    art.handle.position.copy(parent.worldToLocal(center.clone()));art.handle.quaternion.copy(parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(worldQ));art.handle.visible=true;art.handle.updateWorldMatrix(true,false);
    const goal=center.clone().add(new THREE.Vector3(0,.036,0));
    const q=worldQ.clone().multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1)));
    const solve=(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Object3D,goal:THREE.Vector3,world:THREE.Quaternion,side:number)=>{
      const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
      const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
      const dir=local.normalize(),pole=new THREE.Vector3(side*.65,-1,-.28);
      pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(side,0,0).addScaledVector(dir,-side*dir.x);pole.normalize();
      const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
      const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
      const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
      const x=y.clone().cross(z).normalize();
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      elbow.rotation.set(-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),0,0);
      arm.updateWorldMatrix(true,true);
      wrist.quaternion.copy(elbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
      wrist.updateWorldMatrix(false,true);
    };
    solve(rig.rightArm,rig.rightElbow,rig.rightWrist,goal,q,1);
    const start=new THREE.Vector3(LOUNGE_HOOKAH.x,LOUNGE_HOOKAH.y,LOUNGE_HOOKAH.z-.055-slot*.035),tip=art.handle.localToWorld(new THREE.Vector3(0,0,-.086));
    art.hose.visible=true;art.hose.updatePath(parent.worldToLocal(start.clone()),parent.worldToLocal(new THREE.Vector3(start.x+.15,.06,HOME_PLACEMENTS.yardTable.z-.57)),parent.worldToLocal(new THREE.Vector3(tip.x,.08,HOME_PLACEMENTS.yardTable.z-.64)),parent.worldToLocal(tip));
    art.smoke.updateExhale(exhale,mouth,forward);
    return rig.rightWrist.getWorldPosition(new THREE.Vector3()).distanceTo(goal);
  }
  private makeGuestPrep(parent:THREE.Group){
    const root=new THREE.Group(),spoon=new THREE.Group();parent.add(root,spoon);
    const add=(g:THREE.Group,geo:THREE.BufferGeometry,color:number,scale:[number,number,number],pos:[number,number,number])=>{const m=new THREE.Mesh(geo,finish(color));m.scale.set(...scale);m.position.set(...pos);g.add(m);return m;};
    add(root,softCube,0x966d42,[.34,.024,.26],[0,-.013,0]);
    add(root,drum,0xe8dfce,[.125,.075,.125],[0,.042,0]);
    add(root,drum,0xf7f2e7,[.1175,.018,.1175],[0,.085,0]);
    const food=add(root,orb,0xdac6a0,[.093,.016,.092],[0,.097,0]);
    add(spoon,softCube,0x9a784f,[.026,.155,.023],[0,-.06,0]);add(spoon,orb,0x9a784f,[.023,.028,.012],[0,-.145,0]);
    const board=new THREE.Group(),pan=new THREE.Group(),knife=new THREE.Group(),turner=new THREE.Group(),plate=new THREE.Group();
    root.add(board,pan,plate);spoon.add(knife,turner);
    // All additional objects share the original preparation anchors and hand IK.
    add(board,softCube,0xb68b56,[.32,.022,.23],[0,.013,0]);
    for(let i=0;i<5;i++)add(board,softCube,i%2?0xd7b65a:0x7f9a53,[.032,.024,.044],[(i-2)*.048,.038,.015]);
    add(pan,drum,0x353738,[.24,.055,.24],[0,.032,0]);
    add(pan,drum,0x9b6b42,[.20,.024,.20],[0,.066,0]);
    add(pan,softCube,0x353738,[.045,.04,.16],[-.10,.038,.13]);
    for(let i=0;i<4;i++)add(pan,orb,i%2?0xcc9b52:0x79934d,[.038,.023,.032],[(i-1.5)*.045,.087,.015]);
    add(plate,drum,0xf5ebd6,[.25,.025,.25],[0,.018,0]);
    for(let i=0;i<4;i++)add(plate,orb,i%2?0xc99c62:0x75914c,[.068,.034,.05],[(i-1.5)*.042,.05,0]);
    add(knife,softCube,0x805b3d,[.028,.105,.028],[0,-.038,0]);
    add(knife,softCube,0xbcc4c5,[.028,.11,.056],[0,-.13,.013]);
    add(turner,softCube,0x514b44,[.024,.15,.024],[0,-.06,0]);
    add(turner,softCube,0x9aa3a2,[.065,.07,.015],[0,-.155,0]);
    const beverage=new THREE.Group(),kettle=new THREE.Group();root.add(beverage);spoon.add(kettle);
    for(const x of [-.08,.08]){add(beverage,drum,0xe9e3da,[.074,.095,.074],[x,.048,0]);add(beverage,drum,0x684326,[.060,.008,.060],[x,.098,0]);add(beverage,softCube,0xe9e3da,[.025,.045,.026],[x+.045,.055,0]);}
    add(kettle,orb,0x87938c,[.12,.13,.115],[0,-.055,0]);add(kettle,softCube,0x454b48,[.045,.075,.035],[.058,-.026,0]);add(kettle,softCube,0x87938c,[.085,.025,.035],[-.07,-.018,.015]);
    board.visible=pan.visible=plate.visible=knife.visible=turner.visible=beverage.visible=kettle.visible=false;
    return {root,spoon,food,board,pan,knife,turner,plate,beverage,kettle};
  }
  private poseGuestPrep(rig:NeighborRig,art:NonNullable<Entry['prep']>,t:number,customTarget?:THREE.Vector3,mode:DomesticPrepMode='mix',beverage?:'tea'|'coffee'){
    const parent=rig.root.parent!,target=customTarget?.clone()??new THREE.Vector3().copy(KITCHEN_WORK.tidy.target);
    const waist=new THREE.Vector3(0,rig.leftLeg.position.y-.061,0),lean=.28+.035*Math.sin(t*2.1);
    rig.torso.rotation.set(lean,0,0);rig.torso.position.copy(waist).sub(waist.clone().applyQuaternion(rig.torso.quaternion));rig.head.rotation.set(.16,0,.02*Math.sin(t));
    rig.root.updateWorldMatrix(true,true);
    art.root.position.copy(parent.worldToLocal(target.clone()));art.root.rotation.set(0,0,0);art.root.updateWorldMatrix(true,false);
    const mix=mode==='mix';
    for(const child of art.root.children)child.visible=beverage?child===art.beverage:child===art.beverage?false:child===art.board?mode==='chop':child===art.pan?mode==='pan':child===art.plate?mode==='plate':mix;
    for(const child of art.spoon.children)child.visible=beverage?child===art.kettle:child===art.kettle?false:child===art.knife?mode==='chop':child===art.turner?!mix&&mode!=='chop':mix;
    const angle=t*3.4;
    const local=beverage?new THREE.Vector3(.08*Math.sin(t*.7),.24+.025*Math.sin(t*1.6),.04):mode==='chop'?new THREE.Vector3(.045*Math.sin(t*.8),.19+.035*(1+Math.sin(angle)),.01):
      mode==='grill'?new THREE.Vector3(.09*Math.sin(t*1.6),.21+.035*Math.sin(angle),.06*Math.cos(t*1.6)):
      mode==='plate'?new THREE.Vector3(.085*Math.sin(t*1.4),.23,.04*Math.cos(angle)):
      new THREE.Vector3(.055*Math.sin(angle),.24,.055*Math.cos(angle));
    const goal=art.root.localToWorld(local);
    art.spoon.position.copy(parent.worldToLocal(goal.clone()));art.spoon.rotation.set(beverage?.35+.23*Math.sin(t*1.6):.18*Math.cos(angle),0,beverage?.65+.2*Math.sin(t*1.3):.23*Math.sin(angle));art.spoon.updateWorldMatrix(true,false);
    const solve=(arm:THREE.Bone,elbow:THREE.Bone,wrist:THREE.Object3D,goal:THREE.Vector3,world:THREE.Quaternion,side:number)=>{
      const local=arm.parent!.worldToLocal(goal.clone()).sub(arm.position),extent=local.length();
      const l1=elbow.position.length(),l2=wrist.position.length(),d=THREE.MathUtils.clamp(extent,Math.abs(l1-l2)+.003,l1+l2-.003);
      const dir=local.normalize(),pole=new THREE.Vector3(side*.65,-1,-.28);
      pole.addScaledVector(dir,-pole.dot(dir));if(pole.lengthSq()<.001)pole.set(side,0,0).addScaledVector(dir,-side*dir.x);pole.normalize();
      const along=(l1*l1+d*d-l2*l2)/(2*d),lift=Math.sqrt(Math.max(0,l1*l1-along*along));
      const upper=dir.clone().multiplyScalar(along).addScaledVector(pole,lift);
      const y=upper.clone().normalize().negate(),z=dir.clone().multiplyScalar(d).sub(upper);z.addScaledVector(y,-z.dot(y)).normalize();
      const x=y.clone().cross(z).normalize();
      arm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      elbow.rotation.set(-(Math.PI-Math.acos(THREE.MathUtils.clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1))),0,0);
      arm.updateWorldMatrix(true,true);
      wrist.quaternion.copy(elbow.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
      wrist.updateWorldMatrix(false,true);
    };
    const left=rig.leftElbow.children.find(c=>c.name==='WristL');
    const q=parent.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,-.65,1).normalize()));
    solve(rig.rightArm,rig.rightElbow,rig.rightWrist,goal,q,1);
    let gap=rig.rightWrist.getWorldPosition(new THREE.Vector3()).distanceTo(goal);
    if(left){const hold=art.root.localToWorld(mode==='grill'?new THREE.Vector3(-.17,.23,-.13):new THREE.Vector3(-.14,.135,.015));solve(rig.leftArm,rig.leftElbow,left,hold,q,-1);gap=Math.max(gap,left.getWorldPosition(new THREE.Vector3()).distanceTo(hold));}
    return gap;
  }

  private animateRig(rig:NeighborRig,action:NeighborAction,blend:number,t:number,index:number,walking:number,carrying=false,seated=0,lookYaw=0,seatTop=NEIGHBOR_BENCH_TOP):void {
    // A smaller stride plus knee flex and ankle roll replaces the old rigid,
    // marching legs. Every angle is computed from the shared game clock.
    const profile=NEIGHBORS[index];
    const phase=t*(6.0+.36*profile.speed)+index*1.37;
    const leftStep=Math.sin(phase);
    const rightStep=-leftStep;
    const sway=Math.sin(phase*.5);
    const leftHip=-leftStep*.27*walking;
    const rightHip=-rightStep*.27*walking;
    const leftBend=Math.max(0,leftStep)*.40*walking;
    const rightBend=Math.max(0,rightStep)*.40*walking;

    // The rig's hip dimensions differ across the cast. Sit on the wood slats
    // and solve the shin angle from the floor, then level the feet.
    const hipHeight=rig.leftLeg.position.y;
    const seatedHip=seatTop+.113;
    const thigh=Math.abs(rig.leftKnee.position.y);
    const shin=Math.abs(rig.leftFoot.position.y);
    const footHeight=hipHeight-thigh-shin;
    const sofa=seatTop===.849;
    const park=seatTop===PARK_BENCH_TOP;
    // On the park bench the knee is slightly forward of the ankle, with
    // the shoe flat on the ground. Derive angles from each rig's leg length.
    const shinTilt=park?-.09:0;
    const hipAngle=sofa?-1.48:-Math.acos(THREE.MathUtils.clamp((seatedHip-footHeight-shin*(park?Math.cos(shinTilt):.98))/thigh,park?0:.02,park?1:.82));
    const shinAngle=sofa?.035:park?shinTilt:Math.acos(THREE.MathUtils.clamp((seatedHip-footHeight-thigh*Math.cos(hipAngle))/shin,0,1));
    const kneeAngle=shinAngle-hipAngle;
    rig.root.position.y=(seatedHip-hipHeight)*seated;
    rig.root.position.z=(seatTop===NEIGHBOR_BENCH_TOP?.09:0)*seated;
    rig.leftLeg.rotation.x=leftHip+hipAngle*seated;
    rig.rightLeg.rotation.x=rightHip+hipAngle*seated;
    rig.leftKnee.rotation.x=leftBend+kneeAngle*seated;
    rig.rightKnee.rotation.x=rightBend+kneeAngle*seated;
    rig.leftFoot.rotation.x=-leftBend*.65-leftHip*.28-shinAngle*seated;
    rig.rightFoot.rotation.x=-rightBend*.65-rightHip*.28-shinAngle*seated;

    // Small spinal counter-rotation and breathing prevent a rigid full-body
    // shuffle while keeping the avatar vertical and the feet near the ground.
    rig.torso.position.set(0,Math.abs(leftStep)*.012*walking+Math.sin(t*1.65+index*.7)*.004,0);
    rig.torso.rotation.x=-.014*walking+Math.sin(t*.9+index)*.008;
    rig.torso.rotation.z=sway*.015*walking+Math.sin(t*.55+index)*.006;
    rig.torso.rotation.y=Math.sin(phase)*.018*walking;
    // Slight weight shifts during conversation, barely perceptible at distance.
    rig.torso.rotation.y+=blend*.022*Math.sin(t*.7+index*1.7);

    const leftSwing=leftStep*.17*walking;
    const rightSwing=rightStep*.17*walking;
    let lx=leftSwing,rx=rightSwing,lz=.045,rz=-.045;
    let le=.045,re=.045,lez=0,rez=0;
    let headX=Math.sin(t*.69+index)*.018;
    let headY=Math.sin(t*.44+index*.91)*.052;
    let headZ=Math.sin(t*.62+index)*.014;
    headX+=blend*.012*Math.sin(t*1.07+index*.73);
    headY+=blend*.025*Math.sin(t*.59+index);

    // Distinct, readable actions with nonexaggerated hand/head coordination.
    // All changes enter and exit through the deterministic gesture envelope.
    if(action==='phone') {
      rx=THREE.MathUtils.lerp(rx,-.70,blend);
      rz=THREE.MathUtils.lerp(rz,-.22,blend);
      re=THREE.MathUtils.lerp(re,-1.10,blend);
      lx=THREE.MathUtils.lerp(lx,-.44+Math.sin(t*3.1+index)*.055,blend);
      le=THREE.MathUtils.lerp(le,-.68,blend);
      headX=THREE.MathUtils.lerp(headX,.18,blend);
      headY=THREE.MathUtils.lerp(headY,-.10,blend);
    } else if(action==='chat') {
      // Take turns speaking and listening. Gesture bursts have a slow envelope
      // instead of every neighbor flapping both arms for half a minute.
      const turn=.5+.5*Math.sin(t*.42+index*2.1);
      const speaking=THREE.MathUtils.smoothstep(turn,.36,.67);
      const gesture=Math.max(0,Math.sin(t*1.45+index*1.9));
      const emphasis=speaking*(.20+.80*gesture);
      rx=THREE.MathUtils.lerp(rx,-.13-.39*emphasis,blend);
      re=THREE.MathUtils.lerp(re,-.24-.42*emphasis,blend);
      lx=THREE.MathUtils.lerp(lx,-.12-.19*emphasis,blend);
      le=THREE.MathUtils.lerp(le,-.17-.20*speaking,blend);
      rz=THREE.MathUtils.lerp(rz,-.06-.23*emphasis,blend);
      // Listener nods while the speaker leans in a little.
      const nod=(1-speaking)*Math.sin(t*1.04+index*.61)*.040;
      headX=THREE.MathUtils.lerp(headX,-.02+nod,blend);
      headY=THREE.MathUtils.lerp(headY,.050*Math.sin(t*.36+index),blend);
      rig.torso.rotation.x-=blend*(.012+.024*speaking);
      rig.torso.rotation.z+=blend*.018*Math.sin(t*.63+index);
    } else if(action==='admire') {
      // Quietly watch the water: relaxed shoulders, slow shifting stance and
      // a gentle sweep of the gaze; no phone or fake swimming animation.
      headY=THREE.MathUtils.lerp(headY,Math.sin(t*.26+index*.5)*.17,blend);
      headX=THREE.MathUtils.lerp(headX,-.06+Math.sin(t*.30+index)*.014,blend);
      lx=THREE.MathUtils.lerp(lx,-.09,blend);
      rx=THREE.MathUtils.lerp(rx,-.08,blend);
      lz=THREE.MathUtils.lerp(lz,.045,blend);
      rz=THREE.MathUtils.lerp(rz,-.045,blend);
      rig.torso.rotation.z+=blend*Math.sin(t*.27+index)*.012;
    } else if(action==='sitRead') {
      const pageTurn=Math.sin(t*.46+index)*.09;
      lx=THREE.MathUtils.lerp(lx,-.63,blend);
      rx=THREE.MathUtils.lerp(rx,-.69+pageTurn,blend);
      le=THREE.MathUtils.lerp(le,-1.12,blend);
      re=THREE.MathUtils.lerp(re,-1.08,blend);
      headX=THREE.MathUtils.lerp(headX,.13+Math.sin(t*.39+index)*.028,blend);
      headY=THREE.MathUtils.lerp(headY,.02,blend);
    } else if(action==='sitPhone') {
      rx=THREE.MathUtils.lerp(rx,-.67,blend);
      re=THREE.MathUtils.lerp(re,-1.16,blend);
      lx=THREE.MathUtils.lerp(lx,-.18,blend);
      le=THREE.MathUtils.lerp(le,-.23,blend);
      headX=THREE.MathUtils.lerp(headX,.18,blend);
      headY=THREE.MathUtils.lerp(headY,-.09+Math.sin(t*.27)*.025,blend);
    } else if(action==='sitSip') {
      const sip=(Math.sin(t*.62+index)+1)*.5;
      rx=THREE.MathUtils.lerp(rx,-.42-.16*sip,blend);
      re=THREE.MathUtils.lerp(re,-.85-.29*sip,blend);
      headX=THREE.MathUtils.lerp(headX,.08,blend);
    } else if(action==='sitEat') {
      const bite=THREE.MathUtils.smoothstep(.5+.5*Math.sin(t*.85+index),.25,.85);
      lx=THREE.MathUtils.lerp(lx,-.27,blend);le=THREE.MathUtils.lerp(le,-1.08,blend);
      rx=THREE.MathUtils.lerp(rx,-.40-.26*bite,blend);re=THREE.MathUtils.lerp(re,-.80-.65*bite,blend);
      headX=THREE.MathUtils.lerp(headX,.09+.07*(1-bite),blend);
    } else if(action==='sitDogTreat') {
      const offer=.5+.5*Math.sin(t*.8);
      rx=THREE.MathUtils.lerp(rx,-.36-.18*offer,blend);re=THREE.MathUtils.lerp(re,-.10-.12*(1-offer),blend);
      rz=THREE.MathUtils.lerp(rz,-.24,blend);headX=THREE.MathUtils.lerp(headX,.25,blend);
      rig.torso.rotation.x+=blend*.18;
    } else if(action==='sitChat') {
      const speaker=THREE.MathUtils.smoothstep(.5+.5*Math.sin(t*.51+index*2),.4,.67);
      const emphasis=speaker*Math.max(0,Math.sin(t*1.1+index));
      rx=THREE.MathUtils.lerp(rx,-.30-.26*emphasis,blend);
      re=THREE.MathUtils.lerp(re,-.44-.32*emphasis,blend);
      lx=THREE.MathUtils.lerp(lx,-.18,blend);
      le=THREE.MathUtils.lerp(le,-.25,blend);
      headX=THREE.MathUtils.lerp(headX,(1-speaker)*Math.sin(t*.71)*.033,blend);
      headY=THREE.MathUtils.lerp(headY,.15+Math.sin(t*.29)*.035,blend);
      rig.torso.rotation.x-=blend*.035;
    } else if(action==='sitRest') {
      lx=THREE.MathUtils.lerp(lx,.11,blend);
      rx=THREE.MathUtils.lerp(rx,.11,blend);
      headY=THREE.MathUtils.lerp(headY,Math.sin(t*.32+index)*.10,blend);
      rig.torso.rotation.x-=blend*.07;
    } else if(action==='prepareGrill'||action==='grill') {
      const flip=action==='grill'?Math.sin(t*1.18+index)*.23:0;
      rx=THREE.MathUtils.lerp(rx,-.58+flip,blend);
      re=THREE.MathUtils.lerp(re,-.75-.15*Math.abs(flip),blend);
      lx=THREE.MathUtils.lerp(lx,-.30,blend);
      le=THREE.MathUtils.lerp(le,-.35,blend);
      headX=THREE.MathUtils.lerp(headX,.15,blend);
      rig.torso.rotation.x+=blend*.034;
    } else if(action==='taste'){
      rx=THREE.MathUtils.lerp(rx,-.51,blend);
      re=THREE.MathUtils.lerp(re,-1.11,blend);
      headX=THREE.MathUtils.lerp(headX,.065,blend);
    } else if(action==='tend'||action==='prune'||action==='harvest'){
      const work=Math.sin(t*(action==='prune'?1.45:1.2)+index)*.11;
      rx=THREE.MathUtils.lerp(rx,-.72+work,blend);
      re=THREE.MathUtils.lerp(re,-.62,blend);
      lx=THREE.MathUtils.lerp(lx,-.32,blend);
      le=THREE.MathUtils.lerp(le,-.45,blend);
      headX=THREE.MathUtils.lerp(headX,.21,blend);
      rig.torso.rotation.x+=blend*.10;
    } else if(action==='photograph') {
      rx=THREE.MathUtils.lerp(rx,-.83,blend);
      lx=THREE.MathUtils.lerp(lx,-.82,blend);
      re=THREE.MathUtils.lerp(re,-1.36,blend);
      le=THREE.MathUtils.lerp(le,-1.33,blend);
      headX=THREE.MathUtils.lerp(headX,-.065,blend);
    } else if(action==='checkWatch') {
      lx=THREE.MathUtils.lerp(lx,-.80,blend);
      le=THREE.MathUtils.lerp(le,-.97,blend);
      headX=THREE.MathUtils.lerp(headX,.16,blend);
      headY=THREE.MathUtils.lerp(headY,.13,blend);
    } else if(action==='laugh'||action==='listen'){
      headX=THREE.MathUtils.lerp(headX,action==='laugh'?-.11:.06,blend);
      headY=THREE.MathUtils.lerp(headY,Math.sin(t*.92+index)*.07,blend);
      rig.torso.rotation.x-=blend*(action==='laugh'?.05:.013);
      rx=THREE.MathUtils.lerp(rx,-.19,blend);
      re=THREE.MathUtils.lerp(re,-.31,blend);
    } else if(action==='greet'){
      rx=THREE.MathUtils.lerp(rx,-.30,blend);
      rz=THREE.MathUtils.lerp(rz,-1.28,blend);
      re=THREE.MathUtils.lerp(re,-.38,blend);
      headY=THREE.MathUtils.lerp(headY,.06,blend);
    } else if(action==='wave') {
      rx=THREE.MathUtils.lerp(rx,-.10,blend);
      rz=THREE.MathUtils.lerp(rz,-2.04,blend);
      re=THREE.MathUtils.lerp(re,-.30,blend);
      rez=THREE.MathUtils.lerp(rez,-.20+Math.sin(t*5.1)*.22,blend);
      headY=THREE.MathUtils.lerp(headY,-.10,blend);
      headZ=THREE.MathUtils.lerp(headZ,.045,blend);
    } else if(action==='look') {
      headY=THREE.MathUtils.lerp(headY,Math.sin(t*.76+index)*.33,blend);
      headX=THREE.MathUtils.lerp(headX,-.035,blend);
      lx=THREE.MathUtils.lerp(lx,-.12,blend);
      rx=THREE.MathUtils.lerp(rx,.08,blend);
    } else if(action==='adjust') {
      // One hand touches the opposite sleeve, as if fixing a cuff.
      lx=THREE.MathUtils.lerp(lx,-.42,blend);
      lz=THREE.MathUtils.lerp(lz,.44,blend);
      le=THREE.MathUtils.lerp(le,-.98+Math.sin(t*4)*.055,blend);
      rx=THREE.MathUtils.lerp(rx,-.20,blend);
      re=THREE.MathUtils.lerp(re,-.20,blend);
      headX=THREE.MathUtils.lerp(headX,.11,blend);
      headY=THREE.MathUtils.lerp(headY,.17,blend);
    } else if(action==='water') {
      // Lean toward the flowerbed and tip a real watering can.
      lx=THREE.MathUtils.lerp(lx,-.36,blend);
      rx=THREE.MathUtils.lerp(rx,-.60+Math.sin(t*1.3)*.065,blend);
      re=THREE.MathUtils.lerp(re,-.59,blend);
      rz=THREE.MathUtils.lerp(rz,-.32,blend);
      headX=THREE.MathUtils.lerp(headX,.19,blend);
      headY=THREE.MathUtils.lerp(headY,.13,blend);
    } else if(action==='sip') {
      // Cup rises to the mouth for a few sips, then relaxes slightly.
      const sip=.5+.5*Math.sin(t*.88+index);
      rx=THREE.MathUtils.lerp(rx,-.38-sip*.15,blend);
      re=THREE.MathUtils.lerp(re,-1.01-sip*.15,blend);
      rz=THREE.MathUtils.lerp(rz,-.22,blend);
      headX=THREE.MathUtils.lerp(headX,.08+sip*.025,blend);
      lx=THREE.MathUtils.lerp(lx,-.16,blend);
    } else if(action==='mail') {
      rx=THREE.MathUtils.lerp(rx,-.48,blend);
      re=THREE.MathUtils.lerp(re,-.83,blend);
      rz=THREE.MathUtils.lerp(rz,-.18,blend);
      headX=THREE.MathUtils.lerp(headX,.18,blend);
      headY=THREE.MathUtils.lerp(headY,.06*Math.sin(t*.6+index),blend);
    } else if(action==='carry') {
      lx=THREE.MathUtils.lerp(lx,-.19,blend);
      le=THREE.MathUtils.lerp(le,-.20,blend);
      headY=THREE.MathUtils.lerp(headY,-.13,blend);
    } else if(action==='stretch') {
      // Brief shoulder stretch, deliberately subtler than a workout animation.
      lz=THREE.MathUtils.lerp(lz,1.15,blend);
      rz=THREE.MathUtils.lerp(rz,-1.15,blend);
      lx=THREE.MathUtils.lerp(lx,-.14,blend);
      rx=THREE.MathUtils.lerp(rx,-.14,blend);
      le=THREE.MathUtils.lerp(le,-.18,blend);
      re=THREE.MathUtils.lerp(re,-.18,blend);
      headX=THREE.MathUtils.lerp(headX,-.09,blend);
      headZ=THREE.MathUtils.lerp(headZ,.055,blend);
      rig.torso.rotation.x-=blend*.025;
    }

    rig.leftArm.rotation.set(lx,0,lz);
    rig.rightArm.rotation.set(rx,0,rz);
    rig.leftElbow.rotation.set(le,0,lez);
    rig.rightElbow.rotation.set(re,0,rez);
    rig.head.rotation.set(headX,headY,headZ);
    if (lookYaw) rig.head.rotation.y=THREE.MathUtils.clamp(rig.head.rotation.y+lookYaw,-.38,.38);

    rig.phone.visible=(action==='phone'||action==='sitPhone'||action==='photograph')&&blend>.10;
    rig.book.visible=action==='sitRead'&&blend>.12;
    rig.tongs.visible=(action==='grill'||action==='prepareGrill')&&blend>.12;
    rig.trowel.visible=(action==='tend'||action==='prune')&&blend>.12;
    rig.basket.visible=action==='harvest'&&blend>.12;
    rig.wateringCan.visible=action==='water'&&blend>.12;
    rig.wateringCan.rotation.z=-.25-.3*Math.sin(t*1.2);
    rig.guestGlass.visible=false;
    rig.guestPlate.visible=rig.guestFork.visible=action==='sitEat'&&blend>.12;
    rig.cup.scale.setScalar(seatTop===NEIGHBOR_BENCH_TOP?1:1.25);
    rig.cup.visible=(action==='sip'||action==='sitSip'||action==='taste')&&blend>.12;
    rig.letter.visible=action==='mail'&&blend>.12;
    rig.marketBag.visible=carrying||action==='carry'&&blend>.12;
    rig.tote.visible=profile.accessory==='tote' && (carrying||action==='chat'&&blend>.1);

    // A quick eyelid closure once every few seconds. No new geometries or
    // textures are allocated per frame.
    const blinkPeriod=3.45+(index%4)*.56;
    const blinkPhase=THREE.MathUtils.euclideanModulo(t+index*.87,blinkPeriod);
    const blink=blinkPhase<.155 ? Math.sin(Math.PI*blinkPhase/.155) : 0;
    paintNeighborExpression(rig.face,blink,
      action==='chat'||action==='sitChat'||action==='laugh'||action==='greet'?
        blend*(.42+.23*Math.sin(t*2.1+index)):action==='sitRead'?.08:.05);
  }
}
