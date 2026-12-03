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

export type SeaPose = 'walk'|'stand'|'breast'|'crawl'|'float'|'duck'|'splash'|'paddle'|'surf'|'wipeout'|'driver'|'passenger'|'jump'|'dive'|'yacht'|'sun'|'prone'|'turn'|'volley'|'kneel'|'cream';
export type SeaFrame = {
  x: number; y: number; z: number; yaw: number; pitch: number; bank: number;
  pose: SeaPose; splash: number; wake: number; underwater: boolean; progress: number;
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
export const SEA_CLIFF = { x: 24.0, land: 6.85, edge: -.35, top: 4.05, waterX: 24, waterZ: -4.65 };
export const SEA_DOCK = { ski: [13, 1.15], yacht: [19, -.58] } as const;

export function isSeaWet(action: SeaAction) {
  return ['wade','breast','crawl','float','duck','splash','surf','ski','jump','snorkel','dive','yacht','shower'].includes(seaAction(action).mode);
}
export function seaMotion(action:SeaAction,role:CharacterId,progress:number,seconds:number,seed=50,paired=false,leader:CharacterId='vlad'):SeaFrame|null {
  const { mode,facility,style=0 } = seaAction(action), p=clamp(progress);
  const site=SEA_SITES[facility], side=seaLane(role), wave=(x:number,z:number)=>seaSurface(x,z,seconds);
  const fromX=site.x+side*.54, fromZ=seaApproach(facility).z;

  if (['wade','breast','crawl','float','duck','splash','snorkel','dive'].includes(mode)) {
    const deep=mode==='dive'||mode==='snorkel', gait=mode==='wade';
    const dive=mode==='dive', entry=Math.min(seaEase(0,.23,p),1-seaEase(.78,1,p));
    const sweep=Math.sin(seaEase(.20,.80,p)*tau);
    const x=fromX+sweep*(deep?3.15:mode==='splash'?0:2.55);
    const z=mix(fromZ,(gait?seaShore(x)-1.4:deep?-11.6:-4.8)+(paired?side*.47:0),entry);
    const bottom=seaFloor(x,z), wet=seaEase(.20,.98,entry);
    const y=gait?mix(0,Math.max(-.71,bottom),entry):mix(0,wave(x,z)+(mode==='float'?.075:-.07),wet);
    let pose:SeaPose=mode==='snorkel'?'crawl':mode==='wade'?'walk':mode as SeaPose;
    if(!gait&&entry<.30)pose='walk';
    const f=frame(x,y,z,entry<.55?(p<.5?Math.PI:0):Math.atan2(Math.cos(seaEase(.20,.80,p)*tau),-.14),pose,p);
    if(mode==='splash')f.yaw=side<0?Math.PI/2:-Math.PI/2;
    if(dive||mode==='duck'){
      const depth=(dive?2.16:.78)*seaEase(.23,.38,p)*(1-seaEase(.67,.81,p));
      f.y-=depth;f.underwater=dive&&depth>.85;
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
    const paddle=seaEase(.16,.43,p);
    const ride=seaEase(catchT,exit,p), home=seaEase(exit,1,p);
    const x=site.x+lane+ride*(style===2?9.5:7.3)+Math.sin(ride*Math.PI)*((seed%7)-3)*.65-home*(ride*(style===2?9.5:7.3));
    const z=mix(mix(fromZ,-13-side*.28,paddle),fall?.1:2.8,ride);
    const zBack=mix(z,fromZ,home), yaw=ride<.01?Math.PI:Math.atan2(7.5,15.2)+Math.sin(ride*tau)*.18;
    const crest=(style===2?.66:.43)*Math.sin(ride*Math.PI);
    const surfY=wave(x,zBack)+crest;
    const rise=seaEase(catchT,catchT+.06,p);
    const entry=seaEase(.08,.26,p);
    const landed=seaEase(exit,.97,p), inWater=entry*(1-landed);
    const pose:SeaPose=p<.19||p>.93?'walk':p<catchT+.045?'paddle':p<exit?'surf':fall&&p<exit+.09?'wipeout':'breast';
    const f=frame(x,mix(0,surfY+(.11*rise-.18*(1-rise)),inWater),zBack,yaw,pose,p);
    f.bank=.22*Math.sin(ride*7+seed*.12)*(1-landed);
    f.pitch=.09*Math.sin(p*29);
    f.splash=fall?Math.max(0,1-Math.abs(p-exit)/.045):paddle*.20;
    f.prop={kind:'surf',x,y:p<.19?.73:surfY+.04,z:zBack,yaw,pitch:f.pitch,bank:f.bank,carried:p<.19||p>.93};
    if(f.prop.carried){f.prop.x+=side*.40;f.prop.y=.74;f.prop.bank=side*1.32;}
    return f;
  }

  if (mode==='ski'||mode==='yacht') {
    const yacht=mode==='yacht', tandem=style===2&&!yacht, driver=tandem?leader:role;
    const dock=yacht?SEA_DOCK.yacht:SEA_DOCK.ski, lane=yacht||tandem?0:seaLane(driver);
    const coveStop=yacht&&style===1;
    const gate=coveStop?.57*seaEase(.13,.46,p)+.43*seaEase(.62,.84,p):seaEase(.13,.84,p);
    const turns=yacht?1:style===0?1:2;
    const stagger=!yacht&&style===3?(seed-50)*.00075*Math.sin(gate*Math.PI):0;
    const angle=(gate+stagger)*tau*turns;
    const reach=18+(yacht?3:style===0?0:3);
    const x=dock[0]+lane*1.38-Math.sin(angle)*(yacht?9:5.1+lane*.65)-Math.sin(gate*Math.PI)*2.5;
    const z=dock[1]-(1-Math.cos(angle))*reach*.50-Math.sin(gate*Math.PI)*(yacht?4:6);
    const yaw=gate<.01||gate>.99?Math.PI:Math.atan2(-Math.cos(angle)*(yacht?9:5.1),-.5*reach*Math.sin(angle));
    const water=wave(x,z), bank=gate>.01&&gate<.99?(yacht?.045:.24)*Math.cos(angle):0;
    const deck=yacht?1.055:.50;
    const sideOffset=yacht?side*.61:0, foreOffset=yacht?-1.28:tandem&&role!==leader?-.57:.05;
    const boat:NonNullable<SeaFrame['prop']>={kind:yacht?'yacht':'ski',x,y:water,z,yaw,pitch:.055*Math.sin(seconds*2.9),bank};
    const seat=seaCraftPoint(boat,sideOffset,deck,foreOffset);
    const mount=seaEase(.02,.13,p)*(1-seaEase(.86,.99,p));
    const rideSeat=mount>.90;
    const pose=yacht?'yacht':tandem&&role!==leader?'passenger':'driver';
    const f=frame(mix(fromX,seat.x,mount),mix(0,seat.y,mount),mix(fromZ,seat.z,mount),rideSeat?yaw:Math.PI,rideSeat?pose:'walk',p);
    f.bank=bank*mount;f.pitch=boat.pitch*mount;
    f.prop=boat;
    f.wake=seaEase(.08,.21,p)*(1-seaEase(.75,.86,p));
    if(coveStop)f.wake*=1-seaEase(.42,.46,p)+seaEase(.62,.67,p);
    f.splash=f.wake*(yacht?.16:.58);
    return f;
  }

  if(mode==='jump'){
    const c=SEA_CLIFF, top=seaEase(.00,.32,p), prep=seaEase(.32,.43,p);
    const launch=.46, end=.54, airtime=clamp((p-launch)/(end-launch));
    const lx=c.x+side*.43, edge=c.edge, targetZ=c.waterZ-(style===5?.65:0);
    const waveAtImpact=wave(lx,targetZ);
    const z= p<launch?mix(fromZ,edge,Math.min(1,top*.91+prep*.09)):mix(edge,targetZ,airtime);
    const swimOut=seaEase(.65,.97,p);
    const returnX=lx-4.1*Math.sin(swimOut*Math.PI);
    const bottomY=wave(returnX,z)-.46;
    const y=p<launch?c.top*top:p<end?
      mix(c.top,waveAtImpact,airtime)+3.90*airtime*(1-airtime):
      mix(bottomY-1.11*Math.sin(seaEase(end,.68,p)*Math.PI),0,seaEase(.84,.99,p));
    const f=frame(p<end?mix(fromX,lx,top):returnX,y,p<end?z:mix(targetZ,fromZ,swimOut),p>.61?0:Math.PI,
      p<.35||p>.92?'walk':p<end?'jump':'breast',p);
    f.pitch=(p<launch?.10*prep:
      style===1?-Math.PI*.61*seaEase(.08,.84,airtime):
      style===3?-tau*seaEase(.05,.96,airtime):
      style===4?tau*seaEase(.05,.96,airtime):
      style===2?-.67*Math.sin(airtime*Math.PI):-.26*airtime)*(p<end?1:0);
    f.bank=seed<21?.48*Math.sin(airtime*Math.PI*1.4)*(p<end?1:0):0;
    f.splash=Math.max(0,1-Math.abs(p-end-.015)/.05)*(style===2?1.4:style===1?.59:1);
    return f;
  }

  if (['sun','prone','turn'].includes(mode)){
    const blend=seaEase(.035,.13,p)*(1-seaEase(.86,.98,p));
    return frame(mix(fromX,site.x+side*.74,blend),.49*blend,mix(fromZ,site.z+.64,blend),mode==='prone'?Math.PI:0,blend>.9?mode as SeaPose:'walk',p);
  }
  if(mode==='walk'){
    const x=fromX+12.1*Math.sin(p*Math.PI)**2;
    return frame(x,0,fromZ+.63*Math.sin(p*Math.PI),p<.5?Math.PI/2:-Math.PI/2,'walk',p);
  }
  if(mode==='sand'||mode==='shell'||mode==='cream'){
    return frame(site.x+side*.78,0,site.z+(mode==='cream'?.87:.42),side<0?Math.PI/2:-Math.PI/2,mode==='cream'?'cream':'kneel',p);
  }
  if(mode==='volley'){
    const hit=clamp(Math.sin(p*31.4+side*1.57));
    return frame(site.x+side*(2.44+.42*Math.cos(p*21)),.38*hit**3,site.z+.8*Math.sin(p*31+side*.6),side<0?Math.PI/2:-Math.PI/2,'volley',p);
  }
  return null;
}
