import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {approachFor,stationById,floorFor,placeObstacles} from '../../src/shared/locations';
import {applyWorld,lakeTogetherTrip,localActivity,validWorld} from '../locations';
import {planTask} from '../tasks';
import {emptyGrove,validGrove,collectGrove,grovePoints} from '../../src/shared/lakeGrove';
import {findRoute} from '../../src/game/navigation';
import type {CharacterId,GameState} from '../../src/shared/protocol';
const at=(s:GameState,r:CharacterId,id:string)=>Object.assign(s.characters[r],approachFor(stationById('lake',id)!,r));
function buy(s:GameState,r:CharacterId,item:string){at(s,r,'lake-rental');const q=applyWorld(s,r,{type:'lake_rent',category:'grove',item});assert.ok(q.ok);return q.state;}
function visit(){const s=initialState();s.money=100000;const q=lakeTogetherTrip(s,'vlad','night');assert.ok(q.ok);return q.state;}
test('personal basket rental, shared supplies, validated collection and 180 second task',()=>{
 let s=visit();at(s,'vlad','lake-grove');assert.equal(localActivity(s,'vlad','lakeGatherMushrooms','lake-grove').ok,false);
 const money=s.money;s=buy(s,'vlad','basket');assert.equal(s.money,money-500);assert.equal(applyWorld(s,'vlad',{type:'lake_rent',category:'grove',item:'basket'}).ok,false);
 s=buy(s,'alina','basket');s=buy(s,'vlad','cezve');s=buy(s,'alina','coffee');s=buy(s,'vlad','kit');
 assert.equal(s.world.grove!.coffee,4);assert.ok(validWorld(s.world));assert.equal(planTask({type:'local_activity',station:'lake-grove',action:'lakeGatherMushrooms'})?.durationMs,180000);
 for(const role of ['vlad','alina'] as const){at(s,role,'lake-grove');const q=localActivity(s,role,'lakeGatherMushrooms','lake-grove');assert.ok(q.ok);s=q.state;}
 assert.equal(Object.values(s.world.grove!.mushrooms).reduce((a,b)=>a+b,0),16);
 assert.equal(validGrove({...emptyGrove(),coffee:-1}),false);
});
test('coffee consumes one brew and produces two portions, each +18 energy; mushroom dishes consume supplies',()=>{
 let s=visit();s=buy(s,'vlad','cezve');s=buy(s,'vlad','coffee');s=buy(s,'vlad','kit');
 const camp=s.world.lake!.vlad!;camp.tent='basic';camp.pitch='lake-pitch-1';camp.fire=true;
 at(s,'vlad','lake-fire-1');at(s,'alina','lake-fire-1');
 const money=s.money;let q=localActivity(s,'vlad','lakeBrewCoffee','lake-fire-1');assert.ok(q.ok);s=q.state;
 assert.equal(s.world.grove!.coffee,3);assert.equal(s.world.lake!.vlad!.meals!.coffee,2);assert.equal(s.money,money);
 for(const role of ['vlad','alina'] as const){s.characters[role].energy=40;q=localActivity(s,role,'lakeDrinkCoffee','lake-fire-1');assert.ok(q.ok);s=q.state;assert.equal(s.characters[role].energy,58);}
 assert.equal(s.world.lake!.vlad!.meals!.coffee,0);assert.equal(planTask({type:'local_activity',station:'lake-fire-1',action:'lakeDrinkCoffee'})?.durationMs,180000);
 s.world.grove!.mushrooms={porcini:1,birch:1,chanterelle:3,aspen:1};
 q=localActivity(s,'alina','lakeCookChanterelleCream','lake-fire-1');assert.ok(q.ok);s=q.state;
 assert.equal(s.world.grove!.mushrooms.chanterelle,0);assert.equal(s.world.grove!.kits,0);assert.equal(s.world.lake!.vlad!.meals!.chanterelleCream,2);assert.ok(validWorld(s.world));
});
test('grove approach and both gathering lanes are on reachable dry land',()=>{
 const st=stationById('lake','lake-grove')!,floor=floorFor('lake'),obstacles=placeObstacles('lake');
 for(const role of ['vlad','alina'] as const){const a=approachFor(st,role);assert.ok(findRoute(a,approachFor(stationById('lake','lake-rental')!,role),obstacles,floor));for(const p of grovePoints(role))assert.ok(findRoute(a,p,obstacles,floor));}
 const g=emptyGrove();collectGrove(g,()=>.5);assert.equal(g.mushrooms.chanterelle,8);
});
