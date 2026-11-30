import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {wishesFor} from '../../src/shared/wishes';
import {wishAtStart,fulfillWish,rewardCommand} from '../happiness';
import {localActivity} from '../locations';
import {gameMinutes} from '../../src/shared/life';
import {stationById,approachFor} from '../../src/shared/locations';
import {phoneSearch} from '../../src/phoneLauncher';
import {lakeVisit} from '../../src/shared/lake';
function seed(){const s=initialState();s.money=100000;s.clock.minute=650;for(const p of Object.values(s.characters))Object.assign(p,{energy:85,hunger:80,bladder:85,hygiene:85,comfort:80,fun:65,social:80,mood:90});return s;}
test('outside wishes lead to actual stations and reward only the matching finished activity',()=>{
 const s=seed();s.world.places.vlad='park';const w=wishesFor(s,'vlad').find(w=>w.id==='park-badminton');assert.ok(w?.command?.type==='local_activity');const cmd=w.command;assert.equal(wishAtStart(s,'vlad',{...cmd,station:'park-bench'}),undefined);
 Object.assign(s.characters.vlad,approachFor(stationById('park',cmd.station)!,'vlad'));const matched=wishAtStart(s,'vlad',cmd);assert.equal(matched?.id,w.id);const done=localActivity(s,'vlad',cmd.action,cmd.station);assert.ok(done.ok);assert.ok(fulfillWish(done.state,'vlad',matched,s));assert.equal(fulfillWish(done.state,'vlad',matched,s),'');
});
test('lake fishing requires a real active pass and rented rod; SPA never repeats a used procedure',()=>{
 const s=seed();s.world.places.vlad='lake';assert.ok(!wishesFor(s,'vlad').some(w=>w.id==='lake-fishing'));s.world.lake={vlad:lakeVisit('day',gameMinutes(s.clock))};assert.ok(!wishesFor(s,'vlad').some(w=>w.id==='lake-fishing'));s.world.lake.vlad!.rod='spin';assert.deepEqual(wishesFor(s,'vlad').find(w=>w.id==='lake-fishing')?.command,{type:'local_activity',action:'lakeFishSpin',station:'lake-pier'});
 s.world.places.alina='spa';s.world.spa={alina:{pass:'single',used:['spaLounge','spaJacuzzi'],changed:false}};assert.ok(wishesFor(s,'alina').every(w=>!w.id.startsWith('spa-')));s.world.spa.alina!.changed=true;assert.ok(wishesFor(s,'alina').some(w=>w.id==='spa-spaPool'));assert.ok(!wishesFor(s,'alina').some(w=>w.id==='spa-spaLounge'));
});
test('new phone entry reaches existing individual reward balance, stock and activation',()=>{
 assert.ok(phoneSearch('награды').includes('rewards'));assert.ok(phoneSearch('очки счастье').includes('rewards'));
 const s=seed();s.happiness.vlad.points=2500;s.happiness.alina.points=42;s.happiness.vlad.stock.hygiene=1;
 const buy=rewardCommand(s,'vlad','happiness_buy','energy');assert.ok(buy.ok);assert.equal(buy.state.happiness.vlad.points,250);assert.equal(buy.state.happiness.alina.points,42);assert.equal(buy.state.happiness.vlad.stock.hygiene,1);
 const activate=rewardCommand(buy.state,'vlad','happiness_activate','energy');assert.ok(activate.ok);assert.equal(activate.state.happiness.vlad.stock.energy,0);assert.equal(activate.state.happiness.vlad.until.energy,gameMinutes(s.clock)+1440);
});
test('morning coffee is drawn from actual stock and limit, not a fictional free drink',()=>{
 const s=seed();s.clock.minute=480;s.pantry.coffeeNescafeGold=5;s.characters.vlad.energy=65;
 const now=gameMinutes(s.clock);let coffee;
 for(let i=0;i<8;i++){const ws=wishesFor(s,'vlad');coffee=ws.find(w=>w.id==='morning-coffee');if(coffee)break;for(const w of ws)s.happiness.vlad.fulfilled[w.id]=now;}
 assert.equal(coffee?.command?.type,'brew_coffee');s.coffeeDaily.vlad={day:s.clock.day,cups:3};assert.ok(!wishesFor(s,'vlad').some(w=>w.id==='morning-coffee'));
});
