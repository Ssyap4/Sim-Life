import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {wishesFor} from '../../src/shared/wishes';
import {wishAtStart,fulfillWish} from '../happiness';
import {socialRestriction,SOCIAL_BY_ID} from '../../src/shared/socialLife';
import {applyPetAction} from '../pets';
import {gameMinutes} from '../../src/shared/life';

function home(){const s=initialState();s.clock.minute=1200;for(const p of Object.values(s.characters))Object.assign(p,{energy:90,hunger:90,hygiene:90,bladder:90,fun:80,comfort:90,social:65,mood:90});return s;}
test('personal books and shared activities vary over days, remain stable in a phase, and never require absent partner or stock',()=>{
 const books=new Set<string>(),joint=new Set<string>();
 for(let day=1;day<=12;day++){const s=home();s.clock.day=day;s.pantry.tea=10;
  // Suppress unrelated plans with normal daily cooldowns so each tested family is observable.
  for(const role of ['vlad','alina'] as const){for(let i=0;i<8;i++){const ws=wishesFor(s,role);for(const w of ws){if(w.id==='reading'&&w.command?.type==='read_book')books.add(w.command.book);if(w.id==='together-time'&&w.command?.type==='together'){joint.add(w.command.action);assert.equal(socialRestriction(SOCIAL_BY_ID.get(w.command.action)!,s,role),undefined);}s.happiness[role].fulfilled[w.id]=gameMinutes(s.clock);} }}
 }
 assert.ok(books.size>=6);assert.ok(joint.size>=3);
 const s=home();s.pantry.tea=0;const now=gameMinutes(s.clock);
 for(const id of ['learn-dev','game-break','favorite-music','reading','companion-simba','companion-verdell'])s.happiness.vlad.fulfilled[id]=now;
 const before=wishesFor(s,'vlad');s.clock.minute++;assert.deepEqual(wishesFor(s,'vlad').map(w=>w.id),before.map(w=>w.id));s.characters.alina.pose='sleep';assert.ok(wishesFor(s,'vlad').every(w=>w.command?.type!=='together'));
});
test('hungry pet with empty bowl creates real feeding wish and no reward for an unchanged bowl',()=>{
 const s=home();s.pets.verdell.satiety=25;s.petFood.verdell=2;s.petBowls.verdell=0;
 const wish=wishesFor(s,'alina').find(w=>w.id==='pet-feed-verdell');assert.ok(wish);assert.deepEqual(wish.command,{type:'pet_action',pet:'verdell',action:'feed'});assert.equal(fulfillWish(s,'alina',wish,structuredClone(s)),'');
 const matched=wishAtStart(s,'alina',{type:'pet_action',pet:'verdell',action:'feed'});assert.ok(matched);const fed=applyPetAction(s,'alina','verdell','feed');assert.ok(fed.ok);assert.ok(fulfillWish(fed.state,'alina',matched,s));assert.equal(fulfillWish(fed.state,'alina',matched,s),'');
 assert.ok(!wishesFor(fed.state,'alina').some(w=>w.id==='pet-feed-verdell'));s.petFood.verdell=0;assert.ok(!wishesFor(s,'alina').some(w=>w.id==='pet-feed-verdell'));
});
test('offline services do not offer unsupported home actions and exhausted person cannot be sent cooking',()=>{
 const s=home();s.billing.services.internet.paidUntil=0;s.billing.services.mobile.paidUntil=0;s.characters.vlad.fun=35;s.characters.vlad.social=30;
 assert.ok(wishesFor(s,'vlad').every(w=>w.command?.type!=='act'||!['deskGames','sofaCall','tableTalk'].includes(w.command.actionId)));
 s.characters.vlad.hunger=5;s.characters.vlad.energy=0;s.readyFood=[];assert.equal(wishesFor(s,'vlad').find(w=>w.need==='hunger')?.command,undefined);
});
