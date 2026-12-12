import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {marketStoragePreview} from '../../src/shared/marketStorage142';
import {MARKET_PRODUCTS,MARKET_TROLLEY_CAPACITY,MARKET_BASKET_CAPACITY} from '../../src/shared/market';
import {FRIDGE_CAPACITY,storageUsage} from '../../src/shared/storageSpace';
import {quoteCart,checkout} from '../market';
import {applyWorld} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';

test('physical trolley handles more than 35 distinct products; delivery keeps its original safety limit',()=>{
 const state=initialState();state.money=100000;
 for(const id of Object.keys(state.pantry) as (keyof typeof state.pantry)[])state.pantry[id]=0;
 const lines=MARKET_PRODUCTS.filter(p=>p.kind==='grocery').slice(0,36).map(p=>({id:p.id,quantity:1}));
 assert.equal(lines.length,36);
 assert.equal(quoteCart(lines).ok,false);
 assert.equal(quoteCart(lines,MARKET_TROLLEY_CAPACITY,MARKET_TROLLEY_CAPACITY).ok,true);
 const preview=marketStoragePreview(state,lines,'trolley');
 assert.ok(preview.ok,preview.reason);
 const paid=checkout(state,'alina',lines,true);
 assert.ok(paid.ok);
 assert.deepEqual(storageUsage(paid.state),preview.after);
 assert.equal(state.money,100000);
 assert.equal(marketStoragePreview(state,lines,'basket').ok,false);
 assert.equal(checkout(state,'vlad',lines,true,MARKET_BASKET_CAPACITY).ok,false);
});

test('preview blocks adding without a carrier and reports shared fridge/cupboard capacity',()=>{
 const s=initialState();s.money=100000;
 const lines=[{id:'grocery:milk',quantity:1},{id:'grocery:bread',quantity:1}];
 assert.equal(marketStoragePreview(s,lines,null).ok,false);
 assert.equal(FRIDGE_CAPACITY,48);
 for(const role of ['vlad','alina'] as const){
  const before=structuredClone(s);
  const p=marketStoragePreview(s,lines,'basket'),result=checkout(s,role,lines,true,MARKET_BASKET_CAPACITY);
  assert.ok(p.ok,p.reason);assert.ok(result.ok);
  assert.deepEqual(storageUsage(result.state),p.after);
  assert.deepEqual(s,before);
 }
 s.meals.omelette=24;
 const blocked=marketStoragePreview(s,lines,'trolley');
 assert.equal(blocked.ok,false);assert.match(blocked.reason,/холодильнике/i);
 assert.equal(checkout(s,'alina',lines,true).ok,false);
});

test('cashier checks carrier capacity and latest shared state atomically',()=>{
 const s=initialState();s.money=100000;s.world.places.alina='market';
 Object.assign(s.characters.alina,approachFor(stationById('market','self-checkout')!,'alina'));
 const lines=[{id:'grocery:milk',quantity:10},{id:'grocery:bread',quantity:10},{id:'grocery:rice',quantity:1}];
 const command={type:'store_pay',sequence:s.world.sequence.alina,lines,carrier:'basket'};
 const blocked=applyWorld(s,'alina',command);
 assert.equal(blocked.ok,false);assert.equal(s.money,100000);
 assert.equal(applyWorld(s,'alina',{...command,carrier:'invalid'}).ok,false);
 const milk=[{id:'grocery:milk',quantity:1}];
 assert.ok(marketStoragePreview(s,milk,'basket').ok);
 s.meals.omelette=24;
 assert.equal(applyWorld(s,'alina',{...command,lines:milk}).ok,false);
 assert.equal(s.money,100000);
});
test('Shared carriers require the right physical stand, are independent, and clear after payment',()=>{
 let s=initialState();s.money=100000;
 s.world.places.vlad='market';s.world.places.alina='market';
 const basket=stationById('market','market-baskets')!,trolley=stationById('market','market-trolleys')!;
 Object.assign(s.characters.vlad,approachFor(basket,'vlad'));
 Object.assign(s.characters.alina,approachFor(trolley,'alina'));
 assert.equal(applyWorld(s,'vlad',{type:'market_carrier_set',station:trolley.id,carrier:'trolley'}).ok,false);
 assert.equal(applyWorld(s,'vlad',{type:'market_carrier_set',station:basket.id,carrier:'trolley'}).ok,false);
 const picked=applyWorld(s,'vlad',{type:'market_carrier_set',station:basket.id,carrier:'basket'});assert.ok(picked.ok);s=picked.state;
 const second=applyWorld(s,'alina',{type:'market_carrier_set',station:trolley.id,carrier:'trolley'});assert.ok(second.ok);s=second.state;
 assert.deepEqual(s.world.marketCarriers,{vlad:'basket',alina:'trolley'});assert.equal(s.money,100000);
 const returned=applyWorld(s,'alina',{type:'market_carrier_set',station:trolley.id,carrier:null});assert.ok(returned.ok);
 assert.deepEqual(returned.state.world.marketCarriers,{vlad:'basket'});
 Object.assign(s.characters.vlad,approachFor(stationById('market','checkout')!,'vlad'));
 const pay={type:'store_pay',sequence:s.world.sequence.vlad,lines:[{id:'grocery:milk',quantity:1}],carrier:'basket'};
 assert.equal(applyWorld(s,'vlad',{...pay,carrier:'trolley'}).ok,false);
 const bought=applyWorld(s,'vlad',pay);assert.ok(bought.ok);assert.deepEqual(bought.state.world.marketCarriers,{alina:'trolley'});assert.equal(bought.state.money,99905);
});