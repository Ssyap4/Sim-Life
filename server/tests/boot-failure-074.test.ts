import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bootFailureKind} from '../../src/core/bootFailure';
test('startup diagnostic classifies errors without showing URLs or private messages',()=>{
 assert.equal(bootFailureKind(new Error('Unable to preload CSS for https://private.invalid/a.css')),'CSS-LOAD');
 assert.equal(bootFailureKind(new TypeError('Failed to fetch dynamically imported module: https://private.invalid/a.js')),'MODULE-LOAD');
 assert.equal(bootFailureKind(new SyntaxError('private message')),'MODULE-SYNTAX');
 assert.equal(bootFailureKind(new ReferenceError('private message')),'MODULE-REFERENCE');
 assert.equal(bootFailureKind(new TypeError('private message')),'MODULE-TYPE');
 for(const kind of ['CSS-HTTP-401','CSS-MIME','CSS-NETWORK','CSS-EMPTY','CSS-ORIGIN'])assert.equal(bootFailureKind(new Error(kind)),kind);
 assert.equal(bootFailureKind(new Error('CSS-HTTP-401 private token')),'MODULE-OTHER');
 assert.equal(bootFailureKind('private token'),'MODULE-OTHER');
});
