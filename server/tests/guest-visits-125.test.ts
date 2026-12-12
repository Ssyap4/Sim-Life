import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applyGuestDogCall,applyGuestDogTreat,advanceGuestDogTreat,applyGuestDogCare,advanceGuestDogCare,applyGuestDogFeed,advanceGuestDogFeed,applyGuestDogBath,advanceGuestDogBath,runPetRoutines} from '../pets';
import {DOG_BATH_APPROACH,DOG_BATH_OWNER} from '../../src/shared/dogBath';
import {GUEST_DOG_BATH_MINUTES} from '../../src/shared/guestVisits125';
import {feedingStation} from '../../src/shared/petFeeders';
import {treatsRemaining,PET_TREAT_REWARD} from '../../src/shared/pets';
import {guestDogCalling} from '../../src/shared/guestVisits125';
import {petNavigationGeometry} from '../../src/game/PetNavigation';
import {addReadyFood} from '../../src/shared/readyFood';
import {guestDrinkChoices,guestDrinking,guestCoffeeChoices,guestMealChoices,guestEating,guestAlcoholChoices} from '../../src/shared/guestVisits125';
import {applyContactExchange,contactHistory,validContactMailbox,VISIT_TOPICS} from '../../src/shared/contactPhone125';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {applyGuestVisit,advanceGuestVisits,guestPose,guestVisualPose,guestSeat,guestVisits,guestMeetingPoint,validGuestVisits,initialGuestVisits} from '../../src/shared/guestVisits125';
import {HOME_GATE_INSIDE} from '../../src/shared/district';
import {HOME_FLOOR,HOUSE,HOME_PERGOLA_ENTRY,HOME_PERGOLA_SEATS,isOutdoorHomePoint} from '../../src/shared/home';
import {pointIsClear,segmentIsClear} from '../../src/game/navigation';
import {placeObstacles} from '../../src/shared/locations';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

function atHome(){const s=initialState();s.clock.minute=600;return s;}
function invite(s:ReturnType<typeof initialState>,contact:string,role:'vlad'|'alina'='vlad'){const r=applyGuestVisit(s,role,{type:'guest_invite',contact});assert.ok(r.ok,r.ok?'':r.reason);return r.state;}
test('two actual distinct guest approaches, exterior routes, and shared capacity with and without greenhouse',()=>{
 for(const installed of [false,true]){
 let s=atHome();if(s.garden)s.garden.installed=installed;
 s=invite(s,'alinaMom','alina');s=invite(s,'kuzya');
 const items=guestVisits(s).items;assert.equal(items.length,2);assert.notEqual(items[0].slot,items[1].slot);assert.ok(items[1].startAt>=items[0].startAt+4);
 const obs=placeObstacles('home',s.furnishing,undefined,installed);
 for(const v of items){
 assert.deepEqual(v.route.from,HOME_GATE_INSIDE);assert.deepEqual(v.route.path.at(-1),guestMeetingPoint(v.slot));assert.equal(guestPose(v,v.startAt-1),null);
 assert.ok(v.route.path.some(p=>p.x===HOME_PERGOLA_ENTRY.x&&p.z===HOME_PERGOLA_ENTRY.z));
 let prev=v.route.from;
 for(const p of v.route.path){assert.ok(segmentIsClear(prev,p,obs,HOME_FLOOR));const mid={x:(p.x+prev.x)/2,z:(p.z+prev.z)/2};assert.ok(!(mid.x>HOUSE.minX&&mid.x<HOUSE.maxX&&mid.z>HOUSE.minZ&&mid.z<HOUSE.maxZ),'Guest route crosses private home');prev=p;}
 }
 assert.ok(validGuestVisits(s.guestVisits));assert.equal(applyGuestVisit(s,'alina',{type:'guest_invite',contact:'sonya'}).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{type:'guest_invite',contact:'kuzya'}).ok,false);
 }
});
test('state clock progresses from invitation to walk, visit and real return route',()=>{
 const s=invite(atHome(),'alinaMom','alina'),v=guestVisits(s).items[0],before=structuredClone(s);
 s.clock=clockAt(v.startAt);advanceGuestVisits(s,['alina']);assert.equal(v.phase,'walking');assert.ok(guestPose(v,v.startAt)?.moving);
 s.clock=clockAt(v.arriveAt);advanceGuestVisits(s,['alina']);assert.equal(v.phase,'visiting');const p=guestPose(v,v.arriveAt)!;assert.equal(p.moving,false);assert.equal(p.x,guestMeetingPoint(v.slot).x);assert.equal(p.z,guestMeetingPoint(v.slot).z);
 const seated=guestVisualPose(v,v.arriveAt+1)!;assert.equal(seated.seated,1);assert.equal(seated.x,HOME_PERGOLA_SEATS[v.slot].position.x);assert.equal(seated.z,HOME_PERGOLA_SEATS[v.slot].position.z);assert.equal(seated.seatTop,.53);
 s.clock=clockAt(v.endAt);advanceGuestVisits(s,['alina']);assert.equal(v.phase,'leaving');assert.equal(v.rise,true);assert.equal(guestVisualPose(v,v.startAt)!.seated,1);assert.equal(guestVisualPose(v,v.startAt+1)!.seated,0);assert.deepEqual(v.route.path.at(-1),HOME_GATE_INSIDE);assert.ok(validGuestVisits(s.guestVisits));
 s.clock=clockAt(v.arriveAt);advanceGuestVisits(s,['alina']);assert.equal(guestVisits(s).items.length,0);
 assert.equal(s.money,before.money);assert.deepEqual(s.pets,before.pets);assert.deepEqual(s.relationship,before.relationship);
});
test('cancel expected guest, send home midway, disallow unknown/late/remote invitations',()=>{
 const base=atHome(),s=invite(base,'vityok');
 const cancelled=applyGuestVisit(s,'alina',{type:'guest_depart',contact:'vityok'});assert.ok(cancelled.ok);assert.equal(guestVisits(cancelled.state).items.length,0);
 const v=guestVisits(s).items[0];s.clock=clockAt(v.startAt+Math.floor((v.arriveAt-v.startAt)/2));advanceGuestVisits(s,['vlad']);assert.equal(v.phase,'walking');
 const p=guestPose(v,gameMinutes(s.clock))!;
 const leave=applyGuestVisit(s,'vlad',{type:'guest_depart',contact:'vityok'});assert.ok(leave.ok);const ret=guestVisits(leave.state).items[0];assert.equal(ret.phase,'leaving');assert.ok(Math.hypot(ret.route.from.x-p.x,ret.route.from.z-p.z)<.03);assert.deepEqual(ret.route.path.at(-1),HOME_GATE_INSIDE);
 assert.equal(applyGuestVisit(base,'alina',{type:'guest_invite',contact:'random'}).ok,false);
 base.clock.minute=1300;assert.equal(applyGuestVisit(base,'vlad',{type:'guest_invite',contact:'alisa'}).ok,false);
 base.clock.minute=600;base.world.places.vlad='park';assert.equal(applyGuestVisit(base,'vlad',{type:'guest_invite',contact:'alisa'}).ok,false);
});
test('visits persist without changing old save contents; blocked and forged coordinates are rejected',()=>{
 const dir=mkdtempSync(join(tmpdir(),'guest-visits-125-'));try{
 const files=openServerFiles(dir),s=atHome();delete s.guestVisits;files.save(s);let loaded=files.load();assert.deepEqual(loaded.guestVisits,initialGuestVisits());loaded=invite(loaded,'sonya','alina');files.save(loaded);assert.deepEqual(files.load().guestVisits,loaded.guestVisits);
 const v=guestVisits(loaded).items[0],bad=structuredClone(loaded.guestVisits!);bad.items[0].route.path.push({x:99,z:99});assert.equal(validGuestVisits(bad),false);
 const dup=structuredClone(loaded.guestVisits!);dup.items.push(structuredClone(v));assert.equal(validGuestVisits(dup),false);
 assert.ok(pointIsClear(guestMeetingPoint(v.slot),placeObstacles('home',loaded.furnishing),HOME_FLOOR));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('live talks require a real seated host and a present seated guest; separate history and bounded reward',()=>{
 const s=invite(atHome(),'alinaMom','alina'),v=guestVisits(s).items[0],c={type:'contact_exchange',contact:'alinaMom',channel:'visit',topic:'cook'};
 assert.equal(applyContactExchange(s,'alina',c,true).ok,false);
 s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);
 assert.equal(applyContactExchange(s,'alina',c).ok,false);
 const r=applyContactExchange(s,'alina',c,true);assert.ok(r.ok);
 const h=contactHistory(r.state,'alina','alinaMom');assert.equal(h.length,1);assert.equal(h[0].channel,'visit');assert.match(h[0].reply,/блюдо/);
 assert.equal(r.state.characters.alina.social,Math.min(100,s.characters.alina.social+4));assert.equal(r.state.characters.vlad.social,s.characters.vlad.social);
 assert.equal(r.state.money,s.money);assert.deepEqual(r.state.pets,s.pets);assert.deepEqual(r.state.relationship,s.relationship);assert.ok(validContactMailbox(r.state.contactMailbox));
 const repeated=applyContactExchange(r.state,'alina',{...c,topic:'welcome'},true);assert.ok(repeated.ok);assert.deepEqual(repeated.state.characters,r.state.characters);
 const other=applyContactExchange(repeated.state,'vlad',{...c,topic:'welcome'},true);assert.ok(other.ok);assert.equal(contactHistory(other.state,'vlad','alinaMom').length,1);
 const away=structuredClone(r.state);away.world.places.alina='park';assert.equal(applyContactExchange(away,'alina',c,true).ok,false);
 const departed=applyGuestVisit(r.state,'alina',{type:'guest_depart',contact:'alinaMom'});assert.ok(departed.ok);assert.equal(applyContactExchange(departed.state,'alina',c,true).ok,false);
 assert.equal(Object.values(VISIT_TOPICS).flat().length,64);
 for(const topics of Object.values(VISIT_TOPICS)){assert.equal(topics.length,8);assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);for(const topic of topics)assert.equal(new Set(topic.replies).size,3);}
});

test('guest refreshments consume one real fresh portion, share the outdoor dishes and prevent duplicate servings',()=>{
 let s=invite(atHome(),'alinaMom','alina');s=invite(s,'alisa','alina');
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['alina']);
 s.meals.blackTeaCup=3;addReadyFood(s,'meal','blackTeaCup',3,'table');
 const c={type:'guest_drink',contact:'alinaMom',item:'blackTeaCup'};
 assert.equal(guestDrinkChoices(s)[0].portions,3);
 assert.equal(applyGuestVisit(s,'alina',c).ok,false);
 assert.equal(applyGuestVisit(s,'alina',{...c,item:'toast'},true).ok,false);
 const r=applyGuestVisit(s,'alina',c,true);assert.ok(r.ok);
 assert.equal(r.state.meals.blackTeaCup,2);assert.equal(r.state.readyFood.find(b=>b.item==='blackTeaCup')!.portions,2);
 assert.equal(r.state.dirtyDishes.yardTable,s.dirtyDishes.yardTable+1);
 assert.equal(r.state.money,s.money);assert.deepEqual(r.state.characters,s.characters);assert.deepEqual(r.state.pantry,s.pantry);
 const v=guestVisits(r.state).items[0];assert.ok(guestDrinking(v,gameMinutes(r.state.clock)));assert.ok(validGuestVisits(r.state.guestVisits));
 assert.equal(applyGuestVisit(r.state,'vlad',c,true).ok,false);
 const other=applyGuestVisit(r.state,'alina',{...c,contact:'alisa'},true);assert.ok(other.ok);assert.equal(other.state.meals.blackTeaCup,1);
 other.state.clock=clockAt(v.drink!.until);advanceGuestVisits(other.state,['alina']);
 const second=applyGuestVisit(other.state,'alina',c,true);assert.ok(second.ok);assert.equal(second.state.meals.blackTeaCup,0);
 assert.equal(guestDrinkChoices(second.state).length,0);
 second.state.clock=clockAt(guestVisits(second.state).items[0].drink!.until);advanceGuestVisits(second.state,['alina']);
 assert.equal(applyGuestVisit(second.state,'alina',c,true).ok,false);
 const expired=structuredClone(s);expired.readyFood.filter(b=>b.item==='blackTeaCup').forEach(b=>b.expiresAt=gameMinutes(expired.clock));assert.equal(applyGuestVisit(expired,'alina',c,true).ok,false);
 const fridge=structuredClone(s);fridge.readyFood.filter(b=>b.item==='blackTeaCup').forEach(b=>b.storage='fridge');assert.equal(applyGuestVisit(fridge,'alina',c,true).ok,false);
 const leaving=applyGuestVisit(r.state,'alina',{type:'guest_depart',contact:'alinaMom'});assert.ok(leaving.ok);assert.equal(guestDrinking(guestVisits(leaving.state).items[0],gameMinutes(leaving.state.clock)),false);assert.equal(leaving.state.meals.blackTeaCup,2);
});

test('coffee and meals respect shared stock, coffee machine and mutually exclusive consumption',()=>{
 let s=invite(atHome(),'kuzya');const v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['vlad']);
 s.pantry.coffeeNescafeGold=2;s.pantry.beansLavazza=2;s.meals.toast=2;addReadyFood(s,'meal','toast',2,'table');s.takeout.pizzaCheese=2;addReadyFood(s,'takeout','pizzaCheese',2,'table');
 const coffee={type:'guest_coffee',contact:'kuzya',blend:'coffeeNescafeGold'},meal={type:'guest_meal',contact:'kuzya',kind:'meal',item:'toast'};
 assert.ok(guestCoffeeChoices(s,'vlad').some(c=>c.blend==='coffeeNescafeGold'));
 assert.equal(applyGuestVisit(s,'vlad',coffee).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...coffee,blend:'beansLavazza',drink:'Капучино'},true).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...coffee,drink:'Капучино'},true).ok,false);
 const machine=structuredClone(s);machine.world.electronics={desktop:'pcStart',laptop:'laptopStart',tv:'tvStart',phones:{vlad:'phoneStart',alina:'phoneStart'},coffee:'coffeeBasic'};
 const latte=applyGuestVisit(machine,'vlad',{...coffee,blend:'beansLavazza',drink:'Латте'},true);assert.ok(latte.ok);assert.equal(latte.state.pantry.beansLavazza,1);assert.equal(guestVisits(latte.state).items[0].drink?.style,'Латте');assert.ok(validGuestVisits(latte.state.guestVisits));
 const r=applyGuestVisit(s,'vlad',coffee,true);assert.ok(r.ok);assert.equal(r.state.pantry.coffeeNescafeGold,1);assert.deepEqual(r.state.coffeeDaily,s.coffeeDaily);assert.equal(r.state.money,s.money);assert.ok(validGuestVisits(r.state.guestVisits));assert.equal(applyGuestVisit(r.state,'vlad',meal,true).ok,false);
 r.state.clock=clockAt(guestVisits(r.state).items[0].drink!.until);advanceGuestVisits(r.state,['vlad']);
 assert.equal(guestMealChoices(r.state).length,2);
 const served=applyGuestVisit(r.state,'vlad',meal,true);assert.ok(served.ok);assert.equal(served.state.meals.toast,1);assert.equal(served.state.takeout.pizzaCheese,2);assert.ok(guestEating(guestVisits(served.state).items[0],gameMinutes(served.state.clock)));assert.equal(served.state.dirtyDishes.yardTable,s.dirtyDishes.yardTable+2);
 assert.equal(applyGuestVisit(served.state,'vlad',coffee,true).ok,false);assert.ok(validGuestVisits(served.state.guestVisits));
 served.state.clock=clockAt(guestVisits(served.state).items[0].meal!.until);advanceGuestVisits(served.state,['vlad']);
 assert.equal(applyGuestVisit(served.state,'vlad',{...meal,kind:'takeout',item:'pizzaCheese'},true).ok,false);
 assert.ok(applyGuestVisit(served.state,'vlad',coffee,true).ok);
 const expired=structuredClone(s);expired.readyFood.filter(b=>b.item==='toast').forEach(b=>b.expiresAt=gameMinutes(expired.clock));assert.equal(applyGuestVisit(expired,'vlad',meal,true).ok,false);
 const takeout=applyGuestVisit(s,'vlad',{...meal,kind:'takeout',item:'pizzaCheese'},true);assert.ok(takeout.ok);assert.equal(takeout.state.takeout.pizzaCheese,1);
});

test('guest extensions are bounded and hospitality respects authored preferences and existing pantry',()=>{
 let s=invite(atHome(),'kuzya');s=invite(s,'yura');
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad']);
 const v=guestVisits(s).items[0],start=v.endAt,ext={type:'guest_extend',contact:'kuzya'};
 for(let i=0;i<3;i++){const r=applyGuestVisit(s,'vlad',ext);assert.ok(r.ok);s=r.state;}
 assert.equal(guestVisits(s).items[0].endAt,start+150);assert.equal(applyGuestVisit(s,'vlad',ext).ok,false);
 assert.equal(guestVisits(s).items[1].endAt,guestVisits(s).items[1].arriveAt+90);
 s.pantry.homeRedWine=2;
 assert.ok(guestAlcoholChoices(s,'kuzya').some(d=>d.item==='homeRedWine'));assert.equal(guestAlcoholChoices(s,'yura').length,0);
 const wine={type:'guest_alcohol',contact:'kuzya',item:'homeRedWine'};
 assert.equal(applyGuestVisit(s,'vlad',wine).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...wine,contact:'yura'},true).ok,false);
 const r=applyGuestVisit(s,'vlad',wine,true);assert.ok(r.ok);assert.equal(r.state.pantry.homeRedWine,1);assert.deepEqual(r.state.dailyAlcohol,s.dailyAlcohol);assert.deepEqual(r.state.characters,s.characters);assert.equal(r.state.money,s.money);assert.ok(validGuestVisits(r.state.guestVisits));assert.equal(applyGuestVisit(r.state,'vlad',wine,true).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...wine,item:'sobranieBlue'},true).ok,false);
});

test('guests relocate between reserved outdoor seats without resetting their visit or using private rooms',()=>{
 for(const installed of [false,true]){
 let s=atHome();if(s.garden)s.garden.installed=installed;s=invite(s,'alinaMom','alina');s=invite(s,'kuzya');
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['alina']);
 const initial=structuredClone(guestVisits(s).items[0]),end=initial.endAt,c={type:'guest_move',contact:'alinaMom',station:'yardTable'};
 assert.equal(applyGuestVisit(s,'alina',c).ok,false);
 const r=applyGuestVisit(s,'alina',c,true);assert.ok(r.ok,r.ok?'':r.reason);s=r.state;
 let v=guestVisits(s).items[0];assert.equal(v.phase,'walking');assert.equal(v.firstArrival,initial.arriveAt);assert.equal(v.endAt,end);
 assert.equal(guestVisualPose(v,v.startAt)!.seated,1);assert.equal(guestVisualPose(v,v.startAt+1)!.seated,0);
 assert.ok(validGuestVisits(s.guestVisits));assert.equal(applyContactExchange(s,'alina',{type:'contact_exchange',contact:'alinaMom',channel:'visit',topic:'cook'},true).ok,false);
 const obs=placeObstacles('home',s.furnishing,undefined,installed);let prev=v.route.from;
 for(const p of v.route.path){assert.ok(segmentIsClear(prev,p,obs,HOME_FLOOR));for(let i=0;i<=10;i++)assert.ok(isOutdoorHomePoint({x:prev.x+(p.x-prev.x)*i/10,z:prev.z+(p.z-prev.z)*i/10}));prev=p;}
 s.clock=clockAt(v.arriveAt+1);advanceGuestVisits(s,['alina']);v=guestVisits(s).items[0];assert.equal(v.phase,'visiting');assert.equal(guestVisualPose(v,gameMinutes(s.clock))!.seatTop,.521);
 assert.deepEqual(guestVisualPose(v,gameMinutes(s.clock))!.x,guestSeat(v.slot,'yardTable').position.x);
 assert.ok(validGuestVisits(s.guestVisits));assert.equal(guestVisits(s).items[1].station,undefined);
 const back=applyGuestVisit(s,'alina',{...c,station:'pergola'},true);assert.ok(back.ok,back.ok?'':back.reason);assert.equal(guestVisits(back.state).items[0].endAt,end);
 const bye=applyGuestVisit(s,'alina',{type:'guest_depart',contact:'alinaMom'});assert.ok(bye.ok);assert.equal(guestVisits(bye.state).items[0].phase,'leaving');assert.ok(validGuestVisits(bye.state.guestVisits));assert.deepEqual(guestVisits(bye.state).items[0].route.path.at(-1),HOME_GATE_INSIDE);
 }
});

test('mum calls Verdell by a real obstacle-safe route, once per visit, without moving or rewarding players',()=>{
 for(const installed of [false,true]){
 let s=invite(atHome(),'alinaMom','alina');if(s.garden){s.garden.installed=installed;if(installed)s.garden.equipment.kit=true;}
 const v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);
 Object.assign(s.pets.verdell,{satiety:80,energy:80,bladder:80});
 const before=structuredClone(s),at=gameMinutes(s.clock);
 assert.equal(applyGuestDogCall(s,'alina','alisa').ok,false);
 assert.equal(applyGuestDogCall(s,'alina','alinaMom',true).ok,false);
 const hungry=structuredClone(s);hungry.pets.verdell.satiety=10;assert.equal(applyGuestDogCall(hungry,'alina','alinaMom').ok,false);
 const result=applyGuestDogCall(s,'alina','alinaMom');assert.ok(result.ok,result.ok?'':result.reason);
 assert.deepEqual(s,before);s=result.state;const mom=guestVisits(s).items[0],r=s.pets.verdell.routine!;
 assert.equal(r.guestCaller,'alinaMom');assert.equal(r.kind,'come');assert.equal(mom.dogCalledAt,at);assert.ok(guestDogCalling(s,mom));assert.deepEqual(s.characters,before.characters);assert.equal(s.money,before.money);
 assert.ok(mom.dogMeet);const meet=mom.dogMeet!;assert.deepEqual(r.goal,meet.dogPoint);assert.ok(Math.abs(Math.hypot(r.goal!.x-meet.route.path.at(-1)!.x,r.goal!.z-meet.route.path.at(-1)!.z)-.76)<.001);assert.equal(guestVisualPose(mom,meet.arriveAt)!.seated,0);assert.equal(guestVisualPose(mom,meet.endAt)!.seated,1);
 const g=petNavigationGeometry(placeObstacles('home',s.furnishing,undefined,installed),HOME_FLOOR);let from=r.route.from;for(const to of r.route.path){assert.ok(segmentIsClear(from,to,g.obstacles,g.floor));from=to;}
 assert.deepEqual(from,r.goal);assert.equal(applyGuestDogCall(s,'vlad','alinaMom').ok,false);assert.equal(applyGuestVisit(s,'alina',{type:'guest_move',contact:'alinaMom',station:'yardTable'},true).ok,false);
 const tmp=mkdtempSync(join(tmpdir(),'mum-dog-125-'));try{const files=openServerFiles(tmp);files.save(s);assert.deepEqual(files.load().pets.verdell.routine,r);assert.equal(guestVisits(files.load()).items[0].dogCalledAt,at);}finally{rmSync(tmp,{recursive:true,force:true});}
 const leaving=applyGuestVisit(s,'alina',{type:'guest_depart',contact:'alinaMom'});assert.ok(leaving.ok);leaving.state.clock=clockAt(at+1);advanceGuestVisits(leaving.state,['alina']);assert.equal(leaving.state.pets.verdell.routine,undefined);
 const arrived=structuredClone(s);arrived.clock=clockAt(r.until-1);runPetRoutines(arrived,1,r.until-1,new Set(),()=>.5);assert.ok(Math.hypot(arrived.pets.verdell.position.x-r.goal!.x,arrived.pets.verdell.position.z-r.goal!.z)<.05);assert.equal(arrived.pets.verdell.routine?.guestCaller,'alinaMom');
 }
});

test('mum offers one treat only after real arrival; shared daily allowance is consumed once on completion',()=>{
 let s=invite(atHome(),'alinaMom','alina');const v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);
 Object.assign(s.pets.verdell,{satiety:65,energy:80,bladder:80,happiness:40,bond:30});
 const r=applyGuestDogCall(s,'alina','alinaMom');assert.ok(r.ok);s=r.state;
 assert.equal(applyGuestDogTreat(s,'alina','alinaMom').ok,false);
 const route=s.pets.verdell.routine!;s.clock=clockAt(route.until-10);runPetRoutines(s,1,gameMinutes(s.clock),new Set(),()=>.5);
 s.pets.verdell.treats={day:s.clock.day,used:2};
 const before=structuredClone(s),t=applyGuestDogTreat(s,'alina','alinaMom');assert.ok(t.ok,t.ok?'':t.reason);s=t.state;
 assert.equal(treatsRemaining(s.pets.verdell,s.clock.day),1);assert.deepEqual(s.characters,before.characters);assert.equal(s.money,before.money);
 assert.equal(applyGuestDogTreat(s,'vlad','alinaMom').ok,false);
 const due=guestVisits(s).items[0].dogTreat!.until;
 const cancelled=structuredClone(s);delete cancelled.pets.verdell.routine;advanceGuestDogTreat(cancelled,due,new Set());assert.equal(guestVisits(cancelled).items[0].dogTreat!.status,'cancelled');assert.equal(treatsRemaining(cancelled.pets.verdell,cancelled.clock.day),1);
 const full=structuredClone(s);full.pets.verdell.treats!.used=3;advanceGuestDogTreat(full,due,new Set());assert.equal(guestVisits(full).items[0].dogTreat!.status,'cancelled');
 const tmp=mkdtempSync(join(tmpdir(),'mum-treat-125-'));try{const files=openServerFiles(tmp);files.save(s);assert.deepEqual(guestVisits(files.load()).items[0].dogTreat,guestVisits(s).items[0].dogTreat);}finally{rmSync(tmp,{recursive:true,force:true});}
 advanceGuestDogTreat(s,due-1,new Set());assert.equal(guestVisits(s).items[0].dogTreat!.status,'pending');
 advanceGuestDogTreat(s,due,new Set());assert.equal(guestVisits(s).items[0].dogTreat!.status,'done');assert.equal(treatsRemaining(s.pets.verdell,s.clock.day),0);assert.equal(s.pets.verdell.satiety,Math.min(100,before.pets.verdell.satiety+PET_TREAT_REWARD.satiety));
 const after=structuredClone(s);advanceGuestDogTreat(s,due+1,new Set());assert.deepEqual(s,after);
});

test('mum meets Verdell outside the furniture, pets and brushes him once, then returns to her seat',()=>{
 for(const station of ['pergola','yardTable'] as const){
 let s=invite(atHome(),'alinaMom','alina');let v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);
 if(station==='yardTable'){const r=applyGuestVisit(s,'alina',{type:'guest_move',contact:'alinaMom',station},true);assert.ok(r.ok);s=r.state;v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);}
 Object.assign(s.pets.verdell,{satiety:80,energy:80,bladder:80,happiness:30,bond:20});
 const r=applyGuestDogCall(s,'alina','alinaMom');assert.ok(r.ok,r.ok?'':r.reason);s=r.state;v=guestVisits(s).items[0];
 const m=v.dogMeet!,obs=placeObstacles('home',s.furnishing,undefined,false);let from=m.route.from;for(const to of m.route.path){assert.ok(segmentIsClear(from,to,obs,HOME_FLOOR));from=to;}
 assert.equal(applyGuestDogCare(s,'alina','alinaMom','pet').ok,false);
 s.clock=clockAt(m.returnAt-26);runPetRoutines(s,1,gameMinutes(s.clock),new Set(),()=>.5);
 const before=structuredClone(s);
 for(const a of ['pet','brush'] as const){const r=applyGuestDogCare(s,'alina','alinaMom',a);assert.ok(r.ok,r.ok?'':r.reason);s=r.state;v=guestVisits(s).items[0];const task=v.dogCare![a]!;assert.equal(applyGuestDogTreat(s,'alina','alinaMom').ok,false);const cancel=structuredClone(s);advanceGuestDogCare(cancel,task.until,new Set(['verdell']));assert.equal(guestVisits(cancel).items[0].dogCare![a]!.status,'cancelled');assert.equal(cancel.pets.verdell.bond,s.pets.verdell.bond);
 s.clock=clockAt(task.until);advanceGuestDogCare(s,task.until,new Set());assert.equal(task.status,'done');assert.equal(applyGuestDogCare(s,'vlad','alinaMom',a).ok,false);}
 assert.equal(s.pets.verdell.happiness,before.pets.verdell.happiness+16);assert.equal(s.pets.verdell.bond,before.pets.verdell.bond+17);assert.deepEqual(s.characters,before.characters);assert.equal(s.money,before.money);
 assert.ok(validGuestVisits(s.guestVisits));s.clock=clockAt(m.endAt);advanceGuestVisits(s,['alina']);assert.equal(guestVisits(s).items[0].dogMeet,undefined);assert.equal(guestVisualPose(guestVisits(s).items[0],m.endAt)!.seated,1);
 }
});

test('mum fills the installed dog bowl after walking there, using the shared food stock exactly once',()=>{
 for(const installed of [false,true]){
 let s=invite(atHome(),'alinaMom','alina');if(s.garden){s.garden.installed=installed;if(installed)s.garden.equipment.kit=true;}
 let v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);
 s.petBowls.verdell=0;s.petFood.verdell=4;
 if(installed)s.furnishing.placed.push({id:s.furnishing.nextId++,sku:'pet-feed-verdell-steel',finish:'sage',x:-2.9,z:3.34,rotation:1});
 const bowl=feedingStation(s.furnishing,'verdell');
 const before=structuredClone(s),r=applyGuestDogFeed(s,'alina','alinaMom');assert.ok(r.ok,r.ok?'':r.reason);s=r.state;v=guestVisits(s).items[0];const f=v.dogFeed!;assert.deepEqual(f.bowl,bowl.point);assert.equal(f.stationId,bowl.item?.id);
 const folder=mkdtempSync(join(tmpdir(),'mum-feed-125-'));try{const files=openServerFiles(folder);files.save(s);assert.deepEqual(guestVisits(files.load()).items[0].dogFeed,f);}finally{rmSync(folder,{recursive:true,force:true});}
 if(installed){const changed=structuredClone(s);changed.furnishing.placed=changed.furnishing.placed.filter(i=>i.id!==f.stationId);advanceGuestDogFeed(changed,f.arriveAt+3,new Set());assert.equal(guestVisits(changed).items[0].dogFeed!.status,'cancelled');assert.equal(changed.petFood.verdell,4);}
 assert.deepEqual(s.petFood,before.petFood);assert.deepEqual(s.petBowls,before.petBowls);assert.deepEqual(s.characters,before.characters);assert.equal(applyGuestDogCall(s,'alina','alinaMom').ok,false);
 assert.equal(guestVisualPose(v,f.arriveAt)!.seated,0);
 const obs=placeObstacles('home',s.furnishing,undefined,installed);let from=f.route.from;for(const to of f.route.path){assert.ok(segmentIsClear(from,to,obs,HOME_FLOOR));from=to;}
 advanceGuestDogFeed(s,f.arriveAt+2,new Set());assert.equal(s.petFood.verdell,4);
 const collision=structuredClone(s);collision.petBowls.verdell=3;advanceGuestDogFeed(collision,f.arriveAt+3,new Set());assert.equal(guestVisits(collision).items[0].dogFeed!.status,'cancelled');assert.equal(collision.petFood.verdell,4);
 const blocked=structuredClone(s);advanceGuestDogFeed(blocked,f.arriveAt+3,new Set(['verdell']));assert.equal(guestVisits(blocked).items[0].dogFeed!.status,'cancelled');
 s.clock=clockAt(f.arriveAt+3);advanceGuestDogFeed(s,f.arriveAt+3,new Set());assert.equal(f.status,'done');assert.equal(s.petFood.verdell,3);assert.equal(s.petBowls.verdell,3);assert.equal(s.pets.verdell.satiety,before.pets.verdell.satiety);
 advanceGuestDogFeed(s,f.arriveAt+4,new Set());assert.equal(s.petFood.verdell,3);assert.equal(applyGuestDogFeed(s,'vlad','alinaMom').ok,false);
 assert.ok(validGuestVisits(s.guestVisits));s.clock=clockAt(f.endAt);advanceGuestVisits(s,['alina']);assert.equal(guestVisualPose(v,f.endAt)!.seated,1);
 }
});

test('mum washes Verdell only after both routes and wash finish, with owner priority and persistent state',()=>{
 for(const installed of [false,true]){
 let s=invite(atHome(),'alinaMom','alina');if(s.garden){s.garden.installed=installed;if(installed)s.garden.equipment.kit=true;}
 let v=guestVisits(s).items[0];s.clock=clockAt(v.arriveAt+2);advanceGuestVisits(s,['alina']);
 const e=applyGuestVisit(s,'alina',{type:'guest_extend',contact:'alinaMom'});assert.ok(e.ok);s=e.state;
 Object.assign(s.pets.verdell,{cleanliness:45,satiety:85,bladder:85,energy:85,happiness:40,bond:30});delete s.pets.verdell.routine;
 const before=structuredClone(s);assert.equal(applyGuestDogBath(s,'alina','alinaMom',true).ok,false);
 const r=applyGuestDogBath(s,'alina','alinaMom');assert.ok(r.ok,r.ok?'':r.reason);s=r.state;v=guestVisits(s).items[0];const b=v.dogBath!,p=s.pets.verdell;
 assert.ok(Math.hypot(b.route.path.at(-1)!.x-DOG_BATH_OWNER.x,b.route.path.at(-1)!.z-DOG_BATH_OWNER.z)<.25);assert.deepEqual(p.routine!.goal,DOG_BATH_APPROACH);assert.equal(p.routine!.kind,'bath');assert.equal(p.cleanliness,45);assert.deepEqual(s.characters,before.characters);assert.equal(s.money,before.money);
 const obs=placeObstacles('home',s.furnishing,undefined,installed),g=petNavigationGeometry(obs,HOME_FLOOR);let from=b.route.from;for(const to of b.route.path){assert.ok(segmentIsClear(from,to,obs,HOME_FLOOR));from=to;}from=p.routine!.route.from;for(const to of p.routine!.route.path){assert.ok(segmentIsClear(from,to,g.obstacles,g.floor));from=to;}
 assert.equal(applyGuestDogCall(s,'alina','alinaMom').ok,false);
 const dir=mkdtempSync(join(tmpdir(),'mum-bath-125-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(guestVisits(files.load()).items[0].dogBath,b);assert.equal(files.load().pets.verdell.routine?.guestCaller,'alinaMom');}finally{rmSync(dir,{recursive:true,force:true});}
 const cancelled=structuredClone(s);advanceGuestDogBath(cancelled,b.washAt,new Set(),true);assert.equal(guestVisits(cancelled).items[0].dogBath!.status,'cancelled');assert.equal(cancelled.pets.verdell.cleanliness,45);
 s.clock=clockAt(b.washAt);runPetRoutines(s,0,b.washAt,new Set(),()=>.5);assert.deepEqual(p.position,DOG_BATH_APPROACH);advanceGuestDogBath(s,b.washAt,new Set());assert.equal(p.cleanliness,45);assert.equal(guestVisualPose(v,b.washAt)!.seated,0);
 const due=b.washAt+GUEST_DOG_BATH_MINUTES;advanceGuestDogBath(s,due-1,new Set());assert.equal(p.cleanliness,45);s.clock=clockAt(due);advanceGuestDogBath(s,due,new Set());assert.equal(b.status,'done');assert.equal(p.cleanliness,100);assert.equal(p.energy,81);assert.equal(p.bond,37);
 const after=structuredClone(s);advanceGuestDogBath(s,due,new Set());assert.deepEqual(s,after);assert.ok(validGuestVisits(s.guestVisits));s.clock=clockAt(b.endAt);advanceGuestVisits(s,['alina']);assert.equal(guestVisualPose(v,b.endAt)!.seated,1);assert.notEqual(s.pets.verdell.routine?.guestCaller,'alinaMom');
 }
});

test('two guests can take distinct dining chairs, receive real food and return through the house without broken routes',()=>{
 let s=invite(atHome(),'kuzya');s=invite(s,'yura');
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad','alina']);
 const command={type:'guest_move',station:'table'};
 const sold=structuredClone(s);sold.furnishing.soldFixtures=['table'];assert.equal(applyGuestVisit(sold,'vlad',{...command,contact:'kuzya'},true).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...command,contact:'kuzya'}).ok,false);
 for(const contact of ['kuzya','yura']){
  const r=applyGuestVisit(s,'vlad',{...command,contact},true);assert.ok(r.ok,r.ok?'':r.reason);s=r.state;
  const v=guestVisits(s).items.find(v=>v.contact===contact)!;
  assert.deepEqual(v.route.path.at(-1),guestMeetingPoint(v.slot,'table'));assert.ok(validGuestVisits(s.guestVisits));
  const obstacles=placeObstacles('home',s.furnishing,undefined,!!s.garden?.installed);
  for(const [i,p] of v.route.path.entries())assert.ok(segmentIsClear(v.route.path[i-1]??v.route.from,p,obstacles,HOME_FLOOR));
 }
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad','alina']);
 assert.equal(guestVisits(s).items.length,2);
 for(const v of guestVisits(s).items){const pose=guestVisualPose(v,gameMinutes(s.clock))!;assert.equal(pose.seated,1);assert.equal(pose.z,guestSeat(v.slot,'table').position.z);}
 s.meals.toast=2;addReadyFood(s,'meal','toast',2,'table');const dirty=s.dirtyDishes.table;
 for(const contact of ['kuzya','yura']){const r=applyGuestVisit(s,'vlad',{type:'guest_meal',contact,kind:'meal',item:'toast'},true);assert.ok(r.ok,r.ok?'':r.reason);s=r.state;}
 assert.equal(s.meals.toast,0);assert.equal(s.dirtyDishes.table,dirty+2);assert.ok(validGuestVisits(s.guestVisits));
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.meal!.until))+1);advanceGuestVisits(s,['vlad','alina']);
 const moved=applyGuestVisit(s,'vlad',{type:'guest_move',contact:'kuzya',station:'pergola'},true);assert.ok(moved.ok,moved.ok?'':moved.reason);assert.ok(validGuestVisits(moved.state.guestVisits));
 const left=applyGuestVisit(s,'vlad',{type:'guest_depart',contact:'yura'});assert.ok(left.ok);assert.equal(guestVisits(left.state).items.find(v=>v.contact==='yura')?.phase,'leaving');assert.ok(validGuestVisits(left.state.guestVisits));
});

test('group hospitality is atomic, uses individual guest limits and rejects duplicate or remote service',()=>{
 let s=invite(atHome(),'kuzya');s=invite(s,'yura');
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad']);
 const moved=applyGuestVisit(s,'vlad',{type:'guest_group_move144',contact:'kuzya',station:'table'},true);assert.ok(moved.ok);s=moved.state;
 assert.ok(guestVisits(s).items.every(v=>v.station==='table'&&v.phase==='walking'));assert.ok(validGuestVisits(s.guestVisits));
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.arriveAt))+2);advanceGuestVisits(s,['vlad']);
 s.meals.toast=1;s.takeout.pizzaCheese=1;addReadyFood(s,'meal','toast',1,'table');addReadyFood(s,'takeout','pizzaCheese',1,'table');
 const cmd={type:'guest_group_serve144',contact:'kuzya',course:'food',servings:[{contact:'kuzya',kind:'meal',item:'toast'},{contact:'yura',kind:'takeout',item:'pizzaCheese'}]};
 const before=structuredClone(s);
 assert.equal(applyGuestVisit(s,'vlad',cmd).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...cmd,servings:[cmd.servings[0],{...cmd.servings[0],contact:'yura'}]},true).ok,false);
 assert.equal(applyGuestVisit(s,'vlad',{...cmd,servings:[cmd.servings[0],cmd.servings[0]]},true).ok,false);
 assert.deepEqual(s,before);
 const result=applyGuestVisit(s,'vlad',cmd,true);assert.ok(result.ok);s=result.state;
 assert.equal(s.meals.toast,0);assert.equal(s.takeout.pizzaCheese,0);assert.equal(s.dirtyDishes.table,before.dirtyDishes.table+2);assert.equal(s.money,before.money);
 assert.ok(guestVisits(s).items.every(v=>guestEating(v,gameMinutes(s.clock))));
 assert.equal(applyGuestVisit(s,'vlad',{type:'guest_group_move144',contact:'kuzya',station:'pergola'},true).ok,false);
 s.clock=clockAt(Math.max(...guestVisits(s).items.map(v=>v.meal!.until))+1);advanceGuestVisits(s,['vlad']);
 s.meals.blackTeaCup=1;s.meals.mintLemonade=1;addReadyFood(s,'meal','blackTeaCup',1,'table');addReadyFood(s,'meal','mintLemonade',1,'table');
 const drinks=applyGuestVisit(s,'vlad',{...cmd,course:'drink',servings:[{contact:'kuzya',kind:'meal',item:'blackTeaCup'},{contact:'yura',kind:'meal',item:'mintLemonade'}]},true);assert.ok(drinks.ok);
 assert.equal(drinks.state.meals.blackTeaCup,0);assert.equal(drinks.state.meals.mintLemonade,0);assert.ok(validGuestVisits(drinks.state.guestVisits));
 assert.ok(guestVisits(drinks.state).items.every(v=>guestDrinking(v,gameMinutes(s.clock))));
});
