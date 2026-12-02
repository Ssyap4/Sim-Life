import type {CharacterId} from './protocol';
export type DanceLane=0|1|2|3;
export type DanceNote={lane:DanceLane;tick:number};
export type DanceGrade='perfect'|'good'|'miss';
export type DanceProgress={grades:(DanceGrade|null)[];combo:number;bestCombo:number;perfect:number;good:number;miss:number;score:number};
export const DANCE_WINDOW=3,DANCE_PERFECT=1,DANCE_COUNT_IN=60;
export const DANCE_ARROWS=['←','↓','↑','→'] as const;
const lanes:DanceLane[]=[0,1,2,3];
const pattern:DanceLane[]=[0,2,1,3,2,0,3,1,0,1,3,2];
/** Original beat map, shared by both players. Ticks are 50 ms. */
export function danceChart(seed:number):DanceNote[]{
 const rotation=(seed>>>0)%4,chart:DanceNote[]=[];let tick=DANCE_COUNT_IN;
 for(let section=0;section<3;section++){
  const interval=[12,10,8][section];
  for(let i=0;i<16;i++){
   const lane=lanes[(pattern[(i+section*3)%pattern.length]+rotation)%4];
   chart.push({lane,tick});tick+=interval;
  }
  tick+=8;
 }
 return chart;
}
export function newDanceProgress(chart:readonly DanceNote[]):DanceProgress{return {grades:chart.map(()=>null),combo:0,bestCombo:0,perfect:0,good:0,miss:0,score:0};}
function grade(p:DanceProgress,beat:number,g:DanceGrade){
 p.grades[beat]=g;
 if(g==='miss'){p.miss++;p.combo=0;return;}
 p[g]++;p.combo++;p.bestCombo=Math.max(p.bestCombo,p.combo);
 p.score+=(g==='perfect'?100:65)+Math.min(10,p.combo-1)*3;
}
export function danceAdvance(chart:readonly DanceNote[],progress:DanceProgress,tick:number){
 for(let i=0;i<chart.length;i++)if(progress.grades[i]===null&&tick>chart[i].tick+DANCE_WINDOW)grade(progress,i,'miss');
}
export function dancePress(chart:readonly DanceNote[],progress:DanceProgress,tick:number,beat:unknown,lane:unknown){
 if(typeof beat!=='number'||!Number.isInteger(beat)||beat<0||beat>=chart.length||!lanes.includes(lane as DanceLane)||progress.grades[beat]!==null)return false;
 const delta=Math.abs(tick-chart[beat].tick);if(delta>DANCE_WINDOW)return false;
 grade(progress,beat,lane!==chart[beat].lane?'miss':delta<=DANCE_PERFECT?'perfect':'good');return true;
}
export const danceDone=(chart:readonly DanceNote[],tick:number)=>tick>chart[chart.length-1].tick+DANCE_WINDOW;
export type DancePlayers=Record<CharacterId,DanceProgress>;
