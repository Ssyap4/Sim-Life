import {venueHandFrame} from '../../src/shared/venue';
import {startOutingHockey} from '../../src/shared/guestOutings125';
import {badmintonPlayer} from '../../src/shared/badminton';
import {startOutingBadminton} from '../../src/shared/guestOutings125';
import {approachFor,stationById} from '../../src/shared/locations';
import {PARK_BENCH_TOP} from '../../src/shared/park';
import {applyGuestOuting,advanceGuestOuting,outingVisualPose} from '../../src/shared/guestOutings125';
import type {GuestVisit} from '../../src/shared/guestVisits125';
import test from 'node:test';
import * as THREE from 'three';
import {PetActor} from '../../src/game/PetActor';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {DOG_BATH_APPROACH} from '../../src/shared/dogBath';
import {feedingStation} from '../../src/shared/petFeeders';
import {applyGuestVisit,advanceGuestVisits,guestSeat,planGuestDogMeet,guestDogMeetReturnDuration,planGuestDogFeed,planGuestDogBath} from '../../src/shared/guestVisits125';
import {APPROVED_MOM_RIG,GUEST_RIGS,NeighborPeople} from '../../src/game/NeighborPeople';
import {CLOSE_CONTACT_IDS,CLOSE_CONTACTS} from '../../src/shared/closeContacts125';

function sceneCrowd(){const crowd=new NeighborPeople();new THREE.Scene().add(crowd.group);return crowd;}

test('motion profiles stay distinct and approved mother remains eyewear-free',()=>{
 const source=readFileSync(new URL('../../art/characters/neighbors.py',import.meta.url),'utf8');
 const lines=source.split(/\r?\n/).filter(l=>l.trim().startsWith("Design('"));
 assert.equal(lines.length,14);
 assert.equal(new Set(Object.values(GUEST_RIGS)).size,8);
 for(const id of CLOSE_CONTACT_IDS){
  const line=lines[GUEST_RIGS[id]],fields=line.slice(line.indexOf('(')+1,line.lastIndexOf(')')).split(',');
  assert.notEqual(fields[17]?.trim(),'True',id+' has eyewear');
  assert.ok(!line.includes("'cap'"),id+' has a hat');
 }
 assert.ok(!CLOSE_CONTACTS.alinaMom.look.details.includes('солнцезащитные'));
});
test('authored separate contact model source includes all approved IDs, tracksuit and no eyewear',()=>{
 const source=readFileSync(new URL('../../art/characters/close_contacts125.py',import.meta.url),'utf8');
 for(const id of CLOSE_CONTACT_IDS.filter(id=>id!=='alinaMom'))assert.ok(source.includes("('"+id+"',Design("));
 assert.ok(source.includes("('alinaMom',None)"));
 assert.equal(GUEST_RIGS.alinaMom,APPROVED_MOM_RIG);assert.equal(APPROVED_MOM_RIG,0);
 const original=readFileSync(new URL('../../src/assets/neighbors/neighbor-01.glb',import.meta.url));
 assert.equal(createHash('sha256').update(original).digest('hex'),'99d12cfba7d61d19a431b7b8f12807e9f19ee6fbfedeea6189b0009b6f68ad67');
 assert.ok(source.includes('assert not design.glasses'));
 assert.ok(source.includes("rig['eyewear']=False"));
 assert.ok(source.includes("'track-stripes'"));
});

test('all eight actual GLBs have the expected identity, shared rig, stable seating and independent guest mounts',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader();
 for(const id of CLOSE_CONTACT_IDS){
  const original=id==='alinaMom',file=original?'../../src/assets/neighbors/neighbor-01.glb':'../../src/assets/close-contacts/'+id+'.glb';
  const raw=readFileSync(new URL(file,import.meta.url));
  assert.ok(raw.length<650000,id+' asset budget');
  const asset=await loader.parseAsync(Uint8Array.from(raw).buffer,'');
  const meta=asset.scene.getObjectByName('Resident')!.userData;
  if(!original){assert.equal(meta.closeContactId,id);assert.equal(meta.eyewear,false);}
  const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:id});assert.ok(r.ok);
  const v=r.state.guestVisits!.items[0];r.state.clock=clockAt(v.arriveAt+2);advanceGuestVisits(r.state,['alina']);
  crowd.mountGuest(id,asset);
  crowd.updateCourier(v.arriveAt+2,null);crowd.updateGuests(v.arriveAt+2,[v]);
  const t=crowd.guestTelemetry([v])[0];assert.ok(t.loaded&&t.visible);const scene=crowd.group.parent!;scene.remove(crowd.group);assert.equal(crowd.guestTelemetry([v])[0].visible,false,'detached guests must not be reported visible');scene.add(crowd.group);assert.equal(crowd.guestTelemetry([v])[0].visible,true);assert.equal(t.asset,original?'approved-mom':'individual');assert.equal(t.seated,1);
  assert.ok(Math.abs(t.hip![1]-(guestSeat(v.slot).seatTop+.113))<.035,id+' hip height');
  assert.equal(crowd.group.children.length,15);
  crowd.updateLegacyPreview(v.arriveAt+2);assert.equal(crowd.guestTelemetry([v])[0].visible,false);
  crowd.updateCourier(v.arriveAt+2,null);crowd.updateGuests(v.arriveAt+2,[]);assert.equal(crowd.group.children.length,14);
 }
});

test('owner-approved male design constraints are fixed in the sculpt source',()=>{
 const source=readFileSync(new URL('../../art/characters/close_contacts125.py',import.meta.url),'utf8');
 const row=(id:string)=>{const line=source.split(/\r?\n/).find(s=>s.trim().startsWith("('"+id+"',Design("));assert.ok(line);return line.slice(line.indexOf('Design(')+7,line.lastIndexOf(')')).split(',');};
 const k=row('kuzya'),y=row('yura'),v=row('vityok'),i=row('vanya');
 assert.equal(Number(y[2]),Number(i[2]));assert.ok(Number(y[2])>Number(k[2]));
 assert.ok(Number(k[5])>=1&&Number(k[6])>=1);
 assert.ok(Number(y[5])<.9&&Number(y[6])<.9);
 assert.ok(Number(v[4])<.85&&Number(v[5])<.9&&Number(v[6])<.9);
 assert.equal(k[12],"'contact-fringe'");assert.equal(y[12],"'contact-buzz'");assert.equal(i[12],"'contact-vlad-fade'");assert.equal(i[11],"'171719'");assert.equal(v[13],"'track-stripes'");
});

test('approved mother rig crouches and reaches the dog point for each care animation',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader(),raw=readFileSync(new URL('../../src/assets/neighbors/neighbor-01.glb',import.meta.url));
 crowd.mountGuest('alinaMom',await loader.parseAsync(Uint8Array.from(raw).buffer,''));
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:'alinaMom'});assert.ok(r.ok);
 const v=r.state.guestVisits!.items[0];r.state.clock=clockAt(v.arriveAt+2);advanceGuestVisits(r.state,['alina']);
 const at=v.arriveAt+2,m=planGuestDogMeet(r.state,v,at)!;assert.ok(m);
 v.dogCalledAt=at;v.dogMeet={...m,returnAt:m.arriveAt+30,endAt:m.arriveAt+30+guestDogMeetReturnDuration(m)};
 const start=m.arriveAt+1,dog=new PetActor('verdell');dog.root.position.set(m.dogPoint.x,0,m.dogPoint.z);dog.root.rotation.y=Math.PI;dog.followRoute([],'come',Math.PI);
 for(const kind of ['treat','pet','brush'] as const){
  delete v.dogTreat;delete v.dogCare;
  if(kind==='treat')v.dogTreat={startAt:start,until:start+4,status:'pending'};
  else v.dogCare={[kind]:{startAt:start,until:start+7,status:'pending'}};
  dog.root.rotation.y=kind==='treat'?Math.PI:-Math.PI/2;dog.faceGuestCare(dog.root.rotation.y);
  for(let i=0;i<8;i++){crowd.updateCourier(start+i*.3,null);dog.update(.1);crowd.updateGuests(start+i*.3,[v],{coat:dog.guestCoatContact(new THREE.Vector3(),Math.sin(i*.4)),muzzle:dog.muzzleContact(new THREE.Vector3())});const t=crowd.guestTelemetry([v])[0];assert.equal(t.seated,0);if(t.careWeight>.99){if(kind==='pet')assert.ok(t.pelvisDrop!<.53,'avoid compressed deep squat');assert.ok(Number.isFinite(t.handGap)&&t.handGap!<.035,kind+' surface gap '+t.handGap);assert.ok(Math.abs(t.lean!)<.75);for(const h of t.footHeights!)assert.ok(Math.abs(h-.079)<.018,'planted feet '+h);}assert.equal(t.brushVisible,kind==='brush');}
 }
});

test('actual scoop lip and both wash palms reach real bowl and lifted dog coat',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader(),raw=readFileSync(new URL('../../src/assets/neighbors/neighbor-01.glb',import.meta.url));
 crowd.mountGuest('alinaMom',await loader.parseAsync(Uint8Array.from(raw).buffer,''));
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:'alinaMom'});assert.ok(r.ok);
 const v=r.state.guestVisits!.items[0];r.state.clock=clockAt(v.arriveAt+2);advanceGuestVisits(r.state,['alina']);v.endAt+=60;
 const at=v.arriveAt+2;
 for(const installed of [false,true]){
 if(installed)r.state.furnishing.placed.push({id:r.state.furnishing.nextId++,sku:'pet-feed-verdell-steel',finish:'sage',x:-2.9,z:3.34,rotation:1});
 const f:NonNullable<ReturnType<typeof planGuestDogFeed>>=planGuestDogFeed(r.state,v,at)!;assert.ok(f);v.dogFeed=f;
 const b=feedingStation(r.state.furnishing,'verdell');
 for(let i=0;i<8;i++){const t=f.arriveAt+.5+i*.25;crowd.updateCourier(t,null);crowd.updateGuests(t,[v],{bowl:new THREE.Vector3(b.point.x,b.foodY+.15,b.point.z)});const p=crowd.guestTelemetry([v])[0];assert.ok(p.scoopVisible);assert.ok(p.handGap!<.035,'scoop lip gap '+p.handGap);assert.ok(Math.abs(p.lean!)<.8);for(const h of p.footHeights!)assert.ok(Math.abs(h-.079)<.018);}
 delete v.dogFeed;
 }
 const bath=planGuestDogBath(r.state,v,at,at+1)!;assert.ok(bath);v.dogBath=bath;
 const dog=new PetActor('verdell');dog.root.position.set(DOG_BATH_APPROACH.x,0,DOG_BATH_APPROACH.z);dog.followRoute([],'bath');dog.setBath(true);
 for(let i=0;i<120;i++)dog.update(1/60);
 for(let i=0;i<12;i++){dog.update(.1);const t=bath.washAt+1+i*.25;crowd.updateCourier(t,null);crowd.updateGuests(t,[v],{bath:dog.guestCoatContact(new THREE.Vector3(),.4+.35*Math.sin(i*.4)),bathLeft:dog.guestCoatContact(new THREE.Vector3(),-.4+.35*Math.sin(i*.4))});const p=crowd.guestTelemetry([v])[0];assert.ok(p.bathingDog);assert.ok(p.elbowFlex!.every(a=>a<1.30),'avoid folded elbows during wash');assert.ok(p.handGap!<.035,'bath palm gap '+p.handGap);}
});

test('park bench feet remain grounded for every approved contact model',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader();
 for(const id of CLOSE_CONTACT_IDS){
  const raw=readFileSync(new URL(id==='alinaMom'?'../../src/assets/neighbors/neighbor-01.glb':'../../src/assets/close-contacts/'+id+'.glb',import.meta.url));
  crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:id,place:'park'});assert.ok(r.ok);
  const a=r.state,o=a.guestVisits!.outing!,at=o.arriveAt+2;a.clock=clockAt(at);advanceGuestOuting(a,['alina']);
  const v:GuestVisit={contact:id,host:o.role,slot:0,phase:'visiting',route:o.route,startAt:o.startAt,arriveAt:o.arriveAt,endAt:o.endAt};
  for(let i=0;i<5;i++){crowd.updateCourier(at+i*.1,null);crowd.updateGuests(at+i*.1,[v],undefined,()=>outingVisualPose(o,at+i*.1));const t=crowd.guestTelemetry([v])[0];assert.ok(t.loaded&&t.visible);assert.equal(t.seated,1);assert.ok(Math.abs(t.hip![1]-(PARK_BENCH_TOP+.113))<.025,id+' bench contact '+t.hip![1]);for(const h of t.footHeights!)assert.ok(Math.abs(h-.079)<.025,id+' ankle '+h);}
  crowd.updateGuests(at+2,[]);
 }
});

test('guest badminton racket stays in reach across all eligible friend rigs and disappears after a match',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader();
 for(const id of CLOSE_CONTACT_IDS.filter(id=>!['alinaMom','vityok','vanya'].includes(id))){
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));
  crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:id,place:'park'});assert.ok(r.ok);
  const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);a.world.places.alina='park';Object.assign(a.characters.alina,approachFor(stationById('park',o.station)!,'alina'),{pose:'sit'});
  const m=applyGuestOuting(a,'alina',{type:'guest_outing_move',contact:id,station:'park-badminton'});assert.ok(m.ok);
  const b=m.state,v=m.state.guestVisits!.outing!;b.clock=clockAt(v.arriveAt+2);advanceGuestOuting(b,['alina']);Object.assign(b.characters.alina,approachFor(stationById('park',v.station)!,'alina'),{pose:'idle'});
  assert.ok(startOutingBadminton(b,'alina',1));const match=v.badminton!;
  const g:GuestVisit={contact:id,host:'alina',slot:0,phase:'visiting',route:v.route,startAt:v.startAt,arriveAt:v.arriveAt,endAt:v.endAt};
  for(let t=0;t<45;t+=.25){const at=match.startedAt+t*.5,f=badmintonPlayer('vlad',t,match.winner);crowd.updateCourier(at,null);crowd.updateGuests(at,[g],undefined,()=>outingVisualPose(v,at),undefined,undefined,f);const p=crowd.guestTelemetry([g])[0];assert.ok(p.racket&&p.visible);assert.ok(p.racketGap!<.035,id+' wrist gap '+p.racketGap);}
  delete v.badminton;crowd.updateGuests(match.until,[g],undefined,()=>outingVisualPose(v,match.until));assert.equal(crowd.guestTelemetry([g])[0].racket,false);crowd.updateGuests(match.until,[]);
 }
});

test('arena hockey paddle remains reachable for invited friends',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader();
 for(const id of CLOSE_CONTACT_IDS.filter(id=>id!=='alinaMom')){
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=initialState();s.clock.minute=600;s.money=100000;s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});
  const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:id,place:'venue'});assert.ok(r.ok,r.ok?'':r.reason);
  const a=r.state,o=a.guestVisits!.outing!,station=stationById('venue',o.station)!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);Object.assign(a.characters.alina,approachFor(station,'alina'),{pose:'idle'});assert.ok(startOutingHockey(a,'alina',1));const match=o.venueMatch!;
  const g:GuestVisit={contact:id,host:'alina',slot:0,phase:'visiting',route:o.route,startAt:o.startAt,arriveAt:o.arriveAt,endAt:o.endAt};
  for(let t=0;t<10;t+=.25){const at=match.startedAt+t*.5,f=venueHandFrame('venueHockey','vlad',t,match.match);crowd.updateCourier(at,null);crowd.updateGuests(at,[g],undefined,()=>outingVisualPose(o,at),undefined,undefined,undefined,new THREE.Vector3(station.center.x+f.x,f.y,station.center.z+f.z));const p=crowd.guestTelemetry([g])[0];assert.ok(p.hockey&&p.visible);assert.ok(p.hockeyGap!<.035,id+' paddle gap '+p.hockeyGap);}
  crowd.updateGuests(match.until,[]);
 }
});

test('arena billiards cue reaches hand on all seven friend rigs and clears between turns',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader();
 for(const id of CLOSE_CONTACT_IDS.filter(id=>id!=='alinaMom')){
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=initialState();s.clock.minute=600;s.money=100000;s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});
  const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:id,place:'venue'});assert.ok(r.ok,r.ok?'':r.reason);
  let a=r.state;const old=a.guestVisits!.outing!;a.clock=clockAt(old.arriveAt+2);advanceGuestOuting(a,['alina']);const moved=applyGuestOuting(a,'alina',{type:'guest_outing_move',contact:id,station:'venue-billiards'});assert.ok(moved.ok);a=moved.state;const o=a.guestVisits!.outing!,station=stationById('venue',o.station)!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);Object.assign(a.characters.alina,approachFor(station,'alina'),{pose:'idle'});assert.ok(startOutingHockey(a,'alina',1));const match=o.venueMatch!;
  const g:GuestVisit={contact:id,host:'alina',slot:0,phase:'visiting',route:o.route,startAt:o.startAt,arriveAt:o.arriveAt,endAt:o.endAt};
  for(let t=0;t<10;t+=.25){const at=match.startedAt+t*.5,f=venueHandFrame('venueBilliards','vlad',t,match.match);crowd.updateCourier(at,null);crowd.updateGuests(at,[g],undefined,()=>outingVisualPose(o,at),undefined,undefined,undefined,undefined,{goal:new THREE.Vector3(station.center.x+f.x,f.y,station.center.z+f.z),center:new THREE.Vector3(station.center.x,.94,station.center.z),reach:f.reach});const p=crowd.guestTelemetry([g])[0];assert.ok(p.visible);assert.equal(p.cue,f.reach);if(f.reach)assert.ok(p.cueGap!<.035,id+' cue gap '+p.cueGap);}
  crowd.updateGuests(match.until,[]);
 }
});

test('arena extra games use actual seated and standing friend rigs',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader();
 for(const game of ['venueBowling','venueUno','venueJenga','venueUfc'] as const)for(const id of CLOSE_CONTACT_IDS.filter(id=>id!=='alinaMom')){
  const raw=readFileSync(new URL('../../src/assets/close-contacts/'+id+'.glb',import.meta.url));crowd.mountGuest(id,await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=initialState();s.clock.minute=600;s.money=100000;s.world.places.alina='venue';s.world.places.vlad='venue';Object.assign(s.characters.alina,{x:.44,z:5.35,pose:'idle'});Object.assign(s.characters.vlad,{x:-.44,z:5.35,pose:'idle'});
  const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:id,place:'venue'});assert.ok(r.ok,r.ok?'':r.reason);
  let a=r.state;const old=a.guestVisits!.outing!;a.clock=clockAt(old.arriveAt+2);advanceGuestOuting(a,['alina']);const moved=applyGuestOuting(a,'alina',{type:'guest_outing_move',contact:id,station:'venue-'+game.slice(5).toLowerCase()});assert.ok(moved.ok);a=moved.state;const o=a.guestVisits!.outing!,station=stationById('venue',o.station)!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);Object.assign(a.characters.alina,approachFor(station,'alina'),{pose:'idle'});assert.ok(startOutingHockey(a,'alina',1));const match=o.venueMatch!;
  const g:GuestVisit={contact:id,host:'alina',slot:0,phase:'visiting',route:o.route,startAt:o.startAt,arriveAt:o.arriveAt,endAt:o.endAt};
  for(let t=0;t<10;t+=.25){const at=match.startedAt+t*.5,f=venueHandFrame(game,'vlad',t,match.match);crowd.updateCourier(at,null);crowd.updateGuests(at,[g],undefined,()=>outingVisualPose(o,at),undefined,undefined,undefined,undefined,undefined,{game,goal:new THREE.Vector3(station.center.x+f.x,f.y,station.center.z+f.z),reach:f.reach,time:t});const p=crowd.guestTelemetry([g])[0];assert.ok(p.visible);assert.equal(p.arena,game);if(game==='venueUfc'){assert.ok(p.playing&&p.padGap!<.035);}else if(f.reach)assert.ok(p.arenaGap!<.035,game+' '+id+' reach gap '+p.arenaGap);}
  crowd.updateGuests(match.until,[]);
 }
});

test('guest eviction releases owned racket geometries and permits mounting the same friend again',async()=>{
 const crowd=sceneCrowd(),loader=new GLTFLoader(),raw=readFileSync(new URL('../../src/assets/close-contacts/alisa.glb',import.meta.url));
 for(let pass=0;pass<2;pass++){
  crowd.mountGuest('alisa',await loader.parseAsync(Uint8Array.from(raw).buffer,''));
  const s=initialState();s.clock.minute=600;const r=applyGuestOuting(s,'alina',{type:'guest_outing_invite',contact:'alisa',place:'park'});assert.ok(r.ok);
  const a=r.state,o=a.guestVisits!.outing!;a.clock=clockAt(o.arriveAt+2);advanceGuestOuting(a,['alina']);a.world.places.alina='park';Object.assign(a.characters.alina,approachFor(stationById('park',o.station)!,'alina'),{pose:'sit'});
  const m=applyGuestOuting(a,'alina',{type:'guest_outing_move',contact:'alisa',station:'park-badminton'});assert.ok(m.ok);const b=m.state,v=b.guestVisits!.outing!;b.clock=clockAt(v.arriveAt+2);advanceGuestOuting(b,['alina']);Object.assign(b.characters.alina,approachFor(stationById('park',v.station)!,'alina'),{pose:'idle'});assert.ok(startOutingBadminton(b,'alina',1));
  const g:GuestVisit={contact:'alisa',host:'alina',slot:0,phase:'visiting',route:v.route,startAt:v.startAt,arriveAt:v.arriveAt,endAt:v.endAt};
  const at=v.badminton!.startedAt+1;crowd.updateCourier(at,null);crowd.updateGuests(at,[g],undefined,()=>outingVisualPose(v,at),undefined,undefined,badmintonPlayer('vlad',2,v.badminton!.winner));
  const mounted=crowd.group.children.find(c=>c.name==='Алиса');assert.ok(mounted);
  const wrist=mounted.getObjectByName('WristR');assert.ok(wrist);const racket=wrist.children.find(c=>c instanceof THREE.Group&&Math.abs(c.position.y+.049)<.001);assert.ok(racket);
  const owned=new Set<THREE.BufferGeometry>();racket.traverse(o=>{if(o instanceof THREE.Mesh)owned.add(o.geometry);});assert.ok(owned.size>0);let disposed=0;for(const geo of owned)geo.addEventListener('dispose',()=>disposed++);
  crowd.updateGuests(at+1,[]);assert.equal(disposed,owned.size);assert.equal(mounted.parent,null);
 }
});
