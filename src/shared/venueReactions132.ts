import {GROUP_BOWL_DURATION,GROUP_BOWL_TRAVEL,groupBowlingRanking,type GroupBowling,type BowlingParticipant} from './groupBowling132';
import {GROUP_POOL_SECONDS,GROUP_POOL_TRAVEL,POOL_RESULT,type TeamPoolMatch} from './teamPool132';
import {GROUP_TABLE_SECONDS,GROUP_TABLE_TRAVEL,type GroupUno,type GroupJenga} from './groupTable132';

export type CompanyMatch=GroupBowling|TeamPoolMatch|GroupUno|GroupJenga;
export type VenueReactionKind='cheer'|'support'|'regret'|'surprise'|'tense'|'relief'|'win'|'loss'|'draw';
export type VenueReaction={kind:VenueReactionKind;weight:number;nod:number;tilt:number;smile:number;right:number;left:number};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const identity=(id:string)=>{let n=0;for(let i=0;i<id.length;i++)n=(Math.imul(n,31)+id.charCodeAt(i))>>>0;return n;};
const temperament:Record<string,number>={vlad:.86,alina:.93,'guest:kuzya':.82,'guest:yura':1,'guest:vitek':1.16,'guest:vanya':.65,'guest:alisa':1.08,'guest:ksyusha':.87,'guest:sonya':.68,'guest:alinaMom':.73};

/** Pure visual clock: never publishes events, changes a match, or predicts a result.
 * The safe window is the same one used by the board/ball/card renderer.
 * Shorter turns compress the gesture rather than overlapping the next contact. */
export function companyReaction(m:CompanyMatch,t:number,id:BowlingParticipant):VenueReaction|undefined{
 const pool='teams' in m,bowl='frames' in m,players=pool?m.teams.flat():m.players;
 if(!players.includes(id)||!Number.isFinite(t))return;
 const travel=pool?GROUP_POOL_TRAVEL:bowl?GROUP_BOWL_TRAVEL:GROUP_TABLE_TRAVEL,duration=pool?GROUP_POOL_SECONDS:bowl?GROUP_BOWL_DURATION:GROUP_TABLE_SECONDS;
 const turns=pool?m.shots:m.turns;
 const span=(duration-2*travel)/turns.length;
 if(!turns.length||t<travel||t>=duration-travel)return;
 const elapsed=(t-travel)/span,index=Math.min(turns.length-1,Math.floor(elapsed)),phase=elapsed-index,turn=turns[index];
 const self=turn.player===id,final=index===turns.length-1,threshold=pool?POOL_RESULT:bowl?.68:.65;
 let kind:VenueReactionKind|undefined,progress=0;
 if(phase<threshold){
  // Anticipation belongs only to spectators, and is independent of future collapse.
  if(!pool&&!bowl&&'survivors' in m&&!self&&phase>=.16){
   kind='tense';progress=(phase-.16)/(threshold-.16);
  }else return;
 }else{
  progress=(phase-threshold)/(1-threshold);
  if(pool){
   const shot=m.shots[index],team=m.teams[0].includes(id)?0:1;
   if(final)kind=m.winner===null?'draw':m.winner===team?'win':'loss';
   else if(shot.scratch)kind=self?'regret':team===shot.team?'support':'surprise';
   else if(shot.points>0)kind=self?'cheer':team===shot.team?'support':'surprise';
   else kind=self?'regret':team===shot.team?'support':undefined;
  }else if(bowl){
   const roll=m.turns[index],frame=m.frames[m.players.indexOf(roll.player)][roll.frame];
   const spare=roll.roll===1&&frame.rolls[0]<10&&frame.rolls[0]+roll.pins===10;
   if(final){const ranks=groupBowlingRanking(m);kind=ranks.find(r=>r.player===id)!.score===ranks[0].score?'win':'loss';}
   else if(roll.pins===10||spare)kind=self?'cheer':'support';
   else if(roll.pins<=2)kind=self?'regret':roll.pins===0?'support':undefined;
   else if(roll.pins>=8)kind=self?'relief':'support';
  }else if('ranking' in m){
   const u=m.turns[index],skip=u.card?.value==='skip'&&m.players[(u.before.next+u.before.direction+m.players.length)%m.players.length]===id;
   if(final)kind=m.winner===null?'draw':m.winner===id?'win':'loss';
   else if(u.penaltyPlayer===id||skip||self&&u.drawn.length&&!u.card)kind='regret';
   else if(u.calledUno)kind=self?'cheer':'surprise';
   else if(typeof u.card?.value==='string')kind=self?'cheer':'surprise';
   else if(self&&u.drawn.length)kind='relief';
  }else{
   const j=m.turns[index];
   if(j.collapsed)kind=self?'loss':'surprise';
   else if(final)kind='relief';
   else kind=self?'relief':'support';
  }
 }
 if(!kind)return;
 const hash=identity(id),variation=(hash+index*17)%11/10,delay=(self?.025:.075)+variation*.12;
 const p=clamp((progress-delay)/(1-delay)),weight=Math.sin(Math.PI*p)*(temperament[id]??.84)*(.78+variation*.22);
 if(weight<.005)return;
 const positive=kind==='cheer'||kind==='support'||kind==='win'||kind==='relief',negative=kind==='regret'||kind==='loss';
 const amplitude=kind==='win'||kind==='cheer'?1:kind==='surprise'?.76:kind==='support'?.55:kind==='relief'?.42:negative?.38:.20;
 const wave=Math.sin(p*Math.PI*(kind==='support'?2:1));
 const side=hash%2===0?1:-1;
 return {kind,weight,nod:weight*(negative?.10:kind==='tense'?.065:kind==='surprise'?-.10:-.065*wave),tilt:side*weight*(negative?.10:.06),smile:weight*(positive?.55:kind==='surprise'?.30:kind==='draw'?.23:negative?-.19:0),right:weight*amplitude*(side===1?1:.40),left:weight*amplitude*(side===1?.40:1)};
}
