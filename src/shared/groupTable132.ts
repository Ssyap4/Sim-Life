import type {BowlingParticipant} from './groupBowling132';
import {newJenga,jengaRisk,jengaMeter,tableAction} from './manualTableGames';
export type PartyPlayer=BowlingParticipant;
export type UnoColor='red'|'blue'|'yellow'|'green';
export type UnoValue=0|1|2|3|4|5|6|7|8|9|'skip'|'reverse'|'draw2'|'wild'|'draw4';
export type UnoCard={id:number;color:UnoColor|null;value:UnoValue};
export const UNO_COLORS:readonly UnoColor[]=['red','blue','yellow','green'];
export const GROUP_TABLE_SECONDS=150,GROUP_TABLE_TRAVEL=20;
function rng(seed:number){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function shuffle<T>(cards:T[],r:()=>number){for(let i=cards.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}return cards;}
function company(players:readonly PartyPlayer[]){if(players.length<3||players.length>4||new Set(players).size!==players.length)throw Error('Invalid table company');}
export function unoDeck():UnoCard[]{
 const deck:UnoCard[]=[];const add=(color:UnoColor|null,value:UnoValue)=>deck.push({id:deck.length,color,value});
 for(const color of UNO_COLORS){add(color,0);for(const v of [1,2,3,4,5,6,7,8,9,'skip','reverse','draw2'] as const){add(color,v);add(color,v);}}
 for(let i=0;i<4;i++){add(null,'wild');add(null,'draw4');}return deck;
}
export function unoLegal(card:UnoCard,hand:readonly UnoCard[],top:UnoCard,color:UnoColor){
 if(card.value==='draw4')return !hand.some(c=>c.color===color);
 return card.color===null||card.color===color||card.value===top.value;
}
export type UnoState={hands:UnoCard[][];deck:UnoCard[];discard:UnoCard[];color:UnoColor;direction:1|-1;next:number};
export type UnoTurn={player:PartyPlayer;card?:UnoCard;drawn:UnoCard[];penalty:UnoCard[];penaltyPlayer?:PartyPlayer;calledUno:boolean;before:UnoState;after:UnoState};
export type GroupUno={players:PartyPlayer[];turns:UnoTurn[];initial:UnoState;final:UnoState;winner:PartyPlayer|null;ranking:{player:PartyPlayer;cards:number;points:number}[]};
const cardPoints=(c:UnoCard)=>typeof c.value==='number'?c.value:c.color===null?50:20;
export function makeGroupUno(players:readonly PartyPlayer[],seed:number,maxTurns=120):GroupUno{
 company(players);if(!Number.isInteger(maxTurns)||maxTurns<1||maxTurns>180)throw Error('Invalid turn limit');
 const random=rng(seed),deck=shuffle(unoDeck(),random),hands=players.map(()=>deck.splice(0,7)),start=deck.findIndex(c=>typeof c.value==='number'),top=deck.splice(start,1)[0];
 const state:UnoState={hands,deck,discard:[top],color:top.color!,direction:1,next:Math.floor(random()*players.length)},initial=structuredClone(state),turns:UnoTurn[]=[];
 const draw=()=>{if(!state.deck.length&&state.discard.length>1){state.deck=shuffle(state.discard.splice(0,state.discard.length-1),random);}return state.deck.pop();};
 const step=(index:number,n=1)=>(index+state.direction*n+players.length*2)%players.length;
 const choose=(hand:UnoCard[])=>{const legal=hand.filter(c=>unoLegal(c,hand,state.discard.at(-1)!,state.color));return legal.sort((a,b)=>Number(a.color===null)-Number(b.color===null)||cardPoints(b)-cardPoints(a)||a.id-b.id)[0];};
 const chooseColor=(hand:UnoCard[])=>UNO_COLORS.slice().sort((a,b)=>hand.filter(c=>c.color===b).length-hand.filter(c=>c.color===a).length)[0];
 let winner:PartyPlayer|null=null;
 for(let i=0;i<maxTurns&&!winner;i++){
  const current=state.next,hand=state.hands[current],before=structuredClone(state),drawn:UnoCard[]=[],penalty:UnoCard[]=[];
  let card=choose(hand),penaltyPlayer:PartyPlayer|undefined,calledUno=false;
  if(!card){const c=draw();if(c){hand.push(c);drawn.push(c);if(unoLegal(c,hand,state.discard.at(-1)!,state.color))card=c;}}
  if(card){hand.splice(hand.findIndex(c=>c.id===card!.id),1);state.discard.push(card);state.color=card.color??chooseColor(hand);
   if(card.value==='reverse')state.direction=state.direction===1?-1:1;
   state.next=step(current,card.value==='skip'?2:1);
   if(card.value==='draw2'||card.value==='draw4'){const victim=state.next;penaltyPlayer=players[victim];for(let j=0;j<(card.value==='draw2'?2:4);j++){const c=draw();if(c){state.hands[victim].push(c);penalty.push(c);}}state.next=step(victim);}
   calledUno=hand.length===1;if(!hand.length)winner=players[current];
  }else state.next=step(current);
  turns.push({player:players[current],card,drawn,penalty,penaltyPlayer,calledUno,before,after:structuredClone(state)});
 }
 const ranking=players.map((player,i)=>({player,cards:state.hands[i].length,points:state.hands[i].reduce((n,c)=>n+cardPoints(c),0)})).sort((a,b)=>a.cards-b.cards||a.points-b.points);
 return {players:[...players],turns,initial,final:structuredClone(state),winner,ranking};
}
export type GroupJengaTurn={player:PartyPlayer;row:number;slot:number;force:number;tick:number;before:number[];after:number[];strain:number;collapsed:boolean};
export type GroupJenga={players:PartyPlayer[];turns:GroupJengaTurn[];initial:number[];rows:number[];collapsed:PartyPlayer|null;survivors:PartyPlayer[];moves:{player:PartyPlayer;count:number}[]};
export function makeGroupJenga(players:readonly PartyPlayer[],seed:number,maxTurns=30):GroupJenga{
 company(players);if(!Number.isInteger(maxTurns)||maxTurns<1||maxTurns>30)throw Error('Invalid turn limit');
 const random=rng(seed),m=newJenga(seed,'vlad'),initial=[...m.rows],turns:GroupJengaTurn[]=[];let collapsed:PartyPlayer|null=null;
 const first=Math.floor(random()*players.length);
 for(let i=0;i<maxTurns&&!m.finished;i++){
  const player=players[(first+i)%players.length],legal:{row:number;slot:number;risk:number;weight:number}[]=[];
  for(let row=0;row<m.rows.length;row++)for(let slot=0;slot<3;slot++){const risk=jengaRisk(m,row,slot);if(risk!==undefined){const aligned=(row%2===1)===!player.startsWith('guest:');legal.push({row,slot,risk,weight:risk+random()*.30+(aligned?0:.65)+row*.004});}}
  if(!legal.length)break;legal.sort((a,b)=>a.weight-b.weight);const accessible=legal.filter(v=>(v.row%2===1)===!player.startsWith('guest:')),choices=accessible.length?accessible:legal;const pick=random()<.22?choices[Math.floor(random()*choices.length)]:choices[0],before=[...m.rows];
  m.tick=m.readyAt+Math.floor(random()*32);const timing=jengaMeter(m.tick,m.sequence),ideal=.37+pick.risk*.22,force=Math.max(0,Math.min(1,ideal+(random()-.5)*(.48+Math.abs(timing-.5)*.8)));
  if(!tableAction(m,m.turn,{type:'table_pull',id:m.id,sequence:m.sequence,row:pick.row,slot:pick.slot,force}))throw Error('Generated illegal Jenga move');
  if(m.collapsed)collapsed=player;
  turns.push({player,row:pick.row,slot:pick.slot,force,tick:m.tick,before,after:[...m.rows],strain:m.strain,collapsed:!!m.collapsed});
 }
 return {players:[...players],turns,initial,rows:[...m.rows],collapsed,survivors:players.filter(p=>p!==collapsed),moves:players.map(player=>({player,count:turns.filter(t=>t.player===player&&!t.collapsed).length}))};
}
export function groupTableFrame<T extends {turns:readonly {player:PartyPlayer}[]}>(match:T,seconds:number){
 const duration=GROUP_TABLE_SECONDS-2*GROUP_TABLE_TRAVEL,elapsed=Math.max(0,Math.min(duration,seconds-GROUP_TABLE_TRAVEL)),span=duration/Math.max(1,match.turns.length),index=Math.min(match.turns.length-1,Math.floor(elapsed/span)),phase=elapsed===duration?1:(elapsed-index*span)/span,playing=seconds>=GROUP_TABLE_TRAVEL&&seconds<GROUP_TABLE_SECONDS-GROUP_TABLE_TRAVEL;
 return {turn:match.turns[index] as T['turns'][number]|undefined,index,phase,playing,reach:playing&&phase<.55,completed:elapsed===duration?match.turns.length:Math.max(0,index+(phase>=.65?1:0))};
}
