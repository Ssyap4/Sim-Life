import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from '../../src/shared/protocol';
import {creditHolidayPlan,creditCelebration,holidayProgressFor,validFamilyLife,occasionsAhead} from '../../src/shared/familyLife';
import {HOLIDAY_PLANS} from '../../src/shared/holidayPlans124';
import {SOCIAL_BY_ID,socialRestriction} from '../../src/shared/socialLife';
import {ingredientList} from '../../src/shared/food';
import {levelXP} from '../../src/shared/education';
import {applyFoodAction} from '../food';
import {completeTogether,pairScenes} from '../society';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openServerFiles} from '../storage';
test('All holiday plans reference real activities and unique steps',()=>{
 for(const [id,steps] of Object.entries(HOLIDAY_PLANS)){
  assert.equal(new Set(steps.map(s=>s.id)).size,steps.length,id);
  for(const s of steps)for(const action of s.actions)assert.ok(SOCIAL_BY_ID.has(action),id+':'+action);
 }
});
test('Birthday plan uses real ingredients, gift and cake portions; no fake credit, no duplicate reward, persists',()=>{
 let s=initialState();s.clock={day:33,minute:700};s.money=100000;s.gifts={giftCard:1};
 s.education.characters.vlad.xp.cooking=levelXP(2);s.education.characters.alina.xp.cooking=levelXP(2);
 for(const [id,n] of ingredientList('birthdayCake'))s.pantry[id]=n;
 assert.ok(occasionsAhead(s,0).some(o=>o.id==='vladBirthday'));
 const pair=(action:string,item?:string,from:'vlad'|'alina'='alina')=>{
  const cmd={type:'together' as const,action,item};const scenes=pairScenes(s,from,cmd);assert.ok(scenes,action);
  const r=completeTogether(s,from,cmd,['vlad','alina'],0,scenes);assert.ok(r.ok,r.ok?'':r.reason);s=r.state;
  const message=creditHolidayPlan(s,from,cmd,true);creditCelebration(s,action);return message;
 };
 assert.equal(creditHolidayPlan(s,'vlad',{type:'together',action:'holidayGreeting124'},true),'');
 assert.match(pair('holidayWish'),/Поздравить/);
 assert.equal(creditHolidayPlan(s,'alina',{type:'together',action:'eat',item:'omelette'},true),'');
 assert.equal(creditHolidayPlan(s,'alina',{type:'together',action:'giftCard'}),'');
 const cook={type:'cook' as const,recipe:'birthdayCake' as const},r=applyFoodAction(s,'vlad',cook,()=>.99);assert.ok(r.ok);s=r.state;
 assert.match(creditHolidayPlan(s,'vlad',cook),/торт/);assert.equal(s.meals.birthdayCake,4);
 for(const [id] of ingredientList('birthdayCake'))assert.equal(s.pantry[id],0);
 assert.match(pair('giftCard'),/подарок/);assert.equal(s.gifts?.giftCard,0);
 assert.match(pair('eat','birthdayCake'),/торт/);assert.equal(s.meals.birthdayCake,2);
 assert.match(pair('cuddle'),/Праздничный план завершён/);const p=holidayProgressFor(s,'vladBirthday');
 assert.equal(Object.keys(p.done).length,5);assert.ok(p.finishedAt!==undefined);assert.ok(validFamilyLife(s.familyLife));assert.equal(s.money,100000);
 assert.equal(creditHolidayPlan(s,'alina',{type:'together',action:'cuddle'},true),'');
 assert.equal(s.relationship.memories.filter(m=>m.action==='holidayPlan:vladBirthday').length,1);
 const dir=mkdtempSync(join(tmpdir(),'holiday124-'));try{const files=openServerFiles(dir);files.save(s);assert.deepEqual(files.load().familyLife?.holidayProgress,s.familyLife?.holidayProgress);}finally{rmSync(dir,{recursive:true,force:true});}
 s.clock.day+=36;assert.deepEqual(holidayProgressFor(s,'vladBirthday').done,{});
});
test('Holiday conversations are calendar-gated and separate from legacy one-click celebration',()=>{
 const s=initialState(),a=SOCIAL_BY_ID.get('holidayYear124')!;
 assert.ok(socialRestriction(a,s,'vlad'));s.clock.day=30;assert.equal(socialRestriction(a,s,'vlad'),undefined);
 creditCelebration(s,'film');assert.equal(socialRestriction(a,s,'vlad'),undefined);assert.ok(socialRestriction(a,s,'vlad',true));
 assert.match(creditHolidayPlan(s,'vlad',{type:'together',action:'holidayYear124'},true),/Планы на новый год/);
 assert.equal(creditHolidayPlan(s,'vlad',{type:'together',action:'holidayYear124'},true),'');
 const bad=structuredClone(s.familyLife!);bad.holidayProgress!.newYear!.done.gift=0;assert.equal(validFamilyLife(bad),false);
});
