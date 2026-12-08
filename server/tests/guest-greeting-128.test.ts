import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {guestGreetingKind,planGuestGreeting,guestGreetingFrame,GUEST_GREETING_SECONDS} from '../../src/shared/guestGreeting128';
import {applyGuestVisit,advanceGuestVisits,guestVisits,guestMeetingPoint} from '../../src/shared/guestVisits125';
import {clockAt} from '../../src/shared/life';
import {placeObstacles} from '../../src/shared/locations';
import {HOME_FLOOR,homeSeat} from '../../src/shared/home';
import {segmentIsClear} from '../../src/game/navigation';
import type {CharacterId,GameState} from '../../src/shared/protocol';
function visit(id:string,role:CharacterId='vlad',installed=false){
 const s=initialState();s.clock.minute=600;if(s.garden)s.garden.installed=installed;
 const r=applyGuestVisit(s,role,{type:'guest_invite',contact:id});assert.ok(r.ok);
 const a=r.state,v=guestVisits(a).items[0];a.clock=clockAt(v.arriveAt+2);advanceGuestVisits(a,[role]);
 return a;
}
test('only approved platonic greetings exist for the corresponding circle',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  assert.equal(guestGreetingKind('vlad',id),['kuzya','yura','vityok','vanya'].includes(id)?'handshake':undefined);
  assert.equal(guestGreetingKind('alina',id),['alisa','ksyusha','sonya'].includes(id)?'friendHug':undefined);
 }
});
function check(s:GameState,role:CharacterId,id:typeof CLOSE_CONTACT_IDS[number]){
 const before=structuredClone(s),p=planGuestGreeting(s,role,id);assert.ok(p,'No free greeting route: '+id+' '+JSON.stringify(s.characters[role]));
 const obs=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
 for(const r of [p.hostRoute,p.guestRoute]){let prev=r.from;for(const to of r.path){assert.ok(segmentIsClear(prev,to,obs,HOME_FLOOR));prev=to;}}
 const d=Math.hypot(p.host.x-p.guest.x,p.host.z-p.guest.z);
 assert.ok(Math.abs(d-(p.kind==='handshake'?.79:.59))<.001);
 assert.ok(Math.abs(Math.cos(p.hostYaw-p.guestYaw)+1)<.001);
 assert.equal(guestGreetingFrame(p,0).weight,0);assert.equal(guestGreetingFrame(p,1.4).weight,1);assert.equal(guestGreetingFrame(p,GUEST_GREETING_SECONDS[p.kind]).weight,0);
 assert.deepEqual(s,before);
 return p;
}
test('open approach geometry works for male and female greetings with or without greenhouse',()=>{
 for(const installed of [false,true])for(const [role,id] of [['vlad','kuzya'],['alina','alisa']] as const){
  const s=visit(id,role,installed),v=guestVisits(s).items[0];
  Object.assign(s.characters[role],guestMeetingPoint(v.slot===0?1:0));
  const p=check(s,role,id);assert.equal(p.kind,role==='vlad'?'handshake':'friendHug');
 }
});
test('greeting is not planned for absent, busy, sleeping, distant or wrong-circle actors',()=>{
 const s=visit('vityok');const v=guestVisits(s).items[0];Object.assign(s.characters.vlad,guestMeetingPoint(1));
 assert.equal(planGuestGreeting(s,'alina','vityok'),null);
 for(const patch of [{phase:'walking'},{media:{role:'vlad',taskId:1,kind:'film'}},{drink:{item:'blackTeaCup',count:1,until:v.endAt}}] as const){const copy=structuredClone(s);Object.assign(copy.guestVisits!.items[0],patch);assert.equal(planGuestGreeting(copy,'vlad','vityok'),null);}
 const away=structuredClone(s);away.world.places.vlad='park';assert.equal(planGuestGreeting(away,'vlad','vityok'),null);
 const sleeping=structuredClone(s);sleeping.characters.vlad.pose='sleep';assert.equal(planGuestGreeting(sleeping,'vlad','vityok'),null);
});

test('all seven approved greetings use actual guest and resident approach anchors',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const role:CharacterId=guestGreetingKind('vlad',id)?'vlad':'alina';
  if(!guestGreetingKind(role,id))continue;
  for(const station of ['pergola','yardTable','sofa'] as const){
   let s=visit(id,role,true);
   if(station!=='pergola'){
    const moved=applyGuestVisit(s,role,{type:'guest_move',contact:id,station},true);
    assert.ok(moved.ok);s=moved.state;
    s.clock=clockAt(guestVisits(s).items[0].arriveAt+2);advanceGuestVisits(s,[role]);
   }
   Object.assign(s.characters[role],homeSeat(station,role).approach);
   check(s,role,id);
  }
 }
});
