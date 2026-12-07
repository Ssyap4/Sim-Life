import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestHookahReady,syncGuestHookah,validGuestVisits} from '../../src/shared/guestVisits125';
import {planTask,evaluateTask} from '../tasks';
import {NeighborPeople} from '../../src/game/NeighborPeople';
import type {CloseContactId} from '../../src/shared/closeContacts125';

function arrived(id:CloseContactId='alisa',station:'yardTable'|'sofa'='yardTable'){
 const s=initialState();s.clock.minute=600;const i=applyGuestVisit(s,'alina',{type:'guest_invite',contact:id});assert.ok(i.ok);
 const a=i.state;a.clock=clockAt(a.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(a,['alina']);
 const m=applyGuestVisit(a,'alina',{type:'guest_move',contact:id,station},true);assert.ok(m.ok);
 const b=m.state;b.clock=clockAt(b.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(b,['alina']);return b;
}
test('guest hookah is explicit, limited to eligible guests on veranda and ends with host session',()=>{
 const s=arrived(),v=s.guestVisits!.items[0];assert.ok(guestHookahReady(s,'alina','alisa'));
 assert.equal(guestHookahReady(arrived('alinaMom'),'alina','alinaMom'),false);assert.equal(guestHookahReady(arrived('alisa','sofa'),'alina','alisa'),false);
 assert.equal(planTask({type:'act',actionId:'yardHookahSolo',guest:'fake'}),null);
 assert.equal(planTask({type:'act',actionId:'yardLounge',guest:'alisa'}),null);
 const p=planTask({type:'act',actionId:'yardHookahSolo',guest:'alisa'});assert.ok(p);
 assert.ok(evaluateTask(s,'alina',p.command).ok);const a={role:'alina' as const,guest:'alisa' as const,taskId:123};
 syncGuestHookah(s,[a]);assert.equal(v.hookah?.taskId,123);assert.ok(validGuestVisits(s.guestVisits));
 const started=v.hookah!.startedAt;s.clock=clockAt(started+2);syncGuestHookah(s,[a]);assert.equal(v.hookah!.startedAt,started);
 syncGuestHookah(s,[]);assert.equal(v.hookah,undefined);assert.ok(validGuestVisits(s.guestVisits));
});
test('approved guest model reaches hookah handle throughout seated animation and cleans up',async()=>{
 const crowd=new NeighborPeople(),loader=new GLTFLoader();
 for(const id of ['alisa','vityok'] as const){
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));
  crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=arrived(id),v=s.guestVisits!.items[0],at=gameMinutes(s.clock);
  syncGuestHookah(s,[{role:'alina',guest:id,taskId:5}]);
  for(let i=0;i<24;i++){crowd.updateCourier(at+i*.25,null);crowd.updateGuests(at+i*.25,[v]);const t=crowd.guestTelemetry([v])[0];assert.ok(t.hookah);assert.ok(t.hookahGap!<.035,id+' grip '+t.hookahGap);}
  syncGuestHookah(s,[]);crowd.updateGuests(at+6,[v]);assert.equal(crowd.guestTelemetry([v])[0].hookah,false);crowd.updateGuests(at+7,[]);
 }
});
