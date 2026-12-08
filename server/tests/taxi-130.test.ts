import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyWorld,validWorld} from '../locations';
import {taxiFare} from '../../src/shared/taxi130';
import {activeCarRide,recordCarRide,rideDuration} from '../../src/shared/carRide';
import {CarRideScene} from '../../src/game/CarRideScene';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
test('taxi requires exact confirmed fare and sequence; independent paid round trips preserve private vehicles',()=>{
 for(const place of ['pub','cafe','park','venue'] as const){
  const before=initialState(),price=taxiFare('home',place),c={type:'taxi_travel',place,confirmedPrice:price,sequence:before.world.sequence.vlad};
  assert.equal(applyWorld(before,'vlad',{...c,confirmedPrice:1}).ok,false);
  const r=applyWorld(before,'vlad',c,true);assert.ok(r.ok,place);
  assert.equal(r.state.money,before.money-price);assert.equal(r.state.world.places.vlad,place);assert.equal(r.state.world.places.alina,'home');assert.equal(r.state.world.carDriver,undefined);
  assert.equal(r.state.ledger.at(-1)?.amount,price);assert.equal(applyWorld(r.state,'vlad',c).ok,false);
  recordCarRide(before,r.state,['vlad'],1000,true);assert.equal(activeCarRide(r.state,'vlad',1000)?.vehicle,'taxi');assert.equal(activeCarRide(r.state,'alina',1000),undefined);
  assert.ok(validWorld(r.state.world));
  const dir=mkdtempSync(join(tmpdir(),'taxi130-'));try{const f=openServerFiles(dir);f.save(r.state);assert.equal(f.load().world.carRides?.vlad?.vehicle,'taxi');}finally{rmSync(dir,{recursive:true,force:true});}
  const back=applyWorld(r.state,'vlad',{type:'taxi_travel',place:'home',confirmedPrice:price,sequence:r.state.world.sequence.vlad},true);assert.ok(back.ok);assert.equal(back.state.money,before.money-2*price);assert.equal(back.state.world.places.vlad,'home');
 }
});
test('taxi rejects unavailable destinations, busy character, insufficient funds, duplicate fare and an unreturned personal car',()=>{
 const s=initialState(),c={type:'taxi_travel',place:'pub',confirmedPrice:350,sequence:s.world.sequence.vlad};
 for(const place of ['spa','lake','unknown','home'])assert.equal(applyWorld(s,'vlad',{...c,place}).ok,false);
 s.money=0;assert.equal(applyWorld(s,'vlad',c).ok,false);s.money=10000;
 s.characters.vlad.pose='sleep';assert.equal(applyWorld(s,'vlad',c).ok,false);s.characters.vlad.pose='idle';
 s.world.dogWalker='vlad';assert.equal(applyWorld(s,'vlad',c).ok,false);s.world.dogWalker=null;
 s.world.places.vlad='pub';s.world.carDriver='vlad';assert.equal(applyWorld(s,'vlad',{...c,place:'home'}).ok,false);
});
test('taxi cinematic has its own visible model, rolls wheels and switches back to private cars',()=>{
 const scene=new CarRideScene(),taxi=scene.scene.getObjectByName('Куборь Такси')!,car=scene.scene.getObjectByName('Семейный внедорожник')!;
 assert.ok(taxi&&car);const clock={day:1,minute:1260},duration=rideDuration('home','pub');
 const ride={from:'home' as const,to:'pub' as const,startedAt:1000,endsAt:1000+duration,vehicle:'taxi' as const};
 scene.frame(ride,clock,.48,2000);assert.ok(taxi.visible);assert.equal(car.visible,false);
 const wheels=taxi.children.filter(o=>o.name==='travel-wheel');assert.equal(wheels.length,4);const angle=wheels[0].rotation.x;
 scene.frame(ride,clock,.48,3000);assert.notEqual(wheels[0].rotation.x,angle);
 scene.frame({...ride,vehicle:undefined,startedAt:10000,endsAt:10000+duration},clock,.48,11000);assert.equal(taxi.visible,false);assert.ok(car.visible);
});

import {parkedCar,parkedReturnDenial,PUB_DRIVE_WAIT} from '../../src/shared/taxi130';
import {gameMinutes} from '../../src/shared/life';
import {isCarReturn} from '../../src/shared/carRide';
test('parked family car and Mini remain reserved across taxi home, reload, and recovery',()=>{
 for(const role of ['vlad','alina'] as const){
  const before=initialState();before.world.places[role]='pub';
  if(role==='vlad')before.world.carDriver=role;else before.world.miniDriver=role;
  const c={type:'taxi_travel',place:'home',confirmedPrice:350,sequence:before.world.sequence[role],leaveCar:true};
  const r=applyWorld(before,role,c,true);assert.ok(r.ok);
  let s=r.state;assert.equal(parkedCar(s,role)?.place,'pub');assert.ok(validWorld(s.world));assert.equal(s.money,before.money-350);
  assert.equal(applyWorld(s,role,{type:'parked_car_return',sequence:s.world.sequence[role]}).ok,false);
  const dir=mkdtempSync(join(tmpdir(),'parked130-'));try{const f=openServerFiles(dir);f.save(s);s=f.load();assert.equal(parkedCar(s,role)?.place,'pub');}finally{rmSync(dir,{recursive:true,force:true});}
  const out=applyWorld(s,role,{type:'taxi_travel',place:'pub',confirmedPrice:350,sequence:s.world.sequence[role]},true);assert.ok(out.ok);s=out.state;
  const retrieve={type:'parked_car_return',sequence:s.world.sequence[role]};
  (s.world.pubLastAlcoholAt??={})[role]=Math.floor(gameMinutes(s.clock));assert.ok(parkedReturnDenial(s,role));assert.equal(applyWorld(s,role,retrieve).ok,false);
  s.clock.minute+=PUB_DRIVE_WAIT;
  const returned=applyWorld(s,role,retrieve,true);assert.ok(returned.ok);assert.equal(parkedCar(returned.state,role),undefined);assert.equal(returned.state.world.places[role],'home');assert.equal(returned.state.money,s.money);assert.ok(validWorld(returned.state.world));
  recordCarRide(s,returned.state,[role],1000);assert.equal(activeCarRide(returned.state,role,1000)?.vehicle,role==='alina'?'mini':undefined);
  assert.equal(applyWorld(returned.state,role,retrieve).ok,false);
  const walk=structuredClone(r.state);walk.world.places[role]='district';assert.equal(isCarReturn(walk,r.state,role),false);
 }
});

import {taxiOnlyReturn} from '../../src/shared/taxi130';
test('taxi arrival at remote arena never grants a free private car return',()=>{const s=initialState(),out=applyWorld(s,'vlad',{type:'taxi_travel',place:'venue',confirmedPrice:650,sequence:s.world.sequence.vlad},true);assert.ok(out.ok);recordCarRide(s,out.state,['vlad'],1000,true);assert.ok(taxiOnlyReturn(out.state,'vlad'));const approach=applyWorld(out.state,'vlad',{type:'approach',place:'venue',station:'venue-exit'},true);assert.ok(approach.ok);const free=applyWorld(approach.state,'vlad',{type:'travel',place:'district',via:'venue-exit'},true);assert.equal(free.ok,false);const back=applyWorld(approach.state,'vlad',{type:'taxi_travel',place:'home',confirmedPrice:650,sequence:approach.state.world.sequence.vlad},true);assert.ok(back.ok);assert.equal(back.state.money,s.money-1300);});
