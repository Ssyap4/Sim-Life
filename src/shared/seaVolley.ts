import type {CharacterId} from './protocol';
export type VolleyKind='serve'|'receive'|'set'|'spike'|'block'|'miss';
type P={x:number;y:number;z:number};
type Strike={role:CharacterId;time:number;x:number;z:number;kind:VolleyKind;point:P};
type Rally={start:number;end:number;winner:CharacterId;fault:'sand'|'out'|'net';strikes:Strike[];land:P};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const side=(r:CharacterId)=>r==='vlad'?-1:1;
const other=(r:CharacterId):CharacterId=>r==='vlad'?'alina':'vlad';
export const VOLLEY_SECONDS=49, VOLLEY_NET=2.04;
export function volleySeed(v:number,a:number){return ((v|0)*131+(a|0)*313+97)>>>0;}
let cachedSeed=-1,cachedMatch:Rally[]|undefined;
export function volleyMatch(seed:number):Rally[]{
 if(cachedSeed===seed&&cachedMatch)return cachedMatch;
 let n=seed>>>0;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 const rounds:Rally[]=[];let server:CharacterId=rand()<.5?'vlad':'alina';
 for(let i=0;i<5;i++){
  const start=2+i*8.6,count=3+Math.floor(rand()*3),strikes:Strike[]=[];
  let role=server;
  for(let j=0;j<count;j++){
   const kind:VolleyKind=j===0?'serve':j===count-1?'spike':(['receive','set','block'] as const)[Math.floor(rand()*3)];
   const x=side(role)*(kind==='serve'?2.76:kind==='block'?1.0:kind==='spike'?1.55:1.75+rand()*.78);
   const z=(rand()-.5)*3.9;
   const height=kind==='serve'?1.79:kind==='receive'?1.10:kind==='set'?1.86:kind==='block'?2.40:2.55;
   strikes.push({role,time:start+1.05+j*1.35,x,z,kind,point:{x:x-side(role)*.46,y:height,z}});
   role=other(role);
  }
  const last=strikes.at(-1)!;
  const fault=(['sand','out','sand','net'] as const)[Math.floor(rand()*4)];
  const winner=fault==='sand'?last.role:other(last.role);
  const land={x:fault==='net'?side(last.role)*.35:side(other(last.role))*(1.9+rand()*1.25),y:.105,z:fault==='out'?(rand()<.5?-1:1)*3.43:(rand()-.5)*4.7};
  rounds.push({start,end:last.time+1.08,winner,fault,strikes,land});server=winner;
 }
 cachedSeed=seed;cachedMatch=rounds;return rounds;
}
export function volleyScore(rounds:readonly Rally[],t:number){
 const score={vlad:0,alina:0};for(const r of rounds)if(t>=r.end)score[r.winner]++;
 return score;
}
export function volleyBall(rounds:readonly Rally[],t:number){
 const r=rounds.find(r=>t>=r.start&&t<=r.end+1.0);if(!r)return;
 const first=r.strikes[0],last=r.strikes.at(-1)!;
 if(t<first.time){const u=clamp((t-r.start)/(first.time-r.start));return {...first.point,y:mix(1.05,first.point.y,u)+.65*Math.sin(Math.PI*u),spin:u*3};}
 for(let i=0;i<r.strikes.length-1;i++){
  const a=r.strikes[i],b=r.strikes[i+1];if(t>b.time)continue;
  const u=clamp((t-a.time)/(b.time-a.time)),cross=-a.point.x/(b.point.x-a.point.x),base=mix(a.point.y,b.point.y,cross);
  const arc=Math.max(a.kind==='spike'?.42:.75,(VOLLEY_NET+.22-base)/(4*cross*(1-cross)));
  return {x:mix(a.point.x,b.point.x,u),y:mix(a.point.y,b.point.y,u)+4*arc*u*(1-u),z:mix(a.point.z,b.point.z,u),spin:t*6};
 }
 const u=clamp((t-last.time)/(r.end-last.time));
 if(t>=r.end){const b=clamp((t-r.end)/.72);return {...r.land,y:.105+.18*Math.abs(Math.sin(b*Math.PI*2))*(1-b),spin:t*6};}
 if(r.fault==='net'){
  const cross=.42,hit={x:side(last.role)*.105,y:1.78,z:mix(last.point.z,r.land.z,.42)};
  if(u<cross){const f=u/cross;return {x:mix(last.point.x,hit.x,f),y:mix(last.point.y,hit.y,f),z:mix(last.point.z,hit.z,f),spin:t*6};}
  const f=(u-cross)/(1-cross);return {x:mix(hit.x,r.land.x,f),y:mix(hit.y,r.land.y,f*f),z:mix(hit.z,r.land.z,f),spin:t*6};
 }
 const cross=-last.point.x/(r.land.x-last.point.x),arc=Math.max(.35,(VOLLEY_NET+.20-mix(last.point.y,r.land.y,cross))/(4*cross*(1-cross)));
 return {x:mix(last.point.x,r.land.x,u),y:mix(last.point.y,r.land.y,u)+4*arc*u*(1-u),z:mix(last.point.z,r.land.z,u),spin:t*6};
}
export function volleyPlayer(rounds:readonly Rally[],role:CharacterId,t:number){
 const r=rounds.find(r=>t>=r.start&&t<=r.end+1);
 const home={x:side(role)*2.1,z:0};let x=home.x,z=0,kind:VolleyKind|'ready'|'celebrate'|'react'='ready',hit=0,jump=0,gait=0,contact:P|undefined;
 if(r){
  const strikes=r.strikes.filter(s=>s.role===role);let prev:{x:number;z:number;time:number}= {...home,time:r.start-.2};
  for(const s of strikes){
   if(t<=s.time+.38){
    const begin=Math.max(prev.time+.38,s.time-1.6),u=ease((t-begin)/Math.max(.15,s.time-.12-begin));x=mix(prev.x,s.x,u);z=mix(prev.z,s.z,u);gait=4*u*(1-u)*Math.min(1,Math.hypot(s.x-prev.x,s.z-prev.z));
    if(Math.abs(t-s.time)<.53){kind=s.kind;hit=Math.max(0,1-Math.abs(t-s.time)/.53);contact=s.point;
     if(s.kind==='spike'||s.kind==='block')jump=.42*Math.sin(Math.PI*clamp((t-s.time+.44)/.88));
    }break;
   }prev=s;x=s.x;z=s.z;
  }
  if(t>r.strikes.at(-1)!.time+.38&&t<r.end&&r.fault==='sand'&&role!==r.winner){
   const u=ease((t-r.strikes.at(-1)!.time-.38)/.70);x=mix(x,r.land.x,u*.72);z=mix(z,r.land.z,u*.72);kind='miss';hit=u;gait=Math.sin(u*Math.PI);
  }
  if(t>=r.end){kind=role===r.winner?'celebrate':'react';hit=Math.sin(Math.PI*clamp((t-r.end)/1));}
  const settle=ease((t-r.end-.25)/.75);x=mix(x,home.x,settle);z=mix(z,home.z,settle);
  // Start every rally from the same ready positions with continuous movement.
  const enter=ease((t-r.start)/.7);x=mix(home.x,x,enter);z=mix(home.z,z,enter);
 }
 return {x,z,kind,hit,jump,gait,contact,score:volleyScore(rounds,t)};
}
