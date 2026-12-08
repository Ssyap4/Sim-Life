import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyPairRide,validWorld} from '../locations';
import {pairRidePrice,PAIR_RIDE_TTL,validPairRide,type PairRideMode} from '../../src/shared/pairRide130';
import {recordCarRide,activeCarRide} from '../../src/shared/carRide';
import {gameMinutes} from '../../src/shared/life';
import {parkedCar} from '../../src/shared/taxi130';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('pair trip needs a second player confirmation, preserves money and charges taxi once',()=>{
 for(const mode of ['taxi','family','mini'] as const){
  const s=initialState(),role=mode==='mini'?'alina':'vlad',other=role==='vlad'?'alina':'vlad',price=pairRidePrice('home','pub',mode);
  const c={type:'pair_ride_offer',place:'pub',mode,confirmedPrice:price,sequence:s.world.sequence[role]};
  const offered=applyPairRide(s,role,c,1000);assert.ok(offered.ok);assert.equal(offered.state.money,s.money);assert.deepEqual(offered.state.world.places,s.world.places);assert.ok(validPairRide(offered.state.world.pairRideOffer));
  const answer={type:'pair_ride_answer',createdAt:1000,accept:true};
  assert.equal(applyPairRide(offered.state,role,answer,1001).ok,false);
  assert.equal(applyPairRide(offered.state,other,answer,1000+PAIR_RIDE_TTL).ok,false);
  const moved=applyPairRide(offered.state,other,answer,1001);assert.ok(moved.ok);assert.deepEqual(moved.state.world.places,{vlad:'pub',alina:'pub'});assert.equal(moved.state.money,s.money-price);assert.equal(moved.state.ledger.length,s.ledger.length+(mode==='taxi'?1:0));assert.ok(validWorld(moved.state.world));
  assert.equal(applyPairRide(moved.state,other,answer,1002).ok,false);
  recordCarRide(s,moved.state,['vlad','alina'],1000,mode==='taxi',mode==='mini');assert.deepEqual(activeCarRide(moved.state,'vlad',1000),activeCarRide(moved.state,'alina',1000));
  const back=applyPairRide(moved.state,role,{...c,place:'home',sequence:moved.state.world.sequence[role]},100000);assert.ok(back.ok);
  const returned=applyPairRide(back.state,other,{...answer,createdAt:100000},100001);assert.ok(returned.ok);assert.equal(returned.state.world.carDriver,undefined);assert.equal(returned.state.world.miniDriver,undefined);assert.deepEqual(returned.state.world.places,s.world.places);assert.equal(returned.state.money,s.money-price*2);
 }
});
test('two private cars can stay parked after a shared taxi home, including save reload',()=>{
 const s=initialState();s.world.places={vlad:'pub',alina:'pub'};s.world.carDriver='vlad';s.world.miniDriver='alina';
 const offer=applyPairRide(s,'vlad',{type:'pair_ride_offer',place:'home',mode:'taxi',confirmedPrice:350,sequence:s.world.sequence.vlad},1000);assert.ok(offer.ok);
 const r=applyPairRide(offer.state,'alina',{type:'pair_ride_answer',createdAt:1000,accept:true},1001);assert.ok(r.ok);
 assert.equal(parkedCar(r.state,'vlad')?.place,'pub');assert.equal(parkedCar(r.state,'alina')?.place,'pub');assert.equal(r.state.money,s.money-350);assert.ok(validWorld(r.state.world));
 const dir=mkdtempSync(join(tmpdir(),'pair130-'));try{const f=openServerFiles(dir);f.save(r.state);assert.equal(parkedCar(f.load(),'alina')?.place,'pub');}finally{rmSync(dir,{recursive:true,force:true});}
});
test('stale, declined, busy, separated or alcohol-restricted pair offers are rejected safely',()=>{
 const s=initialState();const c={type:'pair_ride_offer',place:'pub',mode:'family' as PairRideMode,confirmedPrice:0,sequence:s.world.sequence.vlad};
 const r=applyPairRide(s,'vlad',c,1000);assert.ok(r.ok);
 const ans={type:'pair_ride_answer',createdAt:1000,accept:true};
 const declined=applyPairRide(r.state,'alina',{...ans,accept:false},1001);assert.ok(declined.ok);assert.equal(declined.state.world.pairRideOffer,undefined);assert.equal(declined.state.money,s.money);
 const changed=structuredClone(r.state);changed.world.sequence.alina++;assert.equal(applyPairRide(changed,'alina',ans,1001).ok,false);
 changed.world.sequence.alina--;changed.world.places.alina='park';assert.equal(applyPairRide(changed,'alina',ans,1001).ok,false);
 changed.world.places.alina='home';changed.characters.alina.pose='sleep';assert.equal(applyPairRide(changed,'alina',ans,1001).ok,false);
 changed.characters.alina.pose='idle';changed.world.pubLastAlcoholAt={vlad:Math.floor(gameMinutes(changed.clock))};assert.equal(applyPairRide(changed,'alina',ans,1001).ok,false);
});
