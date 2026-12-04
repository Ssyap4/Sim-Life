import {seaAction,type SeaAction} from './seaBreeze';
import type {CharacterId} from './protocol';
export type SeaManeuver='left'|'right'|'boost';
export type SeaControl={gate:number;at:number;move:SeaManeuver};
const skiWindows=[[.21,.29],[.39,.47],[.57,.65]] as const;
const surfWindows=[[.53,.56],[.59,.62]] as const;
export function seaControlGate(action:SeaAction,p:number){
 const mode=seaAction(action).mode;
 return (mode==='ski'?skiWindows:mode==='surf'?surfWindows:[]).findIndex(([a,b])=>p>=a&&p<=b);
}
export function seaCanControl(action:SeaAction,role:CharacterId,leader:CharacterId){
 const mode=seaAction(action).mode;
 return (mode==='ski'||mode==='surf')&&(action!=='seaSkiDouble'||role===leader);
}
export function acceptSeaControl(action:SeaAction,role:CharacterId,leader:CharacterId,p:number,move:unknown,history:readonly SeaControl[]):SeaControl|undefined{
 if(!seaCanControl(action,role,leader)||!Number.isFinite(p)||!['left','right','boost'].includes(String(move))||typeof move!=='string')return;
 if(move==='boost'&&seaAction(action).mode!=='ski')return;
 const gate=seaControlGate(action,p);if(gate<0||history.some(h=>h.gate===gate))return;
 return {gate,at:p,move:move as SeaManeuver};
}
export function seaControlEffect(action:SeaAction,p:number,history:readonly SeaControl[]){
 let steer=0,boost=0;
 const duration=seaAction(action).mode==='ski'?.11:.055;
 for(const h of history){
  const u=(p-h.at)/duration;if(u<=0||u>=1)continue;
  const weight=Math.sin(Math.PI*u)**2;
  if(h.move==='boost')boost+=weight;else steer+=(h.move==='left'?-1:1)*weight;
 }
 return {steer:Math.max(-1,Math.min(1,steer)),boost:Math.min(1,boost)};
}
