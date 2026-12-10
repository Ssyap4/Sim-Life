import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt} from '../../src/shared/life';
import {isOutdoorHomePoint} from '../../src/shared/home';
import {runPetRoutines} from '../pets';
import {CAT_LAWN_POINTS,catYardWeather,chooseCatYard,catYardSpotClear,catFloorSpotClear} from '../catYard133';
import {PetActor} from '../../src/game/PetActor';
import {SimbaRig} from '../../src/game/SimbaRig';
import {loadSimbaModel} from './simbaModelFixture';
import {petEventGesture} from '../../src/game/PetSocialMotion';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const context={availableOwners:new Set<'vlad'|'alina'>()};
function fixture(energy:number,activity:'sleep'|'rest'|'roll'|'play'){
 const s=initialState();
 let now=600;
 for(;now<1440*400;now+=360){s.clock=clockAt(now);if(catYardWeather(s,activity))break;}
 assert.ok(catYardWeather(s,activity));
 for(const point of CAT_LAWN_POINTS){
  const c=structuredClone(s),p=c.pets.simba;
  Object.assign(p,{position:{...point},satiety:95,bladder:95,energy,happiness:60,lastEventAt:now-200,routine:{kind:'wander',target:8,startedAt:now-12,until:now,goal:point,route:{from:point,path:[]}}});
  if(chooseCatYard(c,now,activity,()=>0))return {s:c,now};
 }
 throw Error('No safe cat lawn fixture');
}
for(const [activity,energy,draw,event] of [['sleep',55,.1,undefined],['rest',72,.1,'quietRest'],['roll',90,.1,'catYardRoll'],['play',90,.4,'catYardPlay']] as const)test('real outdoor '+activity+' is scheduled, persisted and rewarded only on arrival',()=>{
 const {s,now}=fixture(energy,activity),p=s.pets.simba;
 runPetRoutines(s,0,now,new Set(['verdell']),()=>draw,undefined,new Map(),context);
 const r=p.routine!;assert.equal(r.kind,activity==='sleep'?'sleep':'event');assert.equal(r.event,event);
 assert.ok(r.goal&&isOutdoorHomePoint(r.goal));assert.ok(catYardSpotClear(s,r.goal,now,activity));
 assert.deepEqual(r.route.path.at(-1)??r.route.from,r.goal);
 const dir=mkdtempSync(join(tmpdir(),'cat-yard-133-'));
 try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().pets.simba.routine,r);}
 finally{rmSync(dir,{recursive:true,force:true});}
 runPetRoutines(s,0,r.until,new Set(['verdell']),()=>.99,undefined,new Map(),context);
 assert.equal(p.energy,energy+(activity==='sleep'?33:activity==='rest'?5:activity==='play'?-3:0));
 assert.equal(p.happiness,60+(activity==='sleep'?0:3));
});
test('cold or rain cancels outdoor sleep without recovery, and routes indoors',()=>{
 const {s,now}=fixture(55,'sleep');
 runPetRoutines(s,0,now,new Set(['verdell']),()=>.1,undefined,new Map(),context);
 const r=s.pets.simba.routine!;assert.ok(isOutdoorHomePoint(r.goal!));
 s.clock=clockAt(600);assert.equal(catYardWeather(s,'sleep'),false);
 runPetRoutines(s,0,r.until,new Set(['verdell']),()=>.1,undefined,new Map(),context);
 assert.equal(s.pets.simba.energy,55);assert.ok(!isOutdoorHomePoint(s.pets.simba.routine?.goal??s.pets.simba.routine?.perch?.approach??{x:0,z:0}));
});
test('yard play includes distinct actions and a pause',()=>{
 assert.equal(petEventGesture('simba','catYardPlay',3.5),'catPlayPaw');
 assert.equal(petEventGesture('simba','catYardPlay',7),'catAmbush');
 assert.equal(petEventGesture('simba','catYardPlay',11),null);
});
test('real cat rig rolls and returns upright without moving navigation root',async()=>{
 const pet=new PetActor('simba',new SimbaRig(await loadSimbaModel())),root=pet.root.position.clone();
 pet.followRoute([],'event',undefined,undefined,undefined,false,undefined,undefined,0,undefined,undefined,'catYardRoll');
 let max=0;
 for(let i=0;i<60*9;i++){pet.update(1/60);max=Math.max(max,pet.root.children[0].rotation.z);assert.ok(pet.root.position.equals(root));}
 assert.ok(max>2.5);
 pet.react('pet','vlad');for(let i=0;i<60;i++)pet.update(1/60);
 assert.ok(Math.abs(pet.root.children[0].rotation.z)<.25);
});
test('indoor roll uses a real clear floor and ignores outdoor cold',()=>{
 const s=initialState(),now=600,p=s.pets.simba;
 s.clock=clockAt(now);
 let point:{x:number;z:number}|undefined;
 outer:for(let x=-8;x<=14;x+=.5)for(let z=-6;z<=4;z+=.5){
  const q={x,z};if(catFloorSpotClear(s,q,now,'roll',true,false)){point=q;break outer;}
 }
 assert.ok(point);
 Object.assign(p,{position:point,satiety:95,bladder:95,energy:90,happiness:60,lastEventAt:now-200,routine:{kind:'wander',target:0,startedAt:now-10,until:now,goal:point,route:{from:point,path:[]}}});
 runPetRoutines(s,0,now,new Set(['verdell']),()=>.69,undefined,new Map(),context);
 assert.equal(p.routine?.event,'catFloorRoll');
 assert.deepEqual(p.routine?.goal,point);
 const end=p.routine!.until;
 runPetRoutines(s,0,end,new Set(['verdell']),()=>.99,undefined,new Map(),context);
 assert.equal(p.happiness,63);
});
