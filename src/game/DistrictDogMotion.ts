import { MathUtils } from 'three';
import type { DogWalkPhase } from '../shared/districtDogWalk';

const smooth = MathUtils.smoothstep;
const envelope = (t:number, enter:number, peak:number, release:number, end:number) =>
  smooth(t,enter,peak)*(1-smooth(t,release,end));

const firstStroke=.17;
const strokePeriod=.46;
const strokeCount=5;
const strikeAt=.21;

export function districtDogMotion(phase:DogWalkPhase,seconds:number,side:number,ownerYaw:number) {
  const attention=phase==='clip'?envelope(seconds,0,.24,1.65,2.50)
    :phase==='resume'?envelope(seconds,0,.23,.55,1.05):0;
  const notice=phase==='notice'?envelope(seconds,0,.32,1.06,1.45):0;
  const sniff=phase==='sniff'?envelope(seconds,0,.38,1.95,2.40):0;
  const inhale=sniff*Math.max(0,Math.sin(seconds*18.5));
  const sweep=sniff*Math.sin(seconds*5.1);
  const mark=phase==='mark'?envelope(seconds,.14,.95,3.54,4.40):0;
  const transfer=phase==='mark'?envelope(seconds,0,.46,3.82,4.45):0;
  const scratch=phase==='scratch'?envelope(seconds,0,.22,2.14,2.50):0;
  const stroke=phase==='scratch'?Math.floor((seconds-firstStroke)/strokePeriod):-1;
  const sweeping=stroke>=0&&stroke<strokeCount;
  const strokeTime=sweeping?seconds-firstStroke-stroke*strokePeriod:0;
  const strikeSide=(stroke%2===0?side:-side) as 1|-1;
  const swing=sweeping?strokeTime/strokePeriod:0;
  const sweepBack=smooth(swing,.36,.78);
  const reach=smooth(swing,0,.32)*(1-smooth(swing,.72,1));
  const rakeZ=sweeping?(.122-.259*sweepBack)*reach:0;
  const rakeY=sweeping?(Math.sin(Math.PI*smooth(swing,0,.39))*.089+
    Math.sin(Math.PI*smooth(swing,.81,1))*.034)*reach:0;
  const sprayTime=sweeping?strokeTime-strikeAt:-1;
  const spring=attention*Math.sin(seconds*(phase==='clip'?11.8:8.6));
  const bright=attention*(.48+.52*Math.abs(spring));
  const look=MathUtils.clamp(ownerYaw,-.62,.62)*attention;
  return {
    mark,markSide:side,scratch,
    headHeight:.31*sniff+.039*inhale+.057*notice+.025*scratch-.045*bright,
    headForward:.152*sniff+.029*inhale+.04*notice,
    headPitch:.62*sniff+.067*inhale+.26*notice+.14*scratch-.27*attention,
    headYaw:.19*sweep+.13*side*notice+look,
    headRoll:.08*sweep+.095*bright*side,
    chestPitch:.15*sniff+.060*scratch-.085*spring,
    hipRoll:-.145*side*transfer+.074*strikeSide*scratch*Math.sin(Math.PI*swing)+.047*spring,
    hipShift:-.078*side*transfer+.025*spring,
    tailWeight:.09*notice-.14*sniff-.10*mark+.26*scratch+.38*attention,
    tailTempo:4.7*scratch+6.6*attention,
    ear:.22*attention+.12*notice-.12*sniff,
    jaw:.025*bright,
    prance:spring*.068,
    rakeZ,rakeY,sweeping,strikeSide,sprayTime,
  };
}
