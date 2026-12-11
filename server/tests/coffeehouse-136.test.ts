import assert from 'node:assert/strict';
import test from 'node:test';
import {COFFEEHOUSE_COFFEE,COFFEEHOUSE_TEA,COFFEEHOUSE_DESSERTS,COFFEEHOUSE_BEANS,coffeehouseItem,isCoffeehouseItem,isCoffeehouseBean,coffeehouseOpen} from '../../src/shared/coffeehouse136';
test('independent coffeehouse catalogue has unique valid ids and positive prices and times',()=>{
 const groups=[COFFEEHOUSE_COFFEE,COFFEEHOUSE_TEA,COFFEEHOUSE_DESSERTS];
 const ids=groups.flatMap(g=>Object.keys(g));
 assert.equal(ids.length,26);assert.equal(new Set(ids).size,ids.length);
 for(const id of ids){const item=coffeehouseItem(id);assert.ok(item);assert.ok(item.price>0);assert.ok(item.prep>0);assert.ok(item.minutes>0);assert.ok(isCoffeehouseItem(id));}
 assert.equal(coffeehouseItem('cappuccino')?.group,'coffee');
 assert.equal(coffeehouseItem('sencha')?.group,'tea');
 assert.equal(coffeehouseItem('brownie')?.group,'dessert');
 for(const id of ['beer','constructor','__proto__',null,42])assert.equal(coffeehouseItem(id),undefined);
});
test('coffeehouse bean origins, herbal energy and serving vessels',()=>{
 assert.equal(Object.keys(COFFEEHOUSE_BEANS).length,3);
 for(const id of Object.keys(COFFEEHOUSE_BEANS))assert.ok(isCoffeehouseBean(id));
 assert.equal(isCoffeehouseBean('__proto__'),false);
 assert.equal(COFFEEHOUSE_TEA.mint.energy,0);
 assert.equal(COFFEEHOUSE_TEA.berry.energy,0);
 assert.equal(COFFEEHOUSE_TEA.buckthorn.energy,0);
 assert.equal(COFFEEHOUSE_COFFEE.icedLatte.cup,'iced');
 assert.equal(COFFEEHOUSE_COFFEE.espresso.cup,'espresso');
});
test('coffeehouse trading hours respect opening and closing boundaries',()=>{
 for(const minute of [-1,0,479,1320,1439,1440,NaN])assert.equal(coffeehouseOpen(minute),false);
 for(const minute of [480,720,1319])assert.equal(coffeehouseOpen(minute),true);
});
