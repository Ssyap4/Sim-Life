import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {initialBond,bondFor} from '../../src/shared/relationshipBond';
import {FAMILY_EVENT_ACTIONS,FAMILY_EVENTS_124} from '../../src/shared/familyEvents124';
import {LIFE_EVENTS,contextualEvents,offerLifeEvent,creditLifeEvent,applyFamilyLife,validFamilyLife,isGoalEvent} from '../../src/shared/familyLife';
import {SOCIAL_BY_ID,socialRestriction,socialText} from '../../src/shared/socialLife';
import {completeTogether,pairScenes} from '../society';
test('All 43 additional family event goals have actual catalog actions',()=>{
 assert.equal(Object.keys(FAMILY_EVENTS_124).length,43);assert.equal(Object.keys(LIFE_EVENTS).length,53);
 for(const [id,actions] of Object.entries(FAMILY_EVENT_ACTIONS)){assert.ok(actions.length);for(const action of actions)assert.ok(SOCIAL_BY_ID.has(action),id+':'+action);assert.ok(isGoalEvent(id as keyof typeof FAMILY_EVENTS_124));}
});
test('Low bond creates real reconnect opportunity for two available players, never an offline penalty or charge',()=>{
 const s=initialState();s.clock={day:3,minute:600};s.money=100000;s.relationship.bond=initialBond(3);s.relationship.bond.values={love:60,closeness:80,harmony:80};
 assert.ok(contextualEvents(s,['vlad','alina']).includes('reconnectLove'));assert.ok(!contextualEvents(s,['vlad']).includes('reconnectLove'));
 assert.equal(offerLifeEvent(s,2*1440+599,['vlad','alina'],()=>0),true);
 assert.equal(s.familyLife!.event!.id,'reconnectLove');const cmd={type:'family_event',day:3,id:'reconnectLove',accept:true};
 const accepted=applyFamilyLife(s,'vlad',cmd);assert.ok(accepted.ok);let next=accepted.state;
 assert.equal(next.money,s.money);assert.deepEqual(next.relationship.bond,s.relationship.bond);
 assert.equal(creditLifeEvent(next,'vlad',{type:'together',action:'cuddle'}), '');
 assert.equal(creditLifeEvent(next,'vlad',{type:'together',action:'dishes'},true),'');
 const intent={type:'together' as const,action:'cuddle'},scenes=pairScenes(next,'vlad',intent);assert.ok(scenes);
 const complete=completeTogether(next,'vlad',intent,['vlad','alina'],0,scenes);assert.ok(complete.ok);next=complete.state;
 assert.ok(creditLifeEvent(next,'vlad',intent,true));assert.equal(next.familyLife!.event!.status,'completed');assert.equal(bondFor(next).values.love,63);assert.equal(next.money,100000);
 assert.equal(creditLifeEvent(next,'vlad',intent,true),'');assert.equal(next.relationship.memories.filter(m=>m.action==='lifeEvent:reconnectLove').length,1);assert.ok(validFamilyLife(next.familyLife));
});
test('Support is directional, expired and declined situations do not pay, relationship repair remains accessible',()=>{
 const s=initialState();s.clock={day:6,minute:600};s.characters.alina.mood=30;s.relationship.bond=initialBond(6);s.relationship.bond.values.love=10;
 assert.ok(contextualEvents(s,['vlad','alina']).includes('supportAlina'));assert.ok(socialRestriction(SOCIAL_BY_ID.get('kiss')!,s,'vlad'));assert.equal(socialRestriction(SOCIAL_BY_ID.get('cuddle')!,s,'vlad'),undefined);
 assert.match(socialText(SOCIAL_BY_ID.get('sofaTalk')!,s,'vlad'),/меньше говорить/);
 s.familyLife!.event={id:'supportAlina',day:6,status:'accepted'};
 assert.equal(creditLifeEvent(s,'alina',{type:'together',action:'sofaTalk'},true),'');
 assert.ok(creditLifeEvent(s,'vlad',{type:'together',action:'sofaTalk'},true));
 s.familyLife!.event={id:'supportAlina',day:6,status:'open'};
 const declined=applyFamilyLife(s,'vlad',{type:'family_event',day:6,id:'supportAlina',accept:false});assert.ok(declined.ok);assert.deepEqual(declined.state.relationship,s.relationship);assert.equal(declined.state.money,s.money);
 s.clock.day++;assert.equal(creditLifeEvent(s,'vlad',{type:'together',action:'sofaTalk'},true),'');
});

test('New tension and reconciliation events complete only through real voluntary shared actions',()=>{
 for(const [id,action] of [['householdTension','bondHousework124'],['makePeace','bondRepair124'],['warmTogether','bondWarm124']] as const){
  const s=initialState();s.clock={day:3,minute:600};s.money=100000;s.relationship.bond=initialBond(3);
  s.relationship.bond.values=id==='warmTogether'?{love:90,closeness:90,harmony:90}:{love:50,closeness:45,harmony:50};s.dirtyDishes.table=3;
  assert.ok(contextualEvents(s,['vlad','alina']).includes(id));s.familyLife!.event={id,day:3,status:'open'};
  const refused=applyFamilyLife(s,'vlad',{type:'family_event',day:3,id,accept:false});assert.ok(refused.ok);assert.deepEqual(refused.state.relationship,s.relationship);
  const accepted=applyFamilyLife(s,'vlad',{type:'family_event',day:3,id,accept:true});assert.ok(accepted.ok);
  const cmd={type:'together' as const,action};assert.equal(creditLifeEvent(accepted.state,'vlad',cmd),'');
  const scenes=pairScenes(accepted.state,'vlad',cmd);assert.ok(scenes);
  const r=completeTogether(accepted.state,'vlad',cmd,['vlad','alina'],0,scenes);assert.ok(r.ok);
  assert.ok(creditLifeEvent(r.state,'vlad',cmd,true));assert.equal(r.state.familyLife!.event!.status,'completed');assert.equal(r.state.money,100000);
  assert.equal(creditLifeEvent(r.state,'vlad',cmd,true),'');assert.ok(validFamilyLife(r.state.familyLife));
 }
});