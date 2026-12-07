import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestConsoleChoices,guestConsoleReady,syncGuestMedia,validGuestVisits} from '../../src/shared/guestVisits125';
import {consoleMatchWinner,GUEST_CONSOLE_LABELS} from '../../src/shared/consoleCatalog';
import {NeighborPeople} from '../../src/game/NeighborPeople';
import {planTask,evaluateTask} from '../tasks';
import type {CloseContactId} from '../../src/shared/closeContacts125';

function setup(id:CloseContactId='alisa'){
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:id});assert.ok(r.ok);
 const a=r.state;a.clock=clockAt(a.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(a,['alina']);
 const m=applyGuestVisit(a,'alina',{type:'guest_move',contact:id,station:'sofa'},true);assert.ok(m.ok);
 const b=m.state;b.clock=clockAt(b.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(b,['alina']);
 b.furnishing.placed.push({id:900,sku:'console-ps5',finish:'oak',x:-2.99,z:-.34,rotation:0,mount:{support:'static:tv:-0.6',u:-.60,v:.04}});
 b.consoleLibrary=['ufc6','itTakesTwo','gta6'];return b;
}
test('only purchased installed multiplayer games and eligible seated guests can play',()=>{
 const s=setup();assert.deepEqual(guestConsoleChoices(s,'alisa'),['ufc6','itTakesTwo']);
 assert.ok(guestConsoleReady(s,'alina','alisa','itTakesTwo'));
 assert.equal(guestConsoleReady(s,'alina','alisa','gta6'),false);
 assert.equal(guestConsoleReady(s,'alina','kuzya','ufc6'),false);
 assert.equal(planTask({type:'console_play',game:'itTakesTwo'}),null);
 assert.equal(planTask({type:'console_play',game:'ufc6',guest:'fake'}),null);
 assert.equal(planTask({type:'console_play',game:'gta6',guest:'alisa'}),null);
 const p=planTask({type:'console_play',game:'itTakesTwo',guest:'alisa'});assert.ok(p);
 assert.ok(evaluateTask(s,'alina',p.command).ok);
 assert.equal(evaluateTask(s,'alina',{type:'console_play',game:'itTakesTwo',guest:'kuzya'}).ok,false);
 assert.equal(guestConsoleReady(setup('alinaMom'),'alina','alinaMom','ufc6'),false);
 assert.equal(guestConsoleReady(setup('yura'),'alina','yura','itTakesTwo'),false);
 s.consoleLibrary=[];assert.equal(guestConsoleReady(s,'alina','alisa','ufc6'),false);
 assert.equal(consoleMatchWinner({seed:1,winner:'blue',redLabel:'ALINA',blueLabel:GUEST_CONSOLE_LABELS.alisa}),'Алиса');
});
test('controller contact on actual approved guest models and cleanup after cancellation',async()=>{
 const crowd=new NeighborPeople(),loader=new GLTFLoader();
 for(const id of ['alisa','kuzya','yura','vityok','vanya','ksyusha','sonya'] as const){
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));
  crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=setup(id),v=s.guestVisits!.items[0],at=gameMinutes(s.clock);
  syncGuestMedia(s,[{role:'alina',taskId:123,kind:'console',guest:id,game:'ufc6'}]);assert.ok(validGuestVisits(s.guestVisits));
  for(let i=0;i<8;i++){crowd.updateCourier(at+i*.1,null);crowd.updateGuests(at+i*.1,[v]);const t=crowd.guestTelemetry([v])[0];assert.ok(t.playing,id);assert.ok(t.padGap!<.035,id+' wrist gap '+t.padGap);}
  syncGuestMedia(s,[]);crowd.updateGuests(at+1,[v]);assert.equal(crowd.guestTelemetry([v])[0].playing,false);crowd.updateGuests(at+2,[]);
 }
});
