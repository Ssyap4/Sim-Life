import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyWorld} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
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
