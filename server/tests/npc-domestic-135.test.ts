import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {CLOSE_CONTACT_IDS} from '../../src/shared/closeContacts125';
import {NPC_HOME_MENUS,npcHomeDish,domesticPrepMode} from '../../src/shared/npcDomestic135';
import {RECIPES,isGrillRecipe} from '../../src/shared/food';
import {residentialDaySteps,residentialDomesticActivity,residentialOwnerPose,residentialOwnerStatus} from '../../src/shared/residentialLife134';
import {npcWorkOverlaps} from '../../src/shared/npcWork135';
import {residentialPlan,residentialPlace} from '../../src/shared/residentialHomes';

test('individual menus contain valid existing dishes with variety for every meal',()=>{
 for(const id of CLOSE_CONTACT_IDS){
  const menu=NPC_HOME_MENUS[id];
  for(const [key,list] of Object.entries(menu)){assert.ok(list.length>=3,id+' '+key);for(const recipe of list){assert.ok(RECIPES[recipe]);assert.equal(isGrillRecipe(recipe),false);}}
  assert.ok(new Set(Array.from({length:7},(_,i)=>npcHomeDish(id,i+1,1140))).size>=3);
 }
 assert.equal(new Set(CLOSE_CONTACT_IDS.map(id=>JSON.stringify(NPC_HOME_MENUS[id]))).size,8);
});
test('all eight owners can cook at their real reachable counter and eat a matching meal, without overlapping work',()=>{
 const s=initialState();
 for(const id of CLOSE_CONTACT_IDS){
  let seen=0;const plan=residentialPlan(residentialPlace(id));
  for(let day=1;day<=7;day++){
   const steps=residentialDaySteps(id,day),base=(day-1)*1440;
   for(const [i,step] of steps.entries()){
    if(step.kind!=='cook')continue;seen++;
    const meal=steps[i+1];assert.equal(meal.kind,'meal');assert.equal(meal.recipe,step.recipe);
    assert.equal(npcWorkOverlaps(id,base+step.minute,base+meal.minute),false);
    const at=base+step.minute+20,pose=residentialOwnerPose(s,id,at),a=residentialDomesticActivity(s,id,at);
    const socket=plan.sockets.find(p=>p.id===residentialOwnerStatus(s,id,at).step.socket)!;
    assert.ok(pose,id+' cook route');assert.equal(pose.moving,false);assert.equal(pose.seated,0);
    assert.equal(a?.kind,'cook',id+' cook activity');assert.equal(a?.recipe,step.recipe);
    assert.ok(a?.kind==='cook'&&a.target===socket.position);
    assert.ok(Math.abs(Math.cos(pose.yaw-socket.yaw)+1)<.01);
    const eatAt=base+meal.minute+Math.min(20,((steps[i+2]?.minute??1440)-meal.minute)-.5);
    assert.equal(residentialDomesticActivity(s,id,eatAt)?.kind,'meal',id+' eating');
   }
  }
  assert.ok(seen>0,id+' has domestic cooking intervals');
 }
});
test('a guest gathering supersedes personal cooking, and NPC meals never charge household resources',()=>{
 const s=initialState(),id='alinaMom',place=residentialPlace(id);
 const step=residentialDaySteps(id,1).find(p=>p.kind==='cook')!;
 const at=step.minute+20;assert.equal(residentialDomesticActivity(s,id,at)?.kind,'cook');
 const copy=structuredClone(s);s.world.places.vlad=place;
 s.world.residentialGatherings={[id]:{from:step.socket!,to:'dining-1',startedAt:step.minute+20}};
 assert.equal(residentialDomesticActivity(s,id,at),undefined);
 assert.equal(residentialOwnerStatus(s,id,at).step.socket,'dining-1');
 assert.equal(s.money,copy.money);assert.deepEqual(s.pantry,copy.pantry);assert.deepEqual(s.meals,copy.meals);
});

test('weekend grills belong only to houses with actual grill stations and match the served dinner',()=>{
 const s=initialState(),seen=new Set<string>();
 for(const id of CLOSE_CONTACT_IDS)for(let day=1;day<=28;day++){
  const steps=residentialDaySteps(id,day),base=(day-1)*1440;
  for(const [i,step] of steps.entries()){
   if(step.socket!=='grill')continue;seen.add(id);
   assert.ok((day-1)%7===5&&step.kind==='cook'&&step.recipe&&isGrillRecipe(step.recipe));
   assert.ok(residentialPlan(residentialPlace(id)).sockets.some(p=>p.id==='grill'));
   assert.equal(npcWorkOverlaps(id,base+step.minute,base+steps[i+1].minute),false);
   assert.equal(steps[i+1].recipe,step.recipe);
   const activity=residentialDomesticActivity(s,id,base+step.minute+20);
   assert.ok(activity?.kind==='cook'&&activity.mode==='grill');
  }
 }
 assert.deepEqual([...seen].sort(),['alinaMom','vityok','yura']);
});

test('cooking choreography uses recipe-sensitive phases rather than one endless stirring loop',()=>{
 assert.equal(domesticPrepMode('salad',10),'chop');
 assert.equal(domesticPrepMode('salad',16),'mix');
 assert.equal(domesticPrepMode('chickenRice',16),'pan');
 assert.equal(domesticPrepMode('chickenRice',23),'plate');
 assert.equal(domesticPrepMode('grillChicken',16,true),'grill');
});

test('Yura retains regular indoor cooking on non-barbecue days',()=>{
 assert.ok(Array.from({length:28},(_,i)=>residentialDaySteps('yura',i+1)).some(steps=>steps.some(s=>s.kind==='cook'&&s.socket==='cook-left')));
});

test('hot recipes walk from prep surface to burner and back to serving surface',()=>{
 const s=initialState();
 for(const id of CLOSE_CONTACT_IDS){
  let seen=false;
  for(let day=1;day<=28&&!seen;day++){
   const step=residentialDaySteps(id,day).find(p=>p.kind==='cook'&&p.socket==='cook-left'&&p.recipe&&domesticPrepMode(p.recipe,17)==='pan');
   if(!step)continue;seen=true;
   const base=(day-1)*1440+step.minute,plan=residentialPlan(residentialPlace(id));
   for(const [delta,key,mode] of [[10,'cook-left','chop'],[17,'cook-right','pan'],[23,'cook-left','plate']] as const){
    const at=base+delta,a=residentialDomesticActivity(s,id,at),pose=residentialOwnerPose(s,id,at),socket=plan.sockets.find(p=>p.id===key)!;
    assert.ok(a?.kind==='cook'&&a.mode===mode&&a.target===socket.position,id+' '+mode);
    assert.ok(pose&&!pose.moving&&Math.hypot(pose.x-socket.approach.x,pose.z-socket.approach.z)<.01,id+' '+key);
   }
  }
  assert.ok(seen,id+' hot recipe');
 }
});
