import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {applySocialPlan,validPubPlan} from '../../src/shared/socialPlans130';
import {applyPub,pubResidentSeat,validPub} from '../../src/shared/pubService129';
import {clockAt} from '../../src/shared/life';
import {openServerFiles} from '../storage';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const contacts=['kuzya','yura','vityok','vanya'];
const cmd={type:'social_pub_plan',contacts,delay:60};
function setup(){const s=initialState();s.clock.minute=900;return s;}
test('plan from home is free, persistent and respects ownership and capacity',()=>{
 const s=setup();
 for(const ids of [[],['kuzya','kuzya'],['alisa'],[...contacts,'alisa']])assert.equal(applySocialPlan(s,'vlad',{...cmd,contacts:ids}).ok,false);
 const r=applySocialPlan(s,'vlad',cmd);assert.ok(r.ok);
 assert.ok(validPubPlan(r.state.pubPlan));assert.equal(r.state.money,s.money);assert.deepEqual(r.state.world,s.world);
 assert.deepEqual(r.state.pubPlan!.contacts,contacts);
 assert.equal(applySocialPlan(r.state,'alina',{type:'social_pub_cancel',startAt:r.state.pubPlan!.startAt}).ok,false);
 const dir=mkdtempSync(join(tmpdir(),'social130-'));try{const f=openServerFiles(dir);f.save(r.state);assert.deepEqual(f.load().pubPlan,r.state.pubPlan);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('four friends use real pub paths only after the host arrives and confirms',()=>{
 const r=applySocialPlan(setup(),'vlad',cmd);assert.ok(r.ok);
 let s=r.state;const startAt=s.pubPlan!.startAt,c={type:'social_pub_start',startAt};
 assert.equal(applySocialPlan(s,'vlad',c).ok,false);
 s.clock=clockAt(startAt);assert.equal(applySocialPlan(s,'vlad',c).ok,false);
 s.world.places.vlad='pub';Object.assign(s.characters.vlad,pubResidentSeat('pub-company-left','vlad').approach,{pose:'idle'});
 const seat=applyPub(s,'vlad',{type:'pub_sit',table:'pub-company-left',sequence:s.world.sequence.vlad});assert.ok(seat.ok);s=seat.state;
 const result=applySocialPlan(s,'vlad',c);assert.ok(result.ok);assert.equal(result.state.pubPlan,undefined);
 assert.equal(result.state.pub!.guests!.length,4);assert.ok(validPub(result.state.pub));assert.equal(result.state.money,s.money);
 assert.equal(applySocialPlan(result.state,'vlad',c).ok,false);
 assert.equal(s.pub!.guests,undefined);
});
test('expired or cancelled plans never create guests',()=>{
 const r=applySocialPlan(setup(),'vlad',cmd);assert.ok(r.ok);const s=r.state,startAt=s.pubPlan!.startAt;
 const cancelled=applySocialPlan(s,'vlad',{type:'social_pub_cancel',startAt});assert.ok(cancelled.ok);assert.equal(cancelled.state.pubPlan,undefined);
 s.clock=clockAt(s.pubPlan!.expiresAt);assert.equal(applySocialPlan(s,'vlad',{type:'social_pub_start',startAt}).ok,false);
 assert.equal(s.pub?.guests,undefined);
});
