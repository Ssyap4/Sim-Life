import type {CharacterId,GameState} from './protocol';
import {isCloseContactId,contactProfile,recordContactMemory,type CloseContactId} from './closeContacts125';
import {gameMinutes} from './life';
import {groupBowlingRanking,type GroupBowling,type BowlingParticipant} from './groupBowling132';
import type {TeamPoolMatch} from './teamPool132';
import type {GroupUno,GroupJenga} from './groupTable132';
export const CUP_GAMES=['venue-bowling','venue-uno','venue-jenga','venue-billiards'] as const;
export type CupGame=typeof CUP_GAMES[number];
export const CUP_NAMES:Record<CupGame,string>={'venue-bowling':'Боулинг','venue-uno':'UNO','venue-jenga':'Дженга','venue-billiards':'Бильярд 2 × 2'};
export type CupRound={game:CupGame;at:number;points:number[]};
export type VenueCup={host:CharacterId;players:BowlingParticipant[];startedAt:number;rounds:CupRound[]};
export type VenueCupCommand={type:'venue_cup_start';size:3|4}|{type:'venue_cup_cancel'};
export const cupGames=(c:VenueCup)=>CUP_GAMES.slice(0,c.players.length);
export const cupComplete=(c:VenueCup)=>c.rounds.length===cupGames(c).length;
export const cupName=(p:BowlingParticipant)=>p==='vlad'?'Влад':p==='alina'?'Алина':contactProfile(p.slice(6) as CloseContactId).name;
const validPlayer=(p:unknown):p is BowlingParticipant=>p==='vlad'||p==='alina'||typeof p==='string'&&p.startsWith('guest:')&&isCloseContactId(p.slice(6));
export function validVenueCup(v:unknown):v is VenueCup{
 if(!v||typeof v!=='object')return false;const c=v as VenueCup;
 if(!['vlad','alina'].includes(c.host)||!Array.isArray(c.players)||![3,4].includes(c.players.length)||!c.players.every(validPlayer)||new Set(c.players).size!==c.players.length||c.players[0]!==c.host||c.players.filter(p=>p.startsWith('guest:')).length!==2||!Number.isSafeInteger(c.startedAt)||c.startedAt<0||!Array.isArray(c.rounds)||c.rounds.length>c.players.length)return false;
 const seen=new Set<CupGame>();let at=c.startedAt;
 for(const r of c.rounds){if(!r||!cupGames(c).includes(r.game)||seen.has(r.game)||!Number.isSafeInteger(r.at)||r.at<at||!Array.isArray(r.points)||r.points.length!==c.players.length||!r.points.every(n=>Number.isInteger(n)&&n>=1&&n<=c.players.length)||Math.max(...r.points)!==c.players.length)return false;seen.add(r.game);at=r.at;}
 return true;
}
export function cupStartDenial(s:GameState,role:CharacterId,size:3|4){
 const v=s.guestVisits,a=v?.outing,b=v?.secondOuting,at=gameMinutes(s.clock);
 if(size!==3&&size!==4)return 'Неверный размер компании';
 if(v?.venueCup&&!cupComplete(v.venueCup))return 'Сначала закончите текущий кубок';
 if(!a||!b||a.role!==role||b.role!==role||a.place!=='venue'||b.place!=='venue'||a.phase!=='meeting'||b.phase!=='meeting'||at<a.arriveAt||at<b.arriveAt||at>=a.endAt||at>=b.endAt||s.world.places[role]!=='venue'||a.venueMatch)return 'Соберите двух друзей в PLAY ARENA вне партии';
 const partner=role==='vlad'?'alina':'vlad';if(size===4&&s.world.places[partner]!=='venue')return 'Второй игрок должен быть в PLAY ARENA';
}
export function applyVenueCup(s:GameState,role:CharacterId,cmd:VenueCupCommand){
 const v=s.guestVisits;if(cmd.type==='venue_cup_cancel'){if(!v?.venueCup||v.venueCup.host!==role||cupComplete(v.venueCup))return {ok:false as const,reason:'Нет вашего активного кубка'};delete v.venueCup;return {ok:true as const};}
 const denial=cupStartDenial(s,role,cmd.size);if(denial)return {ok:false as const,reason:denial};
 const a=v!.outing!,b=v!.secondOuting!;v!.venueCup={host:role,players:[role,...(cmd.size===4?[role==='vlad'?'alina' as const:'vlad' as const]:[]),'guest:'+a.contact as BowlingParticipant,'guest:'+b.contact as BowlingParticipant],startedAt:gameMinutes(s.clock),rounds:[]};return {ok:true as const};
}
export function cupStandings(c:VenueCup){return c.players.map((player,i)=>({player,points:c.rounds.reduce((sum,r)=>sum+r.points[i],0)})).sort((a,b)=>b.points-a.points);}
type CupScore={player:BowlingParticipant;score:number;tie?:number};
export function cupScores(match:GroupBowling|TeamPoolMatch|GroupUno|GroupJenga):CupScore[]{
 if('teams' in match)return match.teams.flatMap((team,i)=>team.map(player=>({player,score:match.score[i]})));
 if('ranking' in match)return match.ranking.map(r=>({player:r.player,score:-r.cards,tie:-r.points}));
 if('survivors' in match)return match.players.map(player=>({player,score:player===match.collapsed?0:1}));
 return groupBowlingRanking(match).map(r=>({player:r.player,score:r.score}));
}
export function recordCupRound(s:GameState,host:CharacterId,game:string,match:GroupBowling|TeamPoolMatch|GroupUno|GroupJenga){
 const c=s.guestVisits?.venueCup,at=gameMinutes(s.clock);if(!c||c.host!==host||cupComplete(c)||!cupGames(c).includes(game as CupGame)||c.rounds.some(r=>r.game===game)||at<c.startedAt)return;
 const scores=cupScores(match);if(scores.length!==c.players.length||c.players.some(p=>!scores.some(row=>row.player===p)))return;
 const points=c.players.map(p=>{const a=scores.find(row=>row.player===p)!;return scores.length-scores.filter(b=>b.score>a.score||b.score===a.score&&(b.tie??0)>(a.tie??0)).length;});
 c.rounds.push({game:game as CupGame,at,points});
 if(!cupComplete(c))return 'Кубок · '+c.rounds.length+'/'+cupGames(c).length;
 const rows=cupStandings(c),winners=rows.filter(r=>r.points===rows[0].points).map(r=>cupName(r.player)),result='Кубок компании · '+(winners.length>1?'Ничья: ':'Победа: ')+winners.join(', ')+' · '+rows[0].points+' очк.';
 for(const guest of c.players.filter(p=>p.startsWith('guest:')))for(const role of c.players.filter((p):p is CharacterId=>p==='vlad'||p==='alina'))recordContactMemory(s,guest.slice(6) as CloseContactId,role,'venue',result.slice(0,120));
 return result;
}
