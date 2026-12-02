import type {CharacterId} from './protocol';
export type ArenaMove='bump'|'guard'|'balance';
export type ArenaFighter={balance:number;stamina:number;ready:number;move:ArenaMove|null;until:number;last:number};
export type GladiatorRound={round:number;start:number;end:number;players:Record<CharacterId,ArenaFighter>;fallen:CharacterId[];resetAt:number;last:string};
export const GLAD_ROUND=240,GLAD_BREAK=36,GLAD_COUNT_IN=40;
const roles=['vlad','alina'] as const;
const other=(r:CharacterId)=>r==='vlad'?'alina':'vlad';
const clamp=(v:number)=>Math.max(0,Math.min(100,v));
const fighter=():ArenaFighter=>({balance:100,stamina:100,ready:0,move:null,until:0,last:0});
export function newGladiatorRound(round=1,tick=0):GladiatorRound{return {round,start:tick+GLAD_COUNT_IN,end:tick+GLAD_COUNT_IN+GLAD_ROUND,players:{vlad:fighter(),alina:fighter()},fallen:[],resetAt:0,last:'Приготовьтесь'};}
export function gladiatorMove(r:GladiatorRound,role:CharacterId,tick:number,move:unknown){
 const p=r.players[role];if(r.resetAt||tick<r.start||tick>=r.end||tick<p.ready||p.move!==null)return false;
 if(move!=='bump'&&move!=='guard'&&move!=='balance')return false;
 const cost=move==='bump'?22:move==='guard'?10:0;if(p.stamina<cost)return false;
 p.stamina-=cost;p.move=move;p.until=tick+(move==='guard'?12:move==='balance'?10:8);p.ready=p.until+4;p.last=tick;return true;
}
export function stepGladiator(r:GladiatorRound,tick:number,score:Record<CharacterId,number>){
 if(r.resetAt){if(tick<r.resetAt)return false;if(r.round===5||score.vlad>=3||score.alina>=3)return true;Object.assign(r,newGladiatorRound(r.round+1,tick));return false;}
 if(tick<r.start)return false;
 // Purely arcade meter interactions, no injury or real-world combat model.
 const delta={vlad:0,alina:0};
 for(const role of roles){const p=r.players[role],q=r.players[other(role)];
  if(p.move==='bump'&&p.until===tick){delta[other(role)]-=q.move==='guard'?5:28;delta[role]-=3;r.last=q.move==='guard'?'Мягкий блок':'Толчок!';}
  if(p.move==='balance'&&p.until===tick){delta[role]+=24;p.stamina=clamp(p.stamina+24);r.last='Равновесие восстановлено';}
 }
 for(const role of roles){const p=r.players[role];p.balance=clamp(p.balance+delta[role]);if(tick%4===0&&!p.move)p.stamina=clamp(p.stamina+3);if(p.move&&tick>=p.until)p.move=null;}
 const fallen=roles.filter(role=>r.players[role].balance<=0);
 if(fallen.length||tick>=r.end){r.fallen=[...fallen];const v=r.players.vlad.balance,a=r.players.alina.balance;if(v>a)score.vlad++;else if(a>v)score.alina++;r.last=fallen.length===2?'Оба на матах!':fallen.length===1?'Падение на мат!':v===a?'Ничья в раунде':'Раунд окончен';r.resetAt=tick+GLAD_BREAK;}
 return false;
}
