import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {petCarePose,twoBoneAngles} from '../../src/game/PetCarePose';
import {walkFootTarget} from '../../src/game/WalkingGait';

type Node={name:string;children?:number[];translation?:number[]};
function skeleton(path:string){
 const b=readFileSync(new URL(path,import.meta.url));
 const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString()) as {nodes:Node[];skins:{joints:number[]}[]};
 return [...new Set(g.skins.flatMap(s=>s.joints))].map(i=>({
 name:g.nodes[i].name,parent:g.nodes.find(n=>n.children?.includes(i))?.name,
 translation:g.nodes[i].translation??[0,0,0]
 })).sort((a,b)=>a.name.localeCompare(b.name));
}
test('mother, Alina and Vlad share the same 18-joint animation hierarchy',()=>{
 const mom=skeleton('../../src/assets/neighbors/neighbor-01.glb');
 assert.equal(mom.length,18);
 for(const id of ['alina','vlad']){
  const player=skeleton('../../src/assets/characters/remake/'+id+'.glb');
  assert.deepEqual(mom.map(({name,parent})=>({name,parent})),player.map(({name,parent})=>({name,parent})));
 }
});
test('shared player care poses preserve original crouch depth and torso motion',()=>{
 assert.deepEqual(petCarePose('pet',0),{crouch:.60,lean:.72,gaze:.40});
 assert.deepEqual(petCarePose('brush',0),{crouch:.51,lean:.60,gaze:.29});
 assert.equal(petCarePose('feed',0).crouch,.42);
 assert.equal(petCarePose('treat',0).crouch,.32);
 assert.deepEqual(petCarePose('bathe',0),{crouch:.10,lean:.34,gaze:.38});
 assert.ok(petCarePose('brush',.25).lean>.60);
});
test('retargeted leg IK keeps the ankle at the floor on the three body proportions',()=>{
 for(const [thigh,shin] of [[.3813147,.3867853],[.388,.379],[.411,.410]]){
  const length=thigh+shin;
  for(const kind of ['pet','brush','feed','treat','bathe'] as const){
   for(const weight of [.25,.5,.75,1]){
    const drop=petCarePose(kind,0).crouch*length/.767*weight;
    const target=walkFootTarget(0,0,length,1.31,0,0,drop);
    const {upper,lower}=twoBoneAngles(thigh,shin,target.y,target.z,1);
    const y=-thigh*Math.cos(upper)-shin*Math.cos(upper+lower)-drop;
    const z=-thigh*Math.sin(upper)-shin*Math.sin(upper+lower)-drop*.08;
    assert.ok(Math.abs(y+length)<.002,kind+' ankle floor');
    assert.ok(Math.abs(z)<.002,kind+' ankle drift');
   }
  }
 }
});
