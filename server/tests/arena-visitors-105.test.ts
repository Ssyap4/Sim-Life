import test from 'node:test';
import assert from 'node:assert/strict';
import {ARENA_VISITOR_STOPS,arenaVisitorRoute,arenaVisitorClear,buildArenaVisitors} from '../../src/game/ArenaVisitors105';
import * as THREE from 'three';
test('arena visitor loops avoid fixed station obstacles; guests yield to player positions and destinations',()=>{
 for(const stops of Object.values(ARENA_VISITOR_STOPS))for(const a of stops)for(const b of stops){const route=arenaVisitorRoute(a,b);assert.ok(route,JSON.stringify({a,b}));}
 assert.equal(arenaVisitorClear({x:1,z:2},[{x:1.4,z:2}]),false);
 assert.equal(arenaVisitorClear({x:1,z:2},[{x:2,z:2}]),true);
});
test('arena visitor loader has safe headless fallback and disposal',()=>{const parent=new THREE.Group(),v=buildArenaVisitors(parent);v.update(0,[],720);assert.equal(v.ready(),false);assert.equal(v.snapshot().length,3);v.dispose();assert.equal(parent.children.length,0);});
