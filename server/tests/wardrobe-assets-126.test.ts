import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialState} from '../../src/shared/protocol';
import {outfitPrice,currentWardrobePieces,validWardrobe,wardrobeGroupForLook} from '../../src/shared/previewWardrobe';
import {applyWorld} from '../locations';
import {approachFor,stationById} from '../../src/shared/locations';
const newLooks={vlad:['urbanGraphite','sandCasual','sportBurgundy','oceanHoodie'],alina:['lavenderCity','sageLounge','roseSport','creamEvening']} as const;
test('all eight new outfits have real skinned parts preserving approved topology, skin weights and skeleton',()=>{
 for(const role of ['vlad','alina'] as const){
  const b=readFileSync(new URL('../../src/assets/characters/remake/'+role+'.glb',import.meta.url));
  assert.equal(b.readUInt32LE(8),b.length);
  const size=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+size).toString());
  assert.equal(j.skins.length,1);assert.equal(j.buffers[0].byteLength,b.length-28-size);
  let shaped=0;
  for(const look of newLooks[role])for(const slot of ['upper','lower','footwear']){
   const matches=j.nodes.filter((n:any)=>n.extras?.garmentId===role+'-'+look+'-'+slot);
   assert.equal(matches.length,1);const n=matches[0];
   assert.equal(n.skin,0);assert.equal(n.extras.garmentSlot,slot);assert.equal(n.extras.garmentDefault,false);
   const p=j.meshes[n.mesh].primitives[0],a=j.accessors[p.attributes.COLOR_0];
   assert.equal(a.count,j.accessors[p.attributes.POSITION].count);
   assert.ok(p.attributes.JOINTS_0!==undefined&&p.attributes.WEIGHTS_0!==undefined);
   const old=j.nodes.find((other:any)=>other.extras?.garmentId&&!newLooks[role].some(id=>other.extras.garmentId.startsWith(role+'-'+id+'-'))&&other.skin===0&&j.meshes[other.mesh]?.primitives[0]?.attributes.JOINTS_0===p.attributes.JOINTS_0&&j.meshes[other.mesh]?.primitives[0]?.attributes.WEIGHTS_0===p.attributes.WEIGHTS_0&&j.meshes[other.mesh]?.primitives[0]?.indices===p.indices);
   assert.ok(old,'Approved topology and skin weights must be reused');
   const original=j.meshes[old.mesh].primitives[0],position=j.accessors[p.attributes.POSITION],base=j.accessors[original.attributes.POSITION];
   assert.notEqual(original.attributes.COLOR_0,p.attributes.COLOR_0);
   if(n.extras.stage126Shape){
    shaped++;assert.notEqual(original.attributes.POSITION,p.attributes.POSITION);
    assert.notEqual(original.attributes.NORMAL,p.attributes.NORMAL);
    assert.equal(position.count,base.count);
    assert.equal(position.min[1],base.min[1]);assert.equal(position.max[1],base.max[1]);
    for(let k=0;k<3;k++){
     assert.ok(Number.isFinite(position.min[k])&&Number.isFinite(position.max[k]));
     assert.ok(Math.abs(position.min[k]-base.min[k])<.045&&Math.abs(position.max[k]-base.max[k])<.045);
    }
    const normal=j.accessors[p.attributes.NORMAL],view=j.bufferViews[normal.bufferView],offset=28+size+(view.byteOffset??0)+(normal.byteOffset??0);
    for(let i=0;i<normal.count;i++){
     const l=Math.hypot(...[0,4,8].map(k=>b.readFloatLE(offset+i*12+k)));
     assert.ok(Math.abs(l-1)<.00001);
    }
   }else{assert.equal(original.attributes.POSITION,p.attributes.POSITION);assert.notEqual(slot,'footwear');}
  }
  assert.equal(shaped,role==='vlad'?9:8);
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
