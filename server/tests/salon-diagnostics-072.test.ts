import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialGeneratedSalonDirectory,allocateGeneratedSalonClient,GENERATED_GOALS} from '../../src/shared/salonGenerated';
import {generatedSalonDialogue} from '../../src/shared/salonDiagnostics';
import {salonCase,salonChoice} from '../../src/shared/salonCases';
import {initialSalon,salonRequiredUnits,SALON_SERVICES,type SalonVisit} from '../../src/shared/salon';
test('Generated dialogue varies across history, goal and priorities and retains stable decision semantics',()=>{
 let directory=initialGeneratedSalonDirectory(872),profiles=0;const past=new Set<string>(),goals=new Set<string>(),priorities=new Set<string>(),prompts=new Set<string>(),special=new Set<string>();
 for(let i=0;i<350;i++){
  const result=allocateGeneratedSalonClient(directory,Math.floor(i/2)+1);assert.ok(result);directory=result.directory;const p=result.profile,service=GENERATED_GOALS[p.goal].service;
  const d=generatedSalonDialogue(p,service);past.add(d.past);goals.add(d.goal);priorities.add(d.priority);prompts.add(d.prompt);special.add(d.choices[1].title);profiles++;
  const state={...initialSalon(),generated:directory};
  assert.deepEqual(salonCase(p.id,undefined,service,state),d);
  assert.deepEqual(salonChoice(p.id,1,undefined,service,state),d.choices[1]);
  const b:SalonVisit={client:p.id,service,at:600,decision:1};
  assert.equal(salonRequiredUnits(b,state),SALON_SERVICES[service].units+d.choices[1].extra);
  if(p.priority==='budget'){assert.ok(d.choices[1].discount>0);assert.equal(d.choices[1].extra,0);}
  if(p.priority==='quality'){assert.equal(d.choices[1].extra,1);assert.equal(d.choices[1].skill?.id,'attention');}
  if(p.priority==='time'||p.priority==='comfort'){assert.equal(d.choices[1].extra,0);assert.equal(d.choices[1].skill?.id,'communication');}
  assert.deepEqual(generatedSalonDialogue(structuredClone(p),service),d);
  assert.ok(salonCase(p.id,'maintain',service,state).prompt.includes(d.goal));
 }
 assert.equal(profiles,350);assert.ok(past.size>=20);assert.ok(goals.size>=15);assert.ok(priorities.size>=10);assert.ok(prompts.size>120);assert.equal(special.size,4);
 console.log('SALON_DIALOGUE_VARIETY',JSON.stringify({profiles,histories:past.size,goals:goals.size,priorities:priorities.size,prompts:prompts.size}));
});
