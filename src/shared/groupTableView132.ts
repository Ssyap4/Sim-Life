import {groupTableFrame,type GroupUno,type GroupJenga,type UnoCard,type PartyPlayer} from './groupTable132';
export type GroupTable=GroupUno|GroupJenga;
export type TablePoint={x:number;y:number;z:number};
export const tableSeat=(index:number)=>[{x:0,z:-.61,yaw:0,approach:{x:0,z:-1.405}},{x:0,z:.61,yaw:Math.PI,approach:{x:0,z:1.405}},{x:-.78,z:0,yaw:Math.PI/2,approach:{x:-1.45,z:0}},{x:.78,z:0,yaw:-Math.PI/2,approach:{x:1.45,z:0}}][index];
export function tablePlayerSeat(m:GroupTable,id:PartyPlayer){return tableSeat(id==='vlad'?0:id==='alina'?1:id===m.players.filter(p=>p.startsWith('guest:'))[0]?2:3);}
const lerp=(a:TablePoint,b:TablePoint,p:number)=>({x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,z:a.z+(b.z-a.z)*p});
const clamp=(p:number)=>Math.max(0,Math.min(1,p));
export function jengaPoint(row:number,slot:number):TablePoint{return {x:row%2?(slot-1)*.067:0,y:.834+row*.044,z:row%2?0:(slot-1)*.067};}
export function tableFan(m:GroupTable,id:PartyPlayer,i:number,count:number):TablePoint{const seat=tablePlayerSeat(m,id),n=Math.min(8,count),a=(i-(n-1)/2)*.043;return {x:seat.x*.47+a*Math.cos(seat.yaw),y:.822+i*.001,z:seat.z*.47-a*Math.sin(seat.yaw)};}
export function groupTableView(m:GroupTable,t:number){
 const f=groupTableFrame(m,t),turn=f.turn,played=f.phase>=.65,active=f.playing&&!!turn,seat=turn?tablePlayerSeat(m,turn.player):tableSeat(0);
 if('ranking' in m){
  const u=m.turns[f.index],state=f.completed===0?m.initial:m.turns[f.completed-1].after;
  const source=tableFan(m,u.player,Math.max(0,Math.min(8,u.before.hands[m.players.indexOf(u.player)].length)-1),u.before.hands[m.players.indexOf(u.player)].length),deck={x:.15,y:.845,z:0},discard={x:-.15,y:.838,z:0};
  const draw=!!u.drawn.length,card:UnoCard|undefined=u.card??u.drawn[0],moving=active&&!played&&!!card;
  const progress=clamp((f.phase-.10)/.55),from=draw?deck:source,to=u.card?discard:source;
  let point=draw&&u.card?(progress<.45?lerp(deck,source,progress/.45):lerp(source,discard,(progress-.45)/.55)):lerp(from,to,progress);
  point={...point,y:point.y+.10*Math.sin(Math.PI*progress)};
  return {kind:'uno' as const,f,state,card,moving,point,hand:{...point,y:point.y+.015},seat,turn:u};
 }
 const j=m.turns[f.index],rows=f.completed===0?m.initial:m.turns[f.completed-1].after;
 const from=jengaPoint(j.row,j.slot);const destRow=j.after.length-1,destSlot=j.after[destRow]===1?0:j.after[destRow]===3?1:2,to=jengaPoint(destRow,destSlot);
 const dir=j.row%2?{x:0,z:seat.z>=0?1:-1}:{x:seat.x>=0?1:-1,z:0};
 const pulled={x:from.x+dir.x*.22,y:from.y,z:from.z+dir.z*.22},lift={...pulled,y:Math.max(from.y,to.y)+.045};
 const p=clamp((f.phase-.09)/.56);
 const point=j.collapsed?lerp(from,pulled,p*.55):p<.35?lerp(from,pulled,p/.35):p<.6?lerp(pulled,lift,(p-.35)/.25):lerp(lift,to,(p-.6)/.4);
 const moving=active&&!played,collapsed=!!m.collapsed&&f.completed===m.turns.length,fall=collapsed?clamp(f.index===m.turns.length-1?(f.phase-.65)/.30:1):0;
 return {kind:'jenga' as const,f,rows,point,moving,collapsed,fall,hand:{x:point.x+dir.x*.065,y:point.y+.023,z:point.z+dir.z*.065},seat,turn:j};
}
export function groupTableHand(m:GroupTable,t:number,id:PartyPlayer){const v=groupTableView(m,t);return {...v.hand,reach:v.moving&&v.turn.player===id,table:true};}
