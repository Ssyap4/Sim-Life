import test from 'node:test';
import assert from 'node:assert/strict';
import {FailedPetRouteMemo,petNavigationGeometry} from '../../src/game/PetNavigation';
test('stationary failed companion route is not recomputed at 60 fps; every changed input retries',()=>{
 let attempts=0,reachable=false;
 const memo=new FailedPetRouteMemo((from,to)=>{attempts++;return reachable?{from:{...from},path:[{...to}]}:null;});
 const room={minX:-5,maxX:5,minZ:-5,maxZ:5},a={x:0,z:0},b={x:3,z:0};
 let geometry=petNavigationGeometry([],room);
 for(let i=0;i<600;i++)assert.equal(memo.attempt(a,b,geometry),null);
 assert.equal(attempts,1);
 a.x=.001;memo.attempt(a,b,geometry);assert.equal(attempts,2);
 b.z=.001;memo.attempt(a,b,geometry);assert.equal(attempts,3);
 geometry=petNavigationGeometry([],room);memo.attempt(a,b,geometry);assert.equal(attempts,4);
 memo.reset();reachable=true;
 assert.deepEqual(memo.attempt(a,b,geometry),{from:a,path:[b]});
 assert.ok(memo.attempt(a,b,geometry));assert.equal(attempts,6);
});
