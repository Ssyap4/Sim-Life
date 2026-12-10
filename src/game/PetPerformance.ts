import {MathUtils} from 'three';
import type {PetIdleGesture} from './PetIdle';
import type {PetId} from '../shared/pets';

/** Local, additive performance channels. No root translation, timers, rewards
 * or world events. Four legs are ordered FL, HL, FR, HR. */
export type PetPerformance={
 y:number;z:number;pitch:number;roll:number;flight:number;headPitch:number;headYaw:number;headRoll:number;
 headDrop:number;jaw:number;spine:number;tail:number;ear:number;eye:number;groomContact:number;tongue:number;
 pawY:number[];pawZ:number[];pawPitch:number[];knee:number[];
};
export const newPetPerformance=():PetPerformance=>({
 y:0,z:0,pitch:0,roll:0,flight:0,headPitch:0,headYaw:0,headRoll:0,headDrop:0,jaw:0,spine:0,tail:0,ear:0,eye:0,groomContact:0,tongue:0,
 pawY:[0,0,0,0],pawZ:[0,0,0,0],pawPitch:[0,0,0,0],knee:[0,0,0,0],
});
export const PET_PERFORMANCES={
 verdell:['shake','yawn','sitLook','backStretch','earScratch','pawLick','downRest','sniffSweep','lookBack','dogBounce','headTilt','pawOffer','dogPrance','scentCheck','dogPlayTap','dogDig','dogRearStretch','dogNoseLick','dogFrontStretch','dogPlayFeint','dogHappyDance','dogOwnerPaw'],
 simba:['yawn','faceWash','arch','knead','stalk','earScratch','lookBack','sideStretch','pawLick','catBound','catBat','catListen','catLoaf','catReach','catPlayPaw','catChinRub','catRearStretch','catPawInspect','catTailCheck','catAmbush','catOwnerRub'],
} as const satisfies Record<PetId,readonly PetIdleGesture[]>;
const ease=(t:number,a:number,b:number)=>MathUtils.smoothstep(t,a,b);
const window=(t:number,a:number,b:number,c:number,d:number)=>ease(t,a,b)*(1-ease(t,c,d));
export function samplePetPerformance(p:PetPerformance,id:PetId,gesture:PetIdleGesture|null,t:number,w:number):PetPerformance{
 p.y=p.z=p.pitch=p.roll=p.flight=p.headPitch=p.headYaw=p.headRoll=p.headDrop=p.jaw=p.spine=p.tail=p.ear=p.eye=p.groomContact=p.tongue=0;
 p.pawY.fill(0);p.pawZ.fill(0);p.pawPitch.fill(0);p.knee.fill(0);
 if(!gesture||w<=0)return p;
 const dog=id==='verdell',beat=Math.sin(t*7),front=[0,2],hind=[1,3];
 const fold=(legs:number[],v:number)=>{for(const i of legs){p.pawY[i]+=v*.11;p.knee[i]+=v*.58;p.pawPitch[i]-=v*.38;}};
 switch(gesture){
 case 'dogHappyDance': {
  const a=window(t,.12,.45,2.50,3.10)*w;
  const phase=t*9,beat=Math.max(0,Math.sin(phase));
  p.y=.025*a*beat;p.roll=.095*a*Math.sin(phase);
  p.headYaw=.19*a*Math.sin(t*4);p.headPitch=-.12*a;p.tail=.56*a*Math.sin(t*14);
  for(const i of front){const k=Math.max(0,Math.sin(phase+(i===2?Math.PI:0)));p.pawY[i]=.11*a*k;p.pawZ[i]=.085*a*k;p.knee[i]=.42*a*k;}
  break;
 }
 case 'dogOwnerPaw': {
  const a=window(t,.15,.68,2.25,3.10)*w;
  const lift=window(t,.55,.90,1.85,2.55)*a;
  p.y=-.025*a;p.roll=.07*lift;p.headPitch=-.24*a;p.headRoll=.13*a;
  p.pawY[0]=.23*lift;p.pawZ[0]=.13*lift;p.pawPitch[0]=-.56*lift;p.knee[0]=.47*lift;
  p.tail=.45*a*Math.sin(t*11);break;
 }
 case 'catOwnerRub': {
  const a=window(t,.15,.65,2.45,3.10)*w;
  p.headYaw=.34*a*Math.sin(t*2);p.headRoll=.22*a;p.headPitch=.10*a;
  p.roll=.07*a;p.spine=.08*a;p.tail=.24*a*Math.sin(t*3);p.eye=.45*a;
  break;
 }
 case 'dogPlayFeint': {
  const ready=window(t,.12,.43,.85,1.10)*w;
  const hop=window(t,1.05,1.23,1.40,1.63)*w;
  const settle=window(t,1.48,1.65,1.94,2.25)*w;
  p.y=-.065*ready+.14*hop-.045*settle;p.flight=.14*hop;
  p.pitch=.18*ready-.14*hop;p.roll=.13*hop;
  p.headPitch=.18*ready-.18*hop;p.headYaw=.32*ready;
  for(const i of front){p.pawZ[i]=.15*ready;p.pawY[i]=.09*hop;p.knee[i]=.40*hop;}
  for(const i of hind){p.pawY[i]=.08*hop;p.knee[i]=.28*hop;}
  p.tail=.55*w*Math.sin(t*11);break;
 }
 case 'catAmbush': {
  const crouch=window(t,.15,.65,1.65,1.90)*w;
  const leap=window(t,1.78,1.97,2.08,2.30)*w;
  const land=window(t,2.18,2.36,2.48,2.78)*w;
  p.y=-.105*crouch+.16*leap-.055*land;p.flight=.16*leap;
  p.pitch=.11*crouch-.14*leap+.11*land;
  p.headDrop=.075*crouch;p.headPitch=.24*crouch;
  p.spine=.12*crouch;p.roll=.045*crouch*Math.sin(t*13);
  for(const i of front){p.pawZ[i]=.10*crouch+.16*leap;p.pawY[i]=.09*leap;p.pawPitch[i]=-.36*leap;}
  for(const i of hind){p.pawZ[i]=.055*crouch;p.pawY[i]=.06*leap;}
  p.tail=.35*crouch*Math.sin(t*9);p.eye=.18*crouch;break;
 }
 case 'dogNoseLick': {
  const look=window(t,.12,.65,2.38,3.10)*w;
  const lick=window(t,.75,.9,1.05,1.22)+window(t,1.65,1.8,1.95,2.12);
  p.headPitch=-.19*look+.15*look*lick;p.jaw=.045*look*lick;p.tongue=look*lick;
  p.headYaw=.12*look*Math.sin(t*2);p.eye=.32*look*lick;
  p.ear=.12*look;p.tail=.17*look*Math.sin(t*6);break;
 }
 case 'dogFrontStretch': {
  const a=window(t,.18,.82,2.16,3.13)*w;
  // Forequarters descend while the rump stays high, then push back up.
  p.y=-.095*a;p.pitch=.27*a;p.headPitch=.14*a;p.headDrop=.075*a;
  for(const i of front){p.pawZ[i]=.23*a;p.pawY[i]=.065*a;p.pawPitch[i]=-.48*a;p.knee[i]=.38*a;}
  for(const i of hind){p.pawZ[i]=-.075*a;p.pawPitch[i]=.12*a;}
  p.tail=.16*a*Math.sin(t*3);break;
 }
 case 'catPawInspect': {
  const a=window(t,.18,.74,2.20,3.08)*w;
  p.y=-.045*a;p.headPitch=.30*a;p.headDrop=.06*a;p.headYaw=.16*a;
  p.pawY[2]=.23*a;p.pawZ[2]=.16*a;p.pawPitch[2]=-.52*a;p.groomContact=-.85*a;
  p.jaw=.12*a*Math.max(0,Math.sin(t*9));p.eye=.3*a;
  p.tail=.16*a*Math.sin(t*3);break;
 }
 case 'catTailCheck': {
  const a=window(t,.18,.75,2.30,3.15)*w;
  p.headYaw=1.38*a;p.headRoll=-.12*a;p.spine=.10*a;
  p.headPitch=.12*a;p.tail=-.65*a*(.8+.2*Math.sin(t*4));
  p.ear=.15*a;p.eye=.20*a;break;
 }
 case 'dogDig': {
  // Brace the hind legs, lower the shoulders, then alternate quick front scrapes.
  const a=window(t,.12,.58,2.38,3.10)*w;
  const dig=window(t,.55,.72,2.15,2.40);
  p.y=-.078*a;p.pitch=.23*a;p.headPitch=.38*a;p.headDrop=.075*a;
  for(const i of front){
   const phase=t*12+(i===2?Math.PI:0);
   const lift=Math.max(0,Math.sin(phase));
   p.pawY[i]=a*dig*.085*lift;
   p.pawZ[i]=a*(.06+.10*dig*Math.cos(phase));
   p.pawPitch[i]=-.48*a*dig*lift;
   p.knee[i]=.28*a*dig*lift;
  }
  p.tail=.34*a*Math.sin(t*9);break;
 }
 case 'dogRearStretch':case 'catRearStretch': {
  // One hind leg reaches back, then returns before the opposite leg stretches.
  const a=window(t,.15,.55,2.65,3.13)*w;
  const left=window(t,.40,.85,1.30,1.60)*a;
  const right=window(t,1.50,1.90,2.34,2.66)*a;
  p.pitch=-.09*a;p.headPitch=-.11*a;p.spine=.10*a;
  p.roll=.045*(left-right);
  for(const [i,k] of [[1,left],[3,right]] as const){
   p.pawZ[i]=-(dog?.16:.20)*k;p.pawY[i]=.035*k;
   p.pawPitch[i]=.32*k;p.knee[i]=-.18*k;
  }
  p.tail=.14*a*Math.sin(t*3);break;
 }
 case 'catChinRub': {
  // Grooming sequence: lift paw to cheek, brush under chin, lower and repeat.
  const a=window(t,.20,.63,2.38,3.10)*w;
  const rub=window(t,.63,.90,1.20,1.45)+window(t,1.48,1.77,2.05,2.32);
  p.y=-.055*a;p.headPitch=.27*a+.12*a*rub;p.headDrop=.075*a;
  p.headYaw=-.22*a;p.headRoll=.18*a*rub;p.eye=.65*a*rub;
  p.groomContact=a*(.65+.35*rub);p.pawY[0]=.19*a;p.pawZ[0]=.14*a;
  p.pawPitch[0]=-.75*a;p.knee[0]=.45*a;
  p.tail=.14*a*Math.sin(t*3);break;
 }
 case 'dogPlayTap':{
  const a=window(t,.08,.42,2.4,3.10)*w,k=Math.max(0,Math.sin(t*7));
  p.y=-.018*a;p.pitch=.05*a;p.headPitch=.14*a;p.headRoll=.10*a;
  p.pawY[0]=.12*a*k;p.pawZ[0]=.19*a*k;p.pawPitch[0]=-.55*a*k;p.knee[0]=.35*a*k;
  p.tail=.45*a*Math.sin(t*11);break;
 }
 case 'catPlayPaw':{
  const a=window(t,.18,.55,2.35,3.12)*w,k=window(t,.72,.96,1.30,1.70)+window(t,1.82,2.02,2.20,2.55);
  p.y=-.045*a;p.roll=.07*a;p.headYaw=.18*a;p.headPitch=.12*a;
  p.pawY[2]=.11*a*k;p.pawZ[2]=.24*a*k;p.pawPitch[2]=-.52*a*k;p.tail=.35*a*Math.sin(t*4);break;
 }
 case 'headTilt': {
  const a=window(t,.12,.48,2.1,3.1)*w;
  p.headRoll=.30*a*Math.cos(t*2.7);p.headYaw=.23*a*Math.sin(t*2.7);
  p.headPitch=-.19*a;p.ear=.15*a;p.tail=.25*a*Math.sin(t*8);break;
 }
 case 'pawOffer': {
  const a=window(t,.25,.78,2.15,3.08)*w;
  // Standing three-legged support; the offered paw reaches out from the chest.
  p.y=-.006*a;p.roll=.022*a;p.headRoll=-.10*a;
  p.pawY[2]=.085*a;p.pawZ[2]=.20*a;p.pawPitch[2]=-.45*a;p.knee[2]=.33*a;
  p.headPitch=-.15*a;p.tail=.22*a*Math.sin(t*7);break;
 }
 case 'dogPrance': {
  const a=window(t,.08,.28,2.55,3.15)*w;
  const phase=t*10;p.y=.028*a*(1+Math.sin(phase*2));p.pitch=.035*a*Math.sin(phase);
  for(let i=0;i<4;i++){const k=Math.max(0,Math.sin(phase+(i===0||i===3?0:Math.PI)));
   p.pawY[i]=.085*a*k;p.pawZ[i]=.075*a*k;p.knee[i]=.42*a*k;}
  p.headPitch=-.12*a;p.tail=.40*a*Math.sin(t*12);break;
 }
 case 'scentCheck': {
  const a=window(t,.18,.60,2.4,3.1)*w;
  p.headPitch=-.40*a+.065*a*Math.sin(t*13);
  p.headYaw=.38*a*Math.sin(t*2.4);p.headRoll=.08*a*Math.cos(t*3);
  p.headDrop=-.025*a;p.ear=.16*a*Math.sin(t*6);p.tail=.12*a;break;
 }
 case 'catBat': {
  const a=window(t,.2,.55,2.45,3.08)*w;
  p.y=-.08*a;p.headPitch=.26*a;p.tail=.28*a*Math.sin(t*6);
  const k=Math.max(0,Math.sin(t*9));const i=Math.floor(t*9/Math.PI)%2===0?0:2;
  p.pawY[i]=.12*a*k;p.pawZ[i]=.15*a*k;p.pawPitch[i]=-.66*a*k;p.knee[i]=.45*a*k;break;
 }
 case 'catListen': {
  const a=window(t,.09,.38,2.45,3.15)*w;
  p.ear=.27*a*Math.sin(t*5);p.headYaw=.50*a*Math.sin(t*1.9);
  p.headRoll=.09*a*Math.sin(t*4);p.headPitch=-.13*a;p.tail=.13*a*Math.sin(t*3);break;
 }
 case 'catLoaf': {
  const a=window(t,.22,.85,2.35,3.15)*w;
  p.y=-.11*a;p.headDrop=.04*a;p.eye=.53*a;p.spine=.08*a;
  fold(front,.9*a);fold(hind,.85*a);
  for(const i of front){p.pawZ[i]-=.08*a;p.pawPitch[i]+=.45*a;}
  p.tail=.08*a*Math.sin(t*2);break;
 }
 case 'catReach': {
  const a=window(t,.3,.9,2.1,3.04)*w;
  p.pitch=-.24*a;p.y=.025*a;fold(hind,.3*a);
  for(const i of front){p.pawY[i]=.13*a;p.pawZ[i]=.12*a;p.pawPitch[i]=-.30*a;p.knee[i]=.30*a;}
  p.headPitch=-.30*a;p.tail=.22*a;break;
 }
 case 'dogBounce':case 'catBound': {
  // Anticipation, push-off, flight and cushioned landing, not endless bobbing.
  const k=t%1.65;
  const crouch=window(k,.06,.24,.31,.43)*w;
  const airborne=k>.38&&k<.96?Math.sin(Math.PI*(k-.38)/.58)*w:0;
  const landing=window(k,.92,1.03,1.12,1.38)*w;
  p.flight=(dog?.24:.27)*airborne;
  p.y=p.flight-.075*(crouch+landing);
  p.pitch=-.17*airborne+.10*landing;
  p.headPitch=-.13*airborne+.14*crouch;p.tail=.25*airborne;
  for(let i=0;i<4;i++){const f=i%2===0;p.pawY[i]=.11*airborne+.05*(landing+crouch);p.pawZ[i]=(f?.13:-.09)*airborne;p.knee[i]=.70*airborne+.35*landing;p.pawPitch[i]=(f?-.48:.35)*airborne;}
  break;
 }
 case 'dogInvite': {
  const a=window(t,.15,.65,2.2,3.05)*w;
  p.y=-.065*a;p.pitch=.27*a;p.headDrop=.095*a;p.headPitch=.14*a;p.tail=.55*a*Math.sin(t*12);
  for(const i of front){p.pawZ[i]+=.16*a;p.pawY[i]+=.10*a;p.pawPitch[i]-=.38*a;p.knee[i]+=.45*a;}
  break;
 }
 case 'catInspect': {
  const a=window(t,.15,.65,2.35,3.1)*w;
  p.headPitch=.28*a;p.headDrop=.075*a;p.headYaw=.12*a*Math.sin(t*5);p.spine=.08*a;
  p.tail=.34*a*Math.sin(t*4);p.ear=.15*a;p.eye=.38*a;break;
 }
 case 'shake': {
  // Nose leads, then shoulders and hips, then ears and short tail settle.
  const a=window(t,.24,.55,2.0,2.7)*w;
  p.headYaw=.42*a*Math.sin(t*25);p.headRoll=.24*a*Math.sin(t*25);
  p.roll=.12*a*Math.sin(t*25-1.1);p.spine=.19*a*Math.sin(t*25-1.8);
  p.tail=.42*a*Math.sin(t*25-2.2);p.ear=.27*a*Math.sin(t*25-.4);p.eye=.32*a;
  break;
 }
 case 'yawn': {
  const a=window(t,.35,.95,1.8,2.65)*w;
  p.headPitch=-.29*a;p.headDrop=-.025*a;p.jaw=(dog?.085:.40)*a;p.eye=.86*a;
  p.ear=.13*a;p.pitch=-.035*a;break;
 }
 case 'sitLook': {
  const a=window(t,.15,.8,2.35,3.2)*w;
  p.y=-.095*a;p.pitch=-.23*a;p.headPitch=.14*a;p.headYaw=.39*a*Math.sin(t*2.7);
  p.headRoll=.14*a*Math.sin(t*2.7);fold(hind,a);
  for(const i of hind){p.pawZ[i]+=.10*a;p.pawPitch[i]+=.60*a;}break;
 }
 case 'backStretch': {
  const a=window(t,.25,.85,2.0,2.9)*w;
  p.pitch=.18*a;p.y=-.065*a;p.headPitch=.21*a;p.spine=.13*a;
  for(const i of front){p.pawZ[i]+=.15*a;p.pawPitch[i]-=.38*a;p.pawY[i]+=.07*a;p.knee[i]+=.42*a;}
  for(const i of hind){p.pawZ[i]-=.07*a;p.pawPitch[i]+=.15*a;}break;
 }
 case 'earScratch': {
  const a=window(t,.2,.7,2.25,3.0)*w,stroke=.55+.45*Math.sin(t*18);
  p.y=-.08*a;p.pitch=-.15*a;p.roll=.11*a;p.headRoll=-.24*a;p.headYaw=.18*a;
  fold(hind,a*.62);p.pawY[1]+=.15*a*stroke;p.pawPitch[1]-=.9*a*stroke;
  p.pawZ[1]+=.16*a;p.knee[1]+=.65*a;break;
 }
 case 'pawLick': case 'faceWash': {
  const a=window(t,.2,.65,2.3,3.05)*w,stroke=.55+.45*Math.sin(t*9);
  p.y=-.055*a;p.headPitch=.42*a;p.headYaw=-.22*a;p.headDrop=.07*a;
  p.pawY[0]=.23*a*(.75+.25*stroke);p.pawZ[0]=.18*a;
  p.pawPitch[0]=-1.05*a;p.knee[0]=.45*a;p.jaw=(dog?.022:.12)*a*stroke;
  if(gesture==='faceWash'){p.headRoll=.20*a*beat;p.pawZ[0]+=.06*a*beat;p.eye=.50*a;}
  break;
 }
 case 'downRest': {
  const a=window(t,.2,.9,2.3,3.15)*w;
  p.y=-.15*a;p.headDrop=.13*a;p.headPitch=.19*a;p.eye=.45*a;
  fold(front,a);fold(hind,a);for(const i of front)p.pawZ[i]+=.17*a;break;
 }
 case 'sniffSweep': {
  const a=window(t,.15,.5,2.5,3.1)*w;
  p.pitch=.095*a;p.y=-.035*a;p.headDrop=.14*a;p.headPitch=.63*a;p.headYaw=.45*a*Math.sin(t*4);
  p.headRoll=.08*a*Math.sin(t*4);p.tail=.18*a*beat;break;
 }
 case 'arch': {
  const a=window(t,.2,.85,2.15,3.0)*w;
  p.y=.055*a;p.spine=.35*a;p.headPitch=.20*a;p.headDrop=.04*a;p.tail=.25*a;
  for(let i=0;i<4;i++){p.pawY[i]-=.055*a;p.pawZ[i]+=(i%2===0?-.055:.055)*a;}break;
 }
 case 'knead': {
  const a=window(t,.25,.8,2.4,3.1)*w;
  p.y=-.10*a;p.headPitch=.21*a;p.headDrop=.075*a;p.eye=.38*a;
  for(const i of front){const k=.5+.5*Math.sin(t*9+(i===2?Math.PI:0));p.pawY[i]=a*.13*k;p.pawZ[i]=a*(.10+.07*k);p.pawPitch[i]=-.48*a*k;p.knee[i]=.45*a*k;}
  fold(hind,.4*a);break;
 }
 case 'stalk': {
  const a=window(t,.2,.7,2.4,3.05)*w;
  p.y=-.13*a;p.pitch=.08*a;p.headDrop=.045*a;p.headPitch=-.11*a;p.headYaw=.13*a*Math.sin(t*2);
  p.tail=.28*a*Math.sin(t*4);fold(front,.65*a);fold(hind,.8*a);break;
 }
 case 'lookBack': {
  const a=window(t,.2,.75,2.2,3.0)*w;
  p.headYaw=.87*a;p.headRoll=-.12*a;p.spine=.19*a;p.tail=-.31*a;
  p.ear=.15*a;break;
 }
 case 'sideStretch': {
  const a=window(t,.2,.75,2.1,3.05)*w;
  p.y=-.075*a;p.roll=.18*a;p.spine=-.15*a;p.headYaw=-.32*a;p.headPitch=-.15*a;
  for(const i of front){p.pawZ[i]+=.13*a;p.pawY[i]+=.07*a;p.pawPitch[i]-=.27*a;}
  fold(hind,.5*a);break;
 }
 }
 return p;
}