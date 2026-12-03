import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyWorld,validWorld} from '../locations';
import {approachFor,stationById,STATIONS,DELIVERY_FEE} from '../../src/shared/locations';
import {MARKET_PRODUCTS,marketProduct,basketPrice} from '../../src/shared/market';
import {grantCart} from '../market';
import {PET_SHOP_FOOD} from '../../src/shared/petShop';
import {PET_TOYS,toyOwned} from '../../src/shared/petToys';

function atCash(){
  const s=initialState();s.money=100000;
  for(const role of ['vlad','alina'] as const){
    Object.assign(s.characters[role],approachFor(stationById('home','family-car')!,role));
  }
  const trip=applyWorld(s,'vlad',{type:'car_travel',place:'petshop'});assert.ok(trip.ok);
  const a=trip.state;
  for(const role of ['vlad','alina'] as const){
    a.world.places[role]='petshop';Object.assign(a.characters[role],approachFor(stationById('petshop','pet-cash')!,role));
  }
  return a;
}
const dog=PET_SHOP_FOOD.find(p=>p.id==='verdell-dry-1')!;
const cat=PET_SHOP_FOOD.find(p=>p.id==='simba-wet-2')!;
function command(s:ReturnType<typeof atCash>,role:'vlad'|'alina'='vlad'){
  return {type:'pet_cart_pay',sequence:s.world.sequence[role],expectedMoney:s.money,expectedTotal:dog.price*2+cat.price,lines:[{id:dog.id,quantity:2},{id:cat.id,quantity:1}]};
}
test('mixed food basket is atomic; receipt and sequence recorded once; replay rejected',()=>{
  const s=atCash(),cmd=command(s),result=applyWorld(s,'vlad',cmd);assert.ok(result.ok);
  const n=result.state;assert.equal(n.money,s.money-cmd.expectedTotal);
  assert.equal(n.petFood.verdell,s.petFood.verdell+20);assert.equal(n.petFood.simba,s.petFood.simba+10);
  assert.equal(n.pets.verdell.foodQueue?.length,20);assert.equal(n.pets.simba.foodQueue?.length,10);
  assert.equal(n.world.sequence.vlad,s.world.sequence.vlad+1);assert.equal(n.ledger.at(-1)?.amount,cmd.expectedTotal);
  assert.equal(n.ledger.length,s.ledger.length+1);assert.equal(applyWorld(n,'vlad',cmd).ok,false);
});
test('second player cannot pay an outdated quote; invalid items and capacity do not mutate source',()=>{
  const s=atCash(),cmd=command(s),other=command(s,'alina'),before=structuredClone(s);
  for(const bad of [{...cmd,expectedTotal:1},{...cmd,lines:[...cmd.lines,{id:'fake',quantity:1}]},{...cmd,lines:[...cmd.lines,cmd.lines[0]]},{...cmd,lines:[{id:dog.id,quantity:10}]}]){
    assert.equal(applyWorld(s,'vlad',bad).ok,false);assert.deepEqual(s,before);
  }
  const paid=applyWorld(s,'vlad',cmd);assert.ok(paid.ok);
  assert.equal(applyWorld(paid.state,'alina',other).ok,false);
  const poor=atCash();poor.money=1;assert.equal(applyWorld(poor,'vlad',command(poor)).ok,false);
  const away=initialState();assert.equal(applyWorld(away,'vlad',command(away)).ok,false);
});
test('food and unowned toy can be paid together; duplicate toy fails atomically',()=>{
  const s=atCash(),toy=PET_TOYS.find(p=>!toyOwned(s.pets[p.pet],p.id))!;assert.ok(toy);
  const cmd={...command(s),expectedTotal:dog.price+toy.price,lines:[{id:dog.id,quantity:1},{id:toy.id,quantity:1}]};
  const r=applyWorld(s,'vlad',cmd);assert.ok(r.ok);assert.ok(toyOwned(r.state.pets[toy.pet],toy.id));assert.equal(r.state.money,s.money-cmd.expectedTotal);
  const before=structuredClone(r.state);assert.equal(applyWorld(r.state,'vlad',{...cmd,sequence:r.state.world.sequence.vlad,expectedMoney:r.state.money}).ok,false);assert.deepEqual(r.state,before);
});

test('real catalog has 8 products per department; delivery and shop share prices and IDs',()=>{
  assert.equal(PET_SHOP_FOOD.length,32);
  for(const pet of ['verdell','simba'])for(const form of ['dry','wet'])
    assert.equal(PET_SHOP_FOOD.filter(p=>p.pet===pet&&p.id.includes('-'+form+'-')).length,8);
  assert.equal(new Set(PET_SHOP_FOOD.map(p=>p.name)).size,32);
  assert.ok(!STATIONS.market.some(s=>s.action.kind==='shelf'&&s.action.categories.includes('pets')));
  for(const p of PET_SHOP_FOOD){
    const product=marketProduct('petfood:'+p.id)!;assert.equal(product.price,p.price);assert.equal(product.quantity,p.refills);
    assert.equal(product.stockKey,p.pet);assert.equal(product.name,p.name);
  }
  assert.ok(marketProduct('pet:verdell'));assert.ok(!MARKET_PRODUCTS.some(p=>p.id==='pet:verdell'));
});
test('new branded delivery credits the actual food queue, legacy paid delivery remains compatible',()=>{
  const s=initialState();s.money=100000;
  const lines=[{id:'petfood:verdell-dry-6',quantity:1},{id:'petfood:simba-wet-7',quantity:1}];
  const r=applyWorld(s,'vlad',{type:'delivery_order',sequence:s.world.sequence.vlad,lines});assert.ok(r.ok);
  assert.equal(r.state.money,s.money-basketPrice(lines)-DELIVERY_FEE);assert.ok(validWorld(r.state.world));
  assert.deepEqual(r.state.petFood,s.petFood);
  const a=r.state,order=a.world.deliveries[0];order.handedAt=order.readyAt;a.clock.day=Math.floor(order.readyAt/1440)+1;a.clock.minute=order.readyAt%1440;
  Object.assign(a.characters.vlad,approachFor(stationById('home','parcel')!,'vlad'));
  const got=applyWorld(a,'vlad',{type:'delivery_claim',id:order.id});assert.ok(got.ok);
  assert.equal(got.state.petFood.verdell,s.petFood.verdell+10);assert.equal(got.state.pets.verdell.foodQueue?.[0],'verdell-dry-6');
  assert.equal(got.state.pets.simba.foodQueue?.[0],'simba-wet-7');assert.equal(got.state.money,a.money);
  const legacy=grantCart(s,[{id:'pet:verdell',quantity:1}]);assert.ok(legacy.ok);assert.equal(legacy.state.petFood.verdell,s.petFood.verdell+10);
});
test('supermarket refuses old and new pet-food checkout while grocery checkout works',()=>{
  const s=initialState();s.world.places.vlad='market';Object.assign(s.characters.vlad,approachFor(stationById('market','checkout')!,'vlad'));
  for(const id of ['pet:verdell','petfood:verdell-dry-6'])assert.equal(applyWorld(s,'vlad',{type:'store_pay',sequence:s.world.sequence.vlad,lines:[{id,quantity:1}]}).ok,false);
  assert.ok(applyWorld(s,'vlad',{type:'store_pay',sequence:s.world.sequence.vlad,lines:[{id:'grocery:milk',quantity:1}]}).ok);
});
