/** Deterministic short bowling match. Each participant gets the same number
 * of frames; real ten-pin bonus scoring is used, including the final frame. */
export type BowlingParticipant='vlad'|'alina'|`guest:${string}`;
export type BowlingFrame={rolls:number[];score:number};
export type GroupBowling={players:BowlingParticipant[];frames:BowlingFrame[][];turns:{player:BowlingParticipant;frame:number;roll:number;pins:number}[]};
function random(seed:number){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function makeGroupBowling(players:readonly BowlingParticipant[],seed:number,frameCount=5):GroupBowling{
 if(players.length<3||players.length>4||new Set(players).size!==players.length||!Number.isInteger(frameCount)||frameCount<2||frameCount>10)throw new Error('Invalid bowling company');
 const rng=random(seed),frames:BowlingFrame[][]=players.map(()=>[]),turns:GroupBowling['turns']=[];
 const hit=(remaining:number)=>Math.min(remaining,Math.floor(rng()*12));
 for(let f=0;f<frameCount;f++)for(let i=0;i<players.length;i++){
  const first=hit(10),rolls=[first],final=f===frameCount-1;
  if(first<10){const second=hit(10-first);rolls.push(second);if(final&&first+second===10)rolls.push(hit(10));}
  else if(final){const second=hit(10);rolls.push(second,hit(second===10?10:10-second));}
  frames[i].push({rolls,score:0});rolls.forEach((pins,roll)=>turns.push({player:players[i],frame:f,roll,pins}));
 }
 for(const row of frames){let total=0;for(let f=0;f<row.length;f++){const rolls=row[f].rolls,next=row.slice(f+1).flatMap(x=>x.rolls);let points=rolls.reduce((a,b)=>a+b,0);if(f<row.length-1){if(rolls[0]===10)points+=next.slice(0,2).reduce((a,b)=>a+b,0);else if(points===10)points+=next[0];}total+=points;row[f].score=total;}}
 return {players:[...players],frames,turns};
}
export function groupBowlingRanking(match:GroupBowling){
 return match.players.map((player,i)=>({player,score:match.frames[i].at(-1)!.score})).sort((a,b)=>b.score-a.score);
}

export const GROUP_BOWL_DURATION=150,GROUP_BOWL_TRAVEL=20;
export function groupBowlingSlot(match:GroupBowling,id:BowlingParticipant){
 const index=match.players.indexOf(id),side=match.players[0]==='alina'?1:-1;
 if(index<0)throw new Error('Unknown bowling participant');
 if(match.players.length===4)return [side*1.35,-side*1.35,side*.45,-side*.45][index];
 return index===0?side*.96:index===1?-side*.96:0;
}
export function groupBowlingFrame(match:GroupBowling,seconds:number){
 const playTime=GROUP_BOWL_DURATION-2*GROUP_BOWL_TRAVEL,elapsed=seconds-GROUP_BOWL_TRAVEL,step=playTime/match.turns.length;
 const index=Math.max(0,Math.min(match.turns.length-1,Math.floor(elapsed/step))),turn=match.turns[index],phase=Math.max(0,Math.min(1,elapsed/step-index)),playing=elapsed>=0&&elapsed<playTime;
 const hit=elapsed>=playTime||playing&&phase>=.68,completed=elapsed<0?0:elapsed>=playTime?match.turns.length:index+(hit?1:0);
 const frame=match.frames[match.players.indexOf(turn.player)][turn.frame],prior=turn.roll===0?0:turn.roll===2?(frame.rolls[0]===10&&frame.rolls[1]!==10?frame.rolls[1]:0):frame.rolls[0]===10?0:frame.rolls[0];
 return {turn,phase,playing,completed,prior,fallen:prior+(hit?turn.pins:0),reach:playing&&phase<.34,ball:playing&&phase>=.34&&phase<.78,progress:Math.max(0,Math.min(1,(phase-.34)/.34)),x:groupBowlingSlot(match,turn.player)};
}
export function groupBowlingLiveScores(match:GroupBowling,completed:number){
 const turns=match.turns.slice(0,completed);
 return match.players.map((player,i)=>{
  const rolls=turns.filter(t=>t.player===player).map(t=>t.pins);let cursor=0,score=0;
  for(let f=0;f<match.frames[i].length;f++){
   const frame=match.frames[i][f].rolls,bonus=f===match.frames[i].length-1?0:frame[0]===10?2:frame[0]+frame[1]===10?1:0;
   if(rolls.length<cursor+frame.length+bonus)break;
   score+=rolls.slice(cursor,cursor+frame.length+bonus).reduce((a,b)=>a+b,0);cursor+=frame.length;
  }
  return {player,score};
 });
}
