import test from 'node:test';
import assert from 'node:assert/strict';
import {unoDeck,unoLegal,makeGroupUno,makeGroupJenga,groupTableFrame,GROUP_TABLE_SECONDS,GROUP_TABLE_TRAVEL,type UnoState} from '../../src/shared/groupTable132';
import {newJenga,jengaRisk,tableAction} from '../../src/shared/manualTableGames';
const players=['vlad','alina','guest:kuzya','guest:yura'] as const;
const verify=(s:UnoState)=>{const cards=[...s.deck,...s.discard,...s.hands.flat()];assert.equal(cards.length,108);assert.equal(new Set(cards.map(c=>c.id)).size,108);assert.ok(s.next>=0&&s.next<s.hands.length);};
test('classic 108-card deck, color/value matching and legal draw four',()=>{
 const deck=unoDeck();assert.equal(deck.length,108);assert.equal(deck.filter(c=>c.value==='draw4').length,4);assert.equal(deck.filter(c=>c.color==='red').length,25);
 const wild=deck.find(c=>c.value==='draw4')!,red=deck.find(c=>c.color==='red')!,blue=deck.find(c=>c.color==='blue'&&c.value===red.value)!;
 assert.equal(unoLegal(wild,[wild,red],blue,'red'),false);assert.equal(unoLegal(wild,[wild,blue],red,'red'),true);assert.equal(unoLegal(blue,[blue],red,'red'),true);
});
test('UNO respects card conservation, turn order, legal moves and action penalties over seeded games',()=>{
 for(const size of [3,4])for(let seed=0;seed<25;seed++){const m=makeGroupUno(players.slice(0,size),seed);assert.deepEqual(m,makeGroupUno(players.slice(0,size),seed));let prev=m.initial;verify(prev);
 for(const t of m.turns){assert.deepEqual(t.before,prev);verify(t.after);const i=prev.next;assert.equal(t.player,m.players[i]);if(t.card){assert.ok(unoLegal(t.card,[...prev.hands[i],...t.drawn],prev.discard.at(-1)!,prev.color));assert.equal(t.after.discard.at(-1)!.id,t.card.id);assert.equal(t.calledUno,t.after.hands[i].length===1);}
 const direction=t.card?.value==='reverse'?-prev.direction:prev.direction;assert.equal(t.after.direction,direction);
 const skips=t.card?.value==='skip'||t.card?.value==='draw2'||t.card?.value==='draw4'?2:1;
 assert.equal(t.after.next,(i+direction*skips+size*2)%size);
 if(t.penaltyPlayer)assert.equal(t.penaltyPlayer,m.players[(i+direction+size)%size]);else assert.equal(t.penalty.length,0);
 prev=t.after;}
 assert.deepEqual(prev,m.final);if(m.winner)assert.equal(m.final.hands[m.players.indexOf(m.winner)].length,0);else assert.equal(m.turns.length,120);
 }
});
test('Jenga uses legal blocks and existing risk model, tracks the collapsing player and preserves blocks',()=>{
 let losses=0;for(let seed=0;seed<80;seed++){const m=makeGroupJenga(players,seed);assert.deepEqual(m,makeGroupJenga(players,seed));const sim=newJenga(seed,'vlad');let prev=m.initial;for(let i=0;i<m.turns.length;i++){const t=m.turns[i];assert.deepEqual(t.before,prev);assert.equal(t.player,players[(m.players.indexOf(m.turns[0].player)+i)%4]);assert.ok(jengaRisk(sim,t.row,t.slot)!==undefined);sim.tick=t.tick;assert.ok(tableAction(sim,sim.turn,{type:'table_pull',id:sim.id,sequence:sim.sequence,row:t.row,slot:t.slot,force:t.force}));assert.deepEqual(t.after,sim.rows);assert.equal(t.collapsed,!!sim.collapsed);assert.equal(t.after.reduce((n,r)=>n+Number(!!(r&1))+Number(!!(r&2))+Number(!!(r&4)),0),36);prev=t.after;}
 assert.deepEqual(prev,m.rows);if(m.collapsed){losses++;assert.equal(m.turns.at(-1)!.player,m.collapsed);assert.equal(m.survivors.length,3);}}
 assert.ok(losses>0,'must allow tower collapse');
});
test('table timeline waits for arrivals and reveals only completed turns',()=>{
 for(const m of [makeGroupUno(players,3),makeGroupJenga(players,3)]){let old=0;for(let t=0;t<=GROUP_TABLE_SECONDS;t+=.25){const f=groupTableFrame(m,t);assert.ok(f.completed>=old&&f.completed<=m.turns.length);old=f.completed;}assert.equal(old,m.turns.length);assert.equal(groupTableFrame(m,GROUP_TABLE_TRAVEL-1).playing,false);}
 assert.throws(()=>makeGroupUno(['vlad','alina'],1));assert.throws(()=>makeGroupJenga(['vlad','vlad','alina'],1));
});
