import {newPool,poolShot,stepPool,type PoolBall,type PoolMatch} from './manualPool';
import type {BowlingParticipant} from './groupBowling132';
export const GROUP_POOL_SECONDS=150,GROUP_POOL_TRAVEL=20,POOL_SETUP=.43,POOL_CONTACT=.60,POOL_RELEASE=.64,POOL_RESULT=.94;
const RX=1.78,RZ=1.355,RING=4*(RX+RZ),STANCE_SIDE=.42;
const wrap=(v:number)=>(v%RING+RING)%RING;
const delta=(a:number,b:number)=>wrap(b-a+RING/2)-RING/2;
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function poolShotAxis(angle:number){const x=-Math.cos(angle)*1.12,z=Math.sin(angle)*1.28,n=Math.hypot(x,z)||1;return {x:x/n,z:z/n};}
function backRay(c:{x:number;z:number},d:{x:number;z:number},rx=RX,rz=RZ){return Math.min(d.x>1e-8?(c.x+rx)/d.x:d.x< -1e-8?(c.x-rx)/d.x:Infinity,d.z>1e-8?(c.z+rz)/d.z:d.z< -1e-8?(c.z-rz)/d.z:Infinity);}
function shotStance(c:{x:number;z:number},axis:{x:number;z:number}){const left={x:c.x-axis.z*STANCE_SIDE,z:c.z+axis.x*STANCE_SIDE},distance=backRay(left,axis);return {x:left.x-axis.x*distance,z:left.z-axis.z*distance,distance};}
function ringPoint(s:number){s=wrap(s);if(s<RX)return {x:s,z:-RZ};s-=RX;if(s<2*RZ)return {x:RX,z:s-RZ};s-=2*RZ;if(s<2*RX)return {x:RX-s,z:RZ};s-=2*RX;if(s<2*RZ)return {x:-RX,z:RZ-s};s-=2*RZ;return {x:s-RX,z:-RZ};}
function ringAt(p:{x:number;z:number}){if(Math.abs(p.z+RZ)<1e-5)return wrap(p.x);if(Math.abs(p.x-RX)<1e-5)return RX+p.z+RZ;if(Math.abs(p.z-RZ)<1e-5)return RX+2*RZ+RX-p.x;return 3*RX+2*RZ+RZ-p.z;}
export function poolStandingSlot(index:number,host:string='vlad'){const s=(host==='vlad'?[0,RING/2,3*RING/4,RING/4]:[RING/2,0,3*RING/4,RING/4])[index],p=ringPoint(s);return {...p,yaw:Math.atan2(-p.x,-p.z),s};}
const formationCache=new WeakMap<TeamPoolMatch,number[]>();
function playerIndex(m:TeamPoolMatch,id:BowlingParticipant){return [m.teams[0][0],m.teams[1][0],m.teams[0][1],m.teams[1][1]].indexOf(id);}
function formation(m:TeamPoolMatch){let layout=formationCache.get(m);if(layout)return layout;layout=[0];for(const shot of m.shots){const c=poolWorldPoint(shot.start[0]),axis=poolShotAxis(shot.angle),p=shotStance(c,axis),base=poolStandingSlot(playerIndex(m,shot.player),m.teams[0][0]).s,last=layout.at(-1)!;const target=ringAt(p)-base;layout.push(last+delta(last,target));}formationCache.set(m,layout);return layout;}
export function teamPoolPosition(m:TeamPoolMatch,seconds:number,id:BowlingParticipant){const base=poolStandingSlot(playerIndex(m,id),m.teams[0][0]),f=teamPoolFrame(m,seconds),layout=formation(m),returnStart=GROUP_POOL_SECONDS-GROUP_POOL_TRAVEL,returning=seconds>=returnStart&&seconds<returnStart+4;let shift=0,movement=0;if(f.playing){const from=layout[f.index],to=layout[f.index+1],progress=clamp(f.phase/POOL_SETUP,0,1);shift=from+(to-from)*progress;movement=progress<1?Math.sign(to-from):0;}else if(returning){const from=layout.at(-1)!;shift=from+delta(from,0)*(seconds-returnStart)/4;movement=Math.sign(delta(from,0));}const p=ringPoint(base.s+shift),next=ringPoint(base.s+shift+movement*.10),axis=poolShotAxis(f.shot.angle),active=f.playing&&f.phase>=POOL_SETUP&&f.phase<POOL_RELEASE&&f.shot.player===id;return {...p,yaw:movement?Math.atan2(next.x-p.x,next.z-p.z):active?Math.atan2(axis.x,axis.z)+.49:Math.atan2(-p.x,-p.z),moving:!!movement};}
export type PoolTeam=0|1;
export type TeamPoolShot={player:BowlingParticipant;team:PoolTeam;angle:number;power:number;points:number;scratch:boolean;start:PoolBall[];end:PoolBall[];ticks:number};
export type TeamPoolMatch={teams:[[BowlingParticipant,BowlingParticipant],[BowlingParticipant,BowlingParticipant]];shots:TeamPoolShot[];score:[number,number];winner:PoolTeam|null;finished:boolean};
function rng(seed:number){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const copyBalls=(m:PoolMatch)=>m.balls.map(b=>({...b}));
/** A short doubles points game, not official nine-ball: every object ball
 * counts, scratch passes the table, and partners alternate on their team's shots.
 * At the time limit the higher total wins, including a possible draw. */
export function makeTeamPool(players:readonly BowlingParticipant[],seed:number,maxShots=12):TeamPoolMatch{
 if(players.length!==4||new Set(players).size!==4||!Number.isInteger(maxShots)||maxShots<1||maxShots>32)throw Error('Invalid pool company');
 const teams:TeamPoolMatch['teams']=[[players[0],players[2]],[players[1],players[3]]],m=newPool(seed,'vlad'),random=rng(seed),next:[number,number]=[0,0],shots:TeamPoolShot[]=[];
 for(let i=0;i<maxShots&&!m.finished;i++){
  const team:PoolTeam=m.turn==='vlad'?0:1,player=teams[team][next[team]++%2],cue=m.balls[0],live=m.balls.slice(1).filter(b=>!b.out);
  if(!live.length)break;
  // Evaluate a few seeded aims through exactly the same physics as manual play.
  // Choose the best legal outcome; small aim errors remain in every trial.
  let best:{trial:PoolMatch;angle:number;power:number;value:number;ticks:number}|undefined;
  const targets=live.slice().sort((a,b)=>Math.hypot(a.x-cue.x,a.y-cue.y)-Math.hypot(b.x-cue.x,b.y-cue.y)).slice(0,3);
  for(let j=0;j<6;j++){
   const target=targets[j%targets.length],angle=Math.atan2(target.x-cue.x,cue.y-target.y)+(random()-.5)*.24,power=.50+random()*.50,normalized=Math.atan2(Math.sin(angle),Math.cos(angle));
   const worldCue=poolWorldPoint(cue),axis=poolShotAxis(normalized),distance=shotStance(worldCue,axis).distance;const options=[0,Math.PI,Math.PI/2,-Math.PI/2];const nearest=options.sort((a,b)=>shotStance(worldCue,poolShotAxis(a)).distance-shotStance(worldCue,poolShotAxis(b)).distance)[0];const legalAngle=distance>1.44?nearest:normalized;const trial=structuredClone(m);if(!poolShot(trial,trial.turn,{id:trial.id,sequence:trial.sequence,angle:legalAngle,power}))continue;
   let ticks=0;while(trial.moving&&ticks<361){stepPool(trial);ticks++;}
   const value=trial.potted*4-(trial.scratch?6:0)+random()*.35;
   if(!best||value>best.value)best={trial,angle:legalAngle,power,value,ticks};
  }
  if(!best)break;
  shots.push({player,team,angle:best.angle,power:best.power,points:best.trial.potted,scratch:best.trial.scratch,start:copyBalls(m),end:copyBalls(best.trial),ticks:best.ticks});
  Object.assign(m,best.trial);
 }
 const score:[number,number]=[m.score.vlad,m.score.alina];
 return {teams,shots,score,winner:score[0]===score[1]?null:score[0]>score[1]?0:1,finished:m.finished};
}
export function teamPoolFrame(match:TeamPoolMatch,seconds:number){
 const duration=GROUP_POOL_SECONDS-2*GROUP_POOL_TRAVEL,elapsed=Math.max(0,Math.min(duration,seconds-GROUP_POOL_TRAVEL)),span=duration/Math.max(1,match.shots.length),index=Math.min(match.shots.length-1,Math.floor(elapsed/span)),shot=match.shots[index],phase=elapsed===duration?1:(elapsed-index*span)/span,playing=seconds>=GROUP_POOL_TRAVEL&&seconds<GROUP_POOL_SECONDS-GROUP_POOL_TRAVEL;
 const completed=elapsed===duration?match.shots.length:index+(phase>=POOL_RESULT?1:0),score:[number,number]=[0,0];
 for(const s of match.shots.slice(0,completed))score[s.team]+=s.points;
 return {shot,index,phase,completed,score,playing,aiming:playing&&phase>=POOL_SETUP&&phase<POOL_CONTACT,moving:playing&&phase>=POOL_CONTACT&&phase<POOL_RESULT,ticks:shot?Math.floor(clamp((phase-POOL_CONTACT)/(POOL_RESULT-POOL_CONTACT),0,1)*shot.ticks):0};
}
/** Reconstruct a shot at a simulation tick without guessing ball paths. */
export function replayTeamPoolShot(shot:TeamPoolShot,ticks:number):PoolBall[]{
 const m=newPool(0,shot.team===0?'vlad':'alina');m.balls=shot.start.map(b=>({...b}));
 poolShot(m,m.turn,{id:m.id,sequence:m.sequence,angle:shot.angle,power:shot.power});
 for(let i=0;i<Math.min(shot.ticks,Math.max(0,Math.floor(ticks)))&&m.moving;i++)stepPool(m);
 return m.balls;
}

// Convert the normalized physics table to the existing long-axis-X table.
// The same mapping is used by the balls and the cue animation.
export function poolWorldPoint(b:{x:number;y:number}){return {x:b.y*1.12,z:b.x*1.28};}
export class TeamPoolReplay{
 private shot?:TeamPoolShot;private match?:PoolMatch;private tick=0;
 frame(shot:TeamPoolShot,ticks:number):PoolBall[]{
  const wanted=Math.max(0,Math.min(shot.ticks,Math.floor(ticks)));
  if(wanted===0)return shot.start;if(wanted===shot.ticks)return shot.end;
  if(this.shot!==shot||!this.match||wanted<this.tick){this.shot=shot;this.match=newPool(0,shot.team===0?'vlad':'alina');this.match.balls=shot.start.map(b=>({...b}));poolShot(this.match,this.match.turn,{id:0,sequence:0,angle:shot.angle,power:shot.power});this.tick=0;}
  while(this.tick<wanted&&this.match.moving){stepPool(this.match);this.tick++;}
  return this.match.balls;
 }
}
export function teamPoolHand(match:TeamPoolMatch,seconds:number,id:BowlingParticipant,_anchor:{x:number;z:number}){
 const frame=teamPoolFrame(match,seconds),shot=frame.shot,cue=poolWorldPoint(shot.start[0]);
 // Reach toward the cue ball from the participant's side, with a bounded extension.
 const body=teamPoolPosition(match,seconds,id),axis=poolShotAxis(shot.angle),d=shotStance(cue,axis).distance,stroke=.095*clamp((POOL_CONTACT-frame.phase)/(POOL_CONTACT-POOL_SETUP),0,1),back=Math.max(.29,d-.17)+stroke*.55,bridgeBack=Math.max(.08,Math.min(.36,backRay(cue,axis,1.25,.725)-.035));
 return {x:cue.x-axis.x*back,y:1.025,z:cue.z-axis.z*back,aim:cue,body,stroke,bridgeBack,reach:frame.playing&&frame.phase>=POOL_SETUP&&frame.phase<POOL_RELEASE&&shot.player===id};
}
