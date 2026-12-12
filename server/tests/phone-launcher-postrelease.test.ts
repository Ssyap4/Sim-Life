import test from 'node:test';
import assert from 'node:assert/strict';
import {apps,PHONE_FOLDERS,PHONE_QUICK,phoneFolderFor,phoneSearch} from '../../src/phoneLauncher';
test('all existing apps are reachable in exactly one folder and quick links are unique',()=>{
 const ids=PHONE_FOLDERS.flatMap(g=>g.ids);assert.equal(ids.length,38);assert.equal(new Set(ids).size,38);
 assert.deepEqual([...ids].sort(),Object.keys(apps).sort());
 assert.equal(PHONE_QUICK.length,9);assert.equal(new Set(PHONE_QUICK).size,9);assert.equal(PHONE_QUICK[0],'contacts');assert.ok(phoneSearch('паб').includes('contacts'));
 for(const id of PHONE_QUICK)assert.ok(phoneFolderFor(id));
});
test('search resolves everyday Russian words, full names, mixed case and empty results',()=>{
 for(const [q,id] of [['еда','delivery'],['лесенка','furnishing'],['курсы','education'],['ВЕРДЕЛЛ','pets'],['счета','utilities'],['счета','finance'],['оплата интернет','internet'],['партнеру','messages'],['настройки игры','gameSettings'],['умные колонки','speakers'],['добрый доктор','health']] as const)assert.ok(phoneSearch(q).includes(id),q+' should find '+id);
 assert.deepEqual(phoneSearch('   '),phoneSearch(''));assert.equal(phoneSearch('').length,38);assert.deepEqual(phoneSearch('неизвестное приложение'),[]);
});
