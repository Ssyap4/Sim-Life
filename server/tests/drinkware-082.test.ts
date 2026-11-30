import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildDrinkware,disposeDrinkware,glassKind} from '../../src/game/Drinkware';
import {RESORT_DRINKS} from '../../src/shared/resort';
import type {ResortDrink} from '../../src/shared/resort';
test('each cold drink has a correctly sized independent held vessel with a rim, grip and liquid',()=>{
 const shapes=new Set<string>();
 for(const drink of Object.keys(RESORT_DRINKS) as ResortDrink[]){
  if(drink==='coffee'||drink==='tea')continue;
  const kind=glassKind(drink),glass=buildDrinkware(kind,RESORT_DRINKS[drink].color);
  shapes.add(kind);assert.equal(glass.group.children.length,3);assert.equal(glass.group.visible,false);
  const bounds=new THREE.Box3().setFromObject(glass.group);
  assert.ok(bounds.max.y<=.21&&bounds.max.y>=.08);
  assert.ok(glass.rim.y>glass.grip.y&&glass.rim.y<=bounds.max.y+.001);
  assert.equal(glass.fluid.material.color.getHex(),RESORT_DRINKS[drink].color);
  const wrist=new THREE.Group();wrist.add(glass.group);disposeDrinkware(glass);assert.equal(wrist.children.length,0);
 }
 assert.equal(shapes.size,6);
});
