import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGroupBowling,groupBowlingRanking} from '../../src/shared/groupBowling132';
import {makeTeamPool,POOL_RESULT} from '../../src/shared/teamPool132';
import {makeGroupUno,makeGroupJenga} from '../../src/shared/groupTable132';
import {companyReaction,type CompanyMatch} from '../../src/shared/venueReactions132';
const players=['vlad','alina','guest:kuzya','guest:yura'] as const;
const sample=(m:CompanyMatch,i:number,phase:number)=>20+(i+phase)*110/('teams' in m?m.shots.length:m.turns.length);
const result=(m:CompanyMatch,i:number,id:typeof players[number])=>companyReaction(m,sample(m,i,'teams' in m?(POOL_RESULT+1)/2:'frames' in m?.84:.825),id);
test('all four games: no outcome emotion before the rendered result, no interference with active turn or travel',()=>{
 for(const m of [makeGroupBowling(players,1),makeTeamPool(players,2),makeGroupUno(players,3),makeGroupJenga(players,4)]){
  const turns='teams' in m?m.shots:m.turns,threshold='teams' in m?POOL_RESULT:'frames' in m?.68:.65;
  const before=JSON.stringify(m);
  for(const id of players){
   assert.equal(companyReaction(m,19,id),undefined);assert.equal(companyReaction(m,130,id),undefined);
   for(let i=0;i<turns.length;i++){
    for(const phase of [.05,.25,.49,threshold-.001]){
     const r=companyReaction(m,sample(m,i,phase),id);
     if(r){assert.ok('survivors' in m);assert.notEqual(turns[i].player,id);assert.equal(r.kind,'tense');}
    }
    const r=result(m,i,id);if(r){assert.ok(r.weight>0&&r.weight<=1.2);assert.deepEqual(r,result(m,i,id));}
   }
  }
  assert.equal(JSON.stringify(m),before);
 }
});
test('bowling: final ranking and real strike/spare/miss reactions',()=>{
 const m=makeGroupBowling(players,13),last=m.turns.length-1,rank=groupBowlingRanking(m);
 for(const id of players)assert.equal(result(m,last,id)?.kind,rank.find(r=>r.player===id)!.score===rank[0].score?'win':'loss');
 let strikes=0,misses=0;
 for(let i=0;i<last;i++){const t=m.turns[i],r=result(m,i,t.player as typeof players[number]);if(t.pins===10){strikes++;assert.equal(r?.kind,'cheer');}else if(t.pins===0){misses++;assert.equal(r?.kind,'regret');}}
 assert.ok(strikes>0&&misses>0);
});
test('pool: teammates support, misses/scratches and final teams use actual shot results',()=>{
 const m=makeTeamPool(players,18),last=m.shots.length-1;
 for(let i=0;i<last;i++){const s=m.shots[i],mate=m.teams[s.team].find(x=>x!==s.player)!;assert.equal(result(m,i,s.player as typeof players[number])?.kind,s.scratch||!s.points?'regret':'cheer');assert.equal(result(m,i,mate as typeof players[number])?.kind,'support');}
 for(const id of players)assert.equal(result(m,last,id)?.kind,m.winner===null?'draw':m.teams[m.winner].includes(id)?'win':'loss');
});
test('UNO penalties and skipped turns, UNO calls and final winner use actual card outcomes',()=>{
 let special=0,uno=0;
 for(let seed=0;seed<12;seed++){const m=makeGroupUno(players,seed),last=m.turns.length-1;
  for(let i=0;i<last;i++){const u=m.turns[i];if(u.penaltyPlayer){special++;assert.equal(result(m,i,u.penaltyPlayer as typeof players[number])?.kind,'regret');}
   if(u.card?.value==='skip'){special++;const id=players[(u.before.next+u.before.direction+players.length)%players.length];assert.equal(result(m,i,id)?.kind,'regret');}
   if(u.calledUno){uno++;assert.equal(result(m,i,u.player as typeof players[number])?.kind,'cheer');}}
  for(const id of players)assert.equal(result(m,last,id)?.kind,m.winner===null?'draw':m.winner===id?'win':'loss');
 }
 assert.ok(special>0&&uno>0);
});
test('Jenga: suspense does not reveal collapse, real collapse and survival distinguish participants',()=>{
 let collapsed=0;
 for(let seed=0;seed<20;seed++){const m=makeGroupJenga(players,seed),last=m.turns.length-1;
  for(const id of players){const r=companyReaction(m,sample(m,last,.4),id);assert.equal(r?.kind,m.turns[last].player===id?undefined:'tense');
   assert.equal(result(m,last,id)?.kind,m.collapsed===id?'loss':m.collapsed?'surprise':'relief');}
  if(m.collapsed)collapsed++;
 }
 assert.ok(collapsed>0);
});
test('same moment is reproducible yet friends use different amplitude and timing',()=>{
 const m=makeGroupBowling(players,13),i=m.turns.length-1,t=sample(m,i,.84);
 const a=companyReaction(m,t,'guest:kuzya'),b=companyReaction(m,t,'guest:yura');
 assert.ok(a&&b);assert.notEqual(a.weight,b.weight);assert.notDeepEqual(a,b);assert.equal(companyReaction(m,t,'guest:unknown'),undefined);
});
