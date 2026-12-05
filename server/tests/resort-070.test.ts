import {RESORT_FEEDER_CAPACITY,RESORT_PET_ANCHORS,resortPetPortions} from '../../src/shared/resort';
import {runPetRoutines} from '../pets';
import {RESORT_TREE_GROUPS,RESORT_PATH_LIGHTS,RESORT_WATER,RESORT_PEDAL,resortPedalTarget,resortSwimFrame,resortSwimDenial,resortCraftFrame,resortCraftTimeline,isResortWaterAction} from '../../src/shared/resort';
import assert from 'node:assert/strict';
import test from 'node:test';
import {initialState} from '../../src/shared/protocol';
import {RESORT_PASSES,RESORT_MEDIA,resortMedia,RESORT_GRILL,RESORT_DRINKS,resortService,resortAccess,resortMealKey,validResort} from '../../src/shared/resort';
import {resortTogetherTrip,localActivity,validWorld,applyWorld} from '../locations';
import {STATIONS,approachFor,doorwayArrival,floorFor,placeObstacles,stationById} from '../../src/shared/locations';
import {findRoute} from '../../src/game/navigation';
import {cooperationDenial,pairScenes,completeTogether,socialResource} from '../society';
import {SOCIAL_BY_ID} from '../../src/shared/socialLife';
import {wishesFor} from '../../src/shared/wishes';
import {planTask} from '../tasks';
function trip(){const s=initialState();s.money=100000;s.autonomy={vlad:'off',alina:'off'};const r=resortTogetherTrip(s,'vlad','night');assert.ok(r.ok);return r.state;}
test('resort rental charges once, admits both guests and persists a valid world',()=>{const s=trip();assert.equal(s.money,100000-RESORT_PASSES.night.price);assert.ok(validWorld(s.world));assert.ok(validResort(s.world.resort));assert.ok(resortAccess(s,'vlad')&&resortAccess(s,'alina'));assert.equal(resortTogetherTrip(s,'vlad','night').ok,false);const poor=initialState();assert.equal(resortTogetherTrip(poor,'vlad','night').ok,false);});
test('all resort stations reachable from arrival for both guests',()=>{for(const r of ['vlad','alina'] as const){const start=doorwayArrival('resort','district',r),ob=placeObstacles('resort');for(const s of STATIONS.resort){assert.ok(findRoute(start,approachFor(s,r),ob,floorFor('resort')),r+' '+s.id);}}});
test('scheduled meals are included once per resident, daily, and not available after checkout',()=>{let s=trip();assert.equal(resortMealKey(s,'vlad','breakfast'),undefined);s.clock.minute=486;const seat=stationById('resort','resort-terrace')!;for(const r of ['vlad','alina'] as const){Object.assign(s.characters[r],approachFor(seat,r));assert.ok(resortMealKey(s,r,'breakfast'));const result=localActivity(s,r,'resortBreakfast',seat.id);assert.ok(result.ok);s=result.state;assert.equal(s.characters[r].hunger,100);assert.equal(localActivity(s,r,'resortBreakfast',seat.id).ok,false);}assert.equal(s.money,81100);assert.equal(localActivity(s,'vlad','resortLunch',seat.id).ok,false);s.clock.minute=800;assert.ok(localActivity(s,'vlad','resortLunch',seat.id).ok);s.clock.day=2;s.clock.minute=480;assert.equal(resortAccess(s,'vlad'),false);assert.equal(localActivity(s,'vlad','resortBreakfast',seat.id).ok,false);});
test('local activities validate correct station and both guests can independently return',()=>{let s=trip();assert.equal(planTask({type:'local_activity',action:'resortPool',station:'resort-terrace'}),null);assert.ok(planTask({type:'local_activity',action:'resortPool',station:'resort-pool'}));assert.equal(localActivity(s,'vlad','resortPool','resort-pool').ok,false);const exit=stationById('resort','resort-exit')!;for(const r of ['vlad','alina'] as const){Object.assign(s.characters[r],approachFor(exit,r));const out=applyWorld(s,r,{type:'travel',place:'district',via:exit.id});assert.ok(out.ok);s=out.state;assert.ok(validWorld(s.world));}assert.equal(s.world.resort,undefined);assert.equal(s.world.carDriver,undefined);});

test('waiter delivery precedes meal availability, is shared and ends at the slot boundary',()=>{let s=trip();assert.equal(resortService(s)?.served,false);s.clock.minute=483;assert.equal(resortService(s)?.progress,.5);assert.equal(resortMealKey(s,'alina','breakfast'),undefined);s.clock.minute=486;assert.equal(resortService(s)?.served,true);assert.deepEqual(resortService(s)?.remaining,['vlad','alina']);s.clock.minute=660;assert.equal(resortService(s),undefined);});
test('grill requires purchase and consumes exactly one kit, two independent servings',()=>{let s=trip();const bar=stationById('resort','resort-bar')!,grill=stationById('resort','resort-grill')!,table=stationById('resort','resort-terrace')!;assert.equal(applyWorld(s,'vlad',{type:'resort_buy_meat',item:'pork'}).ok,false);Object.assign(s.characters.vlad,approachFor(bar,'vlad'));const buy=applyWorld(s,'vlad',{type:'resort_buy_meat',item:'pork'});assert.ok(buy.ok);s=buy.state;assert.equal(s.money,81100-RESORT_GRILL.pork.price);assert.equal(s.world.resort?.raw?.pork,1);Object.assign(s.characters.vlad,approachFor(grill,'vlad'));assert.equal(localActivity(s,'vlad','resortCook-beef',grill.id).ok,false);const cooked=localActivity(s,'vlad','resortCook-pork',grill.id);assert.ok(cooked.ok);s=cooked.state;assert.equal(s.world.resort?.raw?.pork,0);assert.equal(s.world.resort?.cooked?.pork,2);assert.equal(localActivity(s,'vlad','resortCook-pork',grill.id).ok,false);for(const r of ['vlad','alina'] as const){Object.assign(s.characters[r],approachFor(table,r));const eat=localActivity(s,r,'resortEat-pork',table.id);assert.ok(eat.ok);s=eat.state;}assert.equal(s.world.resort?.cooked?.pork,0);assert.equal(localActivity(s,'vlad','resortEat-pork',table.id).ok,false);assert.ok(validWorld(s.world));assert.equal(planTask({type:'local_activity',action:'resortCook-pork',station:grill.id})?.resource,'resort-grill');});
test('bar charges only successful drinks, caps alcohol per guest and allows water',()=>{let s=trip();const bar=stationById('resort','resort-bar')!;Object.assign(s.characters.vlad,approachFor(bar,'vlad'));for(let i=0;i<3;i++){const drink=localActivity(s,'vlad','resortDrink-redWine',bar.id);assert.ok(drink.ok);s=drink.state;}assert.equal(s.money,81100-3*RESORT_DRINKS.redWine.price);assert.equal(localActivity(s,'vlad','resortDrink-beer',bar.id).ok,false);const water=localActivity(s,'vlad','resortDrink-water',bar.id);assert.ok(water.ok);assert.equal(water.state.money,s.money);Object.assign(s.characters.alina,approachFor(bar,'alina'));assert.ok(localActivity(s,'alina','resortDrink-beer',bar.id).ok);s.money=0;assert.equal(localActivity(s,'vlad','resortDrink-coffee',bar.id).ok,false);assert.ok(validWorld(s.world));});

test('resort media is included independently of home subscription, furniture or owned console library',()=>{let s=trip();const seat=stationById('resort','resort-media')!;Object.assign(s.characters.vlad,approachFor(seat,'vlad'));const ids=Object.keys(RESORT_MEDIA);assert.equal(ids.filter(i=>i.startsWith('resortGame-')).length,6);assert.ok(ids.filter(i=>i.startsWith('resortFilm-')).length>=14);assert.ok(resortMedia('resortGame-marioKart')?.solo);assert.equal(resortMedia('resortGame-ufc6'),undefined);assert.equal(planTask({type:'local_activity',action:'resortGame-marioWonder',station:seat.id}),null);const plan=planTask({type:'local_activity',action:'resortGame-marioKart',station:seat.id});assert.equal(plan?.resource,'resort-tv');const play=localActivity(s,'vlad','resortGame-marioKart',seat.id);assert.ok(play.ok);assert.equal(play.state.money,s.money);assert.equal(play.state.consoleLibrary,s.consoleLibrary);s.clock.day=2;assert.equal(localActivity(s,'vlad','resortGame-marioKart',seat.id).ok,false);});
test('paired resort media uses one television, consent, two separate reachable seats and free rewards',()=>{const s=trip();const cmd={type:'together' as const,action:'resortGame-marioWonder'};assert.equal(cooperationDenial(s,'vlad',cmd),undefined);assert.ok(cooperationDenial(s,'vlad',cmd,true));const a=SOCIAL_BY_ID.get(cmd.action)!;assert.equal(socialResource(a),'resort-tv');const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);assert.notEqual(homes.vlad.furniturePose?.x,homes.alina.furniturePose?.x);assert.deepEqual(homes.vlad.consoleMatch,homes.alina.consoleMatch);const r=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes);assert.ok(r.ok);assert.equal(r.state.money,s.money);assert.ok(r.state.relationship.memories.some(m=>m.action===cmd.action));assert.ok(cooperationDenial(s,'vlad',{type:'together',action:'resortGame-animalCrossing'}));});

test('private cottage bathroom restores hygiene and bladder at the correct exclusive fixtures',()=>{let s=trip();s.characters.vlad.hygiene=10;s.characters.vlad.bladder=5;for(const [action,station,need] of [['resortShower','resort-shower','hygiene'],['resortToilet','resort-toilet','bladder']] as const){const st=stationById('resort',station)!;assert.equal(localActivity(s,'vlad',action,'resort-terrace').ok,false);Object.assign(s.characters.vlad,approachFor(st,'vlad'));const r=localActivity(s,'vlad',action,station);assert.ok(r.ok);s=r.state;assert.equal(s.characters.vlad[need],100);assert.ok(planTask({type:'local_activity',action,station})?.resource);}assert.equal(s.money,81100);});

test('resort needs point to local cottage fixtures instead of unavailable home actions',()=>{const s=trip();s.characters.vlad.bladder=10;s.characters.vlad.hygiene=15;const wishes=wishesFor(s,'vlad');assert.ok(wishes.some(w=>w.command?.type==='local_activity'&&w.command.action==='resortToilet'));assert.ok(wishes.some(w=>w.command?.type==='local_activity'&&w.command.action==='resortShower'));assert.ok(wishes.every(w=>w.command?.type==='local_activity'));});

test('resort trees stay outside cottage and bathroom clearance, water kit is temporary only for wet tasks',()=>{for(const [x,z] of RESORT_TREE_GROUPS.flat())assert.ok(x<=-17.5||x>=6.8||z>=-0.3||z<=-15.5, 'tree inside cottage: '+x+','+z);for(const action of ['resortPool','resortLake','resortJacuzzi','resortShower'])assert.ok(isResortWaterAction(action));for(const action of ['resortToilet','resortTeeth','resortRest','resortSleep'])assert.equal(isResortWaterAction(action),false);});

test('path lanterns never stand inside any swimming surface',()=>{for(const [x,z] of RESORT_PATH_LIGHTS){assert.ok(Math.abs(x+8)>1.95||Math.abs(z-6)>1.95);assert.ok(Math.abs(x-1)>5.1||Math.abs(z-6)>3.1);assert.ok(Math.hypot((x-12)/7.65,(z-1)/6.6)>1);}});

test('pool and maximum irregular lake shore are separated, swimmers remain inside water for both roles',()=>{
 const {pool,lake}=RESORT_WATER;
 assert.ok(lake.x-lake.shoreX*1.14>pool.x+4.75+.7);
 for(const role of ['vlad','alina'] as const)for(const isLake of [true,false])for(let t=0;t<=60;t+=.25){
  const w=isLake?lake:pool,f=resortSwimFrame(t,role,isLake);
  assert.ok(Math.hypot((f.x-w.x)/(w.width/2),(f.z-w.z)/(w.depth/2))<.9);
  assert.ok(Number.isFinite(f.yaw)&&f.y<w.surface);
 }
});
test('lake swimming is available on a warm day, rejects exhausted guests and wrong stations',()=>{
 const s=trip(),st=stationById('resort','resort-lake')!;
 for(let day=1;day<=120;day++){s.clock.day=day;if(!resortSwimDenial(s,'vlad',true))break;}
 s.world.resort!.from=(s.clock.day-1)*1440+s.clock.minute;
 s.world.resort!.until=s.world.resort!.from+RESORT_PASSES.night.minutes;
 assert.equal(resortSwimDenial(s,'vlad',true),undefined);
 Object.assign(s.characters.vlad,approachFor(st,'vlad'));
 assert.ok(localActivity(s,'vlad','resortLake',st.id).ok);
 assert.equal(localActivity(s,'vlad','resortLake','resort-pool').ok,false);
 s.characters.vlad.energy=1;assert.ok(resortSwimDenial(s,'vlad',true));
 assert.equal(localActivity(s,'vlad','resortLake',st.id).ok,false);
});
test('indoor hydromassage bath has its own exclusive station and restores hygiene',()=>{
 const s=trip(),st=stationById('resort','resort-indoor-bath')!;
 for(const role of ['vlad','alina'] as const){
  const ob=placeObstacles('resort'),floor=floorFor('resort');
  for(const from of ['resort-shower','resort-toilet','resort-lake','resort-pool','resort-terrace']){
   assert.ok(findRoute(approachFor(stationById('resort',from)!,role),approachFor(st,role),ob,floor),role+' '+from);
  }
  Object.assign(s.characters[role],approachFor(st,role));s.characters[role].hygiene=5;
  const r=localActivity(s,role,'resortBath',st.id);assert.ok(r.ok);assert.equal(r.state.characters[role].hygiene,100);
  assert.equal(planTask({type:'local_activity',action:'resortBath',station:st.id})?.resource,st.id);
 }
 assert.equal(localActivity(s,'vlad','resortBath','resort-shower').ok,false);
});

test('new wellness and dining actions use actual stations, preserve the rental and reject invalid fixtures',()=>{
 for(const [action,station,seconds] of [['resortTub','resort-tub',120],['resortSauna','resort-sauna',150],['resortDining','resort-dining',60],['resortSwing','resort-swing',60]] as const){
  const s=trip(),st=stationById('resort',station)!;
  for(const role of ['vlad','alina'] as const){
   Object.assign(s.characters[role],approachFor(st,role));s.characters[role].comfort=10;
   assert.equal(planTask({type:'local_activity',action,station})?.durationMs,seconds*1000);
   const r=localActivity(s,role,action,station);assert.ok(r.ok);assert.ok(r.state.characters[role].comfort>10);assert.equal(r.state.money,s.money);
   assert.equal(localActivity(s,role,action,'resort-pool').ok,false);
   assert.ok(findRoute(approachFor(st,role),approachFor(stationById('resort','resort-exit')!,role),placeObstacles('resort'),floorFor('resort')));
  }
 }
});
test('paired wellness and dining require two guests and produce distinct routed seating anchors',()=>{
 const s=trip();
 for(const action of ['resortTubTogether','resortSaunaTogether','resortJacuzziTogether','resortDiningTogether','resortSwingTogether','resortLoungerTogether']){
  const cmd={type:'together' as const,action};assert.equal(cooperationDenial(s,'vlad',cmd),undefined,action);assert.ok(cooperationDenial(s,'vlad',cmd,true));
  const homes=pairScenes(s,'vlad',cmd);assert.ok(homes,action);assert.notEqual(homes.vlad.furniturePose?.x,homes.alina.furniturePose?.x);
  assert.equal(homes.vlad.pair?.motion,'sitTalk');assert.ok(homes.vlad.furnitureSeat&&homes.alina.furnitureSeat);
  const result=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes);assert.ok(result.ok,action);assert.equal(result.state.money,s.money);
 }
 s.world.places.alina='home';assert.ok(cooperationDenial(s,'vlad',{type:'together',action:'resortTubTogether'}));
});
test('dining room consumes a prepared grill serving, not an additional purchase',()=>{
 const s=trip(),st=stationById('resort','resort-dining')!;s.world.resort!.cooked={pork:2};
 Object.assign(s.characters.vlad,approachFor(st,'vlad'));s.characters.vlad.hunger=5;
 const r=localActivity(s,'vlad','resortIndoorEat-pork',st.id);assert.ok(r.ok);
 assert.equal(r.state.world.resort?.cooked?.pork,1);assert.equal(r.state.money,s.money);assert.ok(r.state.characters.vlad.hunger>80);
});

test('SUP and catamaran use independent water lanes, distinct tandem seats and one shared resource',()=>{
 const lake=RESORT_WATER.lake;
 for(const kind of ['resortSup','resortCatamaran'] as const)for(let t=0;t<120;t+=.25){
  const v=resortCraftFrame(t,kind,'vlad',true),a=resortCraftFrame(t,kind,'alina',true);
  assert.ok(Math.hypot(v.actorX-a.actorX,v.actorZ-a.actorZ)>.8);
  if(kind==='resortCatamaran'){assert.equal(v.x,a.x);assert.equal(v.z,a.z);}
  for(const f of [v,a]){
   for(const x of [-.65,.65])for(const z of [-1.2,1.2]){
    const px=f.x+x*Math.cos(f.yaw)+z*Math.sin(f.yaw),pz=f.z-x*Math.sin(f.yaw)+z*Math.cos(f.yaw);
    assert.ok(Math.hypot((px-lake.x)/(lake.width/2),(pz-lake.z)/(lake.depth/2))<.97);
   }
   for(const r of ['vlad','alina'] as const){const swim=resortSwimFrame(t,r,true);assert.ok(Math.hypot(f.x-swim.x,f.z-swim.z)>2.1);}
  }
 }
 const s=trip(),st=stationById('resort','resort-lake')!;
 for(let day=1;day<=120;day++){s.clock.day=day;if(!resortSwimDenial(s,'vlad',true))break;}
 s.world.resort!.from=(s.clock.day-1)*1440+s.clock.minute;s.world.resort!.until=s.world.resort!.from+RESORT_PASSES.night.minutes;
 for(const role of ['vlad','alina'] as const)Object.assign(s.characters[role],approachFor(st,role));
 for(const action of ['resortSup','resortCatamaran'] as const){
  assert.equal(planTask({type:'local_activity',action,station:st.id})?.resource,'resort-craft');
  const result=localActivity(s,'vlad',action,st.id);assert.ok(result.ok);assert.equal(result.state.money,s.money);
  assert.equal(localActivity(s,'vlad',action,'resort-pool').ok,false);
  const cmd={type:'together' as const,action:action+'Together'};assert.equal(cooperationDenial(s,'vlad',cmd),undefined);
  const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);assert.notDeepEqual(homes.vlad.furniturePose,homes.alina.furniturePose);
  const pair=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes);assert.ok(pair.ok);assert.equal(pair.state.money,s.money);
 }
});

test('watercraft board and return to the exact dry navigation anchor, with whole circuits between',()=>{
 for(const kind of ['resortSup','resortCatamaran'] as const)for(const role of ['vlad','alina'] as const){
  const seconds=kind==='resortSup'?95:120,st=stationById('resort','resort-lake')!,p=approachFor(st,role);
  const a=resortCraftTimeline(0,kind,role,true),b=resortCraftTimeline(seconds,kind,role,true);
  for(const f of [a,b]){assert.equal(f.actorX,p.x);assert.equal(f.actorZ,p.z);assert.equal(f.actorY,0);assert.ok(f.walking);}
  assert.ok(!resortCraftTimeline(10,kind,role,true).walking);
  for(let t=0;t<=seconds;t+=.25){const f=resortCraftTimeline(t,kind,role,true);assert.ok(Number.isFinite(f.actorY)&&Number.isFinite(f.yaw));const lake=RESORT_WATER.lake;for(const dx of (kind==='resortSup'?[-.37,.37]:[-.95,.95]))for(const dz of [-1.19,1.19]){const x=f.x+dx*Math.cos(f.yaw)+dz*Math.sin(f.yaw),z=f.z-dx*Math.sin(f.yaw)+dz*Math.cos(f.yaw);assert.ok(Math.hypot((x-lake.x)/(lake.width/2),(z-lake.z)/(lake.depth/2))<1); }for(const r of ['vlad','alina'] as const){const swimmer=resortSwimFrame(t,r,true);assert.ok(Math.hypot(f.x-swimmer.x,f.z-swimmer.z)>2.1);}}
 }
});

test('resort feeders arrive full, consume independent portions, and never touch household supplies',()=>{
 const s=initialState();s.money=100000;
 const r=resortTogetherTrip(s,'vlad','night',true);assert.ok(r.ok);
 let next=r.state;const money=next.money,homeFood=structuredClone(next.petFood),homeBowls=structuredClone(next.petBowls),visit=next.world.resort!;
 assert.deepEqual(visit.petSupplies,{verdell:12,simba:12});
 const st=stationById('resort','resort-pets')!;
 Object.assign(next.characters.vlad,approachFor(st,'vlad'));
 next.pets.verdell.satiety=10;next.pets.simba.satiety=100;
 const fed=localActivity(next,'vlad','resortPetFeed',st.id);assert.ok(fed.ok);next=fed.state;
 assert.equal(resortPetPortions(next.world.resort,'verdell'),11);assert.equal(resortPetPortions(next.world.resort,'simba'),12);
 next.pets.simba.satiety=20;next.pets.simba.bladder=100;next.pets.simba.energy=100;
 next.world.resort!.petSupplies!.simba=0;
 runPetRoutines(next,1,481,new Set());assert.equal(next.world.resort!.petCare!.simba!.kind,'eat');
 runPetRoutines(next,6,487,new Set());assert.equal(resortPetPortions(next.world.resort,'simba'),11);assert.ok(next.pets.simba.satiety>60);
 const refill=localActivity(next,'vlad','resortPetRefill',st.id);assert.ok(refill.ok);next=refill.state;
 assert.deepEqual(next.world.resort!.petSupplies,{verdell:RESORT_FEEDER_CAPACITY,simba:RESORT_FEEDER_CAPACITY});
 assert.equal(next.money,money);assert.deepEqual(next.petFood,homeFood);assert.deepEqual(next.petBowls,homeBowls);
 assert.ok(validWorld(next.world));next.world.resort!.petSupplies!.simba=13;assert.equal(validResort(next.world.resort),false);
 const noPets=trip();Object.assign(noPets.characters.vlad,approachFor(st,'vlad'));assert.equal(localActivity(noPets,'vlad','resortPetRefill',st.id).ok,false);
});
test('pet sanitary stations are separate from feeding stations and reachable along dry land',()=>{
 const s=initialState();s.money=100000;const r=resortTogetherTrip(s,'vlad','night',true);assert.ok(r.ok);
 const st=stationById('resort','resort-pets')!,obstacles=placeObstacles('resort').filter(b=>!(b.minX< -13&&b.maxX> -13&&b.minZ< -5&&b.maxZ> -5));
 for(const role of ['verdell','simba'] as const){const a=RESORT_PET_ANCHORS[role];assert.ok(Math.hypot(a.feed.x-a.toilet.x,a.feed.z-a.toilet.z)>1.5);assert.ok(findRoute(a.feed,a.toilet,obstacles,floorFor('resort')));assert.ok(findRoute(a.toilet,a.bed,obstacles,floorFor('resort')));}
 Object.assign(r.state.characters.vlad,approachFor(st,'vlad'));r.state.pets.verdell.bladder=10;r.state.pets.simba.bladder=10;
 const toilet=localActivity(r.state,'vlad','resortPetToilet',st.id);assert.ok(toilet.ok);assert.equal(toilet.state.pets.verdell.bladder,100);assert.equal(toilet.state.pets.simba.bladder,100);
});
test('hot tub and jacuzzi drink orders use the same price and daily allowance as the bar',()=>{
 let s=trip();const tub=stationById('resort','resort-tub')!,jacuzzi=stationById('resort','resort-jacuzzi')!,bar=stationById('resort','resort-bar')!;
 for(const [action,st] of [['resortTubDrink-redWine',tub],['resortJacuzziDrink-beer',jacuzzi],['resortDrink-sparkling',bar]] as const){
  Object.assign(s.characters.vlad,approachFor(st,'vlad'));const r=localActivity(s,'vlad',action,st.id);assert.ok(r.ok);s=r.state;
  if(st!==bar)assert.ok(isResortWaterAction(action));
 }
 assert.equal(s.money,81100-690-450-790);Object.assign(s.characters.vlad,approachFor(tub,'vlad'));
 assert.equal(localActivity(s,'vlad','resortTubDrink-whisky',tub.id).ok,false);const water=localActivity(s,'vlad','resortTubDrink-water',tub.id);assert.ok(water.ok);assert.equal(water.state.money,s.money);
 assert.equal(planTask({type:'local_activity',action:'resortTubDrink-water',station:bar.id}),null);
 assert.ok(validWorld(s.world));
});

test('resort tub model fits its deck and includes a real water cavity',async()=>{
 const THREE=await import('three');const {resortStation}=await import('../../src/game/ResortArt');
 const station=stationById('resort','resort-tub')!;
 const g=resortStation(station,{textures:[],materials:[]});g.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(g),size=bounds.getSize(new THREE.Vector3());
 assert.ok(size.x<4.6&&size.z<4.6,'tub geometry must remain on its deck');
 const water=g.getObjectByName('resort-tub-water');assert.ok(water);
 assert.ok(Math.abs(water.position.y-.87)<.001);
});
test('catamaran pedal targets share crank geometry, stay above deck and alternate continuously',()=>{
 const p=RESORT_PEDAL;
 for(let t=0;t<10;t+=.025){
  const l=resortPedalTarget(t,0),r=resortPedalTarget(t,1);
  assert.ok(Math.abs((l.y+r.y)/2-(p.centerY+p.ankleLift))<1e-8);
  assert.ok(Math.abs((l.z+r.z)/2-(p.centerZ-p.ankleBack))<1e-8);
  for(const f of [l,r]){
   assert.ok(f.y-p.ankleLift-.02>.23,'pedal must clear central deck');
   assert.ok(Math.abs(Math.hypot(f.y-p.centerY-p.ankleLift,f.z-p.centerZ+p.ankleBack)-p.radius)<1e-8);
  }
  const boat=resortCraftFrame(t,'resortCatamaran','vlad',true);
  assert.ok(Math.abs(boat.deckY-boat.y-p.seatTop)<1e-8);
 }
});

test('resort pets remain with the last guest and final checkout clears the rental and car without charging again',()=>{
 const s=initialState();s.money=100000;
 const booked=resortTogetherTrip(s,'vlad','night',true);assert.ok(booked.ok);
 let next=booked.state;const money=next.money,exit=stationById('resort','resort-exit')!;
 for(const role of ['vlad','alina'] as const){
  const approach=applyWorld(next,role,{type:'approach',place:'resort',station:exit.id},true);assert.ok(approach.ok);next=approach.state;
  const returned=applyWorld(next,role,{type:'travel',place:'district',via:exit.id},true);assert.ok(returned.ok);next=returned.state;
  assert.equal(next.world.places[role],'home');assert.equal(next.money,money);assert.ok(validWorld(next.world));
  if(role==='vlad'){assert.deepEqual(next.world.resort?.guests,['alina']);assert.deepEqual(next.world.resort?.pets,['verdell','simba']);assert.equal(next.world.carDriver,'alina');}
 }
 assert.equal(next.world.resort,undefined);assert.equal(next.world.carDriver,undefined);
 assert.deepEqual(next.world.places.vlad,'home');assert.deepEqual(next.world.places.alina,'home');
});

test('every visible resort lounger is raycast-selectable through its actual station meshes',async()=>{
 const THREE=await import('three');const {resortStation}=await import('../../src/game/ResortArt');
 const station=stationById('resort','resort-loungers')!;
 const group=resortStation(station,{textures:[],materials:[]});group.updateMatrixWorld(true);
 const meshes:import('three').Object3D[]=[];
 // Match World.trackStation, rather than sending an approach command directly.
 group.traverse(part=>{if(part instanceof THREE.Mesh){part.userData.station=station.id;meshes.push(part);}});
 assert.ok(meshes.length,'lounger station must contain pickable meshes');
 for(const x of [-1.6,1,3.6])for(const z of [11.05,11.65,12.22]){
  const ray=new THREE.Raycaster(new THREE.Vector3(x,5,z),new THREE.Vector3(0,-1,0));
  const hit=ray.intersectObjects(meshes,false)[0];
  assert.equal(hit?.object.userData.station,station.id,'unpickable lounger at '+x+','+z);
 }
 assert.ok(planTask({type:'local_activity',station:station.id,action:'resortLounger'}));
});

test('resort SPA has three paid individual services and atomic paired service',()=>{
 let s=trip();const st=stationById('resort','resort-massage')!;
 for(const role of ['vlad','alina'] as const)Object.assign(s.characters[role],approachFor(st,role),{comfort:10,energy:40,mood:20});
 for(const [action,price,seconds] of [['resortMassage',2400,150],['resortStones',3200,180],['resortAroma',2900,210]] as const){
  assert.equal(planTask({type:'local_activity',station:st.id,action})?.durationMs,seconds*1000);
  const r=localActivity(s,'vlad',action,st.id);assert.ok(r.ok);assert.equal(r.state.money,s.money-price);
  assert.equal(localActivity({...s,money:price-1},'vlad',action,st.id).ok,false);
 }
 const cmd={type:'together' as const,action:'resortStonesTogether'},homes=pairScenes(s,'vlad',cmd);assert.ok(homes);
 assert.notEqual(homes.vlad.furniturePose?.x,homes.alina.furniturePose?.x);
 const result=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes);assert.ok(result.ok);assert.equal(result.state.money,s.money-6400);
 assert.ok(cooperationDenial({...s,money:6399},'vlad',cmd));assert.ok(validWorld(result.state.world));
});
test('cabana pair uses distinct resting positions and stays included in rental',()=>{
 const s=trip(),cmd={type:'together' as const,action:'resortCabanaTogether'},homes=pairScenes(s,'vlad',cmd);assert.ok(homes);
 assert.notEqual(homes.vlad.furniturePose?.x,homes.alina.furniturePose?.x);assert.equal(homes.vlad.furniturePose?.z,homes.alina.furniturePose?.z);
 assert.ok(planTask({type:'local_activity',station:'resort-cabana',action:'resortCabana'}));
});

test('all seven premium dishes buy and cook exactly two servings without duplicate charges',()=>{
 let s=trip();const bar=stationById('resort','resort-bar')!,grill=stationById('resort','resort-grill')!,table=stationById('resort','resort-terrace')!;
 for(const item of ['ribeye','salmon','prawns','mussels','seafood','camembert','fondue'] as const){
  const before=s.money;Object.assign(s.characters.vlad,approachFor(bar,'vlad'));const buy=applyWorld(s,'vlad',{type:'resort_buy_meat',item});assert.ok(buy.ok,item);s=buy.state;assert.equal(s.money,before-RESORT_GRILL[item].price);assert.equal(s.world.resort?.raw?.[item],1);
  Object.assign(s.characters.vlad,approachFor(grill,'vlad'));const cook=localActivity(s,'vlad',`resortCook-${item}`,grill.id);assert.ok(cook.ok,item);s=cook.state;assert.equal(s.world.resort?.raw?.[item],0);assert.equal(s.world.resort?.cooked?.[item],2);assert.equal(localActivity(s,'vlad',`resortCook-${item}`,grill.id).ok,false);
  for(const role of ['vlad','alina'] as const){Object.assign(s.characters[role],approachFor(table,role),{hunger:5});const eat=localActivity(s,role,`resortEat-${item}`,table.id);assert.ok(eat.ok,item);s=eat.state;assert.equal(s.characters[role].hunger,Math.min(100,5+RESORT_GRILL[item].hunger));}
  assert.equal(s.money,before-RESORT_GRILL[item].price);assert.equal(s.world.resort?.cooked?.[item],0);assert.ok(validWorld(s.world));assert.equal(localActivity(s,'vlad',`resortEat-${item}`,table.id).ok,false);
 }
});

test('floating breakfast uses the included morning entitlement, distinct trays and atomic pair surcharge',()=>{
 let s=trip();s.clock.minute=490;const st=stationById('resort','resort-pool')!,terrace=stationById('resort','resort-terrace')!;
 for(const role of ['vlad','alina'] as const)Object.assign(s.characters[role],approachFor(st,role),{energy:20,hunger:5});
 const before=s.money,cmd={type:'together' as const,action:'resortFloatingBreakfastTogether'};
 assert.equal(planTask({type:'local_activity',station:st.id,action:'resortFloatingBreakfast'})?.durationMs,90000);
 assert.ok(cooperationDenial({...s,money:1899},'vlad',cmd));
 assert.equal(localActivity({...s,money:949},'vlad','resortFloatingBreakfast',st.id).ok,false);
 const homes=pairScenes(s,'vlad',cmd);assert.ok(homes);assert.notEqual(homes.vlad.furniturePose?.x,homes.alina.furniturePose?.x);
 const result=completeTogether(s,'vlad',cmd,['vlad','alina'],0,homes);assert.ok(result.ok);s=result.state;assert.equal(s.money,before-1900);
 for(const role of ['vlad','alina'] as const){assert.equal(s.characters[role].hunger,100);assert.equal(s.characters[role].energy,32);assert.equal(localActivity(s,role,'resortFloatingBreakfast',st.id).ok,false);Object.assign(s.characters[role],approachFor(terrace,role));assert.equal(localActivity(s,role,'resortBreakfast',terrace.id).ok,false);}
 assert.ok(validWorld(s.world));assert.ok(isResortWaterAction('resortFloatingBreakfast'));
});
