import * as THREE from 'three';
import type {CharacterRig,Pivots} from './CharacterArt';
import {seaEase,type SeaFrame} from '../shared/seaMotion';

const damp=(from:number,to:number)=>(from+to*3)/4;

export function poseSeaResident(figure:THREE.Object3D, rig:CharacterRig, body:Pivots, frame:SeaFrame, seconds:number, style=0){
  if(frame.pose==='walk'||frame.pose==='stand')return;
  const beat=seconds*3.1, p=frame.progress, m=frame.motion??0;
  const dive=frame.pose==='dive'||frame.pose==='duck', diving=frame.pose==='dive';
  const swim=frame.pose==='breast'||frame.pose==='crawl'||frame.pose==='paddle'||dive;
  const back=frame.pose==='float'||frame.pose==='sun'||frame.pose==='turn';
  const front=frame.pose==='prone';
  const rolling=frame.pose==='turn'?seaEase(.41,.59,p):0;
  let tilt=swim||front?Math.PI*.50:back?-Math.PI*.50:0;
  if(diving)tilt+=frame.pitch;
  if(frame.pose==='wipeout')tilt=.60+frame.pitch;
  if(frame.pose==='popUp')tilt=Math.PI*.5*(1-m);
  if(frame.pose==='jumpRecover')tilt=THREE.MathUtils.lerp(frame.pitch,Math.PI*.5,m);
  if(frame.pose==='jump'||frame.pose==='driver'||frame.pose==='passenger'||frame.pose==='yacht'||frame.pose==='yachtDrink'||frame.pose==='yachtView'||frame.pose==='yachtLadder')tilt=frame.pitch;
  if(frame.pose==='turn')tilt=-Math.PI*.5;
  figure.rotation.y=0;
  figure.rotation.x=tilt;
  figure.rotation.z=frame.bank+(swim?.045*Math.sin(beat):back?.019*Math.cos(beat*.41):0);
  if(frame.pose==='turn')figure.rotateY(Math.PI*rolling);
  if(frame.pose==='surf'||frame.pose==='popUp') {figure.rotation.x+=frame.bank;figure.rotation.z=-frame.pitch;}
  if(frame.pose==='jumpPrep')figure.position.y-=.13*Math.sin(m*Math.PI);
  if(frame.pose==='jump'||frame.pose==='jumpRecover'){const pivot=new THREE.Vector3(0,rig.waistY*.90,0);const shift=pivot.clone().sub(pivot.clone().applyQuaternion(figure.quaternion));figure.position.addScaledVector(shift,frame.pose==='jump'?1:1-m);}
  const arms=[body.leftArm,body.rightArm],legs=[body.leftLeg,body.rightLeg];
  for(let i=0;i<2;i++){
    const side=i?1:-1, alternation=beat+i*Math.PI, kick=Math.sin(alternation*1.72);
    let arm=-.04, spread=.11, elbow=-.10, leg=0, knee=.045, ankle=0;
    if(swim){
      if(frame.pose==='breast'){
        arm=-1.52-1.09*Math.cos(beat);spread=.26+.94*Math.max(0,Math.sin(beat));elbow=-.18-1.22*Math.max(0,Math.sin(beat-.35));
        leg=-.24*Math.max(0,-Math.cos(beat));knee=.18+.86*(.5+.5*Math.sin(beat-1.8))**3;
      }else if(diving){
        const inspect=frame.motion??0;arm=THREE.MathUtils.lerp(-1.98+.30*Math.sin(alternation*.52),i?-1.42:-.62,inspect);spread=.26+.20*inspect;elbow=-.37-.19*Math.sin(alternation)-.40*inspect;leg=.19*kick*(1-.65*inspect);knee=.17+.38*Math.max(0,-kick)*(1-.65*inspect);
      }else{
        const stroke=frame.pose==='paddle'?alternation*.84:alternation;
        arm=-1.12-1.62*Math.cos(stroke);spread=.26+.35*Math.max(0,Math.sin(stroke));elbow=-.23-1.03*Math.max(0,Math.sin(stroke-.32));
        leg=(frame.pose==='paddle'?.055:.19)*kick;knee=.16+.36*Math.max(0,-kick);
      }
      ankle=-.17;
    }else if(frame.pose==='float'){
      arm=-.37-.29*Math.sin(alternation*.62);spread=.47+.22*Math.cos(alternation);elbow=-.28-.30*Math.max(0,Math.sin(alternation));
      leg=.08*kick;knee=.14+.25*Math.max(0,-kick);
    }else if(back||front){
      arm=front||rolling>.8?-2.02-.11*Math.sin(beat*.36):-.53-.27*Math.sin(alternation*.41);
      spread=.29+.21*Math.sin(p*13+i);
      elbow=front||rolling>.8?-.79:-.44-.14*Math.sin(alternation*.55);
      leg=.08*Math.sin(alternation*.41);knee=.07+.14*Math.max(0,Math.sin(alternation*.39));
    }else if(frame.pose==='surf'||frame.pose==='popUp'){
      arm=-.62-side*frame.bank*.84+.22*Math.sin(alternation*.67);spread=.99+.27*Math.cos(beat*.59);elbow=-.45-.17*Math.sin(alternation);
      leg=-.36+.20*side*frame.bank;knee=.61-.20*side*frame.bank;ankle=-leg-knee;legs[i].rotation.z=side*.24;
      if(frame.pose==='popUp'){arm=THREE.MathUtils.lerp(-1.75,arm,m);elbow=THREE.MathUtils.lerp(-.95,elbow,m);spread=THREE.MathUtils.lerp(.18,spread,m);leg=THREE.MathUtils.lerp(-1.15,leg,m);knee=THREE.MathUtils.lerp(1.75,knee,m);ankle=-leg-knee;}
    }else if(frame.pose==='driver'||frame.pose==='passenger'||frame.pose==='yacht'||frame.pose==='yachtDrink'){
      arm=frame.pose==='driver'?-1.03:frame.pose==='passenger'?-.70:-.27;
      spread=frame.pose==='driver'?.39:.16;elbow=frame.pose==='driver'?-.63:-.54;
      leg=-1.18;knee=1.09;ankle=-.11;legs[i].rotation.z=side*(frame.pose.startsWith('yacht')?.10:.25);
      if(frame.pose.startsWith('yacht')){arm=-.31-.10*Math.sin(alternation*.35);elbow=-.63-.15*Math.sin(alternation*.30);}
    }else if(frame.pose==='yachtView'){
      const seated=frame.seatBlend??0;
      arm=THREE.MathUtils.lerp(-.32-.12*Math.sin(alternation*.45),-.31-.10*Math.sin(alternation*.35),seated);elbow=THREE.MathUtils.lerp(-.32,-.63-.15*Math.sin(alternation*.30),seated);spread=THREE.MathUtils.lerp(.14,.16,seated);leg=THREE.MathUtils.lerp(-.035,-1.18,seated);knee=THREE.MathUtils.lerp(.08,1.09,seated);ankle=-.11*seated;legs[i].rotation.z=side*.10*seated;
    }else if(frame.pose==='yachtLadder'){
      arm=-2.05+.22*Math.sin(alternation);elbow=-.75;spread=.20;leg=-.33+.27*Math.sin(alternation);knee=.50+.28*Math.sin(alternation);
    }else if(frame.pose==='jumpPrep'){
      const crouch=Math.sin(m*Math.PI);
      arm=.76*crouch-1.08*m;spread=.10+.13*m;elbow=-.30-.26*crouch;
      leg=-.43*crouch;knee=.82*crouch;ankle=-leg-knee;
      if(style===5){leg+=side*.24*crouch;knee+=side*.22*crouch;}
    }else if(frame.pose==='jump'){
      const tuck=style===2||style===3||style===4,held=seaEase(.05,.35,m)*(1-seaEase(style===2?.88:.68,.98,m));
      arm=style===1?-2.96:tuck?-1.15-.36*held:-.12-.45*Math.sin(m*Math.PI);
      spread=style===1?.075:tuck?.25:.12;elbow=style===1?-.06:tuck?-1.40*held:-.20;
      leg=tuck?-1.62*held:style===5?.23*side*(1-m):0;knee=tuck?2.16*held:.08;
      ankle=style===1?-.22:0;
      if(frame.failed){arm=-1.05+side*.7*Math.sin(m*9);spread=.83;elbow=-.74;leg=side*.34;knee=.48+side*.19;}
    }else if(frame.pose==='wipeout'||frame.pose==='jumpRecover'){
      arm=-.75-1.15*Math.sin(beat+side*.9);spread=.36+.43*Math.abs(Math.sin(beat));elbow=-.65;
      leg=.34*kick;knee=.42+.35*Math.max(0,-kick);
      if(frame.pose==='jumpRecover'&&style===1&&!frame.failed){arm=THREE.MathUtils.lerp(-2.96,arm,m);spread=THREE.MathUtils.lerp(.075,spread,m);elbow=THREE.MathUtils.lerp(-.06,elbow,m);leg*=m;knee*=m;}
    }else if(frame.pose==='splash'){
      arm=-.63-.85*Math.max(0,Math.sin(beat));spread=.27;elbow=-.50+.29*Math.sin(beat);
      leg=-.16;knee=.31;
    }else if(frame.pose==='volley'){
      const hit=frame.volley?.hit??0,k=frame.volley?.kind;
      arm=-.56+.18*kick*m;spread=.25;elbow=-.58;leg=-.17+.28*kick*m;knee=.30+.30*Math.max(0,-kick)*m;ankle=-.08*kick*m;
      if(k==='receive'||k==='miss'){arm=-.82-.36*hit;spread=.065;elbow=-.08;leg=-.33-.22*hit;knee=.65+.35*hit;}
      else if(k==='set'||k==='block'){arm=-.68-2.12*hit;spread=.18;elbow=-.68+.46*hit;leg=-.27*(1-hit);knee=.50*(1-hit);}
      else if(k==='serve'||k==='spike'){arm=i?-1.15-1.65*hit:-.50-.7*hit;spread=i?.40:.22;elbow=i?-.78+.63*hit:-.50;leg=-.25*(1-hit);knee=.45*(1-hit);}
      else if(k==='celebrate'){arm=-.65-1.9*hit;spread=.48;elbow=-.58;}
      else if(k==='react'){arm=-.42-.35*hit;spread=.18;elbow=-.83;}
      legs[i].rotation.z=side*(.14+.09*m);
    }else if(frame.pose==='kneel'||frame.pose==='cream'){
      arm=-.89+.37*Math.sin(alternation*.78);spread=.12;elbow=-.61-.40*Math.max(0,Math.sin(alternation));
      leg=-.96;knee=1.57;ankle=-leg-knee;
      if(frame.pose==='kneel'&&m===1){const scoop=.5+.5*Math.sin(beat*.66);arm=-.82-.55*scoop;elbow=-.30-.83*scoop;spread=.17+side*.035;}
      if(frame.pose==='kneel'&&m===2){const examine=seaEase(.58,.73,p);arm=i?-1.35+.68*(1-examine):-.72;elbow=i?-.35-1.03*examine:-.52;}
    }
    arms[i].rotation.set(arm,0,side*spread);
    rig.elbows[i].rotation.x=elbow;
    legs[i].rotation.x=leg;
    if(!['surf','popUp','driver','passenger','yacht','yachtDrink','yachtView','volley'].includes(frame.pose))legs[i].rotation.z=0;
    rig.knees[i].rotation.x=knee;
    rig.ankles[i].rotation.x=ankle;
  }
  rig.chest.rotation.x=frame.pose==='surf'?.20:frame.pose==='driver'?.17:frame.pose==='kneel'?.34:frame.pose==='cream'?.23:0;
  rig.chest.rotation.z=swim?Math.sin(beat*.63)*.09:frame.bank*.45;
  rig.head.rotation.x=swim&&!diving?-.34:diving?-.22+.27*(frame.motion??0):frame.pose==='kneel'?.28:damp(rig.head.rotation.x,0);
  if(frame.pose==='yachtView'||frame.pose==='yacht'||frame.pose==='yachtDrink')rig.head.rotation.y=.23*Math.sin(seconds*.58);
  // Plant the soles on sand after bending knees; otherwise a standing root leaves the crouch suspended.
  if((frame.pose==='kneel'||frame.pose==='cream')&&figure.parent){
    figure.updateWorldMatrix(true,true);
    const sole=new THREE.Vector3();let lowest=Infinity;
    for(const ankle of rig.ankles){sole.set(0,-.045,.055);ankle.localToWorld(sole);figure.parent.worldToLocal(sole);lowest=Math.min(lowest,sole.y);}
    if(Number.isFinite(lowest))figure.position.y-=lowest;
    figure.updateWorldMatrix(true,true);
  }
}
