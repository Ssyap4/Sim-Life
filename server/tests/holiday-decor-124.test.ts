import {advanceLife} from '../life';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {initialState} from '../../src/shared/protocol';
import {applyFamilyLife,validFamilyLife} from '../../src/shared/familyLife';
import {HOLIDAY_GOODS,holidayOwned,installedTree,holidayDecor,TREE_IDS,validHolidayDecor} from '../../src/shared/holidayDecor124';
import {checkout} from '../market';
import {buildHolidayTree,updateHolidayTree,buildHolidayGarlands} from '../../src/game/HolidayArt';
import {ingredientList} from '../../src/shared/food';
import {COOKING_RECIPES} from '../../src/shared/cookingProgression';
import {recipeAvailability} from '../../src/shared/recipeAvailability';
import {applyFoodAction} from '../food';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('All holiday goods cost exactly catalog price, switches and storage never charge twice',()=>{
 let s=initialState();s.money=100000;
 const lines=Object.keys(HOLIDAY_GOODS).map(id=>({id:'holiday:'+id,quantity:1}));
 const purchase=checkout(s,'vlad',lines,true);assert.ok(purchase.ok);s=purchase.state;
 const money=100000-Object.values(HOLIDAY_GOODS).reduce((n,g)=>n+g.price,0);assert.equal(s.money,money);
 assert.equal(holidayOwned(s,'sparklers'),6);assert.equal(holidayOwned(s,'poppers'),4);
 assert.equal(checkout(s,'alina',[{id:'holiday:tree',quantity:1}],true).ok,false);
 const set=(id:string,install=true)=>{const r=applyFamilyLife(s,'vlad',{type:'holiday_decor',id,install});assert.ok(r.ok,r.ok?'':r.reason);s=r.state;assert.equal(s.money,money);assert.ok(validFamilyLife(s.familyLife));};
 assert.equal(applyFamilyLife(s,'vlad',{type:'holiday_decor',id:'ornaments',install:true}).ok,false);
 set('tree');set('ornaments');set('treeLights');set('houseLights');set('verandaLights');
 const tree=buildHolidayTree(),garlands=buildHolidayGarlands(),heights=[];
 for(const id of TREE_IDS){if(installedTree(s)!==id)set(id);assert.equal(updateHolidayTree(tree,s),id);assert.equal(tree.children.filter(g=>g.visible).length,1);const g=tree.children.find(g=>g.visible)!;assert.ok(g.getObjectByName('ornaments')!.visible);assert.ok(g.getObjectByName('treeLights')!.visible);const box=new THREE.Box3().setFromObject(g);heights.push(box.max.y-box.min.y);assert.ok(box.max.x-box.min.x<=.95);}
 assert.ok(heights[0]<heights[1]&&heights[1]<heights[2]);
 garlands.update(10,s);assert.ok(garlands.groups.house.visible&&garlands.groups.winter.visible);
 set('largeTree',false);assert.equal(updateHolidayTree(tree,s),undefined);assert.equal(tree.visible,false);assert.equal(holidayOwned(s,'largeTree'),1);assert.equal(holidayDecor(s).installed.ornaments,undefined);
 set('verandaLights',false);garlands.update(30,s);assert.equal(garlands.groups.winter.visible,false);assert.ok(garlands.groups.house.visible);
 const dir=mkdtempSync(join(tmpdir(),'holiday-decor124-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().familyLife?.decor,s.familyLife?.decor);}finally{rmSync(dir,{recursive:true,force:true});}
 assert.equal(validHolidayDecor({stock:{tree:1,whiteTree:1},installed:{tree:true,whiteTree:true}}),false);
});
test('Holiday food is available at cooking level zero only on its dates, with real ingredients',()=>{
 for(const [id,day] of [['birthdayCake',33],['christmasApples',31],['easterBerryPancakes',5],['easterHoneyPancakes',5]] as const){
  const s=initialState();s.education.characters.vlad.xp.cooking=0;assert.equal(COOKING_RECIPES[id].minLevel,0);
  for(const [key,n] of ingredientList(id))s.pantry[key]=n;
  s.clock.day=10;assert.equal(recipeAvailability(s,'vlad',id).available,false);
  s.clock.day=day;assert.ok(recipeAvailability(s,'vlad',id).available,id);
  const r=applyFoodAction(s,'vlad',{type:'cook',recipe:id},()=>.99);assert.ok(r.ok,r.ok?'':r.reason);
  for(const [key] of ingredientList(id))assert.equal(r.state.pantry[key],0);
 }
});

test('First spring tick stores only installed winter items, preserves all stock and finances, and does not repeat',()=>{
 let s=initialState();s.clock={day:36,minute:1439};s.money=100000;
 const purchase=checkout(s,'vlad',Object.keys(HOLIDAY_GOODS).map(id=>({id:'holiday:'+id,quantity:1})),true);assert.ok(purchase.ok);s=purchase.state;
 for(const id of ['largeTree','ornaments','treeLights','houseLights','verandaLights','decorations']){
  const r=applyFamilyLife(s,'vlad',{type:'holiday_decor',id,install:true});assert.ok(r.ok);s=r.state;
 }
 const next=advanceLife(s,1,['vlad']);
 assert.deepEqual(next.clock,{day:37,minute:0});
 assert.deepEqual(holidayDecor(next).installed,{decorations:true});
 assert.deepEqual(holidayDecor(next).stock,holidayDecor(s).stock);
 assert.equal(next.money,s.money);assert.deepEqual(next.ledger,s.ledger);
 assert.equal(installedTree(s),'largeTree');assert.ok(validFamilyLife(next.familyLife));
 const tree=buildHolidayTree(),garlands=buildHolidayGarlands();updateHolidayTree(tree,next);garlands.update(37,next);
 assert.equal(tree.visible,false);assert.equal(garlands.groups.house.visible,false);assert.equal(garlands.groups.winter.visible,false);
 const again=advanceLife(next,1,['vlad','alina']);assert.deepEqual(holidayDecor(again),holidayDecor(next));
 const r=applyFamilyLife(again,'vlad',{type:'holiday_decor',id:'largeTree',install:true});assert.ok(r.ok);
 const manual=advanceLife(r.state,1,['vlad']);assert.equal(installedTree(manual),'largeTree');
});