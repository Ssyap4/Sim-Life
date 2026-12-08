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
