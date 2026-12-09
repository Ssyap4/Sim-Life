import {newPool,poolShot,stepPool,type PoolBall,type PoolMatch} from './manualPool';
import type {BowlingParticipant} from './groupBowling132';
export const GROUP_POOL_SECONDS=150,GROUP_POOL_TRAVEL=20;
export type PoolTeam=0|1;
export type TeamPoolShot={player:BowlingParticipant;team:PoolTeam;angle:number;power:number;points:number;scratch:boolean;start:PoolBall[];end:PoolBall[];ticks:number};
export type TeamPoolMatch={teams:[[BowlingParticipant,BowlingParticipant],[BowlingParticipant,BowlingParticipant]];shots:TeamPoolShot[];score:[number,number];winner:PoolTeam|null;finished:boolean};
function rng(seed:number){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const copyBalls=(m:PoolMatch)=>m.balls.map(b=>({...b}));
/** A short doubles points game, not official nine-ball: every object ball
 * counts, scratch passes the table, and partners alternate on their team's shots.
 * At the time limit the higher total wins, including a possible draw. */
export function makeTeamPool(players:readonly BowlingParticipant[],seed:number,maxShots=18):TeamPoolMatch{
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
   const trial=structuredClone(m);if(!poolShot(trial,trial.turn,{id:trial.id,sequence:trial.sequence,angle:normalized,power}))continue;
   let ticks=0;while(trial.moving&&ticks<361){stepPool(trial);ticks++;}
   const value=trial.potted*4-(trial.scratch?6:0)+random()*.35;
   if(!best||value>best.value)best={trial,angle:normalized,power,value,ticks};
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
 const completed=elapsed===duration?match.shots.length:index+(phase>=.92?1:0),score:[number,number]=[0,0];
 for(const s of match.shots.slice(0,completed))score[s.team]+=s.points;
 return {shot,index,phase,completed,score,playing,aiming:playing&&phase<.20,moving:playing&&phase>=.20&&phase<.92,ticks:shot?Math.floor(Math.max(0,Math.min(1,(phase-.20)/.72))*shot.ticks):0};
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
export function teamPoolHand(match:TeamPoolMatch,seconds:number,id:BowlingParticipant,anchor:{x:number;z:number}){
 const frame=teamPoolFrame(match,seconds),shot=frame.shot,cue=poolWorldPoint(shot.start[0]);
 // Reach toward the cue ball from the participant's side, with a bounded extension.
 const dx=cue.x-anchor.x,dz=cue.z-anchor.z,len=Math.hypot(dx,dz)||1,stroke=.095*Math.max(0,1-frame.phase/.20),reach=Math.max(.12,Math.min(.52,len-.72-stroke));
 return {x:anchor.x+dx/len*reach,y:1.04,z:anchor.z+dz/len*reach,aim:cue,stroke,reach:frame.playing&&frame.phase<.27&&shot.player===id};
}
