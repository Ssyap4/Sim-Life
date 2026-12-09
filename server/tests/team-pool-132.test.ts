import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTeamPool,teamPoolFrame,replayTeamPoolShot,GROUP_POOL_SECONDS} from '../../src/shared/teamPool132';
const players=['vlad','alina','guest:kuzya','guest:yura'] as const;
test('doubles game is deterministic and gives each team two distinct players',()=>{
 const m=makeTeamPool(players,421);assert.deepEqual(m,makeTeamPool(players,421));assert.deepEqual(m.teams,[['vlad','guest:kuzya'],['alina','guest:yura']]);assert.ok(m.shots.length>0);
 assert.throws(()=>makeTeamPool(['vlad','alina','vlad','guest:yura'],1));
});
test('physics replay, scoring, team alternation and scratch rules are consistent',()=>{
 for(const seed of [1,17,42,99,421,777]){
  const m=makeTeamPool(players,seed),score=[0,0],next=[0,0];let team=0;
  for(let i=0;i<m.shots.length;i++){
   const shot=m.shots[i];assert.equal(shot.team,team);assert.equal(shot.player,m.teams[team][next[team]++%2]);
   if(i)assert.deepEqual(shot.start,m.shots[i-1].end);
   assert.deepEqual(replayTeamPoolShot(shot,shot.ticks),shot.end);
   assert.equal(shot.points,shot.end.slice(1).filter(b=>b.out).length-shot.start.slice(1).filter(b=>b.out).length);
   assert.ok(shot.end.every(b=>Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.vx===0&&b.vy===0));
   score[team]+=shot.points;if(!shot.points||shot.scratch)team=1-team;
  }
  assert.deepEqual(m.score,score);assert.ok(score[0]+score[1]<=9);assert.equal(m.finished,score[0]+score[1]===9);assert.equal(m.winner,score[0]===score[1]?null:score[0]>score[1]?0:1);
 }
});
test('scoreboard never counts a shot before its result, and finishes with the same totals',()=>{
 const m=makeTeamPool(players,2026);let old=[0,0];
 for(let t=0;t<=GROUP_POOL_SECONDS;t+=.25){const f=teamPoolFrame(m,t);assert.ok(f.score.every((n,i)=>n>=old[i]));assert.ok(f.completed<=m.shots.length);assert.ok(!f.aiming||!f.moving);old=f.score;}
 assert.deepEqual(old,m.score);
});
