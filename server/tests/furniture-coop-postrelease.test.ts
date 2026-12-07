import {taskAccessError} from '../../src/shared/serviceAccess';
import {SERVICE_MESSAGES} from '../../src/shared/services';
import {readyDrinkSeatDenial} from '../../src/shared/furnitureUse';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {SOCIAL_BY_ID,socialFurnitureDenial} from '../../src/shared/socialLife';
import {addReadyFood} from '../../src/shared/readyFood';
import {pairScenes,cooperationDenial,completeTogether} from '../society';
import {evaluateTask} from '../tasks';
import type {PlacedFurniture} from '../../src/shared/furniture';
const roles=['vlad','alina'] as const;
const item=(id:number,sku:string,x:number,z:number,rotation:0|1|2|3=0):PlacedFurniture=>({id,sku,x,z,rotation,finish:'oak'});
function seed(){const s=initialState();s.money=100000;for(const role of roles)Object.assign(s.characters[role],{hunger:45,energy:80,comfort:50,mood:50});return s;}
test('chosen purchased sofa is used even if starter sofa exists; media and hugs retain distinct seats',()=>{
 const s=seed();s.furnishing.placed=[item(1,'sofa-luna',-2.36,2.02,2),item(2,'sofa-micro',6.47,-2.84)];
 for(const command of [{type:'together' as const,action:'sofaHug',furnitureId:1},{type:'together' as const,action:'tv',furnitureId:1}]){
  assert.equal(cooperationDenial(s,'vlad',command),undefined);
  const homes=pairScenes(s,'vlad',command);assert.ok(homes);
  for(const role of roles){assert.equal(homes[role].furnitureId,1);assert.ok(homes[role].furnitureSeat);}
  assert.notDeepEqual(homes.vlad.furniturePose,homes.alina.furniturePose);
  assert.notDeepEqual(homes.vlad.route.path.at(-1),homes.alina.route.path.at(-1));
  if(command.action==='tv')assert.equal(homes.vlad.program,'broadcast');
  assert.ok(cooperationDenial(s,'vlad',{...command,furnitureId:2}));
  assert.ok(cooperationDenial(s,'vlad',{...command,furnitureId:999}));
 }
});
test('purchased dining table requires two different chairs and receives both residents',()=>{
 const s=seed();s.furnishing.soldFixtures=['table'];s.furnishing.placed=[item(1,'table-haven',2.39,-2.22),item(2,'chair-mellow',2.39,-.91,2)];
 const tea={type:'together' as const,action:'teaTogether',furnitureId:1};
 s.pantry.tea=2;assert.ok(cooperationDenial(s,'vlad',tea));
 s.furnishing.placed.push(item(3,'chair-mellow',2.39,-3.53,0));
 assert.equal(socialFurnitureDenial(SOCIAL_BY_ID.get('teaTogether')!,s,1),undefined);
 const homes=pairScenes(s,'vlad',tea);assert.ok(homes);
 assert.equal(homes.vlad.furnitureId,1);assert.equal(homes.alina.furnitureId,1);
 assert.notDeepEqual(homes.vlad.furniturePose,homes.alina.furniturePose);
 const result=completeTogether(s,'vlad',tea,[...roles],0,homes);assert.ok(result.ok);
 assert.equal(result.state.pantry.tea,0);assert.equal(result.state.dirtyDishes.table,s.dirtyDishes.table+2);
 assert.ok(cooperationDenial(result.state,'vlad',tea));
 s.meals.blackTeaCup=1;addReadyFood(s,'meal','blackTeaCup',1,'table');
 const cup=evaluateTask(s,'vlad',{type:'eat',recipe:'blackTeaCup',drinkSeat:'table',furnitureId:1});
 assert.ok(cup.ok);assert.equal(cup.state.meals.blackTeaCup,0);assert.equal(cup.state.characters.vlad.pose,'sit');
 s.furnishing.placed=s.furnishing.placed.filter(i=>i.id!==1);assert.ok(cooperationDenial(s,'vlad',tea));
});
test('one-person bed and unrelated furniture cannot receive a pair invitation',()=>{
 const s=seed();s.furnishing.placed=[item(1,'bed-solo',2,2),item(2,'bed-aurora',4,4),item(3,'chair-mellow',2,4)];
 const a=SOCIAL_BY_ID.get('bedRest')!;
 assert.ok(socialFurnitureDenial(a,s,1));assert.equal(socialFurnitureDenial(a,s,2),undefined);assert.ok(socialFurnitureDenial(a,s,3));
 assert.ok(cooperationDenial(s,'vlad',{type:'together',action:'petPlay',item:'simba',furnitureId:2}));
});

test('ready drink availability explains missing chairs without rejecting normal standing meals',()=>{
 const s=seed();s.furnishing.soldFixtures=['table'];s.furnishing.placed=[item(1,'table-haven',2.39,-2.22)];s.meals.blackTeaCup=1;addReadyFood(s,'meal','blackTeaCup',1,'table');
 assert.ok(readyDrinkSeatDenial(s,'vlad','table',1));
 assert.equal(evaluateTask(s,'vlad',{type:'eat',recipe:'blackTeaCup',drinkSeat:'table',furnitureId:1}).ok,false);
 s.furnishing.placed.push(item(2,'chair-mellow',2.39,-.91,2));
 assert.equal(readyDrinkSeatDenial(s,'vlad','table',1),undefined);
 assert.ok(evaluateTask(s,'vlad',{type:'eat',recipe:'blackTeaCup',drinkSeat:'table',furnitureId:1}).ok);
 assert.ok(readyDrinkSeatDenial(s,'vlad','table',999));
});

test('purchased furniture media and messaging use the same subscription checks as starter furniture',()=>{
 const s=seed();s.furnishing.soldFixtures=['table','sofa'];s.furnishing.placed=[item(1,'table-haven',2.39,-2.22),item(2,'chair-mellow',2.39,-.91,2),item(3,'sofa-luna',-2.36,2.02,2)];s.billing.services.mobile.paidUntil=0;
 const talk={type:'furniture_use' as const,furnitureId:1,action:'tableTalk' as const};
 assert.equal(taskAccessError(s,talk),SERVICE_MESSAGES.mobile);assert.deepEqual(evaluateTask(s,'vlad',talk),{ok:false,reason:SERVICE_MESSAGES.mobile});
 const movie={type:'furniture_use' as const,furnitureId:3,action:'movie' as const,genre:'comedy' as const};assert.equal(taskAccessError(s,movie),SERVICE_MESSAGES.netflix);assert.equal(evaluateTask(s,'vlad',movie).ok,false);
});
