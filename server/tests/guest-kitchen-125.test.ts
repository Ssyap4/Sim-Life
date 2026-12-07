import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {initialState} from '../../src/shared/protocol';
import {clockAt,gameMinutes} from '../../src/shared/life';
import {KITCHEN_WORK} from '../../src/shared/home';
import {ingredientList,RECIPES} from '../../src/shared/food';
import {applyGuestVisit,advanceGuestVisits,guestKitchenReady,guestKitchenReserved,guestKitchenCanCook,guestKitchenRecipes,syncGuestKitchen,completeGuestKitchen,guestVisualPose,validGuestVisits} from '../../src/shared/guestVisits125';
import {planTask,evaluateTask} from '../tasks';
import {NeighborPeople} from '../../src/game/NeighborPeople';

function setup(){
 const s=initialState();s.clock.minute=600;const r=applyGuestVisit(s,'alina',{type:'guest_invite',contact:'alinaMom'});assert.ok(r.ok);
 const a=r.state;a.clock=clockAt(a.guestVisits!.items[0].arriveAt+2);advanceGuestVisits(a,['alina']);
 a.characters.alina.energy=100;
 for(const [id,n] of ingredientList('toast'))a.pantry[id]=n+1;
 return a;
}
function kitchen(){
 const s=setup();const r=applyGuestVisit(s,'alina',{type:'guest_kitchen',contact:'alinaMom'},true);assert.ok(r.ok,r.ok?'':r.reason);
 const a=r.state,k=a.guestVisits!.items[0].kitchen!;a.clock=clockAt(k.arriveAt+1);advanceGuestVisits(a,['alina']);return a;
}
test('real kitchen route, exclusive prep station and recipe eligibility',()=>{
 const s=setup(),v=s.guestVisits!.items[0];assert.ok(guestKitchenReady(s,v));
 assert.equal(applyGuestVisit(s,'alina',{type:'guest_kitchen',contact:'alinaMom'},false).ok,false);
 assert.equal(applyGuestVisit(s,'alina',{type:'guest_kitchen',contact:'alinaMom'},true,false,true).ok,false);
 const a=kitchen(),g=a.guestVisits!.items[0],k=g.kitchen!;
 assert.ok(guestKitchenReserved(a));assert.deepEqual(k.route.path.at(-1),KITCHEN_WORK.tidy.position);assert.ok(validGuestVisits(a.guestVisits));
 assert.equal(guestVisualPose(g,gameMinutes(a.clock))!.seated,0);
 assert.ok(guestKitchenCanCook(a,'alina','toast'));assert.ok(guestKitchenRecipes(a,'alina').includes('toast'));assert.equal(guestKitchenCanCook(a,'vlad','toast'),false);
 assert.equal(planTask({type:'eat',recipe:'toast',withMom:true}),null);
 assert.equal(planTask({type:'cook',recipe:'blackTeaCup',withMom:true}),null);
 a.pantry.bread=0;assert.equal(guestKitchenCanCook(a,'alina','toast'),false);
});
test('existing cooking transaction consumes stock once, rewards real completion, returns mum safely',()=>{
 const s=kitchen(),k=s.guestVisits!.items[0].kitchen!,c=planTask({type:'cook',recipe:'toast',withMom:true})!;assert.ok(c);
 const before=s.characters.alina.social;syncGuestKitchen(s,[{role:'alina',id:7,recipe:'toast'}]);assert.equal(k.task?.id,7);
 const result=evaluateTask(s,'alina',c.command);assert.ok(result.ok,result.ok?'':result.reason);
 const a=result.state;for(const [id,n] of ingredientList('toast'))assert.equal(a.pantry[id],s.pantry[id]-n);assert.equal(a.meals.toast,s.meals.toast+RECIPES.toast.servings);
 completeGuestKitchen(a,'alina',7);completeGuestKitchen(a,'alina',7);
 const g=a.guestVisits!.items[0];assert.equal(g.kitchen!.result,'done');assert.equal(a.characters.alina.social,Math.min(100,before+5));assert.ok(validGuestVisits(a.guestVisits));
 a.clock=clockAt(g.kitchen!.endAt);advanceGuestVisits(a,['alina']);assert.equal(g.kitchen,undefined);assert.equal(guestKitchenReserved(a),false);
 const b=kitchen();syncGuestKitchen(b,[{role:'alina',id:8,recipe:'toast'}]);syncGuestKitchen(b,[]);assert.equal(b.guestVisits!.items[0].kitchen!.result,'cancelled');assert.equal(b.meals.toast,0);assert.ok(validGuestVisits(b.guestVisits));
});
test('approved mother model reaches both preparation anchors and releases utensils',async()=>{
 const crowd=new NeighborPeople(),loader=new GLTFLoader(),raw=readFileSync(new URL('../../src/assets/neighbors/neighbor-01.glb',import.meta.url));
 crowd.mountGuest('alinaMom',await loader.parseAsync(Uint8Array.from(raw).buffer,''));
 const s=kitchen(),v=s.guestVisits!.items[0],at=gameMinutes(s.clock);syncGuestKitchen(s,[{role:'alina',id:9,recipe:'toast'}]);
 for(let i=0;i<12;i++){crowd.updateCourier(at+i*.1,null);crowd.updateGuests(at+i*.1,[v]);const t=crowd.guestTelemetry([v])[0];assert.equal(t.preparing,true);assert.ok(t.prepGap!<.035,'hand contact '+t.prepGap);}
 syncGuestKitchen(s,[]);crowd.updateGuests(at+2,[v]);assert.equal(crowd.guestTelemetry([v])[0].preparing,false);
});
