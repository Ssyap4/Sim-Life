import {creditFamilyCare,bondWarm,bondTense} from '../../src/shared/relationshipBond';
import {contextualEvents} from '../../src/shared/familyLife';
import {applyFoodAction} from '../food';
import {socialText} from '../../src/shared/socialLife';
import {wishAtStart} from '../happiness';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {bondFor,bondScore,validBond,initialBond,advanceBond} from '../../src/shared/relationshipBond';
import {addRelationship,validRelationship,completeTogether,pairScenes} from '../society';
import {SOCIAL_BY_ID,socialRestriction} from '../../src/shared/socialLife';
import {advanceLife} from '../life';
import {familyAutoTopics} from '../../src/shared/familyAutonomy';
import {wishesFor} from '../../src/shared/wishes';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('Legacy relationship starts at 80, reads are pure, and real completed actions raise distinct axes',()=>{
 const s=initialState(),old=structuredClone(s.relationship);
 assert.equal(bondScore(bondFor(s)),80);assert.deepEqual(s.relationship,old);assert.ok(validRelationship(old));
 const a=(id:string)=>addRelationship(s,SOCIAL_BY_ID.get(id)!,0);
 a('cuddle');assert.deepEqual(bondFor(s).values,{love:83,closeness:81,harmony:80});
 a('sofaTalk');assert.equal(bondFor(s).values.closeness,84);
 a('cook');assert.equal(bondFor(s).values.harmony,83);
 assert.ok(validBond(bondFor(s)));assert.equal(bondFor(s).history.length,3);
});
test('Daily gains are bounded, same action cannot be farmed, greeting cannot reset neglect',()=>{
 const s=initialState();s.relationship.bond=initialBond(1);
 s.relationship.bond.neglect={love:700,closeness:700,harmony:700};
 addRelationship(s,SOCIAL_BY_ID.get('nearTalk:goodMorning')!,0);assert.equal(bondFor(s).neglect.love,700);
 for(let i=0;i<30;i++)addRelationship(s,SOCIAL_BY_ID.get('cuddle')!,0);
 assert.equal(bondFor(s).values.love,83);assert.equal(bondFor(s).neglect.love,160);
 for(const id of ['sofaHug','sofaKiss','sofaHands','bedRest','slowDance'])addRelationship(s,SOCIAL_BY_ID.get(id)!,0);
 assert.equal(bondFor(s).values.love,86);assert.ok(bondFor(s).earned.love<=6);
 s.clock=clockAt(gameMinutes(s.clock)+1440);addRelationship(s,SOCIAL_BY_ID.get('cuddle')!,0);
 assert.equal(bondFor(s).values.love,89);
});
test('Only shared available time causes slow neglect, never offline, sleep, work or different locations',()=>{
 const base=initialState();base.relationship.bond=initialBond(1);
 for(const mode of ['offline','alone','sleep','work','away'] as const){
  const s=structuredClone(base);
  if(mode==='sleep')s.characters.alina.pose='sleep';
  if(mode==='work')s.activeShifts.alina={job:'hairConsult',hours:3,startedAt:480,endsAt:660};
  if(mode==='away')s.world.places.alina='park';
  advanceBond(s,s,1440,mode==='offline'?[]:mode==='alone'?['vlad']:['vlad','alina']);
  assert.deepEqual(s.relationship.bond,base.relationship.bond,mode);
 }
 const s=advanceLife(base,959,['vlad','alina']);assert.equal(bondScore(bondFor(s)),80);
 const t=advanceLife(s,1,['vlad','alina']);assert.equal(bondScore(bondFor(t)),79);assert.equal(bondScore(bondFor(base)),80);
 assert.ok(validRelationship(t.relationship));assert.equal(bondFor(t).history.at(-1)?.delta.love,-1);
});
test('Actual together completion, not solo completion or invalid action, changes the shared score',()=>{
 const s=initialState(),cmd={type:'together' as const,action:'cuddle'};
 assert.equal(socialRestriction(SOCIAL_BY_ID.get(cmd.action)!,s,'vlad'),undefined);
 const scenes=pairScenes(s,'vlad',cmd);assert.ok(scenes);
 const one=completeTogether(s,'vlad',cmd,['vlad'],0,scenes,false);assert.ok(one.ok);assert.equal(bondScore(bondFor(one.state)),80);
 const both=completeTogether(s,'vlad',cmd,['vlad','alina'],0,scenes);assert.ok(both.ok);
 assert.ok(bondScore(bondFor(both.state))>80);assert.equal(both.state.money,s.money);
 assert.equal(bondScore(bondFor(s)),80);
});
test('Persistence validates bounds and preserves real relationship history, low bond guides rather than forces autonomy',()=>{
 const s=initialState();s.relationship.bond=initialBond(1);s.relationship.bond.values={love:20,closeness:30,harmony:40};
 s.autonomy={vlad:'full',alina:'full'};for(const r of ['vlad','alina'] as const)Object.assign(s.characters[r],{hunger:95,energy:95,hygiene:95,bladder:95,mood:90,social:90});
 assert.ok(familyAutoTopics(s,'vlad').some(x=>['nearTalk:listen','nearTalk:compliment','nearTalk:shareLoad'].includes(x)));
 assert.ok(wishesFor(s,'vlad').some(x=>x.id==='together-time'));
 s.autonomy.vlad='off';assert.deepEqual(familyAutoTopics(s,'vlad'),[]);
 addRelationship(s,SOCIAL_BY_ID.get('cuddle')!,0);
 const dir=mkdtempSync(join(tmpdir(),'bond124-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().relationship.bond,s.relationship.bond);}finally{rmSync(dir,{recursive:true,force:true});}
 const broken=structuredClone(s.relationship);broken.bond!.values.love=101;assert.equal(validRelationship(broken),false);
 assert.ok(validRelationship({memories:[],recent:[]}));
});

test('Busy session time never counts as neglect; reconnect and repeated calendar steps do not invent losses',()=>{
 const s=initialState();s.relationship.bond=initialBond(1);
 s.relationship.bond.neglect={love:959,closeness:959,harmony:959};
 const busy=advanceLife(s,1,['vlad','alina'],[],['vlad']);
 assert.deepEqual(bondFor(busy),bondFor(s));
 const atComputer=structuredClone(s);atComputer.characters.alina.pose='work';
 const working=advanceLife(atComputer,1,['vlad','alina']);assert.deepEqual(bondFor(working),bondFor(s));
 const available=advanceLife(busy,1,['vlad','alina'],[],['vlad','alina']);
 assert.deepEqual(bondFor(available).values,{love:79,closeness:79,harmony:79});
 const solo=advanceLife(available,1440,['vlad']);assert.deepEqual(bondFor(solo),bondFor(available));
});
test('A complete simulated year differentiates attentive, neglected and busy couples; recovery stays possible',()=>{
 const attentive=initialState(),neglected=initialState(),busy=initialState();
 for(const s of [attentive,neglected,busy])s.relationship.bond=initialBond(1);
 for(let day=1;day<=36;day++){
  for(const s of [attentive,neglected,busy])s.clock={day,minute:600};
  if(day%3===0)for(const id of ['cuddle','sofaTalk','cook','nearTalk:shareLoad'])addRelationship(attentive,SOCIAL_BY_ID.get(id)!,0);
  advanceBond(attentive,attentive,480,['vlad','alina']);
  advanceBond(neglected,neglected,480,['vlad','alina']);
  advanceBond(busy,busy,480,['vlad']);
 }
 assert.ok(bondScore(bondFor(attentive))>=90);
 assert.equal(bondScore(bondFor(neglected)),62);
 assert.equal(bondScore(bondFor(busy)),80);
 const before=bondScore(bondFor(neglected));
 for(let d=37;d<=43;d++){neglected.clock={day:d,minute:600};for(const id of ['cuddle','sofaTalk','cook'])addRelationship(neglected,SOCIAL_BY_ID.get(id)!,0);advanceBond(neglected,neglected,480,['vlad','alina']);}
 assert.ok(bondScore(bondFor(neglected))>before+10);assert.ok(validBond(bondFor(neglected)));
});
test('Full autonomy prioritizes the weakest axis, avoids repeated credited topics and respects the selected mode',()=>{
 for(const [axis,expected] of [['love','nearTalk:compliment'],['closeness','nearTalk:listen'],['harmony','nearTalk:shareLoad']] as const){
  const s=initialState();s.clock={day:5,minute:800};s.relationship.bond=initialBond(5);s.relationship.bond.values[axis]=50;
  s.autonomy={vlad:'full',alina:'full'};
  for(const r of ['vlad','alina'] as const)Object.assign(s.characters[r],{hunger:95,energy:95,hygiene:95,bladder:95,mood:90,social:90,pose:'idle'});
  const topics=familyAutoTopics(s,'vlad');assert.equal(topics[0],expected,axis);
  const old=s.relationship.bond.values[axis];addRelationship(s,SOCIAL_BY_ID.get(expected)!,0);
  assert.ok(bondFor(s).values[axis]>old);
  s.relationship.recent=[];s.relationship.bond.values[axis]=50;
  if(axis==='love'||axis==='closeness')assert.notEqual(familyAutoTopics(s,'vlad')[0],expected);
  if(axis==='harmony'){const w=wishesFor(s,'vlad').find(w=>w.id==='together-time');assert.ok(w);assert.match(w.title,/Распределить домашние дела/);assert.equal(wishAtStart(s,'vlad',{type:'together',action:'shareLoad'})?.id,'together-time');}
  s.autonomy.alina='needs';assert.deepEqual(familyAutoTopics(s,'vlad'),[]);
 }
});
test('Solo family care credits actual food and chores, is attributed to the actor, and shares bounded daily gains',()=>{
 const s=initialState();s.pantry.eggs=2;s.pantry.milk=1;s.relationship.bond=initialBond(1);
 const cmd={type:'cook' as const,recipe:'omelette' as const};
 const r=applyFoodAction(s,'vlad',cmd,()=>.99);assert.ok(r.ok);
 const next=r.state;creditFamilyCare(next,s,'vlad',cmd);assert.equal(bondFor(next).values.harmony,82);
 assert.match(bondFor(next).history.at(-1)!.label,/Влад/);
 creditFamilyCare(next,s,'vlad',cmd);assert.equal(bondFor(next).values.harmony,82);
 const before=structuredClone(next);before.dirtyDishes.table=2;
 creditFamilyCare(next,before,'alina',{type:'act',actionId:'kitchenDishes'});assert.equal(bondFor(next).values.harmony,83);
 assert.match(bondFor(next).history.at(-1)!.label,/Алина/);
 const filled=structuredClone(next);filled.petBowls.verdell=0;next.petBowls.verdell=2;
 creditFamilyCare(next,filled,'vlad',{type:'pet_action',pet:'verdell',action:'feed'});assert.equal(bondFor(next).values.harmony,84);
 const bags=structuredClone(next);bags.world.tableBags=2;next.world.tableBags=0;
 creditFamilyCare(next,bags,'vlad',{type:'local_activity',action:'unpack',station:'kitchen'});assert.equal(bondFor(next).values.harmony,85);
 creditFamilyCare(next,next,'alina',cmd);assert.equal(bondFor(next).values.harmony,85);
 addRelationship(next,SOCIAL_BY_ID.get('cook')!,0);assert.equal(bondFor(next).values.harmony,86);assert.ok(validBond(bondFor(next)));
});
test('Tension is a voluntary contextual situation; completion repairs real axes, warm mood requires physical proximity and availability',()=>{
 const s=initialState();s.clock={day:3,minute:800};s.relationship.bond=initialBond(3);s.relationship.bond.values={love:50,closeness:45,harmony:50};s.dirtyDishes.table=3;
 assert.ok(bondTense(s));assert.ok(contextualEvents(s,['vlad','alina']).includes('householdTension'));assert.ok(contextualEvents(s,['vlad','alina']).includes('makePeace'));assert.ok(!contextualEvents(s,['vlad']).includes('makePeace'));
 for(const action of ['bondHousework124','bondRepair124']){
  const cmd={type:'together' as const,action};const routes=pairScenes(s,'vlad',cmd);assert.ok(routes);
  const r=completeTogether(s,'vlad',cmd,['vlad','alina'],0,routes);assert.ok(r.ok);assert.ok(bondScore(bondFor(r.state))>bondScore(bondFor(s)));assert.equal(r.state.money,s.money);
 }
 s.relationship.bond.values={love:90,closeness:90,harmony:90};assert.ok(bondWarm(s));assert.ok(contextualEvents(s,['vlad','alina']).includes('warmTogether'));assert.match(socialText(SOCIAL_BY_ID.get('nearTalk:goodMorning')!,s,'vlad'),/любимый/);
 s.characters.vlad.x=0;s.characters.alina.x=1;s.characters.vlad.z=s.characters.alina.z=0;
 s.characters.vlad.mood=s.characters.alina.mood=70;
 const near=structuredClone(s);advanceBond(near,s,120,['vlad','alina']);assert.equal(near.characters.vlad.mood,71);
 const offline=structuredClone(s);advanceBond(offline,s,120,['vlad']);assert.equal(offline.characters.vlad.mood,70);
 s.characters.alina.x=8;const far=structuredClone(s);advanceBond(far,s,120,['vlad','alina']);assert.equal(far.characters.vlad.mood,70);
});