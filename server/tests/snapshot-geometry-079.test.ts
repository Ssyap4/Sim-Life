import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyFurnishing,furnishingGeometryKey,FURNITURE_BY_ID,type PlacedFurniture} from '../../src/shared/furniture';
import {placeObstacles} from '../../src/shared/locations';
test('only actual furniture collision inputs invalidate home obstacle cache',()=>{
 const s=emptyFurnishing();
 const item:PlacedFurniture={id:1,sku:'desk-large',finish:'oak',x:3,z:2,rotation:0};
 assert.ok(FURNITURE_BY_ID.has(item.sku));s.placed.push(item);
 const key=furnishingGeometryKey(s),obstacles=placeObstacles('home',s);
 for(let i=0;i<100;i++){
  const next=structuredClone(s);
  next.placed[0].finish=i%2?'oak':'walnut';
  next.placed[0].rotation=i%2?2:0;
  next.placed[0].lightMode=i%2?'warm':'off';
  assert.equal(furnishingGeometryKey(next),key);assert.deepEqual(placeObstacles('home',next),obstacles);
 }
 for(const change of [{x:4},{z:4},{rotation:1 as const},{sku:'bed-aurora'}]){
  const next=structuredClone(s);Object.assign(next.placed[0],change);
  assert.notEqual(furnishingGeometryKey(next),key);
  assert.notDeepEqual(placeObstacles('home',next),obstacles);
 }
 const sold=structuredClone(s);sold.soldFixtures=['desk'];assert.notEqual(furnishingGeometryKey(sold),key);
 assert.notDeepEqual(placeObstacles('home',sold),obstacles);
 const removed=structuredClone(s);removed.placed=[];assert.notEqual(furnishingGeometryKey(removed),key);
});
