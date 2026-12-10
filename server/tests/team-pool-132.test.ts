import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTeamPool,teamPoolFrame,replayTeamPoolShot,TeamPoolReplay,poolWorldPoint,teamPoolHand,teamPoolPosition,poolShotAxis,GROUP_POOL_TRAVEL,GROUP_POOL_SECONDS} from '../../src/shared/teamPool132';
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

test('incremental replay agrees with authoritative shot at arbitrary times, including backwards seek',()=>{
 const m=makeTeamPool(players,42),r=new TeamPoolReplay();
 for(const shot of m.shots.slice(0,4)){for(const fraction of [0,.15,.4,.7,.2,.9,1]){const n=Math.floor(shot.ticks*fraction);assert.deepEqual(r.frame(shot,n),n===0?shot.start:replayTeamPoolShot(shot,n));}}
 assert.deepEqual(poolWorldPoint({x:.5,y:1}),{x:1.12,z:.64});
});
test('group travel is outside active shots and only current player takes the cue',()=>{
 const m=makeTeamPool(players,7);assert.equal(teamPoolFrame(m,GROUP_POOL_TRAVEL-1).playing,false);assert.equal(teamPoolFrame(m,GROUP_POOL_SECONDS-GROUP_POOL_TRAVEL).playing,false);
 const t=GROUP_POOL_TRAVEL+110/m.shots.length*.52,frame=teamPoolFrame(m,t);assert.equal(players.filter(p=>teamPoolHand(m,t,p,{x:0,z:-1.355}).reach).length,1);assert.equal(teamPoolHand(m,t,frame.shot.player,{x:0,z:-1.355}).reach,true);
});

import {buildVenueStation,animateVenueStation} from '../../src/game/VenueArt';
import {stationById} from '../../src/shared/locations';
import {newConsoleMatch} from '../../src/shared/consoleCatalog';
test('real scene table displays all ten simulated balls at physical coordinates',()=>{
 const pool=makeTeamPool(players,99),table=buildVenueStation(stationById('venue','venue-billiards')!,[],[]);table.name='venueBilliards';
 const moving=table.children[1],balls=moving.children;assert.equal(balls.length,10);
 for(const t of [0,20,24,36,64,100,130,150]){
  animateVenueStation(table,t,{game:'venueBilliards',match:newConsoleMatch(true,'vlad'),started:0,pool});
  const f=teamPoolFrame(pool,t),expected=f.ticks===0?f.shot.start:replayTeamPoolShot(f.shot,f.ticks);
  for(let i=0;i<10;i++){const pos=poolWorldPoint(expected[i]);assert.equal(balls[i].visible,!expected[i].out);assert.ok(Math.hypot(balls[i].position.x-pos.x,balls[i].position.z-pos.z)<1e-8);}
 }
 animateVenueStation(table,151);assert.equal(balls.filter(b=>b.visible).length,8);
});

test('group cue aims at the white ball rather than table center',()=>{const match=makeTeamPool(players,42);let elapsed=20;const span=110/match.shots.length;for(const shot of match.shots){const hand=teamPoolHand(match,elapsed+span*.52,shot.player,{x:0,z:-1.355});assert.deepEqual(hand.aim,poolWorldPoint(shot.start[0]));assert.ok(hand.reach);const axis=poolShotAxis(shot.angle);assert.ok(Math.abs((hand.aim.x-hand.x)*axis.z-(hand.aim.z-hand.z)*axis.x)<1e-8);assert.ok(Math.hypot(hand.x-hand.body.x,hand.z-hand.body.z)<.7);const lateral=(hand.aim.x-hand.body.x)*axis.z-(hand.aim.z-hand.body.z)*axis.x;assert.ok(Math.abs(lateral-.42)<1e-8,'cue line must be beside the torso');elapsed+=span;}});

import {pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {floorFor,placeObstacles} from '../../src/shared/locations';
test('all four players rotate around the table along clear paths with separation',()=>{const st=stationById('venue','venue-billiards')!,obs=placeObstacles('venue'),floor=floorFor('venue');for(const seed of [1,42,99,777]){const m=makeTeamPool(players,seed);let previous:ReturnType<typeof teamPoolPosition>[]|undefined;for(let t=20;t<=134;t+=.05){const poses=players.map(id=>teamPoolPosition(m,t,id));for(let i=0;i<4;i++){const p=poses[i],world={x:st.center.x+p.x,z:st.center.z+p.z};assert.ok(pointIsClear(world,obs,floor));for(let j=i+1;j<4;j++)assert.ok(Math.hypot(p.x-poses[j].x,p.z-poses[j].z)>.85);if(previous){const v=previous[i];assert.ok(Math.hypot(p.x-v.x,p.z-v.z)<.13);assert.ok(segmentIsClear({x:st.center.x+v.x,z:st.center.z+v.z},world,obs,floor));}}previous=poses;}}});
