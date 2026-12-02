import type {CharacterId,GameState} from './protocol';
import {gameMinutes} from './life';
import {newGladiatorRound,gladiatorMove,stepGladiator,type GladiatorRound,type ArenaMove} from './arenaGladiator';
import {danceChart,newDanceProgress,danceAdvance,dancePress,danceDone,type DanceNote,type DancePlayers} from './arenaDance';
import {ARCHERY_ROUNDS,ARCHERY_FLIGHT_TICKS,archeryCharge,archeryFlight,archeryTarget,archeryPoints} from './arenaArchery';
import {galleryContact,GALLERY_ROUNDS,GALLERY_COOLDOWN,type GalleryHit} from './arenaGallery';
export const TABLE_STEP=50,TABLE_LIMIT=300000,DART_ROUNDS=5;
const roles=['vlad','alina'] as const,other=(r:CharacterId):CharacterId=>r==='vlad'?'alina':'vlad';
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export const ARENA_DARTS_ITEM='arena-darts';
export const DART_IDEAL_POWER=.65;
export type TableResult={at:number;vlad:number;alina:number;source?:'arena'};
type Base={id:number;tick:number;sequence:number;turn:CharacterId;score:Record<CharacterId,number>;finished:boolean;last:string;readyAt:number};
export type DartsMatch=Base&{game:'darts';item:string;throws:Record<CharacterId,number[]>;hits:{role:CharacterId;x:number;y:number;points:number}[]};
export type JengaMatch=Base&{game:'jenga';rows:number[];strain:number;lastBlock?:{row:number;slot:number};collapsed?:CharacterId};
export type GalleryMatch=Base&{game:'gallery';shots:Record<CharacterId,number[]>;hits:GalleryHit[];combo:Record<CharacterId,number>};
export type ArcheryFlight={role:CharacterId;startTick:number;endTick:number;x:number;y:number;arc:number;charge:number;target:{x:number;y:number};points:number};
export type ArcheryMatch=Base&{game:'archery';shots:Record<CharacterId,number[]>;drawAt?:number;flight?:ArcheryFlight;hits:ArcheryFlight[]};
export type DanceMatch=Base&{game:'dance';chart:DanceNote[];players:DancePlayers};
export type GladiatorMatch=Base&{game:'gladiator';arena:GladiatorRound};
export type TableMatch=DartsMatch|JengaMatch|GalleryMatch|ArcheryMatch|DanceMatch|GladiatorMatch;
export type TableCommand={type:'table_gladiator';id:number;move:ArenaMove;round:number}|{type:'table_dance';id:number;beat:number;lane:number}|{type:'table_draw'|'table_draw_cancel';id:number;sequence:number}|{type:'table_throw';id:number;sequence:number;x:number;y:number;power?:number}|{type:'table_pull';id:number;sequence:number;row:number;slot:number;force:number};
const base=(id:number,turn:CharacterId):Base=>({id,tick:0,sequence:0,turn,score:{vlad:0,alina:0},finished:false,last:'Начинаем!',readyAt:0});
export const newDarts=(id:number,turn:CharacterId,item:string):DartsMatch=>({...base(id,turn),game:'darts',item,throws:{vlad:[],alina:[]},hits:[]});
export const newArchery=(id:number,turn:CharacterId):ArcheryMatch=>({...base(id,turn),game:'archery',shots:{vlad:[],alina:[]},hits:[]});
export function stepTable(m:TableMatch){if(m.finished)return;m.tick++;if(m.game==='gladiator'){m.finished=stepGladiator(m.arena,m.tick,m.score);return;}if(m.game==='dance'){for(const role of roles){danceAdvance(m.chart,m.players[role],m.tick);m.score[role]=m.players[role].score;}m.finished=danceDone(m.chart,m.tick);return;}if(m.game!=='archery'||!m.flight||m.tick<m.flight.endTick)return;const f=m.flight;m.hits.push(f);m.shots[f.role].push(f.points);m.score[f.role]+=f.points;m.last=f.points?'Попадание: +'+f.points:'Промах';m.flight=undefined;m.turn=other(f.role);m.sequence++;m.readyAt=m.tick+5;m.finished=roles.every(r=>m.shots[r].length===ARCHERY_ROUNDS);}
export const newGladiator=(id:number,turn:CharacterId):GladiatorMatch=>({...base(id,turn),game:'gladiator',arena:newGladiatorRound()});
export const newDance=(id:number,turn:CharacterId):DanceMatch=>{const chart=danceChart(id);return {...base(id,turn),game:'dance',chart,players:{vlad:newDanceProgress(chart),alina:newDanceProgress(chart)}};};
export const newGallery=(id:number,turn:CharacterId):GalleryMatch=>({...base(id,turn),game:'gallery',shots:{vlad:[],alina:[]},hits:[],combo:{vlad:0,alina:0}});
export const newJenga=(id:number,turn:CharacterId):JengaMatch=>({...base(id,turn),game:'jenga',rows:Array(12).fill(7),strain:0});
export const DART_SECTORS=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
export function dartPoints(x:number,y:number){const r=Math.hypot(x,y);if(r>1)return 0;if(r<=.037)return 50;if(r<=.093)return 25;
 const a=(Math.atan2(x,-y)+Math.PI*2)%(Math.PI*2),sector=DART_SECTORS[Math.floor((a+Math.PI/20)/(Math.PI/10))%20];
 return sector*(r>=.91?2:r>=.53&&r<=.62?3:1);
}
export function dartWobble(tick:number,sequence:number){return {x:.15*Math.sin(tick*.29+sequence*.81),y:.15*Math.sin(tick*.21+sequence*1.3+.7)};}
export function jengaMeter(tick:number,sequence:number){return .5+.5*Math.sin(tick*.22+sequence*.9);}
const bits=(mask:number)=>Number(!!(mask&1))+Number(!!(mask&2))+Number(!!(mask&4));
export function jengaRisk(m:JengaMatch,row:number,slot:number){
 if(!Number.isInteger(row)||!Number.isInteger(slot)||row<0||row>=m.rows.length-1||slot<0||slot>2||!(m.rows[row]&(1<<slot))||bits(m.rows[row])<=1)return undefined;
 // Only remove below the highest complete layer (and never the layer being built).
 const top=m.rows[m.rows.length-1]===7?m.rows.length-1:m.rows.length-2;if(row>=top)return undefined;
 const remaining=m.rows[row]&~(1<<slot),above=m.rows.length-row-1;
 const eccentric=remaining===1||remaining===4?.27:remaining===2?.13:remaining===5?.01:.08;
 return clamp(.08+above*.013+eccentric+m.strain*.28+(bits(remaining)===1?.12:0),.09,.92);
}
export function tableAction(m:TableMatch,role:CharacterId,c:Record<string,unknown>){
 if(m.game==='gladiator'){if(m.finished||c.id!==m.id||c.type!=='table_gladiator'||c.round!==m.arena.round||!gladiatorMove(m.arena,role,m.tick,c.move))return false;m.sequence++;return true;}
 if(m.game==='dance'){if(m.finished||c.id!==m.id||c.type!=='table_dance'||!dancePress(m.chart,m.players[role],m.tick,c.beat,c.lane))return false;m.score[role]=m.players[role].score;m.sequence++;return true;}
 if(m.finished||m.turn!==role||m.tick<m.readyAt||c.id!==m.id||c.sequence!==m.sequence)return false;
 if(m.game==='archery'){
  if(m.flight||m.shots[role].length>=ARCHERY_ROUNDS)return false;
  if(c.type==='table_draw'){if(m.drawAt!==undefined)return false;m.drawAt=m.tick;return true;}
  if(c.type==='table_draw_cancel'){if(m.drawAt===undefined)return false;m.drawAt=undefined;return true;}
  if(c.type!=='table_throw'||m.drawAt===undefined||typeof c.x!=='number'||typeof c.y!=='number'||!Number.isFinite(c.x)||!Number.isFinite(c.y)||Math.abs(c.x)>1||Math.abs(c.y)>1)return false;
  const charge=archeryCharge(m.tick-m.drawAt);m.drawAt=undefined;const f=archeryFlight(c.x,c.y,charge,m.tick,m.sequence),endTick=m.tick+ARCHERY_FLIGHT_TICKS,target=archeryTarget(endTick,m.sequence);m.flight={role,startTick:m.tick,endTick,x:f.end.x,y:f.end.y,arc:f.arc,charge,target,points:archeryPoints(f.end.x,f.end.y,target)};m.last='Стрела в полёте';return true;
 }
 if(m.game==='gallery'){
  if(c.type!=='table_throw'||typeof c.x!=='number'||typeof c.y!=='number'||!Number.isFinite(c.x)||!Number.isFinite(c.y)||Math.abs(c.x)>1||Math.abs(c.y)>1||m.shots[role].length>=GALLERY_ROUNDS)return false;
  const hit=galleryContact(c.x,c.y,m.tick,m.sequence);m.combo[role]=hit.points?m.combo[role]+1:0;const points=hit.points?hit.points+Math.min(5,m.combo[role]-1)*2:0;
  m.score[role]+=points;m.shots[role].push(points);m.hits.push({role,x:c.x,y:c.y,points,target:hit.target,tick:m.tick});m.sequence++;m.readyAt=m.tick+GALLERY_COOLDOWN;m.last=points?'Попадание: +'+points:'Промах';
  m.finished=roles.every(r=>m.shots[r].length===GALLERY_ROUNDS);m.turn=other(role);return true;
 }
 if(m.game==='darts'){
  if(c.type!=='table_throw'||typeof c.x!=='number'||typeof c.y!=='number'||!Number.isFinite(c.x)||!Number.isFinite(c.y)||Math.abs(c.x)>1||Math.abs(c.y)>1)return false;
  const arena=m.item===ARENA_DARTS_ITEM;
  if(arena&&(typeof c.power!=='number'||!Number.isFinite(c.power)||c.power<0||c.power>1))return false;
  const w=dartWobble(m.tick,m.sequence),x=c.x+w.x,y=c.y+w.y+(arena?(DART_IDEAL_POWER-Number(c.power))*.68:0),points=dartPoints(x,y);m.throws[role].push(points);m.score[role]+=points;m.hits.push({role,x,y,points});m.last='Бросок: '+points+' очк.';m.sequence++;m.readyAt=m.tick+10;
  if(m.throws.vlad.length===DART_ROUNDS*3&&m.throws.alina.length===DART_ROUNDS*3){m.finished=true;return true;}
  if(m.throws[role].length%3===0)m.turn=other(role);return true;
 }
 if(c.type!=='table_pull'||typeof c.row!=='number'||typeof c.slot!=='number'||typeof c.force!=='number'||!Number.isFinite(c.force)||c.force<0||c.force>1)return false;
 const risk=jengaRisk(m,c.row,c.slot);if(risk===undefined)return false;
 const timing=jengaMeter(m.tick,m.sequence),ideal=.37+risk*.22,error=Math.abs(c.force-ideal)*1.25+Math.abs(timing-.5)*.8;
 m.lastBlock={row:c.row,slot:c.slot};m.sequence++;m.readyAt=m.tick+14;
 const stress=risk*.65+error*.8+m.strain*.23;
 if(stress>.93){m.collapsed=role;m.finished=true;m.score[other(role)]=1;m.last='Башня упала!';return true;}
 m.rows[c.row]&=~(1<<c.slot);
 if(m.rows[m.rows.length-1]===7)m.rows.push(1);else{const last=m.rows.length-1;m.rows[last]|=m.rows[last]===1?2:4;}
 m.strain=clamp(m.strain*.87+risk*.095+error*.12,.02,1);m.last='Брусок на вершине';m.turn=other(role);
 if(m.sequence>=30||!m.rows.some((mask,row)=>bits(mask)>1&&row<m.rows.length-2)){m.finished=true;m.score={vlad:1,alina:1};m.last='Башня устояла · ничья';}
 return true;
}
export function recordTable(s:GameState,m:TableMatch){const h=m.game==='darts'?(s.dartsHistory??=[]):m.game==='gallery'?(s.galleryHistory??=[]):m.game==='archery'?(s.archeryHistory??=[]):m.game==='dance'?(s.danceHistory??=[]):m.game==='gladiator'?(s.gladiatorHistory??=[]):(s.jengaHistory??=[]);h.unshift({at:gameMinutes(s.clock),vlad:m.score.vlad,alina:m.score.alina,...(m.game==='darts'&&m.item===ARENA_DARTS_ITEM?{source:'arena' as const}:{})});if(h.length>60)h.length=60;}
export function validTableHistory(v:unknown,game:'darts'|'jenga'|'gallery'|'archery'|'dance'|'gladiator'):v is TableResult[]{return Array.isArray(v)&&v.length<=60&&v.every(r=>!!r&&Number.isSafeInteger(r.at)&&r.at>=0&&(r.source===undefined||game==='darts'&&r.source==='arena')&&roles.every(k=>Number.isSafeInteger(r[k])&&r[k]>=0&&r[k]<=(game==='darts'?900:game==='gallery'?480:game==='archery'?80:game==='dance'?6240:game==='gladiator'?3:1))&&(game!=='jenga'||r.vlad+r.alina>=1));}
