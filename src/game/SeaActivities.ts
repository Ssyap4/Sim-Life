import {volleySeed} from '../shared/seaVolley';
import type {SeaControl} from '../shared/seaControls';
import * as THREE from 'three';
import type {CharacterId,GameState} from '../shared/protocol';
import {approachFor,floorFor,placeObstacles,stationById} from '../shared/locations';
import {SEA_SITES,SEA_PLACE,seaAction,seaStation,seaKitchenRest,type SeaAction} from '../shared/seaBreeze';
import {isSeaWet,seaLane,seaMotion} from '../shared/seaMotion';
import type {RecipeId} from '../shared/food';
import {findRoute} from './navigation';
import {advanceActiveVisualClock,type ActiveVisualClock} from './FrameTiming';
import type {SeaVisual} from './SeaBreezeArt';
import type {Actor} from './Actor';

type Session = {
  action:SeaAction; duration:number; leader:CharacterId; paired:boolean; seed:number;
  arrived:boolean; started:boolean; stage:number; clock?:ActiveVisualClock;
  drinkRoute?:{x:number;z:number}[];
  controls?:SeaControl[];
};

const bathWardrobe = new Set(['sun','prone','turn','cream']);
const spoon:'fruitSalad'='fruitSalad';
const actors=['vlad','alina'] as const;

export class SeaActivities {
  readonly frames:Partial<Record<CharacterId,SeaVisual>>={};
  private readonly sessions=new Map<CharacterId,Session>();
  private readonly anchor=new THREE.Vector3();

  start(role:CharacterId,action:SeaAction,duration:number,seed=50,leader=role,paired=false){
    this.sessions.set(role,{action,duration:Math.max(.015,duration),seed,leader,paired,arrived:false,started:false,stage:0});
  }
  arrive(role:CharacterId){const s=this.sessions.get(role);if(s)s.arrived=true;}
  activate(role:CharacterId,elapsed:number){
    const s=this.sessions.get(role);if(s)s.clock={elapsed:Math.max(0,elapsed/1000),last:performance.now()};
  }
  control(role:CharacterId,controls:SeaControl[]){const s=this.sessions.get(role);if(s)s.controls=controls;}
  has(role:CharacterId){return this.sessions.has(role);}
  action(role:CharacterId){return this.sessions.get(role)?.action;}
  media(){for(const s of this.sessions.values()){const selection=seaAction(s.action).media;if(s.started&&selection&&s.clock)return {selection,elapsed:s.clock.elapsed};}return undefined;}
  needsSwimwear(role:CharacterId){
    const s=this.sessions.get(role);
    if(s?.started&&seaAction(s.action).mode==='yacht')return ['swim','ladder'].includes(this.frames[role]?.frame.yachtPhase??'');
    return !!s?.started&&((isSeaWet(s.action)&&!['yacht','shower'].includes(seaAction(s.action).mode))||bathWardrobe.has(seaAction(s.action).mode));
  }
  swimLook(role:CharacterId){return this.needsSwimwear(role)?seaAction(this.sessions.get(role)!.action).mode==='ski'?'sea-vest':'sea-swim':undefined;}
  pause(now:number,old:boolean){for(const s of this.sessions.values())if(s.clock)advanceActiveVisualClock(s.clock,now,old);}
  clear(role:CharacterId,actor:Actor,state?:GameState,completed=false){
    const session=this.sessions.get(role);
    if(!session)return;
    const c=state?.characters[role];
    if(c){
      const target=completed&&(session.action==='seaCoffee'||session.action==='seaTea')?
        approachFor(stationById(SEA_PLACE,seaStation('terrace'))!,role):c;
      actor.root.position.set(target.x,0,target.z);
    }
    actor.finishRestDrink();actor.setSeaEquipment(false);
    actor.setPose('idle');
    actor.snapFurnitureOffset();
    this.sessions.delete(role);
    delete this.frames[role];
  }

  update(role:CharacterId,people:Record<CharacterId,Actor>,now:number,paused:boolean,seaSeconds:number,
    serve:(role:CharacterId,x:number,y:number,z:number,food:RecipeId)=>THREE.Vector3){
    const s=this.sessions.get(role),actor=people[role];
    if(!s?.arrived||!s.clock)return;
    const peer=role==='vlad'?'alina':'vlad',other=this.sessions.get(peer);
    if(s.paired&&other&&(!other.arrived||!other.clock))return;
    if(!s.started){
      s.started=true;
      this.present(role,people,serve,s);
    }
    const a=seaAction(s.action), elapsed=advanceActiveVisualClock(s.clock,now,paused);
    const progress=Math.min(1,elapsed/s.duration);
    const matchSeed=s.action==='seaVolley'?volleySeed(this.sessions.get('vlad')?.seed??50,this.sessions.get('alina')?.seed??50):s.seed;
    const f=seaMotion(s.action,role,progress,seaSeconds,matchSeed,s.paired,s.leader,(s.action==='seaSkiDouble'?this.sessions.get(s.leader):s)?.controls);
    if(f){
      this.frames[role]={action:s.action,frame:f,seconds:progress*a.seconds,seed:s.seed,paired:s.paired,leader:s.leader};
      if(a.mode==='yacht'){if(f.pose==='yachtDrink'&&s.stage!==2){s.stage=2;actor.playRestDrink(0xe4b15d,false,'lemonade');}else if(f.pose!=='yachtDrink'&&s.stage===2){s.stage=3;actor.finishRestDrink();}}
      const sitting=f.pose==='driver'||f.pose==='passenger'||f.pose==='yacht'||f.pose==='yachtDrink';
      const y=f.seatBlend!==undefined?THREE.MathUtils.lerp(f.y,actor.resortSeatOffset(f.y),f.seatBlend):sitting?actor.resortSeatOffset(f.y):f.y;
      actor.updateWaterAnchor(this.anchor.set(f.x,y,f.z),f.yaw,f.pose==='walk');
    }else if(a.mode==='drink'){
      if(seaKitchenRest(s.action)&&elapsed>=s.duration&&s.stage===2){s.stage=3;actor.finishRestDrink();}
      else this.drinkPhase(role,actor,s,elapsed/s.duration*a.seconds);
    }
  }

  pose(role:CharacterId,actor:Actor){
    const s=this.frames[role];
    if(!s)return;
    const {frame:f,action,seconds}=s;
    actor.poseSea(f,seconds,seaAction(action).style);
    if(f.pose==='yachtDrink')actor.seaSip(seconds);
    if(f.pose==='volley'&&f.volley?.contact&&f.volley.hit>.78){const p=f.volley.contact;const k=f.volley.kind;
      for(const hand of (k==='serve'||k==='spike'?[1] as const:[0,1] as const))actor.snowLinkHand(hand,new THREE.Vector3(p.x,p.y-.10,p.z+(hand===0?-.065:.065)));
    }
    if(f.prop?.kind==='surf'&&(f.pose==='surf'||f.pose==='popUp')){
      const b=f.prop,rotation=new THREE.Euler(b.pitch,b.yaw,b.bank,'YXZ');
      const support=new THREE.Vector3(0,.11,.08).applyEuler(rotation).add(new THREE.Vector3(b.x,b.y,b.z));
      actor.seaBoardSupport(support,f.pose==='surf'?1:Math.pow(f.motion??0,2));
    }
    if(f.prop?.kind==='ski'&&f.pose==='driver'){
      const boat=f.prop;
      const rotation=new THREE.Euler(boat.pitch,boat.yaw,boat.bank,'YXZ');
      for(const hand of [0,1] as const){
        const point=new THREE.Vector3(hand===0?-.32:.32,.78,.374).applyEuler(rotation).add(new THREE.Vector3(boat.x,boat.y,boat.z));
        actor.snowLinkHand(hand,point);
      }
    }
    if(f.prop?.kind==='ski'&&f.pose==='passenger'){
      const boat=f.prop,rotation=new THREE.Euler(boat.pitch,boat.yaw,boat.bank,'YXZ');
      for(const hand of [0,1] as const){
        const point=new THREE.Vector3(hand===0?-.19:.19,1.05,-.08).applyEuler(rotation).add(new THREE.Vector3(boat.x,boat.y,boat.z));
        actor.snowLinkHand(hand,point);
      }
    }
    if(f.prop?.kind==='surf'&&f.prop.carried){
      const hand=role==='vlad'?0:1;
      const handPoint=actor.snowPalm(hand,this.anchor);
      f.prop.x=handPoint.x;f.prop.y=handPoint.y;f.prop.z=handPoint.z;
    }
  }

  private present(role:CharacterId,people:Record<CharacterId,Actor>,
    serve:(role:CharacterId,x:number,y:number,z:number,food:RecipeId)=>THREE.Vector3,s:Session){
    const actor=people[role], side=seaLane(role), a=seaAction(s.action), site=SEA_SITES[a.facility], {x,z}=site;
    actor.setPose('idle');
    actor.faceTowards(this.anchor.set(x,0,z));
    if(a.mode==='snorkel'||a.mode==='dive')actor.setSeaEquipment(true,a.mode==='dive');
    if(a.mode==='sleep')actor.setFurniturePose('sleep',this.anchor.set(x+side*.64,.95,z-.99),Math.PI);
    else if(a.mode==='shower'){
      actor.setFurniturePose('idle',this.anchor.set(x+.70,.09,z),0);
      actor.playDomesticActivity('shower');
    }else if(a.mode==='toilet'){
      actor.setSpaSeat(x-.70,z-.015,.45,Math.PI);
      actor.playDomesticActivity('toilet');
    }else if(a.mode==='eat'){
      const bar=a.facility==='bar', tx=bar?6.1:x,tz=bar?15.10:z;
      actor.setSpaSeat(tx+side*.52,tz+.69,.52,Math.PI);
      const meal:RecipeId=s.action==='seaDinner'?'salmonLemon':s.action==='seaBarIce'?'berryCheesecake':spoon;
      actor.playActivity('eat',serve(role,tx+side*.44,.925,tz,meal),meal,true);
    }else if(s.action==='seaTerraceRest'){
      actor.setSpaSeat(x+side*.52,z+.69,.52,Math.PI);
    }else if(a.mode==='sit'||a.mode==='read'){
      const sun=a.facility==='sun', sunset=a.facility==='sunset', yaw=sunset||a.facility==='sofa'?Math.PI:0;
      actor.setSpaSeat(x+side*(sun?.73:.55),z+(sun?.35:sunset?.25:0),sun?.54:.58,yaw);
      if(a.mode==='read')actor.playDomesticActivity('read');
      else actor.playDomesticActivity('watch');
    }else if(a.mode==='drink'){
      if(a.cottage){
        actor.playDomesticActivity(a.drink==='coffee'?'coffee':'tea',this.anchor.set(x+.52,.93,z+.15));
        const start={x:actor.root.position.x,z:actor.root.position.z};
        // Resolve against the very same cottage walls as a normal tap route.
        const end=approachFor(stationById(SEA_PLACE,seaStation('terrace'))!,role);
        s.drinkRoute=findRoute(start,end,placeObstacles(SEA_PLACE),floorFor(SEA_PLACE))??undefined;
      }else actor.playDomesticActivity('reach',this.anchor.set(x+.35,.93,z+.5));
    }else if(a.mode==='hug'||a.mode==='kiss'){
      actor.setFurniturePose('idle',this.anchor.set(x+side*.34,0,z+1.23),side<0?Math.PI/2:-Math.PI/2);
      actor.playPartnerGesture(a.mode==='kiss'?'kiss':'hug',role===s.leader,undefined,people[role==='vlad'?'alina':'vlad']);
    }else if(a.mode==='pet')actor.playDomesticActivity('reach',this.anchor.set(x,.47,z));
    actor.snapFurnitureOffset();
  }

  private drinkPhase(role:CharacterId,actor:Actor,s:Session,seconds:number){
    const a=seaAction(s.action), cottage=!!a.cottage, side=seaLane(role);
    if(cottage&&s.stage===0&&seconds>=8){
      s.stage=1;
      if(s.drinkRoute?.length){
        actor.walkPath(s.drinkRoute.map(p=>new THREE.Vector3(p.x,0,p.z)),()=>{});
        actor.carryHomeDrink('blackTeaCup');
      }
    }
    if(s.stage>=2||seconds<(cottage?16:Math.max(0,a.seconds-65)))return;
    if(cottage&&actor.isWalking()){if(seconds<19)return;actor.recoverWalk();}
    actor.clearProps();
    s.stage=2;
    const x=cottage?SEA_SITES.terrace.x:6.1,z=cottage?SEA_SITES.terrace.z:15.10;
    actor.setSpaSeat(x+side*.52,z+.69,.52,Math.PI);
    actor.snapFurnitureOffset();
    const hot=cottage&&a.drink!=='juice'||a.drink==='tea';
    const palette:Partial<Record<SeaAction,number>>={seaBarWater:0xb9e8f4,seaBarLemon:0xd9d77d,seaBarJuice:0xf2a544,seaBarSmoothie:0xc96087,seaBarMilk:0xe8d6bf,seaBarMocktail:0x9edbc3,seaBarCoffee:0x986842,seaBarCocktail:0xe38a61};
    actor.playRestDrink(palette[s.action]??(a.drink==='wine'?0xd47e61:a.drink==='coffee'?0x9b6b46:a.drink==='tea'?0xb87742:0xc9d27f),
      hot,s.action==='seaBarCocktail'||s.action==='seaBarMocktail'?'spritz':a.drink==='wine'?'redWine':a.drink==='coffee'?'coffee':a.drink==='tea'?'tea':'lemonade');
    actor.syncHeldMotion(performance.now(),false);
  }

  stopAll(people:Record<CharacterId,Actor>){for(const role of actors)this.clear(role,people[role]);}
}
