import {volleyMatch,volleyPlayer,volleyBall,VOLLEY_SECONDS,type VolleyKind} from './seaVolley';
import {seaControlEffect,type SeaControl} from './seaControls';
import { SEA_SITES, seaAction, seaApproach, type SeaAction } from './seaBreeze';
import type { CharacterId } from './protocol';

const tau = Math.PI * 2;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
export function seaEase(a: number, b: number, value: number) {
  const x = clamp((value - a) / (b - a));
  return x * x * (3 - 2 * x);
}
const mix = (a: number, b: number, w: number) => a + (b - a) * w;
export const seaLane = (role: CharacterId) => role === 'vlad' ? -1 : 1;
export const seaShore = (x: number) => 3.4 + .62 * Math.sin(x * .21) + .29 * Math.sin(x * .47);
export const seaSurface = (x: number, z: number, phase: number) => -.20 +
  .068 * Math.sin(.40 * x + 1.21 * z - phase * 1.78) +
  .035 * Math.sin(.83 * x - .72 * z - phase * 2.31) +
  .092 * Math.sin(.19 * x + .56 * z - phase * 1.16);
export const seaFloor = (x: number, z: number) => -.53 +
  .53 * seaEase(-.69, 1.20, z - seaShore(x)) -
  3.22 * seaEase(-19, -.3, z - seaShore(x)) * (1 - seaEase(-19, -.3, z - seaShore(x))) -
  4.1 * (1 - seaEase(-21, -1.3, z - seaShore(x)));

export type SeaPose = 'walk'|'stand'|'breast'|'crawl'|'float'|'duck'|'splash'|'paddle'|'popUp'|'surf'|'wipeout'|'driver'|'passenger'|'jumpPrep'|'jump'|'jumpRecover'|'dive'|'yacht'|'yachtDrink'|'yachtView'|'yachtLadder'|'sun'|'prone'|'turn'|'volley'|'kneel'|'cream';
export type SeaFrame = {
  x: number; y: number; z: number; yaw: number; pitch: number; bank: number;
  pose: SeaPose; seatBlend?:number; volley?:{kind:VolleyKind|'ready'|'celebrate'|'react';hit:number;contact?:{x:number;y:number;z:number};ball?:{x:number;y:number;z:number;spin:number};score:Record<CharacterId,number>}; motion?:number; failed?:boolean; yachtPhase?:'boarding'|'cruise'|'view'|'drink'|'swim'|'ladder'|'return'; splash: number; wake: number; underwater: boolean; progress: number;
  prop?: { kind:'surf'|'ski'|'yacht'; x:number; y:number; z:number; yaw:number; pitch:number; bank:number; carried?:boolean };
};
/** Same YXZ transform as the rendered vessel; seats and grips share its local coordinates. */
export function seaCraftPoint(boat:NonNullable<SeaFrame['prop']>,x:number,y:number,z:number){
 const cb=Math.cos(boat.bank),sb=Math.sin(boat.bank),cp=Math.cos(boat.pitch),sp=Math.sin(boat.pitch),cy=Math.cos(boat.yaw),sy=Math.sin(boat.yaw);
 const bx=x*cb-y*sb,by=x*sb+y*cb;
 const py=by*cp-z*sp,pz=by*sp+z*cp;
 return {x:boat.x+bx*cy+pz*sy,y:boat.y+py,z:boat.z-bx*sy+pz*cy};
}
const frame = (x:number,y:number,z:number,yaw:number,pose:SeaPose,progress:number):SeaFrame =>
  ({x,y,z,yaw,pose,progress,pitch:0,bank:0,splash:0,wake:0,underwater:false});
export const SEA_CLIFF = { x:24,land:7.15,stairEnd:-1.05,edge:-2.22,top:4.05,waterX:24,waterZ:-6.85,returnX:28.2,returnZ:8.1 };
export function seaCliffStairs(){const c=SEA_CLIFF;return Array.from({length:22},(_,i)=>({z:mix(c.land,c.stairEnd,i/21),y:c.top*i/21}));}
export function seaCliffRocks(){
 const c=SEA_CLIFF;
 return [1].flatMap(side=>Array.from({length:7},(_,i)=>{
   const z=-.35+i*.84,x=c.x+side*(1.85+.22*Math.sin(i*2.7)),sx=.64+.15*(i%3),sz=.68+.12*(i%2);
   const h=Math.min(2.2,1.05+.19*(6-i)+.14*Math.sin(i*3));
   return {x,z,sx,sz,h,y:h*.34-.17,side,i};
 }));
}
export const SEA_DOCK = { ski: [13, 1.15], yacht: [19, -.58] } as const;

export function isSeaWet(action: SeaAction) {
  return ['wade','breast','crawl','float','duck','splash','surf','ski','jump','snorkel','dive','yacht','shower'].includes(seaAction(action).mode);
}
export function seaMotion(action:SeaAction,role:CharacterId,progress:number,seconds:number,seed=50,paired=false,leader:CharacterId='vlad',controls:readonly SeaControl[]=[]):SeaFrame|null {
  const { mode,facility,style=0 } = seaAction(action), p=clamp(progress);
  const input=seaControlEffect(action,p,controls);
  const site=SEA_SITES[facility], side=seaLane(role), wave=(x:number,z:number)=>seaSurface(x,z,seconds);
  const fromX=site.x+side*.54, fromZ=seaApproach(facility).z;

  if(mode==='dive'){
    // A continuous reef loop: swim out, descend, inspect two reef patches, rise and return.
    const lane=paired?side*.90:side*.25, phase=seaEase(.22,.80,p), angle=tau*phase;
    const entry=seaEase(0,.23,p)*(1-seaEase(.80,1,p));
    const inspect=seaEase(.34,.42,p)*(1-seaEase(.48,.54,p));
    const second=seaEase(.56,.62,p)*(1-seaEase(.67,.74,p));
    const x=mix(fromX,site.x+2.35+lane+3.1*Math.sin(angle),entry);
    const z=mix(fromZ,-11.4-2.7*(1-Math.cos(angle))*.5,entry);
    const depth=(1.68+.54*inspect+.82*second+.10*Math.sin(angle*2))*seaEase(.23,.37,p)*(1-seaEase(.72,.86,p));
    const surface=wave(x,z), wet=seaEase(.20,.98,entry);
    const y=Math.max(Math.min(surface-.07,seaFloor(x,z)+.70),mix(0,surface-.07,wet)-depth);
    const yaw=p<.22?Math.PI:p>.80?0:Math.atan2(3.1*Math.cos(angle),-1.35*Math.sin(angle));
    const f=frame(x,y,z,yaw,entry<.30?'walk':'dive',p);
    f.underwater=depth>.85;f.motion=Math.max(inspect,second);
    f.pitch=.17*seaEase(.23,.32,p)*(1-seaEase(.34,.43,p))-.18*seaEase(.72,.79,p)*(1-seaEase(.83,.90,p));
    f.bank=.06*Math.sin(angle);
    f.splash=f.underwater?0:.15*wet;
    return f;
  }
  if (['wade','breast','crawl','float','duck','splash','snorkel'].includes(mode)) {
    const deep=mode==='snorkel', gait=mode==='wade';
    const entry=Math.min(seaEase(0,.23,p),1-seaEase(.78,1,p));
    const sweep=Math.sin(seaEase(.20,.80,p)*tau);
    const x=fromX+(deep?entry*2.4:0)+sweep*(deep?3.15:mode==='splash'?0:2.55);
    const z=mix(fromZ,(gait?seaShore(x)-1.4:deep?-12.3:-4.8)+(paired?side*.47:0),entry);
    const bottom=seaFloor(x,z), wet=seaEase(.20,.98,entry);
    const y=gait?mix(0,Math.max(-.71,bottom),entry):mix(0,wave(x,z)+(mode==='float'?.075:-.07),wet);
    let pose:SeaPose=mode==='snorkel'?'crawl':mode==='wade'?'walk':mode as SeaPose;
    if(!gait&&entry<.30)pose='walk';
    const f=frame(x,y,z,entry<.55?(p<.5?Math.PI:0):Math.atan2(Math.cos(seaEase(.20,.80,p)*tau),-.14),pose,p);
    if(mode==='splash')f.yaw=side<0?Math.PI/2:-Math.PI/2;
    if(mode==='duck'){
      const depth=.78*seaEase(.23,.38,p)*(1-seaEase(.67,.81,p));
      f.y-=depth;
    }
    if(f.pose==='breast'||f.pose==='crawl'||f.pose==='dive')f.splash=.18+.25*Math.max(0,Math.sin(p*53));
    if(mode==='splash')f.splash=Math.max(0,Math.sin(p*45+(paired?side*.8:0)))*entry;
    f.bank=mode==='float'?.09*Math.sin(seconds*2):0;
    return f;
  }

  if (mode==='surf') {
    const lane=paired?side*1.7:side*.54;
    const fall=seed<21+5*style, catchT=seed<12?.57:.46;
    const exit=Math.min(.83,(fall?.64:seed<49?.76:.84));
    const paddle=seaEase(.17,.43,p),ride=seaEase(catchT,exit,p),home=seaEase(exit,1,p);
    const reach=style===2?9.5:7.3,curvature=seed>=70?1.7:(seed%7-3)*.35;
    const launchX=site.x+lane,rideX=launchX+ride*reach+Math.sin(ride*Math.PI)*curvature;
    const rideZ=mix(mix(fromZ,-13-side*.28,paddle),fall?.1:2.8,ride);
    const x=mix(rideX,fromX,home)+input.steer*.50,z=mix(rideZ,fromZ,home);
    const turn=ride<.001?Math.PI:Math.atan2(reach+Math.PI*curvature*Math.cos(ride*Math.PI),15.2);
    const yaw=ride<.001?Math.PI:turn+Math.sin(ride*tau)*.14+input.steer*.20;
    const rise=seaEase(catchT,catchT+.065,p), wet=seaEase(.12,.23,p)*(1-seaEase(.89,.97,p));
    const carried=p<.16||p>.95;
    const pose:SeaPose=carried?'walk':p<catchT?'paddle':p<catchT+.065?'popUp':p<exit?'surf':fall&&p<exit+.075?'wipeout':p>.91?'walk':'breast';
    const drift=fall?seaEase(exit,exit+.12,p)*(1-seaEase(.82,.95,p)):0;
    const boardX=x+drift*.93,boardZ=z+drift*.55;
    const boardY=wave(boardX,boardZ)+.025;
    const slopeX=(wave(boardX+.15,boardZ)-wave(boardX-.15,boardZ))/.30,slopeZ=(wave(boardX,boardZ+.15)-wave(boardX,boardZ-.15))/.30;
    const bank=-(slopeX*Math.cos(yaw)-slopeZ*Math.sin(yaw))*.65+.16*Math.sin(ride*7+seed*.12)*Math.sin(ride*Math.PI)+input.steer*.10;
    const pitch=(slopeX*Math.sin(yaw)+slopeZ*Math.cos(yaw))*.75;
    const prop:NonNullable<SeaFrame['prop']>={kind:'surf',x:boardX,y:boardY,z:boardZ,yaw,pitch,bank,carried};
    const standing=pose==='surf'||pose==='popUp';
    const f=frame(x,mix(0,boardY+.07,wet),z,standing?yaw+Math.PI/2*rise:yaw,pose,p);
    f.bank=bank;f.pitch=pitch;f.motion=rise;f.failed=fall;
    if(pose==='wipeout'){const wipe=seaEase(exit,exit+.075,p);f.y=wave(x,z)-.23*Math.sin(wipe*Math.PI);f.bank=.9*Math.sin(wipe*Math.PI);f.pitch=.75*wipe;f.motion=wipe;}
    if(pose==='breast')f.y=mix(0,wave(x,z)-.05,wet);
    if(pose==='paddle')f.y=boardY+.12;
    if(carried){prop.y=.74;prop.bank=side*1.32;}
    f.splash=fall?Math.max(0,1-Math.abs(p-exit-.017)/.045):pose==='paddle'?.22:standing?.08+.12*Math.abs(bank):0;
    f.prop=prop;return f;
  }

  if (mode==='ski'||mode==='yacht') {
    const yacht=mode==='yacht', tandem=style===2&&!yacht, driver=tandem?leader:role;
    const dock=yacht?SEA_DOCK.yacht:SEA_DOCK.ski, lane=yacht||tandem?0:seaLane(driver);
    const coveStop=yacht&&style===1;
    const gate=coveStop?.57*seaEase(.13,.42,p)+.43*seaEase(.71,.84,p):seaEase(.13,.84,p);
    const turns=yacht?1:style===0?1:2;
    const stagger=!yacht&&style===3?(seed-50)*.00075*Math.sin(gate*Math.PI):0;
    const angle=(gate+stagger+(yacht?0:input.boost*.027))*tau*turns;
    const reach=18+(yacht?3:style===0?0:3);
    const x=dock[0]+lane*1.38-Math.sin(angle)*(yacht?9:5.1+lane*.65)-Math.sin(gate*Math.PI)*2.5+(yacht?0:input.steer*.45);
    const z=dock[1]-(1-Math.cos(angle))*reach*.50-Math.sin(gate*Math.PI)*(yacht?4:6);
    const travelYaw=Math.atan2(-Math.cos(angle)*(yacht?9:5.1),-.5*reach*Math.sin(angle));
    const departure=seaEase(0,.055,gate)*(1-seaEase(.945,1,gate));
    const yaw=yacht?Math.PI+departure*Math.atan2(Math.sin(travelYaw-Math.PI),Math.cos(travelYaw-Math.PI)):gate<.01||gate>.99?Math.PI:travelYaw+input.steer*.20;
    const water=wave(x,z), active=seaEase(.13,.21,p)*(1-seaEase(.75,.84,p)), bank=gate>.01&&gate<.99?(yacht?.045:.24)*Math.cos(angle)+(yacht?0:input.steer*.12):0;
    const deck=yacht?1.055:.50;
    const sideOffset=yacht?side*.61:0, foreOffset=yacht?-1.28:tandem&&role!==leader?-.57:.05;
    const boat:NonNullable<SeaFrame['prop']>={kind:yacht?'yacht':'ski',x,y:water,z,yaw,pitch:yacht?.055*Math.sin(seconds*2.9):(.045+active*(style===1||style===3?.085:.045))*Math.sin(seconds*(style===1||style===3?4.1:2.9))+.045*input.boost,bank};
    const seat=seaCraftPoint(boat,sideOffset,deck,foreOffset);
    const mount=seaEase(.02,.13,p)*(1-seaEase(.86,.99,p));
    const rideSeat=mount>.90;
    const pose=yacht?'yacht':tandem&&role!==leader?'passenger':'driver';
    const f=frame(mix(fromX,seat.x,mount),mix(0,seat.y,mount),mix(fromZ,seat.z,mount),rideSeat?yaw:Math.PI,rideSeat?pose:'walk',p);
    f.bank=bank*mount;f.pitch=boat.pitch*mount;
    f.prop=boat;
    f.wake=seaEase(.08,.21,p)*(1-seaEase(.75,.86,p))*(1+(yacht?0:input.boost*.35));
    if(coveStop)f.wake*=1-seaEase(.39,.42,p)+seaEase(.71,.75,p);
    f.splash=f.wake*(yacht?.16:.58);
    if(yacht){
      // Ease into the seat without switching from standing to a fully bent rig in a single frame.
      if(mount>.65&&mount<1){const seated=seaEase(.65,.98,mount);f.pose='yachtView';f.seatBlend=seated;f.yaw=Math.PI+seated*Math.atan2(Math.sin(yaw-Math.PI),Math.cos(yaw-Math.PI));}
      f.yachtPhase=mount<.90?(p<.5?'boarding':'return'):'cruise';
      const viewStart=style===0?.37:style===1?.24:.19,viewEnd=style===0?.51:style===1?.36:.29;
      // The aft lounge opens forward onto teak; do not cross the fixed windshield or helm.
      const view=seaEase(viewStart,viewStart+.045,p)*(1-seaEase(viewEnd-.045,viewEnd,p));
      if(view>0&&rideSeat){
        const q=seaCraftPoint(boat,side*.61,mix(deck,.89,view),mix(-1.28,-.48,view));
        Object.assign(f,q);f.pose='yachtView';f.seatBlend=1-view;f.yaw=yaw+side*.68*view;f.yachtPhase='view';
      }
      const drinkStart=style===0?.54:style===1?.73:.32,drinkEnd=style===0?.79:style===1?.83:.79;
      if(p>=drinkStart&&p<drinkEnd&&rideSeat){f.pose='yachtDrink';f.yachtPhase='drink';}
      if(coveStop&&p>=.435&&p<.70){
        // Aft platform and ladder, then a short swim behind the stationary vessel.
        const out=seaEase(.448,.475,p),down=seaEase(.475,.505,p),back=seaEase(.60,.625,p),up=seaEase(.655,.675,p);
        const swim=seaEase(.505,.54,p)*(1-seaEase(.60,.625,p));
        const returnSeat=seaEase(.675,.691,p),inward=seaEase(.691,.70,p),sideStep=seaEase(.435,.448,p)*(1-seaEase(.466,.475,p));
        const returnSide=seaEase(.675,.680,p)*(1-seaEase(.691,.70,p));
        const ladderX=side*.57;
        const localX=mix(ladderX,side*.93,swim)+side*.47*(sideStep+returnSide);
        const localZ=mix(mix(-1.28,-3.05,out),-5.0,swim);
        const deckY=mix(deck,.37,out);
        const seated=1-seaEase(.435,.448,p)+seaEase(.675,.70,p);
        const point=seaCraftPoint(boat,mix(mix(localX,side*.61,inward),side*.61,seated),mix(mix(Math.min(deckY,.89),deck,returnSeat),deck,seated),mix(mix(localZ,-1.28,returnSeat),-1.28,seated));
        const waterY=seaSurface(point.x,point.z,seconds)-.07;
        const immersion=down*(1-up);
        f.x=point.x;f.z=point.z;f.y=mix(point.y,waterY,immersion);
        f.pose=immersion>.98?'breast':down>0&&up<1?'yachtLadder':seated>0?'yachtView':'walk';
        if(f.pose==='yachtView')f.seatBlend=seated;
        f.motion=immersion;f.yaw=yaw+Math.PI*(seaEase(.435,.455,p)-back);f.pitch=boat.pitch*(1-immersion);f.bank=boat.bank*(1-immersion);
        f.yachtPhase=immersion>.98?'swim':f.pose==='yachtLadder'?'ladder':'view';
        f.splash=immersion>.98?.20+.15*Math.sin(seconds*4)**2:0;
      }
    }
    return f;
  }

  if(mode==='jump'){
    const c=SEA_CLIFF,lx=c.x+side*.43, edge=c.edge;
    const failed=seed<21,launch=.47,flight=1.24,land=launch+flight/seaAction(action).seconds;
    const prep=seaEase(.34,launch,p),approach=seaEase(0,.045,p),climb=seaEase(.045,.30,p),deck=seaEase(.30,.34,p);
    const t=clamp((p-launch)/(land-launch)),impactZ=c.waterZ-(style===5?.65:0);
    const impactX=lx+(failed?side*.45:0),impactY=wave(impactX,impactZ);
    const gravity=.5*9.81*flight*flight;
    let f:SeaFrame;
    if(p<launch){
      const z=mix(mix(mix(fromZ,c.land,approach),c.stairEnd,climb),edge,deck);
      const stairHeight=c.top*clamp((c.land-z)/(c.land-c.stairEnd));
      f=frame(mix(fromX,lx,approach),stairHeight,z,Math.PI,p<.34?'walk':'jumpPrep',p);f.motion=prep;
    }else if(p<land){
      const y=mix(c.top,impactY,t)+gravity*t*(1-t);
      f=frame(mix(lx,impactX,t),y,mix(edge,impactZ,t),Math.PI,'jump',p);
      f.motion=t;f.failed=failed;
      const spin=seaEase(.02,.98,t);
      f.pitch=failed?.95*spin:style===1?Math.PI*.88*spin:style===3?tau*spin:style===4?-tau*spin:style===2?.22*Math.sin(t*Math.PI):style===5?.48*Math.sin(t*Math.PI):0;
      f.bank=failed?.70*Math.sin(t*Math.PI*.65):.04*Math.sin(t*Math.PI);
    }else{
      // Move outside the rock footprint before swimming shoreward.
      const rise=seaEase(land,.65,p),around=seaEase(.66,.79,p),shoreward=seaEase(.79,.92,p),returnWalk=seaEase(.92,1,p);
      const safeX=c.returnX,shoreZ=c.returnZ;
      const x=mix(mix(impactX,safeX,around),fromX,returnWalk),z=mix(mix(impactZ,shoreZ,shoreward),fromZ,returnWalk);
      const sink=Math.sin(rise*Math.PI)*.68;
      const dry=seaEase(seaShore(x)-.35,seaShore(x)+1.2,z);
      const y=mix(wave(x,z)-sink,0,dry);
      const yaw=Math.PI-Math.PI/2*seaEase(land,.68,p)-Math.PI/2*seaEase(.775,.805,p)-Math.PI/2*seaEase(.90,.945,p);
      f=frame(x,y,z,yaw,p<.66?'jumpRecover':dry<.75?'breast':'walk',p);
      f.motion=rise;f.failed=failed;
      f.pitch=failed?.95:style===1?Math.PI*.88:0;f.bank=failed?.70*Math.sin(Math.PI*.65)*(1-rise):0;
      f.splash=Math.max(0,1-(p-land)/.055)*(failed?1.45:style===2?1.65:style===1?.65:1);
    }
    return f;
  }

  if (['sun','prone','turn'].includes(mode)){
    const blend=seaEase(.035,.13,p)*(1-seaEase(.86,.98,p));
    return frame(mix(fromX,site.x+side*.73,blend),.76*blend,mix(fromZ,site.z+.83,blend),mode==='prone'?Math.PI:0,blend>.9?mode as SeaPose:'walk',p);
  }
  if(mode==='walk'){
    const x=fromX+12.1*Math.sin(p*Math.PI)**2;
    return frame(x,0,fromZ+.63*Math.sin(p*Math.PI),p<.5?Math.PI/2:-Math.PI/2,'walk',p);
  }
  if(mode==='sand'||mode==='shell'||mode==='cream'){
    const f=frame(site.x+side*(mode==='sand'?1.10:.78),0,site.z+(mode==='cream'?.87:.42),side<0?Math.PI/2:-Math.PI/2,mode==='cream'?'cream':'kneel',p);f.motion=mode==='sand'?1:mode==='shell'?2:0;return f;
  }
  if(mode==='volley'){
    const t=p*VOLLEY_SECONDS,match=volleyMatch(seed),v=volleyPlayer(match,role,t),ball=volleyBall(match,t);
    const blend=seaEase(0,.035,p)*(1-seaEase(.94,1,p));
    const f=frame(mix(fromX,site.x+v.x,blend),v.jump*blend,mix(fromZ,site.z+v.z,blend),side<0?Math.PI/2:-Math.PI/2,blend>.98?'volley':'walk',p);
    f.motion=v.gait;f.volley={kind:v.kind,hit:v.hit,score:v.score,contact:v.contact?{x:site.x+v.contact.x,y:v.contact.y,z:site.z+v.contact.z}:undefined,ball:ball?{...ball,x:site.x+ball.x,z:site.z+ball.z}:undefined};return f;
  }
  return null;
}
