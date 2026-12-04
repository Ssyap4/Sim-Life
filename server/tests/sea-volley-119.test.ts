import test from 'node:test';
import assert from 'node:assert/strict';
import {volleyMatch,volleyBall,volleyPlayer,volleyScore,volleySeed,VOLLEY_NET,VOLLEY_SECONDS} from '../../src/shared/seaVolley';
import {seaMotion} from '../../src/shared/seaMotion';
test('five seeded rallies have distinct winners, valid points and exact score',()=>{
 const outcomes=new Set<string>(),kinds=new Set<string>(),faults=new Set<string>();
 for(let seed=1;seed<=100;seed++){
  const rounds=volleyMatch(volleySeed(seed,100-seed));
  assert.equal(rounds.length,5);assert.deepEqual(rounds,volleyMatch(volleySeed(seed,100-seed)));
  let count=0;
  for(const [i,r] of rounds.entries()){
   assert.ok(r.end<VOLLEY_SECONDS);
   if(i){assert.ok(rounds[i-1].end+1<r.start);assert.equal(r.strikes[0].role,rounds[i-1].winner);}
   faults.add(r.fault);
   for(const [j,s] of r.strikes.entries()){
    kinds.add(s.kind);if(j)assert.notEqual(s.role,r.strikes[j-1].role);
    const ball=volleyBall(rounds,s.time)!;
    assert.ok(Math.hypot(ball.x-s.point.x,ball.y-s.point.y,ball.z-s.point.z)<1e-8);
    const player=volleyPlayer(rounds,s.role,s.time);
    assert.equal(player.kind,s.kind);assert.equal(player.hit,1);
    assert.ok(Math.hypot(player.x-s.x,player.z-s.z)<1e-8);
    if(j){const a=r.strikes[j-1],u=-a.point.x/(s.point.x-a.point.x),net=volleyBall(rounds,a.time+u*(s.time-a.time))!;assert.ok(net.y>=VOLLEY_NET+.20-1e-8);}
   }
   const final=volleyScore(rounds,r.end);count++;
   assert.equal(final.vlad+final.alina,count);
   assert.equal(volleyBall(rounds,r.end)!.y,.105);
  }
  const score=volleyScore(rounds,VOLLEY_SECONDS);assert.equal(score.vlad+score.alina,5);outcomes.add(score.vlad+':'+score.alina);
 }
 assert.ok(outcomes.size>=4);assert.ok(kinds.size>=5);assert.equal(faults.size,3);
});
test('both residents see the same ball and score and remain on their own half',()=>{
 const seed=volleySeed(53,78);
 for(let i=35;i<=940;i++){
  const p=i/1000,v=seaMotion('seaVolley','vlad',p,10,seed,true)!,a=seaMotion('seaVolley','alina',p,10,seed,true)!;
  assert.deepEqual(v.volley!.score,a.volley!.score);assert.deepEqual(v.volley!.ball,a.volley!.ball);
  assert.ok(v.x<10.4&&a.x>10.4);
  assert.ok(v.y>=0&&a.y>=0);
  assert.ok(Math.abs(v.z-20.25)<=3&&Math.abs(a.z-20.25)<=3);
 }
});

test('rally starts and finishes without overlapping the next serve',()=>{for(let seed=0;seed<120;seed++){const m=volleyMatch(seed);for(let i=1;i<m.length;i++)assert.ok(m[i-1].end+1<m[i].start);}});
