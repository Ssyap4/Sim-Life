import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import type {PlacedFurniture} from '../../src/shared/furniture';
import {availableFurnitureActions,furnitureSource,installedTvSeat,hasHomeTvSeat,sofaFacesTv} from '../../src/shared/furnitureUse';
import {taskAccessError} from '../../src/shared/serviceAccess';
import {socialFurnitureDenial,SOCIAL_BY_ID} from '../../src/shared/socialLife';
import {autonomyCandidates} from '../../src/shared/autonomy';
import {pairScenes,cooperationDenial} from '../society';
import {evaluateTask} from '../tasks';
import {planLeisure} from '../home';

const sofa=(id:number,x:number,z:number,rotation:0|1|2|3=2):PlacedFurniture=>({id,sku:'sofa-nord',x,z,rotation,finish:'sage'});
test('TV actions depend on room, screen direction and actual installed sofa; normal rest does not',()=>{
 const s=initialState();
 s.furnishing.soldFixtures=['sofa'];
 const wrong=sofa(1,12.7,2.4),backward=sofa(2,-2.36,2.02,0);
 s.furnishing.placed=[wrong,backward];s.furnishing.nextId=3;
 for(const role of ['vlad','alina'] as const)for(const item of s.furnishing.placed){
   const menu=availableFurnitureActions(s,role,item);
   for(const action of ['free_tv','youtube','movie'] as const){
     assert.ok(!menu.includes(action));
     assert.equal(furnitureSource(s,item.id,action).ok,false);
   }
   assert.ok(menu.includes('sofaRest')&&menu.includes('sofaMusic'));
   assert.equal(evaluateTask(s,role,{type:'furniture_use',furnitureId:item.id,action:'free_tv'}).ok,false);
 }
 assert.equal(hasHomeTvSeat(s),false);
 assert.ok(taskAccessError(s,{type:'free_tv'}));
 assert.equal(planLeisure(s,'vlad','tv'),null);
 s.autonomy.vlad='full';s.characters.vlad.fun=20;
 assert.ok(!autonomyCandidates(s,'vlad').some(c=>c.command.type==='furniture_use'&&c.command.action==='free_tv'));
 backward.rotation=2;
 assert.ok(sofaFacesTv(backward));
 assert.ok(availableFurnitureActions(s,'vlad',backward).includes('free_tv'));
 assert.equal(taskAccessError(s,{type:'free_tv'}),undefined);
 assert.equal(installedTvSeat(s,'vlad')?.item.id,2);
 assert.ok(evaluateTask(s,'vlad',{type:'furniture_use',furnitureId:2,action:'free_tv'}).ok);
 assert.ok(autonomyCandidates(s,'vlad').some(c=>c.command.type==='furniture_use'&&c.command.action==='free_tv'&&c.command.furnitureId===2));
 assert.equal(planLeisure(s,'vlad','tv')!==null,true);
});
test('shared TV chooses a real two-person sofa instead of the first sofa in another room',()=>{
 const s=initialState();s.furnishing.soldFixtures=['sofa'];
 s.furnishing.placed=[sofa(1,12.7,2.4),sofa(2,-2.36,2.02)];s.furnishing.nextId=3;
 const action=SOCIAL_BY_ID.get('tv')!;
 assert.ok(socialFurnitureDenial(action,s,1));
 assert.equal(socialFurnitureDenial(action,s,2),undefined);
 assert.equal(socialFurnitureDenial(SOCIAL_BY_ID.get('sofaTalk')!,s,1),undefined);
 const intent={type:'together',action:'tv'} as const;
 assert.ok(cooperationDenial(s,'vlad',{...intent,furnitureId:1}));
 assert.equal(pairScenes(s,'vlad',{...intent,furnitureId:1}),null);
 const scene=pairScenes(s,'vlad',intent);assert.ok(scene);
 for(const role of ['vlad','alina'] as const)assert.equal(scene[role].furnitureId,2);
});
test('one shared desktop cannot be used from two unrelated purchased desks',()=>{
 const s=initialState();
 const a:PlacedFurniture={id:1,sku:'desk-simple',finish:'sage',x:7.18,z:-6.72,rotation:0};
 const b:PlacedFurniture={...a,id:2,x:12.7,z:-5};
 s.furnishing.placed=[a,b];s.furnishing.nextId=3;
 for(const item of [a,b])assert.ok(!availableFurnitureActions(s,'vlad',item).includes('deskGames'));
 assert.equal(evaluateTask(s,'vlad',{type:'furniture_use',furnitureId:2,action:'deskJournal'}).ok,false);
 s.furnishing.soldFixtures=['desk'];
 assert.ok(availableFurnitureActions(s,'vlad',a).includes('deskJournal'));
 assert.ok(!availableFurnitureActions(s,'vlad',b).includes('deskJournal'));
 assert.equal(furnitureSource(s,2,'deskGames').ok,false);
 assert.equal(furnitureSource(s,1,'deskGames').ok,true);
 s.furnishing.placed.shift();
 assert.equal(furnitureSource(s,2,'deskGames').ok,true);
});

test('autonomy does not offer seated table actions without an actual chair',()=>{
 const s=initialState();s.autonomy.vlad='full';s.characters.vlad.comfort=20;s.characters.vlad.social=20;
 s.furnishing.soldFixtures=['table'];s.furnishing.placed=[{id:1,sku:'table-family',finish:'sage',x:2.39,z:-2.22,rotation:0}];s.furnishing.nextId=2;
 const offered=()=>autonomyCandidates(s,'vlad').filter(c=>c.command.type==='furniture_use'&&c.command.furnitureId===1&&c.command.action.startsWith('table'));
 assert.equal(offered().length,0);
 s.furnishing.placed.push({id:2,sku:'chair-dining',finish:'sage',x:2.39,z:-.91,rotation:2});
 assert.ok(offered().length>0);
});
