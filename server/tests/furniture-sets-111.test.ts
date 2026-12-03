import assert from 'node:assert/strict';
import test from 'node:test';
import {initialState} from '../../src/shared/protocol';
import {
  FURNITURE_BY_ID,FURNITURE_SET_BY_ID,FURNITURE_SETS,PURCHASABLE_FURNITURE,
  FURNITURE_DELIVERY,furnitureSetPrice,furnitureSetSubtotal,isValidFurnishing,
} from '../../src/shared/furniture';
import {applyFurnishing} from '../furnishing';

test('curated room sets contain only live purchasable SKUs and honest calculated prices',()=>{
  assert.equal(FURNITURE_SETS.length,5);
  assert.equal(new Set(FURNITURE_SETS.map(set=>set.id)).size,FURNITURE_SETS.length);
  for(const set of FURNITURE_SETS){
    assert.ok(set.items.length>=2);
    assert.ok(set.items.every(part=>PURCHASABLE_FURNITURE.some(item=>item.id===part.sku)));
    assert.ok(set.items.every(part=>FURNITURE_BY_ID.has(part.sku)&&Number.isSafeInteger(part.quantity)&&part.quantity>0));
    assert.ok(furnitureSetSubtotal(set.id)>furnitureSetPrice(set.id));
    assert.ok(furnitureSetPrice(set.id)>0);
  }
  assert.ok(FURNITURE_SET_BY_ID.has('pet-corner'));
});

test('set checkout charges one delivery, applies the bundle discount and creates one atomic shipment',()=>{
  const state=initialState();state.money=250000;
  const set=FURNITURE_SET_BY_ID.get('dining-room')!;
  const count=set.items.reduce((sum,item)=>sum+item.quantity,0);
  const cost=furnitureSetPrice(set.id)+FURNITURE_DELIVERY.regular.fee;
  const bought=applyFurnishing(state,'vlad',{type:'furniture_set_order',setId:set.id,finish:'sage',shipping:'regular'},100);
  assert.ok(bought.ok);
  assert.equal(bought.state.money,state.money-cost);
  assert.equal(bought.state.furnishing.orders.length,count);
  assert.equal(bought.state.furnishing.nextId,1+count);
  assert.equal(new Set(bought.state.furnishing.orders.map(item=>item.bundleId)).size,1);
  assert.ok(bought.state.furnishing.orders.every(item=>item.bundle===set.id&&item.finish==='sage'&&item.readyAt===100+FURNITURE_DELIVERY.regular.minutes));
  assert.equal(bought.state.ledger.at(-1)?.amount,cost);
  assert.ok(isValidFurnishing(bought.state.furnishing));
  assert.equal(state.money,250000,'the source snapshot is immutable');
});

test('set checkout rejects unknown bundles and insufficient money without partial orders',()=>{
  const state=initialState();state.money=1000;
  const denied=applyFurnishing(state,'vlad',{type:'furniture_set_order',setId:'unknown' as never,finish:'oak',shipping:'express'},0);
  assert.equal(denied.ok,false);
  const poor=applyFurnishing(state,'alina',{type:'furniture_set_order',setId:'bedroom',finish:'oak',shipping:'express'},0);
  assert.equal(poor.ok,false);
  assert.equal(state.furnishing.orders.length,0);
  assert.equal(state.money,1000);
});

test('set delivery cannot be unpacked early and becomes all stored items atomically',()=>{
  const state=initialState();state.money=100000;
  const set=FURNITURE_SET_BY_ID.get('pet-corner')!;
  const bought=applyFurnishing(state,'vlad',{type:'furniture_set_order',setId:set.id,finish:'terracotta',shipping:'express'},200);
  assert.ok(bought.ok);
  const bundleId=bought.state.furnishing.orders[0].bundleId!;
  const readyAt=bought.state.furnishing.orders[0].readyAt;
  const partial=structuredClone(bought.state);partial.furnishing.orders.pop();
  assert.equal(applyFurnishing(partial,'vlad',{type:'furniture_set_unbox',bundleId},readyAt).ok,false,'incomplete bundle cannot unpack');
  assert.equal(partial.furnishing.orders.length,3);
  assert.equal(applyFurnishing(bought.state,'vlad',{type:'furniture_unbox',id:bought.state.furnishing.orders[0].id},readyAt).ok,false,'single parcel cannot split a set');
  const early=applyFurnishing(bought.state,'alina',{type:'furniture_set_unbox',bundleId},readyAt-1);
  assert.equal(early.ok,false);
  assert.equal(bought.state.furnishing.orders.length,4);
  const unpacked=applyFurnishing(bought.state,'alina',{type:'furniture_set_unbox',bundleId},readyAt);
  assert.ok(unpacked.ok);
  assert.equal(unpacked.state.furnishing.orders.length,0);
  assert.equal(unpacked.state.furnishing.stored.length,4);
  assert.ok(unpacked.state.furnishing.stored.every(item=>item.finish==='terracotta'));
  assert.ok(isValidFurnishing(unpacked.state.furnishing));
  assert.equal(applyFurnishing(unpacked.state,'vlad',{type:'furniture_set_unbox',bundleId},readyAt).ok,false);
});

test('single-item deliveries remain backward compatible and bundle metadata is validated',()=>{
  const state=initialState();
  const bought=applyFurnishing(state,'vlad',{type:'furniture_order',sku:'stool-cube',finish:'oak',shipping:'express',quantity:1},0);
  assert.ok(bought.ok);
  assert.equal(bought.state.furnishing.orders[0].bundleId,undefined);
  assert.ok(isValidFurnishing(bought.state.furnishing));
  const corrupted=structuredClone(bought.state.furnishing);
  corrupted.orders[0].bundleId=999;
  corrupted.orders[0].bundle='pet-corner';
  assert.equal(isValidFurnishing(corrupted),false);
  const orphan=structuredClone(bought.state.furnishing);
  orphan.orders[0].bundle='pet-corner';
  assert.equal(isValidFurnishing(orphan),false);
});
