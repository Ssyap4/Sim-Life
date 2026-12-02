import test from 'node:test';
import assert from 'node:assert/strict';
import {cafeWaiterRoute} from '../../src/game/CafeWaiter';
import {STATIONS} from '../../src/shared/locations';
test('every cafe table is reachable by a waiter route, invalid stations are not',()=>{
 for(const t of STATIONS.cafe.filter(t=>t.action.kind==='dine'))assert.ok(cafeWaiterRoute(t.id)?.length,t.id);
 assert.equal(cafeWaiterRoute('terminal'),null);
});
