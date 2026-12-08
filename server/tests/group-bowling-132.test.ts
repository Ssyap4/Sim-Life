import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGroupBowling,groupBowlingRanking,groupBowlingFrame,groupBowlingLiveScores,GROUP_BOWL_DURATION,GROUP_BOWL_TRAVEL} from '../../src/shared/groupBowling132';
const players=['vlad','alina','guest:kuzya','guest:yura'] as const;
test('group bowling is deterministic, fair in frame count and ordered by player',()=>{
 const m=makeGroupBowling(players,182);
 assert.deepEqual(m,makeGroupBowling(players,182));assert.notDeepEqual(m,makeGroupBowling(players,183));
 assert.ok(m.frames.every(row=>row.length===5));
 for(let f=0;f<5;f++)assert.deepEqual([...new Set(m.turns.filter(t=>t.frame===f).map(t=>t.player))],players);
 const ranking=groupBowlingRanking(m);assert.equal(ranking.length,4);assert.ok(ranking.every((r,i)=>i===0||ranking[i-1].score>=r.score));
});
test('legal rolls, strike and spare bonuses and final frame are valid across seeds',()=>{
 for(let seed=0;seed<150;seed++){const m=makeGroupBowling(players,seed,10);for(const row of m.frames){let cumulative=0;for(let i=0;i<row.length;i++){const r=row[i].rolls,n=row.slice(i+1).flatMap(f=>f.rolls);assert.ok(r.every(p=>Number.isInteger(p)&&p>=0&&p<=10));if(r[0]<10)assert.ok(r[0]+r[1]<=10);
 if(i===9){assert.equal(r.length,r[0]===10||r[0]+r[1]===10?3:2);if(r[0]===10&&r[1]<10)assert.ok(r[1]+r[2]<=10);}
 else assert.equal(r.length,r[0]===10?1:2);
 cumulative+=r.reduce((a,b)=>a+b,0)+(i===9?0:r[0]===10?n[0]+n[1]:r[0]+r[1]===10?n[0]:0);
 assert.equal(row[i].score,cumulative);
 }assert.ok(cumulative<=300);}}
});
test('rejects duplicate participants and unsupported company sizes',()=>{
 assert.throws(()=>makeGroupBowling(['vlad','alina'],1));assert.throws(()=>makeGroupBowling(['vlad','vlad','guest:kuzya'],1));assert.throws(()=>makeGroupBowling(players,1,11));
});

test('synchronized timeline reveals each roll exactly once and never shows future points',()=>{
 for(let seed=0;seed<100;seed++){const m=makeGroupBowling(players,seed);let old=0;let previous=groupBowlingLiveScores(m,0);for(let t=0;t<=GROUP_BOWL_DURATION;t+=.25){const f=groupBowlingFrame(m,t);assert.ok(f.completed>=old&&f.completed<=m.turns.length);assert.ok(f.fallen<=10);assert.ok(!(f.reach&&f.ball));const rows=groupBowlingLiveScores(m,f.completed);assert.ok(rows.every((r,i)=>r.score>=previous[i].score));previous=rows;old=f.completed;}assert.equal(old,m.turns.length);assert.deepEqual(previous.map(r=>r.score),m.frames.map(row=>row.at(-1)!.score));assert.equal(groupBowlingFrame(m,GROUP_BOWL_TRAVEL-1).playing,false);}
});
