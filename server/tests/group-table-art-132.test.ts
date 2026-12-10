import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGroupUno,makeGroupJenga,GROUP_TABLE_TRAVEL,GROUP_TABLE_SECONDS} from '../../src/shared/groupTable132';
import {groupTableView,groupTableHand,tablePlayerSeat,jengaPoint} from '../../src/shared/groupTableView132';
import {buildVenueStation,animateVenueStation} from '../../src/game/VenueArt';
import {stationById} from '../../src/shared/locations';
import {newConsoleMatch} from '../../src/shared/consoleCatalog';
const players=['vlad','alina','guest:kuzya','guest:yura'] as const;
test('table presentation uses completed turns, distinct seats and exactly one reaching player',()=>{
 for(const match of [makeGroupUno(players,17),makeGroupJenga(players,17)]){
  assert.equal(new Set(match.players.map(p=>JSON.stringify(tablePlayerSeat(match,p)))).size,4);
  const span=110/match.turns.length;
  for(let i=0;i<match.turns.length;i++){
   const t=GROUP_TABLE_TRAVEL+(i+.36)*span,v=groupTableView(match,t);
   assert.equal(v.f.completed,i);assert.equal(v.turn.player,match.turns[i].player);
   const hands=players.filter(p=>groupTableHand(match,t,p).reach);
   assert.equal(hands.length,v.moving?1:0);if(v.moving)assert.equal(hands[0],v.turn.player);
   if(v.kind==='uno')assert.deepEqual(v.state,v.turn.before);else assert.deepEqual(v.rows,v.turn.before);
   const next=groupTableView(match,GROUP_TABLE_TRAVEL+(i+.8)*span);
   if(next.kind==='uno')assert.deepEqual(next.state,next.turn.after);else assert.deepEqual(next.rows,next.turn.after);
  }
  assert.equal(groupTableView(match,GROUP_TABLE_SECONDS).f.completed,match.turns.length);
 }
});
test('real scene group Jenga renders 36 blocks and the selected move without fake collapse',()=>{
 const match=makeGroupJenga(players,17),station=buildVenueStation(stationById('venue','venue-jenga')!,[],[]);
 station.name='venueJenga';const group=station.getObjectByName('GroupTable132')!;
 for(const t of [20,30,50,80,110,130]){animateVenueStation(station,t,{game:'venueJenga',match:newConsoleMatch(true,'vlad'),started:0,table:match});assert.equal(group.visible,true);assert.equal(group.children.filter(c=>c.visible).length,36);const v=groupTableView(match,t);if(v.kind==='jenga'&&v.moving){assert.ok(group.children.some(c=>c.position.distanceTo({x:v.point.x,y:v.point.y,z:v.point.z} as never)<1e-8));}}
 assert.equal(jengaPoint(0,1).y,.834);animateVenueStation(station,151);assert.equal(group.visible,false);
});
test('real scene UNO keeps group meshes separate and restores solo mode',()=>{
 const match=makeGroupUno(players,3),station=buildVenueStation(stationById('venue','venue-uno')!,[],[]);station.name='venueUno';const group=station.getObjectByName('GroupTable132')!;
 animateVenueStation(station,21,{game:'venueUno',match:newConsoleMatch(true,'vlad'),started:0,table:match});assert.equal(group.visible,true);
 assert.ok(group.children.filter(c=>c.visible).length>=4);animateVenueStation(station,151);assert.equal(group.visible,false);
});
