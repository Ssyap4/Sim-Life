import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS,type CloseContactId} from '../../src/shared/closeContacts125';
import {applyGuestVisit,advanceGuestVisits,guestSeat,guestStation} from '../../src/shared/guestVisits125';
import {guestPetStyle,petGuestTarget} from '../../src/shared/petGuest127';
import {PET_IDS,PET_ROAM,type PetId} from '../../src/shared/pets';
import {clockAt} from '../../src/shared/life';
import {HOME_FLOOR} from '../../src/shared/home';
import {placeObstacles} from '../../src/shared/locations';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {segmentIsClear} from '../../src/game/navigation';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {runPetRoutines} from '../pets';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function fixture(id:PetId,contact:CloseContactId){
 const base=initialState();base.clock.minute=600;
 const result=applyGuestVisit(base,contact==='alinaMom'||['alisa','ksyusha','sonya'].includes(contact)?'alina':'vlad',{type:'guest_invite',contact});
 assert.ok(result.ok);
 const s=result.state,v=s.guestVisits!.items[0],at=v.arriveAt+3;
 s.clock=clockAt(at);advanceGuestVisits(s,['vlad','alina']);assert.equal(v.phase,'visiting');
 const other:PetId=id==='verdell'?'simba':'verdell',seat=guestSeat(v.slot,guestStation(v));
 for(const position of [...PET_ROAM].sort((a,b)=>Math.hypot(a.x-seat.position.x,a.z-seat.position.z)-Math.hypot(b.x-seat.position.x,b.z-seat.position.z))){
  const state=structuredClone(s),pet=state.pets[id];
  Object.assign(pet,{position:{...position},satiety:95,energy:95,bladder:95,happiness:60,bond:65});
  runPetRoutines(state,0,at,new Set<PetId>([other]),()=>.01,undefined,new Map(),{availableOwners:new Set()});
  if(pet.routine?.guestInterest)return {state,pet,at,other};
 }
 throw Error('No safe guest approach '+id+' '+contact);
}
test('both pets respond to all eight real contacts with safe routes and species-specific distance',()=>{
 for(const id of PET_IDS)for(const contact of CLOSE_CONTACT_IDS){
  const {state,pet,at}=fixture(id,contact),r=pet.routine!,target=petGuestTarget(state,r.guestInterest!,at)!;
  assert.equal(r.event,guestPetStyle(id,contact));assert.equal(r.guestInterest!.contact,contact);
  const gap=Math.hypot(r.goal!.x-target.x,r.goal!.z-target.z);
  assert.ok(gap>=1.04&&gap<=2.36);
  const nav=petNavigationGeometry(placeObstacles('home',state.furnishing,undefined,state.garden?.installed),HOME_FLOOR);
  let from=r.route.from;for(const to of r.route.path){assert.ok(segmentIsClear(from,to,nav.obstacles,nav.floor));from=to;}
  assert.deepEqual(from,r.goal);assert.ok(r.until<target.endAt);
 }
});
test('guest departure, urgent needs, busy guest or occupied pet cancel without rewards or spending',()=>{
 for(const id of PET_IDS)for(const reason of ['departure','hunger','busy','occupied'] as const){
  const {state,pet,at,other}=fixture(id,'alisa'),old=pet.routine!,money=state.money,stock=structuredClone(state.petFood),happy=pet.happiness,bond=pet.bond;
  if(reason==='departure')state.guestVisits!.items[0].phase='leaving';
  if(reason==='hunger'){pet.satiety=10;state.petBowls[id]=1;}
  if(reason==='busy')state.guestVisits!.items[0].meal={kind:'meal',item:'omelette',until:at+40};
  runPetRoutines(state,0,at+1,new Set<PetId>(reason==='occupied'?[id,other]:[other]),()=>.99,undefined,new Map(),{availableOwners:new Set()});
  assert.notEqual(pet.routine?.guestInterest,old.guestInterest);assert.ok(!pet.routine?.guestInterest);
  assert.equal(pet.happiness,happy);assert.equal(pet.bond,bond);assert.equal(state.money,money);assert.deepEqual(state.petFood,stock);
 }
});
test('guest reaction has calm pauses, survives isolated save and does not award repeated rewards',()=>{
 for(const id of PET_IDS){
  const {state,pet,other}=fixture(id,'vanya'),r=pet.routine!;
  const gestures=Array.from({length:6},(_,i)=>petEventGesture(id,r.event!,i*3.4+.1));
  assert.ok(new Set(gestures).size>=4);assert.ok(gestures.includes(null));
  const dir=mkdtempSync(join(tmpdir(),'pet-guest127-'));try{const files=openServerFiles(dir);files.save(state);assert.deepEqual(files.load().pets[id].routine?.guestInterest,r.guestInterest);}finally{rmSync(dir,{recursive:true,force:true});}
  const h=pet.happiness,b=pet.bond;runPetRoutines(state,0,r.until,new Set<PetId>([other]),()=>.99,undefined,new Map(),{availableOwners:new Set()});
  assert.equal(pet.happiness,h);assert.equal(pet.bond,b);assert.ok(!pet.routine?.guestInterest);
 }
});

test('all seven friends can call, pet and treat Verdell once per visit, without access to specialist care',async()=>{
 const {applyGuestDogCall,applyGuestDogCare,applyGuestDogTreat,advanceGuestDogCare,advanceGuestDogTreat,applyGuestDogBath,applyGuestDogFeed}=await import('../pets');
 const {validGuestVisits}=await import('../../src/shared/guestVisits125');
 for(const contact of CLOSE_CONTACT_IDS.filter(c=>c!=='alinaMom')){
  const {state:base}=fixture('verdell',contact);let s=base;
  Object.assign(s.pets.verdell,{satiety:65,energy:90,bladder:90,happiness:40,bond:30});delete s.pets.verdell.routine;
  const call=applyGuestDogCall(s,'vlad',contact);assert.ok(call.ok,contact+' '+(!call.ok?call.reason:''));s=call.state;
  const r=s.pets.verdell.routine!;assert.equal(r.guestCaller,contact);
  assert.equal(applyGuestDogCare(s,'vlad',contact,'pet').ok,false);
  assert.equal(applyGuestDogTreat(s,'vlad',contact).ok,false);
  s.clock=clockAt(r.until-25);runPetRoutines(s,0,r.until-25,new Set<PetId>(['simba']),()=>.99);
  assert.equal(applyGuestDogCare(s,'vlad',contact,'brush').ok,false);assert.equal(applyGuestDogBath(s,'vlad',contact).ok,false);assert.equal(applyGuestDogFeed(s,'vlad',contact).ok,false);
  const care=applyGuestDogCare(s,'vlad',contact,'pet');assert.ok(care.ok,contact);s=care.state;
  let v=s.guestVisits!.items[0],task=v.dogCare!.pet!,before=s.pets.verdell.bond;
  const cancelled=structuredClone(s);advanceGuestDogCare(cancelled,task.until,new Set<PetId>(['verdell']));assert.equal(cancelled.guestVisits!.items[0].dogCare!.pet!.status,'cancelled');assert.equal(cancelled.pets.verdell.bond,before);
  s.clock=clockAt(task.until);advanceGuestDogCare(s,task.until,new Set());assert.equal(task.status,'done');assert.equal(s.pets.verdell.bond,before+6);
  assert.equal(applyGuestDogCare(s,'vlad',contact,'pet').ok,false);
  const treat=applyGuestDogTreat(s,'vlad',contact);assert.ok(treat.ok);s=treat.state;v=s.guestVisits!.items[0];const until=v.dogTreat!.until;
  assert.ok(validGuestVisits(s.guestVisits));s.clock=clockAt(until);advanceGuestDogTreat(s,until,new Set());assert.equal(v.dogTreat!.status,'done');assert.equal(s.pets.verdell.treats!.used,1);
  assert.equal(applyGuestDogTreat(s,'vlad',contact).ok,false);
  const dir=mkdtempSync(join(tmpdir(),'friend-care127-'));try{const f=openServerFiles(dir);f.save(s);assert.deepEqual(f.load().guestVisits,s.guestVisits);assert.equal(f.load().pets.verdell.routine?.guestCaller,contact);}finally{rmSync(dir,{recursive:true,force:true});}
 }
});

test('guest cat call respects personality and needs and cannot be spammed',async()=>{
 const {applyGuestCatCall}=await import('../pets');
 for(const contact of CLOSE_CONTACT_IDS){
  const {state:s,pet,at}=fixture('simba',contact);delete pet.routine;delete pet.lastEventAt;
  const before=structuredClone(s),r=applyGuestCatCall(s,'vlad',contact);assert.ok(r.ok,contact+' '+(!r.ok?r.reason:''));
  assert.deepEqual(s,before);const p=r.state.pets.simba,ref=p.routine!.guestInterest!;
  assert.equal(ref.contact,contact);assert.equal(p.routine!.event,guestPetStyle('simba',contact));
  assert.equal(applyGuestCatCall(r.state,'vlad',contact).ok,false);
  assert.equal(applyGuestCatCall(s,'vlad',contact,true).ok,false);
  const hungry=structuredClone(s);hungry.pets.simba.satiety=10;assert.equal(applyGuestCatCall(hungry,'vlad',contact).ok,false);
  r.state.guestVisits!.items[0].phase='leaving';runPetRoutines(r.state,0,at+1,new Set<PetId>(['verdell']),()=>.99);
  assert.ok(!p.routine?.guestInterest);assert.equal(p.bond,pet.bond);assert.equal(p.happiness,pet.happiness);
 }
});

test('cat petting requires voluntary settled approach, completes once and cancels without reward',async()=>{
 const {applyGuestCatPet,advanceGuestCatPet}=await import('../pets');
 const {validGuestVisits,guestVisualPose}=await import('../../src/shared/guestVisits125');
 for(const contact of CLOSE_CONTACT_IDS){
  const {state:s,pet}=fixture('simba',contact),r=pet.routine!;
  assert.equal(applyGuestCatPet(s,'vlad',contact,true).ok,false);
  s.clock=clockAt(r.until-8);runPetRoutines(s,0,r.until-8,new Set<PetId>(['verdell']),()=>.99);
  const before=structuredClone(s),result=applyGuestCatPet(s,'vlad',contact);
  if(!['vanya','alisa','alinaMom'].includes(contact)){assert.equal(result.ok,false);continue;}
  assert.ok(result.ok,contact+' '+(!result.ok?result.reason:''));
  assert.deepEqual(s,before);const next=result.state,v=next.guestVisits!.items[0],m=v.catPet!,cat=next.pets.simba;
  assert.ok(validGuestVisits(next.guestVisits));assert.equal(cat.routine!.guestCaller,contact);
  assert.equal(guestVisualPose(v,m.petAt)!.seated,0);
  assert.equal(applyGuestCatPet(next,'vlad',contact).ok,false);
  const nav=petNavigationGeometry(placeObstacles('home',next.furnishing,undefined,next.garden?.installed),HOME_FLOOR);
  let from=cat.routine!.route.from;for(const p of cat.routine!.route.path){assert.ok(segmentIsClear(from,p,nav.obstacles,nav.floor));from=p;}
  assert.deepEqual(from,m.dogPoint);
  const h=cat.happiness,b=cat.bond;
  const cancelled=structuredClone(next);advanceGuestCatPet(cancelled,m.petAt,new Set<PetId>(['simba']));assert.equal(cancelled.guestVisits!.items[0].catPet!.status,'cancelled');assert.equal(cancelled.pets.simba.bond,b);
  const dir=mkdtempSync(join(tmpdir(),'cat-petting127-'));try{const f=openServerFiles(dir);f.save(next);assert.deepEqual(f.load().guestVisits,next.guestVisits);assert.equal(f.load().pets.simba.routine?.guestCaller,contact);}finally{rmSync(dir,{recursive:true,force:true});}
  next.clock=clockAt(m.petAt+5);runPetRoutines(next,0,m.petAt+5,new Set<PetId>(['verdell']),()=>.99);advanceGuestCatPet(next,m.petAt+5,new Set());assert.equal(m.status,'done');assert.equal(cat.happiness,h+7);assert.equal(cat.bond,b+4);
  advanceGuestCatPet(next,m.petAt+6,new Set());assert.equal(cat.bond,b+4);
  assert.equal(next.money,s.money);assert.deepEqual(next.petFood,s.petFood);
  next.clock=clockAt(m.endAt);advanceGuestVisits(next,['vlad','alina']);assert.equal(v.catPet,undefined);assert.equal(guestVisualPose(v,m.endAt)!.seated,1);
 }
});

test('guest traffic protects play paths, all four circuit patterns are distinct and reachable',async()=>{
 const {guestRouteClear,startPetPair,settlePetPair,pairCircuitOffsets}=await import('../petPairPlay');
 const {guestVisualPose}=await import('../../src/shared/guestVisits125');
 const {weatherAt}=await import('../../src/shared/weather');
 const {sampleWalk}=await import('../../src/game/navigation');
 const {PET_SPEED}=await import('../../src/shared/pets');
 const {state,at}=fixture('simba','alisa'),v=state.guestVisits!.items[0],p=guestVisualPose(v,at)!;
 const point={x:p.x,z:p.z};
 assert.equal(guestRouteClear(state,{from:point,path:[]},'verdell',at),false);
 assert.equal(guestRouteClear(state,{from:{x:point.x,z:point.z+2},path:[{x:point.x,z:point.z-2}]},'simba',at),false);
 const noGuest=structuredClone(state);noGuest.guestVisits!.items=[];
 assert.equal(guestRouteClear(noGuest,{from:point,path:[]},'verdell',at),true);
 assert.equal(new Set([0,1,2,3].map(i=>JSON.stringify(pairCircuitOffsets(0,1,i)))).size,4);
 for(const variant of [0,1,2,3]){
  const base=initialState();let minute=600;while(['rain','storm','snow'].includes(weatherAt(clockAt(minute)).kind))minute+=360;base.clock=clockAt(minute);
  for(const id of PET_IDS){Object.assign(base.pets[id],{satiety:95,energy:95,bladder:95,happiness:60});delete base.pets[id].routine;}
  let s:typeof base|undefined;
  for(const x of [-4,-3,-2,-1,0,1,2,3,4,5,6]){for(const z of [7.6,8.5,9.3,10]){
   const c=structuredClone(base);c.pets.verdell.position={x,z};c.pets.simba.position={x:x+1.6,z};let i=0;
   if(startPetPair(c,minute,new Set(),()=>i++===2?(variant+.1)/4:.01)){s=c;break;}
  }if(s)break;}
  assert.ok(s,'variant '+variant);
  const a=s.pets.verdell.routine!,b=s.pets.simba.routine!;
  for(let t=0;t<10;t+=.1){const p=sampleWalk(a.route,t*PET_SPEED.verdell).from,q=sampleWalk(b.route,t*PET_SPEED.simba).from;assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>=.80);}
  assert.ok(settlePetPair(s,a.until,new Set()));assert.equal(s.pets.simba.routine?.event,'pairPlayReturn');
  settlePetPair(s,s.pets.verdell.routine!.until,new Set());assert.equal(s.pets.verdell.happiness,66);
 }
});

test('guest toy play uses real nearby toys, once per visit, and rewards only completed play',async()=>{
 const {guestToyChoices}=await import('../../src/shared/petGuest127');
 const {applyGuestPetPlay}=await import('../pets');
 const {homeToysFor}=await import('../../src/shared/pets');
 const {validGuestVisits}=await import('../../src/shared/guestVisits125');
 for(const id of PET_IDS){
  const {state:base}=fixture(id,'alisa');delete base.pets[id].routine;
  const move=applyGuestVisit(base,'alina',{type:'guest_move',contact:'alisa',station:id==='verdell'?'yardTable':'sofa'},true);assert.ok(move.ok);
  const s=move.state,v=s.guestVisits!.items[0],at=v.arriveAt+3;s.clock=clockAt(at);advanceGuestVisits(s,['vlad','alina']);
  const p=s.pets[id];Object.assign(p,{satiety:95,energy:95,bladder:95,happiness:55,bond:50});
  if(id==='simba'){p.ownedToys=[];assert.equal(guestToyChoices(s,'alisa',id,at).length,0);assert.equal(applyGuestPetPlay(s,'vlad','alisa',id).ok,false);p.ownedToys=['cat-mouse','cat-spring','cat-feather'];}
  const choices=guestToyChoices(s,'alisa',id,at);assert.ok(choices.length,id+' no choices');
  let result:ReturnType<typeof applyGuestPetPlay>|undefined;
  for(const point of PET_ROAM){p.position={...point};result=applyGuestPetPlay(s,'vlad','alisa',id);if(result.ok)break;}
  assert.ok(result?.ok,id+' '+(result&&!result.ok?result.reason:''));
  const next=result.state,pet=next.pets[id],r=pet.routine!,h=pet.happiness,b=pet.bond,other:PetId=id==='simba'?'verdell':'simba';
  assert.equal(r.kind,'toy');assert.equal(r.guestToy?.contact,'alisa');assert.ok(choices.some(t=>t.index===r.target));assert.ok(homeToysFor(id)[r.target]);assert.ok(validGuestVisits(next.guestVisits));assert.equal(applyGuestPetPlay(next,'vlad','alisa',id).ok,false);
  assert.equal(applyGuestPetPlay(s,'vlad','alisa',id,true).ok,false);
  assert.equal(applyGuestPetPlay(s,'vlad','alisa','unknown').ok,false);
  const dir=mkdtempSync(join(tmpdir(),'guest-toy127-'));try{const f=openServerFiles(dir);f.save(next);assert.deepEqual(f.load().pets[id].routine,r);assert.deepEqual(f.load().guestVisits,next.guestVisits);}finally{rmSync(dir,{recursive:true,force:true});}
  for(const interrupt of ['departure','hunger','manual','busy'] as const){
   const c=structuredClone(next);if(interrupt==='departure')c.guestVisits!.items[0].phase='leaving';
   if(interrupt==='hunger')c.pets[id].satiety=10;
   if(interrupt==='busy')c.guestVisits!.items[0].meal={kind:'meal',item:'omelette',until:r.until+1};
   runPetRoutines(c,0,r.until,new Set<PetId>(interrupt==='manual'?[id,other]:[other]),()=>.99);
   assert.ok(!c.pets[id].routine?.guestToy);assert.equal(c.pets[id].happiness,h);assert.equal(c.pets[id].bond,b);
  }
  next.clock=clockAt(r.until);runPetRoutines(next,0,r.until,new Set<PetId>([other]),()=>.99);
  assert.ok(!pet.routine?.guestToy);assert.ok(pet.happiness>h);assert.equal(pet.bond,b+3);
  assert.equal(next.money,s.money);assert.deepEqual(next.petFood,s.petFood);
 }
});

test('pergola toy stations preserve saved indices and work with or without a greenhouse',async()=>{
 const {homeToysFor,homeToyApproach,DOG_TOYS}=await import('../../src/shared/pets');
 const {toysFor}=await import('../../src/shared/petToys');
 const {guestToyChoices}=await import('../../src/shared/petGuest127');
 const {applyGuestPetPlay}=await import('../pets');
 const {pointIsClear,planWalk}=await import('../../src/game/navigation');
 for(const id of PET_IDS)for(const installed of [false,true])for(const slot of [0,1] as const){
  const {state:s,at}=fixture(id,'alisa');const v=s.guestVisits!.items[0];v.slot=slot;
  s.garden!.installed=installed;const pet=s.pets[id];delete pet.routine;
  const old=id==='verdell'?[...DOG_TOYS,...toysFor(id)]:toysFor(id);
  const toys=homeToysFor(id),index=old.length,goal=homeToyApproach(id,index);
  assert.deepEqual(toys.slice(0,index),old);
  const nav=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,installed),HOME_FLOOR);
  assert.ok(pointIsClear(toys[index],nav.obstacles,nav.floor));assert.ok(pointIsClear(goal,nav.obstacles,nav.floor));
  assert.ok(planWalk(pet.position,goal,nav.obstacles,nav.floor));
  if(id==='simba'){pet.ownedToys=[];assert.equal(guestToyChoices(s,'alisa',id,at).length,0);pet.ownedToys=['cat-mouse'];}
  assert.ok(guestToyChoices(s,'alisa',id,at).some(t=>t.index===index));
  pet.position={...goal};
  const r=applyGuestPetPlay(s,'vlad','alisa',id);assert.ok(r.ok,id+' '+slot+' '+installed+' '+(!r.ok?r.reason:''));
  assert.equal(r.state.pets[id].routine?.target,index);
 }
});
