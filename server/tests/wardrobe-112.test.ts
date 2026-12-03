import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Group} from 'three';
import {initialState} from '../../src/shared/protocol';
import {approachFor,stationById} from '../../src/shared/locations';
import {
  PREVIEW_LOOKS,WARDROBE_GROUPS,WARDROBE_SLOTS,WARDROBE_GROUP_LABELS,
  defaultWardrobe,validWardrobe,
  wardrobeGroupForLook,wardrobePiecesForLook,wardrobePieceLook,wardrobePieceLabel,
  currentWardrobePieces,contextualOutfitChoices,outfitChoices,outfitContext,
} from '../../src/shared/previewWardrobe';
import {GARMENTS,fitWardrobe,removeDetachedCrotchPatch} from '../../src/game/Wardrobe';
import {FittingStage} from '../../src/game/FittingStage';
import {applyWorld} from '../locations';

function atWardrobe(role:'vlad'|'alina'){
 const state=initialState();
 state.world.wardrobe=defaultWardrobe();
 Object.assign(state.characters[role],approachFor(stationById('home',role==='vlad'?'wardrobe-vlad':'wardrobe-alina')!,role));
 return state;
}
function send(state:any,role:'vlad'|'alina',command:Record<string,unknown>){
 const result=applyWorld(state,role,command);
 assert.ok(result.ok,result.ok?'':result.reason);
 return result.state;
}

test('every existing look is classified and exposes independent upper, lower and footwear items',()=>{
 for(const role of ['vlad','alina'] as const){
  const looks=PREVIEW_LOOKS[role].filter(([id])=>id!=='signature');
  assert.equal(looks.length,17);
  for(const [look] of looks){
   assert.notEqual(wardrobeGroupForLook(role,look),'all');
   const pieces=wardrobePiecesForLook(role,look);
   assert.deepEqual(Object.keys(pieces).sort(),[...WARDROBE_SLOTS].sort());
   for(const slot of WARDROBE_SLOTS)assert.equal(wardrobePieceLook(role,slot,pieces[slot]),look);
  }
  assert.equal(new Set(looks.map(([id])=>wardrobeGroupForLook(role,id))).size,4);
 }
 assert.equal(WARDROBE_GROUPS.length,5);
 assert.equal(WARDROBE_GROUP_LABELS.all,'Все');
 assert.equal(WARDROBE_GROUP_LABELS.home,'Дом');
 assert.equal(wardrobePieceLabel('vlad','trackNavy','upper'),'Синяя олимпийка');
});

test('legacy wardrobe saves remain valid and modular or saved looks are strictly validated',()=>{
 const legacy=defaultWardrobe();
 assert.ok(validWardrobe(legacy));
 const expanded=structuredClone(legacy);
 expanded.vlad.owned.push('trackNavy','denim','robeNavy');
 expanded.vlad.equipped={
  upper:'vlad-trackNavy-upper',
  lower:'vlad-denim-lower',
  footwear:'vlad-robeNavy-footwear',
 };
 expanded.vlad.saved=[{
  id:'saved-1',name:'Городской микс',
  pieces:{upper:expanded.vlad.equipped.upper!,lower:expanded.vlad.equipped.lower!,footwear:expanded.vlad.equipped.footwear!},
 }];
 assert.ok(validWardrobe(expanded));
 const invalidPiece=structuredClone(expanded);
 invalidPiece.vlad.equipped!.upper='vlad-polo-upper';
 assert.equal(validWardrobe(invalidPiece),false);
 const invalidSaved=structuredClone(expanded);
 invalidSaved.vlad.saved![0].pieces.lower='vlad-cargo-lower';
 assert.equal(validWardrobe(invalidSaved),false);
 const invalidName=structuredClone(expanded);
 invalidName.vlad.saved![0].name='   ';
 assert.equal(validWardrobe(invalidName),false);
});

test('manual slot changes combine owned garments, preserve other slots and disable auto mode',()=>{
 let state=atWardrobe('vlad');
 const wardrobe=state.world.wardrobe!.vlad;
 wardrobe.owned.push('trackNavy','denim','robeNavy');
 wardrobe.auto=true;
 wardrobe.contexts={work:'trackNavy'};
 state=send(state,'vlad',{type:'clothing_equip',slot:'upper',item:'vlad-trackNavy-upper'});
 assert.equal(state.world.wardrobe!.vlad.auto,false);
 assert.deepEqual(currentWardrobePieces(state,'vlad'),{
  upper:'vlad-trackNavy-upper',
  lower:'vlad-signature-lower',
  footwear:'vlad-signature-footwear',
 });
 state=send(state,'vlad',{type:'clothing_equip',slot:'lower',item:'vlad-denim-lower'});
 state=send(state,'vlad',{type:'clothing_equip',slot:'footwear',item:'vlad-robeNavy-footwear'});
 assert.deepEqual(currentWardrobePieces(state,'vlad'),{
  upper:'vlad-trackNavy-upper',
  lower:'vlad-denim-lower',
  footwear:'vlad-robeNavy-footwear',
 });
 assert.equal(applyWorld(state,'vlad',{type:'clothing_equip',slot:'upper',item:'vlad-cargo-upper'}).ok,false);
 assert.ok(validWardrobe(state.world.wardrobe));
});

test('custom looks can be saved, quickly equipped and deleted without changing purchases',()=>{
 let state=atWardrobe('alina');
 const wardrobe=state.world.wardrobe!.alina;
 wardrobe.owned.push('silkMidnight','datePearl','pajamaRose','summer');
 state=send(state,'alina',{type:'clothing_equip',slot:'upper',item:'alina-silkMidnight-upper'});
 state=send(state,'alina',{type:'clothing_equip',slot:'lower',item:'alina-datePearl-lower'});
 state=send(state,'alina',{type:'clothing_equip',slot:'footwear',item:'alina-pajamaRose-footwear'});
 const expected=currentWardrobePieces(state,'alina');
 state=send(state,'alina',{type:'clothing_save',name:'  Вечерний    микс  '});
 assert.equal(state.world.wardrobe!.alina.saved?.[0].name,'Вечерний микс');
 assert.deepEqual(state.world.wardrobe!.alina.saved?.[0].pieces,expected);
 assert.equal(applyWorld(state,'alina',{type:'clothing_save',name:'вечерний микс'}).ok,false);
 state=send(state,'alina',{type:'clothing_wear',look:'summer'});
 assert.equal(state.world.wardrobe!.alina.equipped,undefined);
 state=send(state,'alina',{type:'clothing_saved_wear',id:'saved-1'});
 assert.deepEqual(currentWardrobePieces(state,'alina'),expected);
 assert.equal(state.world.wardrobe!.alina.auto,false);
 state=send(state,'alina',{type:'clothing_saved_delete',id:'saved-1'});
 assert.deepEqual(state.world.wardrobe!.alina.saved,[]);
 assert.ok(validWardrobe(state.world.wardrobe));
});

test('saved outfit limits and names are validated server-side',()=>{
 let state=atWardrobe('vlad');
 state.world.wardrobe!.vlad.owned.push('trackNavy');
 for(let i=1;i<=8;i++){
  state=send(state,'vlad',{type:'clothing_save',name:'Образ '+i});
 }
 assert.equal(state.world.wardrobe!.vlad.saved?.length,8);
 assert.equal(applyWorld(state,'vlad',{type:'clothing_save',name:'Девятый'}).ok,false);
 assert.equal(applyWorld(state,'vlad',{type:'clothing_save',name:'   '}).ok,false);
 assert.equal(applyWorld(state,'vlad',{type:'clothing_save',name:'Очень длинное название комплекта'}).ok,false);
});

test('automatic outfit contexts persist and manual changes temporarily suspend automation',()=>{
 let state=atWardrobe('vlad');
 state.world.wardrobe!.vlad.owned.push('polo','trackNavy','robeNavy');
 state=send(state,'vlad',{type:'clothing_context',context:'work',look:'polo'});
 state=send(state,'vlad',{type:'clothing_context',context:'sport',look:'trackNavy'});
 state=send(state,'vlad',{type:'clothing_auto',enabled:true});
 state.world.places.vlad='work-it';
 assert.equal(state.world.wardrobe!.vlad.auto,true);
 assert.equal(outfitContext(state,'vlad'),'work');
 assert.deepEqual(contextualOutfitChoices(state,'vlad'),outfitChoices('polo'));
 state.world.places.vlad='home';
 state=send(state,'vlad',{type:'clothing_equip',slot:'upper',item:'vlad-robeNavy-upper'});
 assert.equal(state.world.wardrobe!.vlad.auto,false);
 assert.equal(state.world.wardrobe!.vlad.contexts?.work,'polo');
 assert.equal(currentWardrobePieces(state,'vlad').upper,'vlad-robeNavy-upper');
});
test('automatic contexts now distinguish work, sport, spa, dates and sleep',()=>{
 let state=initialState();
 state.world.wardrobe=defaultWardrobe();
 state.world.wardrobe.vlad.owned.push('polo','trackNavy','robeNavy');
 state.world.wardrobe.vlad.contexts={work:'polo',sport:'trackNavy',spa:'robeNavy'};
 state.world.wardrobe.vlad.auto=true;
 state.world.places.vlad='work-it';
 assert.equal(outfitContext(state,'vlad'),'work');
 assert.deepEqual(contextualOutfitChoices(state,'vlad'),outfitChoices('polo'));
 state.world.places.vlad='fitness';
 assert.equal(outfitContext(state,'vlad'),'sport');
 assert.deepEqual(contextualOutfitChoices(state,'vlad'),outfitChoices('trackNavy'));
 state.world.places.vlad='spa';
 assert.equal(outfitContext(state,'vlad'),'spa');
 assert.deepEqual(contextualOutfitChoices(state,'vlad'),outfitChoices('robeNavy'));
 state.world.places.vlad='cafe';
 assert.equal(outfitContext(state,'vlad'),'date');
 state.world.places.vlad='home';state.characters.vlad.pose='sleep';
 assert.equal(outfitContext(state,'vlad'),'sleep');
 state.characters.vlad.pose='idle';state.characters.vlad.sleepingOn='starter';
 assert.equal(outfitContext(state,'vlad'),'sleep');
});

test('detached crotch underlay is removed from the lower garment geometry',()=>{
 const geometry=new BufferGeometry(),positions:number[]=[];
 positions.push(-.2,.2,0,.2,.2,0,0,.4,0);
 const indices=[0,1,2];
 for(let i=0;i<140;i++){
  const column=i%10,row=Math.floor(i/10);
  positions.push(-.18+column*.04,.74+row*.012,i%2===0?-.1:.1);
 }
 for(let i=0;i<138;i++)indices.push(3+i,3+i+1,3+i+2);
 geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
 geometry.setIndex(indices);
 const removed=removeDetachedCrotchPatch(geometry);
 assert.equal(removed,138);
 assert.equal(geometry.userData.wardrobeCrotchPatchTrianglesRemoved,138);
 assert.equal(geometry.index?.count,3);
 assert.equal(removeDetachedCrotchPatch(geometry),0);
 const clean=new BufferGeometry();
 clean.setAttribute('position',new Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3));
 clean.setIndex([0,1,2]);
 assert.equal(removeDetachedCrotchPatch(clean),0);
 assert.equal(clean.index?.count,3);
});
test('real garment assets can be mixed across owned sets without slot collisions',()=>{
 for(const role of ['vlad','alina'] as const){
  const model=new Group();
  const forearms=new Group();forearms.userData.bodyRegion='forearms';model.add(forearms);
  for(const item of GARMENTS.filter(g=>g.fit===role+'-021')){
   const part=new Group();part.userData={garmentId:item.id,garmentFit:item.fit,garmentSlot:item.slot,
    garmentDefault:item.id.includes('-signature-')};model.add(part);
  }
  const choices=role==='vlad'
   ? ['vlad-trackNavy-upper','vlad-denim-lower','vlad-robeNavy-footwear']
   : ['alina-silkMidnight-upper','alina-datePearl-lower','alina-pajamaRose-footwear'];
  const selected=fitWardrobe(model,role,choices);
  assert.equal(selected.get('upper'),choices[0]);
  assert.equal(selected.get('lower'),choices[1]);
  assert.equal(selected.get('footwear'),choices[2]);
  assert.equal(model.children.filter(part=>part.userData.garmentId&&part.visible).length,3);
  assert.equal(forearms.visible,role==='vlad'?false:true);
 }
});

test('fitting preview accepts mixed garment choices and preserves the source model',()=>{
 const model=new Group();
 const body=new Group();body.userData.bodyRegion='forearms';model.add(body);
 for(const item of GARMENTS.filter(g=>g.fit==='vlad-021')){
  const part=new Group();part.userData={garmentId:item.id,garmentFit:item.fit,garmentSlot:item.slot,
   garmentDefault:item.id.includes('-signature-')};model.add(part);
 }
 const choices=['vlad-trackNavy-upper','vlad-denim-lower','vlad-robeNavy-footwear'];
 const stage=new FittingStage(model,'vlad');
 stage.wearChoices(choices);stage.rotate(Math.PI/2);stage.frame(390,844,.58);
 assert.equal(model.children.length,GARMENTS.filter(g=>g.fit==='vlad-021').length+1);
 stage.dispose();
 assert.equal(stage.scene.children.length,0);
});
