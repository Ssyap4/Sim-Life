import type {SalonStep} from '../shared/salon';
export type SalonTool='hands'|'brush'|'dryer';
export const SALON_RECLINE=-1.05;
export const salonPose=(wash:boolean)=>{
 const x=wash?-3.6:1.8,z=wash?-2.8:-1.7,y=.70,tilt=wash?SALON_RECLINE:0;
 const head={x,y:y+.73*Math.cos(tilt)-.04*Math.sin(tilt),z:z+.73*Math.sin(tilt)+.04*Math.cos(tilt)};
 return {x,y,z,tilt,head,stylist:{x,y:0,z:head.z-(wash?.54:.46)},yaw:0};
};
export function salonFrame(step:SalonStep,seconds:number){
 const wash=step==='salonWash',pose=salonPose(wash),cycle=Math.max(0,seconds)%8;
 const tool:SalonTool=wash?'hands':step==='salonFinish'?(cycle<4?'dryer':'brush'):cycle<4?'hands':'brush';
 const rhythm=step==='salonSignatureWave'?.85:step==='salonSignatureMoisture'?.68:step==='salonSignatureColor'?.78:step==='salonSignatureRepair'?.58:step==='salonMoisture'?.78:step==='salonColor'?.90:step==='salonRepair'?.64:1;
 const wave=Math.sin(seconds*2.7*rhythm),stroke=.5+.5*Math.sin(seconds*1.7*rhythm);
 const left={x:pose.head.x-.105+.018*wave,y:pose.head.y+(wash?.04:.025-.055*stroke),z:pose.head.z-(wash?.092:.15)};
 const right={x:pose.head.x+.10+.022*Math.sin(seconds*2.3*rhythm),y:pose.head.y+(wash?.065:.095-.14*stroke),z:pose.head.z-(tool==='dryer'?.235:wash?.105:.15)};
 return {left,right,tool,foam:wash?Math.min(1,Math.max(0,(seconds-1)/2))*Math.max(0,Math.min(1,(14-seconds)/3)):0};
}
