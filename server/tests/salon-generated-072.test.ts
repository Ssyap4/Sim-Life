import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {initialState} from '../../src/shared/protocol';
import {initialSalon,validSalon,SALON_CLIENTS,SALON_SERVICES} from '../../src/shared/salon';
import {allocateGeneratedSalonClient,initialGeneratedSalonDirectory,generatedSalonClient,validGeneratedSalonDirectory,salonAppearancesTooClose,salonAppearanceKey,GENERATED_GOALS} from '../../src/shared/salonGenerated';
import {openServerFiles} from '../storage';

test('Generated profiles are reproducible, compatible with service budgets, diverse and immutable',()=>{
 for(const seed of [0,1,42,0xffffffff]){
  let d=initialGeneratedSalonDirectory(seed);
  const seen=new Set<string>(),bases=new Set<number>(),shapes=new Set<string>();
  for(let i=0;i<250;i++){
   const first=allocateGeneratedSalonClient(d,1+Math.floor(i/4));assert.ok(first);
   assert.deepEqual(first,allocateGeneratedSalonClient(d,1+Math.floor(i/4)));
   const {profile,directory}=first;
   assert.ok(!seen.has(profile.id));seen.add(profile.id);bases.add(profile.appearance.base);shapes.add(profile.appearance.shape);
   assert.ok(profile.budget>=SALON_SERVICES[GENERATED_GOALS[profile.goal].service].price);
   assert.ok(d.profiles.slice(-24).every(p=>!salonAppearancesTooClose(p.appearance,profile.appearance)&&(p.first!==profile.first||p.last!==profile.last)));
   assert.ok(d.profiles.slice(-2).every(p=>p.appearance.base!==profile.appearance.base));
   assert.ok(d.profiles.slice(-128).every(p=>salonAppearanceKey(p.appearance)!==salonAppearanceKey(profile.appearance)));
   assert.equal(d.profiles.length,i);d=directory;
  }
  assert.equal(bases.size,7);assert.equal(shapes.size,5);assert.ok(validGeneratedSalonDirectory(d));
  assert.equal(generatedSalonClient(d,'salon-gen-1'),d.profiles[0]);
  assert.equal(Object.keys(SALON_CLIENTS).length,11);
 }
});
test('Generated directory survives actual save/reload and rejects malformed identities',()=>{
 let directory=initialGeneratedSalonDirectory(721);const first=allocateGeneratedSalonClient(directory,3)!;directory=first.directory;
 const state=initialState();state.salon={...initialSalon(),generated:directory};
 assert.ok(validSalon(state.salon));
 const dir=mkdtempSync(join(tmpdir(),'sim-salon-generated-'));
 try{
  const files=openServerFiles(dir);files.save(state);const loaded=files.load();
  assert.deepEqual(loaded.salon?.generated,directory);
  assert.deepEqual(allocateGeneratedSalonClient(loaded.salon!.generated!,4),allocateGeneratedSalonClient(directory,4));
  const bad=structuredClone(directory);bad.profiles[0].appearance.base=99 as never;assert.equal(validGeneratedSalonDirectory(bad),false);
  assert.equal(validSalon({...initialSalon(),generated:bad}),false);
  const duplicate=structuredClone(directory);duplicate.profiles.push(structuredClone(duplicate.profiles[0]));assert.equal(validGeneratedSalonDirectory(duplicate),false);
  const invalid=structuredClone(directory);invalid.profiles[0].budget=1;assert.equal(validGeneratedSalonDirectory(invalid),false);
  assert.ok(validSalon(initialSalon()));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('Clothing and adjacent hair tones cannot disguise a near duplicate',()=>{
 const a=allocateGeneratedSalonClient(initialGeneratedSalonDirectory(11),1)!.profile.appearance;
 const first={...a,color:'espresso' as const,shape:'softWave' as const,length:'medium' as const};
 const second={...first,color:'chocolate' as const,shape:'straight' as const,clothes:'rose' as const,length:'long' as const};
 assert.ok(salonAppearancesTooClose(first,second));
 assert.equal(salonAppearanceKey(first),salonAppearanceKey({...first,clothes:'navy'}));
});
