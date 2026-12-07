import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialState} from '../../src/shared/protocol';
import {outfitPrice,currentWardrobePieces,validWardrobe,wardrobeGroupForLook} from '../../src/shared/previewWardrobe';
import {applyWorld} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
const newLooks={vlad:['urbanGraphite','sandCasual','sportBurgundy','oceanHoodie'],alina:['lavenderCity','sageLounge','roseSport','creamEvening']} as const;
test('all eight new outfits have real skinned parts sharing approved geometry and skeleton',()=>{
 for(const role of ['vlad','alina'] as const){
  const b=readFileSync(new URL('../../src/assets/characters/remake/'+role+'.glb',import.meta.url));
  assert.equal(b.readUInt32LE(8),b.length);
  const size=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+size).toString());
  assert.equal(j.skins.length,1);assert.equal(j.buffers[0].byteLength,b.length-28-size);
  for(const look of newLooks[role])for(const slot of ['upper','lower','footwear']){
   const matches=j.nodes.filter((n:any)=>n.extras?.garmentId===role+'-'+look+'-'+slot);
   assert.equal(matches.length,1);const n=matches[0];
   assert.equal(n.skin,0);assert.equal(n.extras.garmentSlot,slot);assert.equal(n.extras.garmentDefault,false);
   const p=j.meshes[n.mesh].primitives[0],a=j.accessors[p.attributes.COLOR_0];
   assert.equal(a.count,j.accessors[p.attributes.POSITION].count);
   assert.ok(p.attributes.JOINTS_0!==undefined&&p.attributes.WEIGHTS_0!==undefined);
   const old=j.nodes.find((other:any)=>other.extras?.garmentId&&!newLooks[role].some(id=>other.extras.garmentId.startsWith(role+'-'+id+'-'))&&other.skin===0&&j.meshes[other.mesh]?.primitives[0]?.attributes.POSITION===p.attributes.POSITION);
   assert.ok(old,'Approved cut must be reused');
   if(slot!=='footwear')assert.notEqual(j.meshes[old.mesh].primitives[0].attributes.COLOR_0,p.attributes.COLOR_0);
  }
 }
});
test('new outfits are purchased individually, cannot be charged twice and can be equipped',()=>{
 for(const role of ['vlad','alina'] as const){
  let s=initialState();s.money=100000;s.world.places[role]='clothing';
  Object.assign(s.characters[role],approachFor(stationById('clothing','clothes-cash')!,role));
  for(const look of newLooks[role]){
   const before=s.money;assert.ok(outfitPrice(look)>0);assert.notEqual(wardrobeGroupForLook(role,look),'all');
   const buy=applyWorld(s,role,{type:'clothing_buy',look});assert.ok(buy.ok);s=buy.state;
   assert.equal(s.money,before-outfitPrice(look));assert.equal(applyWorld(s,role,{type:'clothing_buy',look}).ok,false);
  }
  s.world.places[role]='home';Object.assign(s.characters[role],approachFor(stationById('home','wardrobe-'+role)!,role));
  for(const look of newLooks[role]){
   const wear=applyWorld(s,role,{type:'clothing_wear',look});assert.ok(wear.ok);s=wear.state;
   assert.equal(currentWardrobePieces(s,role).upper,role+'-'+look+'-upper');assert.ok(validWardrobe(s.world.wardrobe));
  }
 }
});
